'use strict';
/* Geld (NBA), ohne Grafik: Verträge, Verhandlung, Gehalt, Betreuerstab, Zuhause, Autos, Schuhe, geförderte Rookies. Alle Beträge in Tausend Dollar.
   K.geld: Konto. K.vertrag: laufender Vertrag, folge = schon unterschriebene Verlängerung. K.stab: bezahlte Betreuer der laufenden Saison. K.besitz: was Lukas gehört. K.talente: geförderte Rookies.
   K.sommer gibt es nur zwischen zwei Saisons (Vertrag), K.kasse nur, solange das Geld verteilt wird: Alles darin ist ein Entwurf und zählt erst mit kasseFertig(). Bildschirme: geld_ui.js, Zeichnungen: zuhause.js. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, A=X.nba, LW=A.LW;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, pick=a=>a[Math.floor(Math.random()*a.length)], ORD=['Bank','Starter','Star'], MIO=1000;
/* ---------- Stellwerte ---------- */
const GW={
 rookie:[2000,8000], gehalt:{Bank:5000,Starter:15000,Star:30000,Superstar:45000}, superstar:[72,84], // Rookie-Gehalt letzter / erster Pick; zwischen diesen Gesamtwerten wird aus dem Star ein Superstar
 form:.1, image:.002, max:55000, mindest:2000,                       // Einfluss der letzten Saison und des Image auf das Gehalt
 art:{treue:1,geld:1.25,titel:.8,mitte:1.1,verl:.9},                // Gehalt je Art des Angebots
 jahre:{treue:[2,3],geld:[3,4],titel:[1,2],mitte:[2,3],verl:[2,3]}, alt:[32,2], // ab 32 höchstens 2 Jahre
 huerde:5, coachMin:25, neu:[50,45],                                 // kleinere Rolle beim Titelkandidaten: so viel mehr Gesamtwert bis zum Aufstieg; darunter will dich der eigene Coach nicht behalten; Coach und Team beim neuen Verein
 fragen:2, risiko:{gehalt:.3,laenger:.15,kuerzer:.12,rolle:.42,mit:.18}, stufe:[.22,.45], // Nachforderungen je Sommer; Grundrisiko; ab hier mittel / hoch
 mehr:1.15, runter:.9, weg:.4, bluff:{basis:.5,echt:-.25,leer:.1,mehr:1.2,runter:.85,weg:.5}, mit:[.8,3], // Folgen; Mitspieler: Gehalt und Teamstärke
 absage:{ab:33,p:1.05,jahr:.13,Bank:0,Starter:.15,Star:.35,form:.1},   // Ab diesem Alter bleibt jedes Angebot nur mit dieser Wahrscheinlichkeit, je Jahr weniger
 physio:[0,3,6], analyst:[1,1,.75], schwach:{drei:.45,fake:.4,cross:.17}, essen:5, meer:5, jet:5, yacht:-5, talent:[2,3], talentTeam:4, verkauf:.5, unterhalt:.1,
 raten:4};                                                           // Gehalt, Unterhalt und Betreuer in so vielen Teilen, einer je Block
/* Betreuer: Name, was Stufe 1 und 2 bringen */
const STAB={physio:['Physio','Erholung bringt +3 Energie','Erholung bringt +6 Energie'],trainer:['Trainer','Zwei Schwerpunkte statt einem','Dazu Schwerpunkte in der Saison wechseln'],berater:['Berater','Ein Vertragsangebot mehr','Dazu ein Wunsch mehr beim Verhandeln'],analyst:['Analyst','Verrät vor Topspielen eine Schwäche deines Gegners','Dazu stellen sie sich in den Playoffs weniger auf dich ein']}, STUFE=[0,2000,8000];
/* Große Anschaffungen: [Kennung, Name, Preis, Image, Coach, Satz]. Jederzeit zwischen zwei Spielen, so viele das Geld hergibt. */
const WOHNEN=[['wg','WG-Zimmer',0,0,0,'Drei Mitbewohner, ein Bad.'],['wohnung','Wohnung',2000,1,0,'Endlich ein eigenes Bad.'],['loft','Loft',8000,2,0,'Ganz oben, mit Blick über die Stadt.'],['villa','Villa',20000,3,0,'Pool, Palmen, Kamin.'],['anwesen','Anwesen',45000,4,0,'Mit eigenem Court: ein Training je Block kostet keine Energie. Unterhalt 4,5 Mio. $ im Jahr.']];
const AUTO=[['rost','Rostlaube vom Onkel',0,0,0,'Springt meistens an.'],['flitzer','Gebrauchter Sportflitzer',1000,1,0,'Die Tür ist von einem anderen Auto.'],['gelaende','Geländewagen',3000,1,0,'Das ganze Team passt rein. Fast.'],['limo','Luxuslimousine',6000,2,0,'So leise, dass du einschläfst.'],['super','Supersportwagen',12000,5,-5,'Alle drehen sich um. Der Coach auch.']];
/* Extras: letzter Wert = Team, einmal beim Kauf und dann jeden Sommer. Bis NEBENBEI sind sie eine Kleinigkeit und stehen nicht in der Chronik. Wirkung in der Saison: meer (Energie je Block), jet (Topspiele kosten weniger), yacht (Image nach verfehltem Vereinsziel) */
const EXTRA=[['hund','Hund',1000,1,0,'Schläft auf deinem Trikot.',0],['spiel','Spielzimmer',2000,1,0,'Ein echter Automat.',0],['uhren','Uhrensammlung',5000,2,0,'Acht Uhren, und du kommst trotzdem zu spät.',0],['meer','Haus am Meer',20000,3,0,'Nach jedem Block mehr Energie.',0],['yacht','Yacht',30000,4,0,'Jeden Sommer ein Ausflug mit dem Team.',5],['jet','Privatjet',40000,4,0,'Topspiele kosten weniger Energie.',-5]], NEBENBEI=5000;
const GROSS={wohnen:WOHNEN,auto:AUTO,extra:EXTRA}, UNTERHALT=[['extra','jet'],['extra','yacht'],['extra','meer'],['wohnen','anwesen']], sache=(art,id)=>GROSS[art].find(q=>q[0]===id), nebenbei=id=>sache('extra',id)[2]<=NEBENBEI, klein=id=>N.KLEIN.find(q=>q[0]===id);

