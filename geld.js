'use strict';
/* Geld (NBA), ohne Grafik: Verträge, Verhandlung, Gehalt, Betreuerstab, Zuhause, Autos, Schuhe, geförderte Rookies. Alle Beträge in Tausend Dollar.
   K.geld: Konto. K.vertrag: laufender Vertrag, folge = schon unterschriebene Verlängerung. K.stab: bezahlte Betreuer der laufenden Saison. K.besitz: was Lukas gehört. K.talente: geförderte Rookies.
   K.sommer gibt es nur zwischen zwei Saisons (Vertrag), K.kasse nur, solange das Geld verteilt wird: Alles darin (Angebote, Betreuer, Team, Freiplatz) ist ein Entwurf und zählt erst mit kasseFertig(). Sachen aus dem Showroom sind sofort bezahlt: kaufe(). Bildschirme: geld_ui.js, Zeichnungen: zuhause.js. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, A=X.nba, LW=A.LW;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, pick=a=>a[Math.floor(Math.random()*a.length)], ORD=['Bank','Starter','Star'], MIO=1000;
/* ---------- Stellwerte ---------- */
const GW={
 rookie:[2000,8000], gehalt:{Bank:5000,Starter:15000,Star:30000,Superstar:45000}, superstar:[72,84], // Rookie-Gehalt letzter / erster Pick; zwischen diesen Gesamtwerten wird aus dem Star ein Superstar
 form:.1, image:.002, max:60000, mindest:2000,                       // Einfluss der letzten Saison und des Image auf das Gehalt
 start:.87,                                                          // Das erste Angebot liegt so weit unter dem Wert, den Rest holt man beim Verhandeln
 art:{treue:1,geld:1.25,titel:.8,mitte:1.1,verl:.9},                // Gehalt je Art des Angebots
 jahre:{treue:[2,3],geld:[3,4],titel:[1,2],mitte:[2,3],verl:[2,3]}, alt:[32,2], // ab 32 höchstens 2 Jahre
 huerde:5, coachMin:25, neu:[50,45],                                 // kleinere Rolle beim Titelkandidaten: so viel mehr Gesamtwert bis zum Aufstieg; darunter will dich der eigene Coach nicht behalten; Coach und Team beim neuen Verein
 mit:[.8,3],                                                        // starker Mitspieler: Gehalt und Teamstärke
 absage:{ab:33,p:1.05,jahr:.13,Bank:0,Starter:.15,Star:.35,form:.1},   // Ab diesem Alter bleibt jedes Angebot nur mit dieser Wahrscheinlichkeit, je Jahr weniger
 physio:[0,3,6], analyst:[1,1,.75], schwach:{drei:.45,fake:.4,cross:.17}, essen:5, meer:5, jet:5, yacht:-5, talent:[2,3], talentTeam:4, verkauf:.5, ramsch:{wg:2,rost:1}, unterhalt:.1,
 lack:100, raten:4};                                                           // Umlackieren; Gehalt, Unterhalt und Betreuer in so vielen Teilen, einer je Block
