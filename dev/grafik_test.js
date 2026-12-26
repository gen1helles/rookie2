// Passt sich die Grafik richtig an? Gedachte Handys: node dev/grafik_test.js
const {GR,Grafik}=require('../grafik.js'),ok=(b,t)=>{ if(!b) throw new Error(t); };
/* zeit(stufe) = Sekunden je Bild. Gibt die Stufen im Lauf zurück, L.meist = Stufe, auf der es in der zweiten Hälfte am längsten war (dazwischen kurze Versuche, ob es schärfer geht) */
function lauf(zeit,A,n=6000){ const g=new Grafik(A),L=[g.s],Z=GR.stufen.map(()=>0); for(let i=0;i<n;i++){ if(i>n/2) Z[g.s]++; g.bild(zeit(g.s)*(Math.random()<.02?3:1)); if(i%400===399&&g.wechsel()) L.push(g.s); } L.meist=Z.indexOf(Math.max(...Z)); return L; }
const takt=(t,hz=60)=>Math.ceil(t*hz-1e-6)/hz, T=(n,L,b)=>{ console.log(n.padEnd(34),L.join(' → ')); ok(b,n); };
let L=lauf(()=>1/60); T('schnell, 60 Hz',L,L.length===1); L=lauf(()=>1/120); T('schnell, 120 Hz',L,L.length===1);
L=lauf(s=>[.026,.021,.016,.012,.01][s]); T('etwas zu langsam',L,L.meist===2);
L=lauf(s=>takt([.05,.04,.03,.02,.015][s])); T('sehr schwach, fester Takt',L,L.meist===4);
L=lauf(()=>1/30); T('Stromsparmodus, 30 Bilder',L,L.at(-1)<=GR.zurueck);
L=lauf(s=>[.09,.075,.06,.045,.035][s]); T('viel zu schwach',L,L.meist===4);
const V=GR.v,H=36e5,jetzt=Date.now();
L=lauf(()=>1/60,{v:V,s:3,t:jetzt-24*H}); T('gestern Stufe 3, heute gut',L,L[0]===2&&L.at(-1)===0);
L=lauf(()=>1/60,{v:V,s:3,t:jetzt-H}); T('vorhin Stufe 3, jetzt gut',L,L[0]===3&&L.at(-1)===0);
L=lauf(()=>1/60,{s:3,t:jetzt-H}); T('gespeichert vor 1.2.2.2',L,L[0]===0&&L.length===1);
{ let i=0; L=lauf(()=>i++<600?.03:1/60); T('ruckelt nur am Anfang',L,L.length>1&&L.at(-1)===0); }
{ let i=0; L=lauf(()=>{ const q=i++%1200; return q>=300&&q<330?.05:1/60; }); T('Hänger von 1,5 s',L,L.length===1); }
{ let i=0; L=lauf(()=>i++<3000?1/30:1/60,null,9000); T('Stromsparmodus endet',L,L.at(-1)===0); }
/* Zu schwach für Stufe 0: Wie oft wird es in 30 Minuten dort wieder versucht? */
L=lauf(s=>s?1/60:.025,null,108000); T('Versuche in 30 Minuten',[L.length-1+' Wechsel'],L.filter(s=>!s).length<=4&&L.at(-1)===1);
/* Die bessere Stufe vom Start wird gespeichert, wenn sie hält, sonst bliebe es für immer bei der alten */
{ const g=new Grafik({v:V,s:2,t:jetzt-24*H},jetzt,false); for(let i=0;i<600;i++) g.bild(1/60); T('Stufe vom Start gemerkt',[g.s],g.sichern&&g.stand.s===1&&!g.sichern); }
console.log('in Ordnung');