/* ---------- Gehalt ---------- */
const rund=v=>Math.round(v/500)*500, rookie=p=>rund(p?GW.rookie[0]+(GW.rookie[1]-GW.rookie[0])*Math.pow(1-(p-1)/59,1.5):GW.rookie[0]);
const form=K=>{ const C=K.chronik.saisons; return C.length?C[C.length-1].form:0; };
const need=(rolle,r)=>LW.rolle[rolle][0]+(r-LW.teams[0])*LW.rolleTeam;
const rolleBei=(K,r)=>{ const g=X.gesamt(K.werte); return g>=need('Star',r)?'Star':g>=need('Starter',r)?'Starter':'Bank'; };
function markt(K,rolle,f=1){ const g=X.gesamt(K.werte),B=GW.gehalt, b=rolle==='Star'?lerp(B.Star,B.Superstar,clamp((g-GW.superstar[0])/(GW.superstar[1]-GW.superstar[0]),0,1)):B[rolle]; return clamp(rund(b*f*(1+form(K)*GW.form+(K.image-50)*GW.image)),GW.mindest,GW.max); }
const rang=(r,id,plus=0)=>1+A.IDS.filter(i=>i!==id&&r[i]>r[id]+plus).length, klasse=n=>n<=6?'Titelkandidat':n<=13?'Stark':n<=21?'Mittelfeld':'Schwach';
/* Teamstärke eines Angebots: mit dir in dieser Rolle, die letzte Saison zählt mit (Wunsch von Lukas). Nur Anzeige. */
const staerke=(K,o)=>{ const p=A.stand(K,K.sommer.r,o.t,o.rolle,A.IDS,o.mit?GW.mit[1]:0),n=A.istMeister(K,o.t)?Math.min(p,13):p; return {n,text:klasse(n)}; };
const maxJ=K=>Math.min(K.liga.alter+1>=GW.alt[0]?GW.alt[1]:4,X.ruhm.RW.ende.max-K.liga.alter); // mit 40 ist Schluss
const dauer=(K,art)=>Math.min(maxJ(K),pick(GW.jahre[art]));

/* ---------- Angebote ----------
   Drei Richtungen: Geld beim schwachen Team, kleinere Rolle beim Titelkandidaten, Treue zum alten Verein. Mit Berater ein viertes aus dem oberen Mittelfeld. Milos Team ruft nie an. */
