// Golf Champagne · Formas de juego, TheGolfCards, premios, rondas, convocatoria, liga y récords
'use strict';
/* ---------- formas de juego (todas scratch) ---------- */
const MODES=['mbd','fourball','myp','suma','mbmedal','medal','match1','skins'];
const HOLEM=['fourball','mbd','suma','match1'];
const MODE_INFO={
  mbd:{l:'Mejor bola, desempata la peor',ok:n=>n===4,need:'4',pairs:true,d:'Match por hoyos entre parejas. Gana el hoyo la pareja con la mejor bola; si empatan, pierde la pareja que haya hecho la peor bola. Si también empatan, hoyo empatado.'},
  fourball:{l:'Fourball',ok:n=>n===4,need:'4',pairs:true,d:'Match por hoyos entre parejas a mejor bola: gana el hoyo la pareja con el mejor resultado. Si empatan, hoyo empatado.'},
  myp:{l:'Mejor y peor',ok:n=>n===4,need:'4',pairs:true,d:'En cada hoyo, 1 punto para la pareja con la mejor bola y 1 para la que no tenga la peor. Si empatan, ese punto no es para nadie.'},
  suma:{l:'Suma de golpes',ok:n=>n===4,need:'4',pairs:true,d:'Match por hoyos entre parejas: se suman los golpes de los dos y gana el hoyo la pareja que sume menos.'},
  mbmedal:{l:'Mejor bola medal',ok:n=>n===4,need:'4',pairs:true,d:'Por parejas: en cada hoyo cuenta la mejor bola de cada pareja y se suman todos los hoyos. Gana la pareja con menos golpes al final.'},
  medal:{l:'Medal individual',ok:n=>n>=2,need:'2 o más',d:'Cada uno juega para sí: gana quien haga menos golpes en la vuelta. Una raya cuenta como doble bogey.'},
  match1:{l:'Match 1 contra 1',ok:n=>n===2,need:'2',d:'Match por hoyos: cada hoyo lo gana quien haga menos golpes. Gana quien gane más hoyos.'},
  skins:{l:'Skins con bote',ok:n=>n>=2,need:'2 o más',d:'Cada hoyo vale 1 punto para quien hace el mejor resultado él solo. Si empatan, el punto se acumula al bote del hoyo siguiente.'}};
const needPairs=m=>!!(MODE_INFO[m]&&MODE_INFO[m].pairs);
const modeOk=F=>{const m=F.mode||'mbd',n=F.players.length;return MODE_INFO[m].ok(n)&&(!needPairs(m)||pairsOk(F))};

/* ---------- TheGolfCards ---------- */
/* pos: para ti · neg: contra un rival · joker: la carta que quieras */
const DECK=[
  {k:'mulligan',n:'Mulligan',t:'pos',d:'Repites un golpe y el primero no cuenta.'},
  {k:'rojas',n:'Salida de rojas',t:'pos',d:'Sales de las barras rojas en este hoyo.'},
  {k:'oneputt',n:'One putt',t:'pos',d:'Si coges green, cuenta como si la hubieras metido en un solo putt.'},
  {k:'dada',n:'Bola dada',t:'pos',d:'Un putt de hasta la longitud del putter se da por metido.'},
  {k:'patada',n:'Patada',t:'pos',d:'Mueves tu bola con el pie una vez, hasta un palo de distancia y sin acercarte a la bandera.'},
  {k:'playa',n:'Playa libre',t:'pos',d:'Sacas la bola de un búnker con la mano y la dejas fuera, sin penalidad.'},
  {k:'escudo',n:'Escudo',t:'pos',d:'Anula una carta que te jueguen. Úsala en el momento en que te la tiren.'},
  {k:'robo',n:'Ladrón',t:'pos',d:'Le robas una carta al azar a un rival. La app elige cuál.'},
  {k:'mulinv',n:'Mulligan inverso',t:'neg',d:'El rival repite un buen golpe y vale el segundo.'},
  {k:'blancas',n:'Salida de blancas',t:'neg',d:'El rival sale de las barras de atrás en este hoyo.'},
  {k:'ironputt',n:'Iron putt',t:'neg',d:'El rival patea con un hierro en este hoyo.'},
  {k:'tresm',n:'Tres metros más',t:'neg',d:'En el green, el rival aleja su bola 3 metros de la bandera, en la misma línea.'},
  {k:'unpalo',n:'Un solo palo',t:'neg',d:'El rival juega el hoyo entero con un solo palo, y lo eliges tú.'},
  {k:'sintee',n:'Sin tee',t:'neg',d:'El rival sale sin tee.'},
  {k:'ojos',n:'Ojos cerrados',t:'neg',d:'El rival da un putt con los ojos cerrados.'},
  {k:'unamano',n:'Una mano',t:'neg',d:'El rival patea con una sola mano en este hoyo.'},
  {k:'alreves',n:'Al revés',t:'neg',d:'El rival da un golpe (que no sea la salida) con el palo al revés: de zurdo si es diestro.'},
  {k:'malsitio',n:'Mal sitio',t:'neg',d:'Colocas la bola del rival donde quieras a un palo de distancia, sin acercarla a la bandera.'},
  {k:'joker',n:'Comodín',t:'joker',d:'Vale por la carta que tú elijas.'}];
