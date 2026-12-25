'use strict';
/* Die Spieler der Liga ohne Grafik: Statistik aller Teams, Ranglisten, Vergleich. Erweitert nba.js.
   Gespeichert wird je Spieler nur [Spiele, Punkte, Assists, Rebounds, Steals] der Saison in L.sc. Kennung: BOS = Star, BOS2 = zweiter Star (sterne.js), BOSa bis BOSd = Rollenspieler. Sie entstehen aus K.lgS und dem Jahr: Nach 4 bis 10 Saisons (DAUER) hört einer auf und ein neuer übernimmt den Platz, gerechnet ab K.lgJ. Innerhalb einer Saison ändert sich nichts. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, A=X.nba;
const lerp=(a,b,t)=>a+(b-a)*t, norm=()=>{ let u=0; for(let i=0;i<6;i++) u+=Math.random(); return (u-3)/.707; };
const STATS=[['pkt','Punkte'],['a','Assists'],['r','Rebounds'],['s','Steals']], MINDEST=.6; // So viele Spiele muss man gemacht haben, um in der Rangliste zu stehen
/* Schnitt je Position: [Assists, Rebounds, Steals] für einen schwachen und einen sehr guten Spieler. Streuung je Spiel */
const POS={g:[[2.6,2.2,.6],[8.6,5.2,1.9]],f:[[1.3,3.6,.5],[5.6,8.4,1.5]],c:[[.8,6,.3],[4.2,12.2,1.1]]}, ROLLEN=['g','f','c','g'], STREU=[2,2.6,.9];
const zufall=s=>()=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const DAUER=[4,10];
let cache=null; // die 120 weiteren Spieler dieser Karriere in diesem Jahr
function weitere(K){ if(K.lgS==null) K.lgS=Math.floor(Math.random()*1e9); if(K.lgJ==null) K.lgJ=K.liga.jahr; const ck=[K.lgS,K.lgJ,K.liga.jahr].join(); if(cache&&cache.s===ck) return cache.L; const z=zufall(K.lgS), L={}, weg=new Set(); for(const t of A.IDS) for(let i=0;i<4;i++){ let n; do n=N.VOR[Math.floor(z()*N.VOR.length)]+' '+N.NACH[Math.floor(z()*N.NACH.length)]; while(weg.has(n)); weg.add(n); const g=z(); L[t+'abcd'[i]]={name:n,team:t,pos:ROLLEN[i],g,pkt:lerp([14,11,8,6][i],[19,16,13,11][i],g),k:.12+g*.42+(z()-.5)*.2}; }
 const bis={},y=zufall(K.lgS^0x51ab3), frist=von=>von+DAUER[0]+Math.floor(y()*(DAUER[1]-DAUER[0]+1)); for(const id in L) bis[id]=K.lgJ+1+Math.floor(y()*DAUER[1]);
 for(let j=K.lgJ+1;j<=K.liga.jahr;j++) for(const id in L) if(bis[id]<=j){ const da=new Set(Object.values(L).map(p=>p.name)),i='abcd'.indexOf(id[3]),g=y(); let n; do n=N.VOR[Math.floor(y()*N.VOR.length)]+' '+N.NACH[Math.floor(y()*N.NACH.length)]; while(da.has(n)); L[id]={...L[id],name:n,g,pkt:lerp([14,11,8,6][i],[19,16,13,11][i],g),k:.12+g*.42+(y()-.5)*.2}; bis[id]=frist(j); }
 cache={s:ck,L}; return L; }
