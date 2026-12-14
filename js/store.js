// Golf Champagne · Conexión con Supabase.
// Da a la app un almacén con la misma forma que usaba dentro de Claude:
// db.doc('col/id').set(datos) / .delete() / .onSnapshot(fn)
// db.collection('col').onSnapshot(fn)  (fn recibe docs y docChanges())
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SB_URL = 'https://sowwqbnvxnrhxppfyfpi.supabase.co';
const SB_KEY = 'sb_publishable_xRmc6P8pQwjhr453Tzlb-w_ot0CT3v6';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const split = path => { const p = String(path).split('/'); return { col: p.slice(0, -1).join('/'), id: p[p.length - 1] }; };
const snapDoc = (id, data) => ({ id, exists: data !== undefined, data: () => data, metadata: { fromCache: false, hasPendingWrites: false } });
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Errores que no se arreglan reintentando (permisos, PIN, datos no válidos)
const definitive = e => !!(e && e.code && /^(2|4|PGRST)/.test(String(e.code)));
const mapErr = e => ({ code: definitive(e) ? 'invalid_argument' : 'unavailable', message: (e && e.message) || String(e) });

const listeners = new Set();
let wakeT = 0;
function resyncAll() { clearTimeout(wakeT); wakeT = setTimeout(() => listeners.forEach(l => l.load().catch(() => {})), 300); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') resyncAll(); });
window.addEventListener('online', resyncAll);

function makeStore({ table, userId, write, remove }) {
  // Escucha una colección: carga inicial + cambios en directo + recarga al volver la conexión
  function listen(col, onChange, onError) {
    const known = new Map();
    let first = true, alive = true, retryT = 0;
    const L = {
      async load() {
        if (!alive) return;
        let q = sb.from(table).select('id,data').eq('col', col);
        if (userId) q = q.eq('user_id', userId);
        const { data, error } = await q;
        if (error) throw error;
        const seen = new Set(), changes = [];
        for (const row of data) {
          seen.add(row.id);
          const prev = known.get(row.id), s = JSON.stringify(row.data);
          if (!prev) { known.set(row.id, { data: row.data, s }); changes.push({ type: 'added', id: row.id }); }
          else if (prev.s !== s) { known.set(row.id, { data: row.data, s }); changes.push({ type: 'modified', id: row.id }); }
        }
        for (const [id, prev] of known) if (!seen.has(id)) { known.delete(id); changes.push({ type: 'removed', id, data: prev.data }); }
        if (changes.length || first) { first = false; emit(changes); }
      }
    };
    function emit(changes) {
      if (!alive) return;
      const docs = [...known].map(([id, v]) => snapDoc(id, v.data));
      onChange({
        docs, size: docs.length, empty: !docs.length,
        metadata: { fromCache: false, hasPendingWrites: false },
        docChanges: () => changes.map(c => ({ type: c.type, doc: snapDoc(c.id, c.type === 'removed' ? c.data : known.get(c.id).data) }))
      });
    }
    function tryLoad() {
      L.load().catch(e => { if (onError && first) onError(mapErr(e)); clearTimeout(retryT); retryT = setTimeout(tryLoad, 8000); });
    }
    const filter = userId ? `user_id=eq.${userId}` : `col=eq.${col}`;
    const ch = sb.channel(`${table}:${col}:${Math.random().toString(36).slice(2, 8)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table, filter }, p => {
        const row = p.eventType === 'DELETE' ? p.old : p.new;
        if (!row || row.col !== col) { if (p.eventType === 'DELETE' && row && row.col == null) resyncAll(); return; }
        if (p.eventType === 'DELETE') {
          const prev = known.get(row.id); if (!prev) return;
          known.delete(row.id); emit([{ type: 'removed', id: row.id, data: prev.data }]);
        } else {
          const s = JSON.stringify(row.data), prev = known.get(row.id);
          if (prev && prev.s === s) return;
          known.set(row.id, { data: row.data, s }); emit([{ type: prev ? 'modified' : 'added', id: row.id }]);
        }
      })
      .subscribe(st => { if (st === 'SUBSCRIBED') tryLoad(); else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') { clearTimeout(retryT); retryT = setTimeout(tryLoad, 5000); } });
    listeners.add(L);
    tryLoad();
    return () => { alive = false; listeners.delete(L); clearTimeout(retryT); sb.removeChannel(ch); };
  }
  // Escribe y reintenta mientras falle la conexión; si el servidor lo rechaza, avisa
  async function persist(fn) {
    let wait = 1500;
    for (;;) {
      let error;
      try { ({ error } = await fn()); } catch (e) { error = e; }
      if (!error) return;
      if (definitive(error)) throw mapErr(error);
      await sleep(wait); wait = Math.min(wait * 2, 30000);
    }
  }
  return {
    doc(path) {
      const { col, id } = split(path);
      return {
        id, path,
        set: data => persist(() => write(col, id, data)),
        delete: () => persist(() => remove(col, id)),
        onSnapshot(next, err) {
          return listen(col, snap => { const d = snap.docs.find(x => x.id === id); const ch = snap.docChanges().some(c => c.doc.id === id);
            if (ch || snap.docChanges().length === 0) next(d || snapDoc(id, undefined)); }, err);
        },
        collection: sub => this.collection(path + '/' + sub)
      };
    },
    collection(col) {
      return { path: col, onSnapshot: (next, err) => listen(col, next, err), doc: id => this.doc(col + '/' + id) };
    }
  };
}

const GolfStore = {
  sb,
  // Golf Champagne: lectura pública, escritura con el PIN del grupo
  pin: { get: () => localStorage.getItem('champ:pin') || '', set: p => localStorage.setItem('champ:pin', p), clear: () => localStorage.removeItem('champ:pin') },
  // Avisos al móvil: qué móvil es de qué jugador
  push: {
    async put(jid, sub) { const { error } = await sb.rpc('champ_push_put', { p_jid: jid, p_sub: sub }); if (error) throw mapErr(error); },
    async del(endpoint) { const { error } = await sb.rpc('champ_push_del', { p_endpoint: endpoint }); if (error) throw mapErr(error); }
  },
  async checkPin(pin) { const { data, error } = await sb.rpc('champ_check', { p_pin: pin }); if (error) throw mapErr(error); return data === true; },
  champ() {
    return makeStore({
      table: 'champ_docs',
      write: (col, id, data) => sb.rpc('champ_put', { p_pin: GolfStore.pin.get(), p_col: col, p_id: id, p_data: data }),
      remove: (col, id) => sb.rpc('champ_del', { p_pin: GolfStore.pin.get(), p_col: col, p_id: id })
    });
  },
  async champAll(colLike) { const { data, error } = await sb.from('champ_docs').select('col,id,data').like('col', colLike).range(0, 9999); if (error) throw mapErr(error); return data || []; }
};
window.GolfStore = GolfStore;
if (window.__storeResolve) window.__storeResolve(GolfStore);