/* Betreuer: Name, was Stufe 1 und 2 bringen */
const STAB={physio:['Physio','Erholung bringt +3 Energie','Erholung bringt +6 Energie'],trainer:['Trainer','Zwei Schwerpunkte statt einem','Dazu Schwerpunkte in der Saison wechseln'],berater:['Berater','Ein Vertragsangebot mehr','Dazu mehr Geduld beim Verhandeln'],analyst:['Analyst','Verrät vor Topspielen eine Schwäche deines Gegners','Dazu stellen sie sich in den Playoffs weniger auf dich ein']}, STUFE=[0,2000,8000];
/* Große Anschaffungen: [Kennung, Name, Preis, Image, Coach, Satz]. Jederzeit zwischen zwei Spielen, so viele das Geld hergibt. */
const WOHNEN=[['wg','WG-Zimmer',0,0,0,'Drei Mitbewohner, ein Bad.'],['wohnung','Wohnung',2000,1,0,'Endlich ein eigenes Bad.'],['loft','Loft',8000,2,0,'Ganz oben, mit Blick über die Stadt.'],['villa','Villa',20000,3,0,'Pool, Palmen, Kamin.'],['meer','Haus am Meer',20000,3,0,'Nach jedem Block mehr Energie.'],['anwesen','Anwesen',45000,4,0,'Mit eigenem Court: ein Training je Block kostet keine Energie. Unterhalt 4,5 Mio. $ im Jahr.']];
const AUTO=[['rost','Rostlaube vom Onkel',0,0,0,'Springt meistens an.'],['flitzer','Gebrauchter Sportflitzer',1000,1,0,'Die Tür ist von einem anderen Auto.'],['packesel','Packesel',2000,1,0,'Fünfzig Bälle passen drauf. Bremsen: vorsichtig.'],['gelaende','Geländewagen',3000,1,0,'Das ganze Team passt rein. Fast.'],['opa','Opas Cabrio',4000,1,0,'Älter als dein Coach. Beide brauchen morgens lange.'],['bus','Teambus',5000,1,0,'Endlich passt das ganze Team rein. Du fährst.',3],['limo','Luxuslimousine',6000,2,0,'So leise, dass du einschläfst.'],['pfeil','Flüsterpfeil',8000,1,0,'Man hört nichts. Nur dich, wie du angibst.'],['super','Supersportwagen',12000,5,-5,'Alle drehen sich um. Der Coach auch.'],['racer','Feierabend-Racer',18000,2,0,'Rennwagen mit Straßenzulassung. Kofferraum: ein Schuh.'],['monster','Kleiner Parkschaden',25000,2,0,'Findet immer eine Lücke. Danach.'],['hyper','Zu schnell für hier',40000,2,0,'In der Stadt fährst du trotzdem dreißig.']];
/* Auto: ein siebter Wert ist das Team, einmal beim ersten Kauf. Extras: letzter Wert = Team, einmal beim Kauf und dann jeden Sommer. Bis NEBENBEI sind sie eine Kleinigkeit und stehen nicht in der Chronik. Wirkung in der Saison: jet (Topspiele kosten weniger), yacht (Image nach verfehltem Vereinsziel) */
const EXTRA=[['hund','Hund',1000,1,0,'Schläft auf deinem Trikot.',0],['spiel','Spielzimmer',2000,1,0,'Ein echter Automat.',0],['plueschi','Dribbelmonster',3000,1,0,'Sechs aus Plüsch. Schnarchbär wird nur zum Schlusspfiff wach.',0],['games','Videospielsammlung',5000,2,0,'Zweihundert Spiele. Durchgespielt: zwei.',0],['robo','Roboter-Butler',6000,1,0,'Bringt Getränke und Widerworte.',0],['hai','Haibecken',8000,1,0,'Der Hai heißt Günther. Er ist Vegetarier.',0],['yacht','Yacht',30000,4,0,'Jeden Sommer ein Ausflug mit dem Team.',5],['jet','Privatjet',40000,4,0,'Topspiele kosten weniger Energie.',-5],['dino','Dinoskelett',60000,3,0,'Kurze Arme. Trotzdem nie ein Airball.',0]], NEBENBEI=5000;
/* Wunschfarben: die erste ist die vom Werk (lack in AUTO3, fahrzeuge.js). Die Rostlaube bleibt, wie sie ist. K.besitz.lack: {Auto: Farbe}, nur wenn es nicht die vom Werk ist */
const LACK={flitzer:[0xe0393e,0xff7a1f,0xffc21f,0x2f9a57,0x17b3a6,0x2f62e0,0x7a3fb0,0xf2f2f7],gelaende:[0x3f8a5a,0xd9b67a,0xd8432f,0xff8a2a,0x2f62e0,0xf2f2f7,0x9aa2b8,0x24233a],limo:[0x1b1c56,0x17161f,0xf2f2f7,0xaab0c4,0x7a1f3a,0x1f5a45,0xc9a86a,0x5a2f8a],super:[0xffb800,0xff6a1f,0xe0262e,0xff5fa2,0x7a3fb0,0x1f6ff0,0x6fce2a,0x1c1b2e],
 packesel:[0x4f9f96,0xd9a441,0xc9502e,0x5a7fc0,0x7a8f4a,0xf2ead8,0x8f93b5,0x3a3550],opa:[0x6fcfc0,0xf4a3b8,0xe0393e,0x7fb2f0,0xf6dc8a,0xf6f2ff,0x9a7fd0,0x26243a],bus:[0xff7a3a,0xffc21f,0x35b8a8,0xff5fa2,0x4f8cf0,0x8a5fd0,0x57b85a,0xe0393e],pfeil:[0xe9eef8,0x2a2d45,0x5fc8e8,0x2f62e0,0x8fd8b0,0xe0393e,0xc9b8e8,0xf2b832],
 racer:[0x18a558,0xe0262e,0x2f62e0,0xffc21f,0xff6a1f,0x7a3fb0,0xf2f2f7,0x24233a],monster:[0x2b7de0,0xe0262e,0x6fce2a,0x7a3fb0,0xff7a1f,0x17b3a6,0xff5fa2,0x24233a],hyper:[0x6b2cf0,0x17161f,0xe0262e,0x00a8c8,0xff5a1f,0xc8f02a,0xf2f2f7,0xff4fa8]};
const GROSS={wohnen:WOHNEN,auto:AUTO,extra:EXTRA}, UNTERHALT=[['extra','jet'],['extra','yacht'],['wohnen','meer'],['wohnen','anwesen']], sache=(art,id)=>GROSS[art].find(q=>q[0]===id), nebenbei=id=>sache('extra',id)[2]<=NEBENBEI, klein=id=>N.KLEIN.find(q=>q[0]===id);

/* ---------- Gehalt ---------- */
const rund=v=>Math.round(v/500)*500, rookie=p=>rund(p?GW.rookie[0]+(GW.rookie[1]-GW.rookie[0])*Math.pow(1-(p-1)/59,1.5):GW.rookie[0]);
const form=K=>{ const C=K.chronik.saisons; return C.length?C[C.length-1].form:0; };
const need=(rolle,r)=>LW.rolle[rolle][0]+(r-LW.teams[0])*LW.rolleTeam;
const rolleBei=(K,r)=>{ const g=X.gesamt(K.werte); return g>=need('Star',r)?'Star':g>=need('Starter',r)?'Starter':'Bank'; };
function markt(K,rolle,f=1){ const g=X.gesamt(K.werte),B=GW.gehalt, b=rolle==='Star'?lerp(B.Star,B.Superstar,clamp((g-GW.superstar[0])/(GW.superstar[1]-GW.superstar[0]),0,1)):B[rolle]; return clamp(rund(b*f*(1+form(K)*GW.form+(K.image-50)*GW.image)),GW.mindest,GW.max); }
const rang=(r,id,plus=0)=>1+A.IDS.filter(i=>i!==id&&r[i]>r[id]+plus).length, klasse=n=>n<=6?'Titelkandidat':n<=13?'Stark':n<=21?'Mittelfeld':'Schwach';
/* Teamstärke eines Angebots: mit dir in dieser Rolle, die letzte Saison zählt mit (Wunsch von Lukas). Nur Anzeige. */
const staerke=(K,o)=>{ const p=A.stand(K,K.sommer.r,o.t,o.rolle,A.IDS,(o.mit?GW.mit[1]:0)+(o.boni&&o.boni.kumpel?X.hd.HW.kumpel.r:0)),n=A.istMeister(K,o.t)?Math.min(p,13):p; return {n,text:klasse(n)}; };
const maxJ=K=>Math.min(K.liga.alter+1>=GW.alt[0]?GW.alt[1]:4,X.ruhm.RW.ende.max-K.liga.alter); // mit 40 ist Schluss
const dauer=(K,art)=>Math.min(maxJ(K),pick(GW.jahre[art]));

/* ---------- Angebote ----------
   Drei Richtungen: Geld beim schwachen Team, kleinere Rolle beim Titelkandidaten, Treue zum alten Verein. Mit Berater ein viertes aus dem oberen Mittelfeld. Milos Team ruft nie an. */
