// Golf Champagne · Botones y formularios
'use strict';
/* La partida nueva copia el campo, las barras, los hoyos, el juego y las cartas de la última */
function newForm(){const last=Object.values(D.part).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')||(b.creada||0)-(a.creada||0))[0];
  const def=COURSES.find(c=>/caldas/i.test(c.name))||COURSES[0],cid=last&&course(last.courseId)?last.courseId:def.id,c=course(cid);
  const tee=last&&c.tees.some(t=>t.name===last.tee)?last.tee:(c.tees.find(t=>t.name==='Amarillas')||c.tees[0]).name;
  /* Si ya hay convocatoria con 2 a 4 jugadores, salen ya elegidos */
  const cf=convDate(),va=((D.conv||{})[cf]||{}).va||{},yes=Object.keys(va).filter(id=>va[id]&&D.jug[id]&&!D.jug[id].arch);
  const F={fecha:yes.length>=2&&yes.length<=4?cf:today(),courseId:cid,tee,nine:last?(last.nine||'18'):'18',players:[],mode:last&&MODES.includes(last.mode)?last.mode:'mbd',nc:last&&last.nc!=null?last.nc:1,ex:last&&last.ex?Object.assign({},last.ex):{}};
  if(yes.length>=2&&yes.length<=4){yes.forEach(id=>addFormPlayer(id,F));if(!MODE_INFO[F.mode].ok(F.players.length))F.mode=F.players.length===4?'mbd':F.players.length===2?'match1':'medal'}
  return F}
function addFormPlayer(id,F0){const j=D.jug[id];if(!j)return;const F=F0||S.form;if(F.players.some(p=>p.id===id))return;F.players.push({id,n:j.n})}
function shufflePairs(F){const ids=shuffle(F.players.map(p=>p.id));F.pair={};ids.forEach((id,i)=>F.pair[id]=i<2?1:2)}
function createFromForm(F,k){const m=F.mode||'mbd',n=F.players.length;const id=F.fecha.replace(/-/g,'')+'-'+uid().slice(-4)+(k!=null?k:'');
  const P={fecha:F.fecha,courseId:F.courseId,tee:F.tee,creada:Date.now()+(k||0),mode:MODE_INFO[m].ok(n)?m:(n===4?'mbd':'medal'),nc:F.nc||0,
    ...(needPairs(m)&&pairsOk(F)?{pairs:[1,2].map(k=>F.players.filter(p=>pairOf(F,p.id)===k).map(p=>p.id))}:{}),
    ...(F.ex&&Object.values(F.ex).some(Boolean)?{ex:Object.assign({},F.ex)}:{}),
    nine:F.nine==='18'?null:F.nine,players:(needPairs(m)&&pairsOk(F)?[1,2].flatMap(k=>F.players.filter(p=>pairOf(F,p.id)===k)):F.players).map(p=>({id:p.id,n:p.n,hj:0}))};
  const cards=F.nc?deal(F.players.map(p=>p.id),F.nc):null;if(cards)P.cards=cards;
  D.part[id]=P;D.cards[id]={};put('partidas/'+id,P);return id}
