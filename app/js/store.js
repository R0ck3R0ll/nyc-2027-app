/* Estado de la app y persistencia.
   - Siempre se guarda una copia en el móvil (localStorage) para abrir al instante y sin conexión.
   - sync.js conecta con Firestore (que también funciona sin conexión y sube los cambios al recuperarla).
   - Cada cambio en el programa genera un aviso para las personas a las que afecta. */
(function () {
  'use strict';
  var KEY = 'nyc27.v1';
  var listeners = [];

  function uid(prefix) {
    var a = new Uint8Array(10);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return (prefix || '') + Array.prototype.map.call(a, function (x) { return ('0' + x.toString(36)).slice(-2); }).join('').slice(0, 14);
  }

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  var saved = load();

  var S = {
    tripId: saved.tripId || null,       // id del viaje en la nube
    trip: saved.trip || null,           // { nombre }
    me: saved.me || null,               // { name, fam }
    blocks: saved.blocks || {},         // id -> bloque
    members: saved.members || {},       // uid -> { name, fam }
    claims: saved.claims || {},         // nombre normalizado -> { uid, name }
    notifs: saved.notifs || [],         // avisos de cambios (los últimos)
    shared: saved.shared || null,       // checklist común de Carlo y María { items: [...] }
    ckb: saved.ckb || {},               // checklist de Santi y Pilar: solo los puntos cambiados, id -> { ..., at, by, del }
    miviaje: saved.miviaje || null,     // vuelos y hotel del documento de viaje de Santi y Pilar { by, at, ida, vuelta, hotel, loc }
    mycheck: saved.mycheck || { on: false, items: [] },   // checklist personal (solo en este móvil)
    ui: Object.assign({ view: 'programa', day: null, showOther: false, nivel: 'equilibrado', sugMine: false, sugTab: 'planes', ack: {}, ackBefore: 0,
                        banco: { q: '', cat: '', clas: '', estado: '', dia: '' } }, saved.ui || {}),
    sync: { status: 'off', error: '' }
  };
  if (S.me && !S.ui.ackBefore) S.ui.ackBefore = Date.now();
  // perfiles de versiones anteriores: solo valen los nombres de la lista
  if (S.me && window.CORE) {
    var pp = window.CORE.persona(S.me.name);
    S.me = pp ? { name: pp.nombre, fam: pp.fam } : null;
  }

  /* Copia de seguridad del viaje y del nombre en IndexedDB: si el navegador borra el localStorage
     (p. ej. tras días sin abrir la app), al arrancar se recuperan de aquí y no hay que volver a entrar. */
  var BK_DB = 'nyc27-backup', bkLast = '';
  function bkOpen() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej('no idb');
      var r = indexedDB.open(BK_DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function bkGet() {
    return bkOpen().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction('kv').objectStore('kv').get('session');
        q.onsuccess = function () { res(q.result || null); };
        q.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }
  function bkPut(v) {
    var j = JSON.stringify(v);
    if (j === bkLast) return;
    bkLast = j;
    bkOpen().then(function (db) {
      var tx = db.transaction('kv', 'readwrite');
      if (v) tx.objectStore('kv').put(v, 'session'); else tx.objectStore('kv').delete('session');
    }).catch(function () {});
  }
  // Lo que falte en localStorage se completa con la copia (sync.js espera a esto antes de conectar)
  var restored = bkGet().then(function (bk) {
    if (!bk) return;
    var changed = false;
    if (!S.tripId && bk.tripId) { S.tripId = bk.tripId; changed = true; }
    if (!S.trip && bk.trip) { S.trip = bk.trip; changed = true; }
    if (!S.me && bk.me && window.CORE) {
      var p = window.CORE.persona(bk.me.name);
      if (p) { S.me = { name: p.nombre, fam: p.fam }; if (!S.ui.ackBefore) S.ui.ackBefore = Date.now(); changed = true; }
    }
    if (!S.miviaje && bk.miviaje) { S.miviaje = bk.miviaje; changed = true; }
    if (changed) emit();
  });
  // Pedir al navegador que no borre los datos de la app (Android lo concede a las apps instaladas)
  function askPersist() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} }
  askPersist();

  var saveTimer = null;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        localStorage.setItem(KEY, JSON.stringify({ tripId: S.tripId, trip: S.trip, me: S.me, blocks: S.blocks, members: S.members,
          claims: S.claims, notifs: S.notifs.slice(0, 60), shared: S.shared, ckb: S.ckb, miviaje: S.miviaje, mycheck: S.mycheck, ui: S.ui }));
      } catch (e) { /* almacenamiento lleno o bloqueado: la nube sigue funcionando */ }
      if (S.tripId && S.tripId !== 'local') bkPut({ tripId: S.tripId, trip: S.trip, me: S.me, miviaje: S.miviaje });
    }, 150);
  }

  var emitTimer = null;
  function emit() {
    persist();
    clearTimeout(emitTimer);
    emitTimer = setTimeout(function () { listeners.forEach(function (fn) { try { fn(S); } catch (e) { console.error(e); } }); }, 0);
  }

  function backend() { return window.SYNC_API && window.SYNC_API.ready() ? window.SYNC_API : null; }

  /* ---- avisos ---- */
  var C = function () { return window.CORE; };
  function desc(b) {
    var d = C().TRIP.dias[b.day - 1];
    return '«' + C().blockTitle(b) + '» el ' + (d ? d.corto : '') + ' a las ' + b.start;
  }
  // who: a quién afecta · blocks: bloques implicados (se resaltan) · ghost: bloque quitado (se muestra tachado)
  function notify(who, txt, blocks, ghost, day) {
    if (!S.me) return;
    blocks = (blocks || []).filter(Boolean);
    var first = blocks[0] || ghost || null;
    var n = { id: uid('n'), at: Date.now(), by: S.me.name, byFam: S.me.fam, who: who, txt: txt, day: first ? first.day : day || null,
      blockId: blocks[0] ? blocks[0].id : null, blockIds: blocks.map(function (b) { return b.id; }) };
    if (ghost) n.ghost = { day: ghost.day, start: ghost.start, title: C().blockTitle(ghost), n: ghost.n != null ? ghost.n : null };
    S.notifs.unshift(n);
    var be = backend(); if (be) be.addNotif(n);
  }
  function scopeTxt(who) {
    if (who === 'all') return ' (todo el grupo)';
    return S.me && who === S.me.fam ? ' (solo su familia)' : '';
  }
  function changeTxt(a, b) {
    var ch = [];
    var sust = a.n != null && b.n != null && a.n !== b.n;
    if (sust) ch.push('sustituido por «' + C().blockTitle(b) + '»');
    if (a.day !== b.day) ch.push('pasa al ' + C().TRIP.dias[b.day - 1].corto);
    if (a.start !== b.start) ch.push('hora ' + a.start + ' → ' + b.start);
    if (C().blockDur(a) !== C().blockDur(b)) ch.push('duración ' + C().durTxt(C().blockDur(b)));
    if ((a.status || 'plan') !== (b.status || 'plan')) ch.push(b.status === 'done' ? 'hecho' : 'vuelve a pendiente');
    if (!!(a.booking && a.booking.ok) !== !!(b.booking && b.booking.ok) || (a.booking && b.booking && a.booking.info !== b.booking.info)) ch.push(b.booking && b.booking.ok ? 'reservado' + (b.booking.info ? ': ' + b.booking.info : '') : 'reserva anulada');
    if (!sust && (a.note || '') !== (b.note || '')) ch.push('nota: ' + (b.note || '—'));
    if ((a.title || '') !== (b.title || '') && b.title) ch.push('ahora «' + b.title + '»');
    return ch.join(' · ');
  }

  var STORE = {
    S: S,
    uid: uid,
    on: function (fn) { listeners.push(fn); },
    emit: emit,
    blocks: function () { return Object.keys(S.blocks).map(function (k) { return S.blocks[k]; }); },
    // Etiquetas relativas: la familia no se nombra en la app
    famName: function (f) {
      if (f === 'all') return 'Todo el grupo';
      return S.me && f === S.me.fam ? 'Mi familia' : 'Otra familia';
    },
    otherFam: function () { return S.me && S.me.fam === 'A' ? 'B' : 'A'; },
    canEdit: function (b) { return !!S.me && window.CORE.covers(b.who, S.me.fam); },

    // Escrituras sin aviso (uso interno)
    _put: function (b) {
      b = Object.assign({}, b);
      if (!b.id) b.id = uid('b');
      var dd = C().TRIP.dias[b.day - 1];
      if (dd && dd.fam && b.who === 'all') b.who = dd.fam;   // día que solo tiene una familia
      b.by = (S.me && S.me.name) || '';
      b.at = Date.now();
      S.blocks[b.id] = b;
      var be = backend(); if (be) be.putBlock(b);
      return b;
    },
    _del: function (id) { delete S.blocks[id]; var be = backend(); if (be) be.delBlock(id); },

    /* Operaciones del programa (con aviso a los afectados) */
    addBlocks: function (list, who, intro) {
      var dd = list.length && C().TRIP.dias[list[0].day - 1];
      if (dd && dd.fam) who = dd.fam;
      var out = list.map(function (b) { return STORE._put(Object.assign({}, b, { who: who })); });
      if (out.length === 1) notify(who, 'ha añadido ' + desc(out[0]) + scopeTxt(who), out);
      else if (out.length) notify(who, (intro || 'ha añadido ' + out.length + ' planes') + ' el ' + C().TRIP.dias[out[0].day - 1].corto + scopeTxt(who), out);
      emit();
      return out;
    },
    // Cambia un bloque. scope: 'all' (el cambio vale para todos los del bloque) o 'mine' (solo mi familia)
    updateBlock: function (orig, changed, scope) {
      var me = S.me.fam, other = STORE.otherFam();
      var ch = changeTxt(orig, changed);
      if (orig.who === 'all' && scope === 'mine') {
        // el bloque original se queda para la otra familia y se crea una copia cambiada para la mía
        var ob = STORE._put(Object.assign({}, orig, { who: other }));
        var copy = Object.assign({}, changed, { id: null, who: me });
        var nb = STORE._put(copy);
        notify('all', 'ha cambiado ' + desc(orig) + ' solo para su familia' + (ch ? ': ' + ch : ''), [nb, ob]);
      } else {
        var b = STORE._put(changed);
        if (ch) notify(b.who, 'ha cambiado ' + desc(orig) + ': ' + ch + scopeTxt(b.who), [b]);
      }
      emit();
    },
    removeBlock: function (orig, scope) {
      if (orig.who === 'all' && scope === 'mine') {
        var kept = STORE._put(Object.assign({}, orig, { who: STORE.otherFam() }));
        notify('all', 'ha quitado ' + desc(orig) + ' solo para su familia', [kept], orig);
      } else {
        STORE._del(orig.id);
        notify(orig.who, 'ha quitado ' + desc(orig) + scopeTxt(orig.who), [], orig);
      }
      emit();
    },
    // Lo que quita «Vaciar el día»: las paradas que afectan a mi familia, menos lo fijo, lo hecho y lo ya reservado
    vaciables: function (day) {
      return STORE.blocks().filter(function (b) {
        return b.day === day && C().covers(b.who, S.me.fam) && b.type !== 'fixed' && b.status !== 'done' && b.status !== 'skip' && !(b.booking && b.booking.ok);
      });
    },
    // Quita de golpe las paradas de un día, con un solo aviso. Devuelve los originales, para poder deshacer
    clearDay: function (day, scope) {
      var list = STORE.vaciables(day), other = STORE.otherFam(), kept = [];
      if (!list.length) return list;
      var comunes = list.some(function (b) { return b.who === 'all'; }), solo = comunes && scope === 'mine';
      list.forEach(function (b) {
        if (b.who === 'all' && solo) kept.push(STORE._put(Object.assign({}, b, { who: other })));
        else STORE._del(b.id);
      });
      notify(comunes ? 'all' : S.me.fam, 'ha vaciado el programa del ' + C().TRIP.dias[day - 1].corto + ' (' + list.length + (list.length === 1 ? ' parada' : ' paradas') + ')' +
        (solo ? ' solo para su familia' : scopeTxt(comunes ? 'all' : S.me.fam)), kept, null, day);
      emit();
      return list;
    },
    restoreDay: function (day, list) {
      if (!list.length) return;
      list.forEach(function (b) { STORE._put(b); });
      var who = list.some(function (b) { return b.who === 'all'; }) ? 'all' : S.me.fam;
      notify(who, 'ha recuperado el programa del ' + C().TRIP.dias[day - 1].corto + scopeTxt(who), list, null, day);
      emit();
    },

    setUi: function (patch) { Object.assign(S.ui, patch); emit(); },
    // Papeles: org = Carlo (organizador) · admin = María · viajero = Santi y Pilar (Viaje y Documentos propios) · el resto, invitados
    role: function () {
      if (!S.me) return 'guest';
      var k = window.CORE.nameKey(S.me.name);
      return k === 'carlo' ? 'org' : k === 'maria' ? 'admin' : k === 'santi' || k === 'pilar' ? 'viajero' : 'guest';
    },
    isAdmin: function () { var r = STORE.role(); return r === 'org' || r === 'admin'; },
    // Viaje y checklist común: los adultos de cada familia
    hasViaje: function () { return STORE.isAdmin() || STORE.role() === 'viajero'; },
    miViaje: function () { return STORE.role() === 'viajero' && S.miviaje && !S.miviaje.borrado ? S.miviaje : null; },
    // Lo carga uno y lo ven los dos. pend: falta subirlo (app.js lo sube en cuanto hay conexión)
    putMiViaje: function (v) { S.miviaje = Object.assign({}, v || { borrado: true }, { by: S.me.name, at: Date.now(), pend: true }); emit(); },
    // Localizador leído del documento que ha pasado el otro (el viaje puede no haber llegado aún)
    putLoc: function (loc) { S.miviaje = Object.assign({}, S.miviaje || { borrado: true, at: 0 }, { loc: loc }); emit(); },
    // Lo que ha cargado el otro; el localizador no se sincroniza: se conserva el de este móvil
    remoteViaje: function (d) {
      var o = S.miviaje;
      if (o && (o.pend || o.at >= d.at)) return;
      S.miviaje = Object.assign({}, d, { loc: !d.borrado && o && o.loc || '' });
      emit();
    },
    putShared: function (items) {
      S.shared = { items: items, seeded: true, at: Date.now(), by: S.me ? S.me.name : '' };
      emit();
      var be = backend(); if (be) be.putShared(S.shared);
    },
    // Checklist de Santi y Pilar: cada punto se guarda por separado y gana su cambio más reciente
    putCk: function (list) {
      var be = backend();
      list.forEach(function (it) {
        var x = Object.assign({}, it, { at: Math.max(Date.now(), ((S.ckb[it.id] || {}).at || 0) + 1), by: S.me ? S.me.name : '' });
        delete x.pend;
        if (be) be.putCk(x); else x.pend = true;   // sin conexión con la nube todavía: se sube al conectar
        S.ckb[it.id] = x;
      });
      emit();
    },
    remoteCk: function (m) {
      var be = backend();
      Object.keys(S.ckb).forEach(function (k) {
        var x = S.ckb[k];
        if (!x.pend || (m[k] && m[k].at > x.at)) return;
        x = Object.assign({}, x); if (be) { delete x.pend; be.putCk(x); }
        m[k] = x;
      });
      S.ckb = m;
      emit();
    },
    putMycheck: function (patch) { S.mycheck = Object.assign({}, S.mycheck, patch); emit(); },
    setMe: function (me) {
      S.me = me;
      // lo anterior a la primera entrada no queda pendiente de aceptar
      if (me && !S.ui.ackBefore) S.ui.ackBefore = Date.now();
      if (me) askPersist();
      emit();
    },
    // Avisos de cambios hechos por otros que me afectan y que aún no he aceptado
    unseen: function () {
      if (!S.me) return [];
      return S.notifs.filter(function (n) {
        return n.at > (S.ui.ackBefore || 0) && !(S.ui.ack || {})[n.id] && n.by !== S.me.name && window.CORE.covers(n.who, S.me.fam);
      });
    },
    pendingForBlock: function (id) {
      return STORE.unseen().filter(function (n) { return (n.blockIds || [n.blockId]).indexOf(id) >= 0; });
    },
    pendingDays: function () {
      var d = {};
      STORE.unseen().forEach(function (n) { if (n.day) d[n.day] = (d[n.day] || 0) + 1; });
      return d;
    },
    ack: function (ids) {
      S.ui.ack = S.ui.ack || {};
      [].concat(ids).forEach(function (id) { S.ui.ack[id] = Date.now(); });
      // limpiar aceptaciones muy antiguas que ya no están en la lista
      var keep = {}; S.notifs.forEach(function (n) { keep[n.id] = 1; });
      Object.keys(S.ui.ack).forEach(function (k) { if (!keep[k] && Date.now() - S.ui.ack[k] > 7 * 864e5) delete S.ui.ack[k]; });
      emit();
    },
    mine: function () {
      if (!S.me) return [];
      return S.notifs.filter(function (n) { return window.CORE.covers(n.who, S.me.fam); });
    },
    // Llamadas desde sync.js con los datos que llegan de la nube
    applyRemote: function (patch) {
      ['trip', 'blocks', 'members', 'claims', 'notifs', 'tripId', 'shared'].forEach(function (k) { if (patch[k] !== undefined) S[k] = patch[k]; });
      emit();
    },
    setSync: function (st) { S.sync = Object.assign({}, S.sync, st); emit(); },
    restored: restored,
    resetAll: function () { localStorage.removeItem(KEY); bkPut(null); setTimeout(function () { location.href = location.pathname; }, 300); }
  };
  window.STORE = STORE;
})();
