'use strict';
/* Andere Anfänge einer Karriere und die Familie über alle Generationen, ohne Grafik. Erweitert karriere.js und nba.js. Bildschirme: starts_ui.js, Szenen: story_starts.js (Spoiler).
   K.her: 'strasse' (ohne College, drei Spiele auf dem Freiplatz entscheiden) oder 'comeback' (mit 27 nach einer schweren Verletzung, ein Probetraining entscheidet). Fehlt es, war man am College.
   K.probe: das, was vor der NBA kommt, wird nach jedem Korb gespeichert. crew: {art, st: karte|spiel|ergebnis, nr, geg, erg, m, g, side, ft, ftw, foul, offen}, wurf: {art, st: karte|an, stand, n}. fertig: vorbei, epi: Die Szenen danach kamen schon. Phase dazu: probe.
   K.nba: wie nach dem Draft, aber pick 0, dazu coach: Vertrauen am ersten Tag. K.chronik.college bleibt null.
   K.fam: alle Vorgänger, der älteste zuerst [{id, name, num, art, punkte, titel, j, team, her, gipfel}]. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, STORY=node?require('./story.js'):G.STORY, A=X.nba, PZ=X.platz;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, zahl=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), misch=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* ---------- Stellwerte ---------- */
const SA={
 strasse:{alter:19,werte:{nah:64,mid:50,drei:42,ball:70,pass:46,def:44,reb:43,ath:68},image:45,rang:[1,14], // rang: Platz in der Liste der Teams, 1 = das schwächste
  coach:[34,37,41,46],lvl:[.1,.18,.28],plus:.08,                      // Vertrauen am ersten Tag nach 0 bis 3 Siegen; Stärke der drei Gegner, Zuschlag für ihren Kopf
  ankle:2,anks:-.5},                                                   // Ein Ankle Breaker zählt in der Bewertung so oft; so viel leichter gelingt er (Hochzahl, ANKLE.lern in sim.js)
 comeback:{alter:27,werte:{nah:58,mid:68,drei:68,ball:64,pass:66,def:60,reb:54,ath:50},image:58,rang:[1,12],
  coach:[28,46],punkte:[4,18],                                         // Vertrauen bei so vielen Punkten im Probetraining
  energie:1.25,risiko:1.5,knie:.5,                                     // Ein Spiel kostet mehr Energie, Verletzungen sind häufiger, so oft ist es das Knie
  ab:6,kurz:4,                                                         // wie RW.ende.ab (ruhm.js) und BW.kurz.ab (block.js)
  vor:8,milo:[2800,800,700,0,0]}};                                     // So viele Jahre war Milo schon in der NBA, seine Zahlen daraus für die ewige Liste
const FAM=[[0,'Neuer Name'],[150,'Bekannter Name'],[400,'Großer Name'],[800,'Dynastie'],[1500,'Unvergessen']];
const von=K=>SA[K.her]||{}, SUF={strasse:'_s',comeback:'_c'}, suf=K=>SUF[K.her]||'';

/* ---------- Anfang ---------- Macht aus einer frischen Karriere (X.neu oder platz.erbe) eine mit anderem Start */
function beginne(K,her){ const S=SA[her]; if(!S) return K; K.her=her; K.werte={...S.werte}; K.start={...S.werte}; K.merk={}; const rang=zahl(...S.rang); let m; do m=zahl(1,30); while(m===rang); const T=N.NBA[rang-1]; K.nba={team:T[0],farbe:T[1],rang,pick:0,rolle:'Bank',milo:N.NBA[m-1][0],coach:S.coach[0]};
 K.probe=her==='strasse'?{art:'crew',st:'karte',nr:0,geg:misch(PZ.TYPEN.map(t=>t.id)).slice(0,3).map(id=>PZ.team3(K,id)),erg:[],m:0,g:0}:{art:'wurf',st:'karte',stand:0}; K.szenen=[...STORY.STARTS[her].PROLOG]; return K; }
function weiter(K){ const Q=K.probe; if(Q.fertig&&!Q.epi){ Q.epi=1; K.szenen.push(...STORY.STARTS[K.her].EPILOG); } K.phase=K.szenen.length?'szene':Q.fertig?'ende':'probe'; }
const team=K=>A.team(N.NBA[K.nba.rang-1][2]);

/* ---------- Drei Spiele auf dem Freiplatz ---------- Regeln wie im Sommerturnier (platz.js), aber alle drei zählen, auch nach einer Niederlage */
const gegner=K=>PZ.typ(K,K.probe.geg[K.probe.nr].id), farben=K=>({...PZ.FARBEN[K.probe.nr],name:gegner(K).name,kurz:gegner(K).name}), mit=K=>[PZ.typ(K,'sunny'),PZ.typ(K,K.erbe?'alt':'ben')];
function koepfe(K){ const [a,b]=mit(K),g=gegner(K),k=K.probe.geg[K.probe.nr].k,i=g.gross?2:0,B={[i]:g.look}; [0,1,2].filter(j=>j!==i).forEach((j,n)=>{ B[j]=k[n]; }); return {A:{1:a.look,2:b.look},B}; }
function params(K){ const Q=K.probe,z=k=>K.werte[k]/100,g=gegner(K),[a,b]=mit(K); return {ort:'frei',n:3,fluss:!Q.ft,tm:g.tm,lvl:SA.strasse.lvl[Q.nr],plus:{[g.gross?2:0]:SA.strasse.plus},mit:{1:a.tr,2:b.tr},wir:{spiel:Math.max(a.tr.spiel||0,b.tr.spiel||0)},gr:1,knick:1,anks:SA.strasse.anks,
 st:{lay:z('nah'),mid:z('mid'),drei:z('drei'),drib:z('ball'),speed:z('ath'),pas:z('pass'),def:z('def'),reb:z('reb')}}; }