function angebote(K){ const L=K.liga,r=K.sommer.r,f=form(K)+(K.image-50)/60,R=A.IDS.filter(i=>i!==L.team&&i!==K.miloTeam).sort((a,b)=>r[b]-r[a]),O=[], neu=(typ,t,rolle,huerde=0)=>O.push({typ,t,rolle,huerde,gehalt:markt(K,rolle,GW.art[typ]),jahre:dauer(K,typ),mit:0,fragen:0,zu:0});
 if(K.coach>=GW.coachMin){ const n=rolleBei(K,r[L.team]); neu('treue',L.team,K.coach>=55&&ORD.indexOf(n)>ORD.indexOf(L.rolle)?n:L.rolle); }
 if(f>-1||Math.random()<.4){ const t=pick(R.slice(-9)); neu('geld',t,rolleBei(K,r[t])); }
 { const t=pick(R.slice(0,6)),n=rolleBei(K,r[t]),i=ORD.indexOf(n); if(i>0||f>-.2) neu('titel',t,ORD[Math.max(0,i-1)],i>0?GW.huerde:0); if(i>0){ const o=O[O.length-1]; o.gehalt=rund((markt(K,n)+markt(K,o.rolle))/2*GW.art.titel); } }
 if(K.stab.berater){ const t=pick(R.slice(7,15)); neu('mitte',t,rolleBei(K,r[t])); }
 const a=L.alter+1; if(a>=GW.absage.ab){ const Q=O.filter(o=>Math.random()<clamp(GW.absage.p-(a-GW.absage.ab)*GW.absage.jahr+GW.absage[o.rolle]+f*GW.absage.form,.05,1)); return Q; }
 return O.length?O:a>=X.ruhm.RW.ende.frei?[]:[mindest(K)]; }
/* Will dich keiner mehr: ein Jahr Mindestgehalt beim schwächsten Team. Ab 33 ist die Karriere dann vorbei (S.keins). */
const mindest=K=>{ const r=K.sommer.r,t=A.IDS.filter(i=>i!==K.miloTeam).sort((a,b)=>r[a]-r[b])[0]; return {typ:'mindest',t,rolle:'Bank',huerde:0,gehalt:GW.mindest,jahre:1,mit:0,fragen:0,zu:1}; };
/* Risiko einer Forderung (art aus GW.risiko oder 'bluff'): Wahrscheinlichkeit, Stufe 0 bis 2 und der wichtigste Grund */
function risiko(K,o,art){ const S=K.sommer,n=rang(S.r,o.t),F=[],bl=art==='bluff'; let p=bl?GW.bluff.basis:GW.risiko[art]; const q=(d,rauf,runter)=>{ if(Math.abs(d)<.02) return; p+=d; F.push([d,d>0?rauf:runter]); };
 q(n<=6?.1:n>=20?-.1:0,'Sie haben schon viele gute Spieler.','Sie brauchen dich dringend.'); q(-form(K)*.12,'Deine letzte Saison war schwach.','Deine letzte Saison war stark.'); q(-(K.image-50)*.003,'Dein Image ist nicht gut.','Die Fans wollen dich sehen.');
 if(o.typ==='treue') q(-(K.coach-50)*.004,'Der Coach zweifelt an dir.','Der Coach will dich behalten.'); q(o.fragen*.15,'Du hast hier schon mehr verlangt.');
 if(bl){ const e=S.angebote.some(z=>z!==o&&z.gehalt>o.gehalt); q(e?GW.bluff.echt:GW.bluff.leer,'Kein anderes Team zahlt dir mehr.','Ein anderes Team zahlt wirklich mehr.'); }
 if(art==='rolle') q(clamp((need(ORD[ORD.indexOf(o.rolle)+1],S.r[o.t])-X.gesamt(K.werte))*.03,-.2,.3),'Dafür bist du ihnen noch nicht gut genug.','Gut genug dafür bist du.'); if(art==='laenger'&&K.liga.alter>=30) q(.15,'Du bist nicht mehr der Jüngste.');
 p=clamp(p,.05,.8); const stufe=p<GW.stufe[0]?0:p<GW.stufe[1]?1:2, g=F.filter(z=>stufe?z[0]>0:z[0]<0).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]))[0]; return {p,stufe,name:['niedrig','mittel','hoch'][stufe],grund:g?g[1]:stufe===2?'Das ist viel verlangt.':stufe?'Das kostet sie etwas.':'Das ist ein kleiner Wunsch.'}; }
/* Was man bei diesem Angebot verlangen kann */
function wuensche(K,o){ const S=K.sommer,R=[]; if(o.zu) return R; if(S.fragen>0){ if(o.gehalt<GW.max) R.push(['gehalt','Mehr Gehalt',dollar(hoeher(o,GW.mehr))+' statt '+dollar(o.gehalt)]); if(o.jahre<maxJ(K)) R.push(['laenger','Ein Jahr länger',jahreT(o.jahre+1)]); if(o.jahre>1) R.push(['kuerzer','Ein Jahr kürzer',jahreT(o.jahre-1)]); if(o.rolle!=='Star') R.push(['rolle','Bessere Rolle',ORD[ORD.indexOf(o.rolle)+1]+' statt '+o.rolle]); if(!o.mit) R.push(['mit','Starker Mitspieler','Das Team wird stärker, du bekommst nur '+dollar(rund(o.gehalt*GW.mit[0]))]); }
 if(S.bluff) R.push(['bluff','Bluffen','„Ich habe ein besseres Angebot.“ Klappt es: '+dollar(hoeher(o,GW.bluff.mehr))]); return R; }