function angebote(K){ const L=K.liga,r=K.sommer.r,f=form(K)+(K.image-50)/60,R=A.IDS.filter(i=>i!==L.team&&i!==K.miloTeam).sort((a,b)=>r[b]-r[a]),O=[], neu=(typ,t,rolle,huerde=0)=>O.push({typ,t,rolle,huerde,gehalt:markt(K,rolle,GW.art[typ]*GW.start),jahre:dauer(K,typ),mit:0,zu:0});
 if(K.coach>=GW.coachMin){ const n=rolleBei(K,r[L.team]); neu('treue',L.team,K.coach>=55&&ORD.indexOf(n)>ORD.indexOf(L.rolle)?n:L.rolle); }
 if(f>-1||Math.random()<.4){ const t=pick(R.slice(-9)); neu('geld',t,rolleBei(K,r[t])); }
 { const t=pick(R.slice(0,6)),n=rolleBei(K,r[t]),i=ORD.indexOf(n); if(i>0||f>-.2) neu('titel',t,ORD[Math.max(0,i-1)],i>0?GW.huerde:0); if(i>0){ const o=O[O.length-1]; o.gehalt=rund((markt(K,n)+markt(K,o.rolle))/2*GW.art.titel*GW.start); } }
 if(K.stab.berater){ const t=pick(R.slice(7,15)); neu('mitte',t,rolleBei(K,r[t])); }
 for(const o of O) X.hd.praege(K,o); const a=L.alter+1; if(a>=GW.absage.ab){ const Q=O.filter(o=>Math.random()<clamp(GW.absage.p-(a-GW.absage.ab)*GW.absage.jahr+GW.absage[o.rolle]+f*GW.absage.form,.05,1)); return Q; }
 return O.length?O:a>=X.ruhm.RW.ende.frei?[]:[mindest(K)]; }
/* Alle vergrault: Ein schwaches Team fragt doch noch, für ein Jahr und halbes Geld */
const notangebot=K=>{ const r=K.sommer.r,weg=K.sommer.raus||[],t=A.IDS.filter(i=>i!==K.miloTeam&&!weg.includes(i)).sort((a,b)=>r[a]-r[b])[0],rolle=rolleBei(K,r[t]); return {typ:'mindest',t,rolle,huerde:0,gehalt:Math.max(GW.mindest,rund(markt(K,rolle)*.5)),jahre:1,mit:0,zu:1}; };
/* Will dich keiner mehr: ein Jahr Mindestgehalt beim schwächsten Team. Ab 33 ist die Karriere dann vorbei (S.keins). */
const mindest=K=>{ const r=K.sommer.r,t=A.IDS.filter(i=>i!==K.miloTeam).sort((a,b)=>r[a]-r[b])[0]; return {typ:'mindest',t,rolle:'Bank',huerde:0,gehalt:GW.mindest,jahre:1,mit:0,zu:1}; };
const jahreT=n=>n+(n===1?' Jahr':' Jahre'), dollar=t=>X.um.dollar(t); // Verhandeln: handel.js

/* ---------- Sommer ----------
   Nach dem Rückblick: erst der Vertrag (Phase vertrag oder verlaengern), dann beginnt die neue Saison, und das Geld wird verteilt (Phase geld). */
function sommer(K,r){ const V=K.vertrag,jahr=K.liga.jahr+1; K.sommer={r,angebote:null,verl:null,neu:null,echo:null}; X.hd.abrechnen(K); X.hd.sommer(K,r);
 if(jahr>V.bis){ if(V.folge){ const f=V.folge; K.vertrag={...V,von:jahr,bis:jahr+f.jahre-1,gehalt:f.gehalt,typ:'verl',folge:null,huerde:0,mit:f.mit||0}; if(f.mit) r[K.liga.team]=Math.min(62,r[K.liga.team]+GW.mit[1]); X.hd.beginne(K,{...f,t:K.liga.team},0); if(ORD.indexOf(f.rolle)>ORD.indexOf(K.liga.rolle)) K.sommer.rolle=f.rolle; } else { K.sommer.angebote=angebote(K); if(!K.sommer.angebote.length){ K.sommer.angebote=null; K.sommer.keins=1; } } }
 else if(X.hd.darfGehen(K)){ const O=angebote(K).filter(o=>o.t!==K.liga.team&&o.typ!=='mindest'); if(O.length){ K.sommer.angebote=O; K.sommer.aus=1; } }
 else if(jahr===V.bis&&!V.folge&&K.coach>=GW.coachMin&&K.liga.alter+2<=X.ruhm.RW.ende.max) K.sommer.verl=X.hd.praege(K,{typ:'verl',t:K.liga.team,rolle:K.liga.rolle,gehalt:markt(K,K.liga.rolle,GW.art.verl*GW.start),jahre:Math.min(dauer(K,'verl'),X.ruhm.RW.ende.max-K.liga.alter-1),mit:0,zu:0}); }
function verlaengere(K,ja){ const o=K.sommer.verl; K.sommer.verl=null; if(ja&&o){ K.vertrag.folge={gehalt:o.gehalt,jahre:o.jahre,rolle:o.rolle,mit:o.mit,boni:o.boni,ja:o.ja,nr:o.nr}; K.sommer.echo=null; K.sommer.unterschrift='Verlängert bei den '+A.team(o.t).name+': '+jahreT(o.jahre)+', '+dollar(o.gehalt)+' pro Saison'; } }
function unterschreibe(K,o){ const S=K.sommer,jahr=K.liga.jahr+1; if(!S||!S.angebote||!S.angebote.includes(o)) return; S.ab={bez:K.team,num:K.spieler.num}; S.neu=o.t!==K.liga.team; S.team=o.t; S.rolle=o.rolle; if(o.mit) S.r[o.t]=Math.min(62,S.r[o.t]+GW.mit[1]); K.vertrag={von:jahr,bis:jahr+o.jahre-1,gehalt:o.gehalt,rolle:o.rolle,typ:o.typ,huerde:o.huerde,mit:o.mit,folge:null,auto:K.vertrag.auto,pick:K.vertrag.pick};
 S.angebote=null; S.unterschrift=(S.neu?'Neuer Vertrag bei den ':'Neuer Vertrag, weiter bei den ')+A.team(o.t).name+': '+jahreT(o.jahre)+', '+dollar(o.gehalt)+' pro Saison'; if(S.neu) [K.coach,K.team]=GW.neu; X.hd.beginne(K,o,S.neu); }
