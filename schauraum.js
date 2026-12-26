'use strict';
/* Der Showroom in 3D (nur Bild): runder Raum mit einer Drehscheibe, darauf genau ein Ding. Läuft in heim.js mit wie momente.js: gleiche Leinwand, gleicher Aufbau in Scheiben, gleich viele Lampen (sonst müssten alle Schattierer neu entstehen).
   Häuser, Hund, Spielzimmer, Yacht und Jet zeigt weiter das Zuhause (ZUHAUSE.bild mit dem Ding darin). Bildschirm dazu: showroom.js, Regeln: geld.js.
   SCHAU.raum(c) und SCHAU.ding(c) bauen, SCHAU.takt dreht, SCHAU.kamera setzt die Kamera. c.D.sr = {art 'auto'|'schuh'|'arm'|'samm'|'outfit'|'kopf'|'kette', id, farbe, sohle}. Maße: 1 = 1 m, Scheibe um (0,0), Kamera bei +z. */
const SCHAU=(()=>{
const {PI,C,S1,mix,rn,wuerfel,farbe,leucht,teil,rund,rohr,flaeche,schmilz,bildTex,toonT,schimmer,saum}=M3, {box}=HEIM.B;
/* runde = s je Umdrehung, wisch = Drehung je Bildpunkt, gleit = s, bis das nächste Ding steht, fahr = s, bis ein gekauftes Auto weg ist, lack = s für den Farbwechsel */
const SR={runde:12,wisch:.011,gleit:.42,fahr:.8,lack:.25,scheibe:3.05,hoch:.3,start:-.62}, KAM={auto:{d:13.8,y:3.5,z:2.0},schuh:{d:11.2,y:3.6,z:1.85},arm:{d:8.4,y:2.3,z:1.8},samm:{d:10.6,y:3.0,z:1.9},outfit:{d:8.4,y:2.3,z:1.8},kopf:{d:5.6,y:2.7,z:2.2},kette:{d:5.6,y:2.3,z:1.9}}, OBEN={rost:2.7,gelaende:3,packesel:2.8,bus:3.05,monster:3.2,hyper:2.3,racer:2.2,auto:2,schuh:2.4,arm:2.5,samm:3.55,outfit:2.75,kopf:2.95,kette:2.6}; // Oberkante je Ding
let winkel=SR.start, tempo=TAU/SR.runde, kam=null;

/* ---------- Raum ---------- */
const wandT=()=>bildTex(1024,512,g=>{ const v=g.createLinearGradient(0,0,0,512); v.addColorStop(0,'#1a1450'); v.addColorStop(.5,'#3b2a86'); v.addColorStop(.86,'#6a3f9e'); v.addColorStop(1,'#8a4aa0'); g.fillStyle=v; g.fillRect(0,0,1024,512); for(let i=0;i<4;i++){ const x=i*256; g.fillStyle='#120d3a66'; g.fillRect(x,0,5,512); g.fillStyle='#ffffff10'; g.fillRect(x+5,0,3,512); const l=g.createLinearGradient(x+84,0,x+172,0); l.addColorStop(0,'#ff9ad000'); l.addColorStop(.5,'#ff9ad055'); l.addColorStop(1,'#ff9ad000'); g.fillStyle=l; g.fillRect(x+84,60,88,452); g.fillStyle='#ffd9ec'; g.fillRect(x+125,120,6,392); } });
const bodenT=()=>bildTex(512,512,g=>{ const v=g.createRadialGradient(256,256,20,256,256,256); v.addColorStop(0,'#b88ae0'); v.addColorStop(.24,'#8f62c4'); v.addColorStop(.55,'#5a3d9c'); v.addColorStop(1,'#33246e'); g.fillStyle=v; g.fillRect(0,0,512,512); g.strokeStyle='#ffffff14'; g.lineWidth=2; for(const r of[96,140,188]){ g.beginPath(); g.arc(256,256,r,0,TAU); g.stroke(); } });
const platteT=()=>bildTex(512,512,g=>{ const v=g.createRadialGradient(256,256,30,256,256,256); v.addColorStop(0,'#c9b4e4'); v.addColorStop(1,'#a58fd0'); g.fillStyle=v; g.fillRect(0,0,512,512); g.strokeStyle='#8d7fb866'; g.lineWidth=5; for(const r of[150,226]){ g.beginPath(); g.arc(256,256,r,0,TAU); g.stroke(); } g.lineWidth=4; for(let i=0;i<12;i++){ const a=i*PI/6; g.beginPath(); g.moveTo(256+Math.cos(a)*226,256+Math.sin(a)*226); g.lineTo(256+Math.cos(a)*248,256+Math.sin(a)*248); g.stroke(); } });
function* raum(c){ const G=c.G,st=new THREE.Group(),P=c.platte=new THREE.Group(); G.add(st,P);
 { const he=new THREE.HemisphereLight(0xfff2ff,0x7a5ab8,1.65),s=new THREE.DirectionalLight(0xfff0dc,2.5),f=new THREE.DirectionalLight(0x7fd8ff,1.1),a=new THREE.PointLight(0xff8ad0,18,14,1.6),b=new THREE.PointLight(0xffc870,14,14,1.6); s.position.set(-3.6,11,6.5); s.target.position.set(0,.5,0); s.castShadow=true; const q=s.shadow; q.camera.left=q.camera.bottom=-5; q.camera.right=q.camera.top=5; q.camera.near=2; q.camera.far=20; q.bias=-.0008; q.normalBias=.035; q.radius=6; f.position.set(7,4,-9); a.position.set(-5,2.4,-3); b.position.set(5,2.6,1); G.add(he,s,s.target,f,a,b); c.sonne=s; }
 const w=new THREE.Mesh(new THREE.CylinderGeometry(16,16,12,72,1,true),new THREE.MeshBasicMaterial({map:wandT(),side:THREE.BackSide})); w.material.map.wrapS=THREE.RepeatWrapping; w.material.map.repeat.set(5,1); w.material.map.offset.set(.255,0); w.position.set(0,5.9,5.4); G.add(w);
 const b=new THREE.Mesh(new THREE.CircleGeometry(16.2,64).rotateX(-PI/2),toonT(bodenT())); b.position.set(0,0,0); b.receiveShadow=true; G.add(b); const b2=new THREE.Mesh(new THREE.RingGeometry(16,34,48).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x33246e})); b2.position.y=-.02; G.add(b2); yield;
 // Podest mit Leuchtring
 teil(st,new THREE.CylinderGeometry(SR.scheibe+.55,SR.scheibe+.62,.12,72),farbe(0x4a3390),0,.06,0,.03); teil(st,new THREE.CylinderGeometry(SR.scheibe+.08,SR.scheibe+.14,SR.hoch-.06,72),farbe(0x2a1d6a),0,(SR.hoch-.06)/2,0,.03); teil(st,new THREE.TorusGeometry(SR.scheibe+.12,.045,8,96).rotateX(PI/2),leucht(0xffd23f),0,SR.hoch-.06,0,0); teil(st,new THREE.TorusGeometry(SR.scheibe+.6,.03,6,96).rotateX(PI/2),leucht(0x5fe8dc),0,.13,0,0);
 const p=new THREE.Mesh(new THREE.CylinderGeometry(SR.scheibe,SR.scheibe,.08,72),toonT(platteT())); p.position.y=SR.hoch-.04; p.receiveShadow=true; P.add(p); yield;
 // Bogen und Neonzeichen dahinter
 teil(st,new THREE.TorusGeometry(4.5,.16,10,80),farbe(0x2a1d6a),0,2.7,-6.6,.03); teil(st,new THREE.TorusGeometry(4.28,.05,8,80),leucht(0x5fe8dc),0,2.7,-6.45,0); const n=new THREE.Group(); n.position.set(0,3.75,-6.7); n.scale.setScalar(.84); st.add(n); const r=1.05,o=leucht(0xffa04a),k=leucht(0xffe07a),d=.045;
 teil(n,new THREE.TorusGeometry(r,d,8,56),o,0,0,0,0); for(const L of[[[0,r,0],[0,0,0],[0,-r,0]],[[-r,0,0],[0,0,0],[r,0,0]],[[-r*.72,r*.7,0],[-r*.36,0,0],[-r*.72,-r*.7,0]],[[r*.72,r*.7,0],[r*.36,0,0],[r*.72,-r*.7,0]]]) teil(n,rohr(L,()=>d*.8,16,6),o,0,0,0,0);
 { const K=[[-.62,.0],[-.72,.62],[-.34,.3],[0,.78],[.34,.3],[.72,.62],[.62,0],[-.62,0]]; for(let i=0;i<K.length-1;i++) teil(n,rohr([[...K[i],0],[(K[i][0]+K[i+1][0])/2,(K[i][1]+K[i+1][1])/2,0],[...K[i+1],0]],()=>d,4,6),k,0,r+.12,0,0); for(const [x,y] of[[-.72,.62],[0,.78],[.72,.62]]) teil(n,new THREE.SphereGeometry(.09,10,8),k,x,r+.12+y,0,0); } yield;
 // Lichtringe an der Decke
 for(const [R,y,z] of[[2.6,7.6,-1.5],[4.1,8.5,-1.5]]) teil(st,new THREE.TorusGeometry(R,.07,8,72).rotateX(PI/2),leucht(0xfff0d0),0,y,z,0);
 yield* schmilz(st); schimmer(G,0,4.0,-6.9,6.4,0xff9a5a,.42); schimmer(G,0,.35,0,11,0xffc0f0,.06);
 const L=new THREE.Mesh(new THREE.CylinderGeometry(1.5,3.3,7.4,40,1,true).translate(0,3.7,0),new THREE.ShaderMaterial({vertexShader:'varying float h; void main(){ h=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',fragmentShader:'varying float h; void main(){ gl_FragColor=vec4(1.,.93,.82,.10*h*h); }',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide})); L.position.y=.3; G.add(L); }