const hoeher=(o,f)=>Math.min(GW.max,Math.max(o.gehalt+500,rund(o.gehalt*f))), jahreT=n=>n+(n===1?' Jahr':' Jahre'), dollar=t=>X.um.dollar(t);
/* Forderung stellen. Gibt {ok,text} zurück. Geht es schief, sinkt das Gehalt oder das Angebot ist weg. */
function fordere(K,o,art){ const S=K.sommer,bl=art==='bluff',z=risiko(K,o,art); if(o.zu||(bl?!S.bluff:S.fragen<1)) return null; o.erst=o.erst||{gehalt:o.gehalt,jahre:o.jahre,rolle:o.rolle}; if(bl) S.bluff=0; else { S.fragen--; o.fragen++; } const nm=A.team(o.t).name;
 if(Math.random()>=z.p){ if(art==='gehalt') o.gehalt=hoeher(o,GW.mehr); else if(bl) o.gehalt=hoeher(o,GW.bluff.mehr); else if(art==='laenger') o.jahre++; else if(art==='kuerzer') o.jahre--; else if(art==='rolle'){ o.rolle=ORD[ORD.indexOf(o.rolle)+1]; o.huerde=0; } else { o.mit=1; o.gehalt=rund(o.gehalt*GW.mit[0]); }
  return S.echo={ok:1,t:o.t,text:bl?'Sie glauben dir und legen etwas drauf.':'Sie sind einverstanden.'}; }
 if(Math.random()<(bl?GW.bluff.weg:z.stufe===2?GW.weg:0)){ S.angebote=S.angebote.filter(q=>q!==o); if(!S.angebote.length) S.angebote=[mindest(K)]; return S.echo={ok:0,weg:1,t:o.t,text:(bl?'Der Bluff fliegt auf. ':'Das war zu viel. ')+'Die '+nm+' sind raus.'}; }
 o.zu=1; o.gehalt=Math.max(GW.mindest,rund(o.gehalt*(bl?GW.bluff.runter:GW.runter))); return S.echo={ok:0,t:o.t,text:(bl?'Der Bluff fliegt auf. ':'Sie lehnen ab. ')+'Letztes Angebot: '+dollar(o.gehalt)+'.'}; }

/* ---------- Sommer ----------
   Nach dem Rückblick: erst der Vertrag (Phase vertrag oder verlaengern), dann beginnt die neue Saison, und das Geld wird verteilt (Phase geld). */
function sommer(K,r){ const V=K.vertrag,jahr=K.liga.jahr+1; K.sommer={r,angebote:null,verl:null,neu:null,echo:null,fragen:GW.fragen+(K.stab.berater>1?1:0),bluff:1};
 if(jahr>V.bis){ if(V.folge){ const f=V.folge; K.vertrag={...V,von:jahr,bis:jahr+f.jahre-1,gehalt:f.gehalt,typ:'verl',folge:null,huerde:0}; if(ORD.indexOf(f.rolle)>ORD.indexOf(K.liga.rolle)) K.sommer.rolle=f.rolle; } else { K.sommer.angebote=angebote(K); if(!K.sommer.angebote.length){ K.sommer.angebote=null; K.sommer.keins=1; } } }
 else if(jahr===V.bis&&!V.folge&&K.coach>=GW.coachMin&&K.liga.alter+2<=X.ruhm.RW.ende.max) K.sommer.verl={typ:'verl',t:K.liga.team,rolle:K.liga.rolle,gehalt:markt(K,K.liga.rolle,GW.art.verl),jahre:Math.min(dauer(K,'verl'),X.ruhm.RW.ende.max-K.liga.alter-1),mit:0}; }
function verlaengere(K,ja){ const o=K.sommer.verl; K.sommer.verl=null; if(ja&&o){ K.vertrag.folge={gehalt:o.gehalt,jahre:o.jahre,rolle:o.rolle}; K.sommer.unterschrift='Verlängert bei den '+A.team(o.t).name+': '+jahreT(o.jahre)+', '+dollar(o.gehalt)+' pro Saison'; } }
function unterschreibe(K,o){ const S=K.sommer,jahr=K.liga.jahr+1; if(!S||!S.angebote||!S.angebote.includes(o)) return; S.neu=o.t!==K.liga.team; S.team=o.t; S.rolle=o.rolle; if(o.mit) S.r[o.t]=Math.min(62,S.r[o.t]+GW.mit[1]); K.vertrag={von:jahr,bis:jahr+o.jahre-1,gehalt:o.gehalt,rolle:o.rolle,typ:o.typ,huerde:o.huerde,mit:o.mit,folge:null,auto:K.vertrag.auto,pick:K.vertrag.pick};
 S.angebote=null; S.unterschrift=(S.neu?'Neuer Vertrag bei den ':'Neuer Vertrag, weiter bei den ')+A.team(o.t).name+': '+jahreT(o.jahre)+', '+dollar(o.gehalt)+' pro Saison'; if(S.neu) [K.coach,K.team]=GW.neu; }