/* Geförderte Rookies werden nach 2 bis 3 bezahlten Jahren stark. Wer bei einem alten Team zurückbleibt, entwickelt sich dort allein weiter. */
function talente(K,r,team,notiz,momente){ for(const t of K.talente){ if(t.reif) continue; const hier=t.team===K.liga.team; if(hier?t.bez:t.n||t.bez) t.n++; t.bez=0; if(t.n>=t.ziel){ t.reif=1; r[t.team]=Math.min(62,r[t.team]+GW.talentTeam); const m=t.team===team; notiz.push(m?t.name+' ist jetzt ein starker Mitspieler. Du hast an ihn geglaubt.':t.name+' ist jetzt richtig gut. Leider spielt er bei den '+A.team(t.team).name+', also gegen dich.'); momente.push(['talent',t.name+(m?' wird ein starker Mitspieler':' wird stark, aber bei den '+A.team(t.team).name),t.team]); } }
 K.talente=K.talente.filter(t=>t.n); }
const talentVon=(K,team,reif)=>K.talente.find(t=>t.team===team&&!!t.reif===!!reif);
/* Name, Aussehen und Nummer eines neuen Rookies */
function neuerRookie(K){ const L=K.liga,da=K.talente.map(t=>t.name); let n; do n=pick(N.VOR)+' '+pick(N.NACH); while(da.includes(n)); let num; do num=String(3+Math.floor(Math.random()*90)); while(num===K.spieler.num||num===A.team(L.team).star.num); return {name:n,team:L.team,n:0,ziel:pick(GW.talent),bez:0,reif:0,look:{skin:pick([0xf0c19a,0xe0aa7d,0xc98658,0x8a5638,0x7d4c31]),hair:pick(['band','zopf','afro','iro','dutt','glatze']),hairCol:0x241a1a,shoe:0xffffff,num}}; }

/* ---------- Das Geld verteilen ----------
   Gehalt, Unterhalt und Betreuer laufen in vier Teilen: der erste im Sommer (oeffne), die anderen nach Block 1 bis 3 (zahltag). L.raten: so viele sind gezahlt. L.zt: für so viele Blöcke ist abgerechnet, L.zahl: was dabei passiert ist.
   K.kasse ist auch während der Saison der Einkauf (laden), mit saison:1; zu: Bildschirm, auf den es zurückgeht. q.hat: Im Showroom wurde schon etwas gekauft. q.bez: Betreuer, die für den nächsten Block schon bezahlt sind. q.ang: gewählte Angebote (angebote.js). */
const hat=(K,art,id)=>K.besitz[art].includes(id), teuer=K=>UNTERHALT.filter(q=>hat(K,...q)), unterhalt=(art,id)=>UNTERHALT.some(q=>q[1]===id)?sache(art,id)[2]*GW.unterhalt:0, pflicht=K=>teuer(K).reduce((s,q)=>s+unterhalt(...q),0); // verkauft wird in der Reihenfolge von UNTERHALT
/* Meldungen zum Geld (seit 1.1.7): K.meld ist eine Warteschlange, karriere_ui.weiter() zeigt sie vor dem nächsten Bildschirm, die Phase bleibt dabei unverändert. a: kauf {L:[[Art, Kennung, Preis]], F: Folgen}, da {id}, anlage {geld}, ausgang {ok, geld, ein}, zwang {name, geld}, doppelt {name, geld}, stab {L:[[Betreuer, neue Stufe]]} (Geld reicht nicht mehr), fokus {} (zweiter Schwerpunkt) */
const melde=(K,m)=>{ (K.meld=K.meld||[]).push(m); };
/* Unterhalt für einen Block: Reicht das Geld nicht, wird verkauft */
function zahleUnterhalt(K,E){ const je=()=>pflicht(K)/GW.raten; let u=je(); while(u>K.geld){ const [art,id]=teuer(K)[0],v=verkaufe(K,art,id); E.push([sache(art,id)[1]+' verkauft, Unterhalt zu teuer',v]); melde(K,{a:'zwang',name:sache(art,id)[1],geld:v}); u=je(); } if(u){ K.geld-=u; E.push(['Unterhalt',-u]); } }
const rate=K=>K.vertrag.gehalt/GW.raten, leer=()=>({physio:0,trainer:0,berater:0,analyst:0}), kasse0=o=>({ein:[],stab:leer(),bez:leer(),essen:0,rookie:0,ang:[],kand:null,...o});
/* Sommer: erste Rate. nach = Nachzahlung für alte Stände, dann gilt die Saison als bezahlt */
function oeffne(K,nach,text){ const g=nach||rate(K),E=[[text||'Gehalt, 1. Rate',g]],alt=K.stab; K.geld+=g; for(const b of K.bonus||[]){ E.push(b); K.geld+=b[1]; } K.bonus=null; K.liga.raten=nach?GW.raten:1; zahleUnterhalt(K,E); if(X.platz) X.platz.eroeffne(K);
 for(const id of K.besitz.extra){ const s=sache('extra',id),a=K.team; if(!s[6]) continue; K.team=clamp(a+s[6],0,100); if(K.team!==a&&K.liga) (K.liga.notiz=K.liga.notiz||[]).push((id==='yacht'?'Ausflug auf deiner Yacht: Team +':'Du fliegst allein, das Team im Bus: Team −')+Math.abs(K.team-a)+'.'); }
 if(K.liga.jahr>1) X.an.neu(K); const gr=X.hd.stabFrei(K); K.kasse=kasse0({ein:E,gr,stab:{...leer(),...gr},kand:K.liga.jahr>1&&!talentVon(K,K.liga.team,0)?neuerRookie(K):null}); K.kasse.ab=[]; for(const k in alt){ let n=alt[k]; while(n>(gr[k]||0)&&stufeP(K.kasse,k,n)/GW.raten>frei(K)) n--; if(n<alt[k]&&alt[k]>(gr[k]||0)) K.kasse.ab.push([k,Math.max(n,gr[k]||0)]); K.kasse.stab[k]=Math.max(gr[k]||0,n); } }
