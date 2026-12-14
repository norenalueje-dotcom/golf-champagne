// Golf Champagne · Conexión y arranque
'use strict';
/* ---------- sincronización ---------- */
const subs={};
function subCards(pid){if(!db||subs[pid])return;const keys=Object.keys(subs);if(keys.length>20){subs[keys[0]]();delete subs[keys[0]]}
  subs[pid]=db.collection(`partidas/${pid}/tarjetas`).onSnapshot(q=>{const cs=D.cards[pid]||(D.cards[pid]={});q.docs.forEach(d=>{if(!pending(`partidas/${pid}/tarjetas/${d.id}`))cs[d.id]=d.data()});
    q.docChanges().forEach(ch=>{if(ch.type==='removed'&&!pending(`partidas/${pid}/tarjetas/${ch.doc.id}`))delete cs[ch.doc.id]});saveCache();softRender()},()=>{delete subs[pid]})}
async function boot(){loadCache();{const m=/^#p=(.+)$/.exec(location.hash);if(m){S.pid=decodeURIComponent(m[1]);S.ptab='res';history.replaceState(null,'',location.pathname)}}render();
  setSync('wait');
  store=await window.storeReady;if(!store){setSync('local');loading=false;render();return}
  db=store.champ();canWrite=!!store.pin.get();setTimeout(flushOut,1500);setTimeout(avBoot,2500);window.addEventListener('online',flushOut);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')flushOut()});
  const tmo=setTimeout(()=>{if(sync==='wait')setSync('err')},10000);const ok=()=>{clearTimeout(tmo);if(sync==='wait'||sync==='err')setSync(writable()?'ok':'ro')};
  db.doc('config/grupo').onSnapshot(s=>{if(!pending('config/grupo'))D.cfg=s.exists?s.data():null;if(!s.metadata.fromCache)ok();saveCache();softRender()},()=>{});
  db.collection('jugadores').onSnapshot(q=>{const J={};q.docs.forEach(d=>{J[d.id]=pending('jugadores/'+d.id)&&D.jug[d.id]?D.jug[d.id]:d.data()});Object.keys(D.jug).forEach(id=>{if(pending('jugadores/'+id))J[id]=D.jug[id]});D.jug=J;if(!q.metadata.fromCache)ok();saveCache();softRender()},()=>{});
  db.collection('partidas').onSnapshot(q=>{const P={};q.docs.forEach(d=>{P[d.id]=pending('partidas/'+d.id)&&D.part[d.id]?D.part[d.id]:d.data()});Object.keys(D.part).forEach(id=>{if(pending('partidas/'+id)&&!(((Q['partidas/'+id]||{}).next)||OUT['partidas/'+id]||{}).__del)P[id]=D.part[id]});D.part=P;if(!q.metadata.fromCache)ok();saveCache();softRender()},()=>{});
  db.collection('convocatorias').onSnapshot(q=>{const V={};q.docs.forEach(d=>{V[d.id]=pending('convocatorias/'+d.id)&&D.conv[d.id]?D.conv[d.id]:d.data()});D.conv=V;saveCache();softRender()},()=>{});
  if(S.pid)subCards(S.pid);render()}
/* Si el móvil tiene guardada una versión vieja de la página, se carga sola la nueva */
function freshCheck(){try{const mine=[...document.scripts].map(x=>/\?v=(\d+)/.exec(x.src)).find(Boolean);if(!mine)return;
  fetch(location.pathname+'?nc='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{const m=/\?v=(\d+)/.exec(t);
    if(m&&m[1]>mine[1]&&sessionStorage.getItem('champ:upd')!==m[1]){sessionStorage.setItem('champ:upd',m[1]);location.replace(location.pathname+'?v='+m[1]+location.hash)}}).catch(()=>{})}catch(e){}}
freshCheck();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')freshCheck()});
/* Botón «atrás» del móvil: dentro de la app vuelve a la pantalla anterior; en la portada pregunta antes de salir */
let LEAVE=false,GUARD=false;
/* Se añade una entrada al historial tras el primer toque (si no, el navegador se la salta al ir atrás) */
const guard=()=>{if(GUARD)return;try{history.pushState({app:1},'');GUARD=true}catch(e){}};
document.addEventListener('pointerdown',guard,true);
function goUp(){if(S.confirm){S.confirm=null;render();return true}if(S.form){act('cancelNew',{});return true}if(S.pid){act('back',{});return true}if(S.player){act('player',{id:''});return true}if(S.view!=='partidas'){act('tab',{v:'partidas'});return true}return false}
window.addEventListener('popstate',()=>{GUARD=false;if(LEAVE)return;if(goUp()){guard();return}S.confirm={t:'¿Seguro que quieres salir de la app?',ok:'Salir',no:'Quedarme',a:'leave'};guard();render()});
function leaveApp(){LEAVE=true;render();history.go(-2);setTimeout(()=>{LEAVE=false;GUARD=false;guard();toast('Para salir, cierra la pestaña del navegador')},600)}
/* Si queda algo por guardar, el navegador avisa antes de cerrar la página */
/* Lo pendiente queda guardado en el móvil (bandeja de salida), así que ya no hace falta avisar al cerrar */
boot();
