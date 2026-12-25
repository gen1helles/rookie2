'use strict';
/* Die Stars der Liga über die ganze Karriere (NBA), ohne Grafik. Erweitert nba.js. Sie altern nicht und hören nicht auf, wechseln aber manchmal das Team. Höchstens drei neue kommen dazu. Namen und Szenen der neuen: story_sterne.js (Spoiler), Bildschirm: liga_ui.js.
   K.sterne = {e: {Team: Kennung} der Star, nur wo es nicht der ursprüngliche ist; z: {Team: Kennung} ein zweiter Star; neu: [{k, j, t, d}] neue Stars mit Ankunftsjahr, Team und Duellen [Siege, Niederlagen]; plan: Jahre, in denen noch einer kommt; tr: {Team: [Richtung, Sommer]} Aufbau und Abstieg; news: {j, w: [[Name, Team, von], ...], weg}}.
   Kennung: das ursprüngliche Team (N.NBA), „leb“ (N.DUO) oder n1 bis n5. A.team(id).star fragt hier nach und gilt für die Karriere, die zuletzt mit aktiv(K) gesetzt wurde. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, T=node?require('./story_sterne.js'):G.STORYSTERNE, A=X.nba;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)], norm=()=>{ let u=0; for(let i=0;i<6;i++) u+=Math.random(); return (u-3)/.707; };
/* ---------- Stellwerte ---------- */
const SW={
 wechsel:[.15,.55,.9], nah:2, eigen:.25, gross:9,             // Wechsel je Sommer: Grenzen für 0, 1, 2, sonst 3; so ähnlich gut sind getauschte Stars; so oft darf der eigene Star dabei sein; ab dieser Klasse eine Meldung
 kraft:.8, zweit:1.5, leb:.22,                                // Stärkepunkte je Klasse Unterschied; für einen zweiten Star; Chance je Sommer, dass LeBaron weiterzieht
 neu:[[3,4],[7,8],[11,12]], klasse:[7,8,9,10], jung:3, platz:10, alt:8, // Jahre, in denen ein neuer Star kommt; seine Klasse je Jahr; so lange bleibt er sicher beim ersten Team; sein Team ist eins der schwächsten, dessen Star höchstens Klasse alt hat
 trend:{n:2,z:2.2,jahre:[2,4]}, traege:.8, streu:3.6,grenze:[38,62]}; // Teams im Aufbau und im Abstieg: so viele neue je Sommer, Punkte je Sommer, Dauer. traege und streu bestimmen, wie weit die Teams auseinanderliegen: Das bleibt immer gleich, damit die Liga nicht schwerer oder leichter wird

/* ---------- Wer spielt wo? ---------- */
let S=null, J=0, M={}, Z2={};
const frisch=()=>{ M={}; Z2={}; };
function aktiv(K){ const s=K&&K.sterne||null,j=K&&K.liga?K.liga.jahr:0; if(s!==S||j!==J){ S=s; J=j; frisch(); } return K; }
const eigen=(q,s)=>({name:q.name,pos:q.pos,s,num:q.num,look:{...q.look,num:q.num}});
function stern(k){ if(k==='leb') return {key:'leb',stil:'wucht',...eigen({name:N.DUO.LAL[0],pos:'f',num:'23',look:{skin:0x7d4c31,hair:'band',hairCol:0x241a1a,shoe:0xffd23f}},N.DUO.LAL[1])};
 if(T.NEU[k]){ const q=S&&S.neu.find(n=>n.k===k); return {key:k,neu:1,stil:T.NEU[k].stil,...eigen(T.NEU[k],SW.klasse[clamp(J-(q?q.j:J),0,SW.klasse.length-1)])}; }
 const t=N.NBA.find(t=>t[2]===k)[8]; return {key:k,stil:N.STERN[k],...eigen({name:t[0],pos:t[1],num:t[3],look:{skin:t[4],hair:t[5],hairCol:t[6]||0x241a1a,shoe:0xffffff}},t[2])}; }
const von=id=>M[id]||(M[id]=stern(S&&S.e[id]||id)), zweiter=id=>{ if(id in Z2) return Z2[id]; const k=S?S.z[id]:id==='LAL'?'leb':null; return Z2[id]=k?stern(k):null; };
const anfang=ab=>({e:{},z:{LAL:'leb'},neu:[],plan:SW.neu.map(([a,b])=>a+Math.floor(Math.random()*(b-a+1))).filter(j=>j>ab),tr:{},news:null});
const neu=(K,k)=>K.sterne?K.sterne.neu.find(n=>n.k===k):null, neuBei=(K,t)=>K.sterne?K.sterne.neu.find(n=>n.t===t):null;

