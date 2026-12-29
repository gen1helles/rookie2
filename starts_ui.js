'use strict';
/* Bildschirme zu den anderen Starts und zur Familie. Regeln in starts.js, Bausteine aus karriere_ui.js (KARH). STARTS.wahl fragt karriere_ui.js nach „Wer bist du?“, sobald eine Karriere die NBA erreicht hat, wer neu ist, sieht sie nie. STARTS.probe und STARTS.ende gehören zu den Phasen vor der NBA. */
{
const {zahlen,tip,zeige,G,klick,esc,hex,kar,weiter,sichern}=KARH, R=KARRIERE, H=R.starts, PZ=R.platz, $=i=>document.getElementById(i);
const los=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); });

/* ---------- Wie fängst du an? ---------- [Kennung, Name, Jahre des ersten Vertrags, Vorteil, Nachteil] */
const ART=[['','College',3,'Früher Pick möglich','Erst 8 Spiele'],['strasse','Straße',1,'Mehr Ankle Breaker','Schwacher Wurf'],['comeback','Comeback',1,'Ruhig in engen Spielen','Schwaches Knie']];
/* war: Starts, die es schon gab. Vorgewählt ist der erste neue */
function wahl(war,tu,zu,an){ if(an==null) an=(ART.find(a=>!war.includes(a[0]))||ART[0])[0]; const a=ART.find(q=>q[0]===an),S=H.SA[an];
 zeige(`<h2>Wie fängst du an?</h2><div class="stufen drei" id="sW" role="group" aria-label="Start">${ART.map(q=>`<button value="${q[0]}" aria-pressed="${q[0]===an}">${q[1]}</button>`).join('')}</div>`+zahlen([[S?S.alter:19,'Alter'],[Math.floor(R.gesamt(S?S.werte:R.START)),'Gesamt'],[a[2],a[2]>1?'Jahre Vertrag':'Jahr Vertrag']])+`<div class="folgen mittig"><span>${a[3]}</span><span class="minus">${a[4]}</span></div>`+G('Los geht’s','kW')+G('Zurück','kZ','leise'),1);
 for(const b of $('sW').children) b.onclick=()=>{ if(b.value===an) return; Ton.klick(); wahl(war,tu,zu,b.value); }; klick('kW',()=>tu(an)); klick('kZ',zu); }

/* ---------- Drei Spiele auf dem Freiplatz ---------- */
const sicht=(K,o={})=>({ort:'frei',k:H.koepfe(K),geg:H.farben(K),hof:PZ.bild(K),hofO:{},...o}), punkte=(K,neu)=>`<div class="pkte">${[0,1,2].map(i=>{ const e=K.probe.erg[i]; return `<i class="${e?e[0]>e[1]?'s':'n':''}"></i>`; }).join('')}</div>`;
const crew={
 karte(K,Q){ const g=H.gegner(K); SPIEL.platz(sicht(K)); zeige(`<h2>Spiel ${Q.nr+1} von 3</h2><div class="karte" style="border-color:${hex(H.farben(K).jersey)}"><b>${esc(g.name)}<i>${g.kann}</i></b></div>`+punkte(K)+G('Check Ball','kW'),1,''); los('kW',()=>H.los(K)); },
 spiel(K,Q){ const s=sicht(K); kar.hidden=true; KARH.hausZu(); $('heim').hidden=true; SPIEL.turnier({S:Q,ziel:PZ.PW.ziel,ort:s.ort,hof:s.hof,hofO:s.hofO,params:()=>H.params(K),koepfe:()=>H.koepfe(K),team:()=>H.farben(K),live(){ if(H.live(K)) sichern(); },korb(wir,pts){ const n=H.korb(K,wir,pts); sichern(); return n; },weiter(o,side,foul,bonus){ H.weiterSpiel(K,o,side,foul,bonus); sichern(); return Q.st!=='spiel'; },fertig:weiter}); },
 ergebnis(K,Q){ const e=Q.erg[Q.nr]; SPIEL.platz(sicht(K,{feier:e[0]>e[1]})); zeige(`<h2>${e[0]>e[1]?'Gewonnen!':'Verloren'}</h2><div class="stand eins"><b>${e[0]}:${e[1]}</b></div>`+punkte(K)+G('Weiter','kW'),1,''); klick('kW',()=>{ H.naechstes(K); R.weiter(K); sichern(); SPIEL.menue(); weiter(); }); }};