/* Geförderte Rookies werden nach 2 bis 3 bezahlten Jahren stark. Wer bei einem alten Team zurückbleibt, entwickelt sich dort allein weiter. */
function talente(K,r,team,notiz,momente){ for(const t of K.talente){ if(t.reif) continue; const hier=t.team===K.liga.team; if(hier?t.bez:t.n||t.bez) t.n++; t.bez=0; if(t.n>=t.ziel){ t.reif=1; r[t.team]=Math.min(62,r[t.team]+GW.talentTeam); const m=t.team===team; notiz.push(m?t.name+' ist jetzt ein starker Mitspieler. Du hast an ihn geglaubt.':t.name+' ist jetzt richtig gut. Leider spielt er bei den '+A.team(t.team).name+', also gegen dich.'); momente.push(['talent',t.name+(m?' wird ein starker Mitspieler':' wird stark, aber bei den '+A.team(t.team).name),t.team]); } }
 K.talente=K.talente.filter(t=>t.n); }
const talentVon=(K,team,reif)=>K.talente.find(t=>t.team===team&&!!t.reif===!!reif);
/* Name, Aussehen und Nummer eines neuen Rookies */
function neuerRookie(K){ const L=K.liga,da=K.talente.map(t=>t.name); let n; do n=pick(N.VOR)+' '+pick(N.NACH); while(da.includes(n)); let num; do num=String(3+Math.floor(Math.random()*90)); while(num===K.spieler.num||num===A.team(L.team).star.num); return {name:n,team:L.team,n:0,ziel:pick(GW.talent),bez:0,reif:0,look:{skin:pick([0xf0c19a,0xe0aa7d,0xc98658,0x8a5638,0x7d4c31]),hair:pick(['band','zopf','afro','iro','dutt','glatze']),hairCol:0x241a1a,shoe:0xffffff,num}}; }

/* ---------- Das Geld verteilen ----------
   Gehalt, Unterhalt und Betreuer laufen in vier Teilen: der erste im Sommer (oeffne), die anderen nach Block 1 bis 3 (zahltag). L.raten: so viele sind gezahlt. L.zt: für so viele Blöcke ist abgerechnet, L.zahl: was dabei passiert ist.
   K.kasse ist auch während der Saison der Einkauf (laden), mit saison:1; zu: Bildschirm, auf den es zurückgeht. q.kauf: Liste [Art, Kennung]. q.bez: Betreuer, die für den nächsten Block schon bezahlt sind. q.ang: gewählte Angebote (angebote.js). */
const hat=(K,art,id)=>K.besitz[art].includes(id), teuer=K=>UNTERHALT.filter(q=>hat(K,...q)), unterhalt=(art,id)=>UNTERHALT.some(q=>q[1]===id)?sache(art,id)[2]*GW.unterhalt:0, pflicht=K=>teuer(K).reduce((s,q)=>s+unterhalt(...q),0); // verkauft wird in der Reihenfolge von UNTERHALT
/* Unterhalt für einen Block: Reicht das Geld nicht, wird verkauft */
function zahleUnterhalt(K,E){ const je=()=>pflicht(K)/GW.raten; let u=je(); while(u>K.geld){ const [art,id]=teuer(K)[0],v=verkaufe(K,art,id); E.push([sache(art,id)[1]+' verkauft, Unterhalt zu teuer',v]); u=je(); } if(u){ K.geld-=u; E.push(['Unterhalt',-u]); } }
const rate=K=>K.vertrag.gehalt/GW.raten, leer=()=>({physio:0,trainer:0,berater:0,analyst:0}), kasse0=o=>({ein:[],stab:leer(),bez:leer(),essen:0,rookie:0,kauf:[],klein:[],extra:[],ang:[],kand:null,...o});
/* Sommer: erste Rate. nach = Nachzahlung für alte Stände, dann gilt die Saison als bezahlt */
function oeffne(K,nach,text){ const g=nach||rate(K),E=[[text||'Gehalt, 1. Rate',g]],alt=K.stab; K.geld+=g; K.liga.raten=nach?GW.raten:1; zahleUnterhalt(K,E); if(X.platz) X.platz.eroeffne(K);
 for(const id of K.besitz.extra){ const s=sache('extra',id),a=K.team; if(!s[6]) continue; K.team=clamp(a+s[6],0,100); if(K.team!==a&&K.liga) (K.liga.notiz=K.liga.notiz||[]).push((id==='yacht'?'Ausflug auf deiner Yacht: Team +':'Du fliegst allein, das Team im Bus: Team −')+Math.abs(K.team-a)+'.'); }
 if(K.liga.jahr>1) X.an.neu(K); K.kasse=kasse0({ein:E,kand:K.liga.jahr>1&&!talentVon(K,K.liga.team,0)?neuerRookie(K):null}); for(const k in alt) if(alt[k]&&STUFE[alt[k]]/GW.raten<=frei(K)) K.kasse.stab[k]=alt[k]; }