/* ---------- Teams steigen auf und fallen ab ---------- Neue Stärken für den Sommer */
function staerken(K){ const L=K.liga,a=L.r,s=K.sterne,tr=s.tr,W=SW.trend,mi=o=>A.IDS.reduce((x,i)=>x+o[i],0)/30, sd=(o,m)=>Math.sqrt(A.IDS.reduce((x,i)=>x+(o[i]-m)**2,0)/30);
 for(const i in tr) if(--tr[i][1]<=0||i===L.team) delete tr[i]; const O=[...A.IDS].sort((x,y)=>a[x]-a[y]).filter(i=>i!==L.team&&!tr[i]); for(let n=0;n<W.n;n++){ const u=O[Math.floor(Math.random()*12)],o=O[O.length-1-Math.floor(Math.random()*12)]; for(const [i,v] of [[u,1],[o,-1]]) if(i&&!tr[i]) tr[i]=[v,W.jahre[0]+Math.floor(Math.random()*(W.jahre[1]-W.jahre[0]+1))]; }
 const m=mi(a),zm=50+(m-50)*SW.traege,zs=Math.sqrt((sd(a,m)*SW.traege)**2+SW.streu**2), r={}; for(const i of A.IDS) r[i]=(a[i]-m)*SW.traege+norm()*SW.streu*.8+(tr[i]?tr[i][0]*W.z:0); const m2=mi(r),f=zs/sd(r,m2); for(const i of A.IDS) r[i]=clamp(zm+(r[i]-m2)*f,...SW.grenze); return r; }

/* ---------- Sommer: Wechsel, neue Stars, Meldungen ---------- Aufruf, solange K.liga noch die alte Saison ist */
function sommer(K,r){ const s=K.sterne,L=K.liga,jahr=L.jahr+1,ich=L.team,W=[],weg=new Set(), k=t=>s.e[t]||t, plus=(t,d)=>{ r[t]=clamp(r[t]+d,...SW.grenze); }, melde=(q,t,v)=>{ W.push({n:q.name,s:q.s,t,v,key:q.key}); };
 aktiv(K); const st=Object.fromEntries(A.IDS.map(t=>[t,von(t)])), fest=t=>{ const n=neuBei(K,t); return !!n&&jahr-n.j<SW.jung; };
 // Ein neuer Star kommt zu einem schwachen Team, dessen alter Star geht als zweiter zu einem starken
 if(s.plan.some(j=>j<=jahr)&&s.neu.length<SW.neu.length){ const Q=Object.keys(T.NEU).filter(n=>!neu(K,n)&&jahr>=(T.NEU[n].ab||0)), O=[...A.IDS].sort((a,b)=>r[a]-r[b]), t=pick(O.slice(0,SW.platz).filter(t=>t!==ich&&t!==L.milo.team&&!neuBei(K,t)&&st[t].s<=SW.alt)), b=pick(O.slice(-12).filter(x=>x!==ich&&x!==t&&!s.z[x]));
  if(Q.length&&t&&b){ const n=pick(Q); s.plan=s.plan.filter(j=>j>jahr); s.z[b]=k(t); melde(st[t],b,t); plus(b,SW.zweit); s.e[t]=n; s.neu.push({k:n,j:jahr,t,d:[0,0]}); weg.add(t); weg.add(b); } }
 // Stars tauschen die Teams
 const u=Math.random(), n=SW.wechsel.filter(g=>u>=g).length; for(let i=0;i<n;i++){ const O=A.IDS.filter(t=>!weg.has(t)&&!fest(t)&&(t!==ich||Math.random()<SW.eigen)), a=pick(O), b=pick(O.filter(t=>t!==a&&Math.abs(st[t].s-st[a].s)<=(t===ich||a===ich?1:SW.nah))); if(!a||!b) continue;
  [s.e[a],s.e[b]]=[k(b),k(a)]; for(const t of [a,b]) if(s.e[t]===t) delete s.e[t]; plus(a,(st[b].s-st[a].s)*SW.kraft); plus(b,(st[a].s-st[b].s)*SW.kraft); weg.add(a); weg.add(b); melde(st[a],b,a); melde(st[b],a,b); for(const q of s.neu) q.t=q.t===a?b:q.t===b?a:q.t; }
 // LeBaron zieht weiter
 if(Math.random()<SW.leb){ const a=Object.keys(s.z).find(t=>s.z[t]==='leb'), b=pick(A.IDS.filter(t=>!s.z[t]&&!weg.has(t))); if(a&&b){ s.z[b]='leb'; delete s.z[a]; plus(a,-SW.zweit); plus(b,SW.zweit); melde(stern('leb'),b,a); } }
 if(K.ex&&K.ex.mit&&K.ex.mit.art==='star'&&weg.has(K.ex.t)) K.ex.mit=X.we.mitspieler(K,K.ex.t,1); // der frühere Mitspieler ist weg, jemand anderes wartet
 frisch(); const wert=q=>(q.t===ich?20:q.v===ich?19:0)+(q.key==='leb'?10.5:q.s); s.news={j:jahr,w:W.filter(q=>q.s>=SW.gross||q.key==='leb'||q.t===ich||q.v===ich).sort((a,b)=>wert(b)-wert(a)).slice(0,2).map(q=>[q.n,q.t,q.v,q.key])}; }