/* Nach jedem Block, einmal: Werbung und Schuh zahlen, nach Block 1 bis 3 auch Gehalt, Unterhalt und Betreuer für den nächsten Block. Die Betreuer laufen weiter, solange das Geld reicht. L.stabVor: in Ständen vor 0.10.5 schon für das ganze Jahr bezahlt. */
const offenStab=(K,s=K.stab)=>{ const gr=X.hd.stabFrei(K); return Object.keys(s).reduce((n,k)=>n+Math.max(0,STUFE[s[k]]-STUFE[Math.max((K.liga.stabVor||{})[k]||0,gr[k]||0)]),0)/GW.raten; };
/* Reicht das Geld nicht, geht es eine Stufe nach der anderen herunter, die teuerste zuerst. Ändert s, zurück kommt [[Betreuer, neue Stufe]] */
function kuerze(K,s,geld){ const gr=X.hd.stabFrei(K),V={...s}; while(offenStab(K,s)>geld){ const k=Object.keys(s).filter(k=>s[k]>(gr[k]||0)).sort((a,b)=>s[b]-s[a])[0]; if(!k) break; s[k]--; } return Object.keys(s).filter(k=>s[k]<V[k]).map(k=>[k,s[k]]); }
/* Welche Betreuer der Entwurf q im nächsten Block voraussichtlich nicht mehr bezahlen kann (Werbung wie beim letzten Mal). Nach der letzten Rate ist Sommer, dann wird neu verteilt. */
function knapp(K){ const q=K.kasse,L=K.liga; if(L.raten>=GW.raten||L.nr>=LW.spiele) return []; const w=(L.zahl||[]).find(e=>e[0]==='Werbung'); return kuerze(K,{...q.stab},frei(K)+rate(K)+(w?w[1]:0)-pflicht(K)/GW.raten).map(z=>z[0]); }
function zahltag(K){ const L=K.liga,E=[],g=K.geld; if(L.zt>L.block) return; L.zt=L.block+1; X.um.zahltag(K); X.sh.zahltag(K); if(K.geld>g) E.push(['Werbung',K.geld-g]); X.an.zahltag(K,E); L.zahl=E; if(L.nr>=LW.spiele) return;
 if(L.raten<GW.raten){ L.raten++; K.geld+=rate(K); E.unshift(['Gehalt',rate(K)]); zahleUnterhalt(K,E); }
 const ab=kuerze(K,K.stab,K.geld); if(ab.length){ if(!K.stab.trainer) L.fokus2=null; melde(K,{a:'stab',L:ab}); } const s=offenStab(K); if(s){ K.geld-=s; E.push(['Betreuer',-s]); } L.stabZ={...K.stab}; X.an.neu(K); }
/* Einkaufen zwischen zwei Spielen: Vorsaison, vor jedem Spiel, nach einem Block. Ohne Auswahl oder mit Verwerfen passiert nichts. */
const ladbar=K=>!K.kasse&&!K.sommer&&!K.spiel&&['vorsaison','nba','block','po'].includes(K.phase);
function laden(K){ const L=K.liga; if(!ladbar(K)) return; const n=L.po||L.nr>=LW.spiele?LW.block:LW.block-L.nr%LW.block, frisch=!L.los||K.phase==='block'&&L.wahl===3&&L.nr<LW.spiele?1:0; K.kasse=kasse0({saison:1,gr:X.hd.stabFrei(K),zu:K.phase,rest:n,frisch,ein:K.phase==='block'&&L.zahl||[],stab:{...K.stab},bez:frisch?{...K.stab}:bezahlt(K)}); L.wirkt=null; K.phase='geld'; }
function ladenZu(K){ const q=K.kasse; if(q&&q.saison){ K.kasse=null; K.phase=q.zu||'block'; raus(K); } }
/* Betreuer (Lukas, 22.12.2026): Bezahlt wird immer bis zum Ende des Blocks, anteilig für die Spiele, die noch kommen (q.rest). Entlassen bringt kein Geld zurück, dafür kostet dieselbe Stufe im selben Block nicht noch einmal (L.stabZ).
   Nur bevor der Block begonnen hat (q.frisch: Sommer, erster freier Tag), ist er noch nicht bezahlt und lässt sich frei umstellen. Der Berater arbeitet am Vertrag und kostet immer den ganzen Block. */
