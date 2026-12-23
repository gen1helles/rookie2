'use strict';
/* Die Bankspieler beider Teams hinter der Grundlinie, nur in der Halle und nur Bild. Links Lukas' Team, rechts der Gegner. Sie sitzen, springen auf, klatschen, fassen sich an den Kopf.
   Alle acht teilen sich je Körperteil ein Mesh (InstancedMesh), das kostet zusammen rund ein Dutzend Zeichenaufrufe. */
const BK={ je:4, x:1.95, ab:.9, z:-3.35, sitz:.52, gross:1.02 }; // je Team, erster Platz neben dem Korb, Abstand, Ort, Sitzhöhe
class Bankspieler{
 constructor(G){ const g=this.g=new THREE.Group(),n=BK.je*2; G.add(g); this.t=0; this.sicht=true;
  const IM=(geo,mat,k)=>{ const m=new THREE.InstancedMesh(geo,mat,k); m.frustumCulled=false; g.add(m); return m; }, kap=(r,l,s=6)=>new THREE.CapsuleGeometry(r,l,2,s), weiss=()=>toon(0xffffff);
  const paar=(a,b,k)=>{ const o=IM(b,OUTM,k),m=IM(a,weiss(),k); o.instanceMatrix=m.instanceMatrix; return m; };
  this.rumpf=paar(kap(.215,.34,9),kap(.243,.34,9),n); this.kopf=paar(new THREE.SphereGeometry(.27,12,8),new THREE.SphereGeometry(.298,12,8),n); this.haar=IM(new THREE.SphereGeometry(.292,12,5,0,TAU,0,1.42).rotateX(-.42).translate(0,.02,-.02),weiss(),n);
  this.glied=paar(kap(.08,.3,5),kap(.107,.3,5),n*8); this.fuss=IM(new THREE.SphereGeometry(.12,6,4).scale(1,.7,1.5),weiss(),n*2);
  this.auge=IM(new THREE.SphereGeometry(.042,5,4).scale(1,1.3,.5),new THREE.MeshBasicMaterial({color:0x1a1530}),n*2); this.mund=Object.fromEntries(['schrei','trau'].map(k=>[k,IM(LUFT.mund(k).clone().scale(1.14,1.14,1.14),new THREE.MeshBasicMaterial({vertexColors:true}),n)]));
  this.sitze=[0,1].map(s=>{ const m=toon(0xffffff),x=(s?1:-1)*(BK.x+BK.ab*(BK.je-1)/2),w=BK.ab*BK.je+.1; for(const [b,h,d,y,z] of[[w,.1,.5,BK.sitz-.17,0],[w,.42,.08,BK.sitz+.2,-.3]]) part(new THREE.BoxGeometry(b,h,d),m,new THREE.BoxGeometry(b+.05,h+.05,d+.05),g).position.set(x,y,BK.z+z); for(const q of[-1,1]) part(new THREE.BoxGeometry(.1,BK.sitz-.2,.4),m,null,g).position.set(x+q*(w/2-.3),(BK.sitz-.2)/2,BK.z); return m; });
  const H=[0xf0c19a,0x8a5638,0xc98658,0x7d4c31,0xe0aa7d,0x7d4c31,0xf0c19a,0x8a5638],R=[0x2a1c1c,0x1c1a2b,0x7a3b20,0x241a1a,0xb5532a,0x1c1a2b,0xd9a441,0x241a1a],k=new THREE.Color();
  this.L=Array.from({length:n},(_,i)=>{ const s=i<BK.je?-1:1; this.kopf.setColorAt(i,k.setHex(H[i])); this.haar.setColorAt(i,k.setHex(R[i])); for(const j of[0,1]){ this.fuss.setColorAt(i*2+j,k.setHex(0xffffff)); for(const q of[4,5,6,7]) this.glied.setColorAt(i*8+q,k.setHex(H[i])); this.glied.setColorAt(i*8+j*2+1,k.setHex(H[i])); } return {x:s*(BK.x+BK.ab*(i%BK.je)),s:i*1.7,auf:0,art:'',t:0,ab:0,h:[V(-.2,.5,.3),V(.2,.5,.3)],eng:0}; });
  this.v=Array.from({length:12},()=>V()); this.m=new THREE.Matrix4(); this.q=new THREE.Quaternion(); this.e=V(1,1,1); this.farbe(0,0xffd23f,0xfff4dc); this.farbe(1,0xff5a4a,0x3a2050); this.takt(0,V()); }
 /* Trikotfarben, s 0 = Lukas' Team */
 farbe(s,jersey,shorts){ const k=new THREE.Color(),id=jersey+'/'+shorts; if((this.id??=[])[s]===id) return; this.id[s]=id; for(let i=s*BK.je;i<(s+1)*BK.je;i++){ this.rumpf.setColorAt(i,k.set(jersey)); for(const j of[0,2]) this.glied.setColorAt(i*8+j,k.set(shorts)); } this.sitze[s].color.set(jersey).multiplyScalar(.62); for(const m of[this.rumpf,this.glied]) if(m.instanceColor) m.instanceColor.needsUpdate=true; }
 /* art: jubel, klatsch, kopf, protest. Nicht alle machen mit, und nicht alle im selben Moment */
 regt(wir,art,d){ const a=wir?0:BK.je; for(let i=a;i<a+BK.je;i++){ const p=this.L[i]; if(art!=='jubel'&&Math.random()<.3) continue; p.art=art; p.ab=Math.random()*.22; p.t=d*rand(.8,1.15); } }
 ruhe(){ for(const p of this.L){ p.art=''; p.t=0; } }
 takt(dt,ball){ if(!this.g.visible) return; this.t+=dt; const T=this.t,[hu,br,ko,sh,el,ha,kn,fu,a,b]=this.v,M=this.m,Q=this.q,E=this.e,k=1-Math.exp(-dt*11),setz=(I,i,p,q,s=1)=>{ E.setScalar(s); M.compose(p,q,E); I.setMatrixAt(i,M); },glied=(i,p,q,l)=>{ a.addVectors(p,q).multiplyScalar(.5); b.subVectors(q,p); const L=b.length()||.01; Q.setFromUnitVectors(YUP,b.divideScalar(L)); E.set(1,(L+.1)/(l+.1),1); M.compose(a,Q,E); this.glied.setMatrixAt(i,M); };
  this.L.forEach((p,i)=>{ let art=''; if(p.t>0){ if(p.ab>0) p.ab-=dt; else { p.t-=dt; art=p.art; } } if(!(p.t>0)) p.art='';
   const steht=art==='jubel'||art==='protest'?1:0; p.auf+=(steht-p.auf)*(dt?k:1); p.eng+=((art?1:0)-p.eng)*(dt?k:1); const u=p.auf,hop=art==='jubel'?Math.abs(Math.sin(T*8.5+p.s))*.2*u:0,G=BK.gross, atem=Math.sin(T*2+p.s)*.008;
   hu.set(p.x,lerp(BK.sitz,.92,u)+hop,BK.z+lerp(-.05,.3,u)); const vor=lerp(art==='kopf'?.2:.1,.04,u); br.set(p.x,hu.y+.46*G+atem,hu.z+vor); ko.set(p.x,br.y+.42,br.z+.04+(art==='kopf'?.06:0));
   const g=Math.atan2(ball.x-p.x,Math.max(1.5,ball.z-BK.z)); Q.setFromUnitVectors(YUP,a.subVectors(br,hu).normalize()); b.lerpVectors(hu,br,.62); setz(this.rumpf,i,b,Q);
   Q.setFromEuler(LEU.set(art==='kopf'?.18:art==='jubel'?-.3:-.05,clamp(g,-.8,.8),0,'YXZ')); setz(this.kopf,i,ko,Q); setz(this.haar,i,ko,Q); for(const s of[0,1]){ a.set(s?.098:-.098,.02,.245).applyQuaternion(Q).add(ko); setz(this.auge,i*2+s,a,Q,art==='jubel'?.8:1); } setz(this.mund.schrei,i,ko,Q,art==='jubel'||art==='protest'?1:.0001); setz(this.mund.trau,i,ko,Q,art==='kopf'?1:.0001);
   for(const s of[0,1]){ const d=s?1:-1,z=Math.sin(T*(art==='klatsch'?20:9)+p.s+s*(art==='jubel'?.6:0)); sh.set(p.x+d*.25,br.y+.06,br.z); const h=p.h[s]; // Hände: rechts, über der Schulter, vor
    switch(art){ case 'jubel': b.set(d*.28,.58+z*.05,.08); break; case 'klatsch': b.set(d*(.05+.1*Math.abs(z)),-.02,.4); break; case 'kopf': b.set(d*.2,.42,.06); break; case 'protest': b.set(d*.62,.02+z*.05,.24); break; default: b.set(d*.2,-.5,.34); } h.lerp(b,dt?k*1.2>1?1:k*1.2:1); ha.set(p.x+h.x,br.y+h.y,br.z+h.z); ik(sh,ha,.3,.3,a.set(d*.7,-.6,-.4).clone(),el); glied(i*8+4+s*2,sh,el,.3); glied(i*8+5+s*2,el,ha,.3);
    hu.x=p.x+d*.12; fu.set(p.x+d*.16,.09+hop,BK.z+lerp(.46,.32,u)); const hl=V2.copy(hu); hl.y-=.04; ik(hl,fu,.42,.42,a.set(d*.2,.25,1).clone(),kn); glied(i*8+s*2,hl,kn,.3); glied(i*8+1+s*2,kn,fu,.3); Q.identity(); setz(this.fuss,i*2+s,b.set(fu.x,fu.y,fu.z+.06),Q); hu.x=p.x; } });
  for(const m of[this.rumpf,this.kopf,this.haar,this.glied,this.fuss,this.auge,this.mund.schrei,this.mund.trau]) m.instanceMatrix.needsUpdate=true; }
}
const LEU=new THREE.Euler(), V2=V();
