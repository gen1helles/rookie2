'use strict';
/* Freiplatz und Sommer (NBA), ohne Grafik: Ausbau, Turnier 3 gegen 3, das Kind vom Freiplatz, Freiplatz-Legende und die nächste Karriere. Erweitert nba.js. Bildschirme: platz_ui.js, Szenen: story_platz.js (Spoiler), Aussehen des Platzes: hof.js.
   K.platz: {stufe, boden:{f,m}, name (Jugendzentrum), siege, teil (Teilnahmen), typen (geschlagen), regel (die letzte), neu (Stufe noch nicht gezeigt), topf: in die nächste Stufe eingezahlt, auf: Saison der letzten Eröffnung}. K.kind: {name, look, team ab der NBA}. K.erbe gibt es nur, wenn man als Kind vom Freiplatz begonnen hat: wer davor gespielt hat.
   L.so: Stand des Sommers (1 Szene mit dem Kind, 2 Turnier, 3 vorbei). L.tu: das Turnier dieses Sommers, wird nach jedem Korb gespeichert. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, TEAMS=node?require('./gegner.js').TEAMS:G.TEAMS, A=X.nba;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)], misch=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* ---------- Stellwerte ---------- Beträge in Tausend Dollar */
const PW={
 stufen:[['Neue Körbe',2000],['Neuer Boden',5000],['Flutlicht',10000],['Tribüne',20000],['Rohbau',20000],['Jugendzentrum',20000]],
 ziel:7, energie:10, legende:{siege:5,stufe:4}, image:3,                      // Punkte zum Sieg; Teilnahme kostet Energie zum Saisonstart; Freiplatz-Legende; Image für den Turniersieg
 lvl:{spiel:[.12,.21,.32],boden:.06,wert:.003,ab:55,max:.95}, plus:.08,         // Stärke der Gegner je Runde, Zuschlag ab dem neuen Boden und je Punkt eigener Gesamtwert über ab; Zuschlag für den Kopf des Teams
 regen:.85,                                                       // Regen: Breite des grünen Feldes
 kind:{weg:12,mit:16,nba:20,stark:[.1,.05,.4],eigen:.45}};                     // so viele Jahre jünger; ab diesem Alter Mitspieler im Turnier, in der NBA; Zuschlag als Gegner (Start, je Jahr, höchstens); Chance auf dein Team
/* Sonderregeln. Neue hier eintragen: Kennung, Name, Kurzform fürs Spielfeld, Satz beim Antippen. Wirkung in params() und wert(), Ballbesitz in seite() */
const REGELN=[['regen','Regen','Der Ball ist glatt: Würfe sind schwerer, Crossover wirken stärker.'],['dunk','Dunks doppelt','Ein Dunk zählt 2 Punkte statt 1.'],['bleibt','Wer trifft, behält den Ball','Nach einem Korb greift dasselbe Team noch einmal an.']], regel=id=>REGELN.find(r=>r[0]===id);
const RUNDE=['Runde 1','Halbfinale','Finale'];
const stil=(id,o={})=>({...TEAMS.find(t=>t.id===id).tm,...o});

/* ---------- Platz ---------- */
const von=K=>K.platz||(K.platz={stufe:0,boden:null,name:'',siege:0,teil:0,typen:[],regel:'',neu:0});
const naechste=K=>PW.stufen[von(K).stufe]||null;
/* Einzahlen geht jederzeit und in Teilen, das Geld bleibt im Topf. Ist er voll, eröffnet die Stufe im nächsten Sommer, höchstens eine je Sommer. sommer: beim Geldverteilen im Sommer auch sofort */
const topf=K=>von(K).topf||0, fehlt=K=>{ const n=naechste(K); return n?n[1]-topf(K):0; };
const oeffnet=K=>{ const n=naechste(K); return !!n&&topf(K)>=n[1]&&K.liga.jahr>1&&von(K).auf!==K.liga.jahr; };
function eroeffne(K){ if(oeffnet(K)){ von(K).topf=0; von(K).auf=K.liga.jahr; gebaut(K); } }
function zahle(K,b,sommer){ const P=von(K); b=Math.min(b,fehlt(K)); if(!(b>0)) return 0; if(!sommer){ if(b>K.geld) return 0; K.geld-=b; } P.topf=topf(K)+b; if(sommer&&!K.liga.los) eroeffne(K); return b; }
function gebaut(K){ const P=von(K); P.stufe++; P.neu=1; if(P.stufe===2&&!P.boden) P.boden={f:0,m:0,nr:String(K.spieler.num)}; if(P.stufe===6) P.name=K.spieler.name; A.moment(K,'platz','Freiplatz: '+PW.stufen[P.stufe-1][0]); legendeNeu(K); }
const angesehen=K=>{ von(K).neu=0; };
/* Netz am Korb: am Anfang eine Kette. Nach dem ersten Titel hängt das andere Stück Geschichte (story_nba.js) */
const kette=K=>{ const t=K.gesehen&&K.gesehen.n_titelNetz; return K.erbe?!!t||von(K).stufe<1:!t&&von(K).stufe<1; };
const legende=K=>{ const P=von(K); return P.siege>=PW.legende.siege&&P.stufe>=PW.legende.stufe; };
function legendeNeu(K){ const P=von(K); if(P.legende||!legende(K)) return; P.legende=1; A.moment(K,'platz','Freiplatz-Legende'); }

