/* Sincronización con Firebase (Firestore + acceso anónimo).
   Datos: trips/{viaje}              { nombre, createdBy }
          trips/{viaje}/blocks/{id}   bloques del programa (who: all | A | B)
          trips/{viaje}/claims/{nombre} quién ha entrado con cada nombre de la lista { uid, name }
          trips/{viaje}/notifs/{id}   avisos de cambios { at, by, who, txt, day, blockId }
   El id del viaje es largo y aleatorio: solo entra quien tiene el enlace de invitación. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged, connectAuthEmulator } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, deleteDoc, getDocFromServer, collection, onSnapshot, writeBatch, serverTimestamp,
  query, orderBy, limit, connectFirestoreEmulator
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const ST = window.STORE;
const C = window.CORE;
const CFG = window.FIREBASE_CONFIG;
let db = null, user = null, tid = null, unsubs = [];
let gotTrip = false;

function clean(o) { return JSON.parse(JSON.stringify(o)); }
function set(st) { ST.setSync(st); }
function err(e) { console.error(e); set({ error: String(e && (e.code || e.message) || e) }); }

const API = {
  ready: () => !!(db && user && tid && gotTrip),
  enabled: () => !!CFG,
  tripId: () => tid,
  uid: () => user && user.uid,
  inviteUrl: () => tid ? location.origin + location.pathname + '?v=' + tid : '',
  // Crea el viaje (solo el organizador, la primera vez)
  async create() {
    await authReady;
    const id = ST.uid('v') + ST.uid('');
    const batch = writeBatch(db);
    batch.set(doc(db, 'trips', id), { nombre: C.TRIP.nombre, createdBy: user.uid, created: serverTimestamp() });
    C.TRIP.fijos.forEach(b => batch.set(doc(db, 'trips', id, 'blocks', b.id), clean(Object.assign({ status: 'plan' }, b))));
    await batch.commit();
    connect(id);
    return id;
  },
  // Entrar con un nombre de la lista: 'ok' | 'taken' | 'offline' | 'notrip'
  // force: volver a entrar con un nombre que figura en otro móvil (p. ej. si este perdió sus datos)
  async claim(name, force) {
    await authReady;
    if (!tid) return 'notrip';
    const key = C.nameKey(name);
    const ref = doc(db, 'trips', tid, 'claims', key);
    let snap;
    try { snap = await getDocFromServer(ref); } catch (e) { return 'offline'; }
    const cur = snap.exists() ? snap.data().uid : null;
    if (cur && cur !== user.uid && !force) return 'taken';
    if (cur !== user.uid) {
      try { await setDoc(ref, { uid: user.uid, name: C.persona(name).nombre, at: Date.now() }); }
      catch (e) { return e && e.code === 'permission-denied' ? 'taken' : 'offline'; }
    }
    return 'ok';
  },
  // El organizador libera un nombre (p. ej. si alguien cambia de móvil)
  release(key) {
    const c = ST.S.claims[key];
    return setDoc(doc(db, 'trips', tid, 'claims', key), { uid: null, name: c ? c.name : key, at: Date.now() }).catch(err);
  },
  join(id) { connect(id); },
  putBlock(b) { return setDoc(doc(db, 'trips', tid, 'blocks', b.id), clean(b)).catch(err); },
  delBlock(id) { return deleteDoc(doc(db, 'trips', tid, 'blocks', id)).catch(err); },
  addNotif(n) { return setDoc(doc(db, 'trips', tid, 'notifs', n.id), clean(n)).catch(err); },
  putShared(d) { return setDoc(doc(db, 'trips', tid, 'shared', 'checklist'), clean(d)).catch(err); },
  // Checklist común: solo Carlo y María lo leen (las reglas lo impiden a los demás)
  watchShared() {
    if (unsubShared || !tid || !ST.isAdmin()) return;
    unsubShared = onSnapshot(doc(db, 'trips', tid, 'shared', 'checklist'), s => {
      if (s.exists() && !s.metadata.hasPendingWrites) ST.applyRemote({ shared: s.data() });
    }, e => { unsubShared = null; console.warn(e); });
  }
};
let unsubShared = null;
window.SYNC_API = API;

// Viajes creados antes del 20/12: los fijos del día 7 (check-out y salida) pasan a ser solo de la
// familia A, porque la familia B se queda un día más.
// 20/12: el check-out del día 7 se hace al salir por la mañana (antes estaba a las 11:45).
function migrarFijos(blocks) {
  C.TRIP.fijos.forEach(f => {
    const b = blocks[f.id];
    if (b && f.who !== 'all' && b.who === 'all') setDoc(doc(db, 'trips', tid, 'blocks', f.id), { who: f.who }, { merge: true }).catch(err);
    if (b && f.id === 'fx-checkout' && b.start === '11:45') setDoc(doc(db, 'trips', tid, 'blocks', f.id), { start: f.start, note: f.note }, { merge: true }).catch(err);
  });
}

function connect(id) {
  unsubs.forEach(u => u()); unsubs = [];
  if (unsubShared) { unsubShared(); unsubShared = null; }
  tid = id; gotTrip = false;
  set({ status: 'connecting', error: '' });
  unsubs.push(onSnapshot(doc(db, 'trips', id), { includeMetadataChanges: true }, snap => {
    if (!snap.exists()) {
      if (!snap.metadata.fromCache) set({ status: 'notfound' });
      return;
    }
    gotTrip = true;
    ST.applyRemote({ tripId: id, trip: { nombre: snap.data().nombre } });
    API.watchShared();
    set({ status: snap.metadata.fromCache ? 'offline' : 'online' });
  }, e => { err(e); set({ status: 'error' }); }));
  unsubs.push(onSnapshot(collection(db, 'trips', id, 'blocks'), { includeMetadataChanges: true }, qs => {
    const blocks = {};
    qs.forEach(s => { blocks[s.id] = Object.assign({}, s.data(), { id: s.id }); });
    ST.applyRemote({ blocks });
    if (!qs.metadata.fromCache) migrarFijos(blocks);
    if (gotTrip) set({ pending: qs.metadata.hasPendingWrites, status: qs.metadata.fromCache ? 'offline' : 'online' });
  }, err));
  unsubs.push(onSnapshot(collection(db, 'trips', id, 'claims'), { includeMetadataChanges: true }, qs => {
    const claims = {};
    qs.forEach(s => { claims[s.id] = s.data(); });
    ST.applyRemote({ claims });
    // ¿Sigue siendo mío el nombre con el que entré en este móvil?
    const me = ST.S.me;
    if (me && user && !qs.metadata.fromCache) {
      const c = claims[C.nameKey(me.name)];
      if (!c) API.claim(me.name);                       // entrada de una versión anterior o nombre liberado: se vuelve a reservar
      else if (c.uid !== user.uid) ST.setMe(null);      // el nombre lo tiene otro móvil
    }
    // Sin nombre guardado (el navegador borró los datos) pero este móvil ya tiene uno reservado: se entra solo
    if (!me && user && !qs.metadata.fromCache) {
      const k = Object.keys(claims).find(k => claims[k] && claims[k].uid === user.uid);
      const p = k && C.persona(claims[k].name || k);
      if (p) { ST.setMe({ name: p.nombre, fam: p.fam }); API.watchShared(); }
    }
  }, err));
  let first = true;
  unsubs.push(onSnapshot(query(collection(db, 'trips', id, 'notifs'), orderBy('at', 'desc'), limit(80)), qs => {
    const notifs = [];
    qs.forEach(s => notifs.push(s.data()));
    if (!first && window.onNewNotifs) {
      const nuevos = qs.docChanges().filter(ch => ch.type === 'added' && !ch.doc.metadata.hasPendingWrites).map(ch => ch.doc.data());
      if (nuevos.length) window.onNewNotifs(nuevos);
    }
    first = false;
    ST.applyRemote({ notifs });
  }, err));
}

let authReady;
if (!CFG) {
  set({ status: 'off' });
} else {
  const app = initializeApp(CFG);
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  const auth = getAuth(app);
  if (window.FIREBASE_EMULATOR) {   // solo para pruebas locales
    const host = typeof window.FIREBASE_EMULATOR === 'string' ? window.FIREBASE_EMULATOR : 'localhost';
    connectFirestoreEmulator(db, host, 8080);
    connectAuthEmulator(auth, 'http://' + host + ':9099', { disableWarnings: true });
  }
  authReady = new Promise(resolve => {
    onAuthStateChanged(auth, u => { if (u) { user = u; resolve(u); } });
  });
  set({ status: 'connecting' });
  signInAnonymously(auth).catch(e => {
    // Sin conexión en el primer arranque: se reintenta al volver la red
    if (!auth.currentUser) {
      set({ status: 'offline', error: String(e.code || e) });
      window.addEventListener('online', () => signInAnonymously(auth).catch(err), { once: true });
    }
  });
  API.started = Promise.all([authReady, ST.restored]).then(() => {
    const fromUrl = new URLSearchParams(location.search).get('v');
    const id = fromUrl || (ST.S.tripId && ST.S.tripId !== 'local' ? ST.S.tripId : null);
    if (fromUrl) history.replaceState(null, '', location.pathname);
    if (id) connect(id);
    else set({ status: 'notrip' });
  });
}
