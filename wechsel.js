'use strict';
/* Vereinswechsel, ohne Grafik: Abschied, wie viele Fans das neue Trikot tragen, Rückkehr in die alte Halle, was ein Titel zählt, Trikot unterm Hallendach. Erweitert nba.js. Szenen dazu in story_wechsel.js (Spoiler), Bildschirme: trade_ui.js.
   Ändert nichts an der Stärke der Teams. Nur der frühere Mitspieler verteidigt beim Wiedersehen etwas enger.
   K.klub = {t, j, art, sup, heim, v, an}: der jetzige Verein, seit Saison j. sup: freiwillig zu einem Superteam. heim: zurück beim ersten Verein. v: 0 bis 1, so viele Fans haben schon das neue Trikot. an: Szene bei der Ankunft.
   K.alte = {Team: v}: So viele tragen dort noch das alte Trikot. K.trikots = {Team: {num, j}}: hängt unterm Hallendach.
   K.ex = {t, j, art, lieb, n, bez, num, mit}: der letzte Ex-Verein. art: vertrag, geruecht (der Verein tauscht) oder forderung. lieb: Applaus statt Pfiffe. n: Spiele gegen ihn. bez: Teamwert beim Abschied. mit = {name, look, art}: früherer Mitspieler. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, A=X.nba;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- Stellwerte ---------- */
const WE={
 sterne:2, treue:5,                                                  // so viele All-Stars machen ein Superteam; nach so vielen Saisons hängt das Trikot
 fan:{note:[[8.5,.2],[7,.13],[5.5,.06],[0,-.03]],sieg:.02,voll:.6},  // neue Trikots je Spiel nach Bewertung; ab voll kommt die Szene dazu
 zurueck:{lieb:.6,sonst:.15,dach:.5},                                // wer zurückkommt: Anteil der alten Fans, der sein Trikot noch hat, mindestens mit Trikot unterm Dach
 gast:{mein:.14,jubel:.85}, eng:.07,                                 // Applaus-Rückkehr: alte Trikots auf den Rängen, Jubel für Lukas; so viel stärker verteidigt der frühere Mitspieler
 ton:[42,60]};                                                       // Teamwert beim Abschied: kühl darunter, herzlich ab

/* ---------- Was zählt ein Titel? ---------- */
const saisons=K=>A.chronik(K).saisons, erster=K=>{ const e=saisons(K)[0]; return e?e.von?e.von[0][0]:e.team:K.liga.von?K.liga.von[0][0]:K.liga.team; };
const zuTeam=(K,id)=>id==='milo'?K.liga.milo.team:id==='ich'?'':id.slice(0,3);
/* Teams mit mindestens zwei All-Stars, ohne Lukas */
const duos=K=>{ const S=K.liga.as,Z={}; if(!S) return []; for(const id of [...S.O,...S.W]){ const t=zuTeam(K,id); if(t) Z[t]=(Z[t]||0)+1; } return Object.keys(Z).filter(t=>Z[t]>=WE.sterne); };
const superteam=(K,t)=>{ const S=K.liga.as,e=saisons(K)[saisons(K).length-1]; return A.istMeister(K,t)||(S&&S.O.length?duos(K):e&&e.duo||[]).includes(t); };
/* Vor der Unterschrift: 'heim', 'sup' oder '' */
const wert=(K,t)=>t===K.liga.team?'':t===erster(K)?'heim':superteam(K,t)?'sup':'';
/* Titel in dieser Saison */
const titelArt=K=>{ const k=K.klub; return K.liga.rolle==='Bank'?'':k.heim?'heim':k.sup?'sup':''; };

/* ---------- Wechsel ---------- Aufruf, solange K.liga noch das alte Team hat. o: {jahr, bez, num} */
function gehe(K,t,art,o={}){ const alt=K.liga.team,k=K.klub,da=saisons(K).filter(e=>e.team===alt),titel=da.some(e=>e.titel)?1:0,w=wert(K,t), lieb=liebe(art,titel,K.vertrag.wort);
 K.alte[alt]=clamp(k.v*WE.zurueck[lieb?'lieb':'sonst'],0,1); K.ex={t:alt,j:o.jahr||K.liga.jahr,art,lieb,n:0,titel,bez:Math.round(o.bez??K.team),num:o.num||K.spieler.num}; K.ex.mit=mitspieler(K,alt); K.merk.wechsel=(K.merk.wechsel||0)+1; delete K.merk.ab;
 K.klub={t,j:o.jahr||K.liga.jahr,art,sup:w==='sup'&&art!=='geruecht'&&!K.trikots[t]?1:0,heim:w==='heim'?1:0,v:Math.max(K.alte[t]||0,K.trikots[t]?WE.zurueck.dach:0)}; }