/* ---------- Probetraining ---------- Nach jedem Ball gespeichert, wer mittendrin schließt, macht beim selben Ball weiter */
const ZIEL=15;
function wurf(K,Q){ const w=K.werte,an=()=>{ KARH.hausZu(); kar.hidden=true; $('heim').hidden=true; SPIEL.wett({art:'dreier',ziel:ZIEL,st:{lay:w.nah/100,mid:w.mid/100,drei:w.drei/100,drib:w.ball/100,speed:w.ath/100},ruf:['Los!',''],ball:n=>{ Q.stand=n; sichern(); },fertig:n=>{ H.geworfen(K,n); R.weiter(K); sichern(); SPIEL.menue(); weiter(); }}); };
 if(Q.st==='an'){ if(KAR.szene('wett')) return an(); H.geworfen(K,Q.stand||0); R.weiter(K); sichern(); return weiter(); }
 SPIEL.platz({...KAR.titel(),solo:1}); zeige('<h2>Probetraining</h2>'+zahlen([[60,'Sekunden'],[25,'Bälle'],[ZIEL,'Ziel']])+'<p class="mitte abst"><i class="gold"></i> zählt doppelt</p>'+G('Antreten','kW'),1,''); klick('kW',()=>{ Q.st='an'; Q.stand=0; sichern(); an(); }); }
const probe=K=>{ const Q=K.probe; Q.art==='wurf'?wurf(K,Q):crew[Q.st](K,Q); };

/* ---------- Der erste Vertrag ---------- */
function ende(K){ const n=K.nba,Q=K.probe,str=K.her==='strasse'; if(!Q.gross){ KARH.hausZu(); kar.hidden=true; $('heim').hidden=true; AUFTRITT.an({art:'draft',oben:str?'Ohne College':'Wieder da',titel:'NBA!',unter:n.team,farbe:hex(n.farbe),bild:KARTE.figur(K,{geste:'arme'}),jubel:1.4},()=>{ Q.gross=1; sichern(); ende(K); }); return; }
 zeige(`<h2>${esc(K.spieler.name)}</h2><div class="karte" style="border-color:${hex(n.farbe)}"><b>${n.team}</b><span>1 Jahr Vertrag</span></div>`+zahlen([str?[H.siege(K)+'/3','Siege']:[Q.n,'Punkte'],[n.coach,'Vertrauen'],[Math.floor(R.gesamt(K.werte)),'Gesamt']])+G('In die NBA','kW'),0,BILDER.bild('neueHalle',K)); los('kW',()=>R.nba.antritt(K)); }

/* ---------- Familie ---------- Alle Generationen, die jüngste oben. kopf: Reiter aus ruhm_ui.js */
function familie(K,zu,kopf=''){ const F=H.familie(K),z=F.ziel,E=R.ruhm.ENDEN,HER={strasse:'Straße',comeback:'Comeback'}, reihe=(q,ich)=>`<div class="${ich?'ich':''}"><i style="background:${q.team?hex(R.nba.team(q.team).jersey):'#ffd23f'}"></i><span>${esc(q.name)} #${esc(q.num)} <small>${[E[q.art],HER[q.her]].filter(Boolean).join(' · ')}</small></span><b>${q.punkte}</b></div>`;
 zeige('<h2>Familie</h2>'+kopf+`<div class="stand eins"><b>${F.summe}</b></div><p class="mitte"><span class="chip">${F.stufe}</span></p>`+(z?`<div class="balken"><div><b>${z[1]}</b><span>${F.summe}/${z[0]}</span></div><div class="bahn"><i style="width:${Math.min(100,(F.summe-F.von)/(z[0]-F.von)*100)}%"></i></div></div>`:'')+'<div class="liste">'+[reihe({name:K.spieler.name,num:K.spieler.num,team:K.ende?K.ende.team:K.liga.team,her:K.her,art:K.ende&&K.ende.art,punkte:F.ich},1),...[...F.leute].reverse().map(q=>reihe(q))].join('')+'</div>'+G('Zurück','kW'),0,BILDER.bild('vitrine',K)); klick('kW',zu); }
window.STARTS={wahl,probe,ende,familie,ART};
}