function los(K){ const Q=K.probe; if(Q.st==='karte') Object.assign(Q,{st:'spiel',m:0,g:0,side:'off',ft:0,foul:{off:0,def:0},offen:0}); }
const live=K=>{ const Q=K.probe; if(Q.offen) return false; Q.offen=1; return true; };
function korb(K,wir,pts){ const Q=K.probe,n=PZ.wert(Q,pts,0); Q[wir?'m':'g']+=n; Q.offen=0; return n; }
function weiterSpiel(K,o,side,foul,bonus){ const Q=K.probe; PZ.wechsel(Q,o,side,foul,bonus); if(!PZ.vorbei(Q)) return; const s=Q.m>Q.g,id=Q.geg[Q.nr].id,P=PZ.von(K); Q.erg.push([Q.m,Q.g]); Q.st='ergebnis'; Q.ft=Q.offen=0; if(s&&!P.typen.includes(id)) P.typen.push(id); }
const siege=K=>K.probe.erg.filter(e=>e[0]>e[1]).length;
function naechstes(K){ const Q=K.probe; if(Q.st!=='ergebnis') return; const n=++Q.nr; if(n<3){ Q.st='karte'; Q.m=Q.g=0; } else { Q.nr=2; Q.fertig=1; const s=siege(K); K.nba.coach=SA.strasse.coach[s]; if(s===3) K.nba.rolle='Rotation'; } K.szenen.push(...(STORY.STARTS.strasse.NACH[n]||[])); }

/* ---------- Probetraining ---------- 25 Bälle in einer Minute, wie im Dreierwettbewerb */
function geworfen(K,n){ const Q=K.probe,S=SA.comeback; if(Q.fertig) return; Q.n=n; Q.fertig=1; K.nba.coach=Math.round(lerp(...S.coach,clamp((n-S.punkte[0])/(S.punkte[1]-S.punkte[0]),0,1))); }

/* ---------- In der NBA ---------- */
const alt=K=>K.her==='comeback', alter=K=>von(K).alter||19, vor=K=>von(K).vor||0, ab=K=>von(K).ab||X.ruhm.RW.ende.ab, kurz=K=>von(K).kurz||X.bl.BW.kurz.ab;
/* Nach dem Laden aller Teile, vor der ersten Saison (antritt in nba.js) */
function antritt(K){ const S=SA[K.her]; if(!S) return; K.schub=0; K.image=S.image; K.vertrag.bis=1; K.vertrag.gehalt=X.gd.GW.mindest; if(S.milo) K.leg.z.milo=[...S.milo]; }

/* ---------- Familie ---------- */
const eintrag=K=>({id:K.id,name:K.spieler.name,num:K.spieler.num,art:K.ende.art,punkte:K.ende.punkte,titel:K.ende.titel,j:K.ende.j,team:K.ende.team,her:K.her||'',...(K.ende.gipfel?{gipfel:1}:{})});
const vorher=K=>K.fam||(K.erbe?[{id:K.erbe.id,name:K.erbe.name,num:K.erbe.look.num,art:K.erbe.art,punkte:K.erbe.punkte,her:''}]:[]);
/* Für die nächste Generation */
const reihe=K=>[...vorher(K),eintrag(K)];
/* Stände bis 1.6.0 kennen nur den direkten Vorgänger. finde(id) liefert dessen Spielstand, wenn es ihn noch gibt */
function nachtrag(K,finde){ if(!K||!K.erbe||K.fam) return false; const v=finde(K.erbe.id); if(v&&v.ende){ nachtrag(v,finde); K.fam=reihe(v); return true; } K.fam=vorher(K); return true; }
function familie(K){ const L=vorher(K),ich=K.liga?X.ruhm.vermaechtnis(K).punkte:0,summe=L.reduce((s,q)=>s+q.punkte,0)+ich,i=FAM.reduce((m,q,j)=>summe>=q[0]?j:m,0); return {leute:L,ich,summe,stufe:FAM[i][1],nr:i,ziel:FAM[i+1]||null,von:FAM[i][0],titel:L.reduce((s,q)=>s+(q.titel||0),0)+(K.liga?X.ruhm.pokale(K).titel:0)}; }

X.starts={SA,FAM,von,suf,beginne,weiter,team,gegner,farben,koepfe,params,los,live,korb,weiterSpiel,siege,naechstes,geworfen,alt,alter,vor,ab,kurz,antritt,reihe,nachtrag,familie};
if(node){ module.exports=X; require('./story_starts.js'); }
})(typeof window!=='undefined'?window:globalThis);