/* ---------- Das Kind ---------- */
const alter=K=>K.liga.alter-PW.kind.weg;
const vergeben=n=>N.MITSPIELER.some(q=>q[0]===n); // am College schon weg
function kind(K){ return K.kind||(K.kind=(()=>{ const nr=[...'23456789'].filter(n=>n!==K.spieler.num&&!vergeben(n)), weg=[K.erbe&&K.erbe.name,K.spieler.name]; return {name:pick(N.KINDER.filter(n=>!weg.includes(n))),team:null,look:{skin:pick([0xf0c19a,0xe0aa7d,0xc98658,0x8a5638,0x7d4c31]),hair:pick(['zopf','afro','band','dutt']),hairCol:pick([0x241a1a,0x7a3b20,0xb5532a,0xd9a441]),shoe:pick([0xff5a36,0x1cbcab,0xffd23f]),num:pick(nr)}}; })()); }
const inNba=K=>!!(K.kind&&K.kind.team), nah=(K,team)=>inNba(K)&&K.kind.team===team;
/* Vor der neuen Saison (r: Stärken der Teams): Mit 20 kommt das Kind in die NBA, zu dir oder in deine Conference. Dann trefft ihr euch sicher. */
function kindNba(K,a,team,r){ const Q=PW.kind; if(a-Q.weg<Q.nba) return ''; const k=kind(K),c=A.team(team).conf; if(k.team&&(k.team===team||A.team(k.team).conf===c)){ if(k.team===team) r[team]=Math.min(62,r[team]+1); return ''; }
 const erst=!k.team; k.team=erst&&Math.random()<Q.eigen?team:pick(A.IDS.filter(i=>i!==team&&i!==K.miloTeam&&A.team(i).conf===c).sort((x,y)=>r[x]-r[y]).slice(0,8)); return k.name+(k.team===team?' spielt jetzt in deinem Team':' spielt jetzt bei den '+A.team(k.team).name)+'.'; }
const stark=K=>{ const Q=PW.kind.stark; return Math.min(Q[2],Q[0]+(alter(K)-PW.kind.nba)*Q[1]); };

/* ---------- Der Sommer ---------- Aus weiter() in nba.js, nach dem Geld. true = es gibt noch etwas zu tun */
function schritt(K){ const L=K.liga,P=von(K); if(L.jahr<2||L.so===3) return false; if(P.neu){ K.phase='ausbau'; return true; }
 if(!L.so){ kind(K); L.so=1; L.szRest=K.szenen; K.szenen=X.kindszene(K); }
 if(L.so===1){ if(K.szenen.length){ K.phase='szene'; return true; } L.so=2; L.tu={regel:pick(REGELN.filter(r=>r[0]!==P.regel))[0],st:'frage'}; if(P.stufe>=4) L.tu.gast=misch(A.IDS.filter(i=>A.team(i).star.s>=8)).slice(0,3); }
 if(L.so===2){ X.oly.beginne(K); if(X.oly.schritt(K)) return true; if(L.tu.st!=='fertig'){ K.phase='turnier'; return true; } L.so=3; K.szenen=L.szRest||[]; delete L.szRest; }
 return false; }

/* ---------- Typen vom Freiplatz ----------
   kann: ein Wort. gross: Center. tr: Stärken als Mitspieler (sim.js, mit), spiel: passt dir gern zu. tm: Stil als Gegner */
