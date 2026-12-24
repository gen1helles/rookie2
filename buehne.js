'use strict';
/* Freiplatz am Abend: Boden, Korb, Zaun, Bäume, Zuschauer, Licht. Dazu alles, was beide Spielorte teilen: Brett, Ring, Netz, Ball, Ringe, Kamera. Die Halle steht in halle.js. */
/* Licht und Kamera je Ort: b/h sichtbare Breite und Höhe in Metern (Hochformat), q Höhe im Querformat, z Blickpunkt */
const FINSTER=5.6;
const ANSICHT={
 frei:{grund:0xe8a765,oben:0xffe6c8,unten:0x6a5aa8,hemi:1.75,sonne:0xffdca8,sk:2.5,pos:[-9,13,5],rand:10,b:10.9,h:20.6,q:17.5,z:5.4,zq:4.3},
 nacht:{grund:0x2b2350,oben:0x6f78d8,unten:0x1c1746,hemi:.8,sonne:0xffd79a,sk:.95,pos:[4,12,3],rand:10,b:10.9,h:20.6,q:17.5,z:5.4,zq:4.3}, // Freiplatz bei Nacht, das Licht kommt von der Laterne
 flut:{grund:0x2a2558,oben:0x9aa6ff,unten:0x14113a,hemi:.55,sonne:0xffeecb,sk:1.3,pos:[-6,14,3],rand:10,b:10.9,h:20.6,q:17.5,z:5.4,zq:4.3}, // Freiplatz bei Nacht mit Flutlicht
 regen:{grund:0x8a86a8,oben:0xc9d2ec,unten:0x4a4678,hemi:1.7,sonne:0xdfe6ff,sk:1.05,pos:[-4,15,5],rand:10,b:10.9,h:20.6,q:17.5,z:5.4,zq:4.3},
 halle:{grund:0x1a1842,oben:0xfff4e6,unten:0x6a62a8,hemi:1.8,sonne:0xfff2dc,sk:2.3,pos:[-4,16,6],rand:11,b:13.2,h:22,q:19,z:6.2,zq:4.8}};