function setScore(jid,delta){const P=D.part[S.pid];if(!P)return;const c=course(P.courseId),h=S.hole,par=c.holes[h-1].par;
  const cs=D.cards[S.pid]||(D.cards[S.pid]={});const cd=cs[jid]||(cs[jid]={g:{}});cd.g=Object.assign({},cd.g);let g=cd.g[h];
  if(g==null||g==='X')g=delta>0?par:par-1;else g=Math.max(1,Math.min(15,g+delta));cd.g[h]=g;cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${jid}`,cardDoc(cd))}
const cardDoc=cd=>Object.assign({g:cd.g,updatedAt:cd.updatedAt},cd.ab?{ab:cd.ab}:{},cd.rd&&Object.keys(cd.rd).length?{rd:cd.rd}:{});
function myCard(jid){const cs=D.cards[S.pid]||(D.cards[S.pid]={});const cd=cs[jid]||(cs[jid]={g:{}});cd.g=Object.assign({},cd.g);return cd}
function saveX(X){const cs=D.cards[S.pid]||(D.cards[S.pid]={});X.updatedAt=Date.now();cs._x=X;put(`partidas/${S.pid}/tarjetas/_x`,X)}
function act(a,d){switch(a){
  case 'tab':if(d.v==='liga')loadAllCards();S.view=d.v;S.pid=null;S.form=null;S.player=null;S.newJ=null;S.editJ=null;S.cs=null;render();window.scrollTo(0,0);return;
  case 'theme':setTheme(themeNow()==='club'?'sol':'club');break;
  case 'newP':S.form=newForm();S.newJ=null;render();window.scrollTo(0,0);return;
  case 'cancelNew':S.form=null;S.newJ=null;S.cvQ=null;S.cvN=null;break;
  case 'nine':S.form.nine=d.v;break;
  case 'pmode':S.form.mode=d.v;break;
  case 'ncards':S.form.nc=+d.v;break;
  case 'exTog':{const F=S.form;F.ex=Object.assign({},F.ex);F.ex[d.v]=!F.ex[d.v];break}
  case 'pshuffle':shufflePairs(S.form);break;
  case 'pswap':{const F=S.form;F.pair=F.pair||{};F.players.forEach(p=>{if(F.pair[p.id]==null)F.pair[p.id]=pairOf(F,p.id)});F.pair[d.id]=F.pair[d.id]===1?2:1;break}
  case 'togP':{const F=S.form,i=F.players.findIndex(p=>p.id===d.id);if(i>=0){F.players.splice(i,1);if(F.pair)delete F.pair[d.id]}else addFormPlayer(d.id);break}
  case 'newJ':S.newJ={n:''};S.editJ=null;break;
  case 'editJ':{const j=D.jug[d.id];if(!j)return;S.editJ=d.id;S.newJ={n:j.n};render();window.scrollTo(0,0);return}
  case 'cancelJ':S.newJ=null;S.editJ=null;break;
  case 'saveJ':{const n=(S.newJ.n||'').trim();if(!n){alert('Escribe el nombre.');return}const id=S.editJ||uid();const j=Object.assign({},D.jug[id]||{},{n,updatedAt:Date.now()});D.jug[id]=j;put('jugadores/'+id,j);
    if(d.ctx==='np'&&S.form)addFormPlayer(id);S.newJ=null;S.editJ=null;break}
  case 'archJ':S.confirm={t:'¿Quitar a este jugador del grupo? Sus partidas jugadas se mantienen.',ok:'Quitar',a:'archJ2',id:S.editJ};break;
  case 'createP':{const F=S.form;if(!F.players.length||!modeOk(F))return;const id=createFromForm(F);S.form=null;
    if(S.cvQ&&S.cvQ.length){const g=S.cvQ.shift(),N=newForm();N.fecha=F.fecha;N.mode=F.mode;N.nc=F.nc;N.ex=Object.assign({},F.ex);N.courseId=F.courseId;N.tee=F.tee;N.nine=F.nine;g.forEach(j=>addFormPlayer(j,N));if(!MODE_INFO[N.mode].ok(N.players.length))N.mode=N.players.length===4?'mbd':N.players.length===2?'match1':'medal';
      S.form=N;S.cvN={k:S.cvN.k+1,of:S.cvN.of};toast(`Partida ${S.cvN.k-1} creada. Ahora la ${S.cvN.k}`);render();window.scrollTo(0,0);return}
    const many=S.cvN&&S.cvN.of>1;S.cvN=null;S.cvQ=null;if(many){S.pid=null;render();window.scrollTo(0,0);toast('Partidas creadas');return}
    openP(id);if(D.part[id].cards)toast('🃏 Cartas repartidas');return}
  case 'openP':S.view='partidas';S.player=null;openP(d.id);return;
  case 'back':S.pid=null;S.cs=null;S.pedit=false;render();window.scrollTo(0,0);return;
  case 'ptab':S.ptab=d.v;render();window.scrollTo(0,0);return;
  case 'hole':S.hole=+d.n;S.cs=null;render();window.scrollTo(0,0);return;
  case 'hole2':S.hole=+d.n;S.ptab='hoyo';render();window.scrollTo(0,0);return;
  case 'g':if(!writable())return;setScore(d.j,Number(d.v));break;
  case 'gs':{if(!writable())return;const cd=myCard(d.j);cd.g[S.hole]=Number(d.v);cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));break}
  case 'gxr':{if(!writable())return;const cd=myCard(d.j);if(cd.g[S.hole]==='X')delete cd.g[S.hole];else cd.g[S.hole]='X';cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));break}
  case 'gdel':{if(!writable())return;const cd=myCard(d.j);delete cd.g[S.hole];cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));break}
  case 'gmore':{S.more=S.more||{};const k=d.j+'@'+S.hole;S.more[k]=!S.more[k];break}
  /* Abandono: desde este hoyo, los hoyos que le queden sin apuntar cuentan como raya */
  case 'gab':{if(!writable())return;const cd=myCard(d.j);if(cd.ab&&+d.v===0)delete cd.ab;else cd.ab=S.hole;cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));break}
  case 'rdOpen':{const k=d.j+'@'+S.hole;S.rdOpen=S.rdOpen===k?null:k;break}
  case 'rdAdd':{if(!writable())return;const cd=myCard(d.j);cd.rd=Object.assign({},cd.rd);cd.rd[S.hole]=[...(cd.rd[S.hole]||[]),d.v];cd.updatedAt=Date.now();S.rdOpen=null;put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));toast('🍾 Ronda apuntada');break}
  case 'rdDel':{if(!writable())return;const cd=myCard(d.j);if(!cd.rd)return;cd.rd=Object.assign({},cd.rd);const a=(cd.rd[S.hole]||[]).slice();a.splice(+d.i,1);if(a.length)cd.rd[S.hole]=a;else delete cd.rd[S.hole];cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));break}
  case 'xset':{if(!writable())return;const X=Object.assign({},(D.cards[S.pid]||{})._x||{});const m=Object.assign({},X[d.k]||{});if(m[S.hole]===d.v)delete m[S.hole];else m[S.hole]=d.v;X[d.k]=m;saveX(X);break}
  /* Cartas */
  case 'csPick':S.cs=S.cs&&S.cs.u===d.u?null:{pid:S.pid,j:d.j,u:d.u};break;
  case 'csAs':if(S.cs)S.cs.as=d.v;break;
  case 'csCancel':S.cs=null;break;
  case 'csUse':{if(!writable()||!S.cs)return;const C=calc(S.pid);if(!C)return;const own=C.cu.hand(S.cs.j).find(c=>c.u===S.cs.u);if(!own){S.cs=null;break}
    const use={id:uid(),h:S.hole,j:S.cs.j,u:own.u,k:own.k};if(S.cs.as)use.as=S.cs.as;if(d.v)use.to=d.v;
    if((use.as||use.k)==='robo'&&d.v){const hd=C.cu.hand(d.v);if(hd.length){const got=hd[Math.floor(Math.random()*hd.length)];use.got=got.u;use.gotK=got.k;toast(`🃏 ${pName(C,S.cs.j)} roba ${cardDef(got.k).n}`)}else toast('No le quedaban cartas')}
    else toast(`🃏 ${cardDef(use.as||use.k).n}${use.to?' contra '+pName(C,use.to):''}`);
    const X=Object.assign({},(D.cards[S.pid]||{})._x||{});const gotK=use.gotK;delete use.gotK;X.uses=[...(Array.isArray(X.uses)?X.uses:[]),use];S.cs=null;saveX(X);avNotify(use,C,gotK);break}
  case 'csUndo':{if(!writable())return;const X=Object.assign({},(D.cards[S.pid]||{})._x||{});X.uses=(X.uses||[]).filter(u=>u.id!==d.id);saveX(X);break}
  /* Baraja: cartas propias */
  case 'ncNew':S.newCard={n:'',t:'neg',d:''};break;
  case 'ncType':S.newCard.t=d.v;break;
  case 'ncCancel':S.newCard=null;break;
  case 'ncSave':{if(!writable())return;const N=S.newCard,n=(N.n||'').trim();if(!n){alert('Ponle un nombre a la carta.');return}const c=Object.assign({},cfg());c.cardsCustom=[...(c.cardsCustom||[]),{k:'c'+uid(),n,t:N.t==='pos'?'pos':'neg',d:(N.d||'').trim(),custom:true}];c.updatedAt=Date.now();D.cfg=c;put('config/grupo',c);S.newCard=null;toast('Carta añadida a la baraja');break}
  case 'cardDel':{if(!writable())return;const c=Object.assign({},cfg());c.cardsCustom=(c.cardsCustom||[]).filter(x=>x.k!==d.k);c.updatedAt=Date.now();D.cfg=c;put('config/grupo',c);break}
  /* Convocatoria */
  case 'cvTog':{if(!writable())return;const f=convDate();D.conv=D.conv||{};const cv=Object.assign({fecha:f},D.conv[f]||{});cv.va=Object.assign({},cv.va);cv.va[d.id]=!cv.va[d.id];cv.updatedAt=Date.now();D.conv[f]=cv;put('convocatorias/'+f,cv);S.cvG=null;break}
  case 'cvMake':{const va=((D.conv||{})[convDate()]||{}).va||{};const ids=Object.keys(va).filter(id=>va[id]&&D.jug[id]&&!D.jug[id].arch);if(ids.length<2)return;S.cvG=makeGroups(ids);break}
  case 'cvClose':S.cvG=null;break;
  case 'cvOne':{if(!writable())return;S.form=newForm();S.newJ=null;render();window.scrollTo(0,0);return}
  /* Desde la convocatoria se abre el formulario de cada partida, uno tras otro, para elegir juego, parejas y cartas */
  case 'cvCreate':{if(!writable()||!S.cvG)return;const f=convDate(),G=S.cvG.slice(),g=G.shift(),F=newForm();F.fecha=f;g.forEach(id=>addFormPlayer(id,F));const n=F.players.length;
    if(!MODE_INFO[F.mode].ok(n))F.mode=n===4?'mbd':n===2?'match1':'medal';S.cvQ=G;S.cvN={k:1,of:G.length+1};S.cvG=null;S.form=F;S.newJ=null;render();window.scrollTo(0,0);return}
  case 'kingC':S.kingC=d.v;break;
  case 'pedit':S.pedit=!S.pedit;S.peSel=null;break;
  case 'peMode':{if(!writable())return;const P=D.part[S.pid];if(!P)return;P.mode=d.v;if(needPairs(d.v)&&!(Array.isArray(P.pairs)&&P.pairs.length===2))P.pairs=[P.players.slice(0,2).map(p=>p.id),P.players.slice(2,4).map(p=>p.id)];put('partidas/'+S.pid,P);break}
  case 'peShuffle':{if(!writable())return;const P=D.part[S.pid];if(!P)return;const ids=shuffle(P.players.map(p=>p.id));P.pairs=[ids.slice(0,2),ids.slice(2,4)];S.peSel=null;put('partidas/'+S.pid,P);break}
  case 'peSwap':{if(!writable())return;const P=D.part[S.pid];if(!P)return;if(!(Array.isArray(P.pairs)&&P.pairs.length===2))P.pairs=[P.players.slice(0,2).map(p=>p.id),P.players.slice(2,4).map(p=>p.id)];
    if(!S.peSel||S.peSel===d.id){S.peSel=S.peSel===d.id?null:d.id;break}const a=pairNoP(P,S.peSel)-1,b=pairNoP(P,d.id)-1;if(a===b){S.peSel=d.id;break}
    const pr=P.pairs.map(x=>x.slice());pr[a][pr[a].indexOf(S.peSel)]=d.id;pr[b][pr[b].indexOf(d.id)]=S.peSel;P.pairs=pr;S.peSel=null;put('partidas/'+S.pid,P);break}
  /* Cambiar el número de cartas: añade cartas nuevas o quita las que no se han usado; 0 = sin cartas */
  case 'peDeal':{if(!writable())return;const P=D.part[S.pid];if(!P)return;const n=+d.v,C=calc(S.pid),usedU=new Set(C.cu.list.map(u=>u.u));
    if(n===0){if(C.cu.list.length){S.confirm={t:`¿Jugar sin cartas? Se borran las cartas y ${C.cu.list.length===1?'la ya jugada':'las '+C.cu.list.length+' ya jugadas'}.`,ok:'Quitar las cartas',a:'noCards'};break}delete P.cards;P.nc=0;put('partidas/'+S.pid,P);toast('Partida sin cartas');break}
    const ids=P.players.map(p=>p.id),cards=Object.assign({},P.cards||{});let added=0,removed=0;
    ids.forEach(id=>{let a=(cards[id]||[]).slice();if(a.length<n){const ex=deal([id],n-a.length);a=a.concat(ex[id]);added+=n-((cards[id]||[]).length)}else while(a.length>n){let i=-1;for(let k=a.length-1;k>=0;k--)if(!usedU.has(a[k].u)){i=k;break}if(i<0)break;a.splice(i,1);removed++}cards[id]=a});
    P.cards=cards;P.nc=n;put('partidas/'+S.pid,P);toast(added?`🃏 Repartidas ${added} carta${added>1?'s':''} más`:removed?`Quitadas ${removed} carta${removed>1?'s':''} sin usar`:`🃏 ${n} carta${n>1?'s':''} por jugador`);break}
  case 'delP':S.confirm={t:'¿Borrar esta partida y sus tarjetas? No se puede deshacer.',ok:'Borrar',a:'delP2',id:S.pid};break;
  case 'season':S.season=d.v;break;
  case 'player':S.player=d.id||null;render();window.scrollTo(0,0);return;
  case 'no':S.confirm=null;break;
  case 'yes':{const C=S.confirm;S.confirm=null;if(!C)break;if(C.a==='leave'){leaveApp();return}
    if(C.a==='archJ2'){const j=D.jug[C.id];if(j){const nj=Object.assign({},j,{arch:true,updatedAt:Date.now()});D.jug[C.id]=nj;put('jugadores/'+C.id,nj)}S.newJ=null;S.editJ=null}
    else if(C.a==='noCards'){const P=D.part[S.pid];if(P){delete P.cards;P.nc=0;put('partidas/'+S.pid,P);const X=Object.assign({},(D.cards[S.pid]||{})._x||{});if(X.uses){X.uses=[];saveX(X)}toast('Partida sin cartas')}}
    else if(C.a==='delP2'){const P=D.part[C.id];if(P){(P.players||[]).forEach(p=>del(`partidas/${C.id}/tarjetas/${p.id}`));if((D.cards[C.id]||{})._x)del(`partidas/${C.id}/tarjetas/_x`)}delete D.part[C.id];delete D.cards[C.id];del('partidas/'+C.id);S.pid=null}
    break}
  case 'av':avAct(d);return;
  case 'noop':return;
  case 'share':{const C=calc(S.pid);if(!C)return;const t=shareText(C);if(navigator.share){navigator.share({text:t}).catch(()=>{});return}window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');return}
  case 'pinOk':{const v=($('#pinIn')||{}).value||'';if(!v.trim()){S.pinMsg='Escribe el PIN.';break}if(!store){S.pinMsg='Sin conexión: prueba cuando tengas cobertura.';break}
    S.pinBusy=true;S.pinMsg='';render();store.checkPin(v.trim()).then(ok=>{S.pinBusy=false;if(ok){store.pin.set(v.trim());canWrite=true;readOnly=false;S.pinMsg='';setSync('ok');flushOut()}else S.pinMsg='Ese PIN no es correcto.';render()}).catch(()=>{S.pinBusy=false;S.pinMsg='No se ha podido comprobar. Revisa la conexión.';render()});return}
  case 'pinForget':if(store)store.pin.clear();canWrite=false;break;
  case 'backup':{const blob=new Blob([JSON.stringify({app:'golf-champagne',exportada:new Date().toISOString(),config:D.cfg,jugadores:D.jug,partidas:D.part,tarjetas:D.cards},null,1)],{type:'application/json'});const u=URL.createObjectURL(blob),el=document.createElement('a');el.href=u;el.download='golf-champagne-copia-'+today()+'.json';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return}
  default:return}
  render()}
function openP(id){S.pid=id;S.ptab='hoyo';S.cs=null;const C=calc(id);if(C)S.hole=nextHole(C);if(C&&C.full)S.ptab='res';subCards(id);render();window.scrollTo(0,0)}
function toast(t){let el=document.getElementById('toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),3500)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;act(b.dataset.a,b.dataset)});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.jf&&S.newJ){S.newJ[t.dataset.jf]=t.value;return}
  if(t.dataset.nc&&S.newCard){S.newCard[t.dataset.nc]=t.value;return}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='pinIn'){e.preventDefault();act('pinOk',{})}});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.nf&&S.form){const F=S.form;F[t.dataset.nf]=t.value;if(t.dataset.nf==='courseId'){const c=course(F.courseId);if(!c.tees.some(x=>x.name===F.tee))F.tee=(c.tees.find(x=>x.name==='Amarillas')||c.tees[0]).name}render();return}
  if(t.dataset.cv==='fecha'){S.cvDate=t.value||null;S.cvG=null;render();return}
  if(t.dataset.cardon&&writable()){const c=Object.assign({},cfg()),k=t.dataset.cardon;c.cardsOff=(c.cardsOff||[]).filter(x=>x!==k);if(!t.checked)c.cardsOff.push(k);c.updatedAt=Date.now();D.cfg=c;put('config/grupo',c);render();return}
  if(t.dataset.cf){const c=Object.assign({},cfg());c[t.dataset.cf]=t.value.trim()||DEF_CFG.nombre;c.updatedAt=Date.now();D.cfg=c;put('config/grupo',c);render();return}});
