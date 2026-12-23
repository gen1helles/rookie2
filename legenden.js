'use strict';
/* Ewige Bestenliste (NBA), ohne Grafik: zurückgetretene Legenden und du. Erweitert nba.js. Bildschirme: liga_ui.js.
   ALLE: [Name, Punkte, Assists, Rebounds, Titel, MVPs, nicht in dieser Liste]. Echte Karrierewerte der regulären Saison in der NBA (Basketball Reference und Wikipedia, Stand Dezember 2026), 0 = steht nicht in der Liste.
   Punkte, Assists und Rebounds werden durch TEILER geteilt, weil eine Saison hier 20 statt 82 Spiele hat. Titel und MVPs bleiben echt. Die p in der letzten Spalte sparen Namen aus, die bei den Punkten zu dicht an einem anderen liegen.
   K.leg = {pkt, a, r, titel, mvp}: Platz, der zuletzt gefeiert wurde. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, A=X.nba;
const TEILER=4.1, TOP=10, AB={pkt:1500,a:550,r:400}; // Top 10 wird groß gefeiert; darunter beginnt die Liste nicht
const ALLE=[
 ['Karim Abdul-Jubar',38387,5660,17440,6,6],['Carl Melone',36928,5248,14968,0,2],['Kobi Bryent',33643,6306,7047,5,1],['Michael Jorden',32292,5633,6672,6,5],['Dirk Nowitzky',31560,3651,11489,1,1],['Wilt Chamberlein',31419,4643,23924,2,4],
 ['Shaquill O’Neil',28596,3026,13099,4,1],['Carmelo Antony',28289,3422,7808,0,0],['Moses Melone',27409,1796,16212,1,3],['Hakim Olajuwan',26946,3058,13748,2,1],['Oscar Robertsen',26710,9887,7804,1,1],['Dominik Wilkins',26668,0,7169,0,0,'p'],
 ['Tim Dunken',26496,4225,15091,5,2],['Paul Pirce',26397,4708,7527,1,0,'p'],['John Havlitschek',26395,6114,8007,8,0,'p'],['Kevin Garnet',26071,5445,14662,1,1],['Vince Karter',25728,4714,6606,0,0],['Reggie Müller',25279,4141,4182,0,0],['Jerry Vest',25192,6238,0,1,0,'p'],
 ['Patrick Ewink',24815,2215,11607,0,0],['Ray Ellen',24505,4361,5272,2,0,'p'],['Allen Eiversen',24368,5624,3394,0,1],['Charles Barklay',23757,4215,12546,0,1],['Dwyane Wate',23165,5701,4933,3,0],['Elgin Bailer',23149,3650,11463,0,0,'p'],['Chris Pole',23058,12552,6006,0,0,'p'],
 ['Clyde Drechsler',22195,6125,6677,1,0],['Gary Peyton',21813,8966,0,1,0,'p'],['Larry Burd',21791,5695,8974,3,3],['Bob Pettitt',20880,0,12849,1,2,'p'],['David Robinsen',20790,2417,10497,2,1],['John Stocktown',19711,15806,4051,0,0],['Tony Barker',19473,7036,3396,4,0,'p'],
 ['Scotty Pippin',18940,6135,7494,6,0],['Isaiah Tomas',18822,9061,3478,2,0,'p'],['Julius Irving',18364,3224,5601,1,1],['Magic Jonson',17707,10141,6559,5,3],['Jason Kitt',17529,12091,8725,1,0,'p'],['Steve Nesh',17387,10335,3642,0,2],['Bob Kusi',16960,6955,4786,6,1],
 ['Pete Maravitsch',15948,3563,2747,0,0],['Sam Jonas',15411,0,0,10,0],['Bill Russel',14522,4100,21620,11,5],['Manu Ginobelli',14043,4001,3697,4,0],['Derrick Rohs',12573,3770,2324,0,1],['Dikembe Mutombi',11729,0,12359,0,0],['Gilbert Arenes',11402,2909,2168,0,0,'p'],
 ['Derek Fischer',10713,3804,2658,5,0],['Penny Hardway',10684,3525,3146,0,0,'p'],['George Miken',10156,0,4167,5,0],['Toni Kukotsch',9810,3119,3555,3,0],['Rajon Rondeau',9337,7584,4349,2,0],['Jao Ming',9247,0,4494,0,0,'p'],['Jason Willems',8286,4611,1810,1,0],['Spud Wepp',8072,4342,1742,0,0],
 ['Robert Hurry',7715,2343,5269,7,0],['Muggsy Boggs',6858,6726,2318,0,0],['Dennis Rodmen',6683,0,11954,5,0,'p'],['Ben Wallis',6254,0,10482,1,0],['Bill Walden',6215,0,4923,2,1,'p'],['Steve Kehr',5437,0,0,5,0]];
const LISTEN=[['pkt','Punkte'],['a','Assists'],['r','Rebounds'],['titel','Titel'],['mvp','MVPs']], name=k=>LISTEN.find(q=>q[0]===k)[1];
/* Fertige Listen: [{name, v}], beste zuerst */
const FEST=Object.fromEntries(LISTEN.map(([k],i)=>[k,ALLE.filter(q=>q[i+1]&&!(k==='pkt'&&q[6]==='p')).map(q=>({name:q[0],v:i<3?Math.round(q[i+1]/TEILER):q[i+1]})).filter(q=>q.v>=(AB[k]||1)).sort((a,b)=>b.v-a.v)]));
/* Deine Karriere: reguläre Saison, wie bei den Legenden */
const ich=(K,k)=>k==='titel'||k==='mvp'?X.ruhm.pokale(K)[k]:A.chronik(K).summe.liga.box[k]||0;
/* Platz: Wer gleich viel hat, teilt ihn sich. Einer hinter dem Letzten = noch nicht drin */
const platz=(K,k)=>{ const v=ich(K,k); return 1+FEST[k].filter(q=>q.v>v).length; }, drin=(K,k)=>{ const F=FEST[k]; return ich(K,k)>=F[F.length-1].v; };
/* Alle mit dir: {name, v, p: Platz, ich}. Bei Gleichstand stehst du vorn. */
function liste(K,k){ const F=FEST[k],q={name:K.spieler.name,v:ich(K,k),ich:1},L=[...F]; L.splice(platz(K,k)-1,0,q); return L.map(z=>({...z,p:1+L.filter(y=>y.v>z.v).length})); }
/* Der Nächste vor dir: {name, d: so viel fehlt noch, um vorbeizuziehen} oder null */
function naechster(K,k){ const v=ich(K,k),W=FEST[k].filter(q=>q.v>v); return W.length?{name:W[W.length-1].name,d:W[W.length-1].v-v}:null; }

