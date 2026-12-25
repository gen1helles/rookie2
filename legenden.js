'use strict';
/* Ewige Bestenliste (NBA), ohne Grafik: zurückgetretene Legenden, die Stars der Liga, dein Rivale und du. Erweitert nba.js. Bildschirme: liga_ui.js.
   ALLE: [Name, Punkte, Assists, Rebounds, Titel, MVPs, nicht in dieser Liste]. Echte Karrierewerte der regulären Saison in der NBA (Basketball Reference und Wikipedia, Stand Dezember 2026), 0 = steht nicht in der Liste.
   Punkte, Assists und Rebounds werden durch TEILER geteilt, weil eine Saison hier 20 statt 82 Spiele hat. Titel und MVPs bleiben echt. Die p in der letzten Spalte sparen Namen aus, die bei den Punkten zu dicht an einem anderen liegen.
   K.leg = {pkt, a, r, titel, mvp: Platz unter den Zurückgetretenen, der zuletzt gefeiert wurde;
            z: {Kennung: [Punkte, Assists, Rebounds, Titel, MVPs]} die Aktiven (Kennung wie in sterne.js, dazu milo), s: dasselbe zu Saisonbeginn, dazu ich;
            vor: {Liste: [Kennungen]} Aktive, die zuletzt vor dir lagen; weg: {Liste: [Kennungen]} schon gemeldet, damit ein Hin und Her nicht zweimal gefeiert wird}. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, A=X.nba, RIV=(node?require('./namen.js'):G.NAMEN).RIVALE.name;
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
/* Die Stars der Liga: [Punkte, Assists, Rebounds, Titel, MVPs, Alter]. Echte Werte wie oben (Basketball Reference, Stand 25.12.2026). Neue Stars und der Rivale fangen bei null an. */
const AKTIV={WAS:[13026,5144,1796,0,0,28],UTA:[9593,771,3582,0,0,29],CHA:[6762,2380,1830,0,0,25],BKN:[7417,697,2781,1,0,28],POR:[6298,1629,2901,0,0,25],NOP:[7210,798,1923,0,0,26],TOR:[6765,1953,2801,0,0,25],SAS:[5155,727,2364,0,0,22],SAC:[11098,3364,7452,0,0,30],PHI:[8879,2011,1338,0,0,26],
 PHX:[18915,4057,3057,0,0,30],CHI:[5146,2445,2734,0,0,24],DAL:[2194,523,652,0,0,20],MEM:[7586,2504,1554,0,0,27],ATL:[4057,1166,2081,0,0,25],IND:[6001,3010,1245,0,0,26],MIA:[10977,2379,6014,0,0,29],MIL:[22299,4631,9235,1,2,32],LAC:[16585,2473,5090,2,0,35],DET:[6482,2289,1552,0,0,25],
 GSW:[27022,6812,5040,4,2,38],ORL:[6080,1307,2013,0,0,24],MIN:[10987,1840,2338,0,0,25],NYK:[11487,3128,1878,1,0,30],LAL:[15921,4425,4538,0,0,27],BOS:[14879,2511,4646,1,0,28],CLE:[16021,3085,2767,0,0,30],HOU:[33245,5394,8398,2,1,38],DEN:[18661,6329,9256,1,3,31],OKC:[14295,2958,2623,1,2,28],leb:[43850,12166,12242,4,4,41]};
