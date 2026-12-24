(S=>{
'use strict';
/* Weiterspielen ohne Unterbrechung (Streetball, 3 gegen 3): new Sim({fluss:true}). Erweitert sim.js, läuft auch in Node.
   Nach Defensiv-Rebound, Steal oder abgefangenem Pass tauschen beide Teams im selben Sim die Seiten (Ereignis 'wechsel'). Der Ball muss erst hinter die Dreierlinie (raus),
   dabei suchen sich alle neue Plätze. Offensiv-Rebounds dürfen sofort aufs Brett. Korb, Foul, Aus und Shot Clock beenden den Sim wie immer.
   raus = Ball muss noch hinter die Linie, auf = Sekunden, die ein Mitspieler draußen auf den Ballführer wartet, schluss (von außen gesetzt) = Uhr ist abgelaufen, der nächste Ballwechsel beendet die Partie. */
const {Sim,rimD,dist,hyp,clamp,rand,lerp,GEG}=S;
/* wege: Ziele hinter der Linie [x,z,Aufschlag]. eng: So viel Umweg ist ein Verteidiger im Weg wert. tempo: Lauf mit Ball. uhr: So viel Zeit bleibt draußen mindestens. gasse: So viel Platz bleibt neben dem Weg zum Korb. pass: Wer den Ball herausbringt, passt ab so vielen Sekunden (ab) zu jemandem, der draußen frei steht oder gerade dort ankommt (eng: Bedrängnis höchstens, Ballführer / anderer; ich: Vorzug des Ballführers). Ist jemand kurz vor der Linie (nah), wartet er im langsameren Lauf (bremst) bis zu warten Sekunden. rand: Abstand der Plätze draußen. bleibt: so gern behält jeder seinen Gegenspieler */
const FL={wege:[[0,6.9,0],[2.9,6.15,0],[-2.9,6.15,0],[5.1,4.35,.3],[-5.1,4.35,.3],[6.25,1.4,1.2],[-6.25,1.4,1.2]],eng:2.4,denk:.35,tempo:[4.4,4.7],lauf:1.12,auf:2.4,uhr:10,bleibt:.8,anlauf:.35,gasse:1.9,pass:{ab:.22,gasse:.6,eng:[.5,.35],ich:.3,warten:1,nah:3.2,bremst:.6},rand:6.5};
const PAARE=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];

Object.assign(Sim.prototype,{
 /* Am Ende jedes Schritts */
 flussStep(dt){
  const f=this.flip; this.flip=null; if(this.over) return; if(f) this.wechsel(f);
  const b=this.ball,p=b.holder; if(!p||!this.O.includes(p)) return;
  if(this.raus&&this.isThree(p)){ this.raus=0; this.clock=Math.max(this.clock,FL.uhr); this.cutAt=this.t+rand(2,5); this.emit('draussen',{m:p}); if(p===this.H) this.stell(); if(p!==this.H){ this.auf=FL.auf; p.hold=0; } else if(this.def){ this.leadCatch(); this.ai.weg=null; this.ai.frei=-FL.anlauf; } }
  if(this.auf>0){ this.auf-=dt; if(p===this.H){ this.auf=0; this.stell(); } else if(this.auf<=0) p.hold=.3; }
 },
 /* Ballwechsel: Wer verteidigt hat, greift jetzt an. Alle laufen von da weiter, wo sie gerade sind. */
 wechsel(f){
  const b=this.ball,w=b.holder,war=this.def,h=this.hero;
  for(const p of this.all){ const s=p.shot; if(s){ if(p.y>0&&!p.air){ p.air=true; p.vy=s.done?-10*Math.max(0,this.t-s.rel-(s.hang||0)):0; } p.shot=null; } p.act='spot'; p.actT=0; p.dr=p.poke=null; p.pokeCd=1.2; p.see=p.hands=p.hold=p.fakeT=0; }
  this.def=!war; [this.O,this.D]=[this.D,this.O]; this.H=this.def?(w.i<2?w:this.B[0]):h; // beim Gegner bringt ein Guard den Ball selbst heraus
  for(const p of this.O) p.spot=[0,this.C.start]; // Verteidiger hatten bisher keinen Platz, stell() verteilt gleich die richtigen
  this.gegen(); this.hist.length=0; this.lv.x=h.vx; this.lv.z=h.vz; this.cutCd=0; this.cutT=this.catchT=9; this.cuts=this.fakes=this.burst=this.still=this.stopT=this.hes=this.hesN=this.ank=this.stuck=this.helpT=this.call=this.scrCd=0; this.helper=this.helpArt=this.rot=this.passer=this.scr=this.pk=this.land=this.jagd=this.sf=null; this.cutAt=this.t+rand(3,6.5);
  if(this.def) this.defReset(); this.kontaktH=w===h; b.st=w===this.H?'drib':'held'; this.clock=this.C.uhr; this.raus=1; this.auf=0; this.zielT=0; this.ziel=null; this.rausZiel(w,0); this.stell();
  this.emit('wechsel',{...f,by:w,war});
 },
 /* Wer deckt wen: kürzeste Wege, bekannte Gegenspieler bleiben eher zusammen */
 gegen(){ let bw=null,bv=1e9; for(const q of PAARE){ let v=0; q.forEach((o,i)=>{ v+=dist(this.D[i],this.O[o])-(o===i?FL.bleibt:0); }); if(v<bv){ bv=v; bw=q; } } bw.forEach((o,i)=>{ this.D[i].man=this.O[o]; }); },
 /* Neue Plätze für die beiden ohne Ball: die Aufstellung mit den kürzesten Wegen, nicht dort, wo der Ball herauskommt, und nicht im Weg des Ballführers zum Korb. Muss ein Mitspieler den Ball herausbringen, bieten sich alle draußen an */
 stell(){
  const M=this.O.filter(p=>p!==this.H).sort((a,c)=>(a.i===2)-(c.i===2)),z=this.raus&&this.ziel||[this.H.x,this.H.z],weit=this.raus&&this.ball.holder!==this.H,ort=(q,m)=>{ const x=q[0]*m,y=q[1],k=weit&&!this.isThree({x,z:y})?FL.rand/hyp(x,y):1; return [x*k,y*k]; }, l2=z[0]*z[0]+z[1]*z[1]||1; let bv=1e9,bw=null;
  for(const f of this.C.form[this.n]) for(const m of [1,-1]){ let v=0; M.forEach((p,i)=>{ const [x,y]=ort(f[i],m); const t=clamp((x*z[0]+y*z[1])/l2,.2,1); v+=hyp(p.x-x,p.z-y)+(hyp(z[0]-x,z[1]-y)<2.8||hyp(z[0]*t-x,z[1]*t-y)<FL.gasse?4:0); }); if(v<bv){ bv=v; bw=M.map((p,i)=>ort(f[i],m)); } }
  M.forEach((p,i)=>{ p.spot=p.weit&&!this.def?this.hinterLinie(bw[i]):bw[i]; p.act='spot'; p.actT=0; });
 },
 /* Derselbe Platz, aber hinter der Dreierlinie */
 hinterLinie([x,z]){ const C=this.C,k=Math.max(1,(C.r3+.45)/hyp(x,z)); x*=k; z*=k; return z<=C.r3z?[Math.sign(x)*Math.max(Math.abs(x),C.r3x+.4),z]:[x,z]; },
 /* Bester Weg hinter die Linie: kurz und möglichst ohne Verteidiger darin */
 rausZiel(p,dt){
  if((this.zielT-=dt)>0&&this.ziel) return this.ziel; this.zielT=FL.denk; let bv=1e9,bw=null;
  for(const q of FL.wege){ const dx=q[0]-p.x,dz=q[1]-p.z,l=hyp(dx,dz)||1; let v=l+q[2]-(this.ziel&&q[0]===this.ziel[0]&&q[1]===this.ziel[1]?.8:0); for(const d of this.D){ if(d.fall>0) continue; const t=clamp(((d.x-p.x)*dx+(d.z-p.z)*dz)/l,0,Math.min(l,3)); if(t>0) v+=clamp(1.3-hyp(p.x+dx/l*t-d.x,p.z+dz/l*t-d.z),0,1.3)*FL.eng; } if(p!==this.H&&hyp(this.H.x-q[0],this.H.z-q[1])<2.2) v+=2.5; if(v<bv){ bv=v; bw=q; } }
  return this.ziel=bw;
 },
 /* Bester Pass hinter die Linie: zum Ballführer oder zu einem anderen, der dort frei steht, wenn der Ball ankommt. null = keiner frei, 0 = gleich ist einer so weit */
 rausPass(m){
  const P=FL.pass; let bw=null,bv=-9,gleich=0; for(const p of this.O){ if(p===m||p.stun>0||p.fall>0) continue; const T=dist(m,p)/12.5,q={x:clamp(p.x+p.vx*T,.3-this.C.hw,this.C.hw-.3),z:p.z+p.vz*T},H=p===this.H,c=this.contest(p),l=this.lane(m,p);
   if(!this.isThree(q)){ if((p.x*p.vx+p.z*p.vz)>1.5*rimD(p)&&rimD(p)>FL.rand-P.nah&&c<P.eng[1]) gleich=1; continue; } if(l<P.gasse||c>P.eng[H?0:1]) continue; const v=Math.min(l,2)*.3-c+(H?P.ich:0); if(v>bv){ bv=v; bw=p; } }
  return bw||(gleich?0:null);
 },
 /* Mitspieler (beider Teams) beim Neuaufbau, true = erledigt */
 flussLauf(m,dt){
  const b=this.ball; if(this.over||(!this.raus&&!(this.auf>0))||b.st==='loose'||b.st==='shot'||(b.st==='pass'&&b.to===m)) return false; const big=m.i===2,T=this.def?this.tm.tempo:1;
  if(b.holder!==m){ if(!this.raus) return false; this.steer(m,m.spot[0],m.spot[1],(big?4.5:4.9)*FL.lauf*T,15,dt); const sp=hyp(m.vx,m.vz); this.turn(m,sp>1.6?Math.atan2(m.vx,m.vz):Math.atan2(b.x-m.x,b.z-m.z),dt,9); return true; }
  m.hold+=dt; const h=this.H,c=this.contest(h),l=this.lane(m,h),w=this.raus&&m.hold>FL.pass.ab?this.rausPass(m):null; if(w&&!(this.call>0&&l>.5)){ this.throwTo(m,w); return true; }
  if(m.hold>.3&&(this.call>0&&l>.5||l>.65&&c<.45&&!this.raus)){ this.call=0; this.throwTo(m,h); return true; }
  if(this.raus){ const q=this.rausZiel(m,dt),dx=q[0]-m.x,dz=q[1]-m.z,k=hyp(dx,dz)||1; this.steer(m,m.x+dx/k*2,m.z+dz/k*2,FL.tempo[big?0:1]*T*(m.touch>0?.8:1)*(w===0&&m.hold<FL.pass.warten?FL.pass.bremst:1),14,dt); this.turn(m,Math.atan2(m.vx,m.vz),dt,11); }
  else { this.steer(m,m.x,m.z,1,14,dt); this.turn(m,Math.atan2(-m.x,-m.z),dt,9); }
  return true;
 },
 /* Der Ballführer des Gegners dribbelt heraus. Dabei wechselt er die Hand, ein Steal ist also möglich. */
 rausLead(dt){
  const h=this.H,a=this.ai,L=this.lvOf(h),q=this.rausZiel(h,dt),dx=q[0]-h.x,dz=q[1]-h.z,l=hyp(dx,dz)||1; this.steer(h,h.x+dx/l*2,h.z+dz/l*2,lerp(...GEG.tempo,L)*this.tm.tempo*.92*(h.touch>0?.76:1),lerp(...GEG.acc,L),dt); this.turn(h,Math.atan2(h.vx,h.vz),dt,12);
  a.hw-=dt; if(a.hw<=0){ a.hw=rand(.7,1.35); this.side*=-1; this.cutT=0; this.emit('dreh'); }
 }
});
if(typeof module!=='undefined') module.exports={FL}; else window.FL=FL;
})(typeof module!=='undefined'?{...require('./sim.js'),GEG:require('./gegner.js').GEG}:{Sim,rimD,dist,hyp,clamp,rand,lerp,GEG:window.GEG});
