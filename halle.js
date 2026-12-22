'use strict';
/* Die Halle: Parkett, Tribünen, Bande, Hallenkorb. Wird erst gebaut, wenn sie das erste Mal gebraucht wird. Brett, Ring, Netz und Ball kommen aus buehne.js. */
const HALLE_GRUND=-1.575, HALLE_MITTE=12.43, HALLE_SEITE=7.5; // Grundlinie, Mittellinie, Seitenlinie (Ring = 0/0)
function parkettTex(){
 const PX=64,W=24,D=30,Z0=-7,c=document.createElement('canvas'); c.width=W*PX; c.height=D*PX; const g=c.getContext('2d'); g.scale(PX,PX); g.translate(W/2,-Z0); const C=ORTE.halle,rn=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647})(), b=.17;
 const holz=(x0,x1,z0,z1,T)=>{ for(let x=x0,i=0;x<x1-.001;x+=b,i++){ let z=z0-rn()*1.4; while(z<z1){ const l=1+rn()*1.1,a=Math.max(z,z0),e=Math.min(z+l,z1); if(e>a){ g.fillStyle=T[Math.floor(rn()*T.length)]; g.fillRect(x,a,Math.min(b,x1-x)+.01,e-a); g.fillStyle='rgba(60,25,30,.22)'; g.fillRect(x,a,Math.min(b,x1-x),.018); } z+=l; } g.fillStyle='rgba(60,25,30,.16)'; g.fillRect(x,z0,.014,z1-z0); } };
 g.fillStyle='#2b2d6e'; g.fillRect(-W/2,Z0,W,D); g.fillStyle='#343786'; g.fillRect(-HALLE_SEITE-1.3,HALLE_GRUND-1.3,HALLE_SEITE*2+2.6,26);
 const S=HALLE_SEITE,G=HALLE_GRUND,M=HALLE_MITTE; holz(-S,S,G,23,['#a87252','#a16b4c','#ae7958','#9c6748']);
 const drei=()=>{ g.beginPath(); g.moveTo(-C.r3x,G); g.lineTo(-C.r3x,C.r3z); const w=Math.asin(C.r3z/C.r3); g.arc(0,0,C.r3,Math.PI-w,w,true); g.lineTo(C.r3x,G); };
 g.save(); drei(); g.closePath(); g.clip(); holz(-S,S,G,8,['#86503d','#804a38','#8c5642','#7a4634']); g.restore();
 g.fillStyle='#2f8f97'; g.fillRect(-2.45,G,4.9,5.8); g.beginPath(); g.arc(0,G+5.8,1.8,0,Math.PI); g.fill(); g.fillStyle='#38a3a5'; g.beginPath(); g.arc(0,0,1.25,0,7); g.fill();
 g.fillStyle='#ff6f59'; g.beginPath(); g.arc(0,M,1.8,0,7); g.fill();
 g.strokeStyle='#fff4dc'; g.lineWidth=.075; g.strokeRect(-S,G,S*2,M*2-G*2); g.beginPath(); g.moveTo(-S,M); g.lineTo(S,M); g.stroke(); g.beginPath(); g.arc(0,M,1.8,0,7); g.stroke(); g.strokeRect(-2.45,G,4.9,5.8); g.beginPath(); g.arc(0,G+5.8,1.8,0,Math.PI); g.stroke(); g.setLineDash([.28,.24]); g.beginPath(); g.arc(0,G+5.8,1.8,Math.PI,0); g.stroke(); g.setLineDash([]); drei(); g.stroke(); g.beginPath(); g.arc(0,0,1.25,0,Math.PI); g.stroke();
 for(const s of[-1,1]) for(const z of[.35,1.6,2.45,3.3]) { g.beginPath(); g.moveTo(s*2.45,G+1.3+z); g.lineTo(s*2.65,G+1.3+z); g.stroke(); }
 // Schein der Hallenlampen auf dem Lack
 for(const [x,z] of [[-4.4,1.5],[4.4,1.5],[-4.4,7],[4.4,7],[0,10.5]]){ const q=g.createRadialGradient(x,z,.1,x,z,2.6); q.addColorStop(0,'rgba(255,240,214,.17)'); q.addColorStop(1,'rgba(255,240,214,0)'); g.fillStyle=q; g.fillRect(x-3,z-3,6,6); }
 const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return {t,W,D,Z0};
}
/* Bande: ohne Verein neutral, sonst in den Farben des Vereins (t aus nba.js) */
function bandeMal(c,t){ const g=c.getContext('2d'); g.fillStyle=t?'#'+t.jersey.toString(16).padStart(6,'0'):'#1f1c4d'; g.fillRect(0,0,1024,64); g.font='italic 800 44px Kanit,sans-serif'; g.textBaseline='middle'; g.textAlign='center'; if(t){ g.fillStyle=t.num; g.fillText(t.name.toUpperCase(),235,35,410); g.fillText('DEFENSE!',800,35,300); } else ['ROOKIE','DEFENSE!','ROOKIE','TIP-OFF'].forEach((t,i)=>{ g.fillStyle=['#ffd23f','#ff6f59','#ffd23f','#35d0ba'][i]; g.fillText(t,128+i*256,35); }); }
function bandeTex(){ const c=document.createElement('canvas'); c.width=1024; c.height=64; bandeMal(c); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
class Halle{
 constructor(){
  const G=this.g=new THREE.Group(), add=(geo,mat,x,y,z,o,p=G)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); if(o) m.add(new THREE.Mesh(o,OUTM)); p.add(m); return m; }, box=(a,b,c,e=0)=>new THREE.BoxGeometry(a+e,b+e,c+e);
  const b=parkettTex(), fm=new THREE.MeshLambertMaterial({map:b.t}), fl=add(new THREE.PlaneGeometry(b.W,b.D),fm,0,0,b.D/2+b.Z0); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true;
  this.neben={b,fm,add,box};
  // Fahrbarer Hallenkorb
  const st=toon(0x2b2d6e), pol=toon(0xff5a36); for(const m of [add(box(1.15,.95,1.5),pol,0,.5,-3.55,box(1.15,.95,1.5,.06)), add(box(.3,2.3,.3),st,0,2,-3.35,box(.3,2.3,.3,.06))]) m.castShadow=true;
  const arm=add(box(.18,.18,2.95),st,0,3.3,-1.95,box(.18,.18,2.95,.06)); arm.castShadow=true; const str=add(box(.1,.1,2.5),st,0,2.7,-2.3); str.rotation.x=-.42;
  // Tribünen: hinter dem Korb und an den Seiten
  const stufe=[toon(0x3a3780),toon(0x45429a)], plaetze=[], reihe=(x0,x1,y,z,ry,ox)=>{ const n=Math.floor((x1-x0)/.78); for(let i=0;i<n;i++) if(Math.random()>.14){ const u=x0+(i+.5)*(x1-x0)/n+rand(-.08,.08); plaetze.push(ry?[ox,y,u,ry]:[u,y,z,0]); } };
  for(let i=0;i<4;i++){ add(box(24,.5*(i+1),.95),stufe[i%2],0,.25*(i+1),-6-i*.95); reihe(-11,11,.5*(i+1),-6.05-i*.95,0); }
  for(const s of[-1,1]) for(let i=0;i<2;i++){ add(box(.95,.5*(i+1),19),stufe[i%2],s*(10.6+i*.95),.25*(i+1),5); reihe(-3,11,.5*(i+1),0,-s*Math.PI/2,s*(10.65+i*.95)); }
  // Banden
  const bt=this.bt=bandeTex(), bm=new THREE.MeshBasicMaterial({map:bt}), dk=toon(0x1f1c4d); add(box(16,.62,.14),[dk,dk,dk,dk,bm,dk],0,.31,-5.1); for(const s of[-1,1]) add(box(.14,.62,16),s>0?[dk,bm,dk,dk,dk,dk]:[bm,dk,dk,dk,dk,dk],s*9.7,.31,4.4);
  add(new THREE.PlaneGeometry(60,24),new THREE.MeshBasicMaterial({color:0x1a1842}),0,4,-10.8);
  // Zuschauer: ein Mesh je Körperteil für alle, das hält die Halle flüssig
  const n=plaetze.length, IM=(geo,mat)=>{ const m=new THREE.InstancedMesh(geo,mat,n); m.frustumCulled=false; G.add(m); return m; }, kap=new THREE.CapsuleGeometry(.2,.36,2,7).translate(0,.56,0), kopf=new THREE.SphereGeometry(.22,9,6).translate(0,1.1,0), haar=new THREE.SphereGeometry(.24,9,4,0,TAU,0,1.45).translate(0,1.12,0);
  const kapO=new THREE.CapsuleGeometry(.226,.36,2,7).translate(0,.56,0), kopfO=new THREE.SphereGeometry(.246,9,6).translate(0,1.1,0);
  this.teile=[IM(kapO,OUTM),IM(kopfO,OUTM),IM(kap,toon(0xffffff)),IM(kopf,toon(0xffffff)),IM(haar,toon(0xffffff))]; const F=[[0xff6f59,0xffd23f,0x35d0ba,0xf7f0df,0x9b6bff,0xff9f43],[0xf0c19a,0xc98658,0x8a5638,0xe3aa7d],[0x2a1c1c,0x7a3b20,0x1c1a2b,0xd9a441]], k=new THREE.Color();
  // Ränge im Halbdunkel, damit das Feld heraussticht
  plaetze.forEach((p,i)=>{ for(let j=0;j<3;j++) this.teile[j+2].setColorAt(i,k.set(pick(F[j])).multiplyScalar(.62)); }); this.fans=plaetze.map(p=>({p,s:Math.random()*9})); this.m=new THREE.Matrix4(); this.alt=-1; this.setze(0,0); this.kenn='';
 }
 /* Die andere Hälfte für den Fastbreak: Boden (dieselbe Zeichnung, um die Mittellinie gedreht), Tribünen, Bande und Fans. Entsteht beim ersten Fastbreak, sonst unsichtbar. */
 lang(an){
  if(!this.hinten){ if(!an) return; const {b,fm,add,box}=this.neben,H=this.hinten=new THREE.Group(),M=HALLE_MITTE,l=b.D+b.Z0-M,L=2*M-b.Z0-M; this.g.add(H); const pg=new THREE.PlaneGeometry(b.W,L),uv=pg.attributes.uv,v0=1-(M-b.Z0)/b.D; for(let i=0;i<uv.count;i++) uv.setY(i,v0+uv.getY(i)*(1-v0)); const fl=add(pg,fm,0,.004,M+L/2,null,H); fl.rotation.x=-Math.PI/2; fl.rotation.z=Math.PI; fl.receiveShadow=true;
   const st=[toon(0x3a3780),toon(0x45429a)],dk=toon(0x1f1c4d),bm=new THREE.MeshBasicMaterial({map:this.bt}); for(const s of[-1,1]){ for(let i=0;i<2;i++) add(box(.95,.5*(i+1),17),st[i%2],s*(10.6+i*.95),.25*(i+1),23,null,H); add(box(.14,.62,16),s>0?[dk,bm,dk,dk,dk,dk]:[bm,dk,dk,dk,dk,dk],s*9.7,.31,20.4,null,H); }
   const T=this.teile.slice(2).map(t=>{ const m=new THREE.InstancedMesh(t.geometry,t.material,68); m.frustumCulled=false; H.add(m); return m; }),q=new THREE.Matrix4(),k=new THREE.Color(); let n=0; for(const s of[-1,1]) for(let i=0;i<2;i++) for(let j=0;j<17;j++){ q.makeRotationY(-s*Math.PI/2); q.setPosition(s*(10.65+i*.95),.5*(i+1),15+j*.95+rand(-.08,.08)); const f=Math.floor(Math.random()*this.fans.length); T.forEach((t,a)=>{ t.setMatrixAt(n,q); this.teile[a+2].getColorAt(f,k); t.setColorAt(n,k); }); n++; } }
  this.hinten.visible=!!an; }
 /* Wem gehört die Halle? Bande und gut die Hälfte der Fans tragen die Farben. Ohne t wie im freien Spiel */
 verein(t){ const id=t?t.kurz:''; if(id===this.kenn) return; this.kenn=id; bandeMal(this.bt.image,t); this.bt.needsUpdate=true; const k=new THREE.Color(),T=this.teile[2]; this.fans.forEach((f,i)=>{ T.setColorAt(i,k.set(t&&Math.random()<.6?t.jersey:pick([0xff6f59,0xffd23f,0x35d0ba,0xf7f0df,0x9b6bff,0xff9f43])).multiplyScalar(.62)); }); T.instanceColor.needsUpdate=true; }
 setze(t,h){ const M=this.m; this.fans.forEach((f,i)=>{ const j=h>0?Math.abs(Math.sin(t*8+f.s))*.3*Math.min(1,h*2):0,[x,y,z,r]=f.p; M.makeRotationY(r); M.setPosition(x,y+j,z); for(const T of this.teile) T.setMatrixAt(i,M); }); for(const T of this.teile) T.instanceMatrix.needsUpdate=true; }
 update(t,h){ if(h>0||this.alt>0) this.setze(t,h); this.alt=h; } // nur bewegen, wenn gejubelt wird
}