/* Applaus nach Titel, Vertragsende, Trade durch den Verein oder gebrochenem Versprechen. Pfiffe nach einer Forderung. */
const liebe=(art,titel,wort)=>art!=='forderung'||titel||wort?1:0;
/* Wer von früher verteidigt Lukas? ohne: der Star von damals ist nicht mehr dort. Ein geförderter Rookie, ein Star im Aufbau oder ein Spieler aus dem alten Team */
function mitspieler(K,t,ohne){ const q=K.talente.find(q=>q.reif&&q.team===t); if(q) return {name:q.name,look:{...q.look},art:'talent'}; const s=A.team(t).star; if(s.pos==='g'&&!ohne) return {name:s.name,art:'star'};
 const da=K.talente.map(q=>q.name),p=['a','d'].map(x=>X.lg.person(K,t+x)).find(p=>!da.includes(p.name))||X.lg.person(K,t+'a'); let num; do num=String(3+Math.floor(Math.random()*90)); while(num===String(K.spieler.num)||num===s.num);
 return {name:p.name,art:'team',look:{skin:pick([0xf0c19a,0xe0aa7d,0xc98658,0x8a5638,0x7d4c31]),hair:pick(['band','zopf','afro','iro','dutt','glatze']),hairCol:0x241a1a,shoe:0xffffff,num}}; }
const gegner=(K,g)=>X.trade.istEx(K,g)&&g!==K.liga.milo.team?K.ex.mit:null;
const ton=K=>{ const b=(K.ex||{}).bez??50; return b>=WE.ton[1]?2:b<WE.ton[0]?0:1; };

/* ---------- Fans ---------- nach jedem eigenen Spiel */
function nachSpiel(K,note,sieg){ const k=K.klub,F=WE.fan; k.v=Math.round(clamp(k.v+F.note.find(q=>note>=q[0])[1]+(sieg?F.sieg:0),0,1)*1000)/1000; }

/* ---------- Trikot unterm Hallendach ---------- */
const jahre=(K,t)=>saisons(K).filter(e=>e.team===t).length, faellig=K=>!!K.liga.fertig&&!K.trikots[K.liga.team]&&jahre(K,K.liga.team)>=WE.treue;
function haenge(K){ const t=K.liga.team; if(faellig(K)){ K.trikots[t]={num:String(K.spieler.num),j:K.liga.jahr}; K.klub.sup=0; A.moment(K,'dach','Trikot hängt unterm Hallendach der '+A.team(t).name,null,t); } A.weiter(K); }

/* ---------- Szenen nach einem Vereinswechsel ohne Trade ---------- Abschied immer, dazu Ankunft oder ein Interview */
const abschied=K=>{ const n=K.merk.wechsel||1; return n%2?'w_ab1':'w_ab2'; };
function ankunft(K){ const k=K.klub,n=K.merk.wechsel||1; k.an=k.heim?'w_heim':n%4===1?'w_an1':n%4===3?'w_an2':''; return k.an; }

/* ---------- Speicher: Stände bis 1.0.5 ---------- */
function lade(K){ const L=K.liga,S=saisons(K); K.trikots=K.trikots||{}; K.alte=K.alte||{}; if(!K.klub){ const n=[...S].reverse().findIndex(e=>e.team!==L.team); K.klub={t:L.team,j:Math.max(1,(n<0?1:S[S.length-n-1].j+1)),sup:0,heim:n>=0&&erster(K)===L.team?1:0,v:1}; for(const t of new Set(S.map(e=>e.team))) if(t!==L.team&&jahre(K,t)>=WE.treue) K.trikots[t]={num:String(K.spieler.num),j:S.filter(e=>e.team===t)[WE.treue-1].j}; }
 const x=K.ex; if(x&&!x.mit){ x.titel=S.some(e=>e.team===x.t&&e.titel)?1:0; x.lieb=liebe(x.art,x.titel,0); x.bez=x.bez??50; x.num=x.num||K.spieler.num; x.mit=mitspieler(K,x.t); } }

X.we={WE,erster,duos,superteam,wert,titelArt,gehe,gegner,mitspieler,ton,nachSpiel,jahre,faellig,haenge,abschied,ankunft,lade};
if(node){ module.exports=X; require('./story_wechsel.js'); }
})(typeof window!=='undefined'?window:globalThis);