/* Die Stars altern im Spiel nicht. Damit sie die Liste nicht nach ein paar Jahren überrennen, sammelt jeder nur noch etwa so viele volle Saisons, wie es seinem echten Alter entspricht: Die erste zählt ganz, danach zählen immer weniger Spiele, mindestens LA.rest. */
const LA={bis:38,je:.6,min:1.5,rest:.1,neu:19};
const LISTEN=[['pkt','Punkte'],['a','Assists'],['r','Rebounds'],['titel','Titel'],['mvp','MVPs']], name=k=>LISTEN.find(q=>q[0]===k)[1];
/* Fertige Listen: [{name, v}], beste zuerst */
const FEST=Object.fromEntries(LISTEN.map(([k],i)=>[k,ALLE.filter(q=>q[i+1]&&!(k==='pkt'&&q[6]==='p')).map(q=>({name:q[0],v:i<3?Math.round(q[i+1]/TEILER):q[i+1]})).filter(q=>q.v>=(AB[k]||1)).sort((a,b)=>b.v-a.v)]));
/* Deine Karriere: reguläre Saison, wie bei den Legenden */
const ich=(K,k)=>k==='titel'||k==='mvp'?X.ruhm.pokale(K)[k]:A.chronik(K).summe.liga.box[k]||0;

/* ---------- Die Aktiven ---------- */
const NR=Object.fromEntries(LISTEN.map(([k],i)=>[k,i])), kopie=z=>Object.fromEntries(Object.entries(z).map(([k,v])=>[k,[...v]]));
const quote=(K,key,jahr)=>{ if(key==='milo') return 1; const n=X.st.neu(K,key),alter=n?LA.neu:AKTIV[key][5],R=Math.max(LA.min,(LA.bis-alter)*LA.je); return Math.max(LA.rest,Math.pow(1-1/R,Math.max(0,jahr-(n?n.j:1)))); };
const start=key=>AKTIV[key]?AKTIV[key].slice(0,5).map((v,i)=>i<3?Math.round(v/TEILER):v):[0,0,0,0,0];
const konto=(K,key)=>K.leg.z[key]||(K.leg.z[key]=start(key));
/* Kennung eines Spielers aus liga.js (BOS, BOS2, milo). Rollenspieler zählen nicht */
const wer=id=>{ if(id==='milo') return id; const s=id[3]?id[3]==='2'?X.st.zweiter(id.slice(0,3)):null:X.st.von(id); return s?s.key:null; };
/* Nach jedem Spiel eines Stars, w = [Punkte, Assists, Rebounds, ...]. Aufruf in liga.js */
function spiel(K,id,w){ if(!K.leg||!K.leg.z) return; const key=wer(id); if(!key) return; const q=quote(K,key,K.liga.jahr); if(q<1&&Math.random()>=q) return; const z=konto(K,key); for(let i=0;i<3;i++) z[i]+=w[i]||0; }
/* Titel für die Stars des Meisters, MVP für einen anderen als dich. Beides vor melde */
const titel=(K,t)=>{ for(const id of [t,t+'2',...(t===K.liga.milo.team?['milo']:[])]){ const k=wer(id); if(k) konto(K,k)[3]++; } }, mvp=(K,id)=>{ const k=id==='ich'||!K.leg||!K.leg.z?null:wer(id); if(k) konto(K,k)[4]++; };
/* Alle Aktiven der Liste k: [{name, key, v, team, milo}]. Wer unter der Grenze liegt, steht noch nicht drin. vonS: Stand zu Saisonbeginn */
function aktive(K,k,vonS){ X.st.aktiv(K); const i=NR[k],Z=vonS?K.leg.s:K.leg.z,R=[],da=(key,name,team)=>{ const z=Z[key]||(vonS?null:konto(K,key)); if(z&&z[i]>=(AB[k]||1)) R.push({name,key,team,v:z[i],...(key==='milo'?{milo:1}:{})}); };
 for(const t of A.IDS) for(const s of [X.st.von(t),X.st.zweiter(t)]) if(s) da(s.key,s.name,t); if(K.liga) da('milo',RIV,K.liga.milo.team); return R; }
const andere=(K,k,vonS)=>[...FEST[k],...aktive(K,k,vonS)];

