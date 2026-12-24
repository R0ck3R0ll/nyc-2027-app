/* Documentos (PDF).
   - Se guardan en el móvil (IndexedDB) y se abren sin conexión.
   - Santi y Pilar: lo que añade uno le llega al otro. El PDF pasa por Firestore cifrado de extremo a extremo
     (ECDH P-256 + AES-GCM; la clave privada nunca sale de cada móvil) y se borra en cuanto el otro lo recibe.
   - Si el otro entra desde un móvil nuevo (clave nueva), no se le envía nada hasta confirmarlo. */
(function () {
  'use strict';
  var ST = window.STORE;
  var MAX = 15 * 1048576, TROZO = 900000;   // un registro de Firestore admite hasta 1 MiB

  function idb(name, store, key) {
    var open = function () {
      return new Promise(function (ok, ko) {
        var r = indexedDB.open(name, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore(store, key ? { keyPath: key } : undefined); };
        r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ko(r.error); };
      });
    };
    return function (mode, fn) {
      return open().then(function (db) {
        return new Promise(function (ok, ko) {
          var t = db.transaction(store, mode), res = fn(t.objectStore(store));
          t.oncomplete = function () { db.close(); ok(res && res.result); };
          t.onerror = t.onabort = function () { db.close(); ko(t.error); };
        });
      });
    };
  }
  var docsTx = idb('nyc27-docs', 'docs', 'id'), keysTx = idb('nyc27-keys', 'kv');
  // documento: { id, name, size, blob, added, env: clave del otro móvil a la que ya se ha enviado (o de la que vino) }
  var DB = {
    all: function () { return docsTx('readonly', function (s) { return s.getAll(); }); },
    get: function (id) { return docsTx('readonly', function (s) { return s.get(id); }); },
    put: function (d) { return docsTx('readwrite', function (s) { s.put(d); }); },
    del: function (id) { return docsTx('readwrite', function (s) { s.delete(id); }); }
  };
  function kv(k) { return keysTx('readonly', function (s) { return s.get(k); }); }
  function kvPut(k, v) { return keysTx('readwrite', function (s) { s.put(v, k); }); }

  /* ---------- cifrado ---------- */
  var EC = { name: 'ECDH', namedCurve: 'P-256' };
  function b64(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))); }
  function unb64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  async function huella(txt) {
    var h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)));
    return Array.prototype.map.call(h.slice(0, 12), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  }
  var mia = null;   // { priv, pub (base64), id }
  async function miClave() {
    if (mia) return mia;
    var k = await kv('mia');
    if (!k) {
      var par = await crypto.subtle.generateKey(EC, false, ['deriveKey']);
      var pub = b64(await crypto.subtle.exportKey('raw', par.publicKey));
      k = { priv: par.privateKey, pub: pub, id: await huella(pub) };
      await kvPut('mia', k);
    }
    return mia = k;
  }
  async function clave(pubOtro) {
    var pub = await crypto.subtle.importKey('raw', unb64(pubOtro), EC, false, []);
    return crypto.subtle.deriveKey({ name: 'ECDH', public: pub }, (await miClave()).priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function cifrar(d, pubOtro) {
    var cab = new TextEncoder().encode(JSON.stringify({ id: d.id, name: d.name, size: d.size, type: d.blob.type }));
    var cuerpo = new Uint8Array(await d.blob.arrayBuffer());
    var claro = new Uint8Array(4 + cab.length + cuerpo.length);
    new DataView(claro.buffer).setUint32(0, cab.length);
    claro.set(cab, 4); claro.set(cuerpo, 4 + cab.length);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return { iv: b64(iv), datos: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, await clave(pubOtro), claro)) };
  }
  async function descifrar(datos, iv, pubOtro) {
    var claro = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await clave(pubOtro), datos));
    var n = new DataView(claro.buffer).getUint32(0);
    var cab = JSON.parse(new TextDecoder().decode(claro.slice(4, 4 + n)));
    return { id: cab.id, name: cab.name, size: cab.size, blob: new Blob([claro.slice(4 + n)], { type: cab.type || 'application/pdf' }) };
  }

  /* ---------- envío y recepción ---------- */
  var claves = null, buzon = [], ocupado = false, otraVez = false;
  var st = { otro: '', listo: false, confirmar: false, error: '' };   // para la pestaña Documentos
  function yo() { return ST.S.me && ST.role() === 'viajero' ? window.CORE.nameKey(ST.S.me.name) : ''; }
  function api() { var a = window.SYNC_API; return a && a.ready() && ST.S.sync.status === 'online' ? a : null; }

  async function paso() {
    var k = yo(), a = api();
    if (!k || !a || !claves || !window.crypto || !crypto.subtle) return;
    var ok = k === 'santi' ? 'pilar' : 'santi', m = await miClave(), cambio = false;
    st.otro = window.CORE.persona(ok).nombre;
    if (!claves[k] || claves[k].pub !== m.pub) await a.putClave(k, m.pub);
    // recibir
    for (var i = 0; i < buzon.length; i++) {
      var x = buzon[i];
      if (x.para !== m.id) { await a.delPaso(x.id, x.n); continue; }   // era para la clave de un móvil anterior
      var d = await descifrar(await a.getPaso(x.id, x.n), x.iv, x.pub);
      if (!(await DB.get(d.id))) { d.added = Date.now(); d.env = await huella(x.pub); await DB.put(d); await alRecibir(d); }
      await a.delPaso(x.id, x.n);
      cambio = true;
    }
    // enviar
    var otra = claves[ok], antes = st.confirmar;
    st.listo = !!otra; st.confirmar = false;
    if (otra) {
      var oid = await huella(otra.pub), conf = await kv('otro:' + ok);
      if (!conf) { await kvPut('otro:' + ok, oid); conf = oid; }
      if (conf !== oid) st.confirmar = true;
      else {
        var ds = await DB.all();
        for (var j = 0; j < ds.length; j++) {
          if (ds[j].env === oid || ds[j].size > MAX) continue;
          var c = await cifrar(ds[j], otra.pub), tr = [];
          for (var p = 0; p < c.datos.length; p += TROZO) tr.push(c.datos.slice(p, p + TROZO));
          await a.putPaso(await huella(ds[j].id + oid), { a: ok, para: oid, pub: m.pub, iv: c.iv, n: tr.length, at: Date.now() }, tr);
          // puede haberse quitado mientras se enviaba
          var aun = await DB.get(ds[j].id);
          if (aun) { aun.env = oid; await DB.put(aun); }
          cambio = true;
        }
      }
    }
    if (cambio || antes !== st.confirmar) ST.emit();
  }
  // El localizador no se sincroniza con el viaje: sale del propio documento
  async function alRecibir(d) {
    try {
      var v = await window.VIAJEDOC.read(d.blob);
      if (v && v.loc) ST.putLoc(v.loc);
    } catch (e) { console.warn(e); }
  }
  async function sync() {
    if (ocupado) { otraVez = true; return; }
    ocupado = true;
    try { do { otraVez = false; await paso(); st.error = ''; } while (otraVez); }
    catch (e) { console.warn('documentos', e); if (st.error !== String(e)) { st.error = String(e); ST.emit(); } }
    ocupado = false;
  }

  window.DOCS = {
    db: DB, sync: sync, estado: st, MAX: MAX,
    onClaves: function (c) { claves = c; sync(); },
    onBuzon: function (l) { buzon = l; sync(); },
    parar: function () { claves = null; buzon = []; },
    // «Es él/ella»: enviar los documentos al móvil nuevo del otro
    confirmar: async function () {
      var ok = yo() === 'santi' ? 'pilar' : 'santi';
      if (claves && claves[ok]) { await kvPut('otro:' + ok, await huella(claves[ok].pub)); sync(); }
    }
  };
  window.addEventListener('online', function () { setTimeout(sync, 3000); });
})();