/* ---------- Dinge ---------- */
/* Großer Basketballschuh, Spitze nach +x, gut 2,3 lang. F Farbe, S Sohle */
function schuh(G,F,S){ const lauf=(L,x)=>{ for(let i=1;i<L.length;i++) if(x<=L[i][0]){ const u=(x-L[i-1][0])/(L[i][0]-L[i-1][0]); return lerp(L[i-1][1],L[i][1],u*u*(3-2*u)); } return L[L.length-1][1]; }, hell=C(F).getHSL({}).l>.6, zwei=farbe(hell?mix(F,'#1d1640',.2):mix(F,'#ffffff',.22)), obm=farbe(F), so=farbe(S), innen=farbe(0x2a2350), band=farbe(hell&&C(S).getHSL({}).l>.6?0x3a2f7c:0xffffff);
 const H=[[-1.0,1.02],[-.86,1.36],[-.3,1.32],[-.08,1.12],[.25,.72],[.6,.5],[.95,.36],[1.14,.16]], B=[[-1.0,.2],[-.86,.32],[-.4,.35],[0,.36],[.45,.44],[.8,.42],[1.02,.28],[1.14,.08]], oben=[[-1.0,.55],[-.8,.62],[-.2,.62],[.2,.66],[.7,.85],[1.14,1]];
 const Q=Array.from({length:34},(_,i)=>{ const x=-1+2.14*(1-Math.cos(i/33*PI))/2,h=lauf(H,x),b=lauf(B,x),t=lauf(oben,x); return Array.from({length:19},(_,j)=>{ const a=j/18*PI,s=Math.sin(a),k=Math.cos(a),y=Math.pow(s,.55); return [x-(x<-.5?.05*y*(1-S1(x,-1,-.5)):0),.16+y*h,-Math.sign(k)*Math.pow(Math.abs(k),.62)*b*lerp(1,t,S1(y,.3,1))]; }); });
 for(const q of Q) q.reverse(); teil(G,flaeche(Q,50),obm,0,0,0,.03);
 // Sohle: Umriss aus der Breite, unten breiter, mit Streifen
 const um=(d,h,m,y,z=.03)=>{ const s=new THREE.Shape(),L=[]; for(let i=0;i<=40;i++){ const x=-1.03+2.22*(1-Math.cos(i/40*PI))/2; L.push([x,Math.sqrt(Math.max(0,1-Math.pow(Math.abs((x-.08)/1.115),7)))*(lauf(B,Math.min(1.1,Math.max(-.95,x)))+d)]); } s.moveTo(L[0][0],0); for(const [x,b] of L) s.lineTo(x,b); for(const [x,b] of[...L].reverse()) s.lineTo(x,-b); const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}); g.rotateX(-PI/2); return teil(G,g,m,0,y,0,z); };
 um(.05,.15,so,.05); um(.03,.02,innen,.0,.02); for(let i=0;i<9;i++) for(const s of[-1,1]) teil(G,rund(.03,.1,.02,.008),zwei,-.8+i*.2,.13,s*(lauf(B,-.8+i*.2)+.075),0);
 // Kragen, Zunge, Schnürung, Streifen, Kappe
 const kr=teil(G,new THREE.TorusGeometry(.27,.085,10,30).rotateX(PI/2),zwei,-.56,1.49,0,.026); kr.scale.set(1.12,1,.72); const lo=teil(G,new THREE.CylinderGeometry(.27,.27,.03,26),innen,-.56,1.5,0,0); lo.scale.set(1.1,1,.7);
 const zu=teil(G,rund(.1,.5,.36,.045),zwei,-.2,1.36,0,.024); zu.rotation.z=.42; teil(G,rund(.05,.24,.16,.02),band,-1.02,1.32,0,.018).rotation.z=.08;
 for(let i=0;i<5;i++){ const x=-.02+i*.135,y=.17+lauf(H,x); const l=teil(G,rohr([[x-.05,y-.12,-.25],[x,y+.005,-.12],[x+.02,y+.03,0],[x,y+.005,.12],[x-.05,y-.12,.25]],()=>.032,10,6),band,0,0,0,.014); l.rotation.z=0; }
 for(const s of[-1,1]){ const z=x=>s*(lauf(B,x)+.012); teil(G,rohr([[-.78,.42,z(-.78)],[-.4,.44,z(-.4)],[0,.62,z(0)-s*.02],[.22,.86,z(.2)-s*.13]],u=>.028+.045*Math.sin(u*PI),18,7),band,0,0,0,.016); teil(G,rohr([[-.8,.64,z(-.8)-s*.01],[-.45,.66,z(-.45)-s*.01],[-.12,.82,z(-.12)-s*.05]],u=>.016+.026*Math.sin(u*PI),14,6),band,0,0,0,.012); }
 { const x0=.72,L=Array.from({length:11},(_,j)=>{ const a=j/10*PI,s=Math.sin(a),k=Math.cos(a),y=Math.pow(s,.55),b=lauf(B,x0),t=lauf(oben,x0); return [x0-.06*(1-s),.17+y*lauf(H,x0),-Math.sign(k)*Math.pow(Math.abs(k),.62)*b*lerp(1,t,S1(y,.3,1))]; }); teil(G,rohr(L,()=>.022,24,6),zwei,0,0,0,.01); } }
