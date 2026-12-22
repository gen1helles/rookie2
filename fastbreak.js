(S=>{
'use strict';
/* Fastbreak in der Halle: new Sim({brk:{art}}). Erweitert sim.js, läuft auch in Node. Start in der eigenen Hälfte, 3 bis 5 Sekunden Sprint zum Korb, gesteuert wie immer.
   allein: alle Gegner sind dahinter. zwei: ein Verteidiger vor mir, ein Mitspieler läuft außen mit. jagd: einer sitzt mir im Nacken und will von hinten blocken.
   Fehlwurf, zu lange gewartet (spaet) oder Ball wieder draußen: brk.aus=1, ab da spielen alle weiter wie im normalen Angriff. */
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick,ORTE}=S;
/* start: Lukas beginnt so weit weg vom Korb [z]. ende: so weit hinten dürfen alle laufen. uhr: Shot Clock. spaet: nach so vielen Sekunden ist die Defense zurück.
   allein: hinten Meter Vorsprung, tempo der Verfolger. zwei: vorn Platz des Verteidigers, ab hier (Meter zum Korb) entscheidet er sich, ball so oft für Lukas. flug: So weit vor Lukas läuft der Mitspieler, tempo.
   um: So lange braucht er, bis er nach dem Pass umdreht.
   jagd: hinten Abstand am Anfang, tempo gegenüber Lukas (schwach, stark), block Blockgefahr mal, vorbei: So lange fliegt er vorbei, wenn er auf den Pump Fake hereinfällt, rest: So weit sind die übrigen weg, seit: So weit seitlich läuft er. zurueck: Tempo der übrigen beim Zurücklaufen. wahl: Lagen mit Gewicht */
const FB={start:[19.2,20.2],ende:25.6,uhr:8,spaet:6.6,allein:{hinten:[3.6,4.6],tempo:.97},zwei:{vorn:[4.6,5.4],ab:[5.6,6.8],ball:.55,um:[.42,.22],flug:1.1,tempo:5.7},jagd:{hinten:[1.3,2.1],tempo:[1.05,1.12],block:1.5,vorbei:.8,rest:[5.4,6.4],seit:.9},zurueck:.9,wahl:[['allein',.3],['zwei',.4],['jagd',.3]]};
const brkWahl=()=>{ let r=Math.random(); for(const [a,g] of FB.wahl) if((r-=g)<0) return a; return 'zwei'; };

Object.assign(Sim.prototype,{
 /* Endete die Defense in der Halle mit einem eigenen Steal oder einem eigenen Block, den das Team behält? */
 eigenBall(){ const o=this.over; return !!o&&this.def&&this.n>3&&!this.ft&&(o.why==='steal'||o.why==='intercept'?this.ball.holder===this.hero:o.why==='rebound'&&!o.aus&&!!o.by&&this.geblockt===1); },
 brkFeld(){ return {...ORTE.halle,z1:FB.ende,uhr:FB.uhr,aus:[7.5,-1.575,26.4]}; },
 brkReset(){
  const B=this.brk,h=this.hero,s=Math.random()<.5?1:-1,setz=(p,x,z)=>{ p.x=x; p.z=z; p.a=Math.PI; p.vx=p.vz=0; p.spot=[clamp(x,-6,6),6.4]; }; Object.assign(B,{t:0,s,aus:0,sagt:'',ab:rand(...FB.zwei.ab),vmax:4.35+1.5*this.st.speed}); this.clock=FB.uhr; this.wait=.55; this.catchT=.3;
  setz(h,s*rand(.6,1.6),rand(...FB.start)); this.ball.x=h.x; this.ball.z=h.z;
  const H=this.O.filter(p=>p!==h),V=this.D.slice(); H.forEach((p,i)=>setz(p,clamp(h.x-s*(2.4+i*1.5)*(i%2?-1:1),-6.4,6.4),h.z+1.6+i*.75)); V.forEach((d,i)=>setz(d,clamp(h.x+(i-2)*1.7+rand(-.4,.4),-6.4,6.4),h.z+rand(...(B.art==='jagd'?FB.jagd.rest:FB.allein.hinten))+Math.abs(i-2)*.3));
  if(B.art==='zwei'){ const m=B.m=this.O[1]; setz(m,-s*4.4,h.z-FB.zwei.flug); B.d=V[0]; setz(B.d,s*.3,rand(...FB.zwei.vorn)); B.d.a=0; }
  if(B.art==='jagd'){ B.d=V[0]; setz(B.d,h.x-s*.7,h.z+rand(...FB.jagd.hinten)); }
  for(const p of this.D) p.man=this.O[p.i];
 },
 brkBlock(b){ return this.brk.art==='jagd'&&b===this.brk.d&&!this.brk.aus?FB.jagd.block:1; },
 brkStep(dt){
  const B=this.brk,b=this.ball,h=this.hero; if(this.phase==='live') B.t+=dt;
  if(!B.aus&&!this.over&&(b.st==='loose'||B.t>FB.spaet&&b.st!=='shot'&&!this.O.some(p=>p.shot))){ B.aus=1; this.cutAt=this.t+rand(2,4); for(const p of this.O) if(p!==h){ p.act='spot'; p.actT=0; p.spot=this.platz(p); } }
  if(B.aus){ this.mates(dt); this.defense(dt); return; }
  // Mitspieler
  for(const m of this.O){ if(m===h) continue; if(m.shot){ this.mateShot(m,dt); continue; } const rd=rimD(m),blick=Math.atan2(b.x-m.x,b.z-m.z); let tx=m.spot[0],tz=m.spot[1],mx=5*FB.zurueck;
   if(this.over){ this.steer(m,m.x,m.z,1,10,dt); this.turn(m,blick,dt); continue; }
   if(m===B.m){ if(b.holder===m){ m.hold=(m.hold||0)+dt; const c=this.contest(m); if(this.call>0&&this.lane(m,h)>.5&&m.hold>.1){ this.call=0; this.throwTo(m,h); continue; } if(rd<2.5||(c>.55&&rd<3.2)){ this.mateWurf(m,Math.min(rd,2.2),c); continue; } tx=m.x*.12; tz=.7; mx=FB.zwei.tempo; }
     else if(b.st==='pass'&&b.to===m){ this.steer(m,m.x+m.vx,m.z+m.vz-1,FB.zwei.tempo,20,dt); this.turn(m,Math.atan2(m.vx,m.vz),dt); continue; }
     else { const vor=clamp(1+(m.z-(h.z-FB.zwei.flug))*.22,.55,1.12); if(m.z>6.2){ tx=-B.s*4.4; tz=m.z-3; } else { tx=-B.s*1.7; tz=.9; } mx=FB.zwei.tempo*vor; } }
   this.steer(m,tx,tz,mx,16,dt); const sp=hyp(m.vx,m.vz); this.turn(m,sp>1.3?Math.atan2(m.vx,m.vz):blick,dt,10); }
  // Verteidiger
  const L=this.lvl,H=b.holder&&b.holder.team==='a'?b.holder:b.st==='pass'?b.to:h,hd=rimD(H)||1;
  for(const d of this.D){ let tx,tz,mx=(4.35+1.4*L)*FB.zurueck,face; d.hands=0; d.hal='';
   if(this.over){ this.steer(d,d.x,d.z,1,10,dt); this.turn(d,Math.atan2(b.x-d.x,b.z-d.z),dt,5); continue; }
   const W=this.O.find(p=>p.shot&&!p.shot.done&&!p.shot.fk); if(d.see>0){ d.see-=dt; if(d.see<=0&&dist(d,h)<2.1&&d.stun<=0&&Math.random()<.95-.4*L){ this.jump(d); d.bit=this.t; } }
   if(W&&!d.air&&d.stun<=0&&d.land<=0&&dist(d,W)<1.75){ d.hands=1; if(W.shot.mp>(W.shot.mate?.35:.4)) this.jump(d,3.1); }
   if(d===B.d&&B.art==='zwei'){ const m=B.m; face=Math.atan2(H.x-d.x,H.z-d.z); mx=4.6+1.3*L;
     if(!B.sagt&&hd<B.ab) B.sagt=Math.random()<FB.zwei.ball?'ball':'pass';
     if(H===m&&(B.um=(B.um??lerp(...FB.zwei.um,L))-dt)>0){ tx=d.x; tz=d.z; } else if(H===m){ const u=Math.max(.7,hd-1); tx=m.x/hd*u; tz=m.z/hd*u; d.hal=''; }
     else if(B.sagt==='ball'){ d.hal='eng'; const u=Math.max(.75,hd-.95); tx=h.x/hd*u; tz=h.z/hd*u; }
     else if(B.sagt==='pass'){ d.hal='sinkt'; const u=clamp(hd*.45,1,2.4); tx=lerp(h.x/hd*u,m.x,.52); tz=lerp(h.z/hd*u,m.z,.3); }
     else { tx=h.x*.35-B.s*.35; tz=clamp(hd-4.2,2.4,FB.zwei.vorn[1]); mx*=.8; } }
   else { const v=d===B.d?B.vmax*lerp(...FB.jagd.tempo,L):Math.min(mx,B.vmax*FB.allein.tempo); mx=v; const vor=clamp(hd-1,.5,3); if(d===B.d&&this.phase==='live'){ const s=d.x>H.x?1:-1; const nah=dist(d,H)<1.1; tx=H.x+(hd<3.2?0:s*FB.jagd.seit)+H.vx*.12; tz=nah&&hd>3?H.z-.35:H.z+H.vz*.18-.3; } else { tx=clamp(d.man.x*.6+H.x*.3,-5,5); tz=Math.min(d.z-2,Math.max(1.6,d.man.z-1)); if(d.z<3.2){ tx=H.x/hd*vor; tz=H.z/hd*vor; } } face=Math.atan2(d.vx||H.x-d.x,d.vz||H.z-d.z); }
   if(B.art==='jagd'&&d.bit&&this.t-d.bit<FB.jagd.vorbei){ tx=d.x*.4; tz=.4; d.hands=0; }
   if(this.phase!=='live') mx=0; this.steer(d,tx,tz,mx,15,dt); this.turn(d,face,dt,10); }
 }
});
if(typeof module!=='undefined') module.exports={FB,brkWahl}; else Object.assign(window,{FB,brkWahl});
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp,pick,ORTE});
