/* Interfaz de la app NYC 2027 */
(function () {
  'use strict';
  var C = window.CORE, ST = window.STORE, S = ST.S;
  C.setFichas(window.FICHAS);
  var F = window.FICHAS;
  var DIAS = C.TRIP.dias;

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function strip(s) { return String(s || '').replace(/<[^>]+>/g, ''); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  var CAT = {
    'Miradores': 'miradores', 'Iconos y paseos': 'iconos', 'Museos': 'museos', 'Parques y pistas de hielo': 'parques',
    'Ambiente navideño': 'navidad', 'Broadway': 'broadway', 'Experiencias': 'experiencias', 'Barrios': 'barrios',
    'Compras': 'compras', 'Restauración': 'restauracion'
  };
  var CATS = Object.keys(CAT);
  function catColor(f) { return 'var(--c-' + (f ? CAT[f.categoria] : 'libre') + ')'; }
  function bullet(f) {
    var dark = f && (f.categoria === 'Broadway');
    return '<span class="bullet' + (dark ? ' dark' : '') + '" style="background:' + catColor(f) + '">' + (f ? f.num : '') + '</span>';
  }
  function thumb(f) { return f && f.fotos && f.fotos.hero ? 'img/t/' + f.fotos.hero + '.webp' : ''; }
  function img(k) { return 'img/' + k + '.webp'; }
  var I = {
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/></svg>',
    now: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    trip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 13l18-7-7 18-2-8z"/></svg>',
    nav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    walk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13" cy="4" r="2"/><path d="M10 22l2-7-3-3 1-5 4 3 3 1M9 12l-2 3"/></svg>',
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/><circle cx="9" cy="14" r=".5"/><circle cx="15" cy="14" r=".5"/></svg>',
    bus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M7 21v-3M17 21v-3"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 12l5 5L20 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/></svg>',
    route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>'
  };
  function modeIcon(m) { return m === 'metro' ? I.train : m === 'bus' ? I.bus : I.walk; }
  function modeTxt(tr) { return '≈' + tr.min + ' min ' + (tr.modo === 'metro' ? 'en metro' : tr.modo === 'bus' ? 'en bus' : 'a pie'); }
  var toastT;
  function toast(msg, accion, fn) {
    var t = $('#toast');
    t.textContent = msg; t.classList.remove('hidden');
    if (accion) {
      var bt = document.createElement('button');
      bt.className = 'tact'; bt.textContent = accion;
      bt.onclick = function () { t.classList.add('hidden'); fn(); };
      t.appendChild(bt);
    }
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.add('hidden'); }, accion ? 10000 : 2600);
  }
  function myFam() { return S.me ? S.me.fam : 'A'; }
  function whoChip(who) { return who && who !== 'all' ? '<span class="who ' + (who === myFam() ? 'A' : 'B') + '">' + esc(ST.famName(who)) + '</span>' : ''; }
  function todayDay() { var n = C.nyNow(); return n.dia; }
  // Días del viaje que ve mi familia (la familia B tiene uno más)
  function misDias() { return C.diasDe(myFam()); }
  function esMio(day) { return misDias().some(function (d) { return d.n === day; }); }
  function curDay() {
    if (S.ui.day && esMio(S.ui.day)) return S.ui.day;
    var t = todayDay();
    return t && esMio(t) ? t : 2;
  }

  /* ---------- hojas (modales) con botón atrás ---------- */
  var sheetStack = [];
  function openSheet(title, html, onMount) {
    var bg = document.createElement('div'); bg.className = 'sheet-bg';
    var sh = document.createElement('div'); sh.className = 'sheet';
    sh.innerHTML = '<div class="grab' + (title ? '' : ' float') + '"><span class="ttl">' + esc(title || '') + '</span><button class="x" aria-label="Cerrar">×</button></div><div class="body">' + html + '</div>';
    document.body.appendChild(bg); document.body.appendChild(sh);
    var entry = { bg: bg, sh: sh };
    sheetStack.push(entry);
    history.pushState({ sheet: sheetStack.length }, '');
    bg.onclick = function () { closeSheet(); };
    sh.querySelector('.x').onclick = function () { closeSheet(); };
    if (onMount) onMount(sh.querySelector('.body'), entry);
    return entry;
  }
  function closeTop() {
    var e = sheetStack.pop();
    if (e) { e.bg.remove(); e.sh.remove(); if (e.onClose) e.onClose(); }
  }
  // Cerrar desde la app: se cierra al momento y se ignora el «atrás» que provoca
  var ignorePop = 0;
  window.addEventListener('popstate', function () {
    if (ignorePop > 0) { ignorePop--; return; }
    if (sheetStack.length) closeTop();
  });
  function closeAllSheets() {
    var k = sheetStack.length;
    if (!k) return;
    while (sheetStack.length) closeTop();
    ignorePop++; history.go(-k);
  }
  function closeSheet() {
    if (!sheetStack.length) return;
    closeTop(); ignorePop++; history.back();
  }

  /* ---------- cabecera y pestañas ---------- */
  function tabsFor() {
    var t = [
      { id: 'programa', nombre: 'Programa', icon: I.cal },
      { id: 'sugerencias', nombre: 'Sugerencias', icon: I.spark },
      { id: 'banco', nombre: 'Lugares', icon: I.list },
      { id: 'ahora', nombre: 'Ahora', icon: I.now }
    ];
    if (ST.hasViaje()) t.push({ id: 'viaje', nombre: 'Viaje', icon: I.trip });
    else t.push({ id: 'opciones', nombre: 'Opciones', icon: I.gear });
    if (ST.role() === 'org' || ST.role() === 'viajero') t.push({ id: 'docs', nombre: 'Documentos', icon: I.doc });
    return t;
  }
  function header(title, sub) {
    var st = S.sync.status;
    var stTxt = { online: 'Sincronizado', offline: 'Sin conexión: se guardará al volver', connecting: 'Conectando…', off: 'Solo en este móvil', notrip: 'Sin viaje en la nube', notfound: 'Viaje no encontrado', error: 'Error de sincronización' }[st] || '';
    var un = S.me ? ST.unseen().length : 0;
    return '<header class="band"><div class="row"><div><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + sub + '</div>' : '') +
      '</div><div class="row" style="gap:14px">' + (S.me ? '<button class="bell" id="bell" aria-label="Cambios">' + I.bell + (un ? '<b>' + un + '</b>' : '') + '</button>' : '') +
      '<span title="' + esc(stTxt) + '" class="sync-dot ' + st + '"></span></div></div></header>';
  }
  function renderTabs() {
    var tb = tabsFor();
    $('#tabs').classList.toggle('six', tb.length > 5);
    $('#tabs').innerHTML = tb.map(function (t) {
      return '<button data-tab="' + t.id + '" class="' + (S.ui.view === t.id ? 'on' : '') + '">' + t.icon + '<span>' + t.nombre + '</span><i class="dot"></i></button>';
    }).join('');
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-tab]');
    if (t) { ST.setUi({ view: t.getAttribute('data-tab') }); window.scrollTo(0, 0); }
    if (ev.target.closest('#bell')) openNotifs();
    if (ev.target.closest('#storeHide')) ST.setUi({ storeHide: Date.now() });
  });

  /* ---------- datos protegidos: si el navegador no protege el almacenamiento, Android puede borrarlo
     todo (nombre, checklist personal, PDF). Instalada como app, Chrome lo protege. ---------- */
  var storeOk = null;   // null: sin comprobar · true/false
  function checkStorage() {
    if (!(navigator.storage && navigator.storage.persisted)) return;
    navigator.storage.persisted().then(function (v) {
      if (v) return v;
      return navigator.storage.persist ? navigator.storage.persist() : v;
    }).then(function (v) { if (storeOk !== !!v) { storeOk = !!v; if (S.me) render(); } }).catch(function () {});
  }
  checkStorage();
  document.addEventListener('visibilitychange', function () { if (!document.hidden && storeOk === false) checkStorage(); });
  function isInstalled() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }

  /* ---------- primer paso automático: navegador adecuado e instalación ----------
     - Samsung en otro navegador (Chrome): pasa a Samsung Internet (con un botón de respaldo si el salto se bloquea),
       para que borrar los datos de Chrome no afecte a la app. El enlace del viaje (?v=) viaja con el salto.
     - Android: botón «Instalar app» (beforeinstallprompt). iPhone: pasos de «Añadir a pantalla de inicio». */
  var UA = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(UA);
  var inSamsungBrowser = /SamsungBrowser/.test(UA);
  var isSamsung = /SAMSUNG|SM-[A-Z0-9]/.test(UA);    // Chrome oculta el modelo en el UA: se pregunta abajo
  var startLink = location.search;                    // sync.js quita ?v= de la barra al conectar
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; render(); });
  window.addEventListener('appinstalled', function () { installEvt = null; toast('App instalada: ábrela desde su icono'); render(); });
  // Navegadores de Android a los que se puede pasar el enlace (una web no puede ver cuáles están instalados)
  var BROWSERS = [
    { id: 'samsung', nombre: 'Samsung Internet', pkg: 'com.sec.android.app.sbrowser', re: /SamsungBrowser/ },
    { id: 'chrome', nombre: 'Chrome', pkg: 'com.android.chrome', re: /Chrome\//, not: /SamsungBrowser|EdgA|OPR|Firefox/ },
    { id: 'firefox', nombre: 'Firefox', pkg: 'org.mozilla.firefox', re: /Firefox\// },
    { id: 'edge', nombre: 'Edge', pkg: 'com.microsoft.emmx', re: /EdgA/ }
  ];
  var curBrowser = BROWSERS.filter(function (b) { return b.re.test(UA) && !(b.not && b.not.test(UA)); })[0] || null;
  function intentFor(pkg) {
    var u = location.host + location.pathname + startLink;
    // si no está instalado, se abre su ficha de Google Play para instalarlo
    var fb = 'https://play.google.com/store/apps/details?id=' + pkg;
    return 'intent://' + u + '#Intent;scheme=' + location.protocol.replace(':', '') + ';package=' + pkg + ';S.browser_fallback_url=' + encodeURIComponent(fb) + ';end';
  }
  function sbIntent() { return intentFor('com.sec.android.app.sbrowser'); }
  function wantSamsung() {
    return isAndroid && isSamsung && !inSamsungBrowser && !isInstalled() && localStorage.getItem('nyc27.stayHere') !== '1';
  }
  function wantChooser() { return isAndroid && !isInstalled() && localStorage.getItem('nyc27.stayHere') !== '1'; }
  function trySamsung() {
    // solo una vez por apertura, y solo si aún no se ha entrado en este navegador
    if (!wantSamsung() || S.me || sessionStorage.getItem('nyc27.sbTried')) return;
    sessionStorage.setItem('nyc27.sbTried', '1');
    location.href = sbIntent();
  }
  if (isSamsung) trySamsung();
  else if (isAndroid && !inSamsungBrowser && navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
    navigator.userAgentData.getHighEntropyValues(['model']).then(function (v) {
      if (/^SM-|samsung/i.test(v.model || '')) { isSamsung = true; trySamsung(); render(); }
    }).catch(function () {});
  }
  document.addEventListener('click', function (ev) {
    if (ev.target.closest('#goSamsung')) location.href = sbIntent();
    var gb = ev.target.closest('[data-browser]');
    if (gb) location.href = intentFor(gb.getAttribute('data-browser'));
    if (ev.target.closest('#stayHere')) { localStorage.setItem('nyc27.stayHere', '1'); if (!S.tripId && startLink) location.href = location.pathname + startLink; else render(); }
    if (ev.target.closest('#instalar') && installEvt) { installEvt.prompt(); installEvt.userChoice.then(function () { installEvt = null; render(); }); }
  });
  // Tarjeta de preparación del móvil (bienvenida y Programa). always: también en Opciones/Viaje, sin «ocultar».
  function storageCard(always) {
    var body = '';
    if (wantSamsung()) {
      body = '<p class="warn w-warn" style="margin:0">Usa la app en Samsung Internet: así no se borra al limpiar los datos de Chrome.</p>' +
        '<div class="row-btns" style="margin-top:10px"><button class="btn yellow" id="goSamsung">Abrir en Samsung Internet</button><button class="btn ghost small" id="stayHere">Seguir aquí</button></div>';
    } else if (wantChooser()) {
      body = '<p class="warn w-warn" style="margin:0">¿En qué navegador quieres usar la app? Elige uno cuyos datos no borres.</p>' +
        '<div class="row-btns" style="margin-top:10px;flex-wrap:wrap">' + BROWSERS.filter(function (b) { return b !== curBrowser; }).map(function (b) {
          return '<button class="btn ghost small" data-browser="' + b.pkg + '">' + b.nombre + '</button>';
        }).join('') + '<button class="btn yellow small" id="stayHere">Seguir en ' + (curBrowser ? curBrowser.nombre : 'este navegador') + '</button></div>' +
        '';
    } else if (!isInstalled() && installEvt) {
      body = '<p class="warn w-warn" style="margin:0">Instala la app: así el móvil guarda tu nombre, tu checklist y los PDF.</p>' +
        '<div class="row-btns" style="margin-top:10px"><button class="btn yellow" id="instalar">Instalar app</button></div>';
    } else if (!isInstalled() && isIOS) {
      body = '<p class="warn w-warn" style="margin:0">Instala la app: así el iPhone guarda tu nombre, tu checklist y los PDF.</p>' +
        '<p class="small" style="margin:8px 0 0">En Safari: botón Compartir (cuadrado con flecha) › «Añadir a pantalla de inicio» › «Añadir». Después ábrela siempre desde el icono.</p>';
    } else if (!isInstalled()) {
      body = '<p class="warn w-warn" style="margin:0">Instala la app: menú del navegador › «Añadir a pantalla de inicio». Después ábrela siempre desde el icono.</p>';
    } else if (storeOk === false && isAndroid) {
      body = '<p class="warn w-warn" style="margin:0">Este móvil puede borrar los datos de la app (tu nombre, tu checklist y los PDF).</p>' +
        '<p class="small" style="margin:8px 0 0">No borres «Cookies y datos de sitios» de este navegador, y no uses apps de limpieza con él.</p>';
    }
    if (!body) return always && isInstalled() ? '<p class="small muted" style="margin:8px 0 0">✓ App instalada' + (storeOk ? ' y datos protegidos' : '') + '.</p>' : '';
    if (!always && S.me && S.ui.storeHide && Date.now() - S.ui.storeHide < 3 * 864e5) return '';
    return '<div class="card pad" style="margin:10px 0">' + body +
      (always || !S.me ? '' : '<div class="row-btns" style="margin-top:8px"><button class="btn ghost small" id="storeHide">Ocultar unos días</button></div>') + '</div>';
  }

  /* ---------- bienvenida: solo el nombre ---------- */
  var busy = false, welcomeMsg = '', welcomeAsk = null;   // welcomeAsk: 'create' | 'force' (pide confirmar)
  function renderWelcome() {
    var st = S.sync.status;
    var hasLink = !!S.tripId || !!new URLSearchParams(location.search).get('v');
    var html = header('Nueva York 2027', '1–7 de enero');
    html += '<div class="welcome"><h2>Hola</h2><p class="muted">Escribe tu nombre para entrar.</p>' +
      '<label class="f">Tu nombre</label><input type="text" id="nombre" autocomplete="given-name" autocapitalize="words" placeholder="Nombre">' +
      '<div style="height:16px"></div><button class="btn yellow full" id="entrar"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Entrando…' : 'Entrar') + '</button>' +
      (welcomeMsg ? '<p class="warn w-error" style="margin-top:14px">' + esc(welcomeMsg) + '</p>' : '') +
      (welcomeAsk === 'force' ? '<button class="btn ghost full" id="forzar" style="margin-top:10px">Soy yo: entrar en este móvil</button>' +
        '<p class="small muted" style="margin-top:6px">El otro móvil (o la sesión que se perdió) saldrá de la app.</p>' : '') +
      (welcomeAsk === 'create' ? '<button class="btn ghost full" id="crear" style="margin-top:10px">Crear un viaje nuevo</button>' +
        '<p class="small muted" style="margin-top:6px">Solo si quieres empezar un viaje desde cero: no tendrá los planes ni a las demás personas.</p>' : '') +
      (st === 'notfound' ? '<p class="warn w-error" style="margin-top:14px">El enlace no corresponde a ningún viaje. Pide de nuevo la invitación a Carlo.</p>' : '') +
      (!hasLink && st !== 'connecting' ? '<label class="f" style="margin-top:22px">Enlace del viaje</label><input type="url" id="enlace" placeholder="Pega aquí el enlace que ha mandado Carlo">' +
        '<div style="height:10px"></div><button class="btn ghost full" id="usarEnlace">Usar este enlace</button>' : '') +
      '</div>' + storageCard();
    $('#app').innerHTML = html;
    var inp = $('#nombre');
    inp.onkeydown = function (e) { if (e.key === 'Enter') $('#entrar').click(); };
    function go(mode) {
      var p = C.persona(inp.value);
      welcomeMsg = ''; welcomeAsk = null;
      if (!p) { welcomeMsg = 'Ese nombre no está en la lista del viaje.'; render(); return; }
      var api = window.SYNC_API;
      if (!api || !api.enabled()) { welcomeMsg = 'La app no ha terminado de cargar. Inténtalo de nuevo.'; render(); return; }
      busy = true; render();
      var started = new Promise(function (res, rej) {
        if (api.started) api.started.then(res);
        setTimeout(function () { rej({ msg: 'Hace falta conexión a internet para entrar la primera vez.' }); }, 10000);
      });
      started.then(function () {
        if (api.tripId()) return null;
        // Nunca se crea un viaje sin confirmarlo: si se han borrado los datos del móvil, lo normal es volver a abrir el enlace
        if (p.org && mode === 'create') return api.create();
        return Promise.reject(p.org ? { msg: 'Este móvil no tiene guardado el viaje. Abre el enlace del viaje (el que enviaste al grupo) para volver a entrar.', ask: 'create' }
                                    : { msg: 'Abre el enlace del viaje que ha mandado Carlo.' });
      }).then(function () { return api.claim(p.nombre, mode === 'force'); }).then(function (r) {
        busy = false;
        if (r === 'ok') { welcomeMsg = ''; ST.setMe({ name: p.nombre, fam: p.fam }); api.watchShared(); askNotifPermission(); return; }
        if (r === 'taken') { welcomeMsg = p.nombre + ' ya ha entrado desde otro móvil. Si eres tú y este móvil ha perdido los datos, puedes volver a entrar.'; welcomeAsk = 'force'; }
        else welcomeMsg = r === 'offline' ? 'Hace falta conexión a internet para entrar la primera vez.' : 'Abre el enlace del viaje que ha mandado Carlo.';
        render();
      }).catch(function (e) { busy = false; welcomeAsk = e && e.ask || null; welcomeMsg = e && e.msg ? e.msg : 'No se ha podido entrar: ' + (e && (e.code || e.message) || e); render(); });
    }
    $('#entrar').onclick = function () { go(); };
    if ($('#usarEnlace')) $('#usarEnlace').onclick = function () {
      var m = /[?&]v=([A-Za-z0-9]{20,})/.exec($('#enlace').value || '');
      if (!m) { welcomeMsg = 'Ese enlace no es el del viaje. Cópialo entero del mensaje de Carlo.'; render(); return; }
      location.href = location.pathname + '?v=' + m[1];
    };
    if ($('#forzar')) $('#forzar').onclick = function () { go('force'); };
    if ($('#crear')) $('#crear').onclick = function () { go('create'); };
  }

  /* ---------- preguntar a quién afecta un cambio ---------- */
  function askScope(title, onPick, opts) {
    opts = opts || {};
    var html = '<p style="margin:0 0 14px">' + esc(title) + '</p>' +
      '<div style="display:grid;gap:10px">' +
      '<button class="btn yellow full" data-scope="all">Para todo el grupo</button>' +
      '<button class="btn ghost full" data-scope="mine">Solo para mi familia</button></div>' +
      '<p class="small muted" style="margin:12px 0 0">Se avisará a quienes les afecta el cambio.</p>';
    openSheet(opts.titulo || '¿Para quién?', html, function (el) {
      el.querySelectorAll('[data-scope]').forEach(function (b) {
        b.onclick = function () { var sc = b.getAttribute('data-scope'); closeSheet(); setTimeout(function () { onPick(sc); }, 30); };
      });
    });
  }
  function whoFor(scope) { return scope === 'mine' ? myFam() : 'all'; }

  /* ---------- avisos ---------- */
  function askNotifPermission() {
    try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {}
  }
  window.onNewNotifs = function (list) {
    if (!S.me) return;
    var mine = list.filter(function (n) { return n.by !== S.me.name && C.covers(n.who, S.me.fam); });
    if (!mine.length) return;
    if (document.visibilityState === 'visible') toast(mine[0].by + ' ' + mine[0].txt);
    try {
      if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
        navigator.serviceWorker.ready.then(function (reg) {
          mine.slice(0, 3).forEach(function (n) {
            reg.showNotification('NYC 2027 · ' + n.by, { body: n.by + ' ' + n.txt, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: n.id, data: { day: n.day } });
          });
        });
      }
    } catch (e) {}
  };
  function openNotifs() {
    function body() {
      var pend = ST.unseen();
      var pendIds = {}; pend.forEach(function (n) { pendIds[n.id] = 1; });
      var list = ST.mine();
      var html = pend.length ? '<button class="btn yellow full" id="ackAll" style="margin-bottom:12px">' + I.check + ' Aceptar todos (' + pend.length + ')</button>' : '';
      html += list.length ? '<div class="list">' + list.slice(0, 60).map(function (n) {
        var d = new Date(n.at);
        var when = d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        var mine = n.by === S.me.name, p = pendIds[n.id];
        return '<div class="card pad small" style="' + (p ? 'border-left:4px solid var(--accent)' : 'opacity:.75') + '">' +
          '<b>' + esc(mine ? 'Tú' : n.by) + '</b> ' + esc(mine ? n.txt.replace(/^ha /, 'has ') : n.txt) +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px"><span class="muted">' + when + '</span><span style="display:flex;gap:6px">' +
          (n.day ? '<button class="btn ghost small" data-nday="' + n.day + '">Ver</button>' : '') +
          (p ? '<button class="btn yellow small" data-ack1="' + n.id + '">' + I.check + ' Visto</button>' : '') + '</span></div></div>';
      }).join('') + '</div>' : '<div class="empty">Sin cambios todavía.</div>';
      return html;
    }
    openSheet('Cambios en el programa', body(), function (el) {
      function wire() {
        if ($('#ackAll', el)) $('#ackAll', el).onclick = function () { ST.ack(ST.unseen().map(function (n) { return n.id; })); el.innerHTML = body(); wire(); };
        el.querySelectorAll('[data-ack1]').forEach(function (bt) { bt.onclick = function () { ST.ack(bt.getAttribute('data-ack1')); el.innerHTML = body(); wire(); }; });
        el.querySelectorAll('[data-nday]').forEach(function (c) { c.onclick = function () { var d = +c.getAttribute('data-nday'); closeSheet(); ST.setUi({ view: 'programa', day: d }); }; });
      }
      wire();
    });
  }
  function pendBanner(list) {
    if (!list.length) return '';
    var n = list[0];
    var txt = /^ha (añadido|confirmado)/.test(n.txt) ? '<b>Nuevo</b> · añadido por ' + esc(n.by)
      : /^ha quitado/.test(n.txt) ? '<b>Quitado</b> por ' + esc(n.by) + (/solo para su familia/.test(n.txt) ? ' solo para su familia' : '')
      : '<b>' + esc(n.by) + '</b> ' + esc(n.txt);
    return '<div class="pend-msg"><span>' + txt + (list.length > 1 ? ' <span class="muted">(+' + (list.length - 1) + ')</span>' : '') + '</span>' +
      '<button class="btn yellow small" data-ack="' + list.map(function (x) { return x.id; }).join(',') + '" data-stop>' + I.check + ' Visto</button></div>';
  }

  /* ---------- PROGRAMA ---------- */
  function visibleBlocks(day) {
    var fam = myFam();
    return C.sortBlocks(ST.blocks().filter(function (b) {
      if (b.day !== day) return false;
      if (b.status === 'skip') return false;
      return S.ui.showOther || C.covers(b.who, fam);
    }));
  }
  function dayLoad(day) {
    return C.analyzeDay(ST.blocks(), day, myFam()).resumen;
  }
  function dayChips(sel, attr) {
    var pd = ST.pendingDays();
    return '<div class="days">' + misDias().map(function (d) {
      var r = dayLoad(d.n);
      var parts = d.corto.split(' ');
      return '<button class="chip daychip ' + (sel === d.n ? 'on' : '') + '" ' + attr + '="' + d.n + '">' + (pd[d.n] ? '<i class="pdot"></i>' : '') + '<span class="d1">' + parts[0] + '</span><span class="d2">' + parts[1] + '</span><span class="load ' + r.nivel + '"></span></button>';
    }).join('') + '</div>';
  }
  function renderPrograma() {
    var day = curDay();
    var d = DIAS[day - 1];
    var fam = myFam(), other = ST.otherFam();
    var an = C.analyzeDay(ST.blocks(), day, fam);
    var anO = S.ui.showOther ? C.analyzeDay(ST.blocks(), day, other) : null;
    var list = visibleBlocks(day);
    var r = an.resumen;
    var html = header('Programa', esc(S.me.name));
    html += '<main>' + storageCard() + dayChips(day, 'data-day');
    html += '<div class="dayhead"><div><h2>' + d.largo + '</h2><div class="meta">' +
      (r.first != null ? C.fmt(r.first) + '–' + C.fmt(r.last) + ' · ' + C.durTxt(r.activo) + ' de actividad · ' + C.durTxt(r.traslados) + ' de traslados' : 'Día vacío') +
      '</div></div>' + (ST.vaciables(day).length ? '<button class="btn ghost small" data-act="vaciar">Vaciar el día</button>' : '') + '</div>';
    if (r.carga) {
      var pct = Math.min(100, r.carga / (14 * 60) * 100);
      var col = r.nivel === 'ligero' ? 'var(--ok)' : r.nivel === 'completo' ? 'var(--accent)' : 'var(--err)';
      html += '<div class="loadbar"><i style="width:' + pct + '%;background:' + col + '"></i></div><div class="small muted">Carga del día: ' + { ligero: 'ligera', completo: 'completa', cargado: 'muy cargada' }[r.nivel] + '</div>';
    }
    html += '<label class="toggle"><input type="checkbox" id="showOther" ' + (S.ui.showOther ? 'checked' : '') + '> Ver también los planes de la otra familia</label>';
    var hasGhost = ST.unseen().some(function (n) { return n.ghost && n.ghost.day === day; });
    if (!list.length || list.every(function (b) { return b.type === 'fixed'; })) {
      html += '<div class="card empty"><div class="big">' + (list.length ? 'Solo hay lo fijo' : 'Día vacío') + '</div>Elige una sugerencia o añade lugares desde el banco.<div class="row-btns" style="margin-top:14px"><button class="btn yellow" data-go="sug">' + I.spark + ' Sugerencias</button><button class="btn ghost" data-go="banco">' + I.plus + ' Añadir lugar</button></div></div>';
    }
    if (list.length || hasGhost) {
      html += '<div class="timeline">';
      var prevMine = null;
      var enl = enlaceDia(day, fam);
      var ghosts = ST.unseen().filter(function (n) { return n.ghost && n.ghost.day === day; });
      var items = list.slice();
      ghosts.forEach(function (g) { items.push({ ghost: g, start: g.ghost.start }); });
      items.sort(function (x, y) { return C.toMin(x.start) - C.toMin(y.start); });
      items.forEach(function (b, i) {
        if (b.ghost) { html += ghostCard(b.ghost); return; }
        if (enl && b.id === enl.antes) html += enl.html;
        var mine = C.covers(b.who, fam);
        var warns = (mine ? an.byId[b.id] : anO && anO.byId[b.id]) || [];
        if (prevMine && mine) {
          var tr = C.travel(prevMine, b);
          var free = C.blockStart(b) - C.blockEnd(prevMine);
          var bad = free < tr.min;
          html += '<div class="gap"><div class="gl"></div><div class="gi' + (bad ? ' bad' : '') + '">' + (tr.min ? modeIcon(tr.modo) + modeTxt(tr) : 'Al lado') + (free - tr.min > 10 ? ' · ' + C.durTxt(free - tr.min) + ' libres' : bad ? ' · faltan ' + (tr.min - free) + ' min' : '') + '</div></div>';
        }
        html += blockCard(b, warns);
        if (enl && b.id === enl.despues) html += enl.html;
        if (mine) prevMine = b;
      });
      html += '</div>' + finalDia(day, list);
      html += '<div class="toolbar"><button class="btn ghost" data-go="banco">' + I.plus + ' Añadir lugar</button><button class="btn ghost" data-act="libre">' + I.plus + ' Bloque libre</button>' +
        '<a class="btn maps" target="_blank" rel="noopener" href="' + rutaDia(day) + '">' + I.route + ' Ruta del día</a></div>';
      html += '<div class="toolbar"><button class="btn ghost" data-go="sug">' + I.spark + ' Sugerencias para este día</button></div>';
    }
    html += '</main>';
    $('#app').innerHTML = html;
    $('#showOther').onchange = function (e) { ST.setUi({ showOther: e.target.checked }); };
  }
  // Quita de una vez todas las paradas del día, para poder cargar otro plan
  function vaciarDia(day) {
    var list = ST.vaciables(day), corto = DIAS[day - 1].corto;
    if (!list.length) return;
    var quedan = C.lineBlocks(ST.blocks(), day, myFam()).length - list.length;
    function hacer(sc) {
      var prev = ST.clearDay(day, sc);
      toast(corto + ' vaciado: ' + prev.length + (prev.length === 1 ? ' parada' : ' paradas'), 'Deshacer', function () { ST.restoreDay(day, prev); toast('Programa recuperado'); });
    }
    if (list.some(function (b) { return b.who === 'all'; }))
      askScope('Se quitan ' + (list.length === 1 ? '1 parada' : list.length + ' paradas') + ' del ' + corto + '.' + (quedan > 0 ? ' Se queda lo fijo, lo ya hecho y lo reservado.' : ''), hacer, { titulo: 'Vaciar el día' });
    else hacer('all');
  }
  function ghostCard(n) {
    var g = n.ghost;
    return '<div class="blk"><div class="t">' + esc(g.start) + '</div><div class="card bcard pend ghost">' + pendBanner([n]) +
      '<div class="bi"><div class="bt" style="text-decoration:line-through">' + esc(g.title) + '</div><div class="bm">Quitado del programa</div></div></div></div>';
  }
  function rutaDia(day) {
    var pts = C.lineBlocks(ST.blocks(), day, myFam()).filter(function (b) { return b.status !== 'done' && b.n != null; })
      .map(function (b) { return C.ficha(b.n).ubicacion; });
    return C.mapsRuta(pts.length ? pts : [C.TRIP.hotel]);
  }
  /* Aviso de la taquilla TKTS de una parada de un plan. Se busca en planes.js al pintar, así sale también
     en los planes que ya estaban cargados. Si el bloque no guarda de qué plan viene, debe coincidir su nota. */
  function tktsDe(b) {
    if (b.type === 'fixed' || b.status === 'done') return '';
    var r = '';
    (window.PLANES || []).forEach(function (p) {
      if (r || p.dia !== b.day || (b.origen && b.origen !== p.id)) return;
      p.paradas.forEach(function (s) {
        if (r || !s.tkts) return;
        var igual = s.n != null ? b.n === s.n || (b.origen && b.n != null && (b.alt || []).indexOf(s.n) >= 0) : b.n == null && b.title === s.titulo;
        if (igual && (b.origen || (b.note || '') === (s.nota || ''))) r = s.tkts;
      });
    });
    return r;
  }
  function tktsNota(txt) {
    return txt ? '<div class="tkts" data-ficha="96" data-stop><b>Aquí puedes pasar por la taquilla TKTS</b>' + esc(txt) + '</div>' : '';
  }
  /* Parada opcional junto a un bloque de un plan: igual que el aviso de TKTS, se busca en planes.js al pintar. */
  function opcDe(b) {
    if (b.type === 'fixed' || b.status === 'done' || b.n == null) return null;
    var r = null;
    (window.PLANES || []).forEach(function (p) {
      if (r || p.dia !== b.day || (b.origen && b.origen !== p.id)) return;
      p.paradas.forEach(function (s) {
        if (!r && s.opc && s.n === b.n && (b.origen || (b.note || '') === (s.nota || ''))) r = s.opc;
      });
    });
    return r;
  }
  function opcNota(o) {
    return o ? '<div class="tkts" data-ficha="' + o.n + '" data-stop><b>Opcional: ' + esc(C.ficha(o.n).nombre) + '</b>' + esc(o.txt) + '</div>' : '';
  }
  // Nota al final del día de un plan
  function finalNota(p) {
    return p && p.final ? '<div class="tkts" style="cursor:default"><b>' + esc(p.final.titulo) + '</b>' + esc(p.final.txt) + '</div>' : '';
  }
  function finalDia(day, list) {
    return (window.PLANES || []).filter(function (p) {
      return p.dia === day && p.final && list.some(function (b) { return b.origen === p.id; });
    }).map(finalNota).join('');
  }
  function blockCard(b, warns) {
    var f = b.n != null ? C.ficha(b.n) : null;
    var s = C.blockStart(b), e = C.blockEnd(b);
    var pend = ST.pendingForBlock(b.id);
    var cls = 'card bcard' + (b.status === 'done' ? ' done' : '') + (b.type === 'fixed' ? ' fixed' : '') + (pend.length ? ' pend' : '');
    var meta = [];
    if (f) meta.push(esc(f.zona));
    if (b.booking && b.booking.ok) meta.push('<span style="color:var(--book);font-weight:700">Reservado</span>');
    var html = '<div class="blk"><div class="t">' + C.fmt(s) + '<small>' + C.fmt(e) + '</small></div>' +
      '<div class="' + cls + '" style="' + (f ? 'border-left-color:' + catColor(f) : '') + '" data-block="' + b.id + '">' +
      pendBanner(pend) +
      (f && thumb(f) ? '<img class="th" loading="lazy" src="' + thumb(f) + '" alt="">' : '') +
      '<div class="bi"><div class="bt">' + esc(C.blockTitle(b)) + '</div><div class="bm">' + whoChip(b.who) + meta.join(' · ') + '</div>';
    if (b.note) html += '<div class="small muted" style="margin-top:3px">' + esc(b.note) + '</div>';
    html += tktsNota(tktsDe(b)) + opcNota(opcDe(b));
    if (b.booking && b.booking.ok && b.booking.info) html += '<div class="small" style="margin-top:3px;color:var(--book)">' + esc(b.booking.info) + '</div>';
    var shown = warns.filter(function (w) { return w.nivel !== 'info' || !w.reserva || !(b.booking && b.booking.ok); });
    if (shown.length) html += '<div class="warns">' + shown.map(function (w) { return '<div class="warn w-' + w.nivel + '">' + esc(w.txt) + '</div>'; }).join('') + '</div>';
    html += '</div><div class="acts">';
    if (f) html += '<a class="btn maps small" target="_blank" rel="noopener" href="' + C.mapsDir(f) + '" data-stop>' + I.nav + ' Ir</a>';
    if (f) html += '<button class="btn ghost small" data-ficha="' + f.num + '" data-stop>' + I.doc + ' Ficha</button>';
    if (f && f.categoria !== 'Broadway' && b.type !== 'fixed' && b.status !== 'done' && ST.canEdit(b)) html += '<button class="btn ghost small" data-cambiar="' + b.id + '" data-stop>' + I.swap + ' Cambiar</button>';
    if (b.type !== 'fixed' && ST.canEdit(b)) html += '<button class="btn ghost small" data-done="' + b.id + '" data-stop>' + (b.status === 'done' ? 'Deshacer' : I.check + ' Hecho') + '</button>';
    html += '</div></div></div>';
    return html;
  }

  // Alternativas para sustituir una parada cargada de un plan o una sugerencia: las que no están ya hechas o programadas
  // + alternativas de la ficha (cerca y de duración parecida) que estén abiertas a esa hora ese día
  function subsFor(b) {
    var st = C.placeState(ST.blocks(), myFam()), seen = {};
    var list = (b.alt || []).concat(C.alternativas(b.n).map(function (a) { return a.n; }));
    return list.filter(function (x) {
      var g = C.ficha(x);
      if (!g || st[x] || seen[x] || x === b.n) return false;
      seen[x] = 1;
      return !C.fitsHours(g, b.day, C.toMin(b.start), g.plan.dur);
    });
  }
  function substitute(b, n) {
    var g = C.ficha(n);
    var nb = Object.assign({}, b, { n: n, dur: g.plan.dur, note: '', booking: null,
      alt: [b.n].concat((b.alt || []).filter(function (y) { return y !== n; })) });
    if (b.who === 'all') setTimeout(function () { askScope('¿Sustituir por «' + g.nombre + '» para todo el grupo o solo para tu familia?', function (sc) { ST.updateBlock(b, nb, sc); toast('Sustituido por ' + g.nombre); }); }, 30);
    else { ST.updateBlock(b, nb, 'all'); toast('Sustituido por ' + g.nombre); }
  }
  function openCambiar(id) {
    var b = S.blocks[id];
    if (!b || !ST.canEdit(b)) return;
    var f = C.ficha(b.n), subs = subsFor(b);
    var html = '<div class="kicker">' + bullet(f) + esc(f.nombre) + ' · ' + DIAS[b.day - 1].corto + ' ' + esc(b.start) + '</div>';
    html += subs.length ? '<div class="list">' + subs.map(function (x) {
      var g = C.ficha(x), tr = C.travel({ n: b.n }, { n: x });
      return '<div class="card pad altrow"><div style="flex:1;min-width:0"><div class="bt">' + bullet(g) + esc(g.nombre) + '</div><div class="small muted">' + esc(g.zona) + ' · ' + C.durTxt(g.plan.dur) + ' · ' + modeTxt(tr) + ' desde ' + esc(f.nombre) + '</div></div>' +
        '<button class="btn ghost small" data-ficha="' + x + '">' + I.doc + '</button><button class="btn yellow small" data-sub="' + x + '">Cambiar</button></div>';
    }).join('') + '</div>' : '<p class="muted">No hay alternativas cercanas abiertas a esa hora.</p>';
    openSheet('Cambiar por…', html, function (el) {
      el.querySelectorAll('[data-sub]').forEach(function (x) { x.onclick = function () { closeSheet(); substitute(b, +x.dataset.sub); }; });
    });
  }

  // Marca o desmarca un bloque como reservado, conservando los datos de la reserva
  function toggleBooking(id) {
    var b = S.blocks[id];
    if (!b || !ST.canEdit(b)) return;
    var ok = !(b.booking && b.booking.ok);
    function guardar(sc) {
      var act = S.blocks[id];   // puede haber cambiado desde otro móvil mientras se preguntaba
      if (!act || !ST.canEdit(act)) return;
      ST.updateBlock(act, Object.assign({}, act, { booking: { ok: ok, info: (act.booking && act.booking.info) || '' } }), sc);
      toast(ok ? 'Marcado como reservado' : 'Marcado como sin reservar');
    }
    if (b.who === 'all') askScope(ok ? '¿La reserva es para todo el grupo o solo para tu familia?' : '¿Quitar la reserva para todo el grupo o solo para tu familia?', guardar);
    else guardar('all');
  }

  /* editor de bloque */
  function editBlock(id) {
    var b = S.blocks[id];
    if (!b) return;
    if (!ST.canEdit(b)) {
      var fo = b.n != null ? C.ficha(b.n) : null;
      openSheet('Plan de la otra familia', '<div class="fttl" style="font-size:21px">' + esc(C.blockTitle(b)) + '</div><p>' + DIAS[b.day - 1].largo + ', de ' + C.fmt(C.blockStart(b)) + ' a ' + C.fmt(C.blockEnd(b)) + '</p>' +
        (b.note ? '<p class="muted">' + esc(b.note) + '</p>' : '') + '<p class="small muted">Solo lo puede cambiar la otra familia.</p>' +
        (fo ? '<div class="actionbar"><button class="btn ghost" data-ficha="' + fo.num + '">' + I.doc + ' Ver ficha</button></div>' : ''));
      return;
    }
    var f = b.n != null ? C.ficha(b.n) : null;
    var html = '';
    if (f) html += '<div class="kicker">' + bullet(f) + esc(f.categoria) + ' · ' + esc(f.zona) + '</div>';
    html += '<div class="fttl" style="font-size:21px">' + esc(C.blockTitle(b)) + '</div>';
    if (!f) html += '<label class="f">Título</label><input type="text" id="eb-title" value="' + esc(b.title || '') + '">';
    html += '<div class="filters"><div><label class="f">Día</label><select id="eb-day">' + misDias().map(function (d) { return '<option value="' + d.n + '"' + (d.n === b.day ? ' selected' : '') + '>' + d.corto + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="f">Hora de inicio</label><input type="time" id="eb-start" value="' + esc(b.start) + '"></div></div>' +
      '<label class="f">Duración (min)</label><input type="number" id="eb-dur" min="5" step="5" value="' + C.blockDur(b) + '">';
    if (f && f.plan.fun) html += '<div class="small muted" style="margin-top:4px">' + esc(C.hoursTxt(f, b.day)) + '</div>';
    else if (f) html += '<div class="small muted" style="margin-top:4px">Horario ese día: ' + esc(C.hoursTxt(f, b.day)) + '</div>';
    html += '<p class="small muted" style="margin:10px 0 0">' + (b.who === 'all' ? 'Plan de todo el grupo' : 'Plan solo de tu familia') + (b.by ? ' · último cambio: ' + esc(b.by) : '') + '</p>';
    if (b.who !== 'all') html += '<label class="toggle"><input type="checkbox" id="eb-share"> Pasarlo a todo el grupo</label>';
    if (b.type !== 'fixed') html += '<label class="f">Estado</label><div class="seg" id="eb-st">' + [['plan', 'Pendiente'], ['done', 'Hecho']].map(function (x) { return '<button data-s="' + x[0] + '" class="' + ((b.status || 'plan') === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (f && f.reserva && f.reserva.tipo !== 'no' && !C.extFor(f, C.blockDur(b)) || (b.booking && b.booking.ok)) {
      var bk = b.booking || {};
      html += '<label class="toggle" style="margin-top:14px"><input type="checkbox" id="eb-ok" ' + (bk.ok ? 'checked' : '') + '> Reservado</label>' +
        '<input type="text" id="eb-info" placeholder="Datos de la reserva: hora, localizador, butacas…" value="' + esc(bk.info || '') + '">';
    }
    var subs = f ? subsFor(b) : [];
    if (subs.length) html += '<label class="f">Sustituir por</label><div class="fchips" id="eb-subs">' + subs.map(function (x) { var g = C.ficha(x); return '<button class="chip" data-sub="' + x + '">' + bullet(g) + esc(g.nombre) + '</button>'; }).join('') + '</div>';
    html += '<label class="f">Nota</label><textarea id="eb-note" placeholder="Opcional">' + esc(b.note || '') + '</textarea>';
    html += '<div class="actionbar"><button class="btn ghost" id="eb-del" style="color:var(--err)">Quitar del programa</button><button class="btn yellow" id="eb-save">Guardar</button></div>';
    openSheet(f ? 'Bloque del programa' : 'Bloque', html, function (el) {
      var st = b.status || 'plan';
      el.querySelectorAll('#eb-st button').forEach(function (x) { x.onclick = function () { st = x.dataset.s; el.querySelectorAll('#eb-st button').forEach(function (y) { y.classList.toggle('on', y === x); }); }; });
      $('#eb-save', el).onclick = function () {
        var nb = Object.assign({}, b, {
          day: +$('#eb-day', el).value, start: $('#eb-start', el).value || b.start,
          dur: Math.max(5, +$('#eb-dur', el).value || C.blockDur(b)), status: st,
          note: $('#eb-note', el).value.trim()
        });
        if ($('#eb-title', el)) nb.title = $('#eb-title', el).value.trim() || 'Bloque';
        if ($('#eb-ok', el)) nb.booking = { ok: $('#eb-ok', el).checked, info: $('#eb-info', el).value.trim() };
        if ($('#eb-share', el) && $('#eb-share', el).checked) nb.who = 'all';
        closeSheet();
        if (b.who === 'all') setTimeout(function () { askScope('¿Este cambio es para todo el grupo o solo para tu familia?', function (sc) { ST.updateBlock(b, nb, sc); toast('Guardado'); }); }, 30);
        else { ST.updateBlock(b, nb, 'all'); toast('Guardado'); }
      };
      el.querySelectorAll('[data-sub]').forEach(function (x) {
        x.onclick = function () { closeSheet(); substitute(b, +x.dataset.sub); };
      });
      $('#eb-del', el).onclick = function () {
        closeSheet();
        if (b.who === 'all') setTimeout(function () { askScope('¿Quitarlo para todo el grupo o solo para tu familia?', function (sc) { ST.removeBlock(b, sc); toast('Quitado del programa'); }); }, 30);
        else { ST.removeBlock(b, 'all'); toast('Quitado del programa'); }
      };
    });
  }
  function newFreeBlock(day) {
    var html = '<label class="f">Qué</label><input type="text" id="nb-t" placeholder="Descanso, compras, cena…">' +
      '<div class="filters"><div><label class="f">Hora</label><input type="time" id="nb-s" value="17:00"></div><div><label class="f">Duración (min)</label><input type="number" id="nb-d" value="60" step="5"></div></div>' +
      '<label class="toggle"><input type="checkbox" id="nb-h"> Es en el hotel</label>' +
      '<div class="actionbar"><button class="btn yellow" id="nb-ok">Añadir al ' + DIAS[day - 1].corto + '</button></div>';
    openSheet('Bloque libre', html, function (el) {
      $('#nb-ok', el).onclick = function () {
        var nb = { day: day, start: $('#nb-s', el).value || '17:00', dur: +$('#nb-d', el).value || 60, type: 'free', title: $('#nb-t', el).value.trim() || 'Bloque libre', status: 'plan', place: $('#nb-h', el).checked ? 'hotel' : null };
        closeSheet();
        setTimeout(function () { askScope('«' + nb.title + '» el ' + DIAS[day - 1].corto + ' a las ' + nb.start, function (sc) { ST.addBlocks([nb], whoFor(sc)); toast('Añadido'); }); }, 30);
      };
    });
  }

  /* ---------- SUGERENCIAS ---------- */
  var SUG_TABS = [['planes', 'Planes conjuntos'], ['sug', 'Sugerencias'], ['familia', 'Planes de familia']];
  function sugTabs(tab) {
    return '<div class="seg" style="margin-bottom:10px">' + SUG_TABS.map(function (x) { return '<button data-sugtab="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function bindSugTabs() {
    document.querySelectorAll('[data-sugtab]').forEach(function (b) { b.onclick = function () { ST.setUi({ sugTab: b.dataset.sugtab }); }; });
  }
  // Paradas de una propuesta → bloques del programa (guardan las alternativas para poder sustituir)
  function stopsToBlocks(stops, day, origen) {
    return stops.map(function (s) {
      if (s.n == null) {
        var fb = { day: day, start: C.fmt(s.start), dur: s.dur, status: 'plan', type: 'free', title: s.titulo, place: s.libre === 'descanso' ? 'hotel' : s.libre === 'musical' ? 'teatros' : null };
        if (s.nota) fb.note = s.nota;
        if (origen) fb.origen = origen;
        return fb;
      }
      var alts = (s.cands || []).filter(function (x) { return x !== s.n; });
      var b = { day: day, n: s.n, start: C.fmt(s.start), dur: s.dur, status: 'plan', type: 'place', note: s.nota || '' };
      if (alts.length) b.alt = alts;
      if (origen) b.origen = origen;
      return b;
    });
  }
  function stopsHtml(g) {
    return '<ul class="stops">' + g.stops.map(function (s) {
      var f = s.n != null ? C.ficha(s.n) : null;
      return '<li><span class="st">' + C.fmt(s.start) + '</span><span class="sn">' + (f ? bullet(f) + '<a href="#" data-ficha="' + f.num + '">' + esc(f.nombre) + '</a>' + (C.isImp(f, myFam()) ? ' <span class="badge I">I</span>' : '') : '<b>' + esc(s.titulo) + '</b>') +
        '<small>' + (s.nota ? esc(s.nota) + ' · ' : '') + C.durTxt(s.dur) + (s.tr && s.tr.min ? ' · ' + modeTxt(s.tr) : '') + (s.sustituye ? ' · en lugar de ' + esc(C.ficha(s.sustituye).nombre) : '') + '</small>' + tktsNota(s.tkts) + opcNota(s.opc) + '</span></li>';
    }).join('') + '</ul>' +
      (g.dropped.length ? '<div class="dropped">Sin: ' + g.dropped.map(function (x) { return esc(C.ficha(x.n).nombre) + ' (' + esc(x.why) + ')'; }).join(' · ') + '</div>' : '');
  }
  function renderSug() {
    var tab = S.ui.sugTab || 'planes';
    if (tab === 'planes') return renderPlanes();
    if (tab === 'familia') return renderPlanesFamilia();
    var day = curDay();
    var d = DIAS[day - 1];
    var aud = S.ui.sugMine || d.fam ? myFam() : 'all';
    var lv = S.ui.nivel;
    var tipo = C.diaTipo(day, aud);
    var html = header('Sugerencias', 'Itinerarios que evitan lo ya visto');
    html += '<main>' + sugTabs(tab) + dayChips(day, 'data-day');
    html += '<div class="seg" id="lv">' + window.NIVELES.map(function (n) { return '<button data-lv="' + n.id + '" class="' + (lv === n.id ? 'on' : '') + '">' + n.nombre + '</button>'; }).join('') + '</div>';
    html += '<label class="toggle"><input type="checkbox" id="sugMine" ' + (S.ui.sugMine ? 'checked' : '') + '> Solo para mi familia (incluye lo que ha visto la otra familia)</label>';
    var sugs = C.suggestionsFor(day, lv, ST.blocks(), aud, window.SUGERENCIAS, myFam());
    var existing = C.lineBlocks(ST.blocks(), day, aud).filter(function (b) { return b.type !== 'fixed'; });
    html += '<p class="small muted" style="margin:6px 0 4px">' + d.largo + (tipo === 'llegada' ? ' · llegada al hotel hacia las 21:00' : tipo === 'salida' ? ' · check-out al salir por la mañana y salida al aeropuerto a las 18:00' : ' · de 9:00 a 23:00') +
      (existing.length ? ' · se respetan los ' + existing.length + ' bloques ya programados' : '') + '</p>';
    if (!sugs.length) html += '<div class="card empty"><div class="big">Sin sugerencias</div>Todo lo que proponíamos para este día ya está visto o programado. Prueba con otro nivel o elige en el banco.</div>';
    html += '<div class="list">';
    sugs.forEach(function (g, i) {
      html += '<div class="card scard"><h3>' + esc(g.tema.titulo) + '</h3><div class="sz">' + esc(g.tema.zona) + ' · ' + C.fmt(g.start) + '–' + C.fmt(g.end) + '</div><p class="sr">' + esc(g.tema.resumen) + '</p>' + stopsHtml(g) +
        '<div style="margin-top:12px"><button class="btn yellow full" data-confirm="' + i + '">' + I.check + ' Confirmar para el ' + d.corto + '</button></div></div>';
    });
    html += '</div></main>';
    $('#app').innerHTML = html;
    bindSugTabs();
    document.querySelectorAll('[data-lv]').forEach(function (b) { b.onclick = function () { ST.setUi({ nivel: b.dataset.lv }); }; });
    $('#sugMine').onchange = function (e) { ST.setUi({ sugMine: e.target.checked }); };
    document.querySelectorAll('[data-confirm]').forEach(function (b) {
      b.onclick = function () {
        var g = sugs[+b.dataset.confirm];
        var list = stopsToBlocks(g.stops, day);
        function apply(sc) {
          ST.addBlocks(list, whoFor(sc), 'ha confirmado «' + g.tema.titulo + '» (' + list.length + ' planes)');
          ST.setUi({ view: 'programa', day: day });
          toast('Añadido al ' + d.corto + ': ' + list.length + ' planes');
        }
        if (S.ui.sugMine) apply('mine');
        else askScope('«' + g.tema.titulo + '» el ' + d.corto, apply);
      };
    });
  }

  /* ---------- PLANES CONJUNTOS ---------- */
  // Un plan de media jornada no se ofrece si su franja ya tiene planes en el programa
  function franjaOcupada(p, day, fam) {
    if (p.tipo === 'completo' || !p.paradas.length) return null;
    var u = p.paradas[p.paradas.length - 1], fu = u.n != null ? C.ficha(u.n) : null;
    var a = C.toMin(p.paradas[0].t), z = C.toMin(u.t) + (u.d || (fu && fu.plan && fu.plan.dur) || 60);
    var hay = C.lineBlocks(ST.blocks(), day, fam).some(function (b) { return b.type !== 'fixed' && C.blockStart(b) < z && C.blockEnd(b) > a; });
    return hay ? 'Ya hay planes en el programa entre las ' + C.fmt(a) + ' y las ' + C.fmt(z) + '.' : null;
  }
  function planCard(p, g, tipo, extra, btn, ocup) {
    return '<div class="card scard"><div class="kicker">' + esc(tipo ? tipo.nombre : '') + extra + '</div><h3>' + esc(p.titulo) + '</h3><div class="sz">' + esc(p.zona) + (!ocup && g.stops.length ? ' · ' + C.fmt(g.start) + '–' + C.fmt(g.end) : '') + '</div><p class="sr">' + esc(p.resumen) + '</p>' +
      (ocup ? '<p class="small muted" style="margin:8px 0 0">' + esc(ocup) + '</p>' : stopsHtml(g) + (g.stops.length ? finalNota(p) : '') + (g.stops.length ? '<div style="margin-top:12px">' + btn + '</div>' : '')) + '</div>';
  }
  function renderPlanes() {
    var day = curDay();
    var d = DIAS[day - 1];
    var html = header('Sugerencias', 'Planes para ir las dos familias juntas');
    html += '<main>' + sugTabs('planes') + dayChips(day, 'data-day');
    var planes = (window.PLANES || []).filter(function (p) { return p.dia === day && !p.fam; });
    var existing = C.lineBlocks(ST.blocks(), day, 'all').filter(function (b) { return b.type !== 'fixed'; });
    html += '<p class="small muted" style="margin:6px 0 4px">' + d.largo + (existing.length ? ' · se respetan los ' + existing.length + ' bloques ya programados' : '') + '</p>';
    var gens = planes.map(function (p) {
      return C.generate({ titulo: p.titulo, zona: p.zona, resumen: p.resumen, niveles: { plan: p.paradas } }, 'plan', day, ST.blocks(), 'all', myFam());
    });
    if (!planes.length) html += '<div class="card empty"><div class="big">Sin planes conjuntos</div>' + (day === 1 ? 'El día de llegada no tiene planes conjuntos.' : d.fam ? 'Este día solo está en el programa de tu familia.' : 'Los planes de este día aún no están preparados.') + '</div>';
    html += '<div class="list">';
    planes.forEach(function (p, i) {
      var g = gens[i];
      var tipo = (window.PLANES_TIPOS || []).filter(function (t) { return t.id === p.tipo; })[0];
      html += planCard(p, g, tipo, '', '<button class="btn yellow full" data-plan="' + i + '">' + I.check + ' Cargar en el ' + d.corto + '</button>', franjaOcupada(p, day, 'all'));
    });
    html += '</div></main>';
    $('#app').innerHTML = html;
    bindSugTabs();
    document.querySelectorAll('[data-plan]').forEach(function (b) {
      b.onclick = function () {
        var p = planes[+b.dataset.plan], g = gens[+b.dataset.plan];
        var list = stopsToBlocks(g.stops, day, p.id);
        askScope('«' + p.titulo + '» el ' + d.corto, function (sc) {
          ST.addBlocks(list, whoFor(sc), 'ha cargado el plan «' + p.titulo + '» (' + list.length + ' paradas)');
          ST.setUi({ view: 'programa', day: day });
          toast('Cargado en el ' + d.corto + ': ' + list.length + ' paradas');
        });
      };
    });
  }
  function renderPlanesFamilia() {
    var day = curDay();
    var d = DIAS[day - 1];
    var fam = myFam();
    var html = header('Sugerencias', 'Planes solo para tu familia');
    html += '<main>' + sugTabs('familia') + dayChips(day, 'data-day');
    var planes = (window.PLANES || []).filter(function (p) { return p.dia === day && planDeFam(p, fam); });
    var existing = C.lineBlocks(ST.blocks(), day, fam).filter(function (b) { return b.type !== 'fixed'; });
    html += '<p class="small muted" style="margin:6px 0 4px">' + d.largo + (existing.length ? ' · se respetan los ' + existing.length + ' bloques ya programados' : '') + '</p>';
    var gens = planes.map(function (p) {
      return C.generate({ titulo: p.titulo, zona: p.zona, resumen: p.resumen, niveles: { plan: p.paradas } }, 'plan', day, ST.blocks(), fam, fam);
    });
    if (!planes.length) html += '<div class="card empty"><div class="big">Sin planes de familia</div>Este día no tiene planes solo para tu familia.</div>';
    html += '<div class="list">';
    planes.forEach(function (p, i) {
      var g = gens[i];
      var tipo = (window.PLANES_TIPOS || []).filter(function (t) { return t.id === p.tipo; })[0];
      html += planCard(p, g, tipo, ' · solo tu familia', '<button class="btn yellow full" data-fplan="' + i + '">' + I.check + ' Cargar en el ' + d.corto + ' para mi familia</button>', franjaOcupada(p, day, fam));
    });
    html += '</div></main>';
    $('#app').innerHTML = html;
    bindSugTabs();
    document.querySelectorAll('[data-fplan]').forEach(function (b) {
      b.onclick = function () {
        var p = planes[+b.dataset.fplan], g = gens[+b.dataset.fplan];
        var list = stopsToBlocks(g.stops, day, p.id);
        ST.addBlocks(list, fam, 'ha cargado el plan «' + p.titulo + '» (' + list.length + ' paradas)');
        ST.setUi({ view: 'programa', day: day });
        toast('Cargado en el ' + d.corto + ': ' + list.length + ' paradas');
      };
    });
  }

  /* ---------- ENLACE entre un plan común y uno de familia ---------- */
  // Si el día tiene un plan común de media jornada y, en la otra media, un plan de una
  // familia (la mía o la otra), devuelve el aviso para enlazarlos y dónde va en el programa.
  // fam: 'A' o 'B' (una familia) o 'AB' (plan de familia que puede cargar cualquiera de las dos)
  function planDeFam(p, f) { return !!p.fam && (p.fam === f || p.fam === 'AB'); }
  function planPorId(id) { return (window.PLANES || []).filter(function (p) { return p.id === id; })[0]; }
  function enlaceDia(day, fam) {
    var bl = ST.blocks().filter(function (b) { return b.day === day && b.status !== 'skip' && b.origen; });
    function cargados(test) {
      var out = [];
      bl.forEach(function (b) { var p = planPorId(b.origen); if (p && out.indexOf(p) < 0 && test(b, p)) out.push(p); });
      return out;
    }
    var other = ST.otherFam();
    function deFam(f) { return cargados(function (b, p) { return planDeFam(p, f) && b.who === f; }); }
    var comunes = cargados(function (b, p) { return !p.fam && p.tipo !== 'completo' && C.covers(b.who, fam); });
    var com = null, mio = null, suyo = null;
    comunes.forEach(function (c) {
      if (com) return;
      var m = deFam(fam).filter(function (x) { return x.tipo !== c.tipo; })[0];
      var o = deFam(other).filter(function (x) { return x.tipo !== c.tipo; })[0];
      if (m || o) { com = c; mio = m || null; suyo = o || null; }
    });
    if (!com) return null;
    function bloques(id, f) { return bl.filter(function (b) { return b.origen === id && C.covers(b.who, f); }); }
    var bc = bloques(com.id, fam);
    if (!bc.length) return null;
    var bf = mio ? bloques(mio.id, fam) : [];
    var manana = com.tipo === 'manana';
    // último bloque de la mañana y primero de la tarde (de mi familia)
    var bm = manana ? bc : bf, bt = manana ? bf : bc;
    var last = bm.length ? bm.reduce(function (a, b) { return C.blockEnd(b) > C.blockEnd(a) ? b : a; }) : null;
    var first = bt.length ? bt.reduce(function (a, b) { return C.blockStart(b) < C.blockStart(a) ? b : a; }) : null;
    var e = (window.PLANES_ENLACES || []).filter(function (x) { return x.dia === day && x.comun === com.id; })[0];
    var titulo, texto, lineas = [];
    if (e) {
      titulo = e.titulo; texto = e.texto;
      if (mio && e.fam[mio.id]) lineas.push([fam, e.fam[mio.id]]);
      if (suyo && e.fam[suyo.id]) lineas.push([other, e.fam[suyo.id]]);
    }
    if (!e || (mio && !e.fam[mio.id])) {
      // sin enlace escrito: se calcula con el traslado estimado
      titulo = manana ? 'Os separáis' : 'Os juntáis';
      texto = manana ? 'La parte común termina a las ' + C.fmt(C.blockEnd(last)) + ' en ' + C.blockTitle(last) + '.'
        : 'Punto de encuentro: ' + C.blockTitle(first) + ', a las ' + C.fmt(C.blockStart(first)) + '.';
      lineas = [];
      if (mio && last && first) {
        var tr = C.travel(last, first), free = C.blockStart(first) - C.blockEnd(last);
        var marg = free < tr.min ? ' Faltan ' + (tr.min - free) + ' min.' : '';
        lineas.push([fam, (manana ? 'Hasta ' + C.blockTitle(first) + ' (' + C.fmt(C.blockStart(first)) + ')' : 'Desde ' + C.blockTitle(last) + ' (' + C.fmt(C.blockEnd(last)) + ')') + ': ' + modeTxt(tr) + '.' + marg]);
      }
      if (suyo) lineas.push([other, (manana ? 'Sigue con «' : 'Llega desde «') + suyo.titulo + '».']);
    }
    var html = '<div class="gap"><div class="gl"></div><div class="enlace"><div class="et">' + I.route + esc(titulo) + '</div>' +
      (texto ? '<p>' + esc(texto) + '</p>' : '') +
      lineas.map(function (l) { return '<div class="ef">' + whoChip(l[0]) + esc(l[1]) + '</div>'; }).join('') + '</div></div>';
    // va delante del primer bloque de la tarde; si mi familia no tiene tarde propia, detrás de la mañana común
    return first ? { antes: first.id, html: html } : { despues: last.id, html: html };
  }

  /* ---------- BANCO ---------- */
  function renderBanco() {
    var b = S.ui.banco;
    var fam = myFam();
    var st = C.placeState(ST.blocks(), fam);
    var html = header('Lugares', window.FICHAS.length + ' fichas');
    html += '<main><div class="search"><input type="search" id="q" placeholder="Buscar: pizza, mirador, Brooklyn…" value="' + esc(b.q) + '"></div>';
    html += '<div class="fchips" style="margin-top:8px">' + ['', 'I', 'B'].map(function (c) { return '<button class="chip ' + (b.clas === c ? 'on' : '') + '" data-clas="' + c + '">' + (c === '' ? 'Todas' : c === 'I' ? 'Imprescindibles' : 'Otras opciones') + '</button>'; }).join('') + '</div>' +
      '<div class="fchips">' + [['', 'Cualquier estado'], ['libre', 'Por hacer'], ['programado', 'Programadas'], ['hecho', 'Hechas']].map(function (x) { return '<button class="chip ' + (b.estado === x[0] ? 'on' : '') + '" data-est="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    html += '<div class="filters"><select id="cat"><option value="">Todas las categorías</option>' + CATS.map(function (c) { return '<option ' + (b.cat === c ? 'selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
      '<select id="dia"><option value="">Cualquier día</option>' + misDias().map(function (d) { return '<option value="' + d.n + '"' + (String(b.dia) === String(d.n) ? ' selected' : '') + '>Abierto el ' + d.corto + '</option>'; }).join('') + '</select></div>';
    var q = b.q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    var res = F.filter(function (f) {
      if (b.clas && (C.isImp(f, fam) ? 'I' : 'B') !== b.clas) return false;
      if (b.cat && f.categoria !== b.cat) return false;
      var e = st[f.num] ? st[f.num].estado : 'libre';
      if (b.estado && e !== b.estado) return false;
      if (b.dia) {
        var dd = +b.dia;
        if (f.plan.fun ? !C.funciones(f, dd).length : C.hoursOn(f, dd).closed) return false;
      }
      if (q) {
        var hay = (f.nombre + ' ' + f.subtitulo + ' ' + f.zona + ' ' + f.categoria + ' ' + strip(f.que_es.join(' '))).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        if (q.split(/\s+/).some(function (w) { return hay.indexOf(w) < 0; })) return false;
      }
      return true;
    });
    html += '<p class="small muted">' + res.length + ' de ' + F.length + '</p><div class="list">';
    res.forEach(function (f) { html += placeCard(f, st[f.num]); });
    html += '</div></main>';
    $('#app').innerHTML = html;
    var qi = $('#q');
    qi.oninput = function () { b.q = qi.value; clearTimeout(qi._t); qi._t = setTimeout(function () { ST.setUi({ banco: b }); setTimeout(function () { var x = $('#q'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 0); }, 250); };
    document.querySelectorAll('[data-clas]').forEach(function (x) { x.onclick = function () { b.clas = x.dataset.clas; ST.setUi({ banco: b }); }; });
    document.querySelectorAll('[data-est]').forEach(function (x) { x.onclick = function () { b.estado = x.dataset.est; ST.setUi({ banco: b }); }; });
    $('#cat').onchange = function (e) { b.cat = e.target.value; ST.setUi({ banco: b }); };
    $('#dia').onchange = function (e) { b.dia = e.target.value; ST.setUi({ banco: b }); };
  }
  function stateBadge(s) {
    if (!s) return '';
    return s.estado === 'hecho' ? '<span class="badge done">Hecho</span>' : '<span class="badge plan">' + DIAS[s.day - 1].corto + '</span>';
  }
  function placeCard(f, s, extra) {
    return '<div class="card pcard" data-ficha="' + f.num + '">' + (thumb(f) ? '<img loading="lazy" src="' + thumb(f) + '" alt="">' : '') + '<div class="pi"><div class="pn">' + bullet(f) + '<span>' + esc(f.nombre) + '</span></div>' +
      '<div class="pz">' + esc(f.categoria) + ' · ' + esc(f.zona) + '</div><div class="pt">' + (C.isImp(f, myFam()) ? '<span class="badge I">Imprescindible</span>' : '') + stateBadge(s) +
      f.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' + (extra || '') + '</div></div>';
  }

  /* ---------- FICHA ---------- */
  /* Recordatorio de TKTS (pedido por Carlo, 29/12/2026): en las fichas de Broadway y en Viaje.
     Horarios del 1 al 3 de enero según tdf.org el 29/12/2026; los siguientes aún no estaban publicados. */
  function tktsHtml() {
    var tiendas = [];
    if (!isIOS) tiendas.push(['App TKTS' + (isAndroid ? '' : ' · Android'), 'https://play.google.com/store/apps/details?id=com.TDF.AndroidTdf']);
    if (!isAndroid) tiendas.push(['App TKTS' + (isIOS ? '' : ' · iPhone'), 'https://apps.apple.com/es/app/tkts/id391589404']);
    tiendas.push(['Obras y horarios de hoy (web)', 'https://www.tdf.org/discount-ticket-programs/tkts-by-tdf/tkts-live/']);
    return '<div class="resbox"><b>Hasta 50 % de descuento</b> para funciones del mismo día y matinés del día siguiente.' +
      '<div class="small" style="margin:6px 0">Solo en taquilla: la app sirve para ver qué obras hay. Máximo 6 entradas por persona · cargo de $8 por entrada.</div>' +
      '<div class="small" style="margin:6px 0"><b>Times Square</b> (Broadway con W 47th St): vie 1 a dom 3, 11:00–20:00.<br><b>Lincoln Center</b> (61 W 62nd St): sáb 2 y dom 3, 11:00–18:00; vie 1 cerrada.<br>Desde el lun 4, mirar el horario en la web.</div>' +
      tiendas.map(function (l) { return '<a class="lnk" target="_blank" rel="noopener" href="' + l[1] + '"><span>' + l[0] + '</span><span>↗</span></a>'; }).join('') +
      '<div class="row-btns" style="margin-top:8px"><button class="btn ghost small" data-ficha="96">Ficha de la taquilla</button></div></div>';
  }

  function openFicha(n) {
    var f = C.ficha(n);
    if (!f) return;
    var fam = myFam();
    var st = C.placeState(ST.blocks(), fam)[n];
    var cr = f.creditos || {};
    var h = '';
    if (f.fotos && f.fotos.hero) {
      var c = cr[f.fotos.hero];
      h += '<div class="hero"><img src="' + img(f.fotos.hero) + '" alt="' + esc(f.fotos.alt || '') + '">' + (c ? '<span class="cr">© ' + esc(c.autor) + ' · ' + esc(c.licencia) + '</span>' : '') + '</div>';
    }
    h += '<div class="kicker">' + bullet(f) + esc(f.categoria) + ' · ' + esc(f.zona) + (C.isImp(f, fam) ? ' <span class="badge I">Imprescindible</span>' : '') + '</div>';
    h += '<div class="fttl">' + esc(f.nombre) + '</div><p class="fsub">' + esc(f.subtitulo) + '</p>';
    h += '<div class="tags">' + f.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>';
    // estado en el programa
    var mine = ST.blocks().filter(function (b) { return b.n === n && b.status !== 'skip'; });
    if (mine.length) h += '<div class="card pad small" style="margin-bottom:10px">' + mine.map(function (b) {
      return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:3px 0"><span><b>' + DIAS[b.day - 1].corto + ' ' + esc(b.start) + '</b> ' + whoChip(b.who) + ' ' + (b.status === 'done' ? '<span class="badge done">Hecho</span>' : '') +
        (b.booking && b.booking.ok ? '<br><span style="color:var(--book)">Reservado' + (b.booking.info ? ': ' + esc(b.booking.info) : '') + '</span>' : '') + '</span><button class="btn ghost small" data-goblock="' + b.id + '">Ver</button></div>';
    }).join('') + '</div>';
    h += '<div class="row-btns"><a class="btn maps" target="_blank" rel="noopener" href="' + C.mapsDir(f) + '">' + I.nav + ' Cómo llegar</a><a class="btn ghost" target="_blank" rel="noopener" href="' + C.mapsVer(f) + '">' + I.pin + ' Ver en mapa</a></div>';
    // horario en nuestros días
    h += '<div class="fsec"><h3>' + (f.plan.fun ? 'Funciones en nuestros días' : 'Horario en nuestros días') + '</h3><div class="hours7">' + misDias().map(function (d) {
      var txt, closed;
      if (f.plan.fun) { var fs = C.funciones(f, d.n); closed = !fs.length; txt = closed ? '—' : fs.join('<br>'); }
      else { var hh = C.hoursOn(f, d.n); closed = hh.closed; txt = closed ? 'Cerrado' : (hh.open === 0 && hh.close >= 1440 ? '24 h' : C.fmt(hh.open) + '<br>' + C.fmt(hh.close)); }
      return '<div class="' + (closed ? 'closed' : '') + '"><b>' + d.corto + '</b>' + txt + '</div>';
    }).join('') + '</div><p class="small muted" style="margin-top:6px">Duración prevista: ' + C.durTxt(f.plan.dur) + ' · desde el hotel ' + modeTxt(C.travel({ place: 'hotel' }, { n: n })) + '</p></div>';
    if (f.categoria === 'Broadway' && f.plan.fun) h += '<div class="fsec"><h3>Recordatorio · Entradas en TKTS</h3>' + tktsHtml() + '</div>';
    h += '<div class="fsec"><h3>De qué se trata</h3>' + f.que_es.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>';
    h += '<div class="fsec"><h3>En la práctica</h3><dl class="prac">' + f.practica.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + r[1] + (r[2] ? '<small>' + r[2] + '</small>' : '') + '</dd>'; }).join('') + '</dl></div>';
    (f.secciones || []).forEach(function (s) {
      h += '<div class="fsec"><h3>' + esc(s.titulo) + '</h3>';
      if (s.tipo === 'route') h += '<ol class="route">' + s.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
      else if (s.tipo === 'table') h += '<table class="t"><tr>' + s.cab.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr>' + s.filas.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' + (s.nota ? '<p class="small muted">' + s.nota + '</p>' : '');
      else h += s.items.map(function (x) { return '<p>' + x + '</p>'; }).join('');
      h += '</div>';
    });
    if (f.empresas) {
      h += '<div class="fsec"><h3>Empresas</h3>' + f.empresas.map(function (e) {
        return '<div class="card empresa"><h4>' + esc(e.nombre) + (e.rec ? ' <span class="badge done">Recomendada</span>' : '') + '</h4><dl class="prac">' + e.filas.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>' +
          (e.enlace ? '<a class="btn ghost small" style="margin-top:8px" target="_blank" rel="noopener" href="' + esc(e.enlace[1]) + '">' + esc(e.enlace[0]) + ' ↗</a>' : '') + '</div>';
      }).join('') + (f.empresas_nota ? '<p class="small muted">' + f.empresas_nota + '</p>' : '') + '</div>';
    }
    if (f.aviso && f.aviso.length) h += '<div class="fsec"><div class="avisobox">' + f.aviso.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div></div>';
    var r = f.reserva;
    if (r && (r.tipo !== 'no' || (r.enlaces && r.enlaces.length))) {
      var ef = mine.filter(function (b) { return b.booking && b.booking.ok; });
      h += '<div class="fsec"><h3>Reserva</h3><div class="resbox"><b>' + (r.tipo === 'no' ? 'Sin reserva' : r.tipo === 'fecha' ? 'Con fecha' : 'Con fecha y hora') + '</b>' +
        (r.dias ? ' · días ' + r.dias.map(function (x) { return DIAS[x - 1].corto; }).join(', ') : '') + (r.nota ? '<div class="small">' + esc(r.nota) + '</div>' : '') +
        (ef.length ? '<div style="margin-top:6px;font-weight:700">Reservado: ' + ef.map(function (b) { return DIAS[b.day - 1].corto + ' ' + esc(b.start) + (b.booking.info ? ' · ' + esc(b.booking.info) : ''); }).join(' / ') + '</div>' : '') +
        (r.enlaces || []).map(function (l) { return '<a class="lnk" target="_blank" rel="noopener" href="' + esc(l[1]) + '"><span>' + esc(l[0]) + '</span><span>↗</span></a>'; }).join('') + '</div></div>';
    }
    if (f.valoraciones) {
      var v = f.valoraciones;
      h += '<div class="fsec"><h3>Valoraciones · ' + esc(v.fuente) + '</h3><div style="display:flex;gap:10px;align-items:baseline;margin-bottom:6px"><span class="score">' + String(v.nota).replace('.', ',') + '</span><span class="muted small">' + Number(v.num).toLocaleString('es-ES') + ' reseñas</span></div>' +
        '<div class="vals"><div class="pos"><h4>A favor</h4><ul>' + v.pos.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div><div class="neg"><h4>En contra</h4><ul>' + v.neg.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div></div>';
    }
    if (f.combina && f.combina.length) h += '<div class="fsec"><h3>Combina con</h3><div class="links">' + f.combina.map(function (x) { var g = C.ficha(x); return g ? '<button data-ficha="' + x + '">' + bullet(g) + esc(g.nombre) + '</button>' : ''; }).join('') + '</div></div>';
    var alts = C.alternativas(f.num);
    if (alts.length) h += '<div class="fsec"><h3>Alternativas</h3><div class="links alts">' + alts.map(function (a) { var g = C.ficha(a.n); return '<button data-ficha="' + a.n + '">' + bullet(g) + esc(g.nombre) + '<small class="altm">' + modeTxt(a.tr) + (f.categoria === 'Restauración' ? '' : ' · ' + C.durTxt(g.plan.dur)) + '</small></button>'; }).join('') + '</div>' +
      '<p class="small muted">' + (f.categoria === 'Restauración' ? 'Restaurantes a menos de 1,5 km.' : 'A menos de 1,5 km y con una duración parecida: sirven para sustituirlo en un plan.') + '</p></div>';
    if (f.fotos && f.fotos.gal && f.fotos.gal.length) {
      h += '<div class="fsec"><h3>Galería</h3><div class="gal">' + f.fotos.gal.map(function (g) {
        var c = cr[g[0]];
        return '<figure><img loading="lazy" src="' + img(g[0]) + '" alt=""><figcaption>' + esc(g[1]) + (c ? '<br>© ' + esc(c.autor) + ' · ' + esc(c.licencia) : '') + '</figcaption></figure>';
      }).join('') + '</div></div>';
    }
    h += '<p class="small muted" style="margin-top:16px">Ficha ' + f.num + ' de ' + window.FICHAS.length + '</p>';
    var own = C.sortBlocks(ST.blocks().filter(function (b) { return b.n === n && b.status !== 'skip' && ST.canEdit(b); }))
      .sort(function (x, y) { return x.day - y.day || C.blockStart(x) - C.blockStart(y); });
    if (own.length) h += '<div class="actionbar"><button class="btn ghost" id="fi-del" style="color:var(--err)">Quitar del programa</button><button class="btn yellow" id="fi-mod">Modificar programación</button></div>';
    else h += '<div class="actionbar"><button class="btn yellow" data-add="' + n + '">' + I.plus + ' Añadir al programa</button></div>';
    openSheet('', h, function (el) {
      if (!own.length) return;
      // si está programado más de una vez, se elige cuál
      function pick(title, cb) {
        if (own.length === 1) { cb(own[0]); return; }
        openSheet(title, '<div class="list">' + own.map(function (b) {
          return '<button class="btn ghost full" data-pick="' + b.id + '">' + DIAS[b.day - 1].corto + ' · ' + esc(b.start) + (b.who !== 'all' ? ' · ' + esc(ST.famName(b.who)) : '') + '</button>';
        }).join('') + '</div>', function (el2) {
          el2.querySelectorAll('[data-pick]').forEach(function (bt) { bt.onclick = function () { var b = S.blocks[bt.getAttribute('data-pick')]; closeSheet(); setTimeout(function () { cb(b); }, 30); }; });
        });
      }
      $('#fi-mod', el).onclick = function () {
        pick('¿Qué programación?', function (b) { closeSheet(); setTimeout(function () { editBlock(b.id); }, 30); });
      };
      $('#fi-del', el).onclick = function () {
        pick('¿Cuál quitas?', function (b) {
          closeSheet();
          setTimeout(function () {
            if (b.who === 'all') askScope('¿Quitarlo para todo el grupo o solo para tu familia?', function (sc) { ST.removeBlock(b, sc); toast('Quitado del programa'); });
            else { ST.removeBlock(b, 'all'); toast('Quitado del programa'); }
          }, 30);
        });
      };
    });
  }

  /* añadir una ficha a un día */
  function sortedBy(list) { return list.sort(function (x, y) { return x.day - y.day || C.blockStart(x) - C.blockStart(y); }); }
  function confirmSheet(title, sub, lines, okLabel, onOk) {
    openSheet(title, (sub ? '<p style="margin:0 0 6px"><b>' + esc(sub) + '</b></p>' : '') + lines.map(function (l) { return '<div class="warn w-warn">' + esc(l) + '</div>'; }).join('') +
      '<div class="actionbar"><button class="btn ghost" id="cf-no">Cancelar</button><button class="btn yellow" id="cf-si">' + esc(okLabel) + '</button></div>', function (el) {
      $('#cf-no', el).onclick = function () { closeSheet(); };
      $('#cf-si', el).onclick = function () { closeSheet(); setTimeout(onOk, 30); };
    });
  }
  // Al añadir para todo el grupo algo que la otra familia ya tiene programado
  function friendsCheck(n, scope, onOk) {
    var f = C.ficha(n);
    if (scope !== 'all' || f.categoria === 'Restauración') { onOk(); return; }
    var other = ST.otherFam();
    var theirs = sortedBy(ST.blocks().filter(function (b) { return b.n === n && b.status !== 'skip' && b.who === other; }));
    if (!theirs.length) { onOk(); return; }
    confirmSheet('¿Añadirlo para todo el grupo?', f.nombre, theirs.map(function (b) { return 'Tus amigos ya lo tienen programado el ' + DIAS[b.day - 1].corto + ' a las ' + b.start; }),
      'Añadir igualmente', onOk);
  }
  function addPlace(n, presetDay, confirmed) {
    var f = C.ficha(n);
    var rep = f.categoria !== 'Restauración';
    var ya = rep ? sortedBy(ST.blocks().filter(function (b) { return b.n === n && b.status !== 'skip' && C.covers(b.who, myFam()); })) : [];
    if (ya.length && !confirmed) {
      confirmSheet('¿Programarlo otra vez?', f.nombre, ya.map(function (b) { return 'Ya programado el ' + DIAS[b.day - 1].corto + ' a las ' + b.start; }),
        'Programar igualmente', function () { addPlace(n, presetDay, true); });
      return;
    }
    var fam = myFam();
    var day = presetDay || (S.ui.view === 'programa' ? curDay() : null) || curDay();
    var start = null, nogap = false;
    function compute() {
      var s = C.suggestStart(ST.blocks(), day, fam, n);
      nogap = s == null;
      start = s != null ? C.fmt(s) : (f.plan.fun ? (C.funciones(f, day)[0] || '19:00') : (C.hoursOn(f, day).closed ? '10:00' : C.fmt(Math.max(C.hoursOn(f, day).open, 600))));
    }
    compute();
    var html = '<div class="kicker">' + bullet(f) + esc(f.categoria) + '</div><div class="fttl" style="font-size:21px">' + esc(f.nombre) + '</div>' +
      '<label class="f">Día</label><div class="chips" id="ad-days"></div>' +
      '<div id="ad-hours" class="small muted"></div>' +
      '<div class="filters"><div><label class="f">Hora</label><input type="time" id="ad-start"></div><div><label class="f">Duración (min)</label><input type="number" id="ad-dur" step="5" value="' + f.plan.dur + '"></div></div>' +
      '<div id="ad-warn" class="warns" style="margin-top:12px"></div>' +
      '<div class="actionbar" style="flex-direction:column"><button class="btn yellow" data-ad="all">' + I.plus + ' Añadir para todo el grupo</button><button class="btn ghost" data-ad="mine">' + I.plus + ' Añadir solo para mi familia</button></div>';
    openSheet('Añadir al programa', html, function (el) {
      function draw() {
        $('#ad-days', el).innerHTML = misDias().map(function (d) {
          var closed = f.plan.fun ? !C.funciones(f, d.n).length : C.hoursOn(f, d.n).closed;
          return '<button class="chip ' + (d.n === day ? 'on' : '') + '" data-d="' + d.n + '"' + (closed ? ' style="opacity:.45;text-decoration:line-through"' : '') + '>' + d.corto + '</button>';
        }).join('');
        el.querySelectorAll('#ad-days [data-d]').forEach(function (x) { x.onclick = function () { day = +x.dataset.d; compute(); $('#ad-start', el).value = start; draw(); }; });
        $('#ad-hours', el).textContent = C.hoursTxt(f, day) + (C.notaDia(f, day) ? ' · ' + C.notaDia(f, day) : '');
        preview();
      }
      function tmp() { return { id: '__tmp', day: day, n: n, start: $('#ad-start', el).value, dur: +$('#ad-dur', el).value || f.plan.dur, who: fam, status: 'plan', type: 'place' }; }
      function preview() {
        var t = tmp();
        var an = C.analyzeDay(ST.blocks().concat([t]), day, fam);
        var ws = (an.byId.__tmp || []).filter(function (w) { return !w.reserva; });
        if (nogap && !(f.plan.fun ? !C.funciones(f, day).length : C.hoursOn(f, day).closed)) ws.unshift({ nivel: 'warn', txt: 'No hay un hueco libre con tiempo suficiente este día: ajusta la hora o mueve otros bloques' });
        $('#ad-warn', el).innerHTML = ws.length ? ws.map(function (w) { return '<div class="warn w-' + w.nivel + '">' + esc(w.txt) + '</div>'; }).join('') : '<div class="warn w-ok">Encaja en el programa del ' + DIAS[day - 1].corto + '</div>';
      }
      $('#ad-start', el).value = start;
      $('#ad-start', el).oninput = preview; $('#ad-dur', el).oninput = preview;
      draw();
      el.querySelectorAll('[data-ad]').forEach(function (bt) { bt.onclick = function () {
        var t = tmp(); delete t.id;
        var sc = bt.getAttribute('data-ad');
        friendsCheck(n, sc, function () { doAdd(t, sc); });
      }; });
      function doAdd(t, sc) {
        ST.addBlocks([t], whoFor(sc));
        closeAllSheets();
        ST.setUi({ view: 'programa', day: day });
        toast('Añadido al ' + DIAS[day - 1].corto + ' a las ' + t.start);
      }
    });
  }

  /* ---------- AHORA ---------- */
  var here = null, hereName = 'el hotel';
  function renderAhora() {
    var fam = myFam();
    var ny = C.nyNow();
    var live = !!ny.dia;
    var day = live ? ny.dia : (S.ui.simDay || 2);
    var now = live ? ny.min : C.toMin(S.ui.simTime || '10:00');
    var from = here;
    if (!from) {
      var prev = null;
      C.lineBlocks(ST.blocks(), day, fam).forEach(function (b) { if (C.blockStart(b) <= now) prev = b; });
      from = prev ? (C.locOf(prev) || C.TRIP.hotel) : C.TRIP.hotel;
      hereName = prev ? '«' + C.blockTitle(prev) + '»' : 'el hotel';
    }
    var res = C.nowOptions(ST.blocks(), day, fam, now, from);
    var filt = S.ui.ahoraF || '';
    var opts = res.opciones.filter(function (o) {
      if (filt === 'comer') return !!o.meal;
      if (filt === 'cerca') return o.tr.min <= 15;
      if (filt === 'I') return C.isImp(C.ficha(o.n), fam);
      return true;
    });
    var html = header('Ahora', live ? 'Hora de Nueva York' : 'Simulación (el viaje aún no ha empezado)');
    html += '<main>';
    if (live) html += '<div class="clock">' + C.fmt(now) + '</div><div class="muted">' + DIAS[day - 1].largo + '</div>';
    else html += '<div class="filters"><select id="simDay">' + misDias().map(function (d) { return '<option value="' + d.n + '"' + (d.n === day ? ' selected' : '') + '>' + d.corto + '</option>'; }).join('') + '</select><input type="time" id="simTime" value="' + C.fmt(now) + '"></div>';
    html += '<p class="small" style="margin:8px 0">Desde ' + esc(hereName) + ' · <a href="#" id="gps">usar mi ubicación</a>' + (here ? ' · <a href="#" id="nogps">volver al programa</a>' : '') + '</p>';
    var left = res.limit - now;
    var cur = null;
    C.lineBlocks(ST.blocks(), day, fam).forEach(function (b) { if (C.blockStart(b) <= now && C.blockEnd(b) > now) cur = b; });
    if (cur) html += '<div class="card pad small" style="margin-bottom:8px">Ahora mismo: <b>' + esc(C.blockTitle(cur)) + '</b> hasta las ' + C.fmt(C.blockEnd(cur)) + '</div>';
    html += '<a class="btn maps full" style="margin-bottom:10px" target="_blank" rel="noopener" href="' + hotelDir() + '">' + I.nav + ' Volver al hotel</a>';
    html += '<div class="card nextbox"><div><div class="small muted">' + (res.next ? 'Siguiente en el programa' : 'Sin nada más programado') + '</div><b>' + (res.next ? C.fmt(C.blockStart(res.next)) + ' · ' + esc(C.blockTitle(res.next)) : 'Hasta las 23:00') + '</b></div><div style="text-align:right"><div class="small muted">Tiempo libre</div><b>' + (left > 0 ? C.durTxt(left) : '—') + '</b></div></div>';
    html += '<div class="chips" style="margin-top:12px">' + [['', 'Todo'], ['cerca', 'Cerca (≤15 min)'], ['comer', 'Comer'], ['I', 'Imprescindibles']].map(function (x) { return '<button class="chip ' + (filt === x[0] ? 'on' : '') + '" data-af="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (!opts.length) html += '<div class="card empty"><div class="big">Nada encaja ahora</div>Con el tiempo libre y los horarios de este momento no hay opciones de este tipo.</div>';
    html += '<div class="list">';
    opts.slice(0, 30).forEach(function (o) {
      var f = C.ficha(o.n);
      var extra = '<div class="small" style="margin-top:6px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">' + modeIcon(o.tr.modo).replace('<svg', '<svg width="14" height="14"') + ' ' + modeTxt(o.tr) + ' · ' + C.fmt(o.start) + '–' + C.fmt(o.end) +
        (o.meal ? ' · <b>' + o.meal + '</b>' : '') + (o.cabe ? '' : ' · <span style="color:var(--warn)">solo una visita corta</span>') + '</div>' +
        '<div class="acts" style="display:flex;gap:6px;margin-top:8px"><button class="btn yellow small" data-now="' + o.n + '" data-s="' + C.fmt(o.start) + '" data-stop>' + I.plus + ' Añadir ahora</button><a class="btn maps small" target="_blank" rel="noopener" data-stop href="' + C.mapsDir(f) + '">' + I.nav + ' Ir</a></div>';
      html += placeCard(f, null, extra);
    });
    html += '</div></main>';
    $('#app').innerHTML = html;
    document.querySelectorAll('[data-af]').forEach(function (b) { b.onclick = function () { ST.setUi({ ahoraF: b.dataset.af }); }; });
    if ($('#simDay')) { $('#simDay').onchange = function (e) { ST.setUi({ simDay: +e.target.value }); }; $('#simTime').onchange = function (e) { ST.setUi({ simTime: e.target.value }); }; }
    $('#gps').onclick = function (e) {
      e.preventDefault();
      if (!navigator.geolocation) { toast('Este móvil no da la ubicación'); return; }
      navigator.geolocation.getCurrentPosition(function (p) { here = { lat: p.coords.latitude, lng: p.coords.longitude }; hereName = 'tu ubicación'; render(); },
        function () { toast('No se pudo obtener la ubicación'); }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
    };
    if ($('#nogps')) $('#nogps').onclick = function (e) { e.preventDefault(); here = null; render(); };
    document.querySelectorAll('[data-now]').forEach(function (b) {
      b.onclick = function () {
        var n = +b.dataset.now;
        var nb = { day: day, n: n, start: b.dataset.s, dur: C.ficha(n).plan.dur, status: 'plan', type: 'place' };
        askScope('«' + C.ficha(n).nombre + '» a las ' + b.dataset.s, function (sc) {
          friendsCheck(n, sc, function () { ST.addBlocks([nb], whoFor(sc)); toast('Añadido a las ' + b.dataset.s); });
        });
      };
    });
  }

  /* ---------- VIAJE ---------- */
  function hotelDir() {
    var h = C.TRIP.hotel;
    return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(h.nombre + ', ' + h.direccion) + '&travelmode=transit';
  }

  /* ---------- checklist (común de Carlo y María, o personal) ---------- */
  // Checklist pre-viaje validada por Carlo (10/12/2026). Se carga la primera vez; después manda lo guardado.
  var CK_CATS = [
    ['doc', 'Documentación'], ['seg', 'Seguro'], ['vue', 'Vuelos y hotel'], ['res', 'Reservas'],
    ['mov', 'Móvil y app'], ['equ', 'Equipaje y salud'], ['otr', 'Otros']
  ];
  var CK_DEFAULT = [
    ['doc', 'ESTA ×3', true], ['doc', 'Pasaportes', false], ['doc', 'Copias sin conexión', false],
    ['seg', 'Confirmado para los 3 (1–8 ene)', false], ['seg', 'Certificado y teléfono de asistencia en la app', false],
    ['vue', 'Bono y localizadores en la app', false], ['vue', 'Check-in online', false],
    ['mov', 'SIM virtual', false], ['mov', 'App probada', false], ['mov', 'Mapas sin conexión', false], ['mov', 'Adaptador tipo A', false],
    ['equ', 'Ropa de frío', false], ['equ', 'Medicación y botiquín', false]
  ].map(function (x, i) { return { id: 'd' + i, cat: x[0], txt: x[1], done: x[2] }; });
  // Lista inicial de la otra familia: la misma, sin lo que ya tenía hecho la primera
  var CK_DEFAULT_B = CK_DEFAULT.map(function (it) {
    return Object.assign({}, it, { done: false, txt: { d0: 'ESTA ×4', d3: 'Seguro de viaje para los 4', d5: 'Documento de viaje cargado en la app' }[it.id] || it.txt });
  });
  function sharedItems() {
    if (ST.role() === 'viajero') {
      // lista inicial + puntos cambiados o añadidos (en el orden en que se añadieron)
      var m = S.ckb, extra = Object.keys(m).filter(function (k) { return !CK_DEFAULT_B.some(function (d) { return d.id === k; }); }).sort();
      return CK_DEFAULT_B.map(function (d) { return m[d.id] || d; }).concat(extra.map(function (k) { return m[k]; })).filter(function (x) { return !x.del; });
    }
    var sh = S.shared;
    if (sh && sh.seeded) return sh.items || [];
    // antes de la primera carga: lista validada + lo que ya hubiera (en «Otros»)
    return CK_DEFAULT.concat(((sh && sh.items) || []).map(function (it) { return Object.assign({ cat: 'otr' }, it); }));
  }
  function saveShared(items) {
    if (ST.role() !== 'viajero') { ST.putShared(items); return; }
    // solo lo que ha cambiado respecto a lo que hay ahora
    var antes = {}, ahora = {}, ch = [];
    sharedItems().forEach(function (x) { antes[x.id] = x; });
    items.forEach(function (x) {
      ahora[x.id] = 1;
      var o = antes[x.id];
      if (!o || o.txt !== x.txt || !!o.done !== !!x.done) ch.push({ id: x.id, cat: x.cat || 'otr', txt: x.txt, done: !!x.done, del: false });
    });
    Object.keys(antes).forEach(function (k) { var o = antes[k]; if (!ahora[k]) ch.push({ id: k, cat: o.cat || 'otr', txt: o.txt, done: !!o.done, del: true }); });
    if (ch.length) ST.putCk(ch);
  }
  function sharedBy() {
    if (ST.role() !== 'viajero') return S.shared && S.shared.by;
    var u = Object.keys(S.ckb).map(function (k) { return S.ckb[k]; }).sort(function (a, b) { return b.at - a.at; })[0];
    return u && u.by;
  }
  function ckRow(it, i) {
    return '<div class="ck-row' + (it.done ? ' on' : '') + '" data-i="' + i + '"><input type="checkbox" ' + (it.done ? 'checked' : '') + ' data-ck="tog">' +
      '<span class="ck-t">' + esc(it.txt) + '</span><button class="ck-b" data-ck="edit" aria-label="Modificar">✎</button><button class="ck-b" data-ck="del" aria-label="Quitar">×</button></div>';
  }
  function checklistHtml(items, id) {
    return '<div class="ck" id="' + id + '">' + (items.length ? items.map(ckRow).join('') : '<div class="small muted" style="padding:6px 0">Lista vacía.</div>') + '</div>' +
      '<div class="ck-add"><input type="text" id="' + id + '-new" placeholder="Añadir…"><button class="btn small" id="' + id + '-add">' + I.plus + '</button></div>';
  }
  // Checklist común por categorías; «Reservas» se rellena sola con lo programado que necesita reserva
  function groupedChecklistHtml(items, reservas, id) {
    return '<div id="' + id + '">' + CK_CATS.map(function (c) {
      var rows = [];
      items.forEach(function (it, i) { if ((it.cat || 'otr') === c[0]) rows.push(ckRow(it, i)); });
      var auto = c[0] === 'res' ? reservas.map(function (x) {
        var ok = !!(x.b.booking && x.b.booking.ok);
        return '<div class="ck-row' + (ok ? ' on' : '') + '" data-block="' + x.b.id + '" style="cursor:pointer">' + (ST.canEdit(x.b) ? '<span class="ck-hit" data-book="' + x.b.id + '"><input type="checkbox" aria-label="Reservado: ' + esc(x.f.nombre) + '" ' + (ok ? 'checked' : '') + '></span>' : '<input type="checkbox" disabled ' + (ok ? 'checked' : '') + '>') +
          '<span class="ck-t">' + esc(x.f.nombre) + ' <span class="small muted">· ' + DIAS[x.b.day - 1].corto + ' ' + esc(x.b.start) + '</span>' +
          (ok ? (x.b.booking.info ? '<br><span class="small" style="color:var(--book)">' + esc(x.b.booking.info) + '</span>' : '') : (x.f.reserva.nota ? '<br><span class="small muted">' + esc(x.f.reserva.nota) + '</span>' : '')) + '</span>' + whoChip(x.b.who) + '</div>';
      }) : [];
      if (c[0] === 'otr' && !rows.length) return '';
      var hechos = items.filter(function (it) { return (it.cat || 'otr') === c[0] && it.done; }).length +
        (c[0] === 'res' ? reservas.filter(function (x) { return x.b.booking && x.b.booking.ok; }).length : 0);
      var tot = rows.length + auto.length;
      return '<div class="ck-cat"><div class="ck-h">' + c[1] + (tot ? ' · ' + hechos + '/' + tot : '') + '</div><div class="ck">' + auto.join('') + rows.join('') +
        (c[0] === 'res' && !auto.length ? '<div class="small muted" style="padding:4px 0">Aparecen solas al programar lugares que necesitan reserva. Marca la casilla cuando esté reservada; toca el nombre para añadir los datos.</div>' : '') + '</div>' +
        '<div class="ck-add"><input type="text" data-ckcat="' + c[0] + '" placeholder="Añadir…"><button class="btn small" data-ckadd="' + c[0] + '">' + I.plus + '</button></div></div>';
    }).join('') + '</div>';
  }
  function wireRows(box, getItems, save) {
    var ini = getItems();
    box.querySelectorAll('.ck-row[data-i]').forEach(function (row) {
      // se busca por id: la lista puede haber cambiado desde el otro móvil
      var i0 = +row.getAttribute('data-i'), id = (ini[i0] || {}).id;
      function con(fn) {
        var it = getItems().slice(), i = id ? it.findIndex(function (x) { return x.id === id; }) : i0;
        if (i >= 0 && it[i]) { fn(it, i); save(it); }
      }
      row.querySelector('[data-ck="tog"]').onchange = function (e) { con(function (it, i) { it[i] = Object.assign({}, it[i], { done: e.target.checked }); }); };
      row.querySelector('[data-ck="del"]').onclick = function () { con(function (it, i) { it.splice(i, 1); }); };
      row.querySelector('[data-ck="edit"]').onclick = function () {
        var span = row.querySelector('.ck-t'), txt0 = span.textContent;
        span.outerHTML = '<input type="text" class="ck-t" value="' + esc(txt0) + '">';
        var inp = row.querySelector('input.ck-t');
        inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
        var done = false;
        function commit() { if (done) return; done = true; var v = inp.value.trim(); con(function (it, i) { if (v && v !== txt0) it[i] = Object.assign({}, it[i], { txt: v }); }); }
        inp.onkeydown = function (e) { if (e.key === 'Enter') commit(); };
        inp.onblur = commit;
      };
    });
  }
  function wireChecklist(id, getItems, save) {
    var box = document.getElementById(id);
    if (!box) return;
    wireRows(box, getItems, save);
    var inp = document.getElementById(id + '-new');
    function add() { var v = inp.value.trim(); if (!v) return; save(getItems().concat([{ id: ST.uid('c'), txt: v, done: false }])); }
    document.getElementById(id + '-add').onclick = add;
    inp.onkeydown = function (e) { if (e.key === 'Enter') add(); };
  }
  function wireGroupedChecklist(id, getItems, save) {
    var box = document.getElementById(id);
    if (!box) return;
    wireRows(box, getItems, save);
    box.querySelectorAll('[data-ckcat]').forEach(function (inp) {
      var cat = inp.getAttribute('data-ckcat');
      function add() { var v = inp.value.trim(); if (!v) return; inp.value = ''; save(getItems().concat([{ id: ST.uid('c'), cat: cat, txt: v, done: false }])); }
      box.querySelector('[data-ckadd="' + cat + '"]').onclick = add;
      inp.onkeydown = function (e) { if (e.key === 'Enter') add(); };
    });
  }

  /* ---------- apariencia ---------- */
  function applyTheme() {
    var t = S.ui.theme || 'auto';
    if (t === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }
  function themeHtml() {
    var t = S.ui.theme || 'auto';
    return '<div class="seg" id="theme">' + [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Oscuro']].map(function (x) {
      return '<button data-theme-set="' + x[0] + '" class="' + (t === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
    }).join('') + '</div>';
  }
  function offlineHtml() {
    return '<div class="card pad small"><p style="margin:0 0 8px">Las fichas y el programa funcionan sin conexión. Las fotos se guardan al verlas; para tenerlas todas, descárgalas antes del viaje con wifi (≈9 MB).</p><button class="btn ghost small" id="fotos">Descargar todas las fotos</button> <span id="fotosSt" class="muted"></span>' +
      '<p class="muted" style="margin:10px 0 0">Los tiempos de traslado son estimaciones por distancia; para el recorrido exacto, «Cómo llegar» abre Google Maps.</p></div>';
  }
  function notifPermHtml() {
    var perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    return perm === 'granted' ? 'Avisos de cambios en este móvil: activados.' : perm === 'denied' ? 'Avisos del móvil bloqueados: actívalos en los ajustes del navegador para esta web.' : perm === 'unsupported' ? 'Este navegador no muestra avisos fuera de la app; los verás en la campana.' : '<button class="btn ghost small" id="avisos">' + I.bell + ' Activar avisos de cambios</button>';
  }
  function wireCommon() {
    document.querySelectorAll('[data-theme-set]').forEach(function (b) { b.onclick = function () { ST.setUi({ theme: b.getAttribute('data-theme-set') }); }; });
    if ($('#fotos')) $('#fotos').onclick = function () { downloadPhotos($('#fotosSt')); };
    if ($('#avisos')) $('#avisos').onclick = function () { Notification.requestPermission().then(function () { render(); }); };
  }
  var CREDITOS = '<h2 class="sec">Créditos</h2><div class="card pad small muted">Fotos de Wikimedia Commons con licencia libre; autor y licencia en cada ficha. Datos de horarios y precios consultados en octubre de 2026.</div>';

  /* ---------- datos del viaje leídos del documento (Santi y Pilar) ---------- */
  var DSEM = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  function diaCorto(iso) { var d = new Date(iso + 'T12:00:00Z'); return isNaN(d) ? '' : DSEM[d.getUTCDay()] + ' ' + d.getUTCDate(); }
  function rutaTxt(trs) {
    var a = trs[0], z = trs[trs.length - 1];
    return a.de + ' ' + a.sal.h + ' → ' + trs.slice(0, -1).map(function (t) { return t.a + ' → '; }).join('') + z.a + ' ' + z.lle.h +
      (z.lle.d !== a.sal.d ? ' (' + diaCorto(z.lle.d) + ')' : '');
  }
  function miViajeHtml(h) {
    var v = ST.miViaje();
    var boton = '<div class="row-btns" style="margin-top:12px"><button class="btn yellow small" id="irDocs">' + I.doc + (v ? ' Cargar otro documento' : ' Cargar en Documentos') + '</button><button class="btn ghost small" id="mvEdit">' + (v ? 'Corregir' : 'Escribirlo a mano') + '</button></div>';
    if (!v) return '<h2 class="sec">Hotel y vuelos</h2><div class="card pad"><div>Añade tu documento de viaje de Voyage Privé en la pestaña Documentos y aquí aparecerán tus vuelos y tu hotel.</div>' + boton + '</div>';
    var ht = v.hotel, html = '';
    if (ht) {
      var mismo = C.nameKey(ht.nombre).indexOf(C.nameKey(h.nombre)) >= 0;
      html += '<h2 class="sec">Hotel</h2><div class="card pad"><b>' + esc(mismo ? h.nombre : ht.nombre) + '</b><div class="muted small">' + esc(mismo ? h.direccion : ht.dir || '') + '</div><div class="small" style="margin-top:6px">' +
        (ht.ent ? 'Entrada ' + diaCorto(ht.ent) : '') + (ht.sal ? ' · salida ' + diaCorto(ht.sal) : '') + (mismo ? '<br>Check-in desde las 15:00 · check-out hasta las 12:00' : '') + '</div></div>';
    }
    html += '<h2 class="sec">Vuelos</h2><div class="card pad small"><dl class="kv">' + [['Ida', v.ida], ['Vuelta', v.vuelta]].map(function (x) {
      if (!x[1] || !x[1].length) return '<dt>' + x[0] + '</dt><dd class="muted">Sin datos</dd>';
      return '<dt>' + x[0] + ' · ' + diaCorto(x[1][0].sal.d) + '</dt><dd>' + esc(rutaTxt(x[1])) +
        (x[1].some(function (t) { return t.num; }) ? '<div class="muted" style="font-weight:400">' + esc(x[1].map(function (t) { return t.num; }).filter(Boolean).join(' · ')) + '</div>' : '') + '</dd>';
    }).join('') + (v.loc ? '<dt>Localizador</dt><dd>' + esc(v.loc) + '</dd>' : '') + '</dl>' +
      '<p class="muted" style="margin:8px 0 0">' + (v.src ? 'Leído del documento que cargó ' + esc(v.by) + '. ' : '') + 'Comprueba que coincide con tu reserva. Lo veis Santi y Pilar' + (v.loc ? '; el localizador no se guarda en el servidor' : '') + '.</p>' + boton + '</div>';
    return html;
  }
  // Sube el viaje cargado en este móvil y pone la salida al aeropuerto en el programa (4 h antes del vuelo de vuelta, como la de la otra familia).
  // Santi y Pilar comparten el bloque: si ya está con la misma hora de vuelo, no se toca.
  function subirViaje() {
    var v = ST.miViaje(), api = window.SYNC_API;
    if (ST.role() !== 'viajero' || !S.miviaje || !S.miviaje.pend || !(api && api.ready()) || S.sync.status !== 'online') return;
    S.miviaje.pend = false;
    api.putViaje(S.miviaje);
    var t = v && v.vuelta && v.vuelta[0];
    if (t && t.sal && t.sal.d && t.sal.h) {
      var a = new Date(new Date(t.sal.d + 'T' + t.sal.h + ':00Z').getTime() - 4 * 36e5).toISOString();
      var dia = DIAS.filter(function (d) { return d.fecha === a.slice(0, 10); })[0];
      var nota = 'Vuelo a las ' + t.sal.h + ': llegar al aeropuerto hacia las ' + C.fmt((C.toMin(t.sal.h) + 1440 - 180) % 1440);
      var old = S.blocks['fx-salida-b'];
      if (dia && !(old && old.day === dia.n && old.note === nota)) {
        ST.addBlocks([{ id: 'fx-salida-b', day: dia.n, start: a.slice(11, 16), dur: 60, type: 'fixed', title: 'Salida hacia ' + (t.de === 'Nueva York' || !t.de ? 'el aeropuerto' : t.de), note: nota, fixed: true, place: 'hotel', status: 'plan' }], 'B');
        return;
      }
    }
    ST.emit();
  }
  ST.on(subirViaje);
  // Un documento puede traer solo una parte (p. ej. solo el hotel): lo demás se conserva
  function mezclarViaje(n) {
    var o = ST.miViaje() || {};
    ST.putMiViaje({ ida: n.ida.length ? n.ida : o.ida || [], vuelta: n.vuelta.length ? n.vuelta : o.vuelta || [], loc: n.loc || o.loc || '', hotel: n.hotel || o.hotel || null, src: true });
  }
  function editarViaje() {
    var v = JSON.parse(JSON.stringify(ST.miViaje() || {})), vacio = function () { return { de: '', a: '', num: '', sal: { d: '', h: '' }, lle: { d: '', h: '' } }; };
    var ed = { ida: v.ida && v.ida.length ? v.ida : [vacio()], vuelta: v.vuelta && v.vuelta.length ? v.vuelta : [vacio()] };
    var ht = v.hotel || { nombre: '', dir: '', ent: '', sal: '' };
    function inp(tipo, k, val, ph) { return '<input type="' + tipo + '" data-k="' + k + '" value="' + esc(val || '') + '" placeholder="' + (ph || '') + '" aria-label="' + (ph || '') + '">'; }
    function par(a, b) { return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px">' + a + b + '</div>'; }
    function trHtml(s) {
      return ed[s].map(function (t, i) {
        var k = s + '.' + i + '.';
        return '<div class="card pad" style="margin-bottom:8px">' + par(inp('text', k + 'de', t.de, 'Desde'), inp('text', k + 'a', t.a, 'Hasta')) +
          '<label class="f">Salida</label>' + par(inp('date', k + 'sal.d', t.sal.d, 'Fecha de salida'), inp('time', k + 'sal.h', t.sal.h, 'Hora de salida')) +
          '<label class="f">Llegada</label>' + par(inp('date', k + 'lle.d', t.lle.d, 'Fecha de llegada'), inp('time', k + 'lle.h', t.lle.h, 'Hora de llegada')) +
          par(inp('text', k + 'num', t.num, 'N.º de vuelo'), '<button class="btn ghost small" data-trdel="' + s + '.' + i + '">Quitar tramo</button>') + '</div>';
      }).join('') + '<button class="btn ghost small" data-tradd="' + s + '">' + I.plus + ' Añadir tramo</button>';
    }
    openSheet('Mis vuelos y hotel', '<div id="mvForm"></div>', function (body) {
      function leer() {
        body.querySelectorAll('[data-k]').forEach(function (i) {
          var p = i.getAttribute('data-k').split('.'), o = p[0] === 'ht' ? ht : p[0] === 'v' ? v : ed[p[0]][p[1]], q = p[0] === 'ht' || p[0] === 'v' ? p.slice(1) : p.slice(2);
          if (q.length === 2) o = o[q.shift()];
          o[q[0]] = i.value.trim();
        });
      }
      function pinta() {
        body.querySelector('#mvForm').innerHTML = '<h2 class="sec">Ida</h2>' + trHtml('ida') + '<h2 class="sec">Vuelta</h2>' + trHtml('vuelta') +
          '<label class="f">Localizador</label>' + inp('text', 'v.loc', v.loc, 'Localizador') +
          '<h2 class="sec">Hotel</h2>' + inp('text', 'ht.nombre', ht.nombre, 'Nombre') + '<div style="height:6px"></div>' + inp('text', 'ht.dir', ht.dir, 'Dirección') +
          '<label class="f">Entrada y salida</label>' + par(inp('date', 'ht.ent', ht.ent, 'Entrada'), inp('date', 'ht.sal', ht.sal, 'Salida')) +
          '<div class="row-btns" style="margin-top:16px"><button class="btn yellow" id="mvOk">Guardar</button>' + (ST.miViaje() ? '<button class="btn ghost" id="mvDel">Borrar estos datos</button>' : '') + '</div>';
        body.querySelectorAll('[data-tradd]').forEach(function (b) { b.onclick = function () { leer(); ed[b.getAttribute('data-tradd')].push(vacio()); pinta(); }; });
        body.querySelectorAll('[data-trdel]').forEach(function (b) { b.onclick = function () { leer(); var p = b.getAttribute('data-trdel').split('.'); ed[p[0]].splice(+p[1], 1); pinta(); }; });
        body.querySelector('#mvOk').onclick = function () {
          leer();
          var usado = function (t) { return t.de || t.a || t.num || t.sal.d || t.sal.h || t.lle.d || t.lle.h; };
          var completo = function (t) { return t.de && t.a && t.sal.d && t.sal.h && t.lle.d && t.lle.h; };
          var ida = ed.ida.filter(usado), vuelta = ed.vuelta.filter(usado);
          if (!ida.concat(vuelta).every(completo)) { toast('Faltan datos en algún vuelo'); return; }
          ST.putMiViaje({ ida: ida, vuelta: vuelta, loc: v.loc || '', hotel: ht.nombre ? ht : null, src: !!v.src });
          closeSheet(); toast('Viaje guardado');
        };
        var del = body.querySelector('#mvDel');
        if (del) del.onclick = function () { if (confirm('¿Borrar los vuelos y el hotel? Se borran para Santi y Pilar.')) { ST.putMiViaje(null); closeSheet(); } };
      }
      pinta();
    });
  }

  /* ---------- VIAJE (adultos de cada familia) ---------- */
  function renderViaje() {
    var h = C.TRIP.hotel;
    var org = ST.role() === 'org', propio = ST.role() === 'viajero';
    var api = window.SYNC_API;
    var html = header('Viaje', 'Datos generales');
    html += '<main>';
    if (propio) html += miViajeHtml(h);
    else {
    html += '<h2 class="sec">Hotel</h2><div class="card pad"><b>' + esc(h.nombre) + '</b><div class="muted small">' + esc(h.direccion) + '</div><div class="small" style="margin-top:6px">Check-in desde las 15:00 · check-out hasta las 12:00</div></div>';
    html += '<h2 class="sec">Vuelos</h2><div class="card pad small"><dl class="kv"><dt>Ida · vie 1</dt><dd>Málaga 11:55 → Múnich → Newark 19:05</dd><dt>Vuelta · jue 7</dt><dd>Newark 22:00 → Zúrich → Málaga 15:30 (vie 8)</dd></dl><p class="muted" style="margin:8px 0 0">Horarios de la reserva de Voyage Privé. Si alguien viaja en otros vuelos, puede ajustar los bloques fijos en el Programa.</p></div>';
    }
    html += '<h2 class="sec">Broadway · Entradas en TKTS</h2>' + tktsHtml();
    // reservas
    var need = [];
    ST.blocks().forEach(function (b) {
      var f = b.n != null && C.ficha(b.n);
      if (!f || !f.reserva || f.reserva.tipo === 'no' || b.status === 'skip' || C.extFor(f, C.blockDur(b))) return;
      if (propio && !C.covers(b.who, S.me.fam)) return;
      need.push({ b: b, f: f });
    });
    need.sort(function (x, y) { return x.b.day - y.b.day || C.blockStart(x.b) - C.blockStart(y.b); });
    // checklist común por categorías (se sincroniza solo entre los adultos de la familia); incluye las reservas del programa
    var shared = sharedItems();
    var tot = shared.length + need.length;
    var hechos = shared.filter(function (x) { return x.done; }).length + need.filter(function (x) { return x.b.booking && x.b.booking.ok; }).length;
    html += '<h2 class="sec">Checklist del viaje · ' + hechos + '/' + tot + '</h2><div class="card pad">' + groupedChecklistHtml(shared, need, 'ckShared') +
      '<p class="small muted" style="margin:8px 0 0">Compartida entre ' + (propio ? 'Santi y Pilar' : 'Carlo y María') + (sharedBy() ? ' · último cambio: ' + esc(sharedBy()) : '') + '.</p></div>';
    // la checklist personal que tuviera antes de tener esta pestaña
    if (propio && S.mycheck.items && S.mycheck.items.length) html += '<h2 class="sec">Mi checklist</h2><div class="card pad">' + checklistHtml(S.mycheck.items, 'ckMine') + '<p class="small muted" style="margin:8px 0 0">Solo se guarda en este móvil.</p></div>';
    // grupo (solo Carlo)
    if (org) {
      html += '<h2 class="sec">Grupo</h2><div class="card pad">' + C.TRIP.personas.map(function (p) {
        var k = C.nameKey(p.nombre), c = S.claims[k], dentro = !!(c && c.uid);
        return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0"><span>' + (dentro ? '<b style="color:var(--ok)">✓</b> ' : '<span class="muted">○</span> ') + esc(p.nombre) + (p.nombre === S.me.name ? ' <span class="muted small">(tú)</span>' : '') + '</span>' +
          (dentro && p.nombre !== S.me.name ? '<button class="btn ghost small" data-release="' + k + '">Liberar</button>' : (dentro ? '' : '<span class="small muted">sin entrar</span>')) + '</div>';
      }).join('') + '<p class="small muted" style="margin:6px 0 0">«Liberar» deja entrar de nuevo con ese nombre (por ejemplo, si alguien cambia de móvil).</p>';
      if (api && api.tripId()) html += '<div class="row-btns" style="margin-top:12px"><button class="btn yellow" id="invitar">' + I.share + ' Enviar el enlace del viaje</button></div>';
      html += '<div class="small muted" style="margin-top:8px">Sincronización: ' + esc({ online: 'conectada', offline: 'sin conexión (los cambios se guardan y se suben al volver)', connecting: 'conectando…', off: 'desactivada', notrip: 'sin viaje', notfound: 'viaje no encontrado', error: 'error' }[S.sync.status] || S.sync.status) + (S.sync.error ? ' · ' + esc(S.sync.error) : '') + '</div></div>';
    }
    html += '<h2 class="sec">Ajustes</h2><div class="card pad"><label class="f" style="margin-top:0">Apariencia</label>' + themeHtml() + '<div class="small" style="margin-top:12px">' + notifPermHtml() + '</div>' + storageCard(true) + '</div>';
    html += '<h2 class="sec">Sin conexión</h2>' + offlineHtml() + CREDITOS + '</main>';
    $('#app').innerHTML = html;
    wireGroupedChecklist('ckShared', sharedItems, saveShared);
    wireChecklist('ckMine', function () { return S.mycheck.items || []; }, function (it) { ST.putMycheck({ items: it }); });
    if ($('#irDocs')) $('#irDocs').onclick = function () { ST.setUi({ view: 'docs' }); window.scrollTo(0, 0); };
    if ($('#mvEdit')) $('#mvEdit').onclick = editarViaje;
    document.querySelectorAll('[data-release]').forEach(function (bt) { bt.onclick = function () {
      var k = bt.getAttribute('data-release');
      if (confirm('¿Liberar el nombre «' + (S.claims[k] || {}).name + '»? Ese móvil saldrá de la app.')) { api.release(k); toast('Nombre liberado'); }
    }; });
    if ($('#invitar')) $('#invitar').onclick = function () {
      var url = api.inviteUrl();
      var txt = 'App del viaje a Nueva York: ábrela con este enlace y añádela a la pantalla de inicio';
      if (navigator.share) navigator.share({ title: 'Nueva York 2027', text: txt, url: url }).catch(function () {});
      else { navigator.clipboard.writeText(url).then(function () { toast('Enlace copiado'); }); }
    };
    wireCommon();
  }

  /* ---------- OPCIONES (resto del grupo) ---------- */
  function renderOpciones() {
    var mc = S.mycheck || { on: false, items: [] };
    var html = header('Opciones', esc(S.me.name));
    html += '<main>';
    html += '<h2 class="sec">Tú</h2><div class="card pad">Has entrado como <b>' + esc(S.me.name) + '</b>.<p class="small muted" style="margin:6px 0 0">Si cambias de móvil o se borran los datos, vuelve a entrar con tu nombre desde el enlace del viaje.</p>' + storageCard(true) + '</div>';
    html += '<h2 class="sec">Apariencia</h2><div class="card pad">' + themeHtml() + '<div class="small" style="margin-top:12px">' + notifPermHtml() + '</div></div>';
    html += '<h2 class="sec">Mi checklist pre-viaje</h2><div class="card pad">' +
      '<label class="toggle" style="margin:0"><input type="checkbox" id="mcOn" ' + (mc.on ? 'checked' : '') + '> Usar mi checklist</label>' +
      (mc.on ? '<div style="margin-top:8px">' + checklistHtml(mc.items || [], 'ckMine') + '</div><p class="small muted" style="margin:8px 0 0">Solo se guarda en este móvil.</p>' : '') + '</div>';
    html += '<h2 class="sec">Sin conexión</h2>' + offlineHtml() + CREDITOS + '</main>';
    $('#app').innerHTML = html;
    $('#mcOn').onchange = function (e) { ST.putMycheck({ on: e.target.checked }); };
    wireChecklist('ckMine', function () { return (S.mycheck && S.mycheck.items) || []; }, function (it) { ST.putMycheck({ items: it }); });
    wireCommon();
  }

  /* ---------- DOCUMENTOS (Carlo, Santi y Pilar) ----------
     Los PDF se guardan en el móvil (IndexedDB). Los de Carlo no salen de él; los de Santi y Pilar
     se pasan de uno a otro cifrados (docsync.js). */
  var DOCDB = window.DOCS.db, docMsg = '';
  function fmtKB(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB'; }
  function docsyncHtml() {
    var e = window.DOCS.estado;
    if (ST.role() !== 'viajero') return '';
    if (e.confirmar) return '<p class="warn w-warn" style="margin:10px 0 0">' + esc(e.otro) + ' ha entrado desde otro móvil. Pregúntale antes de enviarle tus documentos.</p><div class="row-btns" style="margin-top:8px"><button class="btn yellow small" id="docConf">Enviarle los documentos</button></div>';
    if (e.error) return '<p class="warn w-warn" style="margin:10px 0 0">No se han podido pasar los documentos a ' + esc(e.otro || 'la otra persona') + '. Se reintenta solo al volver a abrir la app.</p>';
    return '';
  }
  function envTxt(d) {
    if (ST.role() !== 'viajero') return '';
    return d.size > window.DOCS.MAX ? ' · demasiado grande para compartir' : d.env ? ' · en los dos móviles' : ' · pendiente de pasar a ' + (S.me.name === 'Santi' ? 'Pilar' : 'Santi');
  }
  function renderDocs() {
    var html = header('Documentos', 'Documentación y reservas');
    html += '<main>';
    html += '<h2 class="sec">Mis PDF</h2><div class="card pad"><div class="list" id="docList"><div class="small muted">Cargando…</div></div>' +
      '<label class="btn yellow full" style="margin-top:12px">' + I.doc + ' Añadir PDF<input type="file" id="docIn" accept="application/pdf,image/*" multiple hidden></label>' +
      '<p class="small muted" style="margin:8px 0 0">' + (ST.role() === 'viajero' ? 'Se guardan en tu móvil y en el de ' + (S.me.name === 'Santi' ? 'Pilar' : 'Santi') + ', y se abren sin conexión. Pasan de uno a otro cifrados y se borran del servidor al recibirlos.' : 'Se guardan solo en este móvil y se abren sin conexión. No se suben a la web.') + '</p>' +
      (ST.role() === 'viajero' ? '<p class="small muted" style="margin:8px 0 0">Al añadir el documento de viaje de Voyage Privé, la app lee tus vuelos y tu hotel y rellena la pestaña Viaje de Santi y de Pilar.</p>' : '') + docsyncHtml() + '<div id="docMsg">' + docMsg + '</div></div></main>';
    $('#app').innerHTML = html;
    wireCommon();
    if (!('indexedDB' in window)) { $('#docList').innerHTML = '<div class="small muted">Este navegador no permite guardar archivos.</div>'; return; }
    function list() {
      DOCDB.all().then(function (ds) {
        var box = $('#docList'); if (!box) return;
        ds.sort(function (a, b) { return a.name.localeCompare(b.name); });
        box.innerHTML = ds.length ? ds.map(function (d) {
          return '<div class="row-btns" style="align-items:center"><button class="btn ghost small" data-docopen="' + esc(d.id) + '" style="flex:1 1 60%;justify-content:flex-start">' + I.doc + ' ' + esc(d.name) + ' <span class="muted">· ' + fmtKB(d.size) + envTxt(d) + '</span></button>' +
            '<button class="btn ghost small" data-docdel="' + esc(d.id) + '" style="flex:none">Quitar</button></div>';
        }).join('') : '<div class="small muted">Aún no hay documentos en este móvil.</div>';
        box.querySelectorAll('[data-docopen]').forEach(function (b) {
          b.onclick = function () {
            var d = ds.filter(function (x) { return x.id === b.dataset.docopen; })[0];
            if (d) window.open(URL.createObjectURL(d.blob), '_blank');
          };
        });
        box.querySelectorAll('[data-docdel]').forEach(function (b) {
          b.onclick = function () { DOCDB.del(b.dataset.docdel).then(function () { toast(ST.role() === 'viajero' ? 'Quitado de este móvil' : 'Documento quitado'); list(); }); };
        });
      }, function () { $('#docList').innerHTML = '<div class="small muted">No se pudieron leer los documentos.</div>'; });
    }
    $('#docIn').onchange = function (e) {
      var fs = [].slice.call(e.target.files || []);
      Promise.all(fs.map(function (f) { return DOCDB.put({ id: f.name + '|' + f.size, name: f.name, size: f.size, blob: f, added: Date.now() }); }))
        .then(function () { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); toast(fs.length + ' documento(s) guardado(s)'); list(); leerViaje(fs); window.DOCS.sync(); });
    };
    // Santi y Pilar: si alguno de los PDF es el documento de viaje, rellena la pestaña Viaje
    function leerViaje(fs) {
      if (ST.role() !== 'viajero') return;
      var pdf = fs.filter(function (f) { return f.type === 'application/pdf' || /\.pdf$/i.test(f.name); });
      if (!pdf.length) return;
      var msg = function (t, cls) { docMsg = t ? '<p class="warn ' + (cls || 'w-info') + '" style="margin:10px 0 0">' + t + '</p>' : ''; var m = $('#docMsg'); if (m) m.innerHTML = docMsg; };
      msg('Leyendo el documento…');
      var ok = false, falta = false, fallo = false;
      pdf.reduce(function (p, f) {
        return p.then(function () { return window.VIAJEDOC.read(f); }).then(function (v) {
          if (!v) return;
          ok = true; mezclarViaje(v);
        }).catch(function (e) { console.warn(e); fallo = true; });
      }, Promise.resolve()).then(function () {
        var v = ST.miViaje();
        falta = !v || !v.ida.length || !v.vuelta.length || !v.hotel;
        if (ok && !falta) { docMsg = ''; toast('Viaje rellenado con tu documento'); ST.setUi({ view: 'viaje' }); window.scrollTo(0, 0); return; }
        if (ok) msg('He leído solo una parte de los datos. Revísalos en la pestaña Viaje y complétalos con «Corregir».', 'w-warn');
        else if (fallo) msg('El PDF está guardado, pero no se ha podido leer. Vuelve a añadirlo con conexión o escribe los datos a mano en la pestaña Viaje.', 'w-warn');
        else msg('Guardado. No parece el documento de viaje, así que la pestaña Viaje no cambia.');
      });
    }
    if ($('#docConf')) $('#docConf').onclick = function () { window.DOCS.confirmar(); };
    list();
  }

  function downloadPhotos(el) {
    if (!('caches' in window)) { el.textContent = 'No disponible en este navegador'; return; }
    var urls = [];
    F.forEach(function (f) {
      if (!f.fotos) return;
      if (f.fotos.hero) { urls.push(img(f.fotos.hero)); urls.push(thumb(f)); }
      (f.fotos.gal || []).forEach(function (g) { urls.push(img(g[0])); });
    });
    var done = 0;
    caches.open('nyc27-img').then(function (c) {
      var i = 0;
      function next() {
        if (i >= urls.length) { el.textContent = 'Listo: ' + done + ' fotos guardadas'; return; }
        var u = urls[i++];
        c.match(u).then(function (m) { return m || fetch(u).then(function (r) { if (r.ok) return c.put(u, r); }); })
          .then(function () { done++; el.textContent = done + ' / ' + urls.length; next(); }, next);
      }
      for (var k = 0; k < 4; k++) next();
    });
  }

  /* ---------- delegación de eventos ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var stop = t.closest('[data-stop]');
    var x;
    if ((x = t.closest('[data-ficha]'))) { ev.preventDefault(); openFicha(+x.getAttribute('data-ficha')); return; }
    if ((x = t.closest('[data-add]'))) { addPlace(+x.getAttribute('data-add')); return; }
    if ((x = t.closest('[data-ack]'))) { ST.ack(x.getAttribute('data-ack').split(',')); return; }
    if ((x = t.closest('[data-cambiar]'))) { openCambiar(x.getAttribute('data-cambiar')); return; }
    if ((x = t.closest('[data-done]'))) {
      var b = S.blocks[x.getAttribute('data-done')];
      if (b && ST.canEdit(b)) {
        var nb = Object.assign({}, b, { status: b.status === 'done' ? 'plan' : 'done' });
        var msg = nb.status === 'done' ? 'Marcado como hecho' : 'Marcado como pendiente';
        if (b.who === 'all') askScope(nb.status === 'done' ? '¿Lo habéis hecho todos o solo tu familia?' : '¿Vuelve a pendiente para todos o solo para tu familia?', function (sc) { ST.updateBlock(b, nb, sc); toast(msg); });
        else { ST.updateBlock(b, nb, 'all'); toast(msg); }
      }
      return;
    }
    // casilla de «Reservas» en la checklist: se marca al guardar (si se cierra la pregunta, no cambia)
    if ((x = t.closest('[data-book]'))) { ev.preventDefault(); toggleBooking(x.getAttribute('data-book')); return; }
    if (stop) return;
    if ((x = t.closest('[data-goblock]'))) { var bb = S.blocks[x.getAttribute('data-goblock')]; closeAllSheets(); ST.setUi({ view: 'programa', day: bb.day }); return; }
    if ((x = t.closest('[data-block]'))) { editBlock(x.getAttribute('data-block')); return; }
    if ((x = t.closest('[data-day]'))) { ST.setUi({ day: +x.getAttribute('data-day') }); return; }
    if ((x = t.closest('[data-go]'))) {
      var go = x.getAttribute('data-go');
      if (go === 'sug') ST.setUi({ view: 'sugerencias' });
      if (go === 'banco') ST.setUi({ view: 'banco' });
      window.scrollTo(0, 0);
      return;
    }
    if (t.closest('[data-act="vaciar"]')) { vaciarDia(curDay()); return; }
    if ((x = t.closest('[data-act="libre"]'))) { newFreeBlock(curDay()); return; }
  });

  /* ---------- render ---------- */
  function render() {
    applyTheme();
    var y = window.scrollY;
    var sameView = render._last === S.ui.view + '|' + curDay();
    if (!S.trip || !S.me) {
      // conservar lo escrito si la pantalla se redibuja (p. ej. al conectar)
      var keep = {};
      document.querySelectorAll('#app input[id]').forEach(function (i) { keep[i.id] = i.value; });
      var foc = document.activeElement && document.activeElement.id;
      $('#tabs').classList.add('hidden'); renderWelcome();
      Object.keys(keep).forEach(function (k) { var i = document.getElementById(k); if (i && keep[k]) i.value = keep[k]; });
      if (foc && document.getElementById(foc)) document.getElementById(foc).focus();
      return;
    }
    $('#tabs').classList.remove('hidden');
    var okTabs = tabsFor().map(function (t) { return t.id; });
    if (okTabs.indexOf(S.ui.view) < 0) S.ui.view = (S.ui.view === 'viaje' || S.ui.view === 'opciones') ? okTabs[4] : 'programa';
    renderTabs();
    var view = S.ui.view;
    // lo que se esté escribiendo en la checklist no se pierde si llega un cambio del otro móvil
    var esc0 = {}, foco = document.activeElement && document.activeElement.getAttribute('data-ckcat');
    document.querySelectorAll('#app [data-ckcat]').forEach(function (i) { if (i.value) esc0[i.getAttribute('data-ckcat')] = i.value; });
    if (view !== 'docs') docMsg = '';
    ({ programa: renderPrograma, sugerencias: renderSug, banco: renderBanco, ahora: renderAhora, viaje: renderViaje, opciones: renderOpciones, docs: renderDocs }[view] || renderPrograma)();
    if (view === 'viaje') document.querySelectorAll('#app [data-ckcat]').forEach(function (i) {
      var c = i.getAttribute('data-ckcat');
      if (esc0[c]) i.value = esc0[c];
      if (foco === c) i.focus({ preventScroll: true });
    });
    if (sameView) window.scrollTo(0, y);
    render._last = S.ui.view + '|' + curDay();
  }
  ST.on(render);
  render();
  // refresco de «Ahora» cada minuto
  setInterval(function () { if (S.ui.view === 'ahora' && !sheetStack.length) render(); }, 60000);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