/* c.I dreht sich mit der Scheibe, c.lack ist das Material für den Farbwechsel */
function* ding(c){ const {art,id,farbe:f,sohle}=c.D.sr,I=c.I=new THREE.Group(); I.position.y=SR.hoch; c.G.add(I); c.kam=KAM[art];
 if(art==='auto'){ const it=FZ.auto(id,{env:c.env,L:.4,num:c.D.num,lack:f}); let q; while(!(q=it.next()).done) yield; const A=q.value; c.auto=A; c.lack=A.lack; A.scale.setScalar(Math.min(1.08,4.9/A.laenge)); I.add(A); c.takt.push((dt,t)=>A.takt(dt,t)); return; }
 if(art==='schuh'){ const st=new THREE.Group(); for(const [x,z,a] of[[.1,.62,.1],[-.25,-.62,-.06]]){ const q=new THREE.Group(); q.position.set(x,0,z); q.rotation.y=a; q.scale.setScalar(1.22); st.add(q); schuh(q,f,sohle??0xffffff); yield; } I.add(st); yield* schmilz(st); return; }
 if(art==='samm'){ c.st=c.S=c.G; c.T={L:.4}; const g=yield* SAMMLUNG.bau(c,id); g.scale.setScalar(id==='robo'?2.15:2.05); I.add(g); return; }
 const D=c.D,F=KLEIDUNG.an(saum(new Figur(I,{...D.sp,num:D.num,jersey:D.team.jersey,shorts:D.team.shorts,numCol:D.team.num,band:D.team.shorts})),D.kl,c.env),p={x:0,z:0,y:0,vx:0,vz:0,a:-.35,seed:1,act:'spot',stun:0,fall:0,land:0,shot:null,reb:null,poke:null,fakeT:0,touch:0,hands:0};
 const lauf=(dt,t)=>{ if(F.geste!=='mo_huefte') F.gz=0; F.geste='mo_huefte'; F.cheer=.3; if(F.miT<=.1) F.miene('froh',3); F.update(dt,p,{mode:'',side:1,look:{x:4,y:1.6,z:9},t,flach:true}); }; for(let i=0;i<24;i++) lauf(1/40,i/40-1); c.takt.push(lauf); }