const bezahlt=K=>Object.fromEntries(Object.keys(K.stab).map(k=>[k,Math.max(K.stab[k],(K.liga.stabZ||K.stab)[k]||0)]));
/* q.gr: Betreuer auf Vereinskosten, bis zu dieser Stufe umsonst (handel.js) */
const stufeP=(q,k,n)=>Math.max(0,STUFE[n]-STUFE[(q.gr||{})[k]||0]);
const stabPreis=(q,k)=>{ const d=(stufeP(q,k,q.stab[k])-stufeP(q,k,q.bez[k]))/GW.raten; return d<0?q.saison&&!q.frisch&&q.rest?0:d:k==='berater'?d:d*(q.rest||LW.block)/LW.block; };
const kosten=q=>Object.keys(q.stab).reduce((s,k)=>s+stabPreis(q,k),0)+q.ang.reduce((s,a)=>s+a.preis,0)+(q.essen+q.rookie)*MIO+(q.platz||0), frei=K=>K.geld-kosten(K.kasse);
/* q.platz: Einzahlung in die nächste Ausbaustufe des Freiplatzes (platz.js). Auswahl ändern: f bekommt eine Kopie. Geht es nicht (Geld, dieselbe Sache doppelt), bleibt alles, wie es war. */
const probe=(K,f)=>{ const q=JSON.parse(JSON.stringify(K.kasse)); f(q); return kosten(q)>K.geld||q.ang.some(a=>a.sache&&hat(K,...a.sache))||(q.platz||0)>X.platz.fehlt(K)?null:q; };
/* So viel Geld fehlt für eine Auswahl */
const fehlt=(K,f)=>{ const q=JSON.parse(JSON.stringify(K.kasse)); f(q); return Math.max(0,kosten(q)-K.geld); };
function waehle(K,f){ const q=probe(K,f); if(q) K.kasse=q; return !!q; }
/* „Image +1, Image +1“ wird „Image +2“ */
function zusammen(F){ const M=new Map(); for(const t of F){ const q=/^(.+) ([+−-])(\d+)$/.exec(t); if(!q){ M.set(t,null); continue; } M.set(q[1],(M.get(q[1])||0)+(q[2]==='+'?1:-1)*q[3]); } return [...M].filter(([,v])=>v!==0).map(([k,v])=>v==null?k:k+' '+(v<0?'−':'+')+Math.abs(v)); }
/* plus(k, Betrag, Name) ändert Coach, Team oder Image und schreibt es für die Anzeige in F */
const folgenIn=(K,F)=>(k,d,n)=>{ const a=K[k]; K[k]=clamp(a+d,0,100); if(K[k]!==a) F.push(n+(K[k]>a?' +':' −')+Math.abs(K[k]-a)); };
/* Etwas Großes gehört dir ab jetzt. Image und Coach zählen nur beim ersten Mal. */
function erhalte(K,art,id,plus){ const B=K.besitz,s=sache(art,id); B[art].push(id); if(K.sparziel&&K.sparziel[1]===id) K.sparziel=null; if(art!=='extra') B.an[art]=id; if(s[6]&&(art==='extra'||!B.war.includes(id))) plus('team',s[6],'Team'); if(!B.war.includes(id)){ B.war.push(id); if(s[3]) plus('image',s[3],'Image'); if(s[4]) plus('coach',s[4],'Coach'); if(art==='wohnen') A.moment(K,'besitz','Umzug: '+s[1]); else if(art==='extra'&&!nebenbei(id)) A.moment(K,'besitz','Gekauft: '+s[1]); if(id==='hund'){ K.szenen.push('x_hund'); K.gesehen.x_hund=K.liga.jahr; } } }
const wirkt=(K,F)=>{ const L=K.liga; if(K.sommer||K.kasse&&!K.kasse.saison) (L.notiz=L.notiz||[]).push('Dein Geld wirkt: '+F.join(', ')+'.'); else L.wirkt=zusammen([...L.wirkt||[],...F]); };
/* Der Trainer kommt mitten in der Saison: Der zweite Schwerpunkt lässt sich gleich wählen, nicht erst im nächsten Sommer */
function zweiter(K){ const L=K.liga; K.zwei=1; if(L.los&&!L.fertig&&!L.fokus2) melde(K,{a:'fokus'}); }
function kasseFertig(K){ const q=K.kasse,L=K.liga,F=[]; if(!q||frei(K)<0) return; K.geld-=kosten(q); const tr=K.stab.trainer; K.stab=q.stab; if(q.saison&&K.stab.trainer>tr) zweiter(K); if(K.stab.trainer) K.zwei=1; { const b=q.saison&&!q.frisch?q.bez:q.stab; L.stabZ=Object.fromEntries(Object.keys(b).map(k=>[k,Math.max(b[k],q.stab[k])])); } if(!q.stab.trainer) L.fokus2=null; const plus=folgenIn(K,F),G=q.ang.filter(a=>a.sache);
 if(q.essen) plus('team',GW.essen,'Team'); if(q.rookie){ let t=talentVon(K,L.team,0); if(!t&&q.kand) K.talente.push(t=q.kand); if(t) t.bez=1; }
 for(const a of G) erhalte(K,...a.sache,plus); for(const a of q.ang) X.an.wirke(K,a,plus,F); ohneRabatt(K); if(q.platz) X.platz.zahle(K,q.platz,1); F.splice(0,F.length,...zusammen(F));
 { const b=q.ang.find(a=>a.id==='burger'); if(G.length) melde(K,{a:'kauf',L:G.map(a=>[...a.sache,a.preis]),F:F.splice(0)}); if(b) melde(K,{a:'anlage',geld:b.preis}); }
 if(F.length) wirkt(K,F); K.kasse=null; if(q.saison){ K.phase=q.zu||'block'; raus(K); } }
/* Der Hund kommt mit einer Szene: gleich nach dem Einkaufen, nach einem Block erst mit dem nächsten Spiel */
function raus(K){ if(!K.kasse&&K.phase!=='block'&&K.szenen.includes('x_hund')) A.weiter(K); }

/* ---------- Showroom ---------- Gekauft wird sofort und nur diese eine Sache. Läuft gerade ein Entwurf (K.kasse), zählt nur das Geld, das darin noch frei ist, und er bleibt, wie er ist. art 'klein': Schuhe, Ärmel und Klamotten */
const ohneRabatt=K=>{ K.liga.ang=(K.liga.ang||[]).filter(a=>!a.sache||!hat(K,...a.sache)); }, rabatt=(K,art,id)=>(K.liga&&K.liga.ang||[]).find(a=>a.sache&&a.sache[1]===id&&a.sache[0]===art);
const imEntwurf=(K,id)=>K.kasse?K.kasse.ang.filter(a=>a.sache&&a.sache[1]===id).reduce((s,a)=>s+a.preis,0):0; // Rabatt schon ausgewählt: Das Geld dafür ist reserviert
const preis=(K,art,id)=>{ if(art==='klein') return klein(id)[3]; const a=rabatt(K,art,id); return a?a.preis:sache(art,id)[2]; }, budget=(K,id)=>(K.kasse?frei(K):K.geld)+imEntwurf(K,id);
const gehoert=(K,art,id)=>K.besitz[art].includes(id), kaufbar=(K,art,id)=>!K.spiel&&!gehoert(K,art,id)&&preis(K,art,id)<=budget(K,id);
function kaufe(K,art,id,farbe){ if(!kaufbar(K,art,id)) return 0; const p=preis(K,art,id),q=K.kasse,F=[]; if(q){ q.ang=q.ang.filter(a=>!a.sache||a.sache[1]!==id); q.hat=1; } K.geld-=p; if(art==='klein'){ K.besitz.klein.push(id); trage(K,id); return p; }
 erhalte(K,art,id,folgenIn(K,F)); ohneRabatt(K); if(art==='auto') faerbe(K,id,farbe); const G=zusammen(F); if(id!=='hund') melde(K,{a:'kauf',L:[[art,id,p]],F:G}); else if(G.length) wirkt(K,G); return p; }
