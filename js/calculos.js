// Golf Champagne · Cálculos. Todo scratch: se cuentan los golpes brutos.
'use strict';
const holesOf=(P,c)=>{const n=c.holes.length,all=[...Array(n).keys()].map(i=>i+1);return P&&P.nine==='ida'?all.slice(0,9):P&&P.nine==='vuelta'&&n>9?all.slice(9,18):all};
const shortD=d=>fdate(d).replace(/^\S+ /,'').replace(/ \d{4}$/,'');
const nineTxt=P=>P.nine==='ida'?'9 hoyos (1-9)':P.nine==='vuelta'?'9 hoyos (10-18)':'18 hoyos';
function cardsOf(pid){return D.cards[pid]||{}}
function gOf(pid,jid,h){const c=cardsOf(pid)[jid];const g=c&&c.g?c.g[h]:undefined;return g==null&&c&&c.ab&&h>=c.ab?'X':g}
const abOf=(pid,jid)=>{const c=cardsOf(pid)[jid];return c&&c.ab||null};
/* Raya: cuenta como doble bogey para los totales; en los match es la peor bola posible */
function holeRes(c,h,g){const par=c.holes[h-1].par;if(g==null)return null;if(g==='X')return{x:1,gross:par+2,d:2};return{gross:g,d:g-par}}
const valG=x=>x.x?1e3:x.gross;
function calc(pid){const P=D.part[pid];if(!P)return null;const c=course(P.courseId);if(!c)return null;const H=holesOf(P,c),nh=H.length,ps=orderedPlayers(P);
  const R=ps.map(p=>{const hs=Array(c.holes.length).fill(null);let n=0,br=0,pr=0;const cnt=[0,0,0,0,0];const pp={3:[0,0],4:[0,0],5:[0,0]};
    for(const h of H){const r=holeRes(c,h,gOf(pid,p.id,h));hs[h-1]=r;if(!r)continue;const par=c.holes[h-1].par;n++;br+=r.gross;pr+=par;
      cnt[r.x?4:r.d<=-2?0:r.d===-1?1:r.d===0?2:r.d===1?3:4]++;if(!r.x&&pp[par]){pp[par][0]+=r.gross;pp[par][1]++}}
    return{p,hs,n,br,tp:br-pr,cnt,pp,pts:null}});
  const full=R.length>0&&R.every(r=>r.n===nh);
  const abs=ps.map(p=>({p,ab:abOf(pid,p.id)})).filter(x=>x.ab&&H.includes(x.ab)).sort((a,b)=>a.ab-b.ab),abH=abs.length?abs[0].ab:null,ptH=abH?H.filter(h=>h<abH):H;
  const mode=MODES.includes(P.mode)?P.mode:(ps.length===4?'mbd':'medal');
  let match=null,game=null,ptsOk=false;
  if(HOLEM.includes(mode))match=holeMatch(P,R,H,mode);
  else if(mode==='myp')match=mypCalc(P,R,H);
  else if(mode==='mbmedal')match=mbMedal(P,R,H);
  else if(mode==='skins'){game=skinsCalc(R,ptH);ptsOk=game.any}
  const order=R.map((r,i)=>i).sort((a,b)=>ptsOk&&R[b].pts!==R[a].pts?R[b].pts-R[a].pts:(R[b].n-R[a].n)||(R[a].tp-R[b].tp));
  const C={pid,P,c,H,nh,R,full,ptsOk,mode,match,game,order,abH,abBy:abs.length?abs[0].p:null,ex:extrasOf(pid,P,c,H),rd:rondasOf(pid,ps),cu:cardUses(pid,P)};
  C.out=outcome(C);return C}
/* Los de la misma pareja, seguidos: pareja 1 arriba, pareja 2 abajo */
function orderedPlayers(P){const ps=P.players||[];if(!Array.isArray(P.pairs)||P.pairs.length!==2)return ps;const ids=[...P.pairs[0],...P.pairs[1]];
  return ids.map(id=>ps.find(p=>p.id===id)).filter(Boolean).concat(ps.filter(p=>!ids.includes(p.id)))}