/* Tausch mitten in der Saison: Der Star von b kommt zu a und umgekehrt, mit seiner Statistik. Die Kennung eines Stars ist in L.sc, L.mvp und L.as sein Team. */
function tausch(K,a,b){ aktiv(K); const s=K.sterne,L=K.liga,A1=von(a),B1=von(b),k=t=>s.e[t]||t,um=id=>id===a?b:id===b?a:id,plus=(t,d)=>{ L.r[t]=clamp(L.r[t]+d,...SW.grenze); }; [s.e[a],s.e[b]]=[k(b),k(a)]; for(const t of [a,b]) if(s.e[t]===t) delete s.e[t]; plus(a,(B1.s-A1.s)*SW.kraft); plus(b,(A1.s-B1.s)*SW.kraft); for(const q of s.neu) q.t=um(q.t);
 const x=L.sc[a],y=L.sc[b]; if(x||y){ L.sc[a]=y||[0,0,0,0,0]; L.sc[b]=x||[0,0,0,0,0]; } if(L.mvp) for(const q of L.mvp) q[0]=um(q[0]); if(L.mvpVor) L.mvpVor=L.mvpVor.map(um); if(L.as) for(const c of ['O','W']) L.as[c]=L.as[c].map(um); frisch(); if(K.ex&&K.ex.mit&&K.ex.mit.art==='star'&&(K.ex.t===a||K.ex.t===b)) K.ex.mit=X.we.mitspieler(K,K.ex.t,1); }
/* Wer im selben Sommer zum Team eines ganz neuen Stars wechselt, soll trotzdem gegen ihn spielen: Der Star geht zu einem anderen schwachen Team. Aufruf am Anfang der Saison */
function raus(K,t){ aktiv(K); const s=K.sterne,L=K.liga,n=neuBei(K,t); if(!n||n.j!==L.jahr) return; const b=pick([...A.IDS].sort((x,y)=>L.r[x]-L.r[y]).filter(x=>x!==t&&x!==L.milo.team&&!neuBei(K,x)&&von(x).s<=SW.alt).slice(0,SW.platz)); if(!b) return; s.e[t]=s.e[b]||b; s.e[b]=n.k; if(s.e[t]===t) delete s.e[t]; n.t=b; frisch(); }
/* Vor der Saison: noch nicht gesehene Meldungen */
const offen=K=>{ const n=K.sterne&&K.sterne.news; return !!n&&n.j===K.liga.jahr&&!n.weg; }, gelesen=K=>{ K.sterne.news.weg=1; A.weiter(K); }, spruch=K=>T.LETZTE[(K.liga.jahr-1)%T.LETZTE.length];

/* ---------- Duelle mit den neuen Stars ---------- nach jedem eigenen Spiel */
function duell(K,p,sieg,pkt,er){ const n=neuBei(K,p.g); if(!n||p.kalt||p.milo||p.star.key!==n.k) return; n.d[sieg?0:1]++; A.moment(K,'duell',(sieg?'Sieg':'Niederlage')+' im Duell mit '+p.star.name+', '+pkt+' zu '+er+' Punkte',sieg?1:0,p.g); }
const duellText=(K,g)=>{ const n=neuBei(K,g); return n?'Duell: '+T.NEU[n.k].name+(n.d[0]+n.d[1]?' ('+n.d.join('–')+')':''):''; };

/* ---------- MVP je Saison für die Chronik ---------- [Name, Team, ich] */
const mvp=K=>{ const q=K.liga.mvp&&K.liga.mvp[0]; if(!q) return null; if(q[0]==='ich') return [K.spieler.name,K.liga.team,1]; const p=X.lg.person(K,q[0]); return [p.name,p.team,0]; };
/* Saisons bis 1.0.6: Dort stehen nur die fünf besten Scorer und die vier besten Teams. Wer davon am besten passt, bekommt den Titel. */
function mvpAlt(K,e){ if(e.ehren&&e.ehren.mvp) return [K.spieler.name,e.team,1]; const S=(q,t)=>q*1.4+((e.liga.beste.find(b=>b[0]===t)||[0,9])[1])*2, Q=e.liga.scorer.filter(q=>!q[3]).sort((a,b)=>S(b[2],b[1])-S(a[2],a[1]))[0]; return Q?[Q[0],Q[1],0]:null; }

/* ---------- Speicher ---------- */
function lade(K){ const L=K.liga; if(!K.sterne){ K.sterne=anfang(L.jahr); if(L.jahr>4&&K.sterne.plan[0]>L.jahr+1) K.sterne.plan.unshift(L.jahr+1); K.sterne.plan=K.sterne.plan.slice(0,SW.neu.length); } aktiv(K); for(const e of K.chronik.saisons) if(!('mvp' in e.liga)) e.liga.mvp=mvpAlt(K,e); }
function antritt(K){ K.sterne={...anfang(0),news:{j:1,w:[]}}; aktiv(K); }

X.st={tausch,SW,aktiv,von,zweiter,stern,neu,neuBei,staerken,sommer,raus,offen,gelesen,spruch,duell,duellText,mvp,lade,antritt};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
