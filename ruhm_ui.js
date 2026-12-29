'use strict';
/* Bildschirme zu Auszeichnungen, Vitrine und Karriereende. Regeln in ruhm.js, Bausteine aus karriere_ui.js (KARH), hängt sich an NBAUI. Jede Funktion heißt wie ihre Phase. */
{
const {tip,tabs,tabKlick,pfeil,punkt:k1,zahlen,seite,zeige,hausZu,G,klick,esc,hex,kar,weiter,sichern}=KARH, R=KARRIERE, A=R.nba, H=R.ruhm, LG=R.lg, RW=H.RW, N=NAMEN, $=i=>document.getElementById(i);
const weg=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); }), farbe=t=>hex(A.team(t).jersey), wer=(K,id)=>id==='ich'?{name:K.spieler.name,team:K.liga.team}:LG.person(K,id);
let gerufen='';
const feiern=(k,t,s='')=>{ if(gerufen===k) return; gerufen=k; Ton.jubel(1.3); Ton.perfekt(); SPIEL.rufe(t,s,'#ffd23f'); };

/* ---------- All-Star-Wahl ---------- */
function allstar(K,c){ const L=K.liga,S=L.as,drin=S.platz<=RW.allstar.n; c=c||A.team(L.team).conf; const kader='<div class="liste kader">'+S[c].map(id=>{ const p=wer(K,id); return `<div class="${id==='ich'?'ich':id==='milo'?'milo':''}"><i style="background:${farbe(p.team)}"></i><span>${esc(p.name)}</span></div>`; }).join('')+'</div>';
 zeige(`<h2>All-Star-Wahl</h2><div class="stand eins wahl"><b>Platz ${S.platz}</b></div><p class="mitte">${drin?'<span class="chip">Du bist dabei</span>':'Die ersten '+RW.allstar.n+' sind dabei'}</p>`+tabs([['O','Osten'],['W','Westen']],c)+kader+G('Weiter','kW'),0,BILDER.bild(drin?'allstar':'bank',K)); if(drin) feiern('as'+L.jahr,'All-Star!'); tabKlick(v=>allstar(K,v)); weg('kW',()=>A.geehrt(K)); }

/* ---------- Dreierwettbewerb ---------- Der Stand wird nach jedem Ball gespeichert. Wer mittendrin schließt, behält die Punkte, darf aber nicht noch einmal ran. */
function dreier(K){ const L=K.liga,D=L.drei,C=A.chronik(K),ziel=Math.max(...D.geg.map(q=>q.n));
 const antreten=()=>{ hausZu(); kar.hidden=true; SPIEL.wett({art:'dreier',ziel:ziel+1,st:werte(K),ruf:['Los!',''],ball:n=>{ D.stand=n; sichern(); },fertig:n=>{ H.dreierFertig(K,n); sichern(); weiter(); }}); };
 if(D.an&&D.ich==null){ if(KAR.szene('wett')) return antreten(); H.dreierFertig(K,D.stand||0); sichern(); } // unterbrochen: weiter beim selben Ball, sonst zählt, was drin war
 if(D.ich==null){ zeige('<h2>Dreierwettbewerb</h2>'+zahlen([[RW.dreier.zeit,'Sekunden'],[25,'Bälle'],[ziel+1,'zum Sieg']])+'<p class="mitte abst"><i class="gold"></i> zählt doppelt</p>'+G('Antreten','kW')+G('Verzichten','kN','leise'),0,BILDER.bild('dreier',K));
  klick('kW',()=>{ D.an=1; D.stand=0; sichern(); antreten(); }); weg('kN',()=>A.geehrt(K)); return; }
 const T=[...D.geg,{id:'ich',name:K.spieler.name,team:L.team,n:D.ich}].sort((a,b)=>b.n-a.n||(b.id==='ich')-(a.id==='ich'));
 zeige(`<h2>Dreierwettbewerb</h2><p class="mitte"><span class="chip">${D.platz===1?'Gewonnen!':'Platz '+D.platz}</span>${D.rek?' <span class="chip">Dein Rekord</span>':''}</p><div class="tab nah">`+T.map((q,i)=>`<div class="${q.id==='ich'?'ich':q.id==='milo'?'milo':''}"><span>${i+1}</span><i style="background:${farbe(q.team)}"></i><span>${esc(q.name)}</span><b>${q.n}</b></div>`).join('')+'</div>'+G('Weiter','kW'),0,BILDER.bild(...D.platz===1?['trophaee',K,'drei']:['dreier',K])); if(D.platz===1) feiern('drei'+L.jahr,'Dreierkönig!'); weg('kW',()=>A.geehrt(K)); }
