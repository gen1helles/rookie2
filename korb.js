'use strict';
/* Korb: Brett, Ring und Netz als gefederte Teile, nur Bild. Die Logik (sim.js) merkt davon nichts.
   Das Brett kippt um seine Halterung, der Ring hängt gefedert am Brett, das Netz hängt am Ring: sechs Reihen Schnüre, jede mit eigenem Schwung. */
const KO={ ring:[26,.15], brett:[36,.1], hang:.15, dunk:[4.6,2.3], treffer:.9, abpraller:[.95,2.4], netz:{zug:900,mitte:60,brems:4.6,laengs:1500,ruhe:130,bremsL:7,weite:520,bremsW:10,seite:.15,peitsche:3.1} };
/* ring, brett: [Eigenfrequenz in rad/s, Dämpfung]. hang: Winkel, solange jemand am Ring hängt. dunk, abpraller: Stoß auf Ring und Brett. netz: Kräfte zwischen den Reihen; seite: so viel vom Schwung des Balls nimmt das Netz mit; peitsche: Rückschlag, wenn der Ball unten herauskommt */
class Korb{
 /* T: {ring:[...], brett:[...]} Meshes aus buehne.js, netz: Mesh mit 7 Reihen */
 constructor(scene,T,netz){
  const b=this.b=new THREE.Group(),r=this.r=new THREE.Group(); b.position.set(0,3.42,-.47); scene.add(b); r.position.set(0,RIMY,-.4); scene.add(r); scene.updateMatrixWorld(true); for(const m of T.brett) b.attach(m); for(const m of [...T.ring,netz]) r.attach(m); b.attach(r);
  this.n=netz; this.P=netz.geometry.attributes.position; this.p0=this.P.array.slice(); this.R=this.P.count/21; this.S=Array.from({length:this.R},(_,j)=>({y:this.p0[j*63+1],r:hyp(this.p0[j*63],this.p0[j*63+2]),x:0,z:0,l:0,w:0,vx:0,vz:0,vl:0,vw:0}));
  this.a=this.va=this.c=this.vc=this.k=this.vk=this.halt=0; this.drin=false; this.wach=0; this.alt=V(0,-9,0); this.v=V(); }
 /* Alles in Ruhe, neues Brett (neue Szene) */
 ruhe(){ for(const s of this.S) s.x=s.z=s.l=s.w=s.vx=s.vz=s.vl=s.vw=0; this.a=this.va=this.c=this.vc=this.k=this.vk=this.halt=0; this.drin=false; this.wach=.1; for(const m of this.b.children) if(m!==this.r) m.visible=true; }
 /* Ball fällt durch. hang: so lange hängt der Spieler am Ring (nur Dunk). sauber: ohne Ringberührung */
 treffer(dunk,hang=0,sauber=true){ this.drin=true; this.wach=2.5; const n=KO.netz; for(let j=1;j<this.R;j++){ const s=this.S[j],q=j/(this.R-1); s.vx+=clamp(this.v.x,-8,8)*n.seite*q; s.vz+=clamp(this.v.z,-8,8)*n.seite*q; }
  if(dunk){ this.halt=hang; this.va+=KO.dunk[0]; this.vk+=KO.dunk[1]; for(let j=1;j<this.R;j++) this.S[j].vl-=1.6*j/this.R; } else if(!sauber) this.va+=KO.treffer; }
 /* Ball prallt ab. x, z: Stelle am Ring, brett: hinten, das Brett bekommt etwas ab */
 abprall(x,z,brett){ const [s,b]=KO.abpraller,l=hyp(x,z)||1; this.wach=2.5; this.va+=s*(1.2+z/l*2.2); this.vc+=-x/l*s*4; if(brett) this.vk-=b; for(let j=1;j<this.R;j++){ this.S[j].vl+=rand(-.5,.5); this.S[j].vx+=x/l*.35; } }
 splittern(){ for(const m of this.b.children) if(m!==this.r) m.visible=false; }
 takt(dt,ball){
  if(dt<=0) return; this.v.subVectors(ball,this.alt).divideScalar(dt); if(this.v.lengthSq()>900) this.v.set(0,0,0); this.alt.copy(ball);
  const bx=ball.x,bz=ball.z,by=ball.y-(RIMY-.24),nah=hyp(bx,bz)<.6&&Math.abs(by)<.6; if(nah) this.wach=Math.max(this.wach,1); if(this.wach<=0) return; this.wach-=dt;
  const n=KO.netz,S=this.S,R=this.R,st=Math.max(1,Math.ceil(dt*240)),h=dt/st,feder=(x,v,z,[w,d])=>v+((z-x)*w*w-2*d*w*v)*h;
  for(let q=0;q<st;q++){
   if(this.halt>0) this.halt-=h; this.va=feder(this.a,this.va,this.halt>0?KO.hang:0,this.halt>0?[26,.6]:KO.ring); this.a+=this.va*h; this.vc=feder(this.c,this.vc,0,KO.ring); this.c+=this.vc*h; this.vk=feder(this.k,this.vk,0,KO.brett); this.k+=this.vk*h;
   for(let j=1;j<R;j++){ const s=S[j],o=S[j-1],u=S[j+1]||s,z=(k,K,m)=>K*(o[k]+u[k]-2*s[k])-m*s[k];
    s.vx+=(z('x',n.zug,n.mitte)-n.brems*s.vx)*h; s.vz+=(z('z',n.zug,n.mitte)-n.brems*s.vz)*h; s.vl+=(z('l',n.laengs,n.ruhe)-n.bremsL*s.vl)*h; s.vw+=(-n.weite*s.w-n.bremsW*s.vw)*h; }
   for(let j=1;j<R;j++){ const s=S[j]; s.x+=s.vx*h; s.z+=s.vz*h; s.l+=s.vl*h; s.w+=s.vw*h; } }
  // Ball im Netz: beult es aus und zieht es mit nach unten. Von außen schiebt er es weg.
  if(nah) for(let j=1;j<R;j++){ const s=S[j],dy=by-(s.y+s.l); if(Math.abs(dy)>.16) continue; const qr=Math.sqrt(.0256-dy*dy),d=hyp(bx-s.x,bz-s.z);
   if(this.drin){ if(hyp(bx,bz)>.2) continue; s.x+=(bx-s.x)*.35; s.z+=(bz-s.z)*.35; const w=qr+.012-s.r; if(w>s.w){ s.w=w; s.vw=Math.max(0,s.vw); } s.vl+=(Math.max(-3.2,this.v.y*.55)-s.vl)*Math.min(1,dt*16); }
   else if(d<s.r+qr&&d>.02&&by<.1){ const e=(s.r+qr-d)*.5; s.x-=(bx-s.x)/d*e; s.z-=(bz-s.z)/d*e; } }
  for(let j=1;j<R;j++){ const s=S[j],m=.13*j/(R-1)+.01,d=hyp(s.x,s.z); if(d>m){ s.x*=m/d; s.z*=m/d; } }
  if(this.drin&&by<-.42){ this.drin=false; for(let j=1;j<R;j++){ const q=(j/(R-1))**2; S[j].vl+=n.peitsche*q; S[j].vw-=1.1*q; } }
  this.r.rotation.x=clamp(this.a,-.2,.3); this.r.rotation.z=clamp(this.c,-.15,.15); this.b.rotation.x=clamp(this.k,-.08,.08);
  const P=this.P.array,B=this.p0; for(let i=0;i<this.P.count;i++){ const s=S[Math.floor(i/21)],f=1+Math.max(-.45,s.w/s.r); P[i*3]=B[i*3]*f+s.x; P[i*3+2]=B[i*3+2]*f+s.z; P[i*3+1]=s.y+clamp(s.l,-.16,.3); } this.P.needsUpdate=true; }
}