/* Mal eine gute, mal eine schwache Saison: Punkte und k ändern sich von Jahr zu Jahr, aber immer gleich für dieselbe Karriere */
const JAHRFORM=[2.4,.07];
function person(K,id){ X.st.aktiv(K); const p=grund(K,id); if(id==='milo') return p; let h=(K.lgS||1)+K.liga.jahr*7919; for(const c of kenn(id)) h=Math.imul(h^c.charCodeAt(0),16777619); const f=zufall(h)()*2-1; return {...p,pkt:p.pkt+f*JAHRFORM[0]*(id.length>3&&id[3]!=='2'?.8:1),k:Math.max(0,p.k+f*JAHRFORM[1])}; }
/* Ein Star behält seine Form, wenn er das Team wechselt */
const kenn=id=>{ const s=id[3]?id[3]==='2'?X.st.zweiter(id.slice(0,3)):null:X.st.von(id); return s?s.key==='leb'?'LAL2':s.key:id; };
/* Wer ist das und was macht er im Schnitt? k = 0 schwach bis 1 überragend */
function grund(K,id){ const t=id.slice(0,3),w=id[3]; if(id==='milo'){ const L=K.liga; return {name:N.RIVALE.name,team:L.milo.team,pos:'g',pkt:L.milo.form,k:Math.min(1,.2+L.milo.form/40),milo:1}; } if(w==='2'){ const q=X.st.zweiter(t); return q?{name:q.name,team:t,pos:q.pos,pkt:A.klasse(q.s)-2,k:q.s*.1}:{...weitere(K)[t+'a']}; } if(w) return weitere(K)[id]; const s=A.team(t).star; return {name:s.name,team:t,pos:s.pos,pkt:A.klasse(s.s),k:.3+s.s*.065}; }
const teamIds=t=>[t,...(X.st.zweiter(t)?[t+'2']:[]),...['a','b','c','d'].map(b=>t+b)];
const soll=p=>[0,1,2].map(i=>lerp(POS[p.pos][0][i],POS[p.pos][1][i],Math.min(1.05,p.k))); // Assists, Rebounds, Steals im Schnitt
const nebenbei=(p,n)=>soll(p).map((v,i)=>Math.max(0,Math.round(n*v+norm()*STREU[i]*Math.sqrt(n))));
/* Ein Spieltag für ein Team. pkt = echte Punkte des Stars, wenn er gegen dich gespielt hat */
function spieltag(K,t,pkt,ohne){ X.st.aktiv(K); const L=K.liga; for(const id of teamIds(t)){ if(ohne&&id===t) continue; // ohne: der Star fehlt heute
  const p=person(K,id),z=L.sc[id]||(L.sc[id]=[0,0,0,0,0]),vorher=z[1]; z[0]++; z[1]+=id===t&&pkt!=null?pkt:Math.max(0,Math.round(p.pkt+norm()*(id.length>3&&id[3]!=='2'?4.5:6))); const pk=z[1]-vorher,x=nebenbei(p,1); x.forEach((v,i)=>{ z[2+i]+=v; }); X.leg.spiel(K,id,[pk,...x]); } }
function milo(K,pkt){ const m=K.liga.milo; m.g++; m.pkt+=pkt; const v=nebenbei(person(K,'milo'),1); m.x=(m.x||[0,0,0]).map((q,i)=>q+v[i]); X.leg.spiel(K,'milo',[pkt,...v]); }
/* Laufende Saison aus einer älteren Version: Was fehlt, passend zu den gemachten Spielen ergänzen */
function lade(K){ const L=K.liga; if(L.lg) return; L.lg=1; for(const t of A.IDS){ const n=L.st[t][0]+L.st[t][1]; if(!n) continue; for(const id of teamIds(t)){ const p=person(K,id),z=L.sc[id]||[n,Math.round(n*p.pkt+norm()*4*Math.sqrt(n))]; L.sc[id]=[z[0],z[1],...nebenbei(p,z[0])]; } } const m=L.milo; if(m.g) m.x=nebenbei(person(K,'milo'),m.g); }
/* Alle Spieler mit Schnitt je Spiel, sortiert nach stat. ich = du, milo = Rivale */
function rangliste(K,stat='pkt'){ const L=K.liga,ab=Math.max(1,L.nr*MINDEST),i=STATS.findIndex(s=>s[0]===stat),Q=[]; for(const id in L.sc){ const z=L.sc[id]; if(z[0]>=ab){ const p=person(K,id); Q.push({id,name:p.name,team:p.team,s:(z[1+i]||0)/z[0]}); } }
 const m=L.milo; if(m.g>=ab) Q.push({id:'milo',name:N.RIVALE.name,team:m.team,s:(i?(m.x||[0,0,0])[i-1]:m.pkt)/m.g,milo:1}); if(L.sum.sp&&L.sum.sp>=ab) Q.push({id:'ich',name:K.spieler.name,team:L.team,s:(L.sum.box[stat]||0)/L.sum.sp,ich:1}); return Q.sort((a,b)=>b.s-a.s||(b.ich||0)-(a.ich||0)); }
const rang=(K,stat)=>rangliste(K,stat).findIndex(q=>q.ich)+1;
/* Deine beste Platzierung: {k, name, platz} oder null */
function beste(K){ let B=null; for(const [k,name] of STATS){ const p=rang(K,k); if(p&&(!B||p<B.platz)) B={k,name,platz:p}; } return B; }
/* Stand vor dem Spiel, damit die Knöpfe zeigen können, was sich verändert hat */
const merken=K=>{ const L=K.liga; L.vorher={platz:A.platz(L),pkt:L.sum.sp?L.sum.box.pkt/L.sum.sp:0,sp:L.sum.sp,rang:Object.fromEntries(STATS.map(([k])=>[k,rang(K,k)]))}; };
/* Schnitt eines Spielers in allen vier Statistiken */
const werte=(K,id)=>{ const L=K.liga; if(id==='ich') return STATS.map(([k])=>L.sum.sp?(L.sum.box[k]||0)/L.sum.sp:0); if(id==='milo') return [L.milo.pkt,...(L.milo.x||[0,0,0])].map(v=>L.milo.g?v/L.milo.g:0); const z=L.sc[id]; return [1,2,3,4].map(i=>z?(z[i]||0)/z[0]:0); };
X.lg={STATS,person,soll,spieltag,milo,lade,rangliste,rang,beste,merken,werte};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