const werte=K=>{ const w=K.werte; return {lay:w.nah/100,mid:w.mid/100,drei:w.drei/100,drib:w.ball/100,speed:Math.min(.99,(w.ath+(K.altAth||0))/100)}; };

/* Pokalsieg: Übergabe in der eigenen Halle, sofort nach dem Finale */
function pokalsieg(K){ const L=K.liga,n=H.pokale(K).pokal; SPIEL.platz({...KAR.titel(),feier:1,pokal:1}); zeige(`<h2 class="mitte">Pokalsieger!</h2>${n>1?`<p class="unter mitte">Zum ${n}. Mal</p>`:''}<div class="konto mitte"><b>+${R.gd.dollar(R.bl.BW.pokal[1])}</b></div>`+G('Weiter','kW'),1); if(gerufen!=='pokal'+L.jahr){ gerufen='pokal'+L.jahr; Ton.jubel(1.4); Ton.perfekt(); } klick('kW',()=>{ A.geehrt(K); sichern(); SPIEL.menue(); weiter(); }); }

/* ---------- Eine Auszeichnung ---------- */
function ehrung(K){ if(K.liga.ehrNeu[0]==='pokal') return pokalsieg(K); if(/^leg:/.test(K.liga.ehrNeu[0])) return NBAUI.legTop(K); const L=K.liga,k=L.ehrNeu[0],s=k==='fmvp'?L.fin:L.sum,d=q=>s.sp?k1(s.box[q]/s.sp):'–',n=H.pokale(K)[k];
 zeige(`<h2>${H.name(k)}</h2>${n>1?`<p class="unter">Zum ${n}. Mal</p>`:''}`+zahlen(k==='dpoy'?[[d('s'),'Steals'],[d('b'),'Blocks'],[d('r'),'Rebounds']]:[[d('pkt'),'Punkte'],[d('a'),'Assists'],[d('r'),'Rebounds']])+G('Weiter','kW'),0,BILDER.bild('trophaee',K,k)); feiern(k+L.jahr,k==='mvp'||k==='fmvp'?'MVP!':k==='roy'?'Bester Rookie!':'Geschafft!'); weg('kW',()=>A.geehrt(K)); }

