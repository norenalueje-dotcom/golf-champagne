/* Avisos al móvil: cada móvil dice quién es y le llega un aviso cuando le juegan o le roban una carta.
   Funciona con la app abierta o cerrada. En iPhone solo desde el icono de la pantalla de inicio (lo pone Apple). */
const AVK={yo:'champ:yo',on:'champ:push',key:'champ:pushKey',later:'champ:avLater',day:'champ:pushDay'};
const avGet=k=>{try{return localStorage.getItem(AVK[k])||''}catch(e){return ''}};
const avSet=(k,v)=>{try{v?localStorage.setItem(AVK[k],String(v)):localStorage.removeItem(AVK[k])}catch(e){}};
const avIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const avStandalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
const avCan=()=>window.isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let avBusy=false,avMsg='';

function avState(){
  if(!avCan())return avIOS()&&!avStandalone()?'ios':'nosup';
  if(Notification.permission==='denied')return 'denied';
  const yo=avGet('yo');if(!yo||!D.jug[yo]||D.jug[yo].arch)return 'who';
  return Notification.permission==='granted'&&avGet('on')===yo?'on':'off';
}
const avName=()=>{const j=D.jug[avGet('yo')];return j?esc(j.n):''};

/* Tarjeta de avisos. En Partidas solo aparece mientras falte algo por hacer; en Ajustes, siempre. */
function avCard(full){
  const st=avState(),later=+avGet('later')||0;
  if(!full){if(st==='on'||st==='nosup'||Date.now()-later<7*864e5||!Object.values(D.jug).some(j=>j&&!j.arch))return ''}
  const msg=avMsg?`<p class="note" role="alert">${esc(avMsg)}</p>`:'';
  const notNow=full?'':`<button class="btn sm" data-a="av" data-v="later">Ahora no</button>`;
  const h=`<h2>🔔 Avisos de cartas</h2>`;
  let b;
  if(st==='ios')b=`<p>Para que te llegue un aviso cuando te jueguen una carta, en iPhone primero hay que poner la app en la pantalla de inicio:</p>
    <ol class="steps"><li>Toca <b>Compartir</b> (el cuadrado con la flecha hacia arriba). Si no lo ves, toca antes <b>⋯</b> abajo a la derecha.</li><li>Elige <b>Añadir a pantalla de inicio</b> (si no sale, desliza la lista hacia arriba o toca <b>Ver más</b>). Deja activado <b>Abrir como app web</b> si aparece, y pulsa <b>Añadir</b>.</li><li>Abre <b>Champagne</b> desde el icono nuevo: allí te pedirá activar los avisos. Si apuntas resultados, pon el PIN del grupo otra vez en el icono.</li></ol>
    <div class="row">${notNow}</div>`;
  else if(st==='nosup')b=`<p class="lbl">Este navegador no puede recibir avisos. En Android, abre la app con Chrome. En iPhone, con Safari y añadiéndola a la pantalla de inicio (hace falta iOS 16.4 o más nuevo).</p>`;
  else if(st==='denied')b=`<p>Las notificaciones de esta app están bloqueadas en este móvil. Para activarlas:</p>
    ${avIOS()?`<p class="lbl">Ajustes del iPhone › <b>Notificaciones</b> › <b>Champagne</b> › activa <b>Permitir notificaciones</b>.</p>`:`<p class="lbl">Toca el icono que hay a la izquierda de la dirección (o los ⋮ › Información del sitio) › <b>Permisos</b> › <b>Notificaciones</b> › <b>Permitir</b>.</p>`}
    <div class="row"><button class="btn pri" data-a="av" data-v="on">Ya lo he cambiado</button>${notNow}</div>`;
  else if(st==='who'&&!Object.values(D.jug).some(j=>j&&!j.arch))b=`<p class="lbl">Cuando haya jugadores en <b>Jugadores</b>, elige aquí quién eres para recibir los avisos de cartas.</p>`;
  else if(st==='who')b=`<p>¿Quién eres? Elige tu nombre y te avisaremos cuando te jueguen o te roben una carta, aunque tengas la app cerrada.</p>
    <div class="chips">${Object.entries(D.jug).filter(([,j])=>!j.arch).sort((a,c)=>a[1].n.localeCompare(c[1].n,'es')).map(([id,j])=>`<button class="chip" data-a="av" data-v="yo" data-j="${esc(id)}">${esc(j.n)}</button>`).join('')}</div>
    <div class="row">${notNow}</div>`;
  else if(st==='off')b=`<p>Avisos para <b>${avName()}</b>. Al pulsar el botón, el móvil te preguntará si permites notificaciones: elige <b>Permitir</b>.</p>
    <div class="row"><button class="btn pri" data-a="av" data-v="on"${avBusy?' disabled':''}>${avBusy?'Activando…':'🔔 Activar avisos'}</button><button class="btn sm" data-a="av" data-v="who">No soy ${avName()}</button>${notNow}</div>`;
  else b=`<p class="pinok"><span>✓ Este móvil recibe los avisos de <b>${avName()}</b>.</span></p>
    <div class="row"><button class="btn sm" data-a="av" data-v="test"${avBusy?' disabled':''}>Probar aviso</button><button class="btn sm" data-a="av" data-v="who">Cambiar de jugador</button><button class="btn sm" data-a="av" data-v="off">Desactivar</button></div>`;
  return `<section class="card avisos">${h}${b}${msg}</section>`;
}