const lackVon=(K,id)=>(K.besitz.lack||{})[id]??(LACK[id]||[])[0];
function faerbe(K,id,f){ const B=K.besitz,P=LACK[id]; if(!P||f!=null&&!P.includes(f)) return; B.lack=B.lack||{}; if(f==null||f===P[0]) delete B.lack[id]; else B.lack[id]=f; }
/* Umlackieren: beim Kauf umsonst, danach GW.lack. Autos vom Verein bleiben, wie sie sind. */
const lackierbar=(K,id)=>!!LACK[id]&&hat(K,'auto',id)&&!X.hd.geliehen(K,'auto',id);
function lackiere(K,id,f){ if(!lackierbar(K,id)||!LACK[id].includes(f)||lackVon(K,id)===f||GW.lack>budget(K)) return 0; K.geld-=GW.lack; if(K.kasse) K.kasse.hat=1; faerbe(K,id,f); return GW.lack; }
/* Outfit, Kopf, Kette: nur privat zu sehen, nie auf dem Feld. 'outfit0', 'kopf0', 'kette0' = nichts davon */
const PRIVAT=['outfit','kopf','kette'];
/* Schuhe und Ärmel anziehen. Kennung 'schuh0' und 'arm0' sind die Sachen vom Anfang, 'arm1' ist ohne Ärmel. */
function trage(K,id){ const B=K.besitz,s=klein(id); if(id==='sig'||id==='schuh0'||s&&s[1]==='schuh') delete K.spieler.sohle; if(id==='sig'){ if(K.schuh){ B.an.schuh=id; K.spieler.shoe=K.schuh.farbe; K.spieler.sohle=K.schuh.sohle; } } else if(id==='schuh0'){ B.an.schuh=id; K.spieler.shoe=B.shoe0; } else if(id==='arm0'||id==='arm1'){ B.an.arm=id; if(id==='arm1') K.spieler.sleeve=0; else delete K.spieler.sleeve; } else if(B.karton.includes(id)){ const k=N.KARTON.find(q=>q[0]===id); B.an.schuh=id; K.spieler.shoe=k[3]??B.shoe0; K.spieler.sohle=k[4]; } else if(PRIVAT.includes(id.slice(0,-1))&&id.endsWith('0')) delete B.an[id.slice(0,-1)]; else if(s&&B.klein.includes(id)){ B.an[s[1]]=id; if(PRIVAT.includes(s[1])) return; K.spieler[s[1]==='schuh'?'shoe':'sleeve']=s[4]; } }
function nutze(K,art,id){ if(art!=='extra'&&hat(K,art,id)) K.besitz.an[art]=id; }
const erloes=(K,art,id)=>GW.ramsch[id]||sache(art,id)[2]*(K.besitz.voll===id?1:GW.verkauf); // besitz.voll: einmal zum vollen Preis (nachtrag)
/* WG-Zimmer und Rostlaube gehen weg, sobald man etwas anderes hat. Wer später sein Letztes verkauft, bekommt sie zurück (obdach). Den Hund verkauft man nicht. */
const verkaeuflich=(K,art,id)=>hat(K,art,id)&&id!=='hund'&&!X.hd.geliehen(K,art,id)&&(!GW.ramsch[id]||K.besitz[art].length>1);
function obdach(K,art){ const B=K.besitz; if(art==='extra') return; if(!B[art].length) B[art].push(GROSS[art][0][0]); if(!B[art].includes(B.an[art])) B.an[art]=GROSS[art].filter(q=>B[art].includes(q[0])).pop()[0]; }
function verkaufe(K,art,id){ const B=K.besitz; if(!verkaeuflich(K,art,id)) return 0;
  B[art]=B[art].filter(i=>i!==id); const e=erloes(K,art,id); if(B.voll===id) delete B.voll; if(B.lack) delete B.lack[id]; obdach(K,art); K.geld+=e; return e; }

/* ---------- Sparziel ---------- K.sparziel: [Art, Kennung], nur eine Anzeige, das Geld bleibt frei. nach: Kontostand nach den Käufen, die gerade gewählt sind */
const sparen=(K,art,id)=>{ K.sparziel=K.sparziel&&K.sparziel[1]===id?null:[art,id]; };
function sparStand(K,nach=K.geld){ const z=K.sparziel; if(!z||hat(K,...z)) return null; const s=sache(...z),p=s[2],an=v=>clamp(v/p*100,0,100); return {id:z[1],name:s[1],preis:p,hat:Math.min(p,K.geld),nach:clamp(nach,0,p),v:an(K.geld),n:an(nach)}; }

/* ---------- Wirkung in der Saison ---------- */
const physio=K=>GW.physio[K.stab.physio];
const jeBlock=K=>hat(K,'wohnen','meer')?GW.meer:0, topspiel=K=>hat(K,'extra','jet')?GW.jet:0;
/* Eigener Court: ein Training je Block ohne Energie */
const gratis=K=>hat(K,'wohnen','anwesen')&&K.liga.court!==K.liga.block;
/* Schwäche des direkten Gegenspielers in Topspielen der Saison. Sie gilt immer, auch ohne Analyst, er verrät sie nur. */
const SCHWACH={drei:'Lässt dir an der Dreierlinie Platz.',cross:'Schwach gegen Crossover.',fake:'Springt auf Pump Fakes.'};
function schwaeche(K){ const L=K.liga; if(L.po||!L.plan[L.nr]||!L.plan[L.nr].top) return null; const art=Object.keys(SCHWACH)[(L.nr*5+L.jahr*3+L.plan[L.nr].g.charCodeAt(1))%3]; return {art,text:SCHWACH[art]}; }