/* ---------- Bewegung ---------- neu = Ding, das hereinkommt, alt = das geht. dir: 1 von rechts, -1 von links */
const weich=u=>1-Math.pow(1-Math.min(1,u),3);
function tausche(alt,neu,dir,gleich){ if(gleich||!alt){ if(alt) M3.weg(alt.G); return; } neu.u=0; neu.dir=dir||1; neu.alt=alt; neu.kamAlt=kam; alt.u=0; }
const farbZiel=(c,f)=>{ c.fZ=C(f); c.fA=c.lack?c.lack.color.clone():null; c.fu=0; };
function takt(dt,R,D,still,greift){ // R Raum, D Ding; true = es bewegt sich noch etwas
 let los=false; if(!still&&!greift){ tempo+=(TAU/SR.runde-tempo)*(1-Math.exp(-dt*1.6)); winkel+=tempo*dt; }
 if(D.u!=null){ D.u+=dt/SR.gleit; const u=weich(D.u); D.G.position.x=9*D.dir*(1-u); const A=D.alt; if(A){ A.G.position.x=-9*D.dir*u; if(D.u>=.8){ M3.weg(A.G); D.alt=null; } } if(D.u>=1){ D.u=null; D.G.position.x=0; } los=true; }
 if(D.fu!=null&&D.fA){ D.fu=still?1:D.fu+dt/SR.lack; D.lack.color.copy(D.fA).lerp(D.fZ,Math.min(1,D.fu)); if(D.fu>=1) D.fu=null; los=true; }
 if(D.fahr){ const f=D.fahr; f.t+=dt/SR.fahr; const u=Math.min(1,f.t),e=S1(u,0,.35); f.a=lerp(f.a0,f.a1,e); D.I.rotation.y=f.a; const s=u*u*11; D.I.position.x=Math.cos(f.a)*s; D.I.position.z=-Math.sin(f.a)*s; if(u>=1){ D.fahr=null; D.weg=1; D.G.visible=false; if(f.dann) setTimeout(f.dann,0); } los=true; }
 else D.I.rotation.y=winkel; R.platte.rotation.y=winkel; return los; }