const allCards=()=>DECK.concat(cfg().cardsCustom||[]);
const cardDef=k=>allCards().find(x=>x.k===k)||{k,n:k,t:'pos',d:''};
const deckOn=()=>allCards().filter(x=>!(cfg().cardsOff||[]).includes(x.k));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Reparte al azar sin repetir hasta que se acaba la baraja */
function deal(ids,nPer){const pool=deckOn();if(!pool.length||!nPer)return null;let bag=shuffle(pool.slice()),i=0;const out={};ids.forEach(id=>out[id]=[]);
  for(let r=0;r<nPer;r++)ids.forEach(id=>{if(i>=bag.length){bag=shuffle(pool.slice());i=0}out[id].push({u:uid(),k:bag[i++].k})});return out}
/* Cartas usadas en la partida y lo que le queda a cada uno (con los robos) */
function cardUses(pid,P){const X=cardsOf(pid)._x||{},uses=Array.isArray(X.uses)?X.uses:[],owner={},card={};
  Object.entries(P.cards||{}).forEach(([j,a])=>(a||[]).forEach(c=>{owner[c.u]=j;card[c.u]=c}));
  const used=new Set(),n={},list=[];uses.forEach(u=>{used.add(u.u);const ek=u.as||u.k;if(ek==='robo'&&u.got&&owner[u.got]===u.to)owner[u.got]=u.j;n[u.j]=(n[u.j]||0)+1;list.push(Object.assign({ek},u))});
  const hand=j=>Object.keys(owner).filter(u=>owner[u]===j&&!used.has(u)).map(u=>card[u]);return{n,list,hand,on:!!P.cards}}
