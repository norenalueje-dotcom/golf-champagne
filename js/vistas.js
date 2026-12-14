// Golf Champagne · Pantallas
'use strict';
const pinWarn=()=>!writable()?`<div class="warn">Puedes ver todo. Para apuntar resultados, pon el PIN del grupo.<br><button class="btn sm" data-a="tab" data-v="ajustes">Poner el PIN</button></div>`:'';
function header(t,sub,eyebrow){return `<header class="hd"><h1>${esc(t)}</h1>${themeBtn()}${sub?`<p class="lbl">${sub}</p>`:''}<p class="sync" id="sync">${esc(syncTxt())}</p></header>${pinWarn()}`}
const pairOf=(F,id)=>{const i=F.players.findIndex(p=>p.id===id);return (F.pair&&F.pair[id])||(i<2?1:2)};
const pairsOk=F=>F.players.length===4&&F.players.filter(p=>pairOf(F,p.id)===1).length===2;
const pairName=(C,k)=>C.match.ix[k].map(i=>C.R[i].p.n).join(' y ');
/* Texto corto del ganador para la lista */
function winTxt(P,s){if(!s||!s.res)return '';const nmI=id=>((P.players||[]).find(p=>p.id===id)||{}).n||'';
  if(s.match){const M=s.match,nm=k=>M.ids[k].map(nmI).join(' y ');if(!M.n)return '';if(M.pa===M.pb)return `Empate ${ptsTxt(M.pa)}–${ptsTxt(M.pb)}`;const k=M.low?(M.pa<M.pb?0:1):(M.pa>M.pb?0:1);
    return `${esc(nm(k))} · ${ptsTxt(k?M.pb:M.pa)}–${ptsTxt(k?M.pa:M.pb)}`}
  const a=(P.players||[]).map(p=>({p,r:s.res[p.id]})).filter(x=>x.r&&x.r.n);if(!a.length)return '';
  a.sort((x,y)=>s.ptsOk&&y.r.pts!==x.r.pts?y.r.pts-x.r.pts:(y.r.n-x.r.n)||(x.r.tp-y.r.tp));const t=a[0];return `${esc(t.p.n)} · ${s.ptsOk?t.r.pts+' skins':t.r.br+' ('+toPar(t.r.tp)+')'}`}
function vPartidas(){const ps=Object.entries(D.part).sort((a,b)=>(b[1].fecha||'').localeCompare(a[1].fecha||'')||(b[1].creada||0)-(a[1].creada||0));
  return header(cfg().nombre,`🍾 ${ps.length} partida${ps.length===1?'':'s'} · scratch`)+avCard(false)+liveCard(ps)+convCard()+
  (writable()?`<button class="btn pri big" data-a="newP">Nueva partida</button>`:'')+
  (Object.keys(D.jug).length===0&&writable()?`<p class="note">Empieza por añadir a los jugadores del grupo en <b>Jugadores</b>.</p>`:'')+
  (ps.length?`<ul class="list">${ps.map(([id,P])=>{const c=course(P.courseId),s=sumOf(id),win=winTxt(P,s);
    return `<li><button class="item" data-a="openP" data-id="${esc(id)}"><b>${esc(fdate(P.fecha))}</b><small>${esc(c?c.name:'Campo')} · ${esc((MODE_INFO[(s&&s.mode)||P.mode]||{l:''}).l)}${P.cards?' · 🃏':''}<br>${(P.players||[]).map(p=>esc(p.n)).join(', ')}</small><span class="r">${win?`<small>${s&&(s.out||s.full)?'Ganador':'Va ganando'}</small>${win}`:'<small>Sin empezar</small>'}</span></button></li>`}).join('')}</ul>`
  :`<p class="note">Todavía no hay partidas. ${writable()?'Pulsa «Nueva partida» al llegar al campo.':''}</p>`)}