/* ---------- Vitrine ---------- */
const leiste=p=>`<div class="ruhm"><div class="bahn"><i class="${p>=RW.hof?'gelb':''}" style="width:${Math.min(100,p/RW.unsterblich*100)}%"></i><u style="left:${RW.hof/RW.unsterblich*100}%"></u></div><div><span class="${p>=RW.hof?'an':''}">Hall of Fame<b>${RW.hof}</b></span><span class="${p>=RW.unsterblich?'an':''}">Unsterblich<b>${RW.unsterblich}</b></span></div></div>`;
function inhalt(K,E){ const V=H.vermaechtnis(K,E),g=A.chronik(K).geschenke; return (V.posten.length?'<div class="liste posten">'+V.posten.map(([n,z,p])=>`<div><b>${z>1&&!/\d/.test(n)?z+'×':''}</b><span>${n}</span><b>${p}</b></div>`).join('')+'</div>':'')+(g&&g.length?'<h3>Geschenke</h3><div class="liste gaben">'+g.map(t=>`<div><i style="background:${farbe(t)}"></i><span>${R.abschied.GESCHENKE[t].replace(/\. .*/,'')}</span></div>`).join('')+'</div>':''); }
const kopf=(K,plus)=>{ const p=H.vermaechtnis(K).punkte; return tip(`<div class="stand eins"><b>${p}${plus>0?`<small>+${plus}</small>`:''}</b></div>`,inhalt(K),'mitte')+leiste(p); };
function vitrine(K){ const L=K.liga; zeige('<h2>Vermächtnis</h2>'+kopf(K,L.vmPlus)+(L.tour?G('Karriere beenden','kE'):G('Ab in den Sommer','kW')+(H.darf(K)?G(H.gipfel(K)?'Als Meister abtreten':'Karriere beenden','kF','leise'):'')),0,BILDER.bild('vitrine',K));
 if(L.tour) weg('kE',()=>H.beende(K)); else weg('kW',()=>H.sommer(K)); if($('kF')) klick('kF',()=>endeFrage(K,()=>H.beende(K),'Zurück',()=>vitrine(K))); }
/* Jetzt aufhören? Mit den Punkten, die es dafür gibt */
function endeFrage(K,ja,nein,zu){ const a=H.aussicht(K); zeige(`<h2>${a.gipfel?'Als Meister abtreten?':'Wirklich aufhören?'}</h2>`+tip(`<div class="stand eins"><b>${a.dann}${a.dann>a.jetzt?`<small>+${a.dann-a.jetzt}</small>`:''}</b></div>`,inhalt(K,a),'mitte')+leiste(a.dann)+G('Karriere beenden','kJ')+G(nein,'kZ','leise'),0,BILDER.bild('vitrine',K)); weg('kJ',ja); klick('kZ',zu); }
/* Scheideweg: die Wahl aus der Szene noch einmal bestätigen */
function scheide(K){ const nein=()=>{ H.entschieden(K,false); sichern(); weiter(); }, ja=()=>H.entschieden(K,true); if(K.merk.scheide==='ende') return endeFrage(K,ja,'Weiterspielen',nein); frage(K,'Letzte Saison?','Danach ist deine Karriere vorbei. Das gilt.','Abschiedstour',ja,nein,'Weiterspielen'); }
/* Reiter nur, wenn es Vorgänger gibt */
const seiteVitrine=(K,zu,neu)=>{ const fam=K.fam||K.erbe,T=an=>tabs([['ich','Ich'],['fam','Familie']],an),hoer=()=>tabKlick(v=>{ if(v==='ich') return seiteVitrine(K,zu); STARTS.familie(K,zu,T('fam')); hoer(); }); zeige('<h2 class="mitI">Vermächtnis'+HINWEIS.knopf('hof')+'</h2>'+(fam?T('ich'):'')+kopf(K)+(K.ende?'':modus(K))+G('Zurück','kW'),0,BILDER.bild('vitrine',K,neu)); klick('kW',zu); if(fam) hoer(); const m=$('kModus'); if(m) for(const b of m.children) b.onclick=()=>{ if(+b.value===(K.legende||0)) return; Ton.klick(); A.schwer(K,+b.value); sichern(); seiteVitrine(K,zu,+b.value); if(+b.value){ setTimeout(()=>{ if(K.legende&&$('kModus')) feiern('leg'+Date.now(),'Legende!'); },GLUT); } }; };
/* Schalter für den Modus „Legende“, gilt ab dem nächsten Spiel */
const GLUT=1250; // so lange läuft das Feuer am Schrank hoch, bis die Krone aufleuchtet (glK in index.html)
const modus=K=>`<div class="modus${K.legende?' an':''}"><b>Modus${HINWEIS.knopf('legende')}</b><div class="stufen" id="kModus" role="group" aria-label="Modus">${['Normal','Legende'].map((t,i)=>`<button value="${i}" aria-pressed="${i===(K.legende||0)}">${t}</button>`).join('')}</div><p><span>${K.legende?`<u>+${Math.round(RW.legende0*100)} % Vermächtnis-Punkte</u><br>für Titel (${H.legPunkte('titel')} statt ${RW.punkte.titel}) und Ehrungen`:'Wie gewohnt'}</span></p></div>`;
/* Rückfrage vor einem Schritt, der gilt */
function frage(K,titel,text,ja,tu,zu,nein='Zurück'){ zeige(`<h2>${titel}</h2><p>${text}</p>`+G(ja,'kJ')+G(nein,'kZ','leise'),0,ZUHAUSE.bild(K)); weg('kJ',tu); klick('kZ',zu); }
const tourFrage=(K,zu)=>frage(K,'Abschiedstour?','Danach ist deine Karriere vorbei. Das gilt.','Ankündigen',()=>H.ankuendigen(K),zu);