/* Freiplatz nach Tageszeit (abend = wie immer) und Jahreszeit. Ränder und Wiese wechseln die Farbe, im Winter liegt neben dem Feld Schnee. */
const TAG={abend:{},morgen:{grund:0xf0c79a,oben:0xfff0dc,unten:0x7f8ac8,hemi:1.7,sonne:0xffe2b0,sk:2.4,pos:[10,11,2]},tag:{grund:0xeebb7c,oben:0xf4f8ff,unten:0x8a8fd0,hemi:1.9,sonne:0xfff6e0,sk:2.6,pos:[-4,17,4]},nacht:{grund:0x2b2350,oben:0x8a94ea,unten:0x241d52,hemi:1.05,sonne:0xffd79a,sk:1.35,pos:[4,12,3]},flut:{grund:0x2e2960,oben:0xaab4ff,unten:0x2a2468,hemi:1.15,sonne:0xfff0d2,sk:2.3,pos:[-6,14,3]}};
/* Ein Nachmittag vergeht (Platzhirsch): Z.lauf 0 bis 6 wandert durch diese Lichter, dazwischen wird gemischt */
TAG.daemmer={grund:0xa0637c,oben:0xe6d0ea,unten:0x5a4ea6,hemi:1.6,sonne:0xffb78f,sk:2.1,pos:[-12,9,4]}; const LAUF=[[0,'tag'],[2.8,'abend'],[5,'daemmer'],[6,'flut']];
const mische=(a,b,t)=>[16,8,0].reduce((s,k)=>s|Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)<<k,0);
function laufLicht(Z){ const u=Math.round(clamp(Z.lauf,0,6)*8)/8,k='lauf'+u+Z.jahr+FEST.an(); let A=FREIL.get(k); if(A) return A; let i=0; while(i<LAUF.length-2&&u>LAUF[i+1][0]) i++; const [v,a]=LAUF[i],[n,b]=LAUF[i+1],t=(u-v)/(n-v),P=freiLicht({tag:a,jahr:Z.jahr}),Q=freiLicht({tag:b,jahr:Z.jahr}); A={...P}; for(const f of['grund','oben','unten','sonne']) A[f]=mische(P[f],Q[f],t); for(const f of['hemi','sk']) A[f]=lerp(P[f],Q[f],t); A.pos=P.pos.map((x,j)=>lerp(x,Q.pos[j],t)); FREIL.set(k,A); return A; }
const JAHR={fruehling:{sand:0xd69560,wiese:0x74c26a,laub:[0x6cc070,0xf2a3c4],hell:1},sommer:{sand:0xd69560,wiese:0x5cab6a,laub:null},herbst:{sand:0xc98a58,wiese:0xa9a352,laub:[0xe08a34,0xc9502e,0xe8b23a]},winter:{sand:0xc3cde2,wiese:0xc9d3e6,laub:[0xc9d5ea,0xb2c2dc],kalt:1}};
const FREIL=new Map();
function freiLicht(Z){ if(Z.lauf!=null) return laufLicht(Z); const F=Z.jahr==='winter'&&FEST.an(),k=Z.tag+Z.jahr+(F?'fest':''); if(Z.tag==='abend'&&Z.jahr!=='winter') return ANSICHT.frei; let A=FREIL.get(k); if(!A){ A={...ANSICHT.frei,...TAG[Z.tag]}; if(JAHR[Z.jahr].kalt){ A.grund=Z.tag==='nacht'?0x3a3a72:Z.tag==='abend'?0xc8a8bc:0xb9c4da; A.hemi*=.9; A.sk*=.84; } if(F) Object.assign(A,FEST.LICHT[Z.tag]); FREIL.set(k,A); } return A; }
function bodenTex(){
 const PX=72,W=20,D=19,c=document.createElement('canvas'); c.width=W*PX; c.height=D*PX; const g=c.getContext('2d'); g.scale(PX,PX); g.translate(W/2,5.2); // Ursprung = Ring
 g.fillStyle='#e8a765'; g.fillRect(-W/2,-5.2,W,D); const rn=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
 for(let i=0;i<2600;i++){ g.fillStyle=rn()<.5?'rgba(255,226,170,.22)':'rgba(150,80,60,.13)'; const r=.02+rn()*.05; g.beginPath(); g.ellipse(-W/2+rn()*W,-5.2+rn()*D,r*1.5,r,0,0,7); g.fill(); }
 g.fillStyle='#2b2d6e'; g.fillRect(-7.5,-2.3,15,12.7); g.fillStyle='#3d41a0'; g.fillRect(-6.95,-1.5,13.9,11.2);
 // Farbflächen
 g.save(); g.beginPath(); g.rect(-6.95,-1.5,13.9,11.2); g.clip(); g.fillStyle='#4a4fbe'; g.beginPath(); g.arc(0,0,ORTE.frei.r3,0,7); g.fill(); g.fillRect(-ORTE.frei.r3x,-1.5,ORTE.frei.r3x*2,3.5);
 g.fillStyle='#16a79a'; g.fillRect(-2.45,-1.5,4.9,5.7); g.beginPath(); g.arc(0,4.2,1.8,0,Math.PI); g.fill(); g.fillStyle='#1cbcab'; g.beginPath(); g.arc(0,0,1.35,0,7); g.fill();
 g.fillStyle='rgba(255,255,255,.055)'; for(let i=-10;i<14;i++){ g.beginPath(); g.moveTo(i*1.9,-1.5); g.lineTo(i*1.9+.8,-1.5); g.lineTo(i*1.9-5,9.7); g.lineTo(i*1.9-5.8,9.7); g.fill(); }
 g.fillStyle='#ff6f59'; g.beginPath(); g.arc(0,9.7,1.9,Math.PI,0); g.fill(); g.restore();
 g.strokeStyle='#fff4dc'; g.lineWidth=.085; g.strokeRect(-6.95,-1.5,13.9,11.2); g.strokeRect(-2.45,-1.5,4.9,5.7); g.beginPath(); g.arc(0,4.2,1.8,0,Math.PI); g.stroke(); g.setLineDash([.28,.24]); g.beginPath(); g.arc(0,4.2,1.8,Math.PI,0); g.stroke(); g.setLineDash([]);
 g.beginPath(); g.moveTo(-ORTE.frei.r3x,-1.5); g.lineTo(-ORTE.frei.r3x,2.04); g.arc(0,0,ORTE.frei.r3,Math.PI-Math.asin(2.04/ORTE.frei.r3),Math.asin(2.04/ORTE.frei.r3),true); g.lineTo(ORTE.frei.r3x,-1.5); g.stroke(); g.beginPath(); g.arc(0,0,1.35,0,Math.PI); g.stroke(); g.beginPath(); g.arc(0,9.7,1.9,Math.PI,0); g.stroke();
 for(let i=0;i<900;i++){ g.fillStyle=rn()<.6?'rgba(20,16,60,.1)':'rgba(255,255,255,.05)'; g.beginPath(); g.arc(-7+rn()*14,-1.6+rn()*11.4,.015+rn()*.035,0,7); g.fill(); }
 g.strokeStyle='rgba(20,16,60,.16)'; g.lineWidth=.02; for(const L of[[-6,8,-4.6,7.1,-4.3,5.9],[3.2,-1.5,3.9,-.2,3.6,.9],[6.9,5,5.7,5.4,5.1,6.6]]){ g.beginPath(); g.moveTo(L[0],L[1]); g.lineTo(L[2],L[3]); g.lineTo(L[4],L[5]); g.stroke(); }
 const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return {t,W,D};
}
function netTex(){ const c=document.createElement('canvas'); c.width=256; c.height=96; const g=c.getContext('2d'); g.strokeStyle='#fff'; g.lineWidth=5; for(let i=-4;i<20;i++){ g.beginPath(); g.moveTo(i*21.33,0); g.lineTo(i*21.33+64,96); g.moveTo(i*21.33,0); g.lineTo(i*21.33-64,96); g.stroke(); } const t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t; }
class Buehne{
 constructor(canvas){
  const r=this.r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap; this.scene=new THREE.Scene(); this.scene.background=new THREE.Color(0xe8a765);
  this.cam=new THREE.PerspectiveCamera(26,1,1,90); this.dpr=Math.min(2,devicePixelRatio||1);
  const S=this.scene, F=this.frei=new THREE.Group(); S.add(F); S.add(this.hemi=new THREE.HemisphereLight(0xffe6c8,0x6a5aa8,1.75)); const sun=this.sun=new THREE.DirectionalLight(0xffdca8,2.5); sun.position.set(-9,13,5); sun.target.position.set(0,0,3.6); S.add(sun,sun.target); sun.castShadow=true; const q=sun.shadow; q.mapSize.set(1536,1536); q.camera.left=-10; q.camera.right=10; q.camera.top=9; q.camera.bottom=-9; q.camera.near=1; q.camera.far=34; q.bias=-.0006; q.normalBias=.03; q.radius=3;
  const b=bodenTex(), fl=new THREE.Mesh(new THREE.PlaneGeometry(b.W,b.D),new THREE.MeshLambertMaterial({map:b.t})); fl.rotation.x=-Math.PI/2; fl.position.set(0,0,b.D/2-5.2); fl.receiveShadow=true; F.add(fl); this.boden=fl;
  const g2=new THREE.Mesh(new THREE.PlaneGeometry(70,60),new THREE.MeshLambertMaterial({color:0xd69560})); g2.rotation.x=-Math.PI/2; g2.position.set(0,-.02,2); g2.receiveShadow=true; F.add(g2); this.sand=g2;
  const add=(geo,mat,x,y,z,o,o2)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; if(o){ const k=new THREE.Mesh(o,OUTM); m.add(k); } (o2||S).add(m); return m; }, box=(a,b,c,e=0)=>new THREE.BoxGeometry(a+e,b+e,c+e);
  // Korb
  const st=toon(0x2b2d6e),re=toon(0xff5a36),po=toon(0xffc93c); this.teile={mast:st,ring:re,polster:po}; // hof.js färbt sie um add(new THREE.CylinderGeometry(.12,.14,3.3,14),st,0,1.65,-1.75,new THREE.CylinderGeometry(.15,.17,3.3,14),F); add(box(.13,.13,1.0),st,0,3.35,-1.02,box(.13,.13,1.0,.05),F); add(box(.5,1.7,.42),po,0,.85,-1.75,box(.5,1.7,.42,.06),F);
  this.board=add(box(1.8,1.08,.05),toon(0xfdf6e6),0,3.42,-.42,box(1.8,1.08,.05,.06)); const bretter=[this.board],fr=(w,h,x,y,c=0xff5a36)=>{ const m=new THREE.Mesh(box(w,h,.02),new THREE.MeshBasicMaterial({color:c})); m.position.set(x,y,-.385); S.add(m); bretter.push(m); }; fr(.62,.05,0,3.62);fr(.62,.05,0,3.17);fr(.05,.5,-.285,3.395);fr(.05,.5,.285,3.395); fr(1.8,.05,0,3.94,0x2b2d6e); fr(1.8,.05,0,2.9,0x2b2d6e);
  this.rim=add(new THREE.TorusGeometry(.235,.028,10,30),re,0,RIMY,0); this.rim.rotation.x=Math.PI/2; const steg=add(box(.16,.05,.2),re,0,RIMY-.01,-.31);
  const nt=netTex(); nt.repeat.set(1,1); this.net=new THREE.Mesh(new THREE.CylinderGeometry(.23,.135,.46,20,6,true),new THREE.MeshBasicMaterial({map:nt,transparent:true,side:THREE.DoubleSide,alphaTest:.25})); this.net.position.set(0,RIMY-.24,0); S.add(this.net); this.korb=new Korb(S,{ring:[this.rim,steg],brett:bretter},this.net);
  // Zaun
  const pm=toon(0x4b3d6b),ZA=this.zaun=new THREE.Group(); F.add(ZA); for(let i=-5;i<=5;i++) add(new THREE.CylinderGeometry(.06,.06,2.6,8),pm,i*2,1.3,-4.6,null,ZA); add(box(20.4,.09,.09),pm,0,2.6,-4.6,null,ZA); add(box(20.4,.09,.09),pm,0,.15,-4.6,null,ZA);
  { const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d'); g.strokeStyle='rgba(75,61,107,.8)'; g.lineWidth=2.5; g.beginPath(); g.moveTo(0,0); g.lineTo(32,32); g.moveTo(32,0); g.lineTo(0,32); g.stroke(); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(66,8.5); const m=new THREE.Mesh(new THREE.PlaneGeometry(20,2.5),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false})); m.position.set(0,1.35,-4.6); ZA.add(m); }
  // Wiese und Bäume
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(70,14),new THREE.MeshLambertMaterial({color:0x5cab6a})); gr.rotation.x=-Math.PI/2; gr.position.set(0,.0,-12.4); gr.receiveShadow=true; F.add(gr); this.wiese=gr;
  this.baeume=[]; const tree=(x,z,s,c)=>{ const T=new THREE.Group(); F.add(T); this.baeume.push(T); add(new THREE.CylinderGeometry(.16*s,.22*s,1.6*s,8),toon(0x7a4a3a),x,.8*s,z,null,T); for(const[a,b2,d,e]of[[0,2.1,0,1.05],[.7,1.7,.3,.75],[-.65,1.75,.2,.8],[.1,2.8,-.1,.7]]) add(new THREE.IcosahedronGeometry(e*s,2),toon(c),x+a*s,b2*s,z+d*s,new THREE.IcosahedronGeometry(e*s+.05,2),T); };
  tree(-5.6,-7.6,1.25,0x3f9a63); tree(-1.4,-8.6,1.45,0x56b36b); tree(3.4,-7.7,1.2,0x35916a); tree(7.6,-8.2,1.4,0x56b36b); tree(-9.8,1.5,1.3,0x3f9a63); tree(10.2,3.4,1.35,0x56b36b);
  // Bänke und Zuschauer
  const wood=toon(0xa8643f); this.bank=[-4.6,4.6].map(x=>{ const q=new THREE.Group(); F.add(q); add(box(3.4,.12,.5),wood,x,.5,-3.5,box(3.4,.12,.5,.05),q); add(box(.14,.5,.42),pm,x-1.4,.25,-3.5,null,q); add(box(.14,.5,.42),pm,x+1.4,.25,-3.5,null,q); return q; });
  this.fans=[]; const fc=[0xff6f59,0xffd23f,0x35d0ba,0xf7f0df,0x9b6bff,0xff9f43],sk=[0xf0c19a,0xc98658,0x8a5638,0xe3aa7d]; const fan=(x,z,i,sit)=>{ const G=new THREE.Group(); G.position.set(x,sit?.28:0,z); const b=part(cap(.2,.36),toon(fc[i%6]),cap(.226,.36),G); b.position.y=.68; const h=ball3(.22,toon(sk[(i*3)%4]),G); h.position.y=1.22; const ha=part(GEO.dome??=new THREE.SphereGeometry(.25,18,10,0,TAU,0,1.45),toon([0x2a1c1c,0x7a3b20,0x1c1a2b,0xd9a441][(i*5)%4]),null,G); ha.position.y=1.24; ha.scale.setScalar(.95); for(const s of[-1,1]){ const e=new THREE.Mesh(sph(.036),OUT2); e.position.set(s*.08,1.24,.2); G.add(e); const l=part(cap(.085,.4),toon(0x2b2d6e),null,G); l.position.set(s*.11,.3,.02); } F.add(G); this.fans.push({G,y:G.position.y,s:i*1.7,da:true}); };
  const OUT2=new THREE.MeshBasicMaterial({color:0x1a1530}); [[-5.6,-3.4,1],[-4.7,-3.4,1],[-3.6,-3.4,1],[3.7,-3.4,1],[4.8,-3.4,1],[5.7,-3.4,1],[-2.2,-3.7,0],[2.3,-3.8,0],[-7.1,-3,0]].forEach((f,i)=>fan(f[0],f[1],i,f[2])); this.hype=0;
  // Ball
  const ballT=(f,s)=>{ const c=document.createElement('canvas'); c.width=128; c.height=64; const g=c.getContext('2d'); g.fillStyle=f; g.fillRect(0,0,128,64); g.strokeStyle=s; g.lineWidth=4; g.beginPath(); g.moveTo(0,32); g.lineTo(128,32); for(const x of[0,32,64,96,128]){ g.moveTo(x,0); g.lineTo(x,64); } g.stroke(); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }, bt=ballT('#ff8a2a','#3b1a12'); this.maps=[bt,ballT('#ffd91f','#7a3fb0')]; // zweite: der goldene Ball im Dreierwettbewerb
  this.ball=new THREE.Mesh(new THREE.SphereGeometry(.15,20,14),new THREE.MeshToonMaterial({map:bt,gradientMap:GRAD})); this.ball.castShadow=true; const bo=new THREE.Mesh(new THREE.SphereGeometry(.176,16,12),OUTM); this.ballU=new THREE.Mesh(bo.geometry,schein()); this.ballU.visible=false; bo.add(this.ballU); this.ball.add(bo); S.add(this.ball);
  this.trail=Array.from({length:12},()=>{ const m=new THREE.Mesh(sph(.12),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:0,depthWrite:false})); S.add(m); return m; }); this.tp=[]; this.hot=0;
  // Ringe unter Figuren
  this.rings=[0,1,2,3,4].map(i=>{ const m=new THREE.Mesh(new THREE.RingGeometry(i?.52:.56,i?.64:.72,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false})); m.rotation.x=-Math.PI/2; m.position.y=.025+i*.002; S.add(m); return m; });
  // Platz für den eigenen Screen
  this.platz=new THREE.Mesh(new THREE.RingGeometry(.4,.56,40),new THREE.MeshBasicMaterial({color:0x8df0ff,transparent:true,opacity:0,depthWrite:false})); this.platz.rotation.x=-Math.PI/2; this.platz.position.y=.036; S.add(this.platz);
  // Dreierlinie des Freiplatzes, leuchtet, solange der Ball nach einem Ballgewinn noch hinter die Linie muss
  { const C=ORTE.frei,w=Math.asin(C.r3z/C.r3),P=[[-C.r3x,-1.5,1,0]],b=.1; for(let i=0;i<=60;i++){ const a=Math.PI-w-(Math.PI-2*w)*i/60; P.push([Math.cos(a)*C.r3,Math.sin(a)*C.r3,-Math.cos(a),-Math.sin(a)]); } P.push([C.r3x,-1.5,-1,0]); const v=[],x=[]; P.forEach((p,i)=>{ v.push(p[0]-p[2]*b,0,p[1]-p[3]*b,p[0]+p[2]*b,0,p[1]+p[3]*b); if(i) x.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1); });
   const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); G.setIndex(x); this.linie=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide})); this.linie.position.y=.021; this.linie.visible=false; S.add(this.linie); }
  this.wave=new THREE.Mesh(new THREE.RingGeometry(.8,1,48),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false})); this.wave.rotation.x=-Math.PI/2; this.wave.position.y=.03; S.add(this.wave); this.wt=1;
  // Schatten am Landepunkt eines Abprallers
  this.mark=new THREE.Mesh(new THREE.CircleGeometry(.42,28),new THREE.MeshBasicMaterial({color:0x14103c,transparent:true,opacity:0,depthWrite:false})); this.mark.rotation.x=-Math.PI/2; this.mark.position.y=.022; S.add(this.mark);
  // Partikel
  this.pn=70; this.pm=new THREE.InstancedMesh(new THREE.BoxGeometry(.11,.11,.03),new THREE.MeshBasicMaterial(),this.pn); this.pm.frustumCulled=false; this.ps=Array.from({length:this.pn},()=>({l:0,p:V(),v:V(),r:0})); this.pi=0; const c0=new THREE.Color(0xffffff); for(let i=0;i<this.pn;i++) this.pm.setColorAt(i,c0); S.add(this.pm);
  this.A=ANSICHT.frei; this.cx=0; this.cz=0; this.zoom=1; this.shake=0; this.tz=1; this._m=new THREE.Matrix4(); this._q=new THREE.Quaternion(); this._e=new THREE.Euler();
 }
 /* Ausbau des Freiplatzes (hof.js), P aus KARRIERE.platz.bild(K), null = der Platz aus dem freien Spiel */
 hof(P,o){ if(!this.hofT){ if(!P) return; this.hofT=new Hof(this); } this.hofT.zeige(P,o); if(this.fe) this.fe.zeige(this.fe.an); }
 /* Spielort wechseln: 'frei', 'nacht', 'flut', 'regen' oder 'halle' */
 /* H: Halle aus KARRIERE.atmo, Z: {tag, jahr} für den Freiplatz (null = Sommerabend) */
 ort(o,H,Z){ this.wo=o; if(o!=='halle') this.jahreszeit(Z?Z.jahr:'sommer'); this.nachts=o==='nacht'||o==='flut'||o==='frei'&&!!Z&&(Z.tag==='nacht'||Z.tag==='flut'); const A=o==='halle'?hallenLicht(H):o==='frei'&&Z?freiLicht(Z):ANSICHT[o]; if(this.A===A) return; this.A=A; if(o==='halle'&&!this.hl){ this.hl=new Halle(); this.hl.lichten(this.fansQ||1); this.scene.add(this.hl.g); } this.frei.visible=o!=='halle'; for(const f of this.fans) f.G.visible=f.da&&o!=='nacht'; if(this.hl) this.hl.g.visible=o==='halle';
  this.scene.background.set(A.grund); this.hemi.color.set(A.oben); this.hemi.groundColor.set(A.unten); this.hemi.intensity=A.hemi; this.sun.color.set(A.sonne); this.sun.intensity=A.sk; this.fin=0; if(this.lk) this.lk.material.opacity=0; this.sun.position.set(...A.pos); this.sun.target.position.z=3.6; this.sw=0; const c=this.sun.shadow.camera; c.left=-A.rand; c.right=A.rand; c.updateProjectionMatrix(); }
 /* Jahreszeit auf dem Freiplatz: Farben der Bäume und Wiese, ein Rahmen aus Laub oder Schnee um das Feld, im Winter ein Schneemann. j = null heißt Sommer. */
 jahreszeit(j){ if(this.jz===j||!this.jz&&j==='sommer') return; this.jz=j; const J=JAHR[j],f=new THREE.Color(); this.sand.material.color.set(J.sand); this.wiese.material.color.set(J.wiese); let n=0; this.baeume.forEach((T,b)=>T.traverse(m=>{ if(!m.isMesh||m.geometry.type!=='IcosahedronGeometry'||m.material===OUTM) return; if(m.std==null) m.std=m.material.color.getHex(); m.material.color.set(J.laub?J.laub[(n++*2+b)%J.laub.length]:m.std); }));
  const rahmen=j!=='sommer'; if(rahmen&&!this.saum){ const h=(x0,z0,w,d)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),this.saumM||(this.saumM=new THREE.MeshLambertMaterial({color:JAHR.winter.sand}))); m.rotation.x=-Math.PI/2; m.position.set(x0,.006,z0); m.receiveShadow=true; return m; }; this.saum=new THREE.Group(); this.saum.add(h(-8.75,4.3,2.5,19),h(8.75,4.3,2.5,19),h(0,-3.75,15,2.9),h(0,14.4,20,8)); this.frei.add(this.saum); }
  if(this.saum){ this.saum.visible=j==='winter'; }
  // Verstreutes: Blätter im Herbst, Blüten im Frühling, kleine Schneehaufen im Winter. Alles neben dem Feld.
  if(rahmen&&!this.streu){ const m=this.streu=new THREE.InstancedMesh(new THREE.CircleGeometry(1,6),new THREE.MeshLambertMaterial({color:0xffffff}),150); m.receiveShadow=true; this.frei.add(m); } if(this.streu){ this.streu.visible=rahmen; if(rahmen){ const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),C={herbst:[0xe08a34,0xc9502e,0xe8b23a,0x9a4a2a],fruehling:[0xf7bcd4,0xffffff,0xf2a3c4],winter:[0xdce5f4,0xb3bfd8]}[j]; let s=9; const rn=()=>(s=(s*16807)%2147483647)/2147483647; for(let i=0;i<150;i++){ let x,z; do{ x=-10+rn()*20; z=-5+rn()*18; }while(x>-7.7&&x<7.7&&z>-2.5&&z<10.6); const g=j==='winter'?.1+rn()*.28:.06+rn()*.07; q.setFromEuler(e.set(-Math.PI/2,0,rn()*6)); M.compose(V(x,.012+i*.00005,z),q,V(g*(1+rn()*.6),g,1)); this.streu.setMatrixAt(i,M); this.streu.setColorAt(i,f.set(C[i%C.length])); } this.streu.instanceMatrix.needsUpdate=true; this.streu.instanceColor.needsUpdate=true; } }
  if(j==='winter'&&!this.mann){ const G=this.mann=new THREE.Group(),w=toon(0xffffff),k=toon(0x241a3a); for(const [r,y] of[[.42,.36],[.31,.92],[.23,1.36]]) part(new THREE.SphereGeometry(r,16,12),w,new THREE.SphereGeometry(r+.03,14,10),G).position.y=y; const n=part(new THREE.ConeGeometry(.045,.24,8),toon(0xff8a2a),null,G); n.position.set(0,1.36,.31); n.rotation.x=Math.PI/2; for(const s of[-1,1]) part(new THREE.SphereGeometry(.034,8,6),k,null,G).position.set(s*.085,1.44,.2); const b=part(new THREE.TorusGeometry(.222,.04,8,20),toon(0xff5a4a),null,G); b.position.y=1.5; b.rotation.x=Math.PI/2; const s1=part(new THREE.TorusGeometry(.25,.055,8,20),toon(0x1cbcab),null,G); s1.position.y=1.15; s1.rotation.x=Math.PI/2; const ba=part(new THREE.SphereGeometry(.15,14,10),toon(0xff8a2a),new THREE.SphereGeometry(.174,12,8),G); ba.position.set(.5,.15,.2); G.position.set(-1.5,0,-3.05); G.rotation.y=.3; this.frei.add(G); } if(this.mann) this.mann.visible=j==='winter'; }
 /* Weihnachten (fest.js) */
 fest(an){ if(an&&!this.fe) this.fe=new Fest(this); if(this.fe) this.fe.zeige(an); this.schnee(an&&this.wo!=='regen'); }
 /* Schnee über dem Freiplatz */
 schnee(an){ if(an&&!this.sn){ const n=340,P=new Float32Array(n*3); for(let i=0;i<n;i++){ P[i*3]=rand(-9,9); P[i*3+1]=rand(0,9); P[i*3+2]=rand(-6,11); } const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.BufferAttribute(P,3)); this.sn=new THREE.Points(G,new THREE.PointsMaterial({color:0xffffff,map:this.fe&&this.fe.punkt,size:.34,transparent:true,opacity:.95,depthWrite:false})); this.sn.frustumCulled=false; this.scene.add(this.sn); } if(this.sn) this.sn.visible=!!an; }
 gold(an){ const F=!an&&this.fe&&this.fe.ball; this.ball.material.map=F?this.fe.ballT:this.maps[+an]; }
 /* Ballständer im Dreierwettbewerb: neben jeder Station, die Bälle verschwinden der Reihe nach. W = WETT aus dreier.js, null räumt ab */
 staender(W){ if(!W){ if(this.st) this.st.g.visible=false; return; } if(!this.st){ const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),g=new THREE.Group(),bb=[],holz=toon(0xd7dcf0),m=[0,1].map(i=>new THREE.MeshToonMaterial({map:this.maps[i],gradientMap:GRAD})),geo=new THREE.SphereGeometry(.15,16,12); this.scene.add(g); this.st={g,bb};
   for(const [x,z] of W.orte){ const r=Math.hypot(x,z),q=new THREE.Group(); q.position.set(x/r*(r+.6)+z/r*1.3,0,z/r*(r+.6)-x/r*1.3); q.rotation.y=Math.atan2(x,z); g.add(q); for(const y of[.62,.3]) part(box(1.75,.07,.3),holz,null,q).position.y=y; for(const s of[-.84,.84]) part(box(.07,.8,.34),holz,null,q).position.set(s,.4,0); bb.push([0,1,2,3,4].map(i=>{ const b=part(geo,m[+(i===4)],null,q); b.position.set(.68-i*.34,.82,0); return b; })); } }
  this.st.g.visible=true; this.st.bb.flat().forEach(b=>{ b.visible=true; }); this.staenderBall(0,0); }
 staenderBall(s,n){ this.st.bb[s].forEach((b,i)=>{ b.visible=i>n; }); }
 /* Stufe der Grafik (grafik.js): Bildpunkte, Schatten, Publikum. Die Schatten laufen bei halb nur in jedem zweiten Bild mit. */
 leicht(G){ this.dpr=Math.min(G.dpr,devicePixelRatio||1); const q=this.sun.shadow; if(q.mapSize.x!==G.schatten){ q.mapSize.set(G.schatten,G.schatten); if(q.map){ q.map.dispose(); q.map=null; } } this.halb=G.halb; this.r.shadowMap.autoUpdate=!G.halb; this.r.shadowMap.needsUpdate=true; this.fansQ=G.fans; if(this.hl) this.hl.lichten(G.fans); }
 size(w,h){ this.w=w; this.h=h; this.r.setPixelRatio(this.dpr); this.r.setSize(w,h,false); this.cam.aspect=w/h; this.cam.updateProjectionMatrix(); }
 burst(x,y,z,n,cols,f=3){ const c=new THREE.Color(); for(let i=0;i<n;i++){ const q=this.ps[this.pi]; c.set(pick(cols)); this.pm.setColorAt(this.pi,c); this.pi=(this.pi+1)%this.pn; q.l=rand(.5,1); q.p.set(x,y,z); q.v.set(rand(-1,1)*f,rand(.2,1.2)*f,rand(-1,1)*f); q.r=rand(0,6); } this.pm.instanceColor.needsUpdate=true; }
 ring(x,z,col){ this.wt=0; this.wave.position.x=x; this.wave.position.z=z; this.wave.material.color.set(col); }
 /* Kurz dunkel in der Halle: zwei Flackerer, dann nur ein Lichtkegel auf (x,z), nach FINSTER Sekunden wieder hell. Nur Bild, das Spiel läuft weiter. */
 finster(){ if(this.wo==='halle') this.fin=1e-4; }
 kegel(dt,x,z){ const A=this.A,t=this.fin+=dt; if(!this.lk){ this.lk=new THREE.Mesh(new THREE.CircleGeometry(1.5,36),new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending})); this.lk.rotation.x=-Math.PI/2; this.lk.position.y=.021; this.scene.add(this.lk); }
  const aus=t>=FINSTER, h=aus?1:t<.12||t>.24&&t<.34?.4:t<.5?1:t>FINSTER-.35&&Math.sin(t*50)>0?.85:.34; this.hemi.intensity=A.hemi*h; this.sun.intensity=A.sk*(h<1?h*.7:1); this.lk.position.x=x; this.lk.position.z=z; this.lk.material.opacity=h<.5&&t>.5?.34:0; if(aus) this.fin=0; }
 frame(dt,t,foc){
  // Kamera: folgt weich, Korb bleibt immer im Bild
  const land=this.w>this.h, k=1-Math.exp(-dt*3.2); this.cx+=(foc.x-this.cx)*k; this.cz+=(foc.z-this.cz)*k; this.tz+=(foc.zoom-this.tz)*(1-Math.exp(-dt*2.6)); this.shake*=Math.exp(-dt*9);
  const phi=.98, A=this.A, vis=(land?A.q:Math.max(A.h,A.b/this.cam.aspect))/this.tz, d=vis/(2*Math.tan(26*Math.PI/360)), tz=(land?A.zq:A.z)+this.cz, sx=(Math.random()-.5)*this.shake, sy=(Math.random()-.5)*this.shake;
  if(this.wo==='halle'){ const w=Math.max(0,this.cz-.5); if(w!==this.sw){ this.sw=w; this.sun.position.z=A.pos[2]+w; this.sun.target.position.z=3.6+w; } } // Fastbreak: Die Schatten wandern mit
  this.cam.position.set(this.cx+sx,.8+Math.sin(phi)*d+sy,tz+Math.cos(phi)*d); this.cam.lookAt(this.cx+sx,.8+sy,tz);
  // Hauptmenü: Bild so weit hochschieben, dass der eigene Spieler über der Menükarte steht (foc.frei = deren Oberkante)
  const c=this.cam; if(c.view&&c.view.enabled) c.clearViewOffset(); if(foc.frei&&!land){ c.updateMatrixWorld(); const y=this.proj(foc.hx,0,foc.hz).y+16-foc.frei; if(y>0) c.setViewOffset(this.w,this.h,0,y,this.w,this.h); }
  // Wiederholung: eigene Kamera (foc.kam = {cam, ziel})
  { const f=foc.kam?foc.kam.fov:26; if(c.fov!==f){ c.fov=f; c.updateProjectionMatrix(); } if(foc.kam){ c.position.copy(foc.kam.cam); c.lookAt(foc.kam.ziel); const o=foc.kam.oben; if(o) c.setViewOffset(this.w,this.h,0,(this.h-o)/2,this.w,this.h); } } // oben: Nur so viele Pixel sind über dem Blatt frei
  if(this.fin) this.kegel(dt,foc.hx,foc.hz);
  // Brett, Ring, Netz (korb.js)
  this.korb.takt(dt,this.ball.position);
  this.hype=Math.max(0,this.hype-dt); if(!this.hype&&this.hl) this.hl.wer=0; if(!this.frei.visible) this.hl.update(t,this.hype,dt,this.ball.position); else for(const f of this.fans){ const j=this.hype>0?Math.abs(Math.sin(t*8+f.s))*.3*Math.min(1,this.hype*2):0; f.G.position.y=f.y+j; f.G.rotation.y=clamp((this.ball.position.x-f.G.position.x)*.08,-.6,.6); f.G.rotation.z=Math.sin(t*1.7+f.s)*.03; }
  if(this.hofT&&this.frei.visible) this.hofT.update(dt,t,this.hype);
  if(this.fe) this.fe.takt(dt,t);
  if(this.sn&&this.sn.visible){ const q=this.sn.geometry.attributes.position,a=q.array; for(let i=0;i<a.length;i+=3){ a[i]+=Math.sin(t*.8+i)*dt*.3; a[i+1]-=dt*(.8+i%5*.12); if(a[i+1]<0) a[i+1]=9; } q.needsUpdate=true; }
  if(this.wt<1){ this.wt+=dt*2.2; const s=1+this.wt*2.6; this.wave.scale.set(s,s,1); this.wave.material.opacity=Math.max(0,.85*(1-this.wt)); }
  const M=this._m,Q=this._q,E=this._e,sc=V(); for(let i=0;i<this.pn;i++){ const q=this.ps[i]; if(q.l>0){ q.l-=dt; q.v.y-=9*dt; q.p.addScaledVector(q.v,dt); if(q.p.y<.05){ q.p.y=.05; q.v.multiplyScalar(.5); } q.r+=dt*9; } const s=clamp(q.l*3,0,1); Q.setFromEuler(E.set(q.r,q.r*.7,q.r*.4)); sc.setScalar(Math.max(s,.0001)); M.compose(q.p,Q,sc); this.pm.setMatrixAt(i,M); } this.pm.instanceMatrix.needsUpdate=true;
  this.tp.unshift(this.ball.position.clone()); if(this.tp.length>36) this.tp.pop(); this.hot+=((foc.hot?1:0)-this.hot)*(1-Math.exp(-dt*12)); this.trail.forEach((m,i)=>{ const p=this.tp[Math.min(this.tp.length-1,(i+1)*2)]; m.position.copy(p); m.material.opacity=this.hot*.5*(1-i/12); m.scale.setScalar(1-i/14); m.visible=this.hot>.02; });
  if(this.halb&&(this.bildNr=!this.bildNr)) this.r.shadowMap.needsUpdate=true;
  this.r.render(this.scene,this.cam);
 }
 proj(x,y,z){ const v=V(x,y,z).project(this.cam); return {x:(v.x+1)/2*this.w,y:(1-v.y)/2*this.h}; }
}
