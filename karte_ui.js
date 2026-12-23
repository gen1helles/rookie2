'use strict';
/* Teilen-Karte: eigene Figur als Bild, die gezeichnete Karte (1080 × 1440) und der Bildschirm zum Teilen. Was darauf steht, sagt karte.js.
   Das Bild entsteht auf dem Gerät und geht nur weg, wenn man selbst auf „Teilen“ tippt. Kann der Browser keine Bilder teilen, wird es gespeichert. */
const KARTE=(()=>{
 const {zeige,G,klick,sichern,weiter,hex}=KARH, R=KARRIERE, $=i=>document.getElementById(i), W=1080, H=1440, LINK=document.querySelector('meta[property="og:url"]').content, TEXT='Meine Karriere in Rookie: Legacy. Spiel mit: '+LINK, TITEL='Ich bin Meister in Rookie: Legacy! Spiel mit: '+LINK;
 const POKAL=new Path2D('M7 3h10v2h4v3c0 2.6-1.8 4.6-4.3 5-.8 1.400-2 2.400-3.400 2.800V18H17v3H7v-3h3.700v-2.200C9.300 15.400 8.100 14.400 7.300 13 4.800 12.600 3 10.600 3 8V5h4zm0 4H5v1c0 1.200.7 2.200 1.700 2.700C6.600 10 7 8.500 7 7zm10 0c0 1.500.1 3 .3 3.700C18.300 10.200 19 9.200 19 8V7z'), YP=['#ffd23f','#c98f14'];
 const ZEICHEN='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.400 10.700 7.200-4.300M8.400 13.300l7.200 4.300"/></svg>';
 const mix=(a,b,t)=>{ const k=s=>Math.round((a>>s&255)*(1-t)+(b>>s&255)*t); return '#'+(k(16)<<16|k(8)<<8|k(0)).toString(16).padStart(6,'0'); }, trikot=(K,wo)=>{ const t=wo||R.karte.daten(K).team; return t?R.nba.team(t):{jersey:0xffd23f,shorts:0xfff4dc,num:'#2a1650'}; };
 /* Die eigene Figur im Trikot, freigestellt. null, wenn das Gerät es nicht schafft: Dann bleibt der Platz leer. */
 const figur=(K,o,wo)=>{ const t=trikot(K,wo); try{ return SPIEL.portraet({...K.spieler,jersey:t.jersey,shorts:t.shorts,numCol:t.num,band:t.shorts},o); }catch(e){ return null; } };
 function passt(g,t,schrift,gr,breit){ do{ g.font=schrift.replace('#',gr); gr-=2; }while(gr>16&&g.measureText(t).width>breit); return gr+2; }
 function male(K,j){ const c=j?maleMeister(K,j):maleNormal(K); if(FEST.an()) FEST.rahmen(c.getContext('2d'),W,H,!j); return c; }
 function maleNormal(K){ const D=R.karte.daten(K),T=trikot(K),c=document.createElement('canvas'),F='Kanit,"Trebuchet MS",sans-serif'; c.width=W; c.height=H; const g=c.getContext('2d'),rund=(x,y,w,h,r,f)=>{ g.fillStyle=f; g.beginPath(); g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h); g.fill(); };
  g.fillStyle='#1f1c4d'; g.fillRect(0,0,W,H);
  // Schräge Fläche in der Teamfarbe mit Strahlen, davor die Figur
  const farbe=mix(T.jersey,0x1f1c4d,.38); g.save(); g.beginPath(); g.moveTo(300,0); g.lineTo(W,0); g.lineTo(W,1000); g.lineTo(150,1000); g.closePath(); g.fillStyle=farbe; g.fill(); g.clip(); g.translate(690,520); g.fillStyle='#ffffff14'; for(let i=0;i<16;i++){ g.rotate(Math.PI/8); g.beginPath(); g.moveTo(0,0); g.lineTo(-150,-1200); g.lineTo(150,-1200); g.fill(); } g.fillStyle='#ffffff1f'; g.beginPath(); g.arc(0,-20,390,0,7); g.fill(); g.restore();
  g.fillStyle=YP[0]; g.beginPath(); g.moveTo(284,0); g.lineTo(304,0); g.lineTo(154,1000); g.lineTo(134,1000); g.fill();
  const f=figur(K,{w:900,h:1100,fest:FEST.an()}); g.textBaseline='alphabetic'; g.textAlign='left'; if(f) g.drawImage(f,250,46); 
  g.fillStyle=YP[0]; g.font=`italic 800 60px ${F}`; g.fillText('Rookie:',52,104); g.fillText('Legacy',46,164); 
  // Name und Team
  const v=g.createLinearGradient(0,800,0,1000); v.addColorStop(0,'#1f1c4d00'); v.addColorStop(1,'#1f1c4d'); g.fillStyle=v; g.fillRect(0,800,W,201); g.lineJoin='round'; passt(g,D.name,`italic 800 #px ${F}`,150,W-100); g.lineWidth=26; g.strokeStyle='#1f1c4d'; g.strokeText(D.name,50,932); g.fillStyle='#fff'; g.fillText(D.name,50,932);
  const tm=D.teamName+' · '+D.wann; passt(g,tm,`700 #px ${F}`,46,W-100); g.lineWidth=14; g.strokeText(tm,52,994); g.fillStyle=YP[0]; g.fillText(tm,52,994);
  // Schnitt
  rund(44,1024,W-88,168,30,'#343180'); g.textAlign='center'; D.schnitt.forEach((z,i)=>{ const x=44+(W-88)*(i+.5)/3; g.fillStyle='#fff'; g.font=`italic 800 88px ${F}`; g.fillText(z,x-4,1112); g.fillStyle='#d9d3f5'; g.font=`500 32px ${F}`; g.fillText(['Punkte','Assists','Rebounds'][i],x,1164); });
  // Kleine Marke auf der Kante: worauf sich die Zahlen beziehen
  g.font=`700 27px ${F}`; { const b=g.measureText(D.was).width+40; rund((W-b)/2,1006,b,40,20,YP[0]); g.fillStyle='#2a1650'; g.fillText(D.was,W/2,1035); }
  // Bestes Spiel
  if(D.best){ const a='Bestes Spiel',p=D.best.v+' Punkte'; g.textAlign='left'; g.font=`500 34px ${F}`; g.fillStyle='#d9d3f5'; g.fillText(a,56,1250); g.textAlign='right'; const gg=D.best.g?' gegen '+D.best.g:''; passt(g,p+gg,`700 #px ${F}`,38,W-120-230); g.fillStyle='#fff'; g.fillText(p+gg,W-56,1250); }
  // Erfolge
  const n=D.erfolge.length,b=(W-88-(n-1)*18)/Math.max(1,n); g.textAlign='center'; D.erfolge.forEach(([gross,klein],i)=>{ const x=44+i*(b+18),m=x+b/2; rund(x,1282,b,118,26,YP[0]); g.fillStyle='#2a1650'; if(gross){ passt(g,gross,`italic 800 #px ${F}`,56,b-30); g.fillText(gross,m-3,1340); } else { g.save(); g.translate(m-30,1284); g.scale(2.5,2.5); g.fill(POKAL); g.restore(); } passt(g,klein,`700 #px ${F}`,33,b-28); g.fillText(klein,m,1383); });
  return c; }
 /* Meister-Karte: eigenes Plakat statt der Spielerkarte. Schrift oben quer, davor das jubelnde Team mit dem Pokal, unten die Playoffs. Fehlt etwas im Spielstand, rückt der Rest zusammen. */
 function maleMeister(K,j){ const D=R.karte.meister(K,j),T=trikot(K,D.team),c=document.createElement('canvas'),F='Kanit,"Trebuchet MS",sans-serif',DU='#120f33',GO='#ffd23f'; c.width=W; c.height=H; const g=c.getContext('2d'),rund=(x,y,w,h,r,f)=>{ g.fillStyle=f; g.beginPath(); g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h); g.fill(); }, text=(t,x,y,f,rand)=>{ if(rand){ g.lineWidth=rand; g.strokeStyle=DU; g.strokeText(t,x,y); } g.fillStyle=f; g.fillText(t,x,y); };
  g.lineJoin='round'; g.textBaseline='alphabetic'; g.textAlign='center';
  // Halle: Teamfarbe, goldene Strahlen vom Pokal aus
  const PX=540,PY=410,v=g.createRadialGradient(PX,PY,60,PX,PY,900); v.addColorStop(0,mix(T.jersey,0xffd23f,.3)); v.addColorStop(.5,mix(T.jersey,0x1f1c4d,.5)); v.addColorStop(1,DU); g.fillStyle=v; g.fillRect(0,0,W,H);
  g.save(); g.translate(PX,PY); const s=g.createRadialGradient(0,0,40,0,0,820); s.addColorStop(0,'#ffd23fb0'); s.addColorStop(1,'#ffd23f00'); g.fillStyle=s; for(let i=0;i<18;i++){ g.rotate(Math.PI/9); g.beginPath(); g.moveTo(0,0); g.lineTo(-75,-1000); g.lineTo(75,-1000); g.fill(); } g.restore();
  // Konfetti: feste Plätze, damit jede Karte gleich aussieht. vorn: vor dem Team, größer und nur am Rand
  const flitter=(n,vorn)=>{ for(let i=0;i<n;i++){ const a=(i*.618034+(vorn?.31:0))%1,b=(i*.754878+.13)%1,x=vorn?(a<.5?a*.44:1-(1-a)*.44)*W:a*W,q=vorn?26+i%4*7:13+i%5*4; g.save(); g.translate(x,b*930+10); g.rotate(i*1.7); g.transform(1,0,.35,1,0,0); g.fillStyle=[GO,'#ff6f59','#1cbcab','#fff4dc'][i%4]; g.fillRect(-q/2,-q*.3,q,q*.6); g.restore(); } };
  flitter(90);
  passt(g,'MEISTER',`italic 800 #px ${F}`,270,W-110); { const y=g.createLinearGradient(0,70,0,270); y.addColorStop(0,'#fff3b8'); y.addColorStop(.55,GO); y.addColorStop(1,'#e09a12'); text('MEISTER',W/2-8,262,y,34); }
  const f=figur(K,{w:1080,h:900,geste:'pokal',fest:FEST.an()},D.team); if(f) g.drawImage(f,0,212); flitter(22,1);
  // Name und Team
  const U=!!D.schnitt,O=D.weg.length>0,B=!!D.best, unten=1396, yW=unten-(O?164:0), yB=yW-(B?62:0), yS=yB-(U?158:0)-(O||B?16:0), yN=yS-(U?104:70);
  { const v=g.createLinearGradient(0,yN-250,0,yN-10); v.addColorStop(0,DU+'00'); v.addColorStop(1,DU); g.fillStyle=v; g.fillRect(0,yN-250,W,241); g.fillStyle=DU; g.fillRect(0,yN-10,W,H); }
  passt(g,D.name,`italic 800 #px ${F}`,150,W-120); text(D.name,W/2-4,yN,'#fff',26);
  const tm=D.teamName+' · '+D.wann; passt(g,tm,`700 #px ${F}`,44,W-120); text(tm,W/2,yN+56,GO,12);
  // Schnitt in den Playoffs
  if(U){ rund(44,yS,W-88,150,28,'#343180'); D.schnitt.forEach((z,i)=>{ const x=44+(W-88)*(i+.5)/3; g.font=`italic 800 82px ${F}`; text(z,x-4,yS+86,'#fff'); g.font=`500 31px ${F}`; text(['Punkte','Assists','Rebounds'][i],x,yS+131,'#d9d3f5'); }); g.font=`700 27px ${F}`; const t='Playoff-Schnitt',b=g.measureText(t).width+40; rund((W-b)/2,yS-20,b,40,20,GO); text(t,W/2,yS+9,'#2a1650'); }
  if(B){ g.textAlign='left'; g.font=`500 34px ${F}`; text('Bestes Spiel',56,yB+38,'#d9d3f5'); g.textAlign='right'; const t=D.best.v+' Punkte gegen '+D.best.g; passt(g,t,`700 #px ${F}`,38,W-350); text(t,W-56,yB+38,'#fff'); g.textAlign='center'; }
  // Der Weg zum Titel, das Finale in Gold
  D.weg.forEach((q,i)=>{ const b=(W-88-42)/4,x=44+i*(b+14),m=x+b/2,z=i===3; rund(x,yW,b,152,24,z?GO:'#343180'); g.font=`500 28px ${F}`; text(q.runde,m,yW+37,z?'#2a1650':'#d9d3f5'); if(q.s!=null){ g.font=`italic 800 66px ${F}`; text(q.s+':'+q.n,m-3,yW+98,z?'#2a1650':'#fff'); } passt(g,q.g,`700 #px ${F}`,q.s!=null?31:40,b-22); text(q.g,m,yW+(q.s!=null?135:100),z?'#2a1650':'#fff'); });
  // Marken: der wievielte Titel, Finals-MVP. Dazu Name des Spiels und Rahmen
  const M=[D.titel>1?D.titel+'. Titel':'',D.fmvp?'Finals-MVP':''].filter(Boolean); g.font=`italic 800 40px ${F}`; M.forEach((t,i)=>{ const b=g.measureText(t).width+48,x=i||!D.titel||D.titel<2?W-56-b:56; rund(x,300,b,62,31,'#fff4dc'); text(t,x+b/2-2,345,'#2a1650'); });
  g.font=`italic 800 34px ${F}`; text('Rookie: Legacy',W/2,62,'#fff4dc',10); g.strokeStyle=GO; g.lineWidth=14; g.beginPath(); g.roundRect?g.roundRect(14,14,W-28,H-28,34):g.rect(14,14,W-28,H-28); g.stroke(); return c; }
 const NAME=j=>j?'rookie-meister.jpg':'rookie-karte.jpg', datei=(b,j)=>new File([b],NAME(j),{type:'image/jpeg'}), teilbar=b=>{ try{ return !!navigator.canShare&&navigator.canShare({files:[datei(b)]}); }catch(e){ return false; } };
 /* Bildschirm. zu: wohin „Zurück“ führt. j: Meister-Karte dieser Saison statt der normalen */
 let lauf=0; function seite(K,zu=weiter,j=0){ const nr=++lauf; let url=''; const raus=()=>{ if(url) URL.revokeObjectURL(url); url=''; lauf++; zu(K); };
  zeige(`<h2>${j?'Meister-Karte':'Deine Karte'}</h2><div class="kartB"><img id="kBild" alt="${j?'Meister-Karte':'Deine Karte'}" hidden></div>`+G('Teilen','kT')+G('Als Bild speichern','kD','leise')+G('Zurück','kW','leise'),0,''); const t=$('kT'),d=$('kD'); t.disabled=d.disabled=true; klick('kW',raus);
  const speichern=b=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=NAME(j); document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),30000); if($('kD')) $('kD').textContent='Gespeichert ✓'; };
  const fertig=b=>{ if(nr!==lauf||!$('kBild')) return; if(!b){ zu(K); return; } url=URL.createObjectURL(b); $('kBild').src=url; $('kBild').hidden=false; const s=teilbar(b); t.disabled=d.disabled=false; if(!s){ t.hidden=true; d.className='gross'; } klick('kD',()=>speichern(b));
   klick('kT',()=>{ navigator.share({files:[datei(b,j)],text:j?TITEL:TEXT}).catch(e=>{ if(e.name!=='AbortError'&&e.name!=='InvalidStateError'&&nr===lauf) speichern(b); }); }); };
  const F=document.fonts,schrift=F&&F.load?Promise.race([Promise.all(['italic 800 60px Kanit','700 40px Kanit','500 34px Kanit'].map(f=>F.load(f))),new Promise(r=>setTimeout(r,1500))]):Promise.resolve(); schrift.catch(()=>{}).then(()=>setTimeout(()=>{ if(nr===lauf) male(K,j).toBlob(fertig,'image/jpeg',.92); },30)); }
 /* Kleiner Knopf oben rechts auf Bildschirmen, die ohnehin kommen. Erst knopf() ins HTML, dann hoer(K, zurück, Saison des Titels) */
 const knopf=()=>`<button class="teil" id="kTeil" aria-label="Karte teilen">${ZEICHEN}</button>`, hoer=(K,zu,j)=>{ if($('kTeil')) klick('kTeil',()=>seite(K,zu,j||0)); };
 /* Zwischen den Spielen steht das Zeichen oben links, gegenüber von Haus und Einstellungen (Wunsch von Lukas). zeige() blendet es wieder aus. Hat der Bildschirm schon den kleinen Knopf, bleibt es weg. */
 const ecke=K=>{ const b=$('eTeil'); b.innerHTML=ZEICHEN; b.hidden=!!$('kTeil'); klick('eTeil',()=>seite(K)); };
 return {ZEICHEN,ecke,seite,knopf,hoer,figur,male,trikot,TEXT}; })();