/* Bis 1.3.0 gab es eine Uhrensammlung: Wer sie hat oder darauf spart, bekommt dafür die Videospiele (gleicher Preis, gleiches Image) */
function uhren(K){ const B=K.besitz,um=L=>{ const i=L.indexOf('uhren'); if(i>=0) L[i]='games'; }; um(B.extra); um(B.war); for(const z of[K.sparziel,...[...K.liga&&K.liga.ang||[],...K.kasse&&K.kasse.ang||[]].map(a=>a.sache)]) if(z) um(z); }

/* Einmal für Stände vor 1.1.7: doppelt Bezahltes kommt zurück (das ging nur mit dem Rabatt), dazu die Meldungen, die es damals nicht gab. Das Haus am Meer war bis dahin nur ein Extra: Wer es hat, darf einziehen oder es einmal zum vollen Preis verkaufen; wer es in dieser Saison schon verkauft hat, bekommt die andere Hälfte. */
function nachtrag(K){ K.meld=[]; const B=K.besitz,L=K.liga,Z=L&&L.zahl||[],um=z=>z&&z[1]==='meer'?['wohnen','meer']:z; B.wohnen.push(...B.extra.filter(i=>i==='meer')); B.extra=B.extra.filter(i=>i!=='meer'); K.sparziel=um(K.sparziel); if(K.kasse){ for(const a of K.kasse.ang) a.sache=um(a.sache); } for(const a of L&&L.ang||[]) a.sache=um(a.sache); for(const art in GROSS) for(const id of new Set(B[art])){ const n=B[art].filter(i=>i===id).length-1; if(!n) continue; const g=Math.round(sache(art,id)[2]*X.an.AW.rabatt)*n; K.geld+=g; melde(K,{a:'doppelt',name:sache(art,id)[1],geld:g}); } for(const art in GROSS) B[art]=[...new Set(B[art])];
 if(B.wohnen.includes('meer')){ B.voll='meer'; melde(K,{a:'da',id:'meer'}); } else if(L&&(K.chronik&&K.chronik.momente||[]).some(m=>m.j===L.jahr&&/Gekauft: Haus am Meer/.test(m.text||m.t))){ const g=sache('wohnen','meer')[2]*(1-GW.verkauf); K.geld+=g; melde(K,{a:'voll',name:'Haus am Meer',geld:g}); } for(const [t,g] of Z){ const m=/^(.+) verkauft, Unterhalt/.exec(t); if(m) melde(K,{a:'zwang',name:m[1],geld:g}); if(/^Burgerladen/.test(t)) melde(K,{a:'ausgang',ok:g>0?1:0,geld:g,ein:g?Math.round(g/X.an.AW.anteil[1]/50)*50:0}); } if(K.anteil) melde(K,{a:'anlage',geld:K.anteil.geld}); }

/* ---------- Speicher: Stände bis 0.9.0 ----------
   Das Gehalt aller bisherigen Saisons wird nachgezahlt, und das Geld darf einmal sofort verteilt werden. */
function lade(K){ if(!K.stab) K.stab={physio:0,trainer:0,berater:0,analyst:0}; if(!K.talente) K.talente=[]; if(!K.besitz) K.besitz={wohnen:['wg'],auto:['rost'],klein:[],war:['wg','rost'],shoe0:K.spieler.shoe,an:{wohnen:'wg',auto:'rost',schuh:'schuh0',arm:'arm0'}}; if(K.sommer===undefined) K.sommer=null; if(K.kasse===undefined) K.kasse=null; if(!K.besitz.extra) K.besitz.extra=[]; if(!K.besitz.karton) K.besitz.karton=[]; if(K.kasse){ K.kasse=kasse0(K.kasse); for(const k of ['kauf','klein','extra']) delete K.kasse[k]; } // bis 1.2 waren auch Sachen nur ausgewählt, bezahlt war davon noch nichts

 { const L=K.liga; if(L&&L.raten==null){ L.raten=GW.raten; L.zt=L.block; if(L.los) L.stabVor={...K.stab}; if(K.phase==='block'&&L.nr<LW.spiele) X.an.neu(K); } } // vor 0.10.5: Das Gehalt dieser Saison ist schon ganz gezahlt, die Betreuer auch
 uhren(K); if(!K.meld) nachtrag(K); if(!K.zwei&&K.liga&&K.stab.trainer) zweiter(K); // bis 1.4.0 blieb der zweite Schwerpunkt bei einem Trainer, der mitten in der Saison kam, unerreichbar (K.zwei: einmal gefragt)
 const V=K.vertrag; if(V.gehalt==null){ V.gehalt=rookie(V.pick); V.typ='rookie'; V.huerde=0; V.folge=null; const L=K.liga; if(L){ if(L.notiz) L.notiz=L.notiz.filter(t=>!/verlängert/.test(t)); oeffne(K,V.gehalt*L.jahr,L.jahr>1?'Gehalt aus '+L.jahr+' Saisons':'Gehalt'); if(['nba','vorsaison'].includes(K.phase)&&!K.spiel) K.phase='geld'; } } }

X.gd={AUTO,EXTRA,melde,verkaeuflich,obdach,rate,zahltag,stabPreis,ladbar,laden,ladenZu,sparen,sparStand,probe,fehlt,knapp,GW,STAB,STUFE,GROSS,SCHWACH,ORD,rookie,markt,rolleBei,rang,klasse,staerke,angebote,notangebot,stufeP,sommer,verlaengere,unterschreibe,talente,talentVon,hat,pflicht,oeffne,kosten,frei,waehle,kasseFertig,LACK,raus,preis,budget,rabatt,gehoert,kaufbar,kaufe,lackVon,lackierbar,lackiere,PRIVAT,trage,nutze,verkaufe,erloes,sache,klein,nebenbei,unterhalt,jeBlock,topspiel,physio,gratis,schwaeche,jahreT,dollar,lade};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