const TYPEN=[
 {id:'opa',tr:{drei:.17,tempo:.88},tm:stil('rain',{tempo:.94})},{id:'tina',tr:{tempo:1.13,lay:.06},tm:stil('fast')},{id:'schrank',gross:1,tr:{reb:.35,lay:.08,tempo:.93},tm:stil('bull')},{id:'krake',tr:{hand:.22,tempo:1.04},tm:stil('pick')},
 {id:'dj',tr:{mid:.15,drei:.09},tm:stil('rain',{mut:.35,drei:.04,zwei:.07})},{id:'doktor',tr:{spiel:.7,mid:.06,hand:.08},tm:stil('hooks',{ruhe:.8,rot:.15})},{id:'wand',gross:1,tr:{block:.28,reb:.2},tm:stil('wall')},{id:'kalle',tr:{lay:.17,reb:.25},tm:stil('bull',{tempo:1.05,cuts:1})},
 {id:'conny',tr:{drei:.15,hand:.05},tm:stil('rain',{tempo:1.03})},{id:'manni',gross:1,tr:{lay:.14,reb:.2,tempo:.92},tm:stil('bull',{tempo:.95})},{id:'lotte',tr:{tempo:1.1,hand:.08},tm:stil('fast',{cuts:1})},{id:'gerda',tr:{mid:.19,tempo:.9},tm:stil('hooks',{tempo:.93,zwei:.06})},
 {id:'schatten',tr:{hand:.2,lay:.05},tm:stil('pick',{tempo:1.04})},{id:'lars',gross:1,tr:{block:.25,reb:.22},tm:stil('wall',{drei:.03})},{id:'paul',tr:{spiel:.65,tempo:1.06},tm:stil('hooks',{rot:.12})},{id:'emma',tr:{mid:.12,drei:.12},tm:stil('rain',{mut:.3,zwei:.05})}].map(t=>({...N.STRASSE[t.id],...t}));
const KUMPEL=[{id:'sunny',tr:{}},{id:'ben',gross:1,tr:{}}].map(t=>({...N.STRASSE[t.id],...t}));
/* Dazu kommen besondere Leute, sobald es sie gibt */
function typ(K,id){ if(id==='kind'){ const x=Math.min(8,alter(K)-PW.kind.mit+1)*.02; return {id,name:K.kind.name,kann:alter(K)+' Jahre',look:K.kind.look,tr:{drei:x,mid:x,lay:x,tempo:1+x/4}}; } if(id==='milo') return {id,name:N.RIVALE.kurz,kann:'Alles',look:N.RIVALE.look,tr:{drei:.12,mid:.12,lay:.1,hand:.08},tm:stil('fast',{drei:.05})}; if(id==='alt'){ const e=K.erbe; return {id,name:e.name,kann:e.art,look:e.look,tr:{drei:.16,mid:.16,lay:.06,spiel:.6,tempo:.9}}; } return TYPEN.find(t=>t.id===id)||KUMPEL.find(t=>t.id===id); }
/* Wen kann man fragen? */
const waehlbar=K=>[...KUMPEL.map(t=>t.id),...(K.erbe?['alt']:[]),...(K.kind&&alter(K)>=PW.kind.mit?['kind']:[]),...von(K).typen].map(id=>typ(K,id));

/* ---------- Turnier ---------- */
function mitmachen(K,ja){ const L=K.liga,T=L.tu; if(T.st!=='frage') return; if(!ja){ T.st='fertig'; return; } T.st='wahl'; T.ja=1; L.en=clamp(L.en-PW.energie,0,100); }
const kopf=weg=>{ let l; do l={skin:pick([0xf0c19a,0xe0aa7d,0xc98658,0x8a5638,0x7d4c31]),hair:pick(['band','zopf','afro','iro','dutt','glatze']),hairCol:pick([0x241a1a,0x7a3b20,0xb5532a]),shoe:pick([0xffffff,0x1cbcab,0xffd23f]),num:String(2+Math.floor(Math.random()*90))}; while(weg.includes(l.num)); weg.push(l.num); return l; };
/* Wer geschlagen ist, gehört zu dir und steht nicht mehr drüben (Lukas). Gegner sind also neue Gesichter, zuerst die, gegen die man zuletzt nicht gespielt hat. Erst wenn alle geschlagen sind, kommen Bekannte, nie die gewählten Mitspieler. */
function neueGegner(K,ids,n){ const P=von(K),war=i=>(P.zuletzt||[]).includes(i)?1:0,frei=TYPEN.map(t=>t.id).filter(i=>!ids.includes(i)),z=L=>L.sort((a,b)=>war(a)-war(b)); return [...z(frei.filter(i=>!P.typen.includes(i))),...z(misch(frei.filter(i=>P.typen.includes(i))))].slice(0,n); }
const team3=(K,id)=>{ const w=[typ(K,id).look.num]; return {id,k:[kopf(w),kopf(w)]}; };
function nimm(K,ids){ const L=K.liga,T=L.tu,P=von(K); if(T.st!=='wahl'||ids.length!==2) return; T.wahl=P.mit=ids; P.teil++; P.regel=T.regel; const Q=neueGegner(K,ids,3);
 if(P.stufe>=3&&P.teil>=3&&!P.typen.includes('milo')) Q[2]='milo'; T.geg=Q.map(id=>team3(K,id)); T.nr=0; T.erg=[]; T.neu=[]; T.m=T.g=0; T.st='karte'; }