const rivalsOf=(C,j)=>{const M=C.match;if(M&&M.ids&&!M.one){const mine=M.ids.find(a=>a.includes(j));if(mine)return C.R.filter(r=>!mine.includes(r.p.id))}return C.R.filter(r=>r.p.id!==j)};
const pName=(C,id)=>((C.R.find(r=>r.p.id===id)||{p:{n:'?'}}).p.n);
const cardTag=d=>`<span class="ctype ${d.t}">${d.t==='neg'?'Contra':d.t==='joker'?'Comodín':'Para ti'}</span>`;
/* Panel de cartas del hoyo: la mano de cada uno, usar una carta y lo que se ha jugado aquí */
function cardsHole(C,h,ed){if(!C.cu.on)return '';const CS=S.cs&&S.cs.pid===C.pid?S.cs:null,here=C.cu.list.filter(u=>u.h===h);
  let panel='';if(CS){const own=C.cu.hand(CS.j).find(c=>c.u===CS.u);if(own){const d=cardDef(own.k),ek=CS.as||own.k,ed2=cardDef(ek);
    const needAs=d.t==='joker'&&!CS.as,needTo=!needAs&&(ed2.t==='neg'||ek==='robo');
    panel=`<div class="cpanel"><p><b>${esc(pName(C,CS.j))}</b> · ${esc(d.n)}${CS.as?` → <b>${esc(ed2.n)}</b>`:''}</p><p class="lbl">${esc(ed2.d)}</p>
     ${needAs?`<p class="lbl">¿Qué carta quieres que sea?</p><div class="chips">${deckOn().filter(x=>x.t!=='joker').map(x=>`<button class="chip sm" data-a="csAs" data-v="${esc(x.k)}">${esc(x.n)}</button>`).join('')}</div>`
      :needTo?`<p class="lbl">${ek==='robo'?'¿A quién le robas?':'¿Contra quién?'}</p><div class="chips">${rivalsOf(C,CS.j).map(r=>`<button class="chip" data-a="csUse" data-v="${esc(r.p.id)}"${ek==='robo'&&!C.cu.hand(r.p.id).length?' disabled':''}>${esc(r.p.n)}</button>`).join('')}</div>`
      :`<button class="btn pri" data-a="csUse">Usarla en el hoyo ${h}</button>`}
     <button class="btn ghost sm" data-a="csCancel">Cancelar</button></div>`}}
  return `<section class="card cards"><h2>🃏 Cartas</h2><p class="hint"><span class="lg pos">azul</span> para ti · <span class="lg neg">rojo</span> contra un rival · <span class="lg joker">dorado</span> comodín</p>${C.R.map(r=>{const hd=C.cu.hand(r.p.id),pk=pairNo(C,r.p.id);return `<div class="hand${pk?' pp'+pk:''}"><b>${esc(r.p.n)}</b>${(()=>{const usd=C.cu.list.filter(u=>u.j===r.p.id);return hd.length||usd.length?`<div class="chips">${hd.map(c=>{const d=cardDef(c.k);return `<button class="chip sm card-${d.t}" data-a="${ed?'csPick':'noop'}" data-j="${esc(r.p.id)}" data-u="${esc(c.u)}" aria-pressed="${!!(CS&&CS.u===c.u)}" title="${esc(d.d)}">${esc(d.n)}</button>`}).join('')}${usd.map(u=>`<span class="chip sm cused" title="Usada en el hoyo ${u.h}"><s>${esc(cardDef(u.k).n)}${u.as?' → '+esc(cardDef(u.as).n):''}</s> <small>hoyo ${u.h}</small></span>`).join('')}</div>`:'<span class="mut">Sin cartas</span>'})()}</div>`}).join('')}
   ${panel}${here.length?`<ul class="plain used">${here.map(u=>`<li>${useTxt(C,u)}${ed?` <button class="x" data-a="csUndo" data-id="${esc(u.id)}" aria-label="Deshacer">✕</button>`:''}</li>`).join('')}</ul>`:''}
   ${how('Cómo van las cartas','<p>Al empezar, la app reparte las cartas al azar. Toca una carta para ver qué hace y usarla en este hoyo. Las de «Para ti» son para uno mismo; las de «Contra» se juegan contra un rival. El comodín vale por la que elijas.</p><p>La app no cambia los golpes: apuntad el resultado del hoyo ya con el efecto de la carta.</p>')}</section>`}
function useTxt(C,u){const d=cardDef(u.ek),j=esc(pName(C,u.j));
  if(u.ek==='robo'){const gc=[].concat(...Object.values(C.P.cards||{})).find(c=>c.u===u.got);return `🃏 <b>${j}</b> le roba una carta a <b>${esc(pName(C,u.to))}</b>${gc?` (${esc(cardDef(gc.k).n)})`:' (no tenía)'}`}
  return `🃏 <b>${j}</b> usa <b>${esc(d.n)}</b>${u.as?' (comodín)':''}${u.to?` contra <b>${esc(pName(C,u.to))}</b>`:''}`}

/* ---------- premios: bola más cercana y drive más largo ---------- */
const EXK={cerca:{l:'Bola más cercana',par:3},drive:{l:'Drive más largo',par:5}};
function extrasOf(pid,P,c,H){const X=cardsOf(pid)._x||{},on=P.ex||{},n={},list=[];
  Object.keys(EXK).forEach(k=>{if(!on[k])return;H.forEach(h=>{const j=(X[k]||{})[h];if(j&&c.holes[h-1].par===EXK[k].par){n[j]=(n[j]||0)+1;list.push({k,h,j})}})});return{on,n,list}}