/* Platz: Wer gleich viel hat, teilt ihn sich. Einer hinter dem Letzten der Zurückgetretenen = noch nicht drin */
const platz=(K,k)=>{ const v=ich(K,k); return 1+andere(K,k).filter(q=>q.v>v).length; }, drin=(K,k)=>{ const F=FEST[k]; return ich(K,k)>=F[F.length-1].v; };
/* Alle mit dir: {name, v, p: Platz, ich, key: aktiv, auf: Plätze gutgemacht seit Saisonbeginn}. Bei Gleichstand stehst du vorn, dann die Zurückgetretenen. */
function liste(K,k){ const L=andere(K,k).sort((a,b)=>b.v-a.v),v=ich(K,k),n=L.findIndex(q=>q.v<=v); L.splice(n<0?L.length:n,0,{name:K.spieler.name,v,ich:1,key:'ich'});
 const i=NR[k],S=andere(K,k,1),s=K.leg.s; if(s.ich) S.push({key:'ich',v:s.ich[i]}); const vor=q=>{ const w=s[q.key]&&s[q.key][i]; return w>=(AB[k]||1)?1+S.filter(y=>y.v>w).length:0; };
 return L.map(z=>{ const p=1+L.filter(y=>y.v>z.v).length,a=z.key?vor(z):0; return {...z,p,auf:a>p?a-p:0}; }); }
/* Der Nächste vor dir: {name, d: so viel fehlt noch, um vorbeizuziehen} oder null */
function naechster(K,k){ const v=ich(K,k),W=andere(K,k).filter(q=>q.v>v).sort((a,b)=>b.v-a.v); return W.length?{name:W[W.length-1].name,d:W[W.length-1].v-v}:null; }

/* ---------- Überholen ----------
   Gemeldet wird, wer jetzt höchstens so viel hat wie du und zuletzt noch mehr hatte. Rückgabe: [{k, p, name: der beste Überholte}], der beste Platz zuerst. */
const fest=(K,k)=>{ const v=ich(K,k); return 1+FEST[k].filter(q=>q.v>v).length; };
function vorbei(K,keys){ const G=K.leg,R=[]; if(!G||!G.z) return R; for(const k of keys){ const v=ich(K,k),p=fest(K,k),L=aktive(K,k),weg=G.weg[k]; let N=p<G[k]?FEST[k].filter(q=>q.v<=v).slice(0,1):[];
  for(const q of L) if(q.v<=v&&G.vor[k].includes(q.key)&&!weg.includes(q.key)){ weg.push(q.key); N.push(q); } if(N.length&&drin(K,k)) R.push({k,p:platz(K,k),name:N.sort((a,b)=>b.v-a.v)[0].name}); G[k]=p; G.vor[k]=L.filter(q=>q.v>v).map(q=>q.key); } return R.sort((a,b)=>a.p-b.p); }
/* Ist das einer, der noch spielt? */
const spieltNoch=name=>!!name&&!ALLE.some(q=>q[0]===name);
/* Top 10: eigener Bildschirm (L.ehrNeu 'leg:Liste:Platz:Name'), sonst eine Zeile. Kommt mehreres zusammen, zählt nur das Beste. */
function melde(K,keys){ const L=K.liga,R=vorbei(K,keys); if(!R.length) return ''; const q=R.find(z=>z.p<=TOP),b=q||R[0]; for(const z of R) if(z.k==='pkt'||z===b) A.moment(K,'leg',z.name+(z.k==='titel'||z.k==='mvp'?' eingeholt: ':' überholt: ')+'Platz '+z.p+' bei '+(z.k==='pkt'?'den Punkten':z.k==='a'?'den Assists':z.k==='r'?'den Rebounds':z.k==='titel'?'den Titeln':'den MVPs'),z.p);
 if(q) (L.ehrNeu=L.ehrNeu||[]).push(['leg',q.k,q.p,q.name].join(':')); return q?'':b.name+' überholt!'; }
const nachSpiel=K=>melde(K,['pkt','a','r']);

