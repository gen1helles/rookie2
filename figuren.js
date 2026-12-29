'use strict';
/* Figuren: prozedurales Skelett. Jede Pose entsteht aus Zielpunkten für Hände und Füße,
   Knie und Ellbogen rechnet ik(). Übergänge laufen über weiche Nachführung, nie über feste Posen. */
const FS=1.2, V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), YUP=V(0,1,0);
const GRAD=(()=>{ const t=new THREE.DataTexture(new Uint8Array([120,120,120,255,190,190,190,255,255,255,255,255]),3,1,THREE.RGBAFormat); t.minFilter=t.magFilter=THREE.NearestFilter; t.needsUpdate=true; return t; })();
const toon=c=>new THREE.MeshToonMaterial({color:c,gradientMap:GRAD});
const OUTM=new THREE.MeshBasicMaterial({color:0x1a1530,side:THREE.BackSide});
/* Schein je nach Form: eine zweite, dickere Hülle hinter dem dunklen Umriss. Heiß glüht orange, kalt ist eisblau, neutral gibt es keine. Die Tiefe ist nach hinten versetzt, damit sie nur außen um die Figur zu sehen ist. */
const FORM_F=[0xff9a1f,0x8ad4ff];
function schein(){ const m=new THREE.MeshBasicMaterial({color:FORM_F[0],side:THREE.BackSide}),d=m.dick={value:0}; m.onBeforeCompile=s=>{ s.uniforms.dick=d; s.vertexShader='uniform float dick;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normal*dick;').replace('#include <project_vertex>','#include <project_vertex>\n vec4 hinten=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-.7,1.); gl_Position.z=hinten.z/hinten.w*gl_Position.w;'); }; return m; }
const scheinAn=(m,f,t)=>{ const s=Math.abs(f); m.color.setHex(FORM_F[f>0?0:1]); m.dick.value=Math.max(.001,s*.034+(s>1.5?.01*Math.sin(t*5):0)); return s>.08; };
const GEO={}, cap=(r,l)=>GEO['c'+r+'_'+l]??=new THREE.CapsuleGeometry(r,l,4,10), sph=r=>GEO['s'+r]??=new THREE.SphereGeometry(r,16,12);
const OUTLINES=[];
let SOCKE=null;
function part(geo,mat,out,parent,scale){ const m=new THREE.Mesh(geo,mat); m.castShadow=true; if(out){ const o=new THREE.Mesh(out,OUTM); m.add(o); OUTLINES.push(o); } parent.add(m); if(scale) m.scale.set(...scale); return m; }
const limb=(r,l,mat,p)=>part(cap(r,l),mat,cap(+(r+.024).toFixed(3),l),p), ball3=(r,mat,p,s)=>part(sph(r),mat,sph(+(r+.024).toFixed(3)),p,s);
function numTex(n,col){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); g.font='800 50px Kanit, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(n,32,36); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
/* Vorrat für kurzlebige Vektoren in Figur.update: spart tausende neue Objekte je Sekunde, deren Aufräumen kurz ruckeln kann */
const VP=[]; let vi=0; const tv=(x=0,y=0,z=0)=>(VP[vi++]??=V()).set(x,y,z);
const _a=V(),_b=V(),_c=V(),_d=V(),_m=new THREE.Matrix4();
function ik(a,t,l1,l2,pole,out){ // Gelenk zwischen a und t, t wird bei Bedarf herangezogen
 _a.subVectors(t,a); let d=_a.length(); const mx=(l1+l2)*.995; if(d>mx){ _a.multiplyScalar(mx/d); t.copy(a).add(_a); d=mx; } if(d<.05) d=.05; _a.divideScalar(d);
 const x=(l1*l1-l2*l2+d*d)/(2*d), h=Math.sqrt(Math.max(0,l1*l1-x*x)); _b.copy(pole).addScaledVector(_a,-pole.dot(_a)); if(_b.lengthSq()<1e-5)_b.set(0,0,1); _b.normalize(); return out.copy(a).addScaledVector(_a,x).addScaledVector(_b,h); }
function span(mesh,a,b){ mesh.position.addVectors(a,b).multiplyScalar(.5); _c.subVectors(b,a).normalize(); mesh.quaternion.setFromUnitVectors(YUP,_c); }

/* Vierbeiner: läuft von links nach rechts übers Bild. lauf(t) mit t von 0 bis 1 */
class Vierbeiner{
 constructor(scene,z){ const g=this.g=new THREE.Group(),f=toon(0xc98a4a),h=toon(0xfff1d6),d=toon(0x3a2418); this.z=z; scene.add(g); g.scale.setScalar(1.15); const setz=(m,x,y,z=0)=>{ m.position.set(x,y,z); return m; };
  setz(part(cap(.15,.34),f,cap(.174,.34),g),0,.42).rotation.z=Math.PI/2; const k=this.kopf=setz(new THREE.Group(),.36,.62); g.add(k); ball3(.15,f,k); setz(ball3(.08,h,k,[1.25,.8,.9]),.13,-.04); setz(part(sph(.034),d,null,k),.23,-.02); for(const s of[-1,1]){ setz(part(sph(.022),d,null,k),.1,.05,s*.08); setz(ball3(.06,d,k,[.7,1.5,.5]),-.03,.02,s*.14); }
  this.beine=[[-.22,-.09],[-.22,.09],[.2,-.09],[.2,.09]].map(([x,z])=>{ const b=setz(new THREE.Group(),x,.34,z); g.add(b); setz(limb(.045,.16,h,b),0,-.16); return b; }); this.schwanz=setz(new THREE.Group(),-.32,.52); g.add(this.schwanz); setz(limb(.035,.18,f,this.schwanz),-.07,.12).rotation.z=.5; }
 lauf(t){ const p=t*46; this.g.position.set(-8+16*t,Math.abs(Math.sin(p))*.12,this.z+Math.sin(t*7)*.5); this.g.rotation.z=Math.cos(p)*.09; this.beine.forEach((b,i)=>{ b.rotation.z=Math.sin(p+(i>1?1.9:0)+(i%2?.35:0))*.95; }); this.schwanz.rotation.x=Math.sin(t*90)*.7; this.kopf.rotation.y=Math.sin(t*5)*.7; }
 weg(){ this.g.removeFromParent(); }
}

