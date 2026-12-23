'use strict';
/* Teilen-Karte: eigene Figur als Bild, die gezeichnete Karte (1080 × 1440) und der Bildschirm zum Teilen. Was darauf steht, sagt karte.js.
   Das Bild entsteht auf dem Gerät und geht nur weg, wenn man selbst auf „Teilen“ tippt. Kann der Browser keine Bilder teilen, wird es gespeichert. */
const KARTE=(()=>{
 const {zeige,G,klick,sichern,weiter,hex}=KARH, R=KARRIERE, $=i=>document.getElementById(i), W=1080, H=1440, LINK=document.querySelector('meta[property="og:url"]').content, TEXT='Meine Karriere in Rookie: Legacy. Spiel mit: '+LINK;
 const POKAL=new Path2D('M7 3h10v2h4v3c0 2.6-1.8 4.6-4.3 5-.8 1.400-2 2.400-3.400 2.800V18H17v3H7v-3h3.700v-2.200C9.300 15.400 8.100 14.400 7.300 13 4.800 12.600 3 10.600 3 8V5h4zm0 4H5v1c0 1.200.7 2.200 1.700 2.700C6.600 10 7 8.500 7 7zm10 0c0 1.500.1 3 .3 3.700C18.300 10.200 19 9.200 19 8V7z'), YP=['#ffd23f','#c98f14'];
 const ZEICHEN='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.400 10.700 7.200-4.300M8.400 13.300l7.200 4.300"/></svg>';
 const mix=(a,b,t)=>{ const k=s=>Math.round((a>>s&255)*(1-t)+(b>>s&255)*t); return '#'+(k(16)<<16|k(8)<<8|k(0)).toString(16).padStart(6,'0'); }, trikot=K=>{ const t=R.karte.daten(K).team; return t?R.nba.team(t):{jersey:0xffd23f,shorts:0xfff4dc,num:'#2a1650'}; };
 /* Die eigene Figur im Trikot, freigestellt. null, wenn das Gerät es nicht schafft: Dann bleibt der Platz leer. */
 const figur=(K,o)=>{ const t=trikot(K); try{ return SPIEL.portraet({...K.spieler,jersey:t.jersey,shorts:t.shorts,numCol:t.num,band:t.shorts},o); }catch(e){ return null; } };
 function passt(g,t,schrift,gr,breit){ do{ g.font=schrift.replace('#',gr); gr-=2; }while(gr>16&&g.measureText(t).width>breit); return gr+2; }
 function male(K){ const D=R.karte.daten(K),T=trikot(K),c=document.createElement('canvas'),F='Kanit,"Trebuchet MS",sans-serif'; c.width=W; c.height=H; const g=c.getContext('2d'),rund=(x,y,w,h,r,f)=>{ g.fillStyle=f; g.beginPath(); g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h); g.fill(); };
  g.fillStyle='#1f1c4d'; g.fillRect(0,0,W,H);
  // Schräge Fläche in der Teamfarbe mit Strahlen, davor die Figur
  const farbe=mix(T.jersey,0x1f1c4d,.38); g.save(); g.beginPath(); g.moveTo(300,0); g.lineTo(W,0); g.lineTo(W,1000); g.lineTo(150,1000); g.closePath(); g.fillStyle=farbe; g.fill(); g.clip(); g.translate(690,520); g.fillStyle='#ffffff14'; for(let i=0;i<16;i++){ g.rotate(Math.PI/8); g.beginPath(); g.moveTo(0,0); g.lineTo(-150,-1200); g.lineTo(150,-1200); g.fill(); } g.fillStyle='#ffffff1f'; g.beginPath(); g.arc(0,-20,390,0,7); g.fill(); g.restore();
  g.fillStyle=YP[0]; g.beginPath(); g.moveTo(284,0); g.lineTo(304,0); g.lineTo(154,1000); g.lineTo(134,1000); g.fill();
  const f=figur(K,{w:900,h:1100}); g.textBaseline='alphabetic'; g.textAlign='left'; if(f) g.drawImage(f,250,46); 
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
 const datei=b=>new File([b],'rookie-karte.jpg',{type:'image/jpeg'}), teilbar=b=>{ try{ return !!navigator.canShare&&navigator.canShare({files:[datei(b)]}); }catch(e){ return false; } };
 /* Bildschirm. zu: wohin „Zurück“ führt */
 let lauf=0; function seite(K,zu=weiter){ const nr=++lauf; let url=''; const raus=()=>{ if(url) URL.revokeObjectURL(url); url=''; lauf++; zu(K); };
  zeige('<h2>Deine Karte</h2><div class="kartB"><img id="kBild" alt="Deine Karte" hidden></div>'+G('Teilen','kT')+G('Als Bild speichern','kD','leise')+G('Zurück','kW','leise'),0,''); const t=$('kT'),d=$('kD'); t.disabled=d.disabled=true; klick('kW',raus);
  const speichern=b=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='rookie-karte.jpg'; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),30000); if($('kD')) $('kD').textContent='Gespeichert ✓'; };
  const fertig=b=>{ if(nr!==lauf||!$('kBild')) return; if(!b){ zu(K); return; } url=URL.createObjectURL(b); $('kBild').src=url; $('kBild').hidden=false; const s=teilbar(b); t.disabled=d.disabled=false; if(!s){ t.hidden=true; d.className='gross'; } klick('kD',()=>speichern(b));
   klick('kT',()=>{ navigator.share({files:[datei(b)],text:TEXT}).catch(e=>{ if(e.name!=='AbortError'&&e.name!=='InvalidStateError'&&nr===lauf) speichern(b); }); }); };
  const F=document.fonts,schrift=F&&F.load?Promise.race([Promise.all(['italic 800 60px Kanit','700 40px Kanit','500 34px Kanit'].map(f=>F.load(f))),new Promise(r=>setTimeout(r,1500))]):Promise.resolve(); schrift.catch(()=>{}).then(()=>setTimeout(()=>{ if(nr===lauf) male(K).toBlob(fertig,'image/jpeg',.92); },30)); }
 /* Kleiner Knopf oben rechts auf Bildschirmen, die ohnehin kommen. Erst knopf() ins HTML, dann hoer(K, zurück) */
 const knopf=()=>`<button class="teil" id="kTeil" aria-label="Karte teilen">${ZEICHEN}</button>`, hoer=(K,zu)=>{ if($('kTeil')) klick('kTeil',()=>seite(K,zu)); };
 /* Zwischen den Spielen steht das Zeichen oben links, gegenüber von Haus und Einstellungen (Wunsch von Lukas). zeige() blendet es wieder aus. Hat der Bildschirm schon den kleinen Knopf, bleibt es weg. */
 const ecke=K=>{ const b=$('eTeil'); b.innerHTML=ZEICHEN; b.hidden=!!$('kTeil'); klick('eTeil',()=>seite(K)); };
 return {ecke,seite,knopf,hoer,figur,male,trikot,TEXT}; })();