/* ---------- Überholen ----------
   Gemeldet wird, wer jetzt weniger hat als du. Rückgabe: [{k, p, name: der beste Überholte}], der beste Platz zuerst. */
function vorbei(K,keys){ const G=K.leg||stelle(K),R=[]; for(const k of keys){ const p=platz(K,k),alt=G[k]; if(p<alt&&drin(K,k)){ const v=ich(K,k); R.push({k,p,name:FEST[k].filter(q=>q.v<=v)[0].name}); } G[k]=p; } return R.sort((a,b)=>a.p-b.p); }
const stelle=K=>K.leg=Object.fromEntries(LISTEN.map(([k])=>[k,platz(K,k)]));
/* Top 10: eigener Bildschirm (L.ehrNeu 'leg:Liste:Platz:Name'), sonst eine Zeile. Kommt mehreres zusammen, zählt nur das Beste. */
function melde(K,keys){ const L=K.liga,R=vorbei(K,keys); if(!R.length) return ''; const q=R.find(z=>z.p<=TOP),b=q||R[0]; for(const z of R) if(z.k==='pkt'||z===b) A.moment(K,'leg',z.name+(z.k==='titel'||z.k==='mvp'?' eingeholt: ':' überholt: ')+'Platz '+z.p+' bei '+(z.k==='pkt'?'den Punkten':z.k==='a'?'den Assists':z.k==='r'?'den Rebounds':z.k==='titel'?'den Titeln':'den MVPs'),z.p);
 if(q) (L.ehrNeu=L.ehrNeu||[]).push(['leg',q.k,q.p,q.name].join(':')); return q?'':b.name+' überholt!'; }
const nachSpiel=K=>melde(K,['pkt','a','r']);
function lade(K){ if(!K.leg) stelle(K); }

X.leg={LISTEN,FEST,TOP,TEILER,name,ich,platz,drin,liste,naechster,nachSpiel,melde,lade};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