const pairNo=(C,id)=>{const M=C.match;if(!M||M.one||!M.ids)return 0;const k=M.ids.findIndex(a=>a.includes(id));return k<0?0:k+1};
const pairNoP=(P,id)=>Array.isArray(P.pairs)?P.pairs.findIndex(a=>a.includes(id))+1:0;
const pairIx=(P,R)=>{const pr=P.pairs;if(!Array.isArray(pr)||pr.length!==2)return null;const ix=pr.map(ids=>ids.map(id=>R.findIndex(r=>r.p.id===id)).filter(i=>i>=0));return ix.some(a=>a.length!==2)?null:{ix,ids:pr}};
/* Match por hoyos: fourball (mejor bola), mejor bola desempata la peor, suma de golpes y 1 contra 1 */
function holeMatch(P,R,H,mode){let pi;if(mode==='match1'){if(R.length!==2)return null;pi={ix:[[0],[1]],ids:[[R[0].p.id],[R[1].p.id]],one:true}}else{pi=pairIx(P,R);if(!pi)return null}
  let pa=0,pb=0,n=0;const holes={};
  for(const h of H){const v=pi.ix.map(a=>a.map(i=>R[i].hs[h-1]));if(v.flat().some(x=>!x))continue;const A=v[0].map(valG),B=v[1].map(valG);let w=0,tb=false;
    if(mode==='suma'){const sa=A.reduce((x,y)=>x+y,0),sb=B.reduce((x,y)=>x+y,0);w=sa<sb?1:sb<sa?-1:0}
    else{const ba=Math.min(...A),bb=Math.min(...B);w=ba<bb?1:bb<ba?-1:0;if(!w&&mode==='mbd'){const wa=Math.max(...A),wb=Math.max(...B);w=wa<wb?1:wb<wa?-1:0;tb=w!==0}}
    holes[h]={a:w>0?1:0,b:w<0?1:0,tb};pa+=holes[h].a;pb+=holes[h].b;n++}
  const left=H.length-n,d=pa-pb;return{kind:mode,ix:pi.ix,ids:pi.ids,one:!!pi.one,pa,pb,n,holes,left,decided:n>0&&(left===0||Math.abs(d)>left)}}
/* Mejor y peor: en cada hoyo 1 punto para la mejor bola y 1 para la pareja que no tiene la peor */
function mypCalc(P,R,H){const pi=pairIx(P,R);if(!pi)return null;let pa=0,pb=0,n=0;const holes={};
  for(const h of H){const v=pi.ix.map(a=>a.map(i=>R[i].hs[h-1]));if(v.flat().some(x=>!x))continue;const A=v[0].map(valG),B=v[1].map(valG);
    const bA=Math.min(...A),bB=Math.min(...B),wA=Math.max(...A),wB=Math.max(...B);const a=(bA<bB?1:0)+(wA<wB?1:0),b=(bB<bA?1:0)+(wB<wA?1:0);
    holes[h]={a,b,best:bA<bB?'a':bB<bA?'b':'=',worst:wA<wB?'a':wB<wA?'b':'='};pa+=a;pb+=b;n++}
  const left=H.length-n;return{kind:'myp',ix:pi.ix,ids:pi.ids,pa,pb,n,holes,left,decided:n>0&&(left===0||Math.abs(pa-pb)>2*left)}}
/* Mejor bola medal: suma de la mejor bola de cada pareja en cada hoyo; gana la que menos golpes haga */
function mbMedal(P,R,H){const pi=pairIx(P,R);if(!pi)return null;let pa=0,pb=0,n=0;const holes={};
  for(const h of H){const v=pi.ix.map(a=>a.map(i=>R[i].hs[h-1]));if(v.flat().some(x=>!x))continue;const a=Math.min(...v[0].map(x=>x.gross)),b=Math.min(...v[1].map(x=>x.gross));holes[h]={a,b};pa+=a;pb+=b;n++}
  return{kind:'mbmedal',low:true,ix:pi.ix,ids:pi.ids,pa,pb,n,holes,left:H.length-n,decided:n>0&&n===H.length}}
