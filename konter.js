(S=>{
'use strict';
/* Zwei Szenen in der eigenen Defense, nur Halle. Erweitert Sim aus sim.js, läuft auch in Node. Wann sie kommen, entscheidet regie.js.
   Teil 1, Fastbreak gegen dich: new Sim({def:true,konter:{lage,raub,brems}}), Zustand sim.kon. Spiegelbild des eigenen Fastbreaks: gleiches Feld, gleiche Kamera, gleicher Korb.
     lage jagd (er hat Vorsprung, Lukas jagt ihn von hinten) oder zwei (Lukas allein gegen zwei). raub: Die Szene beginnt damit, dass einem Mitspieler der Ball geklaut wird. brems: Er darf kurz vor dem Korb abbremsen (2: er tut es).
   Teil 2, Helfen: new Sim({def:true,hilfe:{}}), Zustand sim.hf. Ein Mitspieler wird vor Lukas' Augen ausgespielt, Lukas steht auf der anderen Seite.
     art, was der Ballführer vorhat: stur (rennt weiter), pass (spielt zu Lukas' Mann, sobald Hilfe kommt), stopp (wirft aus der Halbdistanz).
   Teil 3, Offensivfoul: gilt in der Halle immer, aber nur gegen einen Ballführer, den ein anderer verteidigt.
   aus=1: ab da spielen alle weiter wie in einem normalen Angriff. */
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick}=S;
/* start: so weit weg vom Korb beginnt der Ballführer. pause: Zeit zum Erfassen, dann rennen alle. spaet: nach so vielen Sekunden ist es ein normaler Angriff, stopp: auch, wenn er so lange steht. uhr: so viel Shot Clock bleibt dann mindestens. rest: So weit hinter dem Ball laufen die übrigen, lauf: ihr Tempo
   jagd: Anteil der Lage, vorn: Vorsprung, seit: So weit läuft Lukas seitlich versetzt, tempo: Anteil von Lukas' Höchsttempo (schwach, stark), das zählt aber nur zur Hälfte mit seiner Athletik (Mitte: Wert, der sonst gilt), wurf: ab hier geht er hoch, legt: Ist Lukas so nah dran, legt er den Ball ab, sonst dunkt er
   brems: so oft bremst er ab (nur mit brems und wenn Lukas so nah dran ist), ab: so weit vor dem Korb, t Sekunden
   zwei: Platz von Lukas vor dem Korb, seit: Abstand der beiden von der Mitte, tempo (schwach, stark), pass: so oft spielt er ab, ab: so weit vor dem Korb holt er dazu aus
   block: Chance je Lage, wenn der Sprung stimmt [ganz nah, bis GEG.blockWeite], mal Defense-Wert. druck: so viel von der Bedrängung stört ihn im vollen Lauf. plus: Zuschlag auf seine Quote. pass: wie SP.risk in spannung.js, zu zweit geht es schneller. foul: Nur wer so nah in ihn hineinspringt, riskiert ein Foul */
const KO={start:[15,18],pause:.55,spaet:6.6,stopp:.8,uhr:9,rest:[3.6,7],lauf:5.1,
 jagd:.55,vorn:2,seit:.95,tempo:[.91,.94],mitte:.5,wurf:2.45,legt:2.1,brems:{p:.2,ab:[3.2,3.9],nah:2.4,t:.5},
 zwei:{weg:[4.6,5.4],seit:[2.1,2.9],tempo:[4.5,5.1],pass:.45,ab:[4.3,5.4]},druck:{jagd:.9,zwei:.4},block:{jagd:[.62,.5],zwei:[.26,.18]},foul:.6,pass:{holt:.28,flug:.38,griff:.58,koerper:.35},plus:{jagd:0,zwei:.18}};
/* Seit 1.3.0.1 in zwei Teilen, damit man es kommen sieht: Erst dribbelt der Ballführer oben vor seinem Verteidiger (vorlauf Sekunden, von bis), wie in jedem Angriff. Dann lässt er ihn aussteigen: Der Mitspieler fällt hin und ruft, der Ballführer zögert zoegert Sekunden und zieht erst danach los. Vom Sturz bis zum Wurf bleiben rund 2,6 s.
   pause wie oben. ball, mann: Plätze von Ballführer und Lukas' Mann [von, bis] seitlich und in die Tiefe. frueh: Steht Lukas schon vorher so lange in der Bahn, geht der Pass zu seinem Mann. art: Gewichte. tempo des Ballführers (schwach, stark), jagt: So viel schneller läuft der Mitspieler danach hinterher. spaet: Hilft Lukas nicht, kommt so oft ein anderer spät an den Ring, Tempo. druck, pass: wie bei KO. weicht: So oft läuft er um Lukas herum, wenn der zu
   weg: so nah an der Bahn zum Korb (breit) und am Ballführer (nah) gilt Lukas als Hilfe. passt: So schnell reagiert er darauf (schwach, stark). wirft: Bereich für den Wurf aus der Halbdistanz. foul: Lukas läuft noch, wenn sie zusammenstoßen. haelt: So lange aufgehalten, wirft er trotzdem */
const HI={pause:.6,vorlauf:[1.1,1.7],zoegert:.5,frueh:.6,ball:[[2.6,3.8],[8.7,9.2]],mann:[[5.4,6.1],[2.6,3.8]],art:[['stur',.45],['pass',.4],['stopp',.15]],tempo:[3.3,3.8],jagt:1.3,spaet:[.7,4.8],druck:.6,weicht:[.3,.5],pass:{holt:.55,flug:.68,griff:.9,koerper:.65},weg:{breit:1.15,nah:3.3},passt:[.16,.08],wirft:[2.9,4.6],foul:.2,haelt:.3};
/* Offensivfoul: still so lange stehen, tempo: so schnell darf er dabei höchstens rutschen, ring: nicht näher am Korb, nah: Zusammenstoß, wucht: so schnell läuft er in Lukas hinein, bahn und weit: ab wann sich der Ring unter Lukas füllt. meidet: So oft sieht ihn der Ballführer im normalen Angriff kommen und spielt ab oder wirft (schwach, stark) */
const OF={still:.25,tempo:.45,ring:1.25,nah:.95,wucht:1.3,bahn:.8,weit:4.6,meidet:[.45,.75]};
const lose=L=>{ let r=Math.random(); for(const [a,g] of L) if((r-=g)<0) return a; return L[0][0]; }, L2=(p,l)=>lerp(p[0],p[1],l);

Object.assign(Sim.prototype,{ KO, HI,
 /* Lukas bekommt p als Mann, dessen bisheriger Verteidiger übernimmt den anderen */
 deckt(p){ const h=this.hero,o=this.D.find(d=>d.man===p); if(o&&o!==h){ o.man=h.man; h.man=p; } },
 /* Weiter wie im normalen Angriff */
 szDefAus(z){ z.aus=1; this.nah=0; const b=this.ball,p=b.holder; if(p&&this.O.includes(p)&&p!==this.H&&p.i!==2) this.neuerH(p); if(this.H===p&&!p.shot) this.leadCatch(); for(const q of this.O){ q.act='spot'; q.actT=0; if(q!==this.H) q.spot=this.platz(q); } for(const q of this.all) if(!this.rz) q.hal=''; },
 /* Lukas springt gleich hoch: Verteidiger, die in der Nähe sind, stören jeden Wurf */
 stoert(){ const W=this.O.find(p=>p.shot&&!p.shot.done&&!p.shot.fk); for(const d of this.D){ d.hands=0; if(W&&d!==this.hero&&!d.air&&d.stun<=0&&d.land<=0&&dist(d,W)<1.75){ d.hands=1; if(W.shot.mp>.3) this.jump(d,3); } } },
 geht(p,x,z,v,dt,acc=18){ this.steer(p,x,z,v,acc,dt); const s=hyp(p.vx,p.vz),b=this.ball; this.turn(p,s>1.3?Math.atan2(p.vx,p.vz):Math.atan2(b.x-p.x,b.z-p.z),dt,11); },

 /* ---------- Teil 1: Fastbreak gegen dich ---------- */
 konReset(){
  const k=this.kon,h=this.hero,s=Math.random()<.5?1:-1,setz=(p,x,z)=>{ p.x=clamp(x,-6.6,6.6); p.z=z; p.a=Math.PI; p.vx=p.vz=0; p.spot=[p.x,6.4]; };
  this.rk=null; this.sz=null; if(this.H.i===2) this.H=this.O[1]; const H=this.H,q=this.O.find(p=>p!==H&&p.i!==2); this.deckt(H); k.lage=k.lage||(Math.random()<KO.jagd?'jagd':'zwei');
  const z0=rand(...KO.start); Object.assign(k,{t:0,s,aus:0,halt:0,h:H.i,q:q.i,br:0,gepasst:0,gebremst:0,dir:0}); this.wait=KO.pause; this.clock=14; this.catchT=.3;
  if(k.lage==='jagd'){ setz(H,s*rand(.3,3.4),z0); k.v=L2(KO.tempo,this.lvOf(H))*1.05*(4.35+1.5*lerp(KO.mitte,this.st.speed,.5)); const a=-Math.sign(H.x)||1; setz(h,H.x+a*KO.seit,z0+Math.sqrt(KO.vorn**2-KO.seit**2)); k.brems=k.brems===2||k.brems&&Math.random()<KO.brems.p?rand(...KO.brems.ab):0; setz(q,-s*rand(3,5),z0+rand(2.6,4)); }
  else { const Z=KO.zwei; setz(H,s*rand(...Z.seit),z0-2); setz(q,-s*rand(...Z.seit),z0-2-rand(-.4,.8)); setz(h,H.x*.35,rand(...Z.weg)); h.a=0; k.v=L2(Z.tempo,this.lvOf(H)); k.pass=Math.random()<Z.pass?rand(...Z.ab):0; k.brems=0; }
  let i=0; for(const p of this.O) if(p!==H&&p!==q) setz(p,(i++%2?-1:1)*rand(2,5),H.z+rand(...KO.rest)); for(const d of this.D) if(d!==h) setz(d,d.man.x*.8+rand(-.6,.6),(d.man===q&&k.lage==='zwei'?H.z+2:H.z)+rand(...KO.rest)-.4);
  const b=this.ball; b.holder=H; if(k.raub){ const m=this.D.filter(d=>d!==h).sort((a,c)=>dist(a,H)-dist(c,H))[0]; setz(m,H.x+s*.15,H.z+.95); m.a=Math.PI; k.opfer=m.i; b.st='held'; b.holder=m; H.a=0; } b.x=b.holder.x; b.z=b.holder.z; },
 /* Vor dem Losrennen: Der Ball wird geklaut, dann drehen sich alle zum Korb */
 konIdle(dt){ const k=this.kon,b=this.ball,H=this.O[k.h]; if(k.opfer!=null&&this.t>KO.pause*.45){ const m=this.D[k.opfer]; k.opfer=null; m.stun=.9; b.holder=H; b.st='drib'; H.poke=null; this.emit('raub',{p:H,m}); } else if(k.opfer!=null&&!H.poke) H.poke={t:.2,hit:1};
  if(H.poke&&k.opfer!=null) H.poke.t+=dt; for(const p of this.all) this.turn(p,p===this.hero&&k.lage==='zwei'?Math.atan2(b.x-p.x,b.z-p.z):k.opfer!=null&&p===H?Math.atan2(b.x-p.x,b.z-p.z):Math.atan2(-p.x*.3,-p.z),dt,14); },
 konStep(dt){
  const k=this.kon,b=this.ball,h=this.hero,H=this.O[k.h],Q=this.O[k.q]; k.t+=dt; H.poke=null;
  if(this.over||b.st==='loose'||(k.halt>KO.stopp||k.t>KO.spaet)&&!this.rz&&b.st!=='shot'&&b.st!=='pass'&&!this.O.some(p=>p.shot)){ this.clock=Math.max(this.clock,KO.uhr); this.szDefAus(k); this.lead(dt); this.mates(dt); this.defense(dt); return; }
  const X=b.st==='pass'?b.to:b.holder;
  for(const p of this.O){ if(p.shot){ this.mateShot(p,dt); continue; } if(b.st==='pass'&&b.to===p){ this.steer(p,b.p1.x,b.p1.z,5.2,22,dt,7); this.turn(p,Math.atan2(-p.x,-p.z),dt,12); continue; }
   if(p===b.holder){ this.konBall(p,dt); continue; } const rd=rimD(p);
   if(p===Q&&k.lage==='zwei'){ const vor=clamp(1+(p.z-(H.z-.5))*.25,.6,1.12); this.geht(p,p.z>5?p.x:-k.s*1.5,Math.max(1.3,p.z-3),k.v*vor,dt); continue; } // läuft auf gleicher Höhe mit
   if(b.st==='shot'){ this.geht(p,clamp(p.x*.4,-1.6,1.6),1.6,3.6,dt,12); continue; } const w=this.C.spots[2+p.i%4]; this.geht(p,p.z>10?p.x:w[0],p.z>10?p.z-3:w[1],KO.lauf*.9,dt,14); }
  /* Die anderen laufen zurück. Die zwei nächsten helfen am Ring, die übrigen nehmen ihren Mann auf */
  const rx=X?rimD(X)||1:1,nah=X?this.D.filter(d=>d!==h).sort((a,c)=>dist(a,X)-dist(c,X)).slice(0,2):[]; for(const d of this.D){ if(d===h) continue; if(d.stun>0){ this.steer(d,d.x,d.z,1,8,dt); continue; } const u=clamp(rx-1,.6,2.4),unten=d.z<3.4; if(d.z<6&&!nah.includes(d)){ const m=d.man,r=rimD(m)||1; this.geht(d,m.x*(1-1.6/r),Math.max(1,m.z*(1-1.6/r)),KO.lauf*.8,dt,14); continue; } this.geht(d,unten&&X?X.x/rx*u:clamp(d.man.x*.5,-4,4),unten&&X?X.z/rx*u:Math.min(d.z-2,Math.max(1.5,d.man.z-1)),KO.lauf*(.85+.15*this.mlvl),dt,14); } this.stoert(); },
 /* So weit steht Lukas neben der Linie von p zu w */
 bahnFrei(p,w){ const h=this.hero,dx=w.x-p.x,dz=w.z-p.z,l=hyp(dx,dz)||1,u=clamp(((h.x-p.x)*dx+(h.z-p.z)*dz)/(l*l),0,1); return hyp(p.x+dx*u-h.x,p.z+dz*u-h.z); },
 /* Der Mann mit dem Ball */
 konBall(p,dt){
  const k=this.kon,h=this.hero,rd=rimD(p)||1,g=dist(p,h),Q=this.O[p.i===k.h?k.q:k.h]; let v=k.v,tx=p.x*(rd>6?.75:.2),tz=rd>6?p.z-3:.5;
  if(k.gepasst){ if(rd<2.6||g>3&&rd<2.8){ this.konWurf(p); return; } this.geht(p,p.x*.2,.6,k.v*1.05,dt,24); return; }
  if(k.lage==='jagd'){
   if(k.brems&&!k.gebremst&&rd<k.brems&&g<KO.brems.nah){ k.gebremst=1; k.br=KO.brems.t; p.fakeT=KO.brems.t*.8; this.emit('oppFake'); }
   if(k.br>0){ k.br-=dt; const f=Math.exp(-dt*11); p.vx*=f; p.vz*=f; this.turn(p,Math.atan2(-p.x,-p.z),dt,12); if(k.br<=0&&rd<2.9) this.konWurf(p); return; } }
  else {
   if(k.pass&&rd<k.pass&&rd>2&&!this.rz){ const u=dist(p,Q); if(u>2&&u<8&&(this.bahnFrei(p,Q)>.75||g<2)){ k.pass=0; k.gepasst=1; this.holtAus(p,Q); this.deckt(Q); return; } }
   /* Steht Lukas im Weg, geht er außen vorbei */
   const vorn=rimD(h)<rd-.2&&g<2.6; if(vorn){ const off=((h.x-p.x)*-p.z+(h.z-p.z)*p.x)/rd; if(!k.dir||g>2) k.dir=Math.abs(off)<.12?k.dir||k.s:off>0?1:-1; const e=clamp((2.6-g)/1.2,0,1)*(rd>2.6?1.5:.6); tx=p.x*.2+p.z/rd*e*k.dir; tz=Math.max(.5,p.z-1.6); } if(k.t<.5||g>2.2||rd<(k.best??99)-.25){ k.best=rd; k.halt=0; } else k.halt+=dt; }
  if(rd<KO.wurf){ this.konWurf(p); return; } this.steer(p,tx,tz,v,20,dt); this.turn(p,Math.atan2(p.vx,p.vz),dt,13); },
 /* Ist Lukas nah dran, legt er den Ball ab, sonst dunkt er: So sieht man, dass sich das Rennen lohnt */
 konWurf(p){ const h=this.hero,nah=dist(p,h)<KO.legt; this.wurf(p); const s=p.shot,d=rimD(p)||1; if(!s.lay) return; const r=nah?.72:.55; if(!nah&&!s.dunk) s.T+=.06; s.dunk=nah?undefined:pick(['eins','tomahawk']); s.euro=0; p.mv=null; s.sx+=p.vx/20; s.sz+=p.vz/20; s.tx=p.x/d*r; s.tz=Math.max(.12,p.z/d)*r; },
 /* Blockchance von Lukas gegen m, g Meter entfernt, d: Er steht vor ihm. null = es gelten die normalen Regeln */
 konBlock(g){ return this.kon&&!this.kon.aus?KO.block[this.kon.lage][g<1.05?0:1]:null; },
 /* Von hinten geblockt: Der Ball klatscht ans Brett */
 konBrett(p){ const b=this.ball,T=.2,x=clamp(p.x*.4,-.55,.55); b.brett=1; b.vx=(x-b.x)/T; b.vz=(-.24-b.z)/T; b.vy=(3.35-b.y)/T+4.9*T; this.land={x:x*1.4,z:2.1}; },

 /* ---------- Teil 2: Helfen ---------- */
 hfReset(){
  const z=this.hf,h=this.hero,s=Math.random()<.5?1:-1,setz=(p,x,q)=>{ p.x=x; p.z=q; p.spot=[x,q]; p.vx=p.vz=0; }; this.rk=null; this.sz=null; if(this.H.i===2) this.H=this.O[0];
  /* Der Star darf Lukas' Mann bleiben, dann geht ein anderer zum Korb */
  const M=h.man.i===2?this.O[1]:h.man,H=this.H!==M?this.H:this.O.find(p=>p!==M&&p.i!==2); this.H=H; this.deckt(M); const D0=this.D.find(d=>d.man===H),R=this.O.filter(p=>p!==H&&p!==M&&p.i!==2);
  Object.assign(z,{t:0,los:rand(...HI.vorlauf),weg:0,frueh:0,s,aus:0,h:H.i,m:M.i,d:D0.i,art:z.art||lose(HI.art),hilf:0,geholfen:0,reakt:0,halt:0,stoss:0,um:Math.random()<L2(HI.weicht,this.lvOf(H))?1:0,x:R[0]&&Math.random()<HI.spaet[0]?this.D.indexOf(this.D.find(d=>d.man===R[0])):-1,v:L2(HI.tempo,this.lvOf(H))}); this.wait=HI.pause; this.clock=11; this.catchT=.3;
  setz(H,s*rand(...HI.ball[0]),rand(...HI.ball[1])); setz(M,-s*rand(...HI.mann[0]),rand(...HI.mann[1])); setz(this.O[2],-s*rand(.8,1.6),rand(7.3,7.9)); setz(R[0],s*6.95,.6); if(R[1]) setz(R[1],-s*rand(4.6,5.2),rand(6.4,6.9));
  for(const d of this.D){ const m=d.man,k=d===h?.55:.8; d.x=m.x*k+(d===h?s*.6:0); d.z=m.z*k+.25; d.vx=d.vz=0; } D0.x=H.x*.86; D0.z=H.z*.86; for(const p of this.O) p.a=Math.atan2(H.x-p.x,H.z-p.z); H.a=Math.PI; for(const d of this.D) d.a=Math.atan2(H.x-d.x,H.z-d.z);
  const b=this.ball; b.holder=H; b.st='drib'; b.x=H.x; b.z=H.z; },
 /* Steht oder läuft Lukas in der Bahn des Ballführers p zum Korb? */
 imLauf(p,breit,nah){ const h=this.hero,rd=rimD(p)||1,g=dist(p,h); if(g>nah||rimD(h)>rd-.2) return false; const u=((h.x-p.x)*-p.x+(h.z-p.z)*-p.z)/(rd*rd); return u>0&&Math.abs((h.x-p.x)*-p.z+(h.z-p.z)*p.x)/rd<breit; },
 /* Der Ballführer dribbelt vor seinem Verteidiger, dann lässt er ihn aussteigen (weg=1) und zögert kurz. Hilft Lukas schon vorher, spielt er zu dessen Mann */
 hfVor(H,M,D0,dt){ const z=this.hf,s=z.s,w=Math.sin(z.t*4.2); if(this.ball.holder!==H||this.rz) return; H.poke=null;
  if(z.t<z.los){ this.geht(H,H.spot[0]+w*.45,H.spot[1],2.2,dt,12); this.turn(H,Math.atan2(-H.x,-H.z),dt,14); if(this.imLauf(H,HI.weg.breit,9)) z.frueh+=dt; if(z.frueh>HI.frueh){ z.weg=1; z.gab=1; z.geholfen=1; this.holtAus(H,M); } return; }
  z.weg=1; z.los=z.t+HI.zoegert; this.side*=-1; this.cutT=0; D0.stun=1.25; D0.fall=1.1; D0.vx=s*1.6; D0.vz=0; this.emit('oppCross',{res:'ankle',d:D0}); if(this.ruf) this.ruf.ab=.01; },
 hfStep(dt){
  const z=this.hf,b=this.ball,h=this.hero,H=this.O[z.h],M=this.O[z.m],D0=this.D[z.d]; z.t+=dt; const weiter=()=>{ this.szDefAus(z); this.lead(dt); this.mates(dt); this.defense(dt); };
  if(this.over||b.st==='loose'||b.st==='shot'||b.holder===M){ weiter(); return; }
  const rd=rimD(H)||1,im=b.holder===H&&this.imLauf(H,HI.weg.breit,HI.weg.nah); if(im){ z.hilf+=dt; z.geholfen=1; } else z.hilf=Math.max(0,z.hilf-dt); if(!z.weg) this.hfVor(H,M,D0,dt);
  for(const p of this.O){ if(p===H) continue; if(b.st==='pass'&&b.to===p){ this.steer(p,b.p1.x,b.p1.z,4.6,22,dt,7); this.turn(p,Math.atan2(b.x-p.x,b.z-p.z),dt,12); continue; } this.geht(p,p.spot[0]+Math.sin(this.t*1.1+p.seed)*.3,p.spot[1]+Math.cos(this.t*.9+p.seed)*.25,2.4,dt,10); }
  if(H.shot) this.mateShot(H,dt);
  else if(b.holder===H&&!this.rz&&z.weg&&z.t>z.los){ const sp=hyp(H.vx,H.vz),g=dist(H,h);
   if(im&&z.hilf>L2(HI.passt,this.lvOf(H))){ if(z.art==='pass'&&rd>1.9&&!z.gab){ z.gab=1; this.holtAus(H,M); } else if(z.art==='stopp'&&rd>HI.wirft[0]&&rd<HI.wirft[1]){ this.wurf(H); z.art='stur'; } }
   if(!this.rz&&!H.shot){ z.halt=sp<1.3&&g<1.3&&z.t>.4?z.halt+dt:0; if(rd<KO.wurf||z.halt>HI.haelt&&rd<5){ this.wurf(H); } else { let tx=H.x*.25,tz=.6; if(z.um&&im&&this.steh>.12&&g>1.1){ if(z.um===1){ const off=(h.x-H.x)*-H.z+(h.z-H.z)*H.x; z.um=off>0?2:3; } z.bogen=.45; } if((z.bogen=(z.bogen||0)-dt)>0){ const q=z.um===2?1:-1; tx=H.x+(-H.x/rd+H.z/rd*q*.95)*2; tz=H.z+(-H.z/rd-H.x/rd*q*.95)*2; } this.steer(H,tx,tz,z.v,17,dt); this.turn(H,Math.atan2(H.vx,H.vz),dt,13); } } }
  for(const d of this.D){ if(d===h) continue; const m=d.man; if(d===D0){ if(d.stun<=0) this.geht(d,H.x*.86,H.z*.86,z.weg?z.v*HI.jagt:3.4,dt,24); else this.steer(d,d.x,d.z,1,8,dt); continue; } if(this.D[z.x]===d&&!z.geholfen&&z.weg&&z.t>z.los+.5){ this.geht(d,H.x/rd*1.1,Math.max(.6,H.z/rd*1.1),HI.spaet[1],dt); continue; } const r=rimD(m)||1; this.steer(d,m.x*(1-1.7/r)+(b.x-m.x)*.06,m.z*(1-1.7/r)+(b.z-m.z)*.06,3.6,12,dt); this.turn(d,Math.atan2(b.x-d.x,b.z-d.z),dt,9); } this.stoert(); },

 /* ---------- Teil 3: Offensivfoul ---------- */
 /* Vor jedem Zusammenstoß gerechnet. sim.steh: So lange steht Lukas schon still in der Bahn, voll nach OF.still (stehK 0..1 für den Ring) */
 stehStep(dt){
  const h=this.hero,p=this.ball.holder,z=this.hf&&!this.hf.aus?this.hf:null; if(this.over||this.phase!=='live'||!p||p===h.man||!this.O.includes(p)||h.air||h.stun>0||h.fall>0||h.land>0||h.poke||rimD(h)<OF.ring||this.kon&&!this.kon.aus){ this.steh=0; return; }
  const zu=-(p.x*p.vx+p.z*p.vz)/(rimD(p)||1),weg=this.imLauf(p,OF.bahn,OF.weit)&&(zu>1.5||!!z||this.steh>0), still=hyp(h.vx,h.vz)<OF.tempo; const alt=this.steh; this.steh=weg&&still?alt+dt:0;
  const g=dist(p,h)||1,s=p.shot; if(g>OF.nah||s&&(!s.lay||s.done||p.y>.4)||rimD(h)>rimD(p)) return; const w=(p.vx*(h.x-p.x)+p.vz*(h.z-p.z))/g; if(w<OF.wucht) return;
  if(alt>=OF.still){ const l=hyp(p.vx,p.vz)||1; h.stun=h.fall=S.STURZ.ende; h.sturz={t:0,s:p.vx>0?1:-1}; h.vx=p.vx/l*2; h.vz=p.vz/l*2; p.shot=null; p.vx*=.2; p.vz*=.2; this.emit('charge',{by:h,p}); this.end('charge',{by:h}); return; }
  if(z&&!z.stoss){ z.stoss=1; if(Math.random()<HI.foul){ if(s) this.shootFoul(h,false,p); else { this.emit('foul',{art:'reach',by:h,stell:1}); this.end('foul',{art:'reach',by:h,ft:0,an:this.O.indexOf(p)}); } } } },
 /* Normaler Angriff: Der Ballführer sieht Lukas im Weg stehen. true = er hat abgespielt oder geworfen */
 meidet(){ const a=this.ai,H=this.H; if(a.mei||this.steh<.08||dist(H,this.hero)>3) return false; a.mei=1; if(Math.random()>L2(OF.meidet,this.lvOf(H))) return false; const m=this.freier(.45); if(m){ this.abspiel(m); return true; } if(rimD(H)<this.C.r3&&rimD(H)>2.6){ this.wurf(H); return true; } return false; }
});
/* Getter überstehen Object.assign nicht. szDef: Läuft gerade eine der beiden Szenen? Dann bewegt sie alle außer Lukas. tauschZu: Solange tauschen die Mitspieler nicht mit, auch wenn Lukas einem anderen nahe kommt. stehK: wie voll der Ring ist */
Object.defineProperties(Sim.prototype,Object.getOwnPropertyDescriptors({ get szDef(){ return this.kon&&!this.kon.aus?this.kon:this.hf&&!this.hf.aus?this.hf:null; }, get tauschZu(){ return !!this.szDef||!!this.hf&&!!this.ball.holder&&!!this.ball.holder.shot; }, get stehK(){ return clamp(this.steh/OF.still,0,1); } }));
if(typeof module!=='undefined') module.exports={KO,HI,OF}; else window.KONTER={KO,HI,OF};
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp,pick,STURZ});
