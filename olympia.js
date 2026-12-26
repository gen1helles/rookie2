'use strict';
/* Olümpia, ohne Grafik: alle vier Jahre im Sommer drei Spiele fürs Land. Länder, Aufgebote, Flaggen, Nominierung, Spielplan, Stärken, Abschluss. Erweitert nba.js. Bildschirme: olympia_ui.js, Test der Siegquoten: dev/olympia_test.js.
   K.oly bleibt für immer: {land, teil:[{j,land,platz,sp,pkt,a,r,gast}], nach: alte Karriere, holt das Turnier im nächsten Sommer nach}. Zu welchem Land man gehört, steht mit der ersten Zusage fest und hängt nie am Verein.
   L.ol ist das Turnier dieses Sommers: st = wahl (Länderliste), frage (Nominierung), karte (vor dem Spiel), spiel, ehrung, aus, fertig. nr = Runde (0 bis 3, 3 = Spiel um Bronze), g = Gegner, erg = Ergebnisse. an(K): Solange es läuft, kommen Gegner, Trikot, Halle und Abschluss von hier.
   Länder haben dieselbe Form wie team(id) in nba.js, ihre Kennung beginnt mit o_. Sie stehen nie in A.IDS, sonst spielten sie in der Liga mit. L.team bleibt immer der Verein. Überraschungen stehen in story_olympia.js. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, TEAMS=node?require('./gegner.js').TEAMS:G.TEAMS, A=X.nba;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)], misch=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* ---------- Stellwerte ---------- Reihenfolge der Klassen: Favorit, stark, Außenseiter */
const OW={alle:4,en:85,absage:-3,
 ab:[75,68,60],                                                       // Gesamtwert der letzten Saison für die Nominierung; zum Favoriten kommt man auch als All-Star
 r:[[4,14,15],[12,25,20],[17,31,23]], lvl:[[.6,.71,.73],[.65,.76,.78],[.74,.83,.83]],  // Gegner je Klasse des eigenen Landes und Runde (Viertelfinale, Halbfinale, Finale): Teamstärke gegenüber der eigenen im Zeitraffer, Stärke auf dem Feld
 wert:{ab:80,r:.25,lvl:.004,max:10},                                  // je Punkt eigener Gesamtwert über ab werden die Gegner stärker, darunter schwächer: Das zweite Olümpia ist so schwer wie das erste
 sq:[.094,.1,.106], guete:[.72,.62,.5],                               // Anteil der eigenen Würfe; Zusammenspiel je Klasse
 zone:{p:.5,max:2},                                                   // so oft spielt ein Gegner Zone, in höchstens so vielen Spielen
 sieger:.17, rivale:.85,                                              // Spiele der anderen: Vorteil je Klasse; so sicher gewinnt der stärkste Gegner auf der anderen Seite des Spielplans
 lohn:{1:{v:10,image:6},2:{v:5,image:3},3:{v:3,image:2}}};
const RUNDE=['Viertelfinale','Halbfinale','Finale','Spiel um Bronze'], MED={1:'Gold',2:'Silber',3:'Bronze'}, KLASSE=['Favorit','stark','Außenseiter'];
/* Gastgeber im Wechsel: Farben und Form der Halle (atmo.js) */
const GAST=[{name:'Pariss',jersey:0x3a4fc4,shorts:0xe0567a,num:'#ffffff',form:'133'},{name:'Lost Angeles',jersey:0x1fa0a8,shorts:0xf08a3c,num:'#ffffff',form:'030'},{name:'Brisbähn',jersey:0x1f7a5a,shorts:0xf2b832,num:'#ffffff',form:'323'},{name:'Tokioh',jersey:0xc8324a,shorts:0x3b2f7a,num:'#ffffff',form:'144'}].map((g,i)=>({...g,id:'og_'+i,kurz:g.name}));