/* Gekauft: Das Auto dreht sich zur Seite und rollt aus dem Bild */
function fahre(c,dann){ if(!c||!c.auto) return false; const a0=Math.atan2(Math.sin(winkel),Math.cos(winkel)),a1=Math.cos(a0)>=0?clamp(a0,-.35,.35):PI*Math.sign(a0||1)+clamp(a0-PI*Math.sign(a0||1),-.35,.35); c.fahr={t:0,a0,a1,dann}; return true; }
/* frei = Anteil der Bildhöhe, der über dem Blatt und unter den Knöpfen sichtbar ist. Reicht er nicht bis über das Ding, geht die Kamera zurück und schaut höher */
function kamera(cam,c,dt,frei=1){ let z=c.kam; c.top??=OBEN[c.D.sr.id]||OBEN[c.D.sr.art]; const q=.592; if(.5+(c.top-z.z)/(z.d*q)>frei-.03){ const d=Math.max(z.d,(c.top+.1)/(q*Math.max(.12,frei-.15))); z={d,y:z.y,z:c.top-(frei-.53)*d*q}; }
 if(!kam) kam={...z}; else for(const k in z) kam[k]+=(z[k]-kam[k])*(1-Math.exp(-dt*9)); cam.fov=33; cam.position.set(0,kam.y,kam.d); cam.lookAt(0,kam.z,0); }
return {SR,raum,ding,takt,tausche,farbZiel,fahre,kamera,neu(){ kam=null; winkel=SR.start; tempo=TAU/SR.runde; },dreh(d,v){ winkel+=d; if(v!=null) tempo=clamp(v,-7,7); },get winkel(){ return winkel; },set winkel(a){ winkel=a; }};
})();