/* ---------- Speicher ---------- */
const sIch=K=>LISTEN.map(([k])=>ich(K,k)), stand=K=>K.leg.s={...kopie(K.leg.z),ich:sIch(K)};
/* Neue Saison. nochmal = dieselbe Saison von vorn: Was darin gesammelt wurde, ist wieder weg */
function saison(K,nochmal){ const G=K.leg; if(!G||!G.z) return; if(nochmal&&G.s){ const {ich:_,...z}=G.s; G.z=kopie(z); } stand(K); for(const [k] of LISTEN) G.vor[k]=aktive(K,k).filter(q=>q.v>ich(K,k)).map(q=>q.key); }
/* Stände bis 1.1.9 kennen die Aktiven nicht: Die früheren Saisons werden aus dem Schnitt geschätzt (Titel: wer heute beim damaligen Meister spielt), die laufende steht in L.sc. */
function lade(K){ const L=K.liga,G=K.leg||(K.leg=Object.fromEntries(LISTEN.map(([k])=>[k,fest(K,k)]))); if(G.z) return; G.z={}; G.vor={}; G.weg={}; for(const [k] of LISTEN){ G.vor[k]=[]; G.weg[k]=[]; } X.st.aktiv(K);
 const C=K.chronik?K.chronik.saisons:[], ids=[...A.IDS,...A.IDS.filter(t=>X.st.zweiter(t)).map(t=>t+'2')], dazu=(z,w,f)=>{ for(let i=0;i<3;i++) z[i]+=Math.round((w[i]||0)*f); };
 for(const id of ids) konto(K,wer(id)); konto(K,'milo'); if(L){
  for(const id of ids){ const key=wer(id),z=konto(K,key),p=X.lg.person(K,id),n=X.st.neu(K,key),w=[p.pkt,...X.lg.soll(p)]; for(let j=n?n.j:1;j<L.jahr;j++) dazu(z,w,A.LW.spiele*quote(K,key,j)); }
  { const z=konto(K,'milo'),p=X.lg.person(K,'milo'),w=X.lg.soll(p); for(const e of C) if(e.j<L.jahr&&e.milo) dazu(z,[e.milo.pkt,w[0]*e.milo.g,w[1]*e.milo.g],1); }
  for(const e of C) if(e.j<L.jahr) ehre(K,e); stand(K); { const s=G.s.ich,b=L.sum.box; s[0]-=b.pkt||0; s[1]-=b.a||0; s[2]-=b.r||0; const e=C.find(q=>q.j===L.jahr); if(e&&e.titel) s[3]--; if(L.ehren&&L.ehren.mvp) s[4]--; }
  for(const id of ids){ const z=L.sc[id]; if(z) dazu(konto(K,wer(id)),z.slice(1),quote(K,wer(id),L.jahr)); } if(L.milo.g) dazu(konto(K,'milo'),[L.milo.pkt,...(L.milo.x||[])],1); const e=C.find(q=>q.j===L.jahr); if(e) ehre(K,e); else if(L.geehrt&&L.mvp&&L.mvp[0]) mvp(K,L.mvp[0][0]); }
 else stand(K); for(const [k] of LISTEN) G.vor[k]=aktive(K,k).filter(q=>q.v>ich(K,k)).map(q=>q.key); }
function ehre(K,e){ const t=e.liga.meister; for(const id of [t,t+'2']){ const k=wer(id); if(k&&!(X.st.neu(K,k)&&X.st.neu(K,k).j>e.j)) konto(K,k)[3]++; } if(e.milo&&e.milo.team===t) konto(K,'milo')[3]++; const m=e.liga.mvp; if(m&&!m[2]){ const q=RIV===m[0]?'milo':[...A.IDS,...A.IDS.map(x=>x+'2')].map(id=>[id,id[3]?X.st.zweiter(id.slice(0,3)):X.st.von(id)]).filter(x=>x[1]&&x[1].name===m[0]).map(x=>x[1].key)[0]; if(q) konto(K,q)[4]++; } }

X.leg={LISTEN,FEST,TOP,TEILER,name,ich,platz,drin,liste,naechster,nachSpiel,melde,lade,saison,spiel,titel,mvp,aktive,spieltNoch,quote,LA,AKTIV};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