class Figur{
 constructor(scene,o){
  this.o=o; const g=this.g=new THREE.Group(); scene.add(g); g.scale.setScalar(FS);
  const skin=toon(o.skin),jer=toon(o.jersey),sho=toon(o.shorts),shoe=toon(o.shoe),hair=toon(o.hairCol||0x241a1a),band=toon(o.band||0xffffff),white=new THREE.MeshBasicMaterial({color:0xffffff}),dark=new THREE.MeshBasicMaterial({color:0x1a1530});
  this.hips=part(cap(.165,.1),sho,cap(.19,.1),g,[1.12,1,.86]);
  this.torso=part(cap(.17,.3),jer,cap(.194,.3),g,[1.2,1,.8]);
  for(const s of[1,-1]){ const m=new THREE.Mesh(GEO.num??=new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:numTex(o.num,o.numCol),transparent:true,depthWrite:false})); m.position.set(0,.05,s*.183); if(s<0)m.rotation.y=Math.PI; this.torso.add(m); }
  this.neck=limb(.065,.06,skin,g);
  this.head=new THREE.Group(); g.add(this.head); ball3(.235,skin,this.head,[1,1.02,1]);
  this.ge={au:[],gl:[],br:[],w:[0,0,0,1,1],r0:o.team==='b'?-.35:-.12,ruhe:true,m:null}; for(const s of[-1,1]){ const e=new THREE.Mesh(sph(.036),dark); e.position.set(s*.085,.02,.215); e.scale.set(1,1.35,.5); this.head.add(e); const w=new THREE.Mesh(sph(.012),white); w.position.set(s*.085+.012,.04,.236); this.head.add(w); const br=new THREE.Mesh(GEO.br??=new THREE.BoxGeometry(.09,.02,.03),hair); br.position.set(s*.088,.092,.21); br.rotation.z=s*this.ge.r0; this.head.add(br); this.ge.au.push(e); this.ge.gl.push(w); this.ge.br.push(br); const er=ball3(.05,skin,this.head); er.position.set(s*.235,-.01,0); }
  this.hairs(o.hair,hair,band);
  if(o.brille){ const m=toon(0x1a1530); for(const s of[-1,1]){ const r=part(GEO.glas??=new THREE.TorusGeometry(.062,.014,6,18),m,null,this.head); r.position.set(s*.085,.02,.232); const b=part(GEO.bugel??=new THREE.BoxGeometry(.014,.024,.2),m,null,this.head); b.position.set(s*.2,.03,.13); b.rotation.y=s*.5; } const n=part(GEO.steg??=new THREE.BoxGeometry(.05,.016,.016),m,null,this.head); n.position.set(0,.03,.24); }
  if(o.bart){ const b=part(GEO.bart??=new THREE.SphereGeometry(.246,18,8,0,Math.PI,1.95,1.2),o.hair==='glatze'&&!o.hairCol?toon(0x241a1a):hair,null,this.head); b.position.set(0,.02,.004); }
  this.th=[0,1].map(()=>limb(.112,.24,sho,g)); this.sh=[0,1].map(()=>limb(.07,.3,skin,g)); this.so=[0,1].map(()=>limb(.078,.08,band,g));
  this.ft=[0,1].map(()=>part(GEO.ft??=new THREE.CapsuleGeometry(.082,.15,4,10).rotateX(Math.PI/2),shoe,GEO.fto??=new THREE.CapsuleGeometry(.106,.15,4,10).rotateX(Math.PI/2),g,[1,.8,1]));
  if(o.sohle!=null) for(const f of this.ft){ const m=new THREE.Mesh(GEO.sohle??=new THREE.CapsuleGeometry(.09,.17,4,10).rotateX(Math.PI/2),toon(o.sohle)); m.scale.set(1,.5,1); m.position.y=-.05; f.add(m); }
  this.ua=[0,1].map(i=>limb(.062,.2,o.sleeve&&i===0?toon(o.sleeve):skin,g)); this.fa=[0,1].map(i=>limb(.054,.2,o.sleeve&&i===0?toon(o.sleeve):skin,g)); this.ha=[0,1].map(()=>ball3(.078,skin,g));
  this.mat={jer,sho,band}; this.nums=this.torso.children.filter(m=>m.geometry===GEO.num);
  // Zustand
  this.ph=Math.random()*6; this.amp=0; this.lean=V(); this.pv={x:0,z:0}; this.crouch=0; this.fall=0; this.hand=[V(-.3,.8,.1),V(.3,.8,.1)]; this.db=0; this.side=1; this.hw=[V(),V()]; this.t=Math.random()*9; this.wide=0; this.sq=0; this.cheer=0; this.geste='arme'; this.gz=0; this.dreh=0; this.lu=null; this.luS=null; this.ldr=0; this.ko={k:0,r:0,f:0,h:0}; this.tau=0; this.mi=''; this.miT=0; this.nick=0;
  this.J={hip:V(),chest:V(),head:V(),k:V(),e:V(),f:V(),h:V(),s:V()}; this.ballP=V(); this.R=V();this.F=V();
 }
 /* Form 2 (heiß) bis -2 (kalt): Schein und Kopfhaltung. 0 = wie alle anderen */
 form(f){ if(!f&&!this.fm) return; if(!this.fm){ const m=this.fm=schein(),L=[]; this.g.traverse(q=>{ if(q.material===OUTM) L.push(q); }); this.fh=L.map(q=>{ const h=new THREE.Mesh(q.geometry,m); q.add(h); return h; }); this.fo=0; } this.fz=f; }
 muetze(an){ if(an&&!this.hut){ const H=this.hut=new THREE.Group(),rot=toon(0xd8263a),w=toon(0xffffff); part(new THREE.ConeGeometry(.22,.36,18),rot,null,H).position.y=.2; part(new THREE.TorusGeometry(.225,.055,8,22),w,null,H).rotation.x=Math.PI/2; part(sph(.075),w,null,H).position.y=.4; H.position.set(0,.15,-.03); H.rotation.x=-.2; if(this.o.hair==='afro'){ H.scale.setScalar(1.26); H.position.y=.21; } this.head.add(H); } if(this.hut) this.hut.visible=!!an; if(this.oben) for(const m of this.oben) m.visible=!an; }
 /* Trikotfarben wechseln (Gegnerteam) */
 trikot(jersey,shorts,numCol){ this.mat.jer.color.set(jersey); this.mat.sho.color.set(shorts); this.mat.band.color.set(shorts); for(const m of this.nums){ m.material.map.dispose(); m.material.map=numTex(this.o.num,numCol); } }
 hairs(k,hair,band){ const h=this.head,add=(geo,p,s,m=hair)=>{ const q=part(geo,m,null,h,s); q.position.set(...p); return q; };
  const dome=GEO.dome??=new THREE.SphereGeometry(.25,18,10,0,TAU,0,1.45);
  if(k==='glatze') return; 
  if(k==='afro'){ add(sph(.3),[0,.1,-.05],[1,.92,.95]); } else { const d=add(dome,[0,.015,-.02]); d.rotation.x=-.46; }
  if(k==='dutt') this.oben=[add(sph(.1),[0,.26,-.12])]; if(k==='iro') this.oben=[0,1,2,3,4].map(i=>add(sph(.075),[0,.25-Math.abs(i-1.6)*.035,.12-i*.09])); // oben: verschwindet unter der Mütze
  if(k==='band'||k==='afro'){ const b=add(GEO.hb??=new THREE.CylinderGeometry(.248,.248,.062,20,1,true),[0,.085,0],null,band); b.material=band.clone(); b.material.side=THREE.DoubleSide; }
  if(k==='zopf') for(let i=0;i<4;i++) add(sph(+(.07-i*.008).toFixed(3)),[0,.06-i*.1,-.27-i*.015]);
 }
 /* Gesicht k für d Sekunden (MIENE in luft.js) */
 miene(k,d=1.2){ this.mi=k; this.miT=d; }
 /* Neue Szene: kein Gefühl, keine Aktion von vorher */
 still(){ this.mi=''; this.miT=this.tau=this.dreh=this.ldr=this.nick=this.ko.k=0; this.lu=this.luS=this.nachher=null; LUFT.gesicht(this,'',1); }
 /* s: Zustand aus der Simulation */
 /* Schuh verloren: bleibt neben ihm liegen, bis der nächste Angriff beginnt */
 schuhAus(S,rx,rz){ if(this.los) return; const f=this.ft[1],l=Math.hypot(rx,rz)||1,o=f.clone(); o.position.copy(f.position).multiplyScalar(FS).add(this.g.position); o.position.x+=rx/l*.5; o.position.z+=rz/l*.5; o.position.y=.09; o.rotation.set(.1,this.ph*3,1.45); o.scale.multiplyScalar(FS); S.add(o); this.los={o,m:f.material}; f.material=SOCKE??=toon(0xffffff); f.scale.multiplyScalar(.82); }
 schuhAn(){ const q=this.los; if(!q) return; q.o.removeFromParent(); this.ft[1].material=q.m; this.ft[1].scale.divideScalar(.82); this.los=null; }
 update(dt,p,c){
  vi=0; if(this.nachher&&(this.nachher[0]-=dt)<=0){ this.geste=this.nachher[1]; this.cheer=1.1; this.gz=0; this.nachher=null; }
  const T=this.t+=dt, J=this.J, Z=this.cheer>0&&!p.shot&&!(p.y>.02)?GESTEN[this.geste]:null; this.gz=Z?this.gz+dt:0; // Z: Jubelgeste (jubel.js)
  { const zu=Z&&Z.blick?((.3*Math.sign(p.x||1)*-1-p.a+Math.PI*3)%TAU+TAU)%TAU-Math.PI:0; const s=p.shot; if(s!==this.luS||s&&this.lu&&this.lu.d!==(s.dunk||null)){ if(this.ldr){ this.dreh+=this.ldr; this.ldr=0; } this.luS=s; this.lu=s&&s.lay?LUFT.waehle(s,p,c.eng):null; } const lu=this.lu; if(lu){ lu.e=s.done?Math.min(1,Math.max(lu.e,.3)+dt*3.6):clamp(s.mp/s.pt,0,1); this.ldr=LUFT.dreh(lu); } // luft.js: Art des Dunks oder Korblegers
   this.dreh=zu+(((this.dreh-zu+Math.PI)%TAU+TAU)%TAU-Math.PI)*Math.exp(-dt*(this.tau>0?0:8)); if(Math.abs(this.dreh)<.002) this.dreh=0; }
  // Aktion (moves.js): dreh ganze Drehung, step Hüpfer nach hinten, euro Schritt zur einen, dann zur anderen Seite. mq 0..1, ein: 0 -> 1 -> 0
  const mv=p.mv, mq=mv?clamp(mv.t/mv.T,0,1):0, ein=mv?Math.sin(mq*Math.PI):0, step=mv&&mv.k==='step'?ein:0, seit=mv&&mv.k==='euro'?(mq<.42?-Math.sin(mq/.42*Math.PI):Math.sin((mq-.42)/.58*Math.PI))*-mv.s:0;
  const a=p.a+this.dreh+this.ldr+(mv&&mv.k==='dreh'?mq*mq*(3-2*mq)*TAU*mv.s:0), F=this.F.set(Math.sin(a),0,Math.cos(a)), R=this.R.set(-Math.cos(a),0,Math.sin(a)); // R: rechts der Figur
  const lu=this.lu, rx=lu?-(p.x*R.x+p.z*R.z)/FS:0, rz=lu?-(p.x*F.x+p.z*F.z)/FS:0; // Ring aus Sicht der Figur
  const ko=this.ko, kon=c.kon; { const z=kon?kon.k:0; ko.k+=(z-ko.k)*(1-Math.exp(-dt*(z>ko.k?26:7))); if(kon){ ko.r=kon.x*R.x+kon.z*R.z; ko.f=kon.x*F.x+kon.z*F.z; ko.h=kon.foul; } } const kk=ko.k>.02?ko.k:0; // Kontakt in der Luft
  const ta=this.tau>0&&!(p.y>.02)&&!p.sturz&&!(p.fall>0)?this.tau/LU.taumel:0; if(ta) this.tau-=dt; // nach einem Foul gelandet, noch unsicher
  const vf=(p.vx*F.x+p.vz*F.z)/FS, vr=(p.vx*R.x+p.vz*R.z)/FS, sp=hyp(vf,vr);
  const ax=clamp((p.vx-this.pv.x)/Math.max(dt,.004),-26,26),az=clamp((p.vz-this.pv.z)/Math.max(dt,.004),-26,26); this.pv.x=p.vx; this.pv.z=p.vz;
  const lk=1-Math.exp(-dt*9); this.lean.x+=((ax*R.x+az*R.z)*.011+vr*.022-this.lean.x)*lk; this.lean.z+=((ax*F.x+az*F.z)*.011+vf*.034-this.lean.z)*lk; this.lean.x=clamp(this.lean.x,-.34,.34); this.lean.z=clamp(this.lean.z,-.2,.4);
  const hal=p.hal||'', guard=c.guard&&hal!=='ball', air=p.y>.02, s=p.shot, m=c.mode; // hal: Haltung in den Szenen ohne Ball
  // Beine
  const amp=clamp(sp*.088,0,.42); this.amp+=(amp-this.amp)*(1-Math.exp(-dt*14)); if(sp>.15) this.ph+=dt*sp*Math.PI/(2*Math.max(.13,amp)); else { const e=Math.round(this.ph/Math.PI)*Math.PI; this.ph+=(e-this.ph)*(1-Math.exp(-dt*8)); }
  let cr=guard?.13:.03; if(m==='screen') cr=.1; if(m==='drib') cr=.09+(sp<1?.03:0); if(s&&!s.done&&!s.lay) cr=.03+.17*Math.sin(clamp(s.mp/.36,0,1)*Math.PI); if(p.land>0) cr=.24; if(m==='fake'||m==='reb') cr=.02; if(p.poke) cr=.2; if(hal==='eng') cr=.27; if(hal==='ball') cr=.01; if(hal==='sinkt'||hal==='taeuscht') cr=-.02; if(hal==='lauert') cr=.33; if(hal==='drueckt') cr=.17; if(hal==='zone'&&!s) cr=.19; if(mv) cr=mv.k==='step'?(mq>.62?.27:.03):.15; if(Z&&Z.tief) cr=Z.tief(this.gz); if(p.sitz) cr=.4; if(ta) cr=.1+.14*ta;
  this.crouch+=(cr-this.crouch)*(1-Math.exp(-dt*(s||p.land>0?22:12)));
  // Selbst ausgespielt (p.sturz): Beine verheddern sich, Arme rudern, dann rücklings auf den Boden, kurz sitzen bleiben, aufstehen
  const st=p.sturz, sq=st?st.t:9, wank=st?clamp(sq/STURZ.kippt,0,1):0, kipp=st?clamp((sq-STURZ.kippt)/(STURZ.boden-STURZ.kippt),0,1):0, hoch=st?clamp((sq-STURZ.auf)/(STURZ.ende-STURZ.auf),0,1):0, prall=st&&sq>STURZ.boden?Math.sin(clamp((sq-STURZ.boden)/.18,0,1)*Math.PI)*.09:0;
  const he=p.hecht, fallT=he?-clamp(he.t/.2,0,1)*clamp((he.ende-he.t)/.34,0,1):st?(kipp*kipp-prall-.22*clamp((sq-.66)/.2,0,1))*(1-hoch*hoch*(3-2*hoch)):p.fall>0?clamp((1.35-p.fall)/.32,0,1)*clamp(p.fall/.3,0,1):0; if(st) this.fall=fallT-.12*Math.sin(wank*Math.PI)*(1-kipp); else this.fall+=(fallT-this.fall)*(1-Math.exp(-dt*16));
  const rollT=st?st.s*(kipp?lerp(.42,.16,kipp)*(1-hoch):wank*.42+Math.sin(sq*34)*.1*(1-wank)):Z&&Z.neig?Z.neig(this.gz):seit*.3-ko.r*kk*(s?.34:.26)+ta*.2*Math.sin(T*15); this.roll=(this.roll||0)+(rollT-(this.roll||0))*(1-Math.exp(-dt*24)); const slip=p.stun>0&&p.fall<=0&&hal!=='haengt'?.22:0;
  const bob=Math.abs(Math.sin(this.ph))*Math.min(.05,sp*.012)+(sp<.3?Math.sin(T*2.6+p.seed)*.008:0)+(this.cheer>0&&!air&&!Z?Math.abs(Math.sin(T*9+p.seed))*.16:0); if(this.cheer>0) this.cheer-=dt;
  const up=p.y/FS+bob+step*.2, zehen=c.ft&&s?(s.done?1:clamp((s.mp-.4)/.4,0,1)):0; this.zeh=(this.zeh||0)+(zehen-(this.zeh||0))*(1-Math.exp(-dt*12)); const hipU=.8-this.crouch+up+this.zeh*.03; J.hip.set(-this.lean.x*.1,hipU,-this.lean.z*.12-(guard?.05:0));
  let bo=0; if(s&&s.dunk){ const e=clamp(s.mp/s.pt,0,1); bo=s.done?(s.hang<.1?-.24:lu&&lu.k==='ruecken'?-.1:.1):(lu?LUFT.BEUG[lu.k]:0)*Math.sin(clamp((e-.2)/.8,0,1)*Math.PI); } else if(lu&&!s.done) bo=lu.k==='ruecken'?-.1*lu.e:lu.k==='schutz'?.12:0; if(kk) bo-=ko.f*kk*(s?s.dunk?.1:.2:.24); if(hal==='haengt') bo=-.17; else if(hal==='eng') bo=.17; else if(hal==='sinkt') bo=-.17; else if(hal==='taeuscht') bo=-.18; else if(hal==='lauert') bo=.36; else if(step) bo=mq<.6?-.24:-.06; else if(Z&&Z.beug) bo=Z.beug; this.bow=(this.bow||0)+(bo-(this.bow||0))*(1-Math.exp(-dt*20));
  const bend=(p.sitz?p.beug:0)+(guard?.13:0)+(m==='drib'?.1:0)+(m==='screen'?-.02:0)+this.bow; if(this.fm){ this.fo+=(this.fz-this.fo)*(1-Math.exp(-dt*5)); const an=scheinAn(this.fm,this.fo,T); if(an!==this.fan){ this.fan=an; for(const h of this.fh) h.visible=an; } } const kopf=this.fo<0&&!s&&sp<2.5?this.fo*.035:0; J.chest.set(this.lean.x*.72+slip*.5,hipU+.43-this.fall*.05,this.lean.z*.6+bend); J.head.set(J.chest.x*1.25,J.chest.y+.36+kopf,J.chest.z*1.2+.03-kopf*1.6);
  this.wide+=(((hal==='eng'||hal==='zone'?.24:hal==='sinkt'||hal==='taeuscht'?.05:guard?.17:m==='screen'?.17:.08)+(sp>3?-.05:0))-this.wide)*(1-Math.exp(-dt*9));
  const dirf=sp>.05?vf/sp:1,dirr=sp>.05?vr/sp:0;
  // Kipp-Transformation beim Sturz, danach lokale -> Szene
 const fa=this.fall*1.36, cf=Math.cos(fa), sf=Math.sin(fa), w=(q,l)=>{ let u=l.y,f=l.z; let x=l.x; if(Math.abs(this.fall)>.01){ u=l.y*cf+l.z*sf+(sf>0?sf*.17:-sf*.13); f=l.z*cf-l.y*sf; } if(Math.abs(this.roll)>.01){ const c1=Math.cos(this.roll),s1=Math.sin(this.roll); x=l.x*c1+u*s1; u=Math.max(.05,u*c1-l.x*s1*.6); } return q.set(R.x*x+F.x*f,u,R.z*x+F.z*f); };
  this.g.position.set(p.x,0,p.z);
  const H=w(tv(),J.hip),C=w(tv(),J.chest),HD=w(tv(),J.head);
  const upv=tv().subVectors(C,H).normalize(), xax=tv().crossVectors(upv,F).normalize(), zax=tv().crossVectors(xax,upv);
  const tw=clamp((this.hand[1].z-this.hand[0].z)*.5,-.4,.4); // Schulterdrehung
  const x2=tv().copy(xax).multiplyScalar(Math.cos(tw)).addScaledVector(zax,Math.sin(tw)), z2=tv().crossVectors(x2,upv);
  _m.makeBasis(x2,upv,z2); this.torso.quaternion.setFromRotationMatrix(_m); this.torso.position.lerpVectors(H,C,.6); this.hips.quaternion.setFromRotationMatrix(_m.makeBasis(xax,upv,zax)); this.hips.position.copy(H).addScaledVector(upv,.04);
  this.head.position.copy(HD); this.head.quaternion.setFromRotationMatrix(_m.makeBasis(xax,upv,zax)); if(c.look){ const auf=Z&&Z.blick&&!c.flach, yaw=auf?0:clamp(((Math.atan2(c.look.x-p.x,c.look.z-p.z)-a+Math.PI*3)%TAU)-Math.PI,-1.1,1.1); this.yaw=(this.yaw||0)+(yaw-(this.yaw||0))*(1-Math.exp(-dt*8)); this.head.rotateY(this.yaw); if(c.look.y>2.3&&!this.mi) this.head.rotateX(-.3); }
  { /* Die Kamera im Spiel schaut von oben: Beim Jubeln und Ärgern hebt er das Gesicht zu ihr */ if(this.miT>0&&(this.miT-=dt)<=0) this.mi=''; const m=p.fall>0||st?'schmerz':he?'biss':this.mi||(kk>.35?'biss':s&&s.dunk?'biss':p.stun>0?'oh':''); LUFT.gesicht(this,m,dt); const nk=(MIENE[m]?MIENE[m].kopf:0)*(Z||p.sitz||m==='trau'?1:.35)+(Z?(Z.kopf||0)+(Z.blick&&c.look&&!c.flach?-.62:0):0); this.nick+=(nk-this.nick)*(1-Math.exp(-dt*10)); if(Math.abs(this.nick)>.01) this.head.rotateX(this.nick); if(Z&&Z.schuettel) this.head.rotateY(Z.schuettel(this.gz)); }
  span(this.neck,tv().copy(C).addScaledVector(upv,.1),HD);
  const kp=tv();
  for(let i=0;i<2;i++){ const sd=i?1:-1, ph=this.ph+(i?0:Math.PI), off=-Math.cos(ph)*this.amp, lift=Math.max(0,Math.sin(ph))*Math.min(.3,sp*.062);
   let fx=sd*(.09+this.wide)+dirr*off, fz=dirf*off-(guard?.02:0)+.0, fu=.07+lift+Math.max(0,up-bob)+(this.cheer>0?bob*.8:0);
   if(air){ const k=clamp(p.y/.3,0,1); fz=lerp(fz,-.14-(i?.05:0),k*.8); fu=lerp(fu,hipU-.68,k); const v=i===(c.side>0?0:1),b=lu?LUFT.bein(lu.k,!!s.dunk,i,v,s.done&&s.dunk?c.t-s.rel:null,lu.zwei&&s.hang>.1)||LUFT.bein(lu.k,false,i,v,null):s&&(s.lay||s.float)?v?[0,.3,.42]:[0,-.22,.74]:null; if(b){ fx+=sd*b[0]*k; fz=(b[1]+kk*.08)*k; fu=hipU-b[2]+kk*.07; } else if(kk){ fz-=.1*kk; fu+=.05*kk; } }
   if(ta){ fx+=sd*.07; fz+=(i?1:-1)*.12*Math.sin(T*13)*ta; }
   if(step){ const v=i===(c.side>0?0:1); fx=sd*lerp(.15,.25,mq); fz=lerp(fz,v?.4:.02,step); fu=.07+step*(v?.34:.17); } // Stepback: abstoßen, vorderes Bein schwingt mit, breit landen if(seit){ fx+=seit*.2; }
   if(p.sitz){ fx=sd*.15; fz=.4; fu=.07; } // auf der Bank (film.js)
   if(this.fall<-.2){ fx=sd*(.13+(i?.06:0)); fz=-.04-(i?.1:0); fu=.06+(i?.1:.02)+Math.max(0,up-bob); } // Hechten: Beine lang nach hinten
   else if(this.fall>.3){ fx=sd*.24; fz=.12; fu=hipU-.72+(i?.16:0); if(st){ const z=1-hoch; fx=sd*.2; fz=.12+(i?.34:.16)*z; fu=hipU-.72+(i?.3:.1)*z+(kipp<1?.25*Math.sin(kipp*Math.PI):0); } }
   else if(st&&sq<STURZ.boden){ const q=Math.sin(sq*26+(i?0:Math.PI)); fx=sd*.1-st.s*(i===(st.s>0?1:0)?.34:-.06)*wank; fz=q*.2; fu=.07+Math.max(0,q)*.17; }
   const sl=slip?Math.sin(T*22+i*2)*.12:0; const hipL=tv(J.hip.x+sd*.1,J.hip.y-.02,J.hip.z), foot=tv(fx+sl,fu,fz), knee=tv().copy(ik(hipL,foot,.38,.38,tv(sd*.28,0,1),J.k));
   const a1=w(tv(),hipL),k1=w(tv(),knee),f1=w(tv(),foot); span(this.th[i],a1,tv().copy(k1).lerp(a1,.1)); span(this.sh[i],k1,f1); const so=tv().copy(f1).lerp(k1,.32); span(this.so[i],so,f1);
   this.ft[i].position.copy(f1).addScaledVector(zax,.05).y-=.005; const tp=sp>.5&&!air?clamp(-Math.cos(ph)*.0+(Math.sin(ph)>0?.55*Math.cos(ph):0),-.6,.6)*dirf:air?.5:0; _m.makeBasis(xax,upv,zax); if(Math.abs(this.fall)<.1){ this.ft[i].quaternion.setFromAxisAngle(YUP,a); } else this.ft[i].quaternion.setFromRotationMatrix(_m); this.ft[i].rotateX(tp+this.zeh*.3); }
  // Hände: Ziele je Handlung (rechts, hoch, vor)
  const sw=Math.sin(this.ph+Math.PI/2)*clamp(sp/4,0,1), g=[tv(),tv()]; let k=[12,12]; const D=c.side>0?1:0,O=1-D; const by=up;
  for(let i=0;i<2;i++){ const sd=i?1:-1; g[i].set(sd*(.27+clamp(sp*.012,0,.05)),.84+Math.abs(sw)*.12+by-this.crouch*.5,.08+(i?1:-1)*sw*.34);
   if(guard) g[i].set(sd*(.5+Math.sin(T*4+i*2+p.seed)*.05),1.02+by+Math.sin(T*5.3+i)*.05,.3);
   if(guard&&c.near) g[i].set(sd*(i===(c.oside>0?0:1)?.42:.5),i===(c.oside>0?0:1)?.72+Math.sin(T*8)*.06:1.32,.46);
   if(p.stun>0&&p.fall<=0) g[i].set(sd*.62,1.2+Math.sin(T*18+i*3)*.16,.05);
   if(p.hands||(guard&&p.air)) { g[i].set(sd*(p.air?.13:.2),(p.air?1.92:1.78)+by-this.crouch*.4,.24); k[i]=20; } }
  if(hal==='eng'){ g[0].set(-.34,.9+by,.62); g[1].set(.34,1.08+by,.62); } // Hände am Mann
  if(hal==='ball'){ g[1].set(.16,1.3+by,.6); g[0].set(-.4,.92+by,-.06); } // zeigt auf den Ball
  if(!p.hands&&!p.poke){ if(hal==='sinkt'){ g[0].set(-.84,1.2+by,.06); g[1].set(.84,1.2+by,.06); } // steht aufrecht, Arme weit offen: lässt den Wurf zu
   if(hal==='taeuscht'){ g[1].set(.1,1.44+by,.78); g[0].set(-.26,.84+by,-.02); } // ein Arm vor, Oberkörper bleibt hinten
   if(hal==='lauert'){ const z=sp>1.5?Math.sin(this.ph)*.46:.42; g[0].set(-.36,.72+by,z); g[1].set(.36,.8+by,-z); k=[18,18]; } } // tief wie ein Sprinter
  if(hal==='zone'&&!p.hands&&!p.poke&&!air&&!(p.stun>0)) for(let i=0;i<2;i++){ const q=Math.sin(T*3.1+i*2.4+p.seed)*.04; g[i].set((i?1:-1)*(.86-Math.abs(q)*.4),1.24+q+by,.14); k[i]=14; } // bewacht seinen Raum: tief, Arme weit offen
  if(hal==='drueckt'&&!p.poke){ const r=p.dr>0?1:0; g[r].set(r?.5:-.5,1.22+by,.66); g[1-r].set(r?-.3:.3,.92+by,.34); k=[16,16]; } // drückt mit einem Arm auf seiner Seite
  if(hal==='ruft'){ g[1].set(.34+Math.sin(T*11)*.16,1.98+by,.12); k[1]=22; } // will den Ball, winkt mit hohem Arm
  if(hal==='haengt'){ const z=Math.sin(T*13)*.05; g[0].set(-.52,1.5+z+by,.3); g[1].set(.52,1.42-z+by,.34); } // Arme hoch, kommt am Block nicht vorbei
  if(p.poke){ const q=clamp(p.poke.t/.42,0,1.4),o=c.oside>0?0:1; g[o].set((o?1:-1)*(q<.75?.42:.12),q<.75?1.02:.72,q<.75?-.12:.74); k[o]=q<.75?16:34; }
  if(m==='screen'){ g[0].set(.05,.98,.25); g[1].set(-.05,1.02,.27); }
  if(p.sitz){ g[0].set(-.17,.56,.36+p.beug); g[1].set(.17,.56,.36+p.beug); if(p.tu==='gesicht'){ g[0].set(-.14,1.02-p.beug*.3,.36+p.beug); g[1].set(.14,1.02-p.beug*.3,.36+p.beug); } }
  if(Z){ Z.h(g,this.gz,by-this.crouch*.5); k=[17,17]; } else if(this.cheer>0){ g[0].set(-.3,1.8+by,.1); g[1].set(.3,1.85+by,.1); }
  if(this.zg>0){ this.zg-=dt; if(!Z&&!s&&!p.reb&&!p.poke&&m!=='drib'&&m!=='hold'&&this.zp){ const dx=this.zp.x-p.x,dz=this.zp.z-p.z,l=hyp(dx,dz)||1,r=(dx*R.x+dz*R.z)/l,f=(dx*F.x+dz*F.z)/l,i=r<0?0:1; g[i].set((i?.2:-.2)+r*.5,1.4+by,Math.max(-.2,f*.56)); k[i]=22; } } // zeigt auf jemanden (Zuruf)
  if(st){ if(sq<STURZ.boden){ for(let i=0;i<2;i++){ const q=sq*19+(i?Math.PI*.8:0); g[i].set((i?1:-1)*(.5+.1*Math.cos(q)),1.28+.36*Math.sin(q)+kipp*.15,.12+.34*Math.cos(q)); } k=[30,30]; } else if(hoch<.35){ g[0].set(-.5,.98,-.26); g[1].set(.5,1.02,-.24); k=[22,22]; } else { g[0].set(-.3,.82,.34); g[1].set(.26,.86,.36); k=[14,14]; } }
  else if(p.fall>0){ g[0].set(-.6,1.15,-.1); g[1].set(.6,1.1,-.12); }
  const bp=this.ballP; let has=0;
  if(m==='drib'){ has=1; this.side+=((c.side>0?1:-1)-this.side)*(1-Math.exp(-dt*(c.cross?17:12))); const cross=1-Math.abs(this.side), hz=c.cross?3.4:lerp(1.75,2.5,clamp(sp/4,0,1)), o=this.db; this.db=(this.db+dt*hz)%1; if((o<.5&&this.db>=.5)) c.onBounce&&c.onBounce(sp);
    const u=Math.abs(2*this.db-1),top=lerp(.86,.6,cross)-this.crouch*.4; const y=.12/FS+(top-.1)*(1-(1-u)*(1-u)); bp.set(this.side*.41,y,c.hinten?lerp(.27+sp*.028,-.3,cross):.27+sp*.028+cross*.12); const hy=Math.max(y+.1,top-.12); g[D].set(bp.x*.98,hy,bp.z-.03); k[D]=30; g[O].set((O?1:-1)*.36,1.02,.3-sw*.05); k[O]=14; }
  else if(m==='hold'||m==='fake'||m==='catch'){ has=1; const f=m==='fake'?Math.sin(clamp(1-p.fakeT/.3,0,1)*Math.PI):0; bp.set(.02,1.02+by+f*.62,.36-f*.08); if(hal==='holt') bp.set(.02,2.02+by,-.06); // holt mit beiden Händen über dem Kopf aus
   g[0].set(-.12,bp.y,bp.z-.02); g[1].set(.13,bp.y-.02,bp.z-.04); k=[26,26]; }
  if(m==='reb'){ const y=lerp(1.05,1.86,clamp(p.y/.42,0,1))+by; for(let i=0;i<2;i++){ g[i].set((i?1:-1)*(c.got?.11:.15),y,.24); k[i]=c.got?34:26; } if(c.got){ has=1; bp.set(0,y+.05,.28); } }
  if(s&&s.dunk){ const sd=D?1:-1; if(!s.done){ has=1; LUFT.ball(bp,lu.k,clamp(s.mp/s.pt,0,1),sd,rx,rz); bp.y+=by;
     if(lu.zwei){ g[0].set(-.12+bp.x,bp.y-.05,bp.z-.03); g[1].set(.12+bp.x,bp.y-.05,bp.z-.03); } else { const sy=1.28+by,l=Math.max(.1,hyp(bp.y-sy,bp.z)); g[D].set(bp.x,bp.y-(bp.y-sy)/l*.08,bp.z-bp.z/l*.08); g[O].set(-sd*.44,1.22+by,.16); } k=[38,38]; }
    else { const q=c.t-s.rel,an=q<(s.hang||0)+.03,ry=RIMY/FS+.03, hx=lu.k==='ruecken'?rx*.7:0,hz=lu.k==='ruecken'?rz*.74:.36; g[D].set(an?hx+sd*.09:sd*.3,an?ry:1.3+by,an?hz:.28); if(s.hang<.1&&q<.35){ g[D].set(sd*.42,1.75+by,-.16); g[O].set(-sd*.42,1.5+by,-.1); } else if(lu.zwei) g[O].set(an?hx-sd*.13:-sd*.3,an?ry:1.3+by,an?hz-.02:.28); else g[O].set(-sd*.46,1.25+by,.1); k=an?[44,44]:[12,12]; } }
  else if(s){ if(!s.done){ has=1; const q=s.mp; if(lu&&!s.euro) LUFT.lege(bp,g,lu.k,clamp(q/s.pt,0,1.1),D?1:-1,by,rx,rz); else if(s.lay||s.float){ const e=clamp(q/s.pt,0,1.1),r=clamp((q-.3)/.45,0,1); bp.set(lerp(.1,.2,r)*(D?1:-1),lerp(1.0,1.98,r*r*(3-2*r))+by,lerp(.34,.32,e)); if(s.float) bp.y+=.1*r; if(s.euro) bp.x+=seit*.34*(1-r*.6); g[D].set(bp.x,bp.y-.06,bp.z-.05); g[O].set((O?1:-1)*lerp(.12,.34,r),lerp(1.0,1.35,r)+by,.3); }
      else { const d1=clamp(q/.34,0,1),d2=clamp((q-.34)/.46,0,1),e=d2*d2*(3-2*d2); bp.set(.05,lerp(lerp(1.05,.86,Math.sin(d1*Math.PI)*.9),1.94,e)+by,lerp(.36,.2,e)); g[1].set(.09,bp.y-.07,bp.z-.07); g[0].set(-.09,bp.y-.01,bp.z-.01); } k=[34,34]; }
    else { const q=c.t-s.rel; if(s.lay||s.float){ if(lu&&lu.k==='ruecken') g[D].set(rx*.55,1.95+by,rz*.55); else g[D].set((D?1:-1)*.16,1.95+by,lu&&lu.k==='roller'?.52:.42); g[O].set((O?1:-1)*.34,1.2+by,.2); } else { g[1].set(.1,(q<.38?1.95:1.3)+by,.46); g[0].set(-.2,(q<.2?1.7:1.2)+by,.25); } k=[20,16]; } }
  if(kk&&s&&s.lay&&!lu.zwei&&!(s.dunk&&s.done)){ const w=Math.min(1,kk*1.3),q=g[O]; q.set(lerp(q.x,ko.r*.4-(D?1:-1)*.1,w),lerp(q.y,1.34+by,w),lerp(q.z,ko.f*.36+.1,w)); } // der freie Arm hält den Gegner weg
  if(kk&&!s&&!p.reb){ const w=ko.h?kk:0; for(let i=0;i<2;i++){ g[i].x+=(i?1:-1)*.12*w; g[i].z+=.12*w; } }
  if(ta){ for(let i=0;i<2;i++) g[i].set((i?1:-1)*(.52+.08*Math.sin(T*14+i*2)),1.08+.22*Math.sin(T*15+i*Math.PI),.12); k=[20,20]; }
  if(p.lobT&&!s){ const y=lerp(1.5,1.98,clamp(p.y/.35,0,1))+by; g[0].set(-.15,y,.22); g[1].set(.15,y,.22); k=[22,22]; } // Alley-oop: Arme hoch, der Ball kommt oben
  if(p.passT>0){ g[0].set(-.12,1.2,.62); g[1].set(.12,1.2,.62); k=[30,30]; }
  if(c.reach){ g[0].set(-.14,1.22,.5); g[1].set(.14,1.22,.5); k=[18,18]; }
  if(he){ const l=clamp(-this.fall,0,1),ab=he.ende-he.t<.42; for(let i=0;i<2;i++) g[i].set((i?1:-1)*(ab?.36:has?.12:.17),lerp(1.15,ab?1.2:1.88,l)+by,lerp(.4,ab?.36:.18,l)); k=[26,26]; if(has) bp.set(0,lerp(1.15,1.94,l)+by,lerp(.44,.24,l)); }
  for(let i=0;i<2;i++){ const sd=i?1:-1,h=this.hand[i]; h.lerp(g[i],1-Math.exp(-dt*k[i])); const shl=tv(J.chest.x+sd*.23,J.chest.y+.07,J.chest.z+(i?1:-1)*Math.sin(tw)*.12), t=tv().copy(h), el=tv().copy(ik(shl,t,.29,.29,tv(sd*.7,-.55,-.6),J.e)); const a1=w(tv(),shl),e1=w(tv(),el),h1=w(tv(),t); span(this.ua[i],a1,e1); span(this.fa[i],e1,h1); this.ha[i].position.copy(h1); }
  if(has){ const q=w(tv(),bp); this.bw=(this.bwv??=V()).set(p.x+q.x*FS,q.y*FS,p.z+q.z*FS); } else this.bw=null;
 }
}