function extrasHole(C,h,ed){const par=C.c.holes[h-1].par,X=cardsOf(C.pid)._x||{};const ks=Object.keys(EXK).filter(k=>C.ex.on[k]&&EXK[k].par===par);if(!ks.length)return '';
  return `<section class="card"><h2>Premio de este hoyo</h2>${ks.map(k=>{const j=(X[k]||{})[h];return `<div class="f"><span class="lbl">${EXK[k].l}</span>${ed?`<div class="chips">${C.R.map(r=>`<button class="chip" data-a="xset" data-k="${k}" data-v="${esc(r.p.id)}" aria-pressed="${j===r.p.id}">${esc(r.p.n)}</button>`).join('')}</div>`:`<p>${j?esc(pName(C,j)):'Sin apuntar'}</p>`}</div>`}).join('')}</section>`}

/* ---------- rondas ---------- */
const RD_WHY=['No pasa de rojas','Tres putts','Al agua','Fuera de límites','Otra'];
function rondasOf(pid,ps){const cs=cardsOf(pid),n={},list=[];ps.forEach(p=>{const rd=(cs[p.id]||{}).rd||{};Object.entries(rd).forEach(([h,a])=>(a||[]).forEach(w=>{n[p.id]=(n[p.id]||0)+1;list.push({j:p.id,h:+h,w})}))});return{n,list}}
function rdBits(C,r,h,ed){const rd=(((cardsOf(C.pid)[r.p.id])||{}).rd||{})[h]||[],open=S.rdOpen===r.p.id+'@'+h;
  return `${rd.length||open?`<div class="rds">${rd.map((w,i)=>`<span class="rdt">🍾 ${esc(w)}${ed?` <button class="x" data-a="rdDel" data-j="${esc(r.p.id)}" data-i="${i}" aria-label="Quitar esta ronda">✕</button>`:''}</span>`).join('')}
   ${open?`<div class="chips">${RD_WHY.map(w=>`<button class="chip sm" data-a="rdAdd" data-j="${esc(r.p.id)}" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>`:''}</div>`:''}`}
const rdLink=(r,ed)=>ed?`<button class="lnk" data-a="rdOpen" data-j="${esc(r.p.id)}">🍾 Ronda</button>`:'';

/* Resultado: cartas, premios y rondas del día */
function resExtras(C){const nm=id=>esc(pName(C,id));let out='';
  if(C.cu.list.length)out+=`<section class="card"><h2>🃏 Cartas jugadas</h2><ul class="plain">${C.cu.list.slice().sort((a,b)=>a.h-b.h).map(u=>`<li><span class="mut">Hoyo ${u.h}</span> · ${useTxt(C,u)}</li>`).join('')}</ul></section>`;
  if(C.ex.list.length){const by={};C.ex.list.forEach(x=>(by[x.j]=by[x.j]||[]).push(`${EXK[x.k].l.toLowerCase()} en el ${x.h}`));
    out+=`<section class="card"><h2>Premios</h2><ul class="plain">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([j,a])=>`<li><b>${nm(j)}</b> · ${a.length} <span class="mut">(${esc(a.join(', '))})</span></li>`).join('')}</ul></section>`}
  if(C.rd.list.length){const by={};C.rd.list.forEach(x=>(by[x.j]=by[x.j]||[]).push(`${x.w.toLowerCase()} en el ${x.h}`));
    out+=`<section class="card"><h2>🍾 Rondas</h2><ul class="plain">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([j,a])=>`<li><b>${nm(j)}</b> paga ${a.length} <span class="mut">(${esc(a.join(', '))})</span></li>`).join('')}</ul></section>`}
  return out}
/* Varias partidas el mismo día: clasificación conjunta medal */
function dayBoard(C){const same=Object.entries(D.part).filter(([id,P])=>P.fecha===C.P.fecha);if(same.length<2)return '';const rows=[];
  same.forEach(([id,P])=>{if(id!==C.pid)subCards(id);const s=sumOf(id);if(!s||!s.res)return;(P.players||[]).forEach(p=>{const r=s.res[p.id];if(r&&r.n)rows.push({n:p.n,br:r.br,tp:r.tp,h:r.n,nh:s.nh})})});
  if(!rows.length)return '';rows.sort((a,b)=>(b.h-a.h)||(a.tp-b.tp));
  return `<section class="card"><h2>Clasificación del día</h2><p class="lbl">Todas las partidas del ${esc(shortD(C.P.fecha))}, medal scratch.</p><div class="board">${rows.map((r,k)=>`<div class="brow"><span class="pos">${k+1}</span><span class="nm">${esc(r.n)}</span><span class="pt">${r.br}</span><span class="pt">${toPar(r.tp)}${r.h<r.nh?` <small class="th">${r.h} h</small>`:''}</span></div>`).join('')}</div></section>`}

/* ---------- convocatoria ---------- */
const nextSat=()=>{const d=new Date();d.setDate(d.getDate()+(6-d.getDay()+7)%7);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function groupSizes(n){if(n<=4)return[n];const g=Math.ceil(n/4),b=Math.floor(n/g),e=n%g;return[...Array(g)].map((x,i)=>b+(i<e?1:0))}
function makeGroups(ids){const L=shuffle(ids.slice()),sz=groupSizes(L.length),G=[];let i=0;sz.forEach(s=>{G.push(L.slice(i,i+s));i+=s});return G}
function convDate(){return S.cvDate||nextSat()}
function convCard(){const js=Object.entries(D.jug).filter(([,j])=>!j.arch).sort((a,b)=>a[1].n.localeCompare(b[1].n,'es'));if(js.length<2)return '';
  const f=convDate(),cv=(D.conv||{})[f]||{va:{}},va=cv.va||{},yes=js.filter(([id])=>va[id]===true),ed=writable(),G=S.cvG;
  return `<section class="card conv"><div class="row" style="justify-content:space-between"><h2>${f===today()?'Hoy':esc(fdate(f).replace(/ \d{4}$/,''))}: ¿quién viene?</h2><span class="lbl"><b>${yes.length}</b> vienen</span></div>
   ${ed?`<label class="f">Día<input class="in" type="date" data-cv="fecha" value="${esc(f)}"></label>`:''}
   <div class="chips">${js.map(([id,j])=>`<button class="chip" data-a="${ed?'cvTog':'noop'}" data-id="${esc(id)}" aria-pressed="${va[id]===true}">${va[id]===true?'✓ ':''}${esc(j.n)}</button>`).join('')}</div>
   ${ed?'':'<p class="hint">Con el PIN del grupo se puede marcar quién viene.</p>'}
   ${G?`<div class="groups">${G.map((g,k)=>`<div class="pair"><b>Partida ${k+1}</b><span>${g.map(id=>esc((D.jug[id]||{}).n||'')).join(', ')}</span></div>`).join('')}</div>
     <div class="row"><button class="btn pri" data-a="cvCreate">Crear ${G.length===1?'la partida':'las '+G.length+' partidas'}</button><button class="btn" data-a="cvMake">Otro sorteo</button><button class="btn ghost" data-a="cvClose">Cerrar</button></div>
     <p class="hint">Los grupos salen por sorteo. Las partidas se crean con el campo, las barras, los hoyos, el juego y las cartas de la última vez; las parejas también salen por sorteo.</p>`
    :ed&&yes.length>=2&&yes.length<=4?`<button class="btn pri" data-a="cvOne" style="justify-self:start">Crear la partida con los ${yes.length}</button>`
    :ed&&yes.length>4?`<button class="btn" data-a="cvMake" style="justify-self:start">Sortear partidas con los ${yes.length}</button>`:''}</section>`}

/* ---------- liga ---------- */
function yearSums(y){return Object.entries(D.part).filter(([,P])=>(P.fecha||'').startsWith(String(y))).map(([id,P])=>({id,P,s:sumOf(id)})).filter(x=>x.s&&x.s.res)}
function seasonData(y){const out={},lens={};const Y=yearSums(y);Y.forEach(({s})=>{if(s.full)lens[s.nh]=(lens[s.nh]||0)+1});const L=+(Object.entries(lens).sort((a,b)=>b[1]-a[1])[0]||[18])[0];
  Y.forEach(({id,P,s})=>{(P.players||[]).forEach(p=>{const r=s.res[p.id];if(!r||!r.n)return;const o=out[p.id]||(out[p.id]={id:p.id,n:(D.jug[p.id]||p).n,pj:0,g:0,e:0,p:0,rounds:[],c:[0,0,0,0,0],holes:0,pp:[[0,0],[0,0],[0,0]],games:[],cu:0,ex:0,rd:0});
    const res=s.out?s.out[p.id]:null;if(res){o.pj++;o[res==='G'?'g':res==='E'?'e':'p']++}
    if(r.n===s.nh&&!r.ab)o.rounds.push({br:r.br*L/s.nh,tp:r.tp*L/s.nh,fecha:P.fecha});
    r.c.forEach((v,i)=>o.c[i]+=v);o.holes+=r.n;r.pp.forEach((v,i)=>{o.pp[i][0]+=v[0];o.pp[i][1]+=v[1]});o.cu+=r.cu||0;o.ex+=r.ex||0;o.rd+=r.rd||0;
    o.games.push({pid:id,fecha:P.fecha,campo:(course(P.courseId)||{}).name,mode:s.mode,res,br:r.br,tp:r.tp,n:r.n,nh:s.nh})})});
  Object.values(out).forEach(o=>{o.L=L;o.pts=o.g+o.e/2});return Object.values(out)}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
/* Cara a cara: con quién gana más y contra quién */
function h2h(jid,y){const con={},contra={};yearSums(y).forEach(({P,s})=>{if(!s.out||!s.out[jid])return;const me=s.out[jid],M=s.match,mine=M&&!M.one?M.ids.find(a=>a.includes(jid)):null;
    (P.players||[]).forEach(p=>{if(p.id===jid||!s.out[p.id])return;const nm=(D.jug[p.id]||p).n;
      if(mine&&mine.includes(p.id)){const x=con[p.id]||(con[p.id]={n:nm,g:0,e:0,p:0});x[me==='G'?'g':me==='E'?'e':'p']++;return}
      const x=contra[p.id]||(contra[p.id]={n:nm,g:0,e:0,p:0});let r;if(M)r=me;else{const a=s.res[jid],b=s.res[p.id];const va=s.mode==='skins'?-(a.pts||0):a.br,vb=s.mode==='skins'?-(b.pts||0):b.br;r=va<vb?'G':va>vb?'P':'E'}x[r==='G'?'g':r==='E'?'e':'p']++})});
  return{con:Object.values(con),contra:Object.values(contra)}}
function h2hCard(o,y){const H=h2h(o.id,y);if(!H.con.length&&!H.contra.length)return '';const tb=(t,L)=>L.length?`<h3>${t}</h3><div class="scroll"><table class="tbl"><thead><tr><th class="l"></th><th>G</th><th>E</th><th>P</th></tr></thead><tbody>${L.sort((a,b)=>(b.g+b.e+b.p)-(a.g+a.e+a.p)).map(x=>`<tr><td class="l nm">${esc(x.n)}</td><td><b>${x.g}</b></td><td>${x.e}</td><td>${x.p}</td></tr>`).join('')}</tbody></table></div>`:'';
  return `<section class="card"><h2>Cara a cara</h2>${tb('De pareja con…',H.con)}${tb('Contra…',H.contra)}<p class="hint">G ganadas · E empatadas · P perdidas.</p></section>`}
function recordsCard(L,y){if(!L.length)return '';const rec=[];const nm=id=>esc((D.jug[id]||{}).n||'');
  const best=L.map(o=>({o,v:o.rounds.length?Math.min(...o.rounds.map(r=>r.br)):null})).filter(x=>x.v!=null).sort((a,b)=>a.v-b.v)[0];if(best)rec.push(['Mejor vuelta',`${esc(best.o.n)} · ${dec(best.v)} golpes${best.o.L!==18?' (9 h)':''}`]);
  const bir=L.map(o=>({o,v:o.c[0]+o.c[1]})).sort((a,b)=>b.v-a.v)[0];if(bir&&bir.v>0)rec.push(['Más birdies',`${esc(bir.o.n)} · ${bir.v}`]);
  const win=L.slice().sort((a,b)=>b.g-a.g)[0];if(win&&win.g>0)rec.push(['Más victorias',`${esc(win.n)} · ${win.g}`]);
  const streak=o=>{let m=0,c=0;o.games.filter(g=>g.res).sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||'')).forEach(g=>{c=g.res==='G'?c+1:0;m=Math.max(m,c)});return m};
  const st=L.map(o=>({o,v:streak(o)})).sort((a,b)=>b.v-a.v)[0];if(st&&st.v>1)rec.push(['Mejor racha',`${esc(st.o.n)} · ${st.v} seguidas`]);
  const cu=L.slice().sort((a,b)=>b.cu-a.cu)[0];if(cu&&cu.cu)rec.push(['🃏 Más cartas jugadas',`${esc(cu.n)} · ${cu.cu}`]);
  const ck={},vic={};yearSums(y).forEach(({s})=>(s.cl||[]).forEach(([j,k,to])=>{ck[k]=(ck[k]||0)+1;if(to&&cardDef(k).t!=='pos')vic[to]=(vic[to]||0)+1}));
  const top=m=>Object.entries(m).sort((a,b)=>b[1]-a[1])[0];const tk=top(ck),tv=top(vic);if(tk)rec.push(['🃏 Carta favorita',`${esc(cardDef(tk[0]).n)} · ${tk[1]} ${tk[1]===1?'vez':'veces'}`]);if(tv)rec.push(['🎯 Víctima favorita',`${nm(tv[0])} · ${tv[1]} carta${tv[1]===1?'':'s'} en contra`]);
  const ex=L.slice().sort((a,b)=>b.ex-a.ex)[0];if(ex&&ex.ex)rec.push(['Más premios',`${esc(ex.n)} · ${ex.ex}`]);
  const rd=L.slice().sort((a,b)=>b.rd-a.rd)[0];if(rd&&rd.rd)rec.push(['🍾 Más rondas',`${esc(rd.n)} · ${rd.rd}`]);
  if(!rec.length)return '';return `<section class="card"><h2>Récords de la temporada</h2><ul class="recs">${rec.map(([k,v])=>`<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul></section>`}
function medalCard(L){const M=L.filter(o=>o.rounds.length).map(o=>({o,a:avg(o.rounds.map(r=>r.br)),n:o.rounds.length})).sort((a,b)=>a.a-b.a);if(!M.length)return '';
  return `<section class="card"><h2>Medal: media de golpes</h2><div class="scroll"><table class="tbl"><thead><tr><th>#</th><th class="l">Jugador</th><th>Media${M[0].o.L!==18?' (9 h)':''}</th><th>Mejor</th><th>Vueltas</th></tr></thead><tbody>${M.map((x,i)=>`<tr><td>${i+1}</td><td class="l nm">${esc(x.o.n)}</td><td><b>${dec(x.a)}</b></td><td>${dec(Math.min(...x.o.rounds.map(r=>r.br)))}</td><td>${x.n}</td></tr>`).join('')}</tbody></table></div><p class="hint">Vueltas completas, sin abandonos. Si mezcláis 9 y 18 hoyos, se pasa todo a la medida más habitual.</p></section>`}

/* ---------- rey de cada hoyo (medal scratch) ---------- */
let ALLC=null;const KING_MIN=3;
function loadAllCards(){if(!store||ALLC==='loading')return;ALLC='loading';
  store.champAll('partidas/%/tarjetas').then(rows=>{rows.forEach(r=>{const pid=r.col.split('/')[1];if(!pid)return;const cs=D.cards[pid]||(D.cards[pid]={});if(subs[pid]&&cs[r.id])return;cs[r.id]=r.data});ALLC='ok';saveCache();softRender()}).catch(()=>{ALLC='err';softRender()})}
function kingCourses(y){const n={};Object.values(D.part).forEach(P=>{if((P.fecha||'').startsWith(String(y))&&course(P.courseId))n[P.courseId]=(n[P.courseId]||0)+1});return Object.entries(n).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function kingData(y,cid){const c=course(cid),M={};
  Object.entries(D.part).forEach(([pid,P])=>{if(!(P.fecha||'').startsWith(String(y))||P.courseId!==cid)return;const cs=D.cards[pid];if(!cs)return;const H=holesOf(P,c);
    (P.players||[]).forEach(p=>{const cd=cs[p.id];if(!cd||!cd.g)return;H.forEach(h=>{const g=cd.g[h];if(g==null)return;const v=g==='X'?c.holes[h-1].par+2:g;
      const m=M[h]||(M[h]={}),x=m[p.id]||(m[p.id]={id:p.id,n:(D.jug[p.id]||p).n,s:0,c:0});x.s+=v;x.c++})})});
  return c.holes.map((H,i)=>{const h=i+1,all=Object.values(M[h]||{}).map(x=>Object.assign(x,{a:x.s/x.c})).sort((a,b)=>a.a-b.a||b.c-a.c),ok=all.filter(x=>x.c>=KING_MIN);
    const best=ok.length?Math.round(ok[0].a*100):null,kings=ok.filter(x=>Math.round(x.a*100)===best);return{h,par:H.par,all,kings}}).filter(x=>x.all.length)}
const f2=v=>v.toFixed(2).replace('.',',');
function kingCard(y){const cs=kingCourses(y);if(!cs.length)return '';const cid=cs.includes(S.kingC)?S.kingC:cs[0],c=course(cid),K=kingData(y,cid);
  const crowns={};K.forEach(k=>k.kings.forEach(x=>{crowns[x.n]=(crowns[x.n]||0)+1}));const cr=Object.entries(crowns).sort((a,b)=>b[1]-a[1]);
  return `<section class="card"><h2>👑 Rey de cada hoyo</h2>
   ${cs.length>1?`<div class="chips">${cs.map(id=>`<button class="chip sm" data-a="kingC" data-v="${esc(id)}" aria-pressed="${id===cid}">${esc(course(id).name)}</button>`).join('')}</div>`:`<p class="lbl">${esc(c.name)}</p>`}
   ${ALLC==='loading'&&!K.length?'<p class="hint">Cargando las tarjetas…</p>':ALLC==='err'?'<p class="warn">No se han podido cargar todas las tarjetas. Prueba más tarde.</p>':''}
   ${cr.length?`<p class="crowns">${cr.map(([n,v])=>`<span><b>${esc(n)}</b> ${v} 👑</span>`).join('')}</p>`:K.length?`<p class="note">Aún nadie ha jugado ${KING_MIN} veces el mismo hoyo. Cuando haya más vueltas, aquí sale quién manda en cada hoyo.</p>`:''}
   <div class="kings">${K.map(k=>`<details class="kh"><summary><span class="hn">${k.h}</span><span class="kp">Par ${k.par}</span><span class="kn">${k.kings.length?k.kings.map(x=>esc(x.n)).join(' y '):'<span class="mut">—</span>'}</span><b>${k.kings.length?f2(k.kings[0].a):''}</b></summary>
     <table class="tbl"><tbody>${k.all.map(x=>`<tr class="${x.c<KING_MIN?'fewer':''}"><td class="l nm">${esc(x.n)}</td><td>${f2(x.a)}</td><td class="mut">${x.c} vuelta${x.c>1?'s':''}</td></tr>`).join('')}</tbody></table></details>`).join('')}</div>
   ${how('Cómo se calcula',`<p>Media de golpes brutos en cada hoyo (medal scratch). Gana la media más baja.</p><p>Para ser rey hay que haber jugado el hoyo al menos ${KING_MIN} veces esta temporada. Si empatan, comparten la corona. Una raya cuenta como doble bogey. Toca un hoyo para ver a todos.</p>`)}</section>`}
