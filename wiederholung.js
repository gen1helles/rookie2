'use strict';
/* Wiederholung des Siegwurfs. In der Schlussphase nimmt Aufnahme jedes Bild auf (Lage aller Körperteile, 60 je Sekunde), Wiederholung spielt es langsam aus einer anderen Kamera ab. Die Logik steht dabei still. */
const WH={ rate:1/60, bilder:270, vorher:.55,pass:1.6,anlauf:.25, nachher:.75, tempo:.8, zeitlupe:.3, um:[.35,.22], abstand:5.4, fov:[36,25,31] }; // vorher: Sekunden vor dem Abwurf. pass: Kam ein Pass von Lukas so kurz davor, beginnt sie anlauf Sekunden vor dem Pass, und er bleibt im Bild. um: Zeitlupe von bis um den Treffer. fov: Bildwinkel am Anfang, am Ende, am Ende bei Würfen am Korb
class Aufnahme{
 constructor(n){ this.n=n; this.F=7+n*2*129; this.D=new Float32Array(this.F*WH.bilder); this.T=new Float32Array(WH.bilder); this.leer(); }
 leer(){ this.k=0; this.t=0; this.wurf=null; this.tor=null; this.pass=0; this.zu=false; this.gesehen=false; this.seit=9; }
 /* Ein Bild aufnehmen, dt in Spielzeit */
 nimm(dt,figs,ball){ if(this.zu) return; this.t+=dt; this.seit+=dt; if(this.seit<WH.rate*.98) return; this.seit=0; const D=this.D; let o=(this.k%WH.bilder)*this.F; this.T[this.k%WH.bilder]=this.t; this.k++; const p=ball.position,q=ball.quaternion; D.set([p.x,p.y,p.z,q.x,q.y,q.z,q.w],o); o+=7;
  for(const f of figs){ D[o++]=f.g.position.x; D[o++]=f.g.position.y; D[o++]=f.g.position.z; for(let i=0;i<18;i++){ const m=f.g.children[i],a=m.position,b=m.quaternion; D[o++]=a.x; D[o++]=a.y; D[o++]=a.z; D[o++]=b.x; D[o++]=b.y; D[o++]=b.z; D[o++]=b.w; } }
  if(this.tor&&this.t>this.tor.t+WH.nachher+.05) this.zu=true; }
 get von(){ return this.T[Math.max(0,this.k-WH.bilder)%WH.bilder]; }
 /* Lage zur Zeit t auf Figuren und Ball legen */
 zeige(t,figs,ball){ let i=Math.max(0,this.k-WH.bilder); while(i<this.k-2&&this.T[(i+1)%WH.bilder]<t) i++; const a=i%WH.bilder,b=(i+1)%WH.bilder,u=clamp((t-this.T[a])/Math.max(1e-4,this.T[b]-this.T[a]),0,1),D=this.D; let x=a*this.F,y=b*this.F; const l=()=>{ const v=D[x]+(D[y]-D[x])*u; x++; y++; return v; },
   q4=m=>{ const s=D[x]*D[y]+D[x+1]*D[y+1]+D[x+2]*D[y+2]+D[x+3]*D[y+3]<0?-1:1,k=j=>D[x+j]+(D[y+j]*s-D[x+j])*u; m.quaternion.set(k(0),k(1),k(2),k(3)).normalize(); x+=4; y+=4; }, p3=m=>m.position.set(l(),l(),l());
  p3(ball); q4(ball); for(const f of figs){ p3(f.g); for(let j=0;j<18;j++){ const m=f.g.children[j]; p3(m); q4(m); } } }
}
class Wiederholung{
 constructor(A,figs,B){ this.A=A; this.figs=figs; this.B=B; this.t=Math.max(A.von,Math.min(A.wurf.t-WH.vorher,A.tor.von?A.tor.von-WH.anlauf:99999)); this.ende=Math.min(A.t,A.tor.t+WH.nachher); this.war=this.t; this.fertig=false; this.sicht=figs.map(f=>f.g.visible); this.cam=V(); this.ziel=V(A.wurf.x,1.5,A.wurf.z);
  const d=hyp(A.wurf.x,A.wurf.z)||1; let x=A.wurf.x/d,z=A.wurf.z/d; if(d<3){ const s=x>0?-1:1,c=Math.cos(.7),q=Math.sin(.7)*s; [x,z]=[x*c-z*q,x*q+z*c]; } z+=.55; const l=hyp(x,z)||1,r=d+WH.abstand; this.dir=V(x/l,0,z/l); this.r=r; this.nah=d<3; this.fov=WH.fov[0]; B.korb.ruhe(); }
 /* true, sobald sie zu Ende ist. los(was) meldet Wurf und Treffer für Ton und Netz */
 takt(dt,los){ const A=this.A,s=A.tor.t,lang=this.t>s-WH.um[0]&&this.t<s+WH.um[1]; const d=dt*(lang?WH.zeitlupe:WH.tempo); this.war=this.t; this.t=Math.min(this.ende,this.t+d); for(const [k,z] of [['wurf',A.wurf.t],['tor',s]]) if(this.war<z&&this.t>=z) los(k,A.tor); A.zeige(this.t,this.figs,this.B.ball);
  const n=clamp((this.t-A.wurf.t)/Math.max(.2,s-A.wurf.t),0,1),e=n*n*(3-2*n),r=this.r-1.2*e,b=this.B.ball.position,k=1-Math.exp(-dt*7); const q=this.nah?.7:lerp(.7,1.7,e); this.cam.set(clamp(this.dir.x*r+this.dir.z*q,-8.8,8.8),lerp(1.5,this.nah?1.9:2.5,e),this.dir.z*r-this.dir.x*q);
  this.ziel.lerp(_wz.set(b.x*.95,clamp(b.y*.75+.45,!this.nah&&this.t>s?2.75:1.35,3.7),b.z*.95),this.los?k:1); this.los=1; this.fov=lerp(WH.fov[0],WH.fov[this.nah?2:1],e); this.figs.forEach((f,i)=>{ f.g.visible=this.sicht[i]&&(i===A.tor.wer||!i&&A.tor.von||hyp(f.g.position.x-this.cam.x,f.g.position.z-this.cam.z)>3.3); }); this.sd=d; if(this.t>=this.ende) this.fertig=true; return this.fertig; }
 weg(){ this.figs.forEach((f,i)=>{ f.g.visible=this.sicht[i]; }); }
}
const _wz=V();
