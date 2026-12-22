(S=>{
'use strict';
/* Allein auf dem Feld: new Sim({wett:{art}}). Erweitert sim.js, läuft auch in Node. Es gibt keine Gegner und Mitspieler, sie stehen weit draußen und sind unsichtbar (spiel.js).
   art 'dreier': Dreierwettbewerb. 5 Stationen mit je 5 Bällen, der letzte zählt doppelt, 60 Sekunden ab dem ersten Druck. Gelaufen wird von allein, man wirft nur.
   art 'frei': frei laufen und werfen, bis ein Ball drin ist.
   w.st, w.ball: Station und Ball, w.pkt, w.zeit, w.lauf: unterwegs zur nächsten Station. Ereignisse: wurfBall (nächster Ball in der Hand), station, end mit why 'wett'. */
const {Sim,hyp,DT,dist}=S;
const WETT={zeit:60,baelle:5,orte:[[6.95,.55],[5,5],[0,7.08],[-5,5],[-6.95,.55]],pause:.1,tempo:6.4,holen:[.5,1.3,1.4]}; // pause: Sekunden zwischen Ring und nächstem Ball; holen: frei spielender Ball kommt nach so vielen Sekunden zurück, früher, wenn man näher dran ist

Object.assign(Sim.prototype,{
 wettReset(){ const w=this.wett,H=this.hero; Object.assign(w,{st:0,ball:0,pkt:0,zeit:WETT.zeit,lauf:0,los:0,flug:0,warte:0,treffer:0}); this.phase='live'; this.clock=99; for(const p of this.all) if(p!==H){ p.x=60+p.i*3; p.z=60; p.vx=p.vz=0; p.act='spot'; p.spot=[p.x,p.z]; } const [x,z]=w.art==='dreier'?WETT.orte[0]:[0,5.6]; H.x=x; H.z=z; H.a=Math.atan2(-x,-z); this.ball.x=x; this.ball.z=z; this.catchT=0; },
 get halt(){ return !!this.wett&&this.wett.art==='dreier'; },
 wettStep(dt){
  const w=this.wett,H=this.hero,b=this.ball; this.catchT+=dt; this.cutCd-=dt; this.cutT+=dt; this.burst-=dt; if(this.over) this.deadT+=dt; for(const k of ['land','fakeT','touch']) if(H[k]>0) H[k]-=dt;
  if(w.art==='dreier') this.dreierStep(dt); else { this.heroStep(dt); H.x+=H.vx*dt; H.z+=H.vz*dt; H.x=Math.max(-this.C.hw,Math.min(this.C.hw,H.x)); H.z=Math.max(this.C.z0,Math.min(this.C.z1,H.z)); }
  const vor=b.st; this.ballStep(dt); if(vor==='shot'&&b.st!=='shot'){ w.flug=0; w.warte=0; if(b.made){ w.treffer++; w.pkt+=b.pts; if(w.art!=='dreier') this.end('wett'); } }
  if(w.art!=='dreier'&&!this.over&&(b.st==='loose'||b.st==='dead')){ w.warte+=dt; const nah=hyp(b.x-H.x,b.z-H.z)<WETT.holen[1]&&b.y<2; if(!H.shot&&(w.warte>WETT.holen[2]||nah&&w.warte>WETT.holen[0])) this.neuerBall(); }
 },
 neuerBall(){ const H=this.hero,b=this.ball; H.shot=null; H.y=0; b.st='drib'; b.holder=H; b.x=H.x; b.z=H.z; this.catchT=0; this.emit('wurfBall'); },
 dreierStep(dt){
  const w=this.wett,H=this.hero,b=this.ball; this.inp={x:0,z:0,m:0}; if(H.shot&&!w.los) w.los=1; if(w.los&&!this.over) w.zeit=Math.max(0,w.zeit-dt); this.clock=w.zeit;
  if(w.lauf&&!this.over){ const [x,z]=WETT.orte[w.st],l=hyp(x-H.x,z-H.z),s=Math.min(l,WETT.tempo*dt); H.shot=null; H.y=0; H.vx=(x-H.x)/(l||1)*WETT.tempo; H.vz=(z-H.z)/(l||1)*WETT.tempo; H.x+=H.vx*dt*(s/(WETT.tempo*dt||1)); H.z+=H.vz*dt*(s/(WETT.tempo*dt||1)); this.turn(H,Math.atan2(H.vx,H.vz),dt,14); if(l<.08){ H.x=x; H.z=z; H.vx=H.vz=0; w.lauf=0; this.neuerBall(); } }
  else { H.vx=H.vz=0; if(H.shot) this.heroStep(dt); else this.turn(H,Math.atan2(-H.x,-H.z),dt,16); H.vx=H.vz=0; }
  if(b.st==='shot'&&!w.flug){ w.flug=1; b.pts=w.ball===WETT.baelle-1?2:1; }
  if(this.over) return; if(!w.flug&&(b.st==='net'||b.st==='dead'||b.st==='loose')&&!w.lauf&&b.t>WETT.pause){ w.ball++; if(w.ball>=WETT.baelle){ if(w.st>=WETT.orte.length-1){ this.end('wett'); return; } w.st++; w.ball=0; if(w.zeit>0){ w.lauf=1; this.emit('station',{n:w.st}); } } else if(w.zeit>0) this.neuerBall(); }
  if(w.zeit<=0&&b.st!=='shot'){ if(H.shot&&!H.shot.done) H.shot=null; this.end('wett'); }
 }
});
if(typeof module!=='undefined') module.exports={WETT};
else window.WETT=WETT;
})(typeof module!=='undefined'?require('./sim.js'):{Sim,hyp,DT,dist});