/* ---------- Flaggen ---------- Liste von Flächen [Farbe, Pfad] auf 60 mal 40, für SVG und Leinwand */
const R=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}z`, quer=(...F)=>F.map((f,i)=>[f,R(0,i*40/F.length,60,40/F.length)]), hoch=(...F)=>F.map((f,i)=>[f,R(i*60/F.length,0,60/F.length,40)]);
const stern=(x,y,r,n=5,k=.42)=>'M'+Array.from({length:n*2},(_,i)=>{ const a=-Math.PI/2+i*Math.PI/n,q=i%2?r*k:r; return (x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1); }).join('L')+'z';
const FLAGGE={
 USA:[['#f4f4f8',R(0,0,60,40)],['#d02c3c',[0,1,2,3,4,5,6].map(i=>R(0,i*40/6.5,60,40/13)).join('')],['#2a3f8f',R(0,0,27,21.5)],['#ffffff',[0,1,2].map(j=>[0,1,2,3].map(i=>stern(4+i*6.300,4+j*6.700,2.200)).join('')).join('')]],
 SRB:[...quer('#d02c3c','#2a4fa0','#f4f4f8'),['#ffffff','M14 9h12v13c0 5-3 8-6 9c-3-1-6-4-6-9z'],['#d02c3c','M15.500 10.500h9v11c0 4-2 6.500-4.500 7.500c-2.500-1-4.500-3.500-4.500-7.500z'],['#ffffff','M19 12h2v5h3v2h-3v6h-2v-6h-3v-2h3z']],
 FRA:hoch('#2a4fa0','#f4f4f8','#e0393e'),
 CAN:[['#f4f4f8',R(0,0,60,40)],['#d8232f',R(0,0,15,40)+R(45,0,15,40)+'M30 6L32.500 11L35.500 9.500L34.500 16.500L38 13.500L39 16L43 15.500L41.500 19.500L43.500 21L36.500 26.500L37 29L31 28L31.300 34H28.700L29 28L23 29L23.500 26.500L16.500 21L18.500 19.500L17 15.500L21 16L22 13.500L25.500 16.500L24.500 9.500L27.500 11z']],
 GER:quer('#1d1a24','#d8263a','#ffc82e'),
 GRE:[['#f4f4f8',R(0,0,60,40)],['#2f7fd8',[0,2,4,6,8].map(i=>R(0,i*40/9,60,40/9)).join('')+R(0,0,22.200,22.200)],['#ffffff',R(8.900,0,4.400,22.200)+R(0,8.900,22.200,4.400)]],
 SLO:[...quer('#f4f4f8','#2a55c0','#e0393e'),['#e0393e','M9 6h13v12c0 5-3 8-6.500 9.500C12 26 9 23 9 18z'],['#2a55c0','M10.200 7h10.600v11c0 4.500-2.500 7-5.300 8.200c-2.800-1.200-5.300-3.700-5.300-8.200z'],['#ffffff','M10.800 20L13.300 15.500L14.400 17L15.500 12.500L16.600 17L17.700 15.500L20.200 20C19.500 23 17.500 25 15.500 26C13.500 25 11.500 23 10.800 20z']],
 AUS:[['#24347f',R(0,0,60,40)],['#ffffff','M0 0h4l24 16v4h-4L0 4zM28 0h-4L0 16v4h4L28 4z'+R(11,0,6,20)+R(0,7,28,6)],['#d8232f',R(12.500,0,3,20)+R(0,8.500,28,3)],['#ffffff',stern(14,30,5.500,7,.45)+stern(46,7,3.200,7,.45)+stern(46,33,3.600,7,.45)+stern(39,18,3.200,7,.45)+stern(53,15,3.200,7,.45)+stern(49,22,1.800)]],
 LTU:quer('#f7bf26','#1f8a4a','#c8283a'),
 FIN:[['#f4f4f8',R(0,0,60,40)],['#2350a8',R(16,0,10,40)+R(0,15,60,10)]]};

/* ---------- Länder ---------- auf = Aufstellung als Gegner: zwei Guards, Center, zwei Flügel. Kürzel mit Großbuchstaben sind Stars der Liga (sterne.js), neu steht nur hier, Zahlen sind Rollenspieler: [Name, Nummer, Haut, Frisur, Haarfarbe] */
const NEU={wag:{name:'Franz Wagenheber',pos:'f',s:8,num:'22',stil:'wucht',look:{skin:0xf0c19a,hair:'iro',hairCol:0x7a3b20,shoe:0xffffff}}}, D=0x241a1a, BR=0x7a3b20, RO=0xb5532a, BL=0xd9a441;
const LAENDER=[
 {k:'USA',name:'USA',kl:0,jersey:0x24408f,shorts:0xf2f4ff,num:'#ffffff',stil:'fast',coach:'Steve Kehrtwende',auf:['GSW','MIN',0,'BOS',1],rollen:[['Buddy Bankdrück','13',0x7d4c31,'glatze',D],['Chip Dribbleton','8',0xc98658,'band',D],['Hank Ersatzbank','14',0xf0c19a,'iro',BL]]},
 {k:'SRB',name:'Serbien',kl:0,jersey:0xc62f3f,shorts:0x24408f,num:'#ffffff',stil:'hooks',tm:{ruhe:1.2},coach:'Svetislav Pesto',auf:[0,1,'DEN',2,3],rollen:[['Vasilje Mikrowitsch','22',0xf0c19a,'iro',D],['Bogdan Bogenwurf','13',0xf0c19a,'glatze',D],['Nemanja Blockovic','9',0xe0aa7d,'band',BR],['Dejan Dreierovic','30',0xf0c19a,'dutt',D]]},
 {k:'FRA',name:'Frankreich',kl:0,zone:'turm',jersey:0x2a55c8,shorts:0xf2f4ff,num:'#ffffff',stil:'wall',coach:'Vincent Coupé',auf:[0,1,'SAS',2,3],rollen:[['Evan Fourniture','10',0xe0aa7d,'band',D],['Nando de Kolossal','12',0xf0c19a,'glatze',BR],['Nico Baguettum','5',0x8a5638,'glatze',D],['Rudi Gobärt','27',0x7d4c31,'dutt',BL]]},
 {k:'CAN',name:'Kanada',kl:1,jersey:0xd8232f,shorts:0x26242e,num:'#ffffff',stil:'pick',coach:'Jordi Fernandel',auf:['OKC',0,1,2,3],rollen:[['Jamal Murmel','27',0x8a5638,'band',D],['Kelly Ohlinchen','13',0xf0c19a,'zopf',BR],['Dillon Brookser','24',0x7d4c31,'iro',BL],['R.J. Barretto','9',0x8a5638,'afro',D]]},
 {k:'GER',name:'Deutschland',kl:1,jersey:0x26242e,shorts:0xd8263a,num:'#ffd23f',stil:'hooks',coach:'Alex Mumpitz',auf:[0,1,2,'wag',3],rollen:[['Dennis Schröderich','17',0x8a5638,'iro',BL],['Andi Obstler','42',0xf0c19a,'band',BR],['Mo Wagenheber','13',0xf0c19a,'zopf',BR],['Johannes Viertelmann','7',0xf0c19a,'glatze',BL]]},
 {k:'GRE',name:'Griechenland',kl:1,jersey:0x2f86d8,shorts:0xf2f4ff,num:'#ffffff',stil:'bull',coach:'Vassilis Spanakopoulos',auf:[0,1,2,'MIL',3],rollen:[['Nikos Kalamaris','33',0xe0aa7d,'band',D],['Kostas Sloukiosk','11',0xe0aa7d,'iro',D],['Georgios Gyropoulos','8',0xf0c19a,'dutt',D],['Kostas Papanikolausi','16',0xe0aa7d,'glatze',BR]]},
 {k:'SLO',name:'Slowenien',kl:1,jersey:0xeef2ff,shorts:0x2a62d8,num:'#2a55c0',stil:'rain',coach:'Alex Sekundlich',auf:['LAL',0,1,2,3],rollen:[['Klemen Prellplatz','18',0xf0c19a,'band',BR],['Mike Tobiasch','25',0x7d4c31,'glatze',D],['Vlatko Tschatschatschar','31',0xf0c19a,'zopf',D],['Zoran Dragonball','30',0xf0c19a,'iro',RO]]},
 {k:'AUS',name:'Australien',kl:2,jersey:0xf2c230,shorts:0x1f6a45,num:'#1f5a3a',stil:'fast',coach:'Brian Gorschan',auf:['CHI',0,1,2,3],rollen:[['Patti Millisekunde','8',0x8a5638,'zopf',D],['Jock Landebahn','34',0xf0c19a,'dutt',BL],['Joe Inglesias','7',0xf0c19a,'glatze',BR],['Dante Exempel','1',0x8a5638,'afro',D]]},
 {k:'LTU',name:'Litauen',kl:2,zone:'rein',jersey:0x1f8a4a,shorts:0xf2c230,num:'#ffffff',stil:'bull',coach:'Rimas Kurzinaitis',auf:[0,1,'SAC',2,3],rollen:[['Rokas Jockeybaitis','31',0xf0c19a,'band',BR],['Marius Grigolänsch','40',0xf0c19a,'glatze',D],['Ignas Brasdreipunkt','6',0xe0aa7d,'iro',BL],['Jonas Balancschunas','17',0xf0c19a,'dutt',RO]]},
 {k:'FIN',name:'Finnland',kl:2,jersey:0x3a78c8,shorts:0xf2f4ff,num:'#ffffff',stil:'rain',coach:'Lassi Tuovielen',auf:[0,1,2,'UTA',3],rollen:[['Sasu Saunin','9',0xf0c19a,'zopf',BL],['Edon Maxhitzig','18',0xe0aa7d,'band',D],['Alex Elchinen','42',0xf0c19a,'glatze',BL],['Mikael Jantunnel','20',0xf0c19a,'iro',BL]]}].map(l=>({...l,id:'o_'+l.k}));
const land=id=>LAENDER.find(l=>l.id===id), istLand=id=>typeof id==='string'&&id.startsWith('o_'), starVon=k=>NEU[k]||X.st.stern(k), figur=q=>typeof q==='number'?null:q;
const spieler=(l,q)=>{ if(typeof q!=='number'){ const s=starVon(q); return {star:1,name:s.name,s:s.s,stil:s.stil,look:{...s.look,num:s.num}}; } const [name,num,skin,hair,hairCol]=l.rollen[q]; return {star:0,name,s:5,stil:null,look:{skin,hair,hairCol,shoe:0xffffff,num}}; };
/* Die fünf eines Landes, Platz 0 bis 4 wie in sim.js. eigen: Platz 0 bist du, ein Star von dort rückt weiter */
function fuenf(id,eigen){ const l=land(id),a=[...l.auf]; if(eigen&&figur(a[0])){ if(figur(a[1])) a[4]=a[1]; a[1]=a[0]; } return a.map((q,i)=>eigen&&!i?null:spieler(l,q)); }
/* Der erste Star, mit seinem Platz auf dem Feld */
const star=(id,eigen)=>{ const F=fuenf(id,eigen),i=F.findIndex(p=>p&&p.star); return {i,...F[i]}; };
const CACHE={}, team=id=>CACHE[id]||(CACHE[id]=(()=>{ const g=GAST.find(q=>q.id===id); if(g) return g; const l=land(id),S=l.auf.filter(figur); return {id,land:1,name:l.name,kurz:l.name,jersey:l.jersey,shorts:l.shorts,num:l.num,conf:'O',stil:l.stil,coach:l.coach,text:'',get star(){ const s=starVon(S[0]); return {...s,look:{...s.look,num:s.num}}; }}; })());

/* ---------- Nominierung ---------- */
const von=K=>K.oly||(K.oly={teil:[]});
const letzte=K=>{ const S=A.chronik(K).saisons; return S[S.length-1]; };
/* Holt dich dieses Land? Es zählt die letzte Saison */
function ruft(K,l){ const e=letzte(K); return !!e&&(e.ges>=OW.ab[l.kl]||l.kl===0&&!!(e.ehren&&e.ehren.as)); }
const waehlbar=K=>LAENDER.filter(l=>(!von(K).land||von(K).land===l.id)&&ruft(K,l));
const dran=K=>K.liga.jahr>=OW.alle&&(K.liga.jahr%OW.alle===0||!!von(K).nach);

/* ---------- Ablauf im Sommer ---------- Aus schritt() in platz.js, vor dem Freiplatz-Turnier. beginne einmal je Sommer, schritt = true, solange es etwas zu zeigen gibt */
function beginne(K){ const L=K.liga; if(L.ol||!dran(K)) return; delete von(K).nach; if(!waehlbar(K).length) return; L.ol=von(K).land?{st:'frage',land:von(K).land}:{st:'wahl',land:null}; }
function schritt(K){ const T=K.liga.ol; if(!T||T.st==='fertig'&&!K.szenen.length) return false; K.phase=K.szenen.length&&T.st!=='ehrung'?'szene':'olympia'; return true; } // Die Siegerehrung kommt vor der Szene danach
function waehle(K,id){ const T=K.liga.ol; if(!T||T.st!=='wahl'&&T.st!=='frage'||von(K).land||!waehlbar(K).some(l=>l.id===id)) return; T.land=id; T.st='frage'; }
const zurueck=K=>{ const T=K.liga.ol; if(T.st==='frage'&&!von(K).land){ T.st='wahl'; T.land=null; } };
function antwort(K,ja){ const L=K.liga,T=L.ol; if(!T||T.st!=='frage') return; if(!ja){ T.st='fertig'; K.image=clamp(K.image+OW.absage,0,100); return; }
 const O=von(K); O.land=T.land; L.en=OW.en; if(L.tu) L.tu.st='fertig'; Object.assign(T,{an:1,st:'karte',nr:0,erg:[],sum:{sp:0,pkt:0,a:0,r:0},zn:0,gast:(Math.floor(L.jahr/OW.alle)+3)%GAST.length}); if(X.olyS&&!K.probe) X.olyS.antritt(K,T); lose(K,T); setze(K,T); if(X.olyS) K.szenen=X.olyS.ankunft(K,T); }
/* Testansicht: Turnier für ein Land dieser Klasse, K ist eine Kopie */
function test(K,c){ const l=pick(LAENDER.filter(l=>l.kl===c)); K.probe=1; K.oly={teil:[],land:l.id}; K.szenen=[]; K.liga.so=2; K.liga.tu={st:'fertig'}; K.liga.ol={st:'frage',land:l.id}; antwort(K,1); K.phase='olympia'; }
/* Siegerehrung: Wer steht auf Platz 1 bis 3? Dazu die eigenen Mitspieler */
function podest(K){ const T=K.liga.ol,p=T.platz,o=p===1?{2:T.fin,3:T.bro}:p===2?{1:T.fin,3:T.bro}:{1:T.fin,2:T.hf[0]}, q=(id,s)=>({look:s.look,team:id}); o[p]=T.land; const auf={}; for(const i of [1,2,3]) if(i!==p) auf[i]=q(o[i],X.olyS&&X.olyS.drueben(K,o[i])||star(o[i])); const F=elf(K,1); return {land:o,auf,mit:[F[4],F[star(T.land,1).i===4?3:star(T.land,1).i]].map(s=>s.look)}; }
/* Flagge auf eine Leinwand, b = Breite, die Höhe ist zwei Drittel davon */
function male(g,k,x,y,b){ g.save(); g.translate(x,y); g.scale(b/60,b/60); g.beginPath(); g.rect(0,0,60,40); g.clip(); for(const [f,d] of FLAGGE[k]){ g.fillStyle=f; g.fill(new Path2D(d)); } g.restore(); }
/* Acht Länder. Die USA sind immer dabei, der stärkste andere Favorit steht auf der anderen Seite des Spielplans */
function lose(K,T){ const ich=T.land,rest=LAENDER.filter(l=>l.id!==ich),F=misch(rest.filter(l=>l.kl===0)), r=T.riv||(ich==='o_USA'?F[0].id:'o_USA'), fav=F.filter(l=>l.id!==r).map(l=>l.id), klein=misch(rest.filter(l=>l.kl&&l.id!==r).map(l=>l.id));
 const halb=fav.shift(), v=klein.shift(), w=klein.shift(), y=[...fav,...klein]; T.riv=r; T.baum=[[ich,v],[halb||y.shift(),w],[r,y.pop()],[y.shift(),y.shift()]]; }
const kl=id=>land(id).kl, sieger=(T,[a,b])=>{ if(a===T.riv||b===T.riv) return Math.random()<(T.fest?1:OW.rivale)?T.riv:a===T.riv?b:a; return Math.random()<.5+(kl(b)-kl(a))*OW.sieger?a:b; };
/* Gegner der laufenden Runde und ob er Zone spielt */
function setze(K,T){ const l=land(T.g=T.nr===0?T.baum[0][1]:T.nr===1?T.hf[0]:T.nr===2?T.fin:T.bro); T.zo=T.zn<OW.zone.max&&(l.zone||Math.random()<OW.zone.p&&pick(['rein','breit','spaet','falle']))||''; if(T.zo) T.zn++; }
const an=K=>!!(K&&K.liga&&K.liga.ol&&K.liga.ol.an), spielt=K=>an(K)&&(K.liga.ol.st==='karte'||K.liga.ol.st==='spiel');

/* ---------- Ein Spiel ---------- gleiche Form wie plan, params, koepfe und start in nba.js */
function plan(K){ X.st.aktiv(K); const L=K.liga,T=L.ol,c=kl(T.land),n=Math.min(2,T.nr),W=OW.wert,d=clamp(X.gesamt(K.werte)-W.ab,-W.max,W.max),S=star(T.g),E=star(T.land,1),D=X.olyS&&X.olyS.drueben(K,T.g), co={i:E.i,s:E.s,name:E.name,schnitt:A.klasse(E.s),p:A.klasse(E.s)/A.LW.co.team,kraft:0,quote:quote(E.s)};
 return {nba:1,oly:1,g:T.g,lvl:clamp(OW.lvl[c][n]+d*W.lvl,.1,.95),r:50+OW.r[c][n]+d*W.r,ich:50,sq:OW.sq[c],top:'Olümpia',milo:!!D,ex:false,co,mi:D?0:S.i,mq:.1+S.s*.013,star:D||S,mitW:0,kalt:0}; }
const quote=s=>(s-A.LW.co.ab)*A.LW.co.quote;
const elf=(K,eigen)=>{ const T=K.liga.ol,F=fuenf(eigen?T.land:T.g,eigen),S=X.olyS; if(S){ const q=eigen?S.fuenfter(K):S.drueben(K,T.g); if(q){ if(!eigen&&F[0].star){ if(F[1].star) F[4]=F[1]; F[1]=F[0]; } F[eigen?4:0]=q; } } return F; };
function koepfe(K){ const A1=elf(K,1),B1=elf(K,0),A={},B={},n=K.spieler.num; A1.forEach((p,i)=>{ if(p) A[i]={...p.look,num:p.look.num===n?String((+n+1)%100):p.look.num}; }); B1.forEach((p,i)=>{ B[i]=p.look; }); return {A,B,F:X.sh.traeger(K)}; }
function params(K){ X.st.aktiv(K); const T=K.liga.ol,p=plan(K),w=K.werte,z=k=>w[k]/100,l=land(p.g),c=kl(T.land),W=A.LW,plus={},mit={},stil={},stilA={}; elf(K,0).forEach((q,i)=>{ if(q.star){ plus[i]=q.plus??W.star[0]+q.s*W.star[1]; stil[i]=q.stil; } }); elf(K,1).forEach((q,i)=>{ if(q&&q.star){ const v=quote(q.s); mit[i]={lay:v,mid:v,drei:v,...q.tr}; stilA[i]=q.stil; } });
 return {ort:'halle',n:5,tm:{...TEAMS.find(t=>t.id===l.stil).tm,...l.tm},lvl:p.lvl,plus,mit,tq:OW.guete[l.kl],stil,stilA,anks:K.spiel?K.spiel.box.k:0,gr:X.ruhm.erfahrung(K),knick:1,anp:null,wir:{spiel:.25,block:.25,q:OW.guete[c],wurf:.03-c*.02,def:.08-c*.06},
  st:{lay:z('nah'),mid:z('mid'),drei:z('drei'),drib:z('ball'),speed:Math.min(.99,z('ath')+(K.altAth||0)/100),pas:z('pass'),def:z('def'),reb:z('reb')}}; }
function start(K){ const T=K.liga.ol; if(T.st!=='karte') return; T.st='spiel'; K.phase='spiel'; const S=K.spiel=A.neuS({top:'Olümpia',rolle:'Star',soll:36,zeiten:[0,13,25,38],n:3,plan:[3,3,3,3]}); S.oly=1; A.einwurf(S); X.vor(K,0); S.karte={titel:'Tip-Off'}; }
/* Statt abpfiff in nba.js: Nichts davon zählt für Saison, Karriere, Bestenlisten oder Rekorde. Keine Verletzung, keine Energie */
function abpfiff(K,S,r){ const T=K.liga.ol,b=S.box,p=plan(K),nr=T.nr,sw=S.crunch&&r.sieg&&S.sw&&S.m-S.g<=3?1:0; T.sum.sp++; for(const k of ['pkt','a','r']) T.sum[k]+=b[k]; T.erg.push([p.g,S.m,S.g,nr,b.pkt]);
 K.bericht={nba:1,oly:1,g:p.g,m:S.m,gg:S.g,ot:S.ot?1:0,note:r.note,box:b,min:Math.round(S.soll),vl:r.vl,plus:[],warum:[],sw,rek:null,duell:S.milo,wer:p.star.name,co:p.co?[p.co.name,S.co||0,0]:null,neu:sw?['Siegwurf!']:[],hinweis:'',top:p.top,runde:RUNDE[nr]}; if(X.olyS) X.olyS.nachSpiel(K,T,S);
 K.spiel=null; K.phase='bericht'; K.szenen=[]; naechste(K,T,r.sieg); }
/* Halbfinale verloren: Spiel um Bronze */
function naechste(K,T,sieg){ const B=T.baum; T.st='karte'; if(T.nr===0){ if(!sieg) return schluss(K,T,5); T.hf=[sieger(T,B[1]),sieger(T,B[2]),sieger(T,B[3])]; T.nr=1; }
 else if(T.nr===1){ const w=sieger(T,[T.hf[1],T.hf[2]]); T.fin=w; T.bro=w===T.hf[1]?T.hf[2]:T.hf[1]; T.nr=sieg?2:3; } else return schluss(K,T,T.nr===2?sieg?1:2:sieg?3:4); setze(K,T); if(X.olyS) K.szenen=X.olyS.vorSpiel(K,T); }
const platzText=p=>MED[p]||(p===4?'Platz 4':'Viertelfinale');
function schluss(K,T,platz){ const s=T.sum,q=OW.lohn[platz],jeP=Math.round(s.pkt/Math.max(1,s.sp)); T.platz=platz; T.st=q?'ehrung':'aus'; von(K).teil.push({j:K.liga.jahr,land:T.land,platz,sp:s.sp,pkt:s.pkt,a:s.a,r:s.r,gast:T.gast,weg:T.erg.map(e=>e.slice(0,4))}); if(q) K.image=clamp(K.image+q.image,0,100); A.moment(K,'olympia','Olümpia: '+platzText(platz)+', '+jeP+(jeP===1?' Punkt':' Punkte')+' je Spiel',platz,T.land); if(X.olyS) K.szenen=X.olyS.ende(K,T); }
/* Nach der Siegerehrung oder dem Aus: zurück in den Sommer des Vereins */
function fertig(K){ const T=K.liga.ol; if(T.st!=='ehrung'&&T.st!=='aus') return; T.st='fertig'; T.an=0; }

/* ---------- Was bleibt ---------- */
const medaillen=K=>{ const Z={1:0,2:0,3:0}; for(const t of (K.oly&&K.oly.teil)||[]) if(Z[t.platz]!=null) Z[t.platz]++; return Z; };
const posten=K=>{ const Z=medaillen(K); return [1,2,3].filter(p=>Z[p]).map(p=>['Olümpia-'+MED[p],Z[p],Z[p]*OW.lohn[p].v]); };
/* Farbe der besten Medaille (1 bis 3) für die Wand zu Hause, und die frische um den Hals bis zum ersten Saisonspiel */
const beste=K=>{ const Z=medaillen(K); return Z[1]?1:Z[2]?2:Z[3]?3:0; }, umHals=K=>{ const L=K.liga,T=L&&L.ol; return T&&T.st==='fertig'&&T.platz&&T.platz<=3&&!L.nr&&!L.po&&!L.fertig?T.platz:0; };
const jahr=(K,j)=>((K.oly&&K.oly.teil)||[]).find(t=>t.j===j);

/* ---------- Halle (atmo.js) ---------- neutral, die Hälfte trägt deine Farben. fahnen: Flaggen im Publikum, abwechselnd dein Land und der Gegner */
function halle(K){ const T=K.liga.ol,l=land(T.land),g=land(T.g),t=GAST[T.gast],fin=T.nr===2,nr='#'+K.spieler.num,r=T.st==='ehrung'; return {t,form:t.form,heim:1,oly:1,stufe:fin||r?3:2,voll:1,mein:.45,mt:{jersey:l.jersey,num:l.num},nr:K.spieler.num,schild:[[l.name.toUpperCase(),0],[g.name.toUpperCase(),5],[nr,1],['LAUT!',4],['♥ '+nr,2],[g.name.toUpperCase(),4]],worte:['OLÜMPIA'],gold:fin||r?1:0,titel:[],dach:null,fahnen:[l.k,r?l.k:g.k],name:K.spieler.name}; }

/* Alte Karrieren ab der vierten Saison bekommen das Turnier einmal im nächsten Sommer, danach gilt der normale Rhythmus */
function lade(K){ const L=K.liga; if(!K.oly){ K.oly={teil:[]}; if(L&&!K.ende&&L.jahr>=OW.alle&&(L.jahr%OW.alle||(L.so||0)>1||L.los)) K.oly.nach=1; } }
X.oly={OW,RUNDE,MED,KLASSE,GAST,FLAGGE,LAENDER,land,istLand,test,podest,male,team,fuenf,star,spieler,ruft,waehlbar,dran,beginne,schritt,waehle,zurueck,antwort,an,spielt,plan,elf,koepfe,params,start,abpfiff,fertig,medaillen,posten,beste,umHals,jahr,platzText,halle,lade,von,setze,lose};
if(node){ module.exports=X; require('./story_olympia.js'); }
})(typeof window!=='undefined'?window:globalThis);