/* ---------- Karriereende ---------- */
function keins(K){ zeige('<h2>Kein neuer Vertrag</h2><p>Kein Team ruft mehr an.</p>'+G('Karriere beenden','kW'),0,BILDER.bild('handy',K,'leer')); weg('kW',()=>H.beende(K)); }
function schluss(K){ hausZu(); kar.hidden=true; $('heim').hidden=true; const P=R.platz.bild(K); SPIEL.wett({art:'frei',ort:P.stufe>=3?'flut':'nacht',hof:P,hofO:{nacht:1},st:werte(K),ruf:['Ein letzter Wurf',''],ball(){},fertig:()=>{ H.schlussFertig(K); sichern(); weiter(); }}); }
function legende(K){ const E=K.ende,C=A.chronik(K),zu=()=>legende(K);
 if(!E.gesehen&&(E.art==='hof'||E.art==='unsterblich')){ hausZu(); kar.hidden=true; $('heim').hidden=true; AUFTRITT.an({art:'hof',oben:E.art==='hof'?'Aufnahme':'Hall of Fame',titel:H.ENDEN[E.art],unter:K.spieler.name,bild:KARTE.figur(K),jubel:1},()=>{ E.gesehen=1; sichern(); legende(K); }); return; }
 zeige(KARTE.knopf()+`<h2>${H.ENDEN[E.art]}</h2><p class="unter">${E.gipfel?'<span class="chip">Als Meister abgetreten</span><br>':''}${K.merk.wort?'„'+K.merk.wort+'“':esc(K.spieler.name)}</p>`+zahlen([[C.summe.liga.box.pkt.toLocaleString('de-DE'),'Punkte'],[E.titel,'Titel'],[E.j,'Saisons']])+`<div class="felder"><button data-s="v"><b>${E.punkte}</b>Vermächtnis</button><button data-s="c"><b>${C.momente.length}</b>Momente</button><button data-s="f"><b>${R.starts.familie(K).summe}</b>Familie</button></div>`+G('Weiter als '+esc(R.platz.kindSpieler(K).name),'kW')+G('Hauptmenü','kM','leise'),0,BILDER.bild('legende',K));
 klick('kW',()=>KARH.erben()); klick('kM',()=>KAR.heim()); KARTE.hoer(K,zu); for(const b of kar.querySelectorAll('[data-s]')) b.onclick=()=>{ Ton.klick(); b.dataset.s==='f'?STARTS.familie(K,zu):b.dataset.s==='v'?seiteVitrine(K,zu):NBAUI.seiteChronik(K,'mom',zu); }; if(!E.gesehen){ E.gesehen=1; sichern(); feiern('ende'+K.id,H.ENDEN[E.art]+'!'); } }

Object.assign(NBAUI,{allstar,dreier,ehrung,vitrine,scheide,keins,schluss,legende,tourFrage,seiteVitrine});
}