function vNew(){const F=S.form,c=course(F.courseId);const js=Object.entries(D.jug).filter(([,j])=>!j.arch).sort((a,b)=>a[1].n.localeCompare(b[1].n,'es'));
  const n=F.players.length,m=F.mode||'mbd',I=MODE_INFO[m];
  return `<header class="hd"><button class="btn ghost sm" data-a="cancelNew" style="justify-self:start">‹ Partidas</button><h1>Nueva partida${S.cvN?` <small class="mut">${S.cvN.k} de ${S.cvN.of}</small>`:''}</h1></header>${S.cvN?`<p class="note">Partida ${S.cvN.k} de ${S.cvN.of} de la convocatoria: elige cómo jugáis${S.cvN.k<S.cvN.of?'; al empezar, pasas a la siguiente':''}.</p>`:''}
  <section class="card"><div class="grid2"><label class="f">Fecha<input class="in" type="date" data-nf="fecha" value="${esc(F.fecha)}"></label>
   <label class="f">Campo<select class="in" data-nf="courseId">${COURSES.map(x=>`<option value="${esc(x.id)}"${x.id===F.courseId?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label></div>
   <div class="f"><span class="lbl">Hoyos</span><div class="seg">${[['ida','Ida · 1-9'],['vuelta','Vuelta · 10-18'],['18','18 hoyos']].map(([v,l])=>`<button data-a="nine" data-v="${v}" aria-pressed="${F.nine===v}">${l}</button>`).join('')}</div></div>
   <label class="f">Barras<select class="in" data-nf="tee">${c.tees.map(x=>`<option${x.name===F.tee?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label></section>
  <section class="card"><h2>¿Quién juega?</h2>
   ${js.length?`<div class="chips">${js.map(([id,j])=>`<button class="chip" data-a="togP" data-id="${esc(id)}" aria-pressed="${F.players.some(p=>p.id===id)}">${esc(j.n)}</button>`).join('')}</div>`:'<p class="hint">Aún no hay jugadores guardados. Añádelos aquí abajo.</p>'}
   ${S.newJ?vNewJ('np'):`<button class="btn sm" data-a="newJ" style="justify-self:start">+ Jugador nuevo</button>`}</section>
  <section class="card"><h2>Juego</h2><div class="chips">${MODES.map(x=>`<button class="chip" data-a="pmode" data-v="${x}" aria-pressed="${m===x}">${esc(MODE_INFO[x].l)}</button>`).join('')}</div>
   <p class="hint">${esc(I.d)}</p>${I.ok(n)?'':`<p class="note">Para «${esc(I.l)}» hacen falta ${I.need} jugadores: elígelos arriba.</p>`}
   ${needPairs(m)&&n===4?`<div class="row" style="justify-content:space-between"><p class="lbl">Toca a un jugador para cambiarlo de pareja.</p><button class="btn sm" data-a="pshuffle">🎲 Sortear parejas</button></div><div class="pairs">${[1,2].map(k=>`<div class="pair pp${k}"><b>Pareja ${k}</b>${F.players.filter(p=>pairOf(F,p.id)===k).map(p=>`<button class="chip" data-a="pswap" data-id="${esc(p.id)}">${esc(p.n)} ⇄</button>`).join('')||'<span class="mut">—</span>'}</div>`).join('')}</div>${pairsOk(F)?'':'<p class="note">Cada pareja tiene que tener 2 jugadores.</p>'}`:''}</section>
  <section class="card"><h2>🃏 TheGolfCards</h2><div class="seg">${[[0,'Sin cartas'],[1,'1 carta'],[2,'2 cartas'],[3,'3 cartas']].map(([v,l])=>`<button data-a="ncards" data-v="${v}" aria-pressed="${(F.nc||0)===v}">${l}</button>`).join('')}</div>
   <p class="hint">${F.nc?`Al empezar, la app reparte ${F.nc} carta${F.nc>1?'s':''} al azar a cada jugador, de entre las ${deckOn().length} de la baraja (se cambian en Ajustes).`:'Elige cuántas cartas reparte la app a cada jugador al empezar.'}</p></section>
  <section class="card"><h2>Premios</h2><div class="chips">${Object.entries(EXK).map(([k,x])=>`<button class="chip" data-a="exTog" data-v="${k}" aria-pressed="${!!(F.ex&&F.ex[k])}">${x.l} (par ${x.par})</button>`).join('')}</div>
   <p class="hint">Salen aparte en el resultado y en la liga. Las rondas (🍾 no pasa de rojas, tres putts…) se pueden apuntar siempre desde cada hoyo.</p></section>
  <button class="btn pri big" data-a="createP"${n<1||!modeOk(F)?' disabled':''}>${F.nc?'Repartir cartas y empezar':'Empezar partida'}</button>`}
function vNewJ(ctx){const J=S.newJ;return `<div class="card" style="background:var(--soft)"><h3>${S.editJ?'Editar jugador':'Jugador nuevo'}</h3>
  <label class="f">Nombre<input class="in" data-jf="n" value="${esc(J.n)}" maxlength="40" autocomplete="off"></label>
  <div class="row"><button class="btn pri" data-a="saveJ" data-ctx="${ctx}">Guardar</button><button class="btn" data-a="cancelJ">Cancelar</button>${S.editJ?`<button class="btn danger" data-a="archJ">Quitar del grupo</button>`:''}</div></div>`}

function vPartida(){const C=calc(S.pid);if(!C)return header('Partida')+'<p class="note">No encuentro esta partida.</p><button class="btn" data-a="back">‹ Partidas</button>';
  const{P,c}=C;return `<header class="hd"><div class="row" style="justify-content:space-between"><button class="btn ghost sm" data-a="back">‹ Partidas</button>${writable()?`<div class="row"><button class="btn sm" data-a="pedit" aria-expanded="${!!S.pedit}">⚙ Juego y parejas</button><button class="btn sm danger" data-a="delP">Borrar</button></div>`:''}</div><h1>${esc(c.name)}</h1><p class="lbl">${esc(fdate(P.fecha))} · ${esc(nineTxt(P))} · ${esc(MODE_INFO[C.mode].l)}</p><p class="sync" id="sync">${esc(syncTxt())}</p></header>
  ${pinWarn()}${S.pedit&&writable()?vPEdit(C):''}
  <div class="seg">${[['hoyo','Hoyo a hoyo'],['tarjeta','Tarjeta'],['res','Resultado']].map(([v,l])=>`<button data-a="ptab" data-v="${v}" aria-pressed="${S.ptab===v}">${l}</button>`).join('')}</div>
  ${S.ptab==='hoyo'?vHole(C):S.ptab==='tarjeta'?vCard(C):vRes(C)}`}
/* Cambiar el juego, las parejas o repartir cartas con la partida ya creada */
function pairsBox(ids,P,act,sel){return `<div class="pairs">${[0,1].map(k=>`<div class="pair pp${k+1}"><b>Pareja ${k+1}</b>${ids[k].map(id=>`<button class="chip" data-a="${act}" data-id="${esc(id)}" aria-pressed="${sel===id}">${esc((P.players.find(p=>p.id===id)||{}).n||'')}</button>`).join('')||'<span class="mut">—</span>'}</div>`).join('')}</div>`}
function vPEdit(C){const P=C.P,n=P.players.length,m=C.mode,ids=Array.isArray(P.pairs)&&P.pairs.length===2?P.pairs:[P.players.slice(0,2).map(p=>p.id),P.players.slice(2).map(p=>p.id)];
  return `<section class="card pedit"><h2>Juego y parejas</h2><div class="chips">${MODES.filter(x=>MODE_INFO[x].ok(n)).map(x=>`<button class="chip" data-a="peMode" data-v="${x}" aria-pressed="${m===x}">${esc(MODE_INFO[x].l)}</button>`).join('')}</div>
   <p class="hint">${esc(MODE_INFO[m].d)}</p>
   ${needPairs(m)&&n===4?`<div class="row" style="justify-content:space-between"><p class="lbl">${S.peSel?'Ahora toca a alguien de la otra pareja para cambiarlos.':'Toca a un jugador y luego a uno de la otra pareja para cambiarlos.'}</p><button class="btn sm" data-a="peShuffle">🎲 Sortear</button></div>${pairsBox(ids,P,'peSwap',S.peSel)}`:''}
   ${(()=>{const cur=P.cards?Math.max(0,...Object.values(P.cards).map(a=>(a||[]).length)):0;return `<div class="f"><span class="lbl">🃏 TheGolfCards: cartas por jugador</span><div class="seg">${[[0,'Sin cartas'],[1,'1'],[2,'2'],[3,'3']].map(([v,l])=>`<button data-a="peDeal" data-v="${v}" aria-pressed="${cur===v}">${l}</button>`).join('')}</div><p class="hint">${cur?'Si subes el número, se reparten cartas nuevas al azar; si lo bajas, se quitan cartas sin usar. Las ya jugadas se quedan apuntadas.':'Elige cuántas cartas repartir a cada jugador.'}</p></div>`})()}
   <p class="hint">Los cambios recalculan la partida con los golpes ya apuntados.</p><button class="btn" data-a="pedit" style="justify-self:start">Hecho</button></section>`}
/* Marcador de los match */
function matchStatus(C){const M=C.match,nm=k=>esc(pairName(C,k));if(!M)return '';if(!M.n)return 'Aún sin hoyos completos';
  if(M.kind==='mbmedal'){const d=M.pa-M.pb;return d===0?(M.decided?'Empate':'Van empatados'):`${M.decided?'Gana':'Va ganando'} ${nm(d<0?0:1)} por ${Math.abs(d)} golpe${Math.abs(d)>1?'s':''}`}
  if(M.kind==='myp'){const d=M.pa-M.pb;return d===0?(M.decided?'Empate':'Van empatados'):`${M.decided?'Gana':'Va ganando'} ${nm(d>0?0:1)}${M.decided?'':` · quedan ${M.left} hoyo${M.left!==1?'s':''}`}`}
  const d=M.pa-M.pb,a=Math.abs(d),lead=nm(d>0?0:1);if(M.decided)return d===0?'Empate (all square)':`Gana ${lead} ${M.left?a+' y '+M.left:a+' arriba'}`;
  return d===0?`All square · quedan ${M.left}`:`${lead} ${a} arriba · quedan ${M.left}${a===M.left?' (dormie)':''}`}
function holeTxt(C,h){const M=C.match,hm=M&&M.holes[h],nm=k=>esc(pairName(C,k));if(!hm)return '';
  if(M.kind==='mbmedal')return `Hoyo ${h}: mejor bola ${hm.a} – ${hm.b}`;
  if(M.kind==='myp'){const who=x=>x==='a'?nm(0):x==='b'?nm(1):'nadie';return `Hoyo ${h}: mejor bola → ${who(hm.best)} · peor bola → ${hm.worst==='='?'nadie':'punto para '+who(hm.worst)}`}
  return `Hoyo ${h}: ${hm.a?'lo gana '+nm(0):hm.b?'lo gana '+nm(1):'empatado'}${hm.tb?' (desempata la peor)':''}`}
function matchCard(C,h){const M=C.match;if(!M)return '';const sc=M.kind==='mbmedal'?`${M.pa} – ${M.pb}`:`${ptsTxt(M.pa)} – ${ptsTxt(M.pb)}`;
  return `<div class="match"><div class="mrow"><span class="pn pp1">${esc(pairName(C,0))}</span><b class="msc">${sc}</b><span class="pn r pp2">${esc(pairName(C,1))}</span></div><p class="lbl">${matchStatus(C)}</p>${h!=null?`<p class="mh">${holeTxt(C,h)}</p>`:''}</div>`}
function board(C){const sb=C.order.map(i=>C.R[i]);return `<div class="board">${sb.map((r,k)=>`<div class="brow"><span class="pos">${k+1}</span><span class="nm">${esc(r.p.n)}</span><span class="pt">${C.ptsOk?r.pts+' <small class="th">skins</small>':''}</span><span class="pt">${r.n?toPar(r.tp):'–'} <small class="th">${r.n?r.br+' golpes'+(r.n<C.nh?' · '+r.n+' h':''):''}</small></span></div>`).join('')}</div>`}
function skinsLine(C,h){const G=C.game;if(!G)return '';const x=G.holes[h],nm=i=>esc(C.R[i].p.n);
  return `<p class="gm">${x?(x.w!=null?`Se lo lleva <b>${nm(x.w)}</b>: ${x.v} skin${x.v>1?'s':''}`:`Empate: el bote pasa al siguiente (${x.carry})`):h===G.next?`En juego en este hoyo: <b>${G.pot+1} skin${G.pot?'s':''}</b>${G.pot?' (con bote)':''}`:'Se decide cuando estén apuntados los hoyos anteriores'}</p>`}
function vHole(C){const{P,c}=C,HL=C.H,h=HL.includes(S.hole)?S.hole:HL[0],k=HL.indexOf(h),H=c.holes[h-1],ed=writable();
  const x=c.tees.find(y=>y.name===P.tee),m=x&&x.m?`${x.m[h-1]} m`:'';
  return `<div class="holes" role="group" aria-label="Hoyos">${HL.map(n=>`<button class="hc${n===h?' on':''}${C.R.every(r=>r.hs[n-1])?' done':''}" data-a="hole" data-n="${n}" aria-label="Hoyo ${n}${C.R.every(r=>r.hs[n-1])?', apuntado':''}">${n}</button>`).join('')}</div>
  <section class="card"><div class="hinfo"><h2>Hoyo ${h}</h2><span>Par <b>${H.par}</b></span><span>Hcp <b>${H.hcp}</b></span>${m?`<span>${esc(m)}</span>`:''}</div>${C.mode==='skins'?skinsLine(C,h):''}
  ${C.R.map(r=>pRow(C,r,h,H.par,ed)).join('')}
  </section>
  ${cardsHole(C,h,ed)}${extrasHole(C,h,ed)}
  <div class="grid2">${k>0?`<button class="btn big" data-a="hole" data-n="${HL[k-1]}">‹ Hoyo ${HL[k-1]}</button>`:'<span></span>'}${k<HL.length-1?`<button class="btn pri big" data-a="hole" data-n="${HL[k+1]}">Hoyo ${HL[k+1]} ›</button>`:`<button class="btn pri big" data-a="ptab" data-v="res">Ver resultado</button>`}</div>
  ${C.match?`<section class="card"><h2>${esc(MODE_INFO[C.mode].l)}</h2>${matchCard(C,h)}</section>`:`<section class="card"><h2>Clasificación</h2>${board(C)}${abNote(C)}</section>`}`}
const abNote=C=>C.abH&&C.mode==='skins'?`<p class="hint">${esc(C.abBy.n)} abandonó en el hoyo ${C.abH}: las skins cuentan hasta el hoyo anterior.</p>`:'';
const NAMES={'-3':'albatros','-2':'eagle','-1':'birdie','0':'par','1':'bogey','2':'doble','3':'triple'};
/* Fila de un jugador en el hoyo: un toque para apuntar */
function pRow(C,r,h,par,ed){const g=gOf(S.pid,r.p.id,h),res=r.hs[h-1],ab=abOf(S.pid,r.p.id),nm=esc(r.p.n);
  const vals=[par-1,par,par+1,par+2,par+3].filter(v=>v>=1),out=g!=null&&g!=='X'&&!vals.includes(g),open=out||(S.more&&S.more[r.p.id+'@'+h]);
  const pk=pairNo(C,r.p.id)-1;
  const pick=ed?`<div class="pick" role="group" aria-label="${nm}: golpes en el hoyo ${h}">${vals.map(v=>`<button class="pk${v===par?' par':''}" data-a="gs" data-j="${esc(r.p.id)}" data-v="${v}" aria-pressed="${g===v}" aria-label="${nm}: ${v} golpes (${NAMES[v-par]||''})">${v}<small>${NAMES[v-par]||''}</small></button>`).join('')}<button class="pk rx" data-a="gxr" data-j="${esc(r.p.id)}" aria-pressed="${g==='X'}" aria-label="${nm}: raya">Raya</button></div>`:'';
  const step=ed&&open?`<div class="stepper mini"><button class="step" data-a="g" data-j="${esc(r.p.id)}" data-v="-1" aria-label="${nm}: un golpe menos">−</button><span class="val${g==null?' mut':''}">${g==null?'–':g==='X'?'X':g}</span><button class="step" data-a="g" data-j="${esc(r.p.id)}" data-v="1" aria-label="${nm}: un golpe más">+</button></div>`:'';
  const canDel=ed&&g!=null&&!(ab&&h>=ab&&g==='X'&&!(cardsOf(S.pid)[r.p.id].g||{})[h]);
  return `<div class="prow${ab?' ab':''}${pk>=0?' pp'+(pk+1):''}"><div class="pname"><b>${nm}</b>${ab?`<span class="abt">Abandonó en el ${ab}</span>`:''}<small>${pk>=0?`<span class="ptag p${pk+1}">Pareja ${pk+1}</span> `:''}${r.n?`${r.br} golpes · ${toPar(r.tp)}`:'Sin golpes aún'}</small></div>
   <div class="now" aria-label="${nm}: ${g==null?'sin apuntar':g==='X'?'raya':g+' golpes'}">${g==null?'<b style="color:var(--line)">–</b>':g==='X'?'<b class="x">X</b>':`<b>${g}</b>`}${res&&!res.x?esc(NAMES[res.d]||(res.d>0?'+'+res.d:res.d)):''}${res&&res.pts!=null&&C.mode==='skins'&&res.pts?`<small>${res.pts} skin${res.pts>1?'s':''}</small>`:''}</div>
   ${pick}
   <div class="more">${step}
    ${ed&&!out?`<button class="lnk" data-a="gmore" data-j="${esc(r.p.id)}">${open?'Cerrar':'Otro número'}</button>`:''}${canDel?`<button class="lnk" data-a="gdel" data-j="${esc(r.p.id)}">Borrar</button>`:''}
    ${rdLink(r,ed)}${ed?(ab?`<button class="lnk" data-a="gab" data-j="${esc(r.p.id)}" data-v="0">Deshacer abandono</button>`:`<button class="lnk" data-a="gab" data-j="${esc(r.p.id)}" data-v="1">Abandona</button>`):''}</div>${rdBits(C,r,h,ed)}</div>`}
function vCard(C){const{c,R}=C,HL=C.H;const sub=(a,b,lab)=>`<tr class="sub"><td class="l">${lab}</td><td>${c.holes.slice(a,b).reduce((s,h)=>s+h.par,0)}</td>${R.map(r=>{const hs=r.hs.slice(a,b);return `<td>${hs.some(Boolean)?hs.reduce((s,x)=>s+(x?x.gross:0),0):''}</td>`}).join('')}</tr>`;
  const rows=i=>`<tr><td class="l"><button class="sortb" data-a="hole2" data-n="${i+1}" aria-label="Ir al hoyo ${i+1}">${i+1}</button></td><td>${c.holes[i].par}</td>${R.map(r=>`<td>${badge(r.hs[i])}</td>`).join('')}</tr>`;
  const idx=HL.map(n=>n-1),ida=idx.filter(i=>i<9),vta=idx.filter(i=>i>=9);
  return `<section class="card"><div class="scroll"><table class="tbl"><thead><tr><th class="l">Hoyo</th><th>Par</th>${R.map(r=>`<th class="nm${pairNo(C,r.p.id)?' pp'+pairNo(C,r.p.id):''}">${esc(r.p.n)}</th>`).join('')}</tr></thead><tbody>
  ${ida.length?ida.map(rows).join('')+sub(0,9,'Ida'):''}${vta.length?vta.map(rows).join('')+sub(9,c.holes.length,'Vuelta'):''}</tbody>
  <tfoot><tr><td class="l">Golpes</td><td>${HL.reduce((a,n)=>a+c.holes[n-1].par,0)}</td>${R.map(r=>`<td>${r.n?r.br:''}</td>`).join('')}</tr><tr><td class="l">Al par</td><td></td>${R.map(r=>`<td>${r.n?toPar(r.tp):''}</td>`).join('')}</tr></tfoot></table></div>
  <p class="hint">Círculo: birdie (doble, eagle). Cuadrado: bogey (doble, doble bogey; relleno, triple o más). X: raya, cuenta como doble bogey.</p></section>`}
function vRes(C){const{R,order,full}=C;
  if(C.match){const M=C.match,HL=C.H.filter(h=>M.holes[h]);const win=M.decided&&M.pa!==M.pb?pairName(C,M.low?(M.pa<M.pb?0:1):(M.pa>M.pb?0:1)):null;
    return `<section class="card">${win?`<div class="podium"><span class="k">🍾 Ganadores</span><b>${esc(win)}</b><span>${matchStatus(C)}</span></div>`:''}<h2>${esc(MODE_INFO[C.mode].l)}</h2>${matchCard(C,null)}
    ${HL.length?`<div class="scroll"><table class="tbl ptb"><thead><tr><th class="l">Hoyo</th>${HL.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${[0,1].map(k=>`<tr><td class="l nm pp${k+1}">${esc(pairName(C,k))}</td>${HL.map(h=>{const v=k?M.holes[h].b:M.holes[h].a,o=k?M.holes[h].a:M.holes[h].b;return `<td class="${(M.low?v<o:v>o)?'hw':''}">${v}${M.holes[h].tb&&v?'*':''}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>${HL.some(h=>M.holes[h].tb)?'<p class="hint">* Hoyo decidido por la peor bola.</p>':''}`:''}
    ${shareBtn(C)}${how('Cómo se juega',`<p>${esc(MODE_INFO[C.mode].d)}</p><p>Todo scratch: golpes brutos, sin hándicap. La raya cuenta como la peor bola.</p>`)}</section>${indTable(C)}${resExtras(C)}${dayBoard(C)}`}
  const top=R[order[0]];
  return `<section class="card">${top&&top.n?`<div class="podium"><span class="k">${C.out?'🍾 Ganador':'Va ganando'}</span><b>${esc(top.p.n)}</b><span>${C.ptsOk?top.pts+' skins · ':''}${top.br} golpes (${toPar(top.tp)})</span></div>`:''}
  ${!full?'<p class="hint">Provisional: faltan hoyos por apuntar.</p>':''}${indTable(C,true)}${C.mode==='skins'?skinsTable(C):''}${shareBtn(C)}${how('Cómo se juega',`<p>${esc(MODE_INFO[C.mode].d)}</p>${C.game&&C.game.pot&&full?`<p>Quedan ${C.game.pot} skin${C.game.pot>1?'s':''} en el bote sin repartir.</p>`:''}`)}</section>${resExtras(C)}${dayBoard(C)}`}
function indTable(C,inline){const{R,order}=C;const t=`<div class="scroll"><table class="tbl"><thead><tr><th>#</th><th class="l">Jugador</th><th>Golpes</th><th>Al par</th>${C.ptsOk?'<th>Skins</th>':''}<th>Birdies</th></tr></thead>
  <tbody>${order.map((i,k)=>{const r=R[i];return `<tr><td>${k+1}</td><td class="l nm">${esc(r.p.n)}</td><td><b>${r.n?r.br:'–'}</b></td><td>${r.n?toPar(r.tp):'–'}</td>${C.ptsOk?`<td><b>${r.pts}</b></td>`:''}<td>${r.cnt[0]+r.cnt[1]}</td></tr>`}).join('')}</tbody></table></div>`;
  return inline?t:`<section class="card"><h2>Medal de cada uno</h2>${t}</section>`}
function skinsTable(C){const HL=C.H.filter(h=>C.R.every(r=>r.hs[h-1]&&r.hs[h-1].pts!=null));if(!HL.length)return '';const rs=C.order.map(i=>C.R[i]);
  return `<div class="scroll"><table class="tbl ptb"><thead><tr><th class="l">Hoyo</th><th>Total</th>${HL.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rs.map(r=>`<tr><td class="l nm">${esc(r.p.n)}</td><td class="tot"><b>${r.pts}</b></td>${HL.map(h=>{const v=r.hs[h-1].pts;return `<td class="${v>0?'hw':''}">${v||'·'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`}

function vLiga(){const years=[...new Set(Object.values(D.part).map(P=>(P.fecha||'').slice(0,4)).filter(Boolean))].sort().reverse();const y=S.season||years[0]||String(new Date().getFullYear());
  const L=seasonData(y);L.sort((a,b)=>b.pts-a.pts||b.g-a.g||a.p-b.p);
  if(S.player){const o=L.find(x=>x.id===S.player);if(o)return vPlayer(o,y)}
  return header('Liga',`Temporada ${esc(y)}`)+(years.length>1?`<div class="chips">${years.map(v=>`<button class="chip" data-a="season" data-v="${v}" aria-pressed="${v===y}">${v}</button>`).join('')}</div>`:'')+
  (L.length?`<section class="card"><div class="scroll"><table class="tbl"><thead><tr><th>#</th><th class="l">Jugador</th><th>Puntos</th><th>G</th><th>E</th><th>P</th></tr></thead>
   <tbody>${L.map((o,i)=>`<tr><td><span class="medal${i===0&&o.pts>0?' m1':''}">${i+1}</span></td><td class="l nm"><button class="sortb" data-a="player" data-id="${esc(o.id)}" style="text-decoration:underline">${esc(o.n)}</button></td><td><b>${dec(o.pts)}</b></td><td>${o.g}</td><td>${o.e}</td><td>${o.p}</td></tr>`).join('')}</tbody></table></div>
   <p class="hint">Toca un nombre para ver sus estadísticas.</p>${how('Cómo funciona la liga','<p>Cada partida ganada da 1 punto y cada empate medio punto. En las de parejas, los dos de la pareja ganadora suman. En medal y skins gana el primero; si empatan arriba, empate.</p><p>Cuenta en cuanto la partida está decidida (por ejemplo, un match que se gana 4 y 3).</p>')}</section>${medalCard(L)}${recordsCard(L,y)}${kingCard(y)}`:'<p class="note">Cuando juguéis partidas, aquí sale la clasificación de la temporada.</p>')}
function vPlayer(o,y){const per18=v=>o.holes?dec(v/o.holes*18):'–';const pa=i=>o.pp[i][1]?dec(o.pp[i][0]/o.pp[i][1],2):'–';const md=avg(o.rounds.map(r=>r.br));
  return `<header class="hd"><button class="btn ghost sm" data-a="player" data-id="" style="justify-self:start">‹ Liga</button><h1>${esc(o.n)}</h1><p class="lbl">Temporada ${esc(y)} · ${o.pj} partida${o.pj===1?'':'s'} decidida${o.pj===1?'':'s'}</p></header>
  <div class="kpis"><div class="kpi"><span>Puntos</span><b>${dec(o.pts)}</b></div><div class="kpi"><span>Ganadas · empatadas · perdidas</span><b>${o.g} · ${o.e} · ${o.p}</b></div><div class="kpi"><span>Media de golpes${o.L!==18?' (9 h)':''}</span><b>${md==null?'–':dec(md)}</b></div><div class="kpi"><span>🃏 Cartas jugadas</span><b>${o.cu}</b></div></div>
  <section class="card"><h2>Por cada 18 hoyos</h2><div class="kpis">${[['Birdies o mejor',o.c[0]+o.c[1],'var(--r-bi)'],['Pares',o.c[2],'var(--ink)'],['Bogeys',o.c[3],'var(--r-bo)'],['Dobles o peor',o.c[4],'var(--r-db)']].map(([l,v,col])=>`<div class="kpi"><span>${l}</span><b style="color:${col}">${per18(v)}</b></div>`).join('')}</div>
   <p class="lbl">Media de golpes: par 3 <b>${pa(0)}</b> · par 4 <b>${pa(1)}</b> · par 5 <b>${pa(2)}</b></p></section>
  ${h2hCard(o,y)}<section class="card"><h2>Partidas</h2><ul class="list">${o.games.sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')).map(g=>`<li><button class="item" data-a="openP" data-id="${esc(g.pid)}"><b>${esc(fdate(g.fecha))}</b><small>${esc(g.campo||'')} · ${esc((MODE_INFO[g.mode]||{l:''}).l)}</small><span class="r">${g.res==='G'?'Ganó':g.res==='E'?'Empate':g.res==='P'?'Perdió':''}<small>${g.br} golpes${g.n<g.nh?' · '+g.n+' h':''}</small></span></button></li>`).join('')}</ul></section>`}
function vJug(){const js=Object.entries(D.jug).filter(([,j])=>!j.arch).sort((a,b)=>a[1].n.localeCompare(b[1].n,'es'));const ed=writable();
  return header('Jugadores',`${js.length} en el grupo`)+(S.newJ?vNewJ('jug'):'')+
  (js.length?`<ul class="list">${js.map(([id,j])=>`<li><button class="item" data-a="${ed?'editJ':'noop'}" data-id="${esc(id)}"><b>${esc(j.n)}</b>${ed?'<span class="r"><small>Editar</small></span>':''}</button></li>`).join('')}</ul>`:'<p class="note">Aún no hay jugadores.</p>')+
  (ed&&!S.newJ?`<button class="btn pri big" data-a="newJ">+ Añadir jugador</button>`:'')}
function vAjustes(){const t=cfg(),ed=writable(),dis=ed?'':' disabled',off=t.cardsOff||[];
  const pinCard=`<section class="card"><h2>PIN del grupo</h2>${ed?`<p class="pinok">✓ Este móvil puede apuntar resultados.</p><button class="btn sm" data-a="pinForget" style="justify-self:start">Olvidar el PIN en este móvil</button>`:`<p class="lbl">Con el PIN, este móvil puede apuntar resultados y cambiar jugadores y ajustes.</p><div class="row"><input class="in" id="pinIn" type="password" autocomplete="off" placeholder="PIN" style="max-width:220px"><button class="btn pri" data-a="pinOk"${S.pinBusy?' disabled':''}>${S.pinBusy?'Comprobando…':'Entrar'}</button></div>${S.pinMsg?`<p class="warn" role="alert">${esc(S.pinMsg)}</p>`:''}`}</section>`;
  const group=(tt,lab)=>{const L=allCards().filter(x=>x.t===tt);return L.length?`<h3>${lab}</h3><ul class="deck">${L.map(x=>`<li><label class="tog"><input type="checkbox" data-cardon="${esc(x.k)}"${off.includes(x.k)?'':' checked'}${dis}><span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span></label>${x.custom&&ed?`<button class="x" data-a="cardDel" data-k="${esc(x.k)}" aria-label="Borrar la carta ${esc(x.n)}">✕</button>`:''}</li>`).join('')}</ul>`:''};
  const NC=S.newCard;
  return header('Ajustes')+pinCard+avCard(true)+`<section class="card"><label class="f">Nombre del grupo<input class="in" data-cf="nombre" value="${esc(t.nombre)}" maxlength="50"${dis}></label></section>
  <section class="card"><h2>🃏 Baraja de TheGolfCards</h2><p class="lbl">Las que están marcadas entran en el reparto. Hay ${deckOn().length} de ${allCards().length}.</p>
   ${group('pos','Para ti')}${group('neg','Contra un rival')}${group('joker','Comodín')}
   ${ed?(NC?`<div class="card" style="background:var(--soft)"><h3>Carta nueva</h3><label class="f">Nombre<input class="in" data-nc="n" value="${esc(NC.n)}" maxlength="30"></label>
     <div class="f"><span class="lbl">Tipo</span><div class="seg">${[['pos','Para ti'],['neg','Contra un rival']].map(([v,l])=>`<button data-a="ncType" data-v="${v}" aria-pressed="${NC.t===v}">${l}</button>`).join('')}</div></div>
     <label class="f">Qué hace<input class="in" data-nc="d" value="${esc(NC.d)}" maxlength="140" placeholder="Ej.: el rival juega el hoyo con una sola mano"></label>
     <div class="row"><button class="btn pri" data-a="ncSave">Añadir a la baraja</button><button class="btn" data-a="ncCancel">Cancelar</button></div></div>`
     :`<button class="btn" data-a="ncNew" style="justify-self:start">+ Inventar una carta</button>`):''}</section>
  <section class="card"><h2>Compartir con el grupo</h2><p>Manda el enlace de esta página: cualquiera puede ver partidas y liga sin cuenta. Para apuntar hace falta el PIN del grupo, que solo se pone una vez en cada móvil.</p></section>
  <section class="card"><h2>Copia de seguridad</h2><p class="lbl">Descarga todas las partidas, jugadores y ajustes en un archivo.</p><button class="btn" data-a="backup" style="justify-self:start">Descargar copia</button></section>`}

/* Si algo falla al pintar, mejor un aviso con salida que una pantalla en blanco */
function showFail(e){const app=$('#app');if(!app)return;app.innerHTML=`<section class="card fail" role="alert"><h2>Algo ha fallado al abrir la app</h2><p class="lbl">Prueba a recargar. Si sigue igual, borra lo guardado en este móvil: las partidas no se pierden, están guardadas para todo el grupo.</p><div class="row"><button class="btn pri" onclick="location.reload()">Recargar</button><button class="btn" onclick="try{localStorage.removeItem('champ:cache')}catch(x){}location.reload()">Borrar lo guardado y recargar</button></div><p class="hint">Detalle: ${esc((e&&(e.message||e))||'desconocido').slice(0,200)}</p></section>`}
window.addEventListener('error',ev=>{const app=$('#app');if(app&&!app.children.length)showFail(ev.error||ev.message)});
function render(){try{render0()}catch(e){console.error(e);showFail(e)}}
function render0(){const y=window.scrollY;const v=S.view;const app=$('#app');
  app.innerHTML=v==='partidas'?(S.form?vNew():S.pid?vPartida():vPartidas()):v==='liga'?vLiga():v==='jugadores'?vJug():vAjustes();
  $('#tabs').innerHTML=[['partidas','Partidas'],['liga','Liga'],['jugadores','Jugadores'],['ajustes','Ajustes']].map(([k,l])=>`<button data-a="tab" data-v="${k}"${k===v?' aria-current="page"':''}>${ICO[k]}<span>${l}</span></button>`).join('');
  $('#modal').innerHTML=S.confirm?`<div class="mbox"><div role="dialog" aria-modal="true" aria-label="Confirmar"><p>${esc(S.confirm.t)}</p><div class="row"><button class="btn" data-a="no">${esc(S.confirm.no||'Cancelar')}</button><button class="btn danger" data-a="yes">${esc(S.confirm.ok)}</button></div></div></div>`:'';
  if(Math.abs(window.scrollY-y)>1)window.scrollTo(0,y);
  const strip=app.querySelector('.holes'),on=strip&&strip.querySelector('.hc.on');if(on){const a=strip.getBoundingClientRect(),b=on.getBoundingClientRect();strip.scrollLeft+=(b.left+b.width/2)-(a.left+a.width/2)}
  if(S.pid&&D.part[S.pid])syncSummary(S.pid)}
/* No repintar mientras hay un dedo en la pantalla: así no se pierde un toque cuando llegan datos de otro móvil */
let PTR=false,PEND=false;
document.addEventListener('pointerdown',()=>{PTR=true},true);
document.addEventListener('pointerup',()=>{PTR=false;if(PEND){PEND=false;setTimeout(softRender,0)}},true);
document.addEventListener('pointercancel',()=>{PTR=false},true);
function softRender(){if(PTR){PEND=true;return}const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='SELECT')&&a.closest('#app'))return;render()}
function sumOf(pid){const P=D.part[pid];if(D.cards[pid]){const C=calc(pid);if(C)return summary(C)}return P&&P.sum||null}
function nextHole(C){let h=C.H[0];for(let i=0;i<C.H.length;i++){if(C.R.every(r=>r.hs[C.H[i]-1]))h=C.H[Math.min(C.H.length-1,i+1)];else break}return h}
function liveCard(ps){const t=today(),e=ps.find(([id,P])=>P.fecha===t&&!(sumOf(id)||{}).full);if(!e)return '';const[id,P]=e,c=course(P.courseId),C=D.cards[id]?calc(id):null,s=sumOf(id);
  const w=winTxt(P,s),nh=C?nextHole(C):null,started=s&&s.res&&Object.values(s.res).some(r=>r.n);
  return `<button class="live" data-a="openP" data-id="${esc(id)}"><span class="k">Partida de hoy</span><b>${esc(c?c.name:'Campo')}</b><small>${(P.players||[]).map(p=>esc(p.n)).join(', ')}${w?' · '+w:''}</small><span class="go">${started?(nh?`Seguir en el hoyo ${nh}`:'Seguir'):'Empezar a apuntar'} ›</span></button>`}
const shareBtn=C=>`<button class="btn pri share" data-a="share">Compartir resultado</button>`;
function shareText(C){const{P,c}=C,L=[];L.push(`🍾 ${cfg().nombre}`);L.push(`${c.name} · ${fdate(P.fecha).replace(/ \d{4}$/,'')} · ${MODE_INFO[C.mode].l}`);
  if(C.match){const M=C.match,sc=M.kind==='mbmedal'?`${M.pa} – ${M.pb}`:`${ptsTxt(M.pa)} – ${ptsTxt(M.pb)}`;L.push(`${pairName(C,0)} ${sc} ${pairName(C,1)}`);L.push(matchStatus(C).replace(/<[^>]+>/g,''))}
  else{C.order.forEach((i,k)=>{const r=C.R[i];L.push(`${k===0&&C.out?'🏆':(k+1)+'.'} ${r.p.n} · ${C.ptsOk?r.pts+' skins · ':''}${r.br} golpes (${toPar(r.tp)})`)});if(!C.full)L.push('(Provisional: faltan hoyos)')}
  if(C.cu.list.length)L.push(`🃏 ${C.cu.list.length} carta${C.cu.list.length>1?'s':''} jugada${C.cu.list.length>1?'s':''}`);
  L.push(location.origin+location.pathname+'#p='+encodeURIComponent(C.pid));return L.join('\n')}
