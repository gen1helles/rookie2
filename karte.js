'use strict';
/* Teilen-Karte ohne Grafik: Was auf dem Bild steht. Nur Zahlen, Team und Erfolge, nie etwas aus der Geschichte (kein Rivale, keine Szenen, keine Art des Abschieds außer der Hall of Fame).
   daten(K): {name, num, team, wann, schnitt:[Punkte, Assists, Rebounds], was, best:{v, g} oder null, erfolge:[[groß, klein], ...] höchstens 3} */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, A=X.nba, H=X.ruhm;
const KT={erfolge:3, vorn:['titel','mvp']}; // vorn: stehen immer vor allen anderen, der Rest nach Punkten im Vermächtnis
const TEXT={titel:'Meister',as:'All-Star',drei:'Dreierwettbewerb'}, komma=v=>v.toFixed(1).replace('.',','), je=s=>s&&s.sp?['pkt','a','r'].map(k=>komma(s.box[k]/s.sp)):null;
/* Gewonnenes, das Größte zuerst */
function erfolge(K){ if(!K.liga) return []; const Z=H.pokale(K),P=H.RW.punkte,L=[],E=K.ende; for(const k of ['titel',...H.EHREN.map(q=>q[0])]) if(Z[k]) L.push({k,n:Z[k],w:(P[k]||1)*Z[k]+(KT.vorn.includes(k)?1000-KT.vorn.indexOf(k):0),t:TEXT[k]||H.name(k)});
 for(const [k,n] of H.MEIL){ const s=H.stufe(K,k); if(s) L.push({k,n:0,w:P.meilen*s,t:n,v:H.RW.meilen[k][s-1].toLocaleString('de-DE')}); }
 if(E&&(E.art==='hof'||E.art==='unsterblich')) L.push({k:'hof',n:1,w:5000,t:'Hall of Fame'}); return L.sort((a,b)=>b.w-a.w).slice(0,KT.erfolge).map(q=>[q.v||(q.n>1?q.n+'×':''),q.t]); }
/* Vor dem ersten Erfolg: beste Platzierung in den Ranglisten, davor der Draft */
function platzierung(K){ const L=K.liga,b=L&&L.nr?X.lg.beste(K):null; if(b) return ['Platz '+b.platz,b.name]; const p=K.draft?K.draft.mein:X.prognose(K); return p?['Pick '+p,K.draft?'im Draft':'Draft-Prognose']:null; }
function daten(K){ const L=K.liga,E=K.ende,C=K.chronik,sp=K.spiele||[],col=C&&C.college||{sp:sp.length,box:sp.reduce((s,q)=>{ for(const k in s) s[k]+=q.box[k]; return s; },{pkt:0,a:0,r:0})}, vor=C&&C.saisons[C.saisons.length-1], D={name:K.spieler.name,num:K.spieler.num};
 D.team=E?E.team:L?L.team:K.nba?N.NBA[K.nba.rang-1][2]:null; D.teamName=D.team?A.team(D.team).name:N.TEAM.name; D.wann=E?E.j+(E.j>1?' Saisons':' Saison'):L?L.jahr+'. Saison':K.nba?'NBA':'College';
 [D.schnitt,D.was]=E?[je(C.summe.liga),'Karriereschnitt']:L&&L.sum.sp?[je(L.sum),'Saisonschnitt']:L&&vor&&vor.sum.sp?[je(vor.sum),'Letzte Saison']:[je(col),'College']; D.schnitt=D.schnitt||['–','–','–'];
 const r=C&&C.rekorde.pkt,b=sp.reduce((m,q)=>!m||q.box.pkt>m.box.pkt?q:m,null); D.best=r?{v:r.v,g:r.g?A.team(r.g).name:''}:b?{v:b.box.pkt,g:(N.COLLEGES[b.g]||{name:''}).name}:null;
 if(D.best&&!D.best.v) D.best=null; D.erfolge=erfolge(K); if(!D.erfolge.length){ const p=platzierung(K); if(p) D.erfolge=[p]; } return D; }
X.karte={KT,daten,erfolge};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