/* Nach jedem Block, einmal: Werbung und Schuh zahlen, nach Block 1 bis 3 auch Gehalt, Unterhalt und Betreuer für den nächsten Block. Die Betreuer laufen weiter, solange das Geld reicht. L.stabVor: in Ständen vor 0.10.5 schon für das ganze Jahr bezahlt. */
const offenStab=(K,s=K.stab)=>Object.keys(s).reduce((n,k)=>n+Math.max(0,STUFE[s[k]]-STUFE[(K.liga.stabVor||{})[k]||0]),0)/GW.raten;
function zahltag(K){ const L=K.liga,E=[],g=K.geld; if(L.zt>L.block) return; L.zt=L.block+1; X.um.zahltag(K); X.sh.zahltag(K); if(K.geld>g) E.push(['Werbung',K.geld-g]); X.an.zahltag(K,E); L.zahl=E; if(L.nr>=LW.spiele) return;
 if(L.raten<GW.raten){ L.raten++; K.geld+=rate(K); E.unshift(['Gehalt',rate(K)]); zahleUnterhalt(K,E); }
 while(offenStab(K)>K.geld){ const k=Object.keys(K.stab).sort((a,b)=>K.stab[b]-K.stab[a])[0]; K.stab[k]--; if(!K.stab[k]&&k==='trainer') L.fokus2=null; if(!K.stab[k]) E.push([STAB[k][0]+' ist weg, zu teuer',0]); } const s=offenStab(K); if(s){ K.geld-=s; E.push(['Betreuer',-s]); } L.stabZ={...K.stab}; X.an.neu(K); }
/* Einkaufen zwischen zwei Spielen: Vorsaison, vor jedem Spiel, nach einem Block. Ohne Auswahl oder mit Verwerfen passiert nichts. */
const ladbar=K=>!K.kasse&&!K.sommer&&!K.spiel&&['vorsaison','nba','block','po'].includes(K.phase);
function laden(K){ const L=K.liga; if(!ladbar(K)) return; const n=L.po||L.nr>=LW.spiele?LW.block:LW.block-L.nr%LW.block, frisch=!L.los||K.phase==='block'&&L.wahl===3&&L.nr<LW.spiele?1:0; K.kasse=kasse0({saison:1,zu:K.phase,rest:n,frisch,ein:K.phase==='block'&&L.zahl||[],stab:{...K.stab},bez:frisch?{...K.stab}:bezahlt(K)}); L.wirkt=null; K.phase='geld'; }
function ladenZu(K){ const q=K.kasse; if(q&&q.saison){ K.kasse=null; K.phase=q.zu||'block'; } }
/* Betreuer (Lukas, 22.12.2026): Bezahlt wird immer bis zum Ende des Blocks, anteilig für die Spiele, die noch kommen (q.rest). Entlassen bringt kein Geld zurück, dafür kostet dieselbe Stufe im selben Block nicht noch einmal (L.stabZ).
   Nur bevor der Block begonnen hat (q.frisch: Sommer, erster freier Tag), ist er noch nicht bezahlt und lässt sich frei umstellen. Der Berater arbeitet am Vertrag und kostet immer den ganzen Block. */