/* Figur allein auf durchsichtigem Grund zeichnen: eigene kleine Bühne, derselbe Renderer, Ergebnis als Canvas */
function portraet(B,o,{w=900,h=1100,geste='karte',pokal=null,mit=[],fest=false}={}){ const r=B.r,S=new THREE.Scene(),F=new Figur(S,o),cam=new THREE.PerspectiveCamera(24,w/h,.1,30),p={x:0,y:0,z:0,vx:0,vz:0,a:-.32,seed:1}; S.add(new THREE.HemisphereLight(0xfff4e6,0x6a62a8,1.9)); const l=new THREE.DirectionalLight(0xfff2dc,2.4); l.position.set(-3,6,6); S.add(l);
 if(pokal){ p.a=0; F.t=0; F.ph=0; } F.muetze(fest); F.geste=pokal?'arme':geste; F.cheer=9; if(pokal||geste==='arme') F.miene('froh',9); for(let i=0;i<90;i++) F.update(1/60,p,{mode:'',t:0}); let ball=null; const Fs=[F];
 // Meister: der Pokal in den erhobenen Händen, dahinter das Team, jeder in einem anderen Moment des Jubels
 if(pokal){ const [a,b]=F.hand; pokal.metall.color.set(0xffc93c); pokal.position.set(0,(a.y+b.y)/2*FS+.02,(a.z+b.z)/2*FS); pokal.rotation.y=.35; S.add(pokal); mit.forEach((o,i)=>{ const f=new Figur(S,o); f.muetze(fest); const x=[-.98,.98,-1.75,1.75][i],q={...p,x,z:i<2?-.7:-1.5,a:-x*.14,seed:i+2}; f.t=f.ph=i; f.geste='arme'; f.cheer=9; f.miene('froh',9); for(let n=0;n<70+i*9;n++) f.update(1/60,q,{mode:'',t:0}); Fs.push(f); }); } if(geste==='karte'){ ball=new THREE.Mesh(B.ball.geometry,B.ball.material); ball.add(new THREE.Mesh(new THREE.SphereGeometry(.176,16,12),OUTM)); const q=F.ha[1].position; ball.position.set(q.x*FS-.02,q.y*FS+.02,q.z*FS+.1); ball.rotation.set(.5,.4,.3); S.add(ball); }
 if(pokal){ cam.position.set(0,1.5,7.6); cam.lookAt(0,1.42,0); } else if(geste==='arme'){ cam.position.set(0,1.1,6.4); cam.lookAt(0,1.28,0); } else if(fest){ cam.position.set(0,1.12,6.4); cam.lookAt(0,1.36,0); } else { cam.position.set(0,1,5.5); cam.lookAt(0,1.17,0); } const T=new THREE.WebGLRenderTarget(w,h,{samples:4}); T.texture.colorSpace=THREE.SRGBColorSpace; T.texture.internalFormat='RGBA8'; T.isXRRenderTarget=true; // so schreibt three.js fertige Bildschirmfarben ins Ziel, wie auf der Leinwand. Das feste Format braucht die Kantenglättung, sonst bleibt das Bild leer
 const a=r.getClearAlpha(),f=new THREE.Color(); r.getClearColor(f); const D=new Uint8Array(w*h*4); try{ r.setClearColor(0,0); r.setRenderTarget(T); r.clear(); r.render(S,cam); r.readRenderTargetPixels(T,0,0,w,h,D); } finally{ r.setRenderTarget(null); r.setClearColor(f,a); T.dispose(); for(const f of Fs) f.g.traverse(m=>{ if(m.material&&m.material!==OUTM){ m.material.map&&m.material.map.dispose(); m.material.dispose(); } }); if(pokal) pokal.traverse(m=>{ if(m.geometry) m.geometry.dispose(); if(m.material&&m.material!==OUTM) m.material.dispose(); }); if(ball) ball.children[0].geometry.dispose(); }
 const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'),I=g.createImageData(w,h),Z=I.data; for(let y=0;y<h;y++) for(let x=0,i=(h-1-y)*w*4,j=y*w*4;x<w;x++,i+=4,j+=4){ const q=D[i+3]; if(!q) continue; const k=255/q; Z[j]=D[i]*k; Z[j+1]=D[i+1]*k; Z[j+2]=D[i+2]*k; Z[j+3]=q; } g.putImageData(I,0,0); return c; }