function los(K){ const T=K.liga.tu; if(T.st!=='karte') return; Object.assign(T,{st:'spiel',m:0,g:0,side:'off',ft:0,foul:{off:0,def:0},offen:0}); }
const gegner=K=>{ const T=K.liga.tu; return typ(K,T.geg[T.nr].id); };
/* Trikots der Gegner: jede Runde eine andere Farbe */
const FARBEN=[{jersey:0x2f8a55,shorts:0x1d3f34,num:'#ffffff'},{jersey:0x7a3fc0,shorts:0x2a1650,num:'#ffffff'},{jersey:0x26242e,shorts:0xd8263a,num:'#ffd23f'}], farben=K=>({...FARBEN[K.liga.tu.nr],name:gegner(K).name,kurz:gegner(K).name});
/* Aufstellung: der Größere spielt unter dem Korb */
const mit=K=>{ const [a,b]=K.liga.tu.wahl.map(i=>typ(K,i)); return a.gross&&!b.gross?[b,a]:[a,b]; };
const koepfe=K=>{ const T=K.liga.tu,[a,b]=mit(K),g=gegner(K),k=T.geg[T.nr].k,i=g.gross?2:0,B={[i]:g.look}; [0,1,2].filter(j=>j!==i).forEach((j,n)=>{ B[j]=k[n]; }); return {A:{1:a.look,2:b.look},B}; };
function params(K){ const T=K.liga.tu,P=von(K),w=K.werte,z=k=>w[k]/100,Q=PW.lvl,g=gegner(K),[a,b]=mit(K); return {ort:'frei',n:3,fluss:!T.ft,tm:g.tm,lvl:clamp(Q.spiel[T.nr]+(P.stufe>=2?Q.boden:0)+Math.max(0,X.gesamt(w)-Q.ab)*Q.wert,0,Q.max),plus:{[g.gross?2:0]:PW.plus*(g.id==='milo'?2:1)},mit:{1:a.tr,2:b.tr},wir:{spiel:Math.max(a.tr.spiel||0,b.tr.spiel||0)},nass:T.regel==='regen',gr:T.regel==='regen'?PW.regen:1,knick:1,
  st:{lay:z('nah'),mid:z('mid'),drei:z('drei'),drib:z('ball'),speed:Math.min(.99,z('ath')+(K.altAth||0)/100),pas:z('pass'),def:z('def'),reb:z('reb')}}; }
/* Streetball zählt anders: 1 Punkt, von hinter der Linie 2. pts wie in der Simulation (Dreier 3, sonst 2, Freiwurf 1) */
const wert=(T,pts,dunk)=>pts===3?2:dunk&&T.regel==='dunk'?2:1;
const live=K=>{ const T=K.liga.tu; if(T.offen) return false; T.offen=1; return true; };
function korb(K,wir,pts,dunk){ const T=K.liga.tu,n=wert(T,pts,dunk); T[wir?'m':'g']+=n; T.offen=0; return n; }
const vorbei=T=>T.m>=PW.ziel||T.g>=PW.ziel;
/* Nach einem Angriff: o = sim.over, side = wer zuletzt angegriffen hat (off = wir), foul = Teamfouls (das 4. gibt einen Freiwurf). Ein Freiwurf, nach einem Foul beim Wurf von draußen zwei. */
function wechsel(T,o,side,foul,bonus){ const reach=o.why==='foul'&&!o.ft; T.offen=0; T.foul={...foul}; T.ftw=o.an||0; T.ft=o.ft?(o.ft>2?2:1):reach&&foul[side]>=bonus?1:0; T.side=T.ft||reach||o.why==='score'&&T.regel==='bleibt'?side:side==='off'?'def':'off'; }
function weiter(K,o,side,foul,bonus){ const T=K.liga.tu; wechsel(T,o,side,foul,bonus); if(vorbei(T)) ende(K); }
function ende(K){ const T=K.liga.tu,P=von(K),sieg=T.m>=PW.ziel; T.erg.push([T.m,T.g]); T.st='ergebnis'; T.ft=T.offen=0; T.gew=sieg?1:0; const id=T.geg[T.nr].id; P.zuletzt=T.geg.slice(0,T.nr+1).map(q=>q.id); if(sieg&&!P.typen.includes(id)){ P.typen.push(id); T.neu.push(id); T.frisch=id; } else T.frisch='';
 if(sieg&&T.nr===2){ T.sieg=1; P.siege++; K.image=clamp(K.image+PW.image,0,100); A.moment(K,'platz','Turniersieg auf dem Freiplatz',P.siege); legendeNeu(K); } if(id==='milo'){ T.milo=1; K.milo=clamp(K.milo+4,-50,50); } }