const bezahlt=K=>Object.fromEntries(Object.keys(K.stab).map(k=>[k,Math.max(K.stab[k],(K.liga.stabZ||K.stab)[k]||0)]));
const stabPreis=(q,k)=>{ const d=(STUFE[q.stab[k]]-STUFE[q.bez[k]])/GW.raten; return d<0?q.saison&&!q.frisch&&q.rest?0:d:k==='berater'?d:d*(q.rest||LW.block)/LW.block; };
const kosten=q=>Object.keys(q.stab).reduce((s,k)=>s+stabPreis(q,k),0)+q.ang.reduce((s,a)=>s+a.preis,0)+(q.essen+q.rookie)*MIO+q.kauf.reduce((s,z)=>s+sache(...z)[2],0)+q.extra.reduce((s,i)=>s+sache('extra',i)[2],0)+q.klein.reduce((s,i)=>s+klein(i)[3],0)+(q.platz||0), frei=K=>K.geld-kosten(K.kasse);
/* q.platz: Einzahlung in die nächste Ausbaustufe des Freiplatzes (platz.js). Auswahl ändern: f bekommt eine Kopie. Geht es nicht (Geld, dieselbe Sache doppelt), bleibt alles, wie es war. */
const probe=(K,f)=>{ const q=JSON.parse(JSON.stringify(K.kasse)); f(q); return kosten(q)>K.geld||q.ang.some(a=>a.sache&&q.kauf.some(z=>z[1]===a.sache[1]))||(q.platz||0)>X.platz.fehlt(K)?null:q; };
function waehle(K,f){ const q=probe(K,f); if(q) K.kasse=q; return !!q; }
/* „Image +1, Image +1“ wird „Image +2“ */
function zusammen(F){ const M=new Map(); for(const t of F){ const q=/^(.+) ([+−-])(\d+)$/.exec(t); if(!q){ M.set(t,null); continue; } M.set(q[1],(M.get(q[1])||0)+(q[2]==='+'?1:-1)*q[3]); } return [...M].filter(([,v])=>v!==0).map(([k,v])=>v==null?k:k+' '+(v<0?'−':'+')+Math.abs(v)); }
function kasseFertig(K){ const q=K.kasse,L=K.liga,B=K.besitz,F=[]; if(!q||frei(K)<0) return; K.geld-=kosten(q); K.stab=q.stab; { const b=q.saison&&!q.frisch?q.bez:q.stab; L.stabZ=Object.fromEntries(Object.keys(b).map(k=>[k,Math.max(b[k],q.stab[k])])); } if(!q.stab.trainer) L.fokus2=null; const plus=(k,d,n)=>{ const a=K[k]; K[k]=clamp(a+d,0,100); if(K[k]!==a) F.push(n+(K[k]>a?' +':' −')+Math.abs(K[k]-a)); };
 if(q.essen) plus('team',GW.essen,'Team'); if(q.rookie){ let t=talentVon(K,L.team,0); if(!t&&q.kand) K.talente.push(t=q.kand); if(t) t.bez=1; }
 for(const [art,id] of [...q.extra.map(i=>['extra',i]),...q.kauf,...q.ang.filter(a=>a.sache).map(a=>a.sache)]){ const s=sache(art,id); B[art].push(id); if(K.sparziel&&K.sparziel[1]===id) K.sparziel=null; if(art!=='extra') B.an[art]=id; if(s[6]) plus('team',s[6],'Team'); if(!B.war.includes(id)){ B.war.push(id); if(s[3]) plus('image',s[3],'Image'); if(s[4]) plus('coach',s[4],'Coach'); if(art==='wohnen') A.moment(K,'besitz','Umzug: '+s[1]); else if(art==='extra'&&!nebenbei(id)) A.moment(K,'besitz','Gekauft: '+s[1]); if(id==='hund'){ K.szenen.push('x_hund'); K.gesehen.x_hund=L.jahr; } } }
 for(const id of q.klein){ B.klein.push(id); trage(K,id); } for(const a of q.ang) X.an.wirke(K,a,plus,F); if(q.platz) X.platz.zahle(K,q.platz,1); K.kasse=null; F.splice(0,F.length,...zusammen(F)); if(q.saison){ L.wirkt=F; K.phase=q.zu||'block'; if(K.phase!=='block'&&K.szenen.length) A.weiter(K); } else if(F.length) (L.notiz=L.notiz||[]).push('Dein Geld wirkt: '+F.join(', ')+'.'); }
/* Schuhe und Ärmel anziehen. Kennung 'schuh0' und 'arm0' sind die Sachen vom Anfang, 'arm1' ist ohne Ärmel. */
function trage(K,id){ const B=K.besitz,s=klein(id); if(id==='sig'||id==='schuh0'||s&&s[1]==='schuh') delete K.spieler.sohle; if(id==='sig'){ if(K.schuh){ B.an.schuh=id; K.spieler.shoe=K.schuh.farbe; K.spieler.sohle=K.schuh.sohle; } } else if(id==='schuh0'){ B.an.schuh=id; K.spieler.shoe=B.shoe0; } else if(id==='arm0'||id==='arm1'){ B.an.arm=id; if(id==='arm1') K.spieler.sleeve=0; else delete K.spieler.sleeve; } else if(B.karton.includes(id)){ const k=N.KARTON.find(q=>q[0]===id); B.an.schuh=id; K.spieler.shoe=k[3]??B.shoe0; K.spieler.sohle=k[4]; } else if(s&&B.klein.includes(id)){ B.an[s[1]]=id; K.spieler[s[1]==='schuh'?'shoe':'sleeve']=s[4]; } }
function nutze(K,art,id){ if(art!=='extra'&&hat(K,art,id)) K.besitz.an[art]=id; }
const erloes=(art,id)=>sache(art,id)[2]*GW.verkauf;
function verkaufe(K,art,id){ const B=K.besitz; if(!hat(K,art,id)||!sache(art,id)[2]||id==='hund') return 0; // den Hund verkauft man nicht
  B[art]=B[art].filter(i=>i!==id); if(B.an[art]===id) B.an[art]=GROSS[art].filter(q=>B[art].includes(q[0])).pop()[0]; const e=erloes(art,id); K.geld+=e; return e; }

