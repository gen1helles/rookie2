// Passt sich die Grafik richtig an? Gedachte Handys: node dev/grafik_test.js
const {GR,Grafik}=require('../grafik.js'),ok=(b,t)=>{ if(!b) throw new Error(t); };
/* zeit(stufe) = Sekunden je Bild. Gibt die Stufen im Lauf zurück */
function lauf(zeit,A,n=6000){ const g=new Grafik(A),L=[g.s]; for(let i=0;i<n;i++){ g.bild(zeit(g.s)*(Math.random()<.02?3:1)); if(i%400===399&&g.wechsel()) L.push(g.s); } return L; }
const takt=(t,hz=60)=>Math.ceil(t*hz-1e-6)/hz, T=(n,L,b)=>{ console.log(n.padEnd(34),L.join(' → ')); ok(b,n); };
let L=lauf(()=>1/60); T('schnell, 60 Hz',L,L.length===1); L=lauf(()=>1/120); T('schnell, 120 Hz',L,L.length===1);
L=lauf(s=>[.026,.021,.016,.012,.01][s]); T('etwas zu langsam',L,L.at(-1)===2);
L=lauf(s=>takt([.05,.04,.03,.02,.015][s])); T('sehr schwach, fester Takt',L,L.at(-1)===4);
L=lauf(()=>1/30); T('Stromsparmodus, 30 Bilder',L,L.at(-1)<=GR.zurueck);
L=lauf(s=>[.09,.075,.06,.045,.035][s]); T('viel zu schwach',L,L.at(-1)===4);
L=lauf(()=>1/60,{s:3,t:Date.now()-864e5}); T('gestern Stufe 3, heute gut',L,L[0]===2&&L.length===1);
L=lauf(()=>1/60,{s:3,t:Date.now()-36e5}); T('vorhin Stufe 3',L,L[0]===3); console.log('in Ordnung');
