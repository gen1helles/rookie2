'use strict';
/* Teilen-Karte einer Serie im Platzhirsch (1080 × 1440): Zahl der Siege, das Team, jedes Spiel mit Ergebnis, die Vorteile. Den Bildschirm dazu liefert KARTE.blatt (karte_ui.js).
   D: {name, typ, nr, spiele, erg [[Kürzel, m, g, Farbe]], vor [Vorteile], marke (Street Level oder Woche, sonst leer), team [Aussehen mit Trikot, zuerst man selbst], rekord}. Das letzte Spiel steht nie mit Namen da, wer es noch vor sich hat, soll es nicht erfahren */
const GNKARTE=(()=>{
 const W=1080,H=1440,F='Kanit,"Trebuchet MS",sans-serif',DU='#120f33',NA='#1f1c4d',GO='#ffd23f',LI='#343180';
 /* Himmel wie auf dem Platz: Je weiter die Serie, desto später der Tag */
 const HIMMEL=[[0,'#63b7ea','#ffd98a'],[3,'#8a5fc0','#ff9a5c'],[5,'#4a3a9a','#e0668a'],[7,'#161339','#4b3fa8']], c3=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)), mix=(a,b,t)=>{ const p=c3(a),q=c3(b); return 'rgb('+p.map((x,i)=>Math.round(x+(q[i]-x)*t)).join()+')'; };
 const himmel=n=>{ let i=0; while(i<HIMMEL.length-2&&n>HIMMEL[i+1][0]) i++; const a=HIMMEL[i],b=HIMMEL[i+1],t=Math.max(0,Math.min(1,(n-a[0])/(b[0]-a[0]))); return [mix(a[1],b[1],t),mix(a[2],b[2],t)]; };
 const passt=(g,t,s,gr,breit)=>{ do{ g.font=s.replace('#',gr); gr-=2; }while(gr>16&&g.measureText(t).width>breit); };
 /* Symbol aus zeichen.js auf die Karte malen */
 function symbol(g,k,x,y,gr,farbe){ g.save(); g.translate(x-gr/2,y-gr/2); g.scale(gr/24,gr/24); g.lineWidth=2.4; g.lineCap=g.lineJoin='round'; g.strokeStyle=g.fillStyle=farbe; for(const m of ZEICHEN(k).matchAll(/<path d="([^"]+)"( fill)?/g)){ const p=new Path2D(m[1]); if(m[2]) g.fill(p); g.stroke(p); } g.restore(); }
 function male(D){ const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'),alles=D.nr>=D.spiele,rund=(x,y,w,h,r,f)=>{ g.fillStyle=f; g.beginPath(); g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h); g.fill(); },text=(t,x,y,f,rand,rf=DU)=>{ if(rand){ g.lineWidth=rand; g.strokeStyle=rf; g.strokeText(t,x,y); } g.fillStyle=f; g.fillText(t,x,y); };
  g.lineJoin='round'; g.textBaseline='alphabetic'; const [o,u]=himmel(D.nr),v=g.createLinearGradient(0,0,0,860); v.addColorStop(0,o); v.addColorStop(1,u); g.fillStyle=v; g.fillRect(0,0,W,H);
  // Strahlen, Zaun und Leute als Umriss: Je mehr Siege, desto voller
  g.save(); g.translate(W/2,560); g.fillStyle=alles?'#ffd23f38':'#ffffff1f'; for(let i=0;i<16;i++){ g.rotate(Math.PI/8); g.beginPath(); g.moveTo(0,0); g.lineTo(-95,-1100); g.lineTo(95,-1100); g.fill(); } g.restore();
  g.strokeStyle='#1f1c4d59'; g.lineWidth=4; g.beginPath(); for(let x=-420;x<W+420;x+=46){ g.moveTo(x,430); g.lineTo(x+420,850); g.moveTo(x+420,430); g.lineTo(x,850); } g.stroke(); g.lineWidth=12; g.strokeStyle='#1f1c4d'; g.beginPath(); g.moveTo(0,428); g.lineTo(W,428); for(let x=60;x<W;x+=240){ g.moveTo(x,428); g.lineTo(x,860); } g.stroke();
  const leute=Math.round(3+D.nr*3.2); g.fillStyle=NA; for(let i=0;i<leute;i++){ const x=((i*.618034+.07)%1)*W,h=600+(i*37)%70,hoch=(i*7)%3===0&&D.nr>2; g.beginPath(); g.arc(x,h,40,0,7); g.fill(); g.beginPath(); g.roundRect?g.roundRect(x-54,h+34,108,300,46):g.rect(x-54,h+34,108,300); g.fill(); if(hoch){ g.lineWidth=26; g.lineCap='round'; g.strokeStyle=NA; g.beginPath(); g.moveTo(x+40,h+70); g.lineTo(x+66,h-52); g.stroke(); if(D.nr>4){ rund(x+50,h-104,34,58,8,NA); g.fillStyle='#eaf2ff'; g.beginPath(); g.arc(x+67,h-84,9,0,7); g.fill(); g.fillStyle='#eaf2ff3a'; g.beginPath(); g.arc(x+67,h-84,34,0,7); g.fill(); g.fillStyle=NA; } } }
  // Name des Modus
  g.textAlign='center'; passt(g,'PLATZHIRSCH',`italic 800 #px ${F}`,190,W-130); if(alles){ const y=g.createLinearGradient(0,70,0,230); y.addColorStop(0,'#fff3b8'); y.addColorStop(.55,GO); y.addColorStop(1,'#e09a12'); text('PLATZHIRSCH',W/2-6,236,y,30); } else text('PLATZHIRSCH',W/2-6,236,'#fff',30); g.font=`italic 800 36px ${F}`; text('Rookie: Legacy'+(D.marke?' · '+D.marke:''),W/2,82,GO,12);
  // Das Team
  let f=null; try{ const [ich,...mit]=D.team; f=SPIEL.portraet(ich,{w:1080,h:760,geste:'karte',team:mit,fest:FEST.an()}); }catch(e){} if(f) g.drawImage(f,0,214);
  { const y=g.createLinearGradient(0,760,0,960); y.addColorStop(0,DU+'00'); y.addColorStop(1,DU); g.fillStyle=y; g.fillRect(0,760,W,201); g.fillStyle=DU; g.fillRect(0,960,W,H); }
  // Siege, daneben Name und Spielertyp
  g.textAlign='left'; const z=String(D.nr); g.font=`italic 800 330px ${F}`; const b=g.measureText(z).width; text(z,44,1064,GO,34); g.font=`italic 800 84px ${F}`; text(D.nr===1?'Sieg':'Siege',72+b,956,'#fff',22); const tz=D.name+' · '+D.typ; passt(g,tz,`700 #px ${F}`,46,W-130-b); text(tz,74+b,1034,GO,12);
  if(D.rekord&&!alles){ g.font=`italic 800 36px ${F}`; const t='Rekord',q=g.measureText(t).width+44; rund(W-52-q,898,q,58,29,'#fff4dc'); text(t,W-52-q+20,940,'#2a1650'); } if(alles) symbol(g,'oneman',W-120,920,104,GO);
  // Jedes Spiel: Ergebnis, Gegner, Farbe der Crew
  const n=D.spiele,bw=(W-88-(n-1)*12)/n; g.textAlign='center'; for(let i=0;i<n;i++){ const e=D.erg[i],x=44+i*(bw+12),m=x+bw/2,s=e&&e[1]>e[2]; rund(x,1104,bw,140,20,e?s?LI:'#5a2440':'#1c1945'); if(!e){ g.fillStyle='#4b47a8'; g.beginPath(); g.arc(m,1174,9,0,7); g.fill(); continue; } rund(x+18,1116,bw-36,10,5,e[3]); passt(g,e[1]+':'+e[2],`italic 800 #px ${F}`,48,bw-14); text(e[1]+':'+e[2],m-2,1184,s?'#fff':'#ff9a8c'); if(i===n-1) symbol(g,'pokal',m,1216,34,GO); else { passt(g,e[0],`700 #px ${F}`,25,bw-14); text(e[0],m,1224,'#d9d3f5'); } }
  // Vorteile
  const V=D.vor.slice(0,9),vb=Math.min(104,(W-88-(V.length-1)*14)/Math.max(1,V.length)),x0=(W-(V.length*vb+(V.length-1)*14))/2; V.forEach((k,i)=>{ const x=x0+i*(vb+14); rund(x,1268,vb,104,24,GO); symbol(g,k,x+vb/2,1320,62,'#2a1650'); });
  g.strokeStyle=alles?GO:'#fff4dc'; g.lineWidth=14; g.beginPath(); g.roundRect?g.roundRect(14,14,W-28,H-28,34):g.rect(14,14,W-28,H-28); g.stroke(); if(FEST.an()) FEST.rahmen(g,W,H,false); return c; }
 const text=(n,m='')=>(n===7&&!m?'Alle 7 geschlagen: Der Platz gehört mir.':n+(n===1?' Sieg':' Siege')+' am Stück bei Platzhirsch in Rookie: Legacy'+(m?', '+m:'')+'. Schaffst du mehr?');
 return {male,seite:(D,zu)=>KARTE.blatt({titel:'Deine Serie',name:'rookie-platzhirsch.jpg',text:text(D.nr,D.marke),male:()=>male(D),zu})}; })();