function avAct(d){
  avMsg='';
  switch(d.v){
    case 'later':avSet('later',Date.now());break;
    case 'yo':{avSet('yo',d.j);if(avGet('on')){avSet('on','');if(Notification.permission==='granted')return void avOn()}break}
    case 'who':avSet('yo','');break;
    case 'on':return void avOn();
    case 'off':return void avOff();
    case 'test':return void avTest();
  }
  render();
}

const avKey=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'='.repeat((4-s.length%4)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const avReg=()=>navigator.serviceWorker.register('sw.js');
async function avSubscribe(){
  if(!store)throw {av:'Sin conexión: prueba cuando tengas cobertura.'};
  const r=await fetch('/api/push-key',{cache:'no-store'});const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.key)throw {av:'Los avisos aún no están preparados en el servidor. Avisa a quien lleva la app.'};
  const reg=await avReg();await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if(sub&&avGet('key')!==j.key){try{await sub.unsubscribe()}catch(e){}sub=null}
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:avKey(j.key)});
  await store.push.put(avGet('yo'),sub.toJSON());
  avSet('key',j.key);avSet('on',avGet('yo'));avSet('day',today());
}
async function avOn(){
  if(avBusy)return;
  /* El permiso se pide lo primero, dentro del toque: si no, el iPhone no muestra la pregunta */
  let perm=Notification.permission;
  try{if(perm!=='granted')perm=await Notification.requestPermission()}catch(e){}
  if(perm!=='granted'){avMsg=perm==='denied'?'':'No has dado permiso. Pulsa otra vez «Activar avisos» y elige «Permitir».';render();return}
  avBusy=true;render();
  try{await avSubscribe();toast('🔔 Avisos activados')}
  catch(e){avMsg=e&&e.av?e.av:'No se han podido activar los avisos. Revisa la conexión y vuelve a intentarlo.'}
  finally{avBusy=false;render()}
}
async function avOff(){
  avBusy=true;render();
  try{const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();
    if(sub){if(store)await store.push.del(sub.endpoint).catch(()=>{});await sub.unsubscribe().catch(()=>{})}}catch(e){}
  avSet('on','');avBusy=false;toast('Avisos desactivados en este móvil');render();
}
async function avTest(){
  avBusy=true;render();
  try{const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();
    if(!sub){avSet('on','');throw {av:'Este móvil ya no tenía los avisos activados. Actívalos otra vez.'}}
    const r=await fetch('/api/test',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:sub.toJSON()})});
    if(!r.ok)throw {av:'No se ha podido mandar el aviso de prueba. Prueba a desactivar y activar otra vez.'};
    toast('Aviso de prueba enviado')}
  catch(e){avMsg=e&&e.av?e.av:'Sin conexión: prueba cuando tengas cobertura.'}
  finally{avBusy=false;render()}
}
/* Al abrir: comprueba que la suscripción sigue viva y la renueva una vez al día */
async function avBoot(){
  if(!avCan()||!avGet('on'))return;
  try{const reg=await avReg();const sub=await reg.pushManager.getSubscription();
    if(!sub||Notification.permission!=='granted'){avSet('on','');render();return}
    if(avGet('day')!==today()&&store){await store.push.put(avGet('on'),sub.toJSON());avSet('day',today())}}catch(e){}
}

/* Mandar el aviso al jugador al que le juegan (o le roban) una carta */
function avNotify(use,C,gotK){
  if(!use||!use.to||!store)return;
  if(avGet('yo')===use.to)return; /* está con el móvil en la mano */
  const ek=use.as||use.k,from=pName(C,use.j),def=cardDef(ek);let title,body;
  if(ek==='robo'){if(!gotK)return;title='🃏 Te han robado una carta';body=`${from} te ha robado «${cardDef(gotK).n}» en el hoyo ${use.h}.`}
  else{title='🃏 Te han jugado una carta';body=`${from} te ha jugado «${def.n}» en el hoyo ${use.h}.${def.d?' '+def.d:''}`}
  try{fetch('/api/notify',{method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({pin:store.pin.get(),to:[use.to],title,body,tag:use.id})}).catch(()=>{})}catch(e){}
}