/* ---------- Sparziel ---------- K.sparziel: [Art, Kennung], nur eine Anzeige, das Geld bleibt frei. nach: Kontostand nach den Käufen, die gerade gewählt sind */
const sparen=(K,art,id)=>{ K.sparziel=K.sparziel&&K.sparziel[1]===id?null:[art,id]; };
function sparStand(K,nach=K.geld){ const z=K.sparziel; if(!z||hat(K,...z)) return null; const s=sache(...z),p=s[2],an=v=>clamp(v/p*100,0,100); return {id:z[1],name:s[1],preis:p,hat:Math.min(p,K.geld),nach:clamp(nach,0,p),v:an(K.geld),n:an(nach)}; }

/* ---------- Wirkung in der Saison ---------- */
const physio=K=>GW.physio[K.stab.physio];
const jeBlock=K=>hat(K,'extra','meer')?GW.meer:0, topspiel=K=>hat(K,'extra','jet')?GW.jet:0;
/* Eigener Court: ein Training je Block ohne Energie */
const gratis=K=>hat(K,'wohnen','anwesen')&&K.liga.court!==K.liga.block;
/* Schwäche des direkten Gegenspielers in Topspielen der Saison. Sie gilt immer, auch ohne Analyst, er verrät sie nur. */
const SCHWACH={drei:'Lässt dir an der Dreierlinie Platz.',cross:'Schwach gegen Crossover.',fake:'Springt auf Pump Fakes.'};
function schwaeche(K){ const L=K.liga; if(L.po||!L.plan[L.nr]||!L.plan[L.nr].top) return null; const art=Object.keys(SCHWACH)[(L.nr*5+L.jahr*3+L.plan[L.nr].g.charCodeAt(1))%3]; return {art,text:SCHWACH[art]}; }

/* ---------- Speicher: Stände bis 0.9.0 ----------
   Das Gehalt aller bisherigen Saisons wird nachgezahlt, und das Geld darf einmal sofort verteilt werden. */
function lade(K){ if(!K.stab) K.stab={physio:0,trainer:0,berater:0,analyst:0}; if(!K.talente) K.talente=[]; if(!K.besitz) K.besitz={wohnen:['wg'],auto:['rost'],klein:[],war:['wg','rost'],shoe0:K.spieler.shoe,an:{wohnen:'wg',auto:'rost',schuh:'schuh0',arm:'arm0'}}; if(K.sommer===undefined) K.sommer=null; if(K.kasse===undefined) K.kasse=null; if(!K.besitz.extra) K.besitz.extra=[]; if(!K.besitz.karton) K.besitz.karton=[]; if(K.kasse){ K.kasse=kasse0(K.kasse); const q=K.kasse; if(!q.kauf) q.kauf=[]; else if(typeof q.kauf[0]==='string') q.kauf=[q.kauf]; } // bis 0.13.0 höchstens ein großer Kauf auf einmal

 { const L=K.liga; if(L&&L.raten==null){ L.raten=GW.raten; L.zt=L.block; if(L.los) L.stabVor={...K.stab}; if(K.phase==='block'&&L.nr<LW.spiele) X.an.neu(K); } } // vor 0.10.5: Das Gehalt dieser Saison ist schon ganz gezahlt, die Betreuer auch
 const V=K.vertrag; if(V.gehalt==null){ V.gehalt=rookie(V.pick); V.typ='rookie'; V.huerde=0; V.folge=null; const L=K.liga; if(L){ if(L.notiz) L.notiz=L.notiz.filter(t=>!/verlängert/.test(t)); oeffne(K,V.gehalt*L.jahr,L.jahr>1?'Gehalt aus '+L.jahr+' Saisons':'Gehalt'); if(['nba','vorsaison'].includes(K.phase)&&!K.spiel) K.phase='geld'; } } }

X.gd={rate,zahltag,stabPreis,ladbar,laden,ladenZu,sparen,sparStand,probe,GW,STAB,STUFE,GROSS,SCHWACH,ORD,rookie,markt,rolleBei,rang,klasse,staerke,angebote,risiko,wuensche,fordere,sommer,verlaengere,unterschreibe,talente,talentVon,hat,pflicht,oeffne,kosten,frei,waehle,kasseFertig,trage,nutze,verkaufe,erloes,sache,klein,nebenbei,unterhalt,jeBlock,topspiel,physio,gratis,schwaeche,jahreT,dollar,lade};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
