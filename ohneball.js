'use strict';
/* Szenen ohne Ball (new Sim({ohne:{art,blind}}), nur Halle). Erweitert Sim aus sim.js.
   Ein Mitspieler (ob.m) führt den Ball, Lukas läuft sich frei und fordert ihn. Was sein Verteidiger falsch macht, sieht man nur an dessen Haltung (d.hal):
   'ball' schaut zum Ball (in seinem Rücken schneiden), 'eng' klebt an ihm (eng um den Block zum Korb), 'haengt' hängt am Block (rauslaufen, fangen, werfen), '' passt auf (dann bleibt das Eins gegen Eins).
   Sobald Lukas den Ball hat (ob.aus), läuft alles wie sonst. */
(function(S){
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick}=S;
/* Stellwerte. Paare: [Gegner schwach, Gegner stark] */
const OB={
 spaet:3.6, muss:4.5, ein:[2.5,3.3],                 // ab spaet kommt der Ball auch ohne Ruf, sobald die Passbahn frei ist, spätestens bei muss
 allein:[1.6,2.6], zug:.65,           // übersehen: dann spielt das Team ohne ihn, so oft mit einem Spielzug (zuege.js)
 auftakt:.45,                         // so oft kommt der Ball erst mit einem Pass zum Ballführer
 ruf:.7, denk:.1,                     // so lange gilt ein Ruf, so lange braucht der Ballführer
 nei:{'':.5,eng:.28,ball:.22}, neiFluegel:{'':.4,eng:.26,ball:.34}, // so oft verteidigt er wie; ohne Block in der Nähe schaut er öfter weg
 blick:[1.3,2.3], blickP:.55, schaut:[.9,1.5], // wer aufpasst, sieht nach dieser Zeit manchmal kurz zum Ball, und so lange
 merkt:[.4,.26], sprint:1.22, hilfe:[.4,.6], lauf:[.24,.1],         // so lange braucht er, bis er einen Schnitt in seinem Rücken bemerkt; Tempo; Chance auf Hilfe unter dem Korb; so spät läuft er zum Fänger
 haengt:[1.1,.65], haengtP:[.72,.45], rub:1.55, // Dauer und Chance am Block, je enger man vorbeiläuft (rub = weiteste Entfernung), desto eher
 nah:.78, normal:1.15, weit:1.7, gier:.55 // Abstände: klebt, passt auf, lässt am Ende den Pass zu; ab dieser Deckung springt er in den Pass
};
/* Aufstellungen für die rechte Seite (links gespiegelt): ich, Block (Center), wache = sein Verteidiger, haft = wie sehr der Block hält (sonst 1), Ballführer, die beiden anderen */
const SZ={
 raus:{ich:[3.2,.7],wache:[1.7,4.6],block:[4,2.9],ball:[.2,8.5],rest:[[-5.4,4.4],[-6.6,.8]]},      // von unten am Block vorbei nach außen
 linie:{ich:[-3.9,.8],wache:[2.7,3.4],block:[2.5,1.5],ball:[1.3,8.4],rest:[[-4.6,5.6],[-6.6,1.6]]}, // an der Grundlinie entlang auf die andere Seite
 oben:{haft:.62,ich:[4.9,3.3],wache:[-.6,3.1],block:[2.5,5],ball:[-3.1,7.7],rest:[[-6.2,3.4],[-5.6,.7]]},  // vom Flügel über den Block zur Mitte
 einwurf:{ich:[-1.1,1.7],wache:[1.1,1.5],block:[1.5,4.3],ball:[7.35,5.3],rest:[[-5.4,4.4],[-6.6,.8]]}, // Einwurf an der Seitenlinie, nur mit new Sim({ein})
 lob:{haft:1.2,ich:[5.5,4.5],wache:[-.8,3.7],block:[3.5,3.5],ball:[-3.2,7.5],rest:[[-6.95,.7],[1.6,8.3]]}, // ballferne Seite, der Center steht seinem Verteidiger im Rücken: der Alley-oop, nur über die Regie
 fluegel:{ich:[4.6,4.9],wache:[-1.6,1.4],block:[-2.9,1.5],ball:[-.3,8.4],rest:[[-5.4,4.6],[-6.9,1]]} // allein auf dem Flügel
};
const los=(p,q)=>{ p.x=q[0]; p.z=q[1]; }, wahl=(W,k)=>{ let r=Math.random()*Object.values(W).reduce((a,b)=>a+b,0); for(const n in W) if((r-=W[n])<0) return n; return k; };

Object.assign(Sim.prototype,{
 obReset(){
  const o=this.obOpt,art=SZ[o.art]?o.art:pick(Object.keys(SZ).filter(k=>k!=='einwurf'&&k!=='lob')),z=SZ[art],s=o.seite||(Math.random()<.5?1:-1),q=a=>[a[0]*s+rand(-.2,.2),a[1]+rand(-.15,.15)],O=this.O,m=O[o.wer||1],R=[1,3,4].filter(i=>O[i]!==m).map(i=>O[i]);
  los(O[0],q(z.ich)); los(m,q(z.ball)); los(O[2],q(z.block)); los(R[0],q(z.rest[0])); los(R[1],q(z.rest[1])); for(const p of O) p.spot=[p.x,p.z]; O[2].act='screen';
  const W={...(art==='fluegel'?OB.neiFluegel:OB.nei)},a=this.anp,L=this.lvl; W.ball*=1.2-.5*L+this.tm.hand+(this.tm.poke-1)*.4; W['']*=.8+.4*L; if(a){ W.eng+=a.drei*.35; W.ball*=1-.6*a.nah; W['']+=a.nah*.2; }
  const nei=o.nei??(art==='lob'?(Math.random()<.5?'ball':''):wahl(W,'')); this.ob={m,art,s,haft:(z.haft||1)*(1+this.wir.block*.25),t:0,aus:0,nei,blind:o.blind?1:0,ta:rand(...OB.allein),ruf:0,rk:0,rub:0,min:9,weg:0,bis:0,tb:rand(...OB.blick),x:m.x,z:m.z,wache:[z.wache[0]*s,z.wache[1]],px:O[0].x,pz:O[0].z}; this.fang=0; this.kontaktH=false; if(this.ein) this.clock=this.zeit??2; const gibt=!this.ein&&!o.blind&&art!=='lob'&&Math.random()<OB.auftakt?R[0]:m; this.ob.gibt=gibt!==m;
  this.ball={st:'held',holder:gibt,x:gibt.x,y:1,z:gibt.z}; m.side=-s; for(const d of this.D){ const p=d.man,r=rimD(p)||1; if(p===O[2]){ d.x=this.ob.wache[0]; d.z=this.ob.wache[1]; } else if(d.man===this.hero){ const t=this.obPlatz(p.x,p.z); d.x=t[0]; d.z=t[1]; } else { const g=p===m?1.35:1.3; d.x=p.x-p.x/r*g; d.z=p.z-p.z/r*g; } }
  for(const p of this.all) p.a=this.obBlick(p); this.onBall.hal=nei; },
 /* Läuft die Szene noch (Lukas hatte den Ball noch nicht)? */
 obBlick(p){ const m=this.ob.m,d=this.onBall,q=p===m?(this.ob.blind?this.O[3]:this.hero):p===this.O[2]?d:this.D.includes(p)&&!(p===d&&this.ob.nei==='ball')?p.man:m; return Math.atan2(q.x-p.x,q.z-p.z); },
 obIdle(dt){ for(const p of this.all) this.turn(p,this.obBlick(p),dt,6); },
 /* Wo der Verteidiger stehen will, wenn er Lukas bei x,z sieht */
 obT(i){ return this.ein?OB.ein[i]:i?OB.muss:OB.spaet; },
 obPlatz(x,z){ const ob=this.ob,m=ob.m,r=hyp(x,z)||1,bx=m.x-x,bz=m.z-z,l=hyp(bx,bz)||1; if(ob.t>this.obT(0)) return [x*(1-OB.weit/r),z*(1-OB.weit/r)];
  if(ob.nei==='ball') return [x-x/r*.75+bx/l*1.15,z-z/r*.75+bz/l*1.15]; const g=ob.nei==='eng'?OB.nah:OB.normal,k=ob.nei==='eng'?.6:.4; let ux=-x/r*(1-k)+bx/l*k,uz=-z/r*(1-k)+bz/l*k; const q=hyp(ux,uz)||1; return [x+ux/q*g,z+uz/q*g]; },
 obRuf(){ const ob=this.ob; if(this.ball.holder&&this.ball.holder!==ob.m||this.ball.st==='pass') return; if(ob.ruf<=0){ ob.rk=OB.denk; this.emit('call'); } ob.ruf=OB.ruf; ob.rief=1; },
 /* Wie gedeckt ist Lukas für einen Pass? 0 = frei, 1 = zu */
 obDeckung(){ const h=this.hero,d=this.onBall,m=this.ob.m; if(d.stun>0) return 0; const bx=m.x-h.x,bz=m.z-h.z,l=hyp(bx,bz)||1,rx=d.x-h.x,rz=d.z-h.z,g=hyp(rx,rz),vor=(rx*bx+rz*bz)/(l*(g||1)),quer=Math.abs(rx*bz-rz*bx)/l; return clamp((1.9-g)/1.1,0,1)*clamp((vor+.25)/.6,0,1)*clamp((1.35-quer)/.6,0,1); },
 /* Ballführer: dribbelt, wartet auf den Ruf, übersieht Lukas manchmal und macht es dann selbst */
 obBall(m,dt){
  const ob=this.ob,h=this.hero;
  if(m!==ob.m){ this.steer(m,m.spot[0],m.spot[1],2,12,dt); this.turn(m,Math.atan2(ob.m.x-m.x,ob.m.z-m.z),dt,9); if(this.phase==='live'&&!this.over&&(ob.vor=(ob.vor||0)+dt)>.35){ this.throwTo(m,ob.m); this.ball.sicher=true; m.act='cut'; m.actT=0; } return; } // Auftakt: Pass zum Ballführer, dann schneidet der Passgeber
  m.hold=.1; if(this.phase==='live'&&!this.over) ob.t+=dt; this.steer(m,ob.x+(this.ein?0:Math.sin(this.t*1.7+m.seed)*.55),ob.z,2.2,12,dt,3); this.turn(m,this.obBlick(m),dt,7); if(this.over) return; if((ob.hw=(ob.hw??.8)-dt)<=0){ ob.hw=rand(.8,1.5); m.side*=-1; }
  if(ob.blind){ if(ob.t>ob.ta) this.obAllein(m); return; }
  if(ob.art==='lob'&&this.phase==='live'){ const z=this.oopReif(); if(z){ this.oopPass(m,z); return; } }
  if(ob.ruf>0){ ob.ruf-=dt; if((ob.rk-=dt)<=0){ this.obPass(m); return; } }
  if(ob.t>this.obT(0)&&(this.lane(m,h)>.75&&this.obDeckung()<.3||ob.t>this.obT(1))) this.obPass(m,1);
 },
 obPass(m,sicher){ const ob=this.ob,b=this.ball; ob.zu=sicher?0:this.obDeckung(); ob.ruf=0; const zu=this.obVersperrt(m); this.throwTo(m,this.hero); b.sicher=!!sicher; b.nur=this.onBall; if(zu){ b.bogen=2.6; b.T*=1.18; } ob.flug=0; },
 /* Steht ein anderer Verteidiger in der Passbahn? Dann kommt der Pass im hohen Bogen darüber. Abfangen kann ihn nur Lukas' eigener Verteidiger: frei ist frei. */
 obVersperrt(m){ const h=this.hero,dx=h.x+h.vx*.5-m.x,dz=h.z+h.vz*.5-m.z,l2=dx*dx+dz*dz||1; return this.D.some(d=>{ if(d===this.onBall) return false; const t=clamp(((d.x-m.x)*dx+(d.z-m.z)*dz)/l2,.1,.95); return hyp(m.x+dx*t-d.x,m.z+dz*t-d.z)<.75; }); },
 obAllein(m){ const ob=this.ob,w=this.freier(.6,m); ob.aus=1; this.emit('blind',{m}); this.obLos(); if(this.n>4&&Math.random()<OB.zug){ this.szEigen(m); return; } if(w&&Math.random()<.45){ this.throwTo(m,w); return; } const sg=Math.random()<.5?1:-1,r=rimD(m)||1; m.dr={t:0,denk:.3,art:'bleibt',sg,x:m.x,z:m.z,um:1,px:m.z/r*sg,pz:-m.x/r*sg}; m.side=sg; },
 /* Szene vorbei: Der Center löst den Block, der Verteidiger spielt normal weiter */
 obLos(){ const c=this.O[2]; if(c.act==='screen'){ c.act='roll'; c.actT=0; this.scr=c; } this.onBall.hal=''; },
 /* Pass ist angekommen. Wer den Wurf-Knopf schon hält, wirft sofort: Das Meter startet beim Fangen. */
 obFang(m){ if(m===this.hero){ const erst=!this.ob.aus; this.ob.aus=1; if(erst) this.obLos(); if(this.fang){ this.fang=0; this.press(); } } },
 /* Verteidiger von Lukas. Gibt Ziel, Tempo und Blickrichtung zurück. */
 obVer(d,mx,dt){
  const ob=this.ob,h=this.hero,b=this.ball,L=this.lvl,C=this.O[2],sp=hyp(h.vx,h.vz),zuH=Math.atan2(h.x-d.x,h.z-d.z),zuB=Math.atan2(b.x-d.x,b.z-d.z); let hal=ob.nei;
  // Block: Steht er zwischen beiden, bleibt der Verteidiger hängen. Wer klebt, läuft einfach hinterher.
  if(C.act==='screen'){ const g=dist(h,C); if(sp>2) ob.min=Math.min(ob.min,g); if(!ob.rub&&sp>2.4&&g<OB.rub){ const dx=h.x-d.x,dz=h.z-d.z,l2=dx*dx+dz*dz||1,u=((C.x-d.x)*dx+(C.z-d.z)*dz)/l2,q=hyp(d.x+dx*u-C.x,d.z+dz*u-C.z); if(u>.12&&u<.95&&q<.8&&dist(d,C)<1.7){ ob.rub=1; if(ob.nei!=='eng'&&Math.random()<ob.haft*lerp(...OB.haengtP,L)*clamp(1.35-(g-.96)*1.1,.35,1)){ d.stun=ob.haft**.5*lerp(...OB.haengt,L)*rand(.9,1.1); d.vx*=.2; d.vz*=.2; ob.nei=''; this.emit('haengt',{d}); } } } }
  if(d.stun>0){ d.hal='haengt'; return {tx:d.x,tz:d.z,mx,face:Math.atan2(C.x-d.x,C.z-d.z)}; }
  if(b.st==='pass'&&b.to===h){ ob.flug+=dt; d.hal=''; // Pass ist unterwegs: gedeckt = er springt in die Bahn, sonst läuft er heraus
   if(ob.zu>OB.gier&&ob.flug>.05){ const u=clamp(b.t/b.T+.25,0,.88); return {tx:lerp(b.p0.x,b.p1.x,u),tz:lerp(b.p0.z,b.p1.z,u),mx:mx*1.15,face:zuB}; }
   if(rimD(b.p1)<3.6&&!ob.hilfe&&ob.flug>.1){ ob.hilfe=1; if(Math.random()<lerp(...OB.hilfe,L)){ this.helpArt='voll'; this.setHelper(d,h,.4); this.helpT=.8; } } // Pass unter den Korb: Oft kommt Hilfe
   if(ob.flug<lerp(...OB.lauf,L)) return {tx:d.x+d.vx*.2,tz:d.z+d.vz*.2,mx,face:zuB}; const r=rimD(b.p1)||1; return {tx:b.p1.x*(1-.95/r),tz:b.p1.z*(1-.95/r),mx,face:zuH}; }
  if(ob.t>this.obT(0)){ ob.nei=''; hal=''; }
  // Blick zum Ball: kommt auch bei dem vor, der aufpasst. Verliert er Lukas aus den Augen, braucht er einen Moment.
  if(ob.nei===''&&!ob.rub&&ob.t>ob.tb&&ob.t<this.obT(0)-.8){ ob.tb=99; if(Math.random()<OB.blickP){ ob.nei=hal='ball'; ob.bis=ob.t+rand(...OB.schaut); } }
  if(ob.nei==='ball'){ const weg=hyp(h.x-ob.px,h.z-ob.pz); ob.weg=weg>1?ob.weg+dt:0; if(ob.weg>lerp(...OB.merkt,L)||ob.bis&&ob.t>ob.bis&&weg<.7){ ob.nei=hal=''; ob.weg=0; } else { const k=1-Math.exp(-dt*.9); if(weg<1){ ob.px+=(h.x-ob.px)*k; ob.pz+=(h.z-ob.pz)*k; } const t=this.obPlatz(ob.px,ob.pz); d.hal='ball'; return {tx:t[0],tz:t[1],mx:mx*.75,face:zuB}; } } else { ob.px=h.x; ob.pz=h.z; }
  d.hal=hal; if(ob.nei==='eng'){ if(ob.rub&&sp>1.6){ const s=this.seen(.19); return {tx:s.x,tz:s.z,mx:mx*1.2,face:zuH}; } const t=this.obPlatz(h.x,h.z); return {tx:t[0],tz:t[1],mx:mx*1.2,face:zuH}; } // am Block vorbei: läuft er dicht hinterher, vorher hält er sich vor dem Korb
  const s=this.seen(lerp(.24,.12,L)),t=this.obPlatz(s.x,s.z); return {tx:t[0],tz:t[1],mx:mx*OB.sprint,face:zuH};
 }
});
Object.defineProperty(Sim.prototype,'ohne',{configurable:true,get(){ return !!this.ob&&!this.ob.aus; }}); // Lukas ist noch ohne Ball unterwegs
if(typeof module!=='undefined') module.exports={OB,SZ};
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp,pick});