/* Skins: se resuelven en orden; un hoyo sin apuntar del todo corta la cuenta */
function skinsCalc(R,H){let pot=0,any=false,next=null;const tot=R.map(()=>0),holes={};
  for(const h of H){const v=R.map(r=>r.hs[h-1]);if(v.some(x=>!x)){next=h;break}pot++;const vv=v.map(valG),b=Math.min(...vv),w=vv.map((x,i)=>x===b?i:-1).filter(i=>i>=0);
    if(w.length===1&&b<1e3){tot[w[0]]+=pot;holes[h]={w:w[0],v:pot};R.forEach((r,i)=>r.hs[h-1].pts=i===w[0]?pot:0);pot=0}else{holes[h]={carry:pot};R.forEach(r=>r.hs[h-1].pts=0)}any=true}
  R.forEach((r,i)=>{r.pts=tot[i]});return{kind:'skins',any,holes,pot,next}}
/* Resultado de cada jugador para la liga: G (gana), E (empata), P (pierde); null si aún no está decidido */
function outcome(C){const o={},M=C.match;
  if(M){if(!M.decided)return null;const better=M.low?(M.pa<M.pb?0:M.pb<M.pa?1:-1):(M.pa>M.pb?0:M.pb>M.pa?1:-1);M.ids.forEach((ids,k)=>ids.forEach(id=>{o[id]=better<0?'E':better===k?'G':'P'}));return o}
  if(!C.full||C.R.length<2)return null;const v=r=>C.mode==='skins'?-(r.pts||0):r.br,best=Math.min(...C.R.map(v)),top=C.R.filter(r=>v(r)===best);
  C.R.forEach(r=>{o[r.p.id]=v(r)===best?(top.length>1?'E':'G'):'P'});return o}
function summary(C){const res={};C.R.forEach(r=>{const x={n:r.n,br:r.br,tp:r.tp,pts:r.pts,c:r.cnt,pp:[r.pp[3],r.pp[4],r.pp[5]]};const ab=abOf(C.pid,r.p.id);if(ab)x.ab=ab;
    const ex=C.ex.n[r.p.id],rd=C.rd.n[r.p.id],cu=C.cu.n[r.p.id];if(ex)x.ex=ex;if(rd)x.rd=rd;if(cu)x.cu=cu;res[r.p.id]=x});
  const o={res,full:C.full,nh:C.nh,ptsOk:C.ptsOk,mode:C.mode,out:C.out||null,cl:C.cu.list.map(u=>[u.j,u.ek,u.to||null])};
  if(C.match)o.match={ids:C.match.ids,pa:C.match.pa,pb:C.match.pb,n:C.match.n,one:!!C.match.one,kind:C.match.kind,low:!!C.match.low};return o}
let sumT={};function syncSummary(pid){if(!writable())return;const C=calc(pid);if(!C)return;const s=summary(C),P=D.part[pid];
  if(JSON.stringify(s)===JSON.stringify(P.sum||null))return;clearTimeout(sumT[pid]);sumT[pid]=setTimeout(()=>{const P2=D.part[pid];if(!P2)return;const s2=summary(calc(pid));if(JSON.stringify(s2)===JSON.stringify(P2.sum||null))return;P2.sum=s2;put('partidas/'+pid,P2)},1500)}
const scCls=(r)=>!r?'':r.x?'x':r.d<=-2?'eg':r.d===-1?'bi':r.d===0?'':r.d===1?'bo':r.d===2?'db':'tb';
const badge=r=>r?`<i class="sc ${scCls(r)}">${r.x?'X':r.gross}</i>`:'<span class="mut">·</span>';