/* Figur allein auf durchsichtigem Grund zeichnen: eigene kleine Bühne, derselbe Renderer, Ergebnis als Canvas */
function portraet(B,o,{w=900,h=1100,geste='karte'}={}){ const r=B.r,S=new THREE.Scene(),F=new Figur(S,o),cam=new THREE.PerspectiveCamera(24,w/h,.1,30),p={x:0,y:0,z:0,vx:0,vz:0,a:-.32,seed:1}; S.add(new THREE.HemisphereLight(0xfff4e6,0x6a62a8,1.9)); const l=new THREE.DirectionalLight(0xfff2dc,2.4); l.position.set(-3,6,6); S.add(l);
 F.geste=geste; F.cheer=9; for(let i=0;i<90;i++) F.update(1/60,p,{mode:'',t:0}); let ball=null; if(geste==='karte'){ ball=new THREE.Mesh(B.ball.geometry,B.ball.material); ball.add(new THREE.Mesh(new THREE.SphereGeometry(.176,16,12),OUTM)); const q=F.ha[1].position; ball.position.set(q.x*FS-.02,q.y*FS+.02,q.z*FS+.1); ball.rotation.set(.5,.4,.3); S.add(ball); }
 if(geste==='arme'){ cam.position.set(0,1.1,6.4); cam.lookAt(0,1.28,0); } else { cam.position.set(0,1,5.5); cam.lookAt(0,1.17,0); } const T=new THREE.WebGLRenderTarget(w,h,{samples:4}); T.texture.colorSpace=THREE.SRGBColorSpace; T.texture.internalFormat='RGBA8'; T.isXRRenderTarget=true; // so schreibt three.js fertige Bildschirmfarben ins Ziel, wie auf der Leinwand. Das feste Format braucht die Kantenglättung, sonst bleibt das Bild leer
 const a=r.getClearAlpha(),f=new THREE.Color(); r.getClearColor(f); const D=new Uint8Array(w*h*4); try{ r.setClearColor(0,0); r.setRenderTarget(T); r.clear(); r.render(S,cam); r.readRenderTargetPixels(T,0,0,w,h,D); } finally{ r.setRenderTarget(null); r.setClearColor(f,a); T.dispose(); F.g.traverse(m=>{ if(m.material&&m.material!==OUTM){ m.material.map&&m.material.map.dispose(); m.material.dispose(); } }); if(ball) ball.children[0].geometry.dispose(); }
 const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'),I=g.createImageData(w,h),Z=I.data; for(let y=0;y<h;y++) for(let x=0,i=(h-1-y)*w*4,j=y*w*4;x<w;x++,i+=4,j+=4){ const q=D[i+3]; if(!q) continue; const k=255/q; Z[j]=D[i]*k; Z[j+1]=D[i+1]*k; Z[j+2]=D[i+2]*k; Z[j+3]=q; } g.putImageData(I,0,0); return c; }