function naechstes(K){ const T=K.liga.tu; if(T.st!=='ergebnis') return; if(T.gew&&T.nr<2){ T.nr++; T.st='karte'; } else T.st='fertig'; }

/* ---------- Vermächtnis: die nächste Karriere ----------
   Das Kind beginnt am College wie jeder andere, ohne Bonus. Mit kommen nur der Platz und die Erinnerung. sp = Aussehen aus dem Bildschirm „Wer bist du?“ */
const kindSpieler=K=>{ const k=kind(K),n=k.look.num; return {name:k.name,num:vergeben(n)?[...'2345689'].find(q=>q!==K.spieler.num):n,skin:k.look.skin,hair:k.look.hair,hairCol:k.look.hairCol,shoe:k.look.shoe}; };
const STATUE=['unsterblich','hof','platz'], denkmal=E=>({art:STATUE.includes(E.art)?'statue':'wand',name:E.name,look:E.look,jersey:E.jersey,shorts:E.shorts,numCol:E.numCol});
const erinnerung=K=>{ const t=A.team(K.ende.team),s=K.spieler; return {id:K.id,name:s.name,look:{skin:s.skin,hair:s.hair,hairCol:s.hairCol,shoe:s.shoe,num:s.num},art:K.ende.art,punkte:K.ende.punkte,jersey:t.jersey,shorts:t.shorts,numCol:t.num}; };
function erbe(K,sp){ const Q=X.neu(sp),P=von(K); Q.merk={}; Q.szenen=[...STORY.PROLOG_ERBE]; Q.erbe=erinnerung(K); Q.fam=X.starts.reihe(K); Q.platz=null; Object.assign(von(Q),{stufe:P.stufe,boden:P.boden&&{nr:String(K.spieler.num),...P.boden},name:P.name}); return Q; }
/* Wer steht am Platz? Nach dem Karriereende man selbst, sonst der Vorgänger */
const steht=K=>K.ende&&K.ende.stufe>1?denkmal(erinnerung(K)):K.erbe?denkmal(K.erbe):null;
/* Alles, was man vom Platz sieht (hof.js) */
const bild=K=>{ const P=von(K),T=K.liga&&K.liga.tu,n=naechste(K); return {stufe:P.stufe,bau:n&&topf(K)&&!K.ende?Math.max(1,Math.floor(4*topf(K)/n[1])):0,boden:P.stufe>=2?{nr:String(K.spieler.num),...P.boden}:null,name:P.name,kette:kette(K),denkmal:steht(K),kind:K.kind&&K.liga&&!K.ende?{look:K.kind.look,alter:alter(K)}:null,gast:P.stufe>=4&&T&&T.gast||[]}; };

/* Laufendes Turnier von vor 1.0.4: Wer schon zu dir gehört, wird in den Runden ausgetauscht, die noch nicht begonnen haben */
function tausche(K){ const T=K.liga&&K.liga.tu,P=von(K); if(!T||!T.geg||!['karte','spiel','ergebnis'].includes(T.st)) return; for(let i=T.st==='karte'?T.nr:T.nr+1;i<3;i++) if(P.typen.includes(T.geg[i].id)||T.wahl.includes(T.geg[i].id)){ const n=neueGegner(K,[...T.wahl,...T.geg.map(q=>q.id)],1)[0]; if(n&&(!P.typen.includes(n)||T.wahl.includes(T.geg[i].id))) T.geg[i]=team3(K,n); } }
const lade=K=>{ von(K); if(K.liga&&K.liga.so==null) K.liga.so=K.liga.los?3:0; tausche(K); };
X.platz={wechsel,team3,FARBEN,trainer:K=>A.team(K.liga.team).coach,PW,REGELN,RUNDE,TYPEN,regel,von,naechste,topf,fehlt,oeffnet,eroeffne,zahle,gebaut,angesehen,kette,legende,alter,kind,inNba,nah,kindNba,stark,schritt,typ,waehlbar,mitmachen,nimm,los,gegner,farben,koepfe,params,wert,live,korb,vorbei,weiter,naechstes,kindSpieler,erbe,steht,bild,lade};
if(node){ module.exports=X; require('./story_platz.js'); }
})(typeof window!=='undefined'?window:globalThis);
