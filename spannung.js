'use strict';
/* Spannung in der NBA (seit 1.0.3): Der Star des Gegners ist gefährlicher und hat eine Form, und der Gegner spielt riskante Pässe, die Lukas abfangen kann. Erweitert Sim aus sim.js.
   Gilt nur, wenn die Karriere new Sim({star}) übergibt. Freies Spiel, Freiplatz und College bleiben, wie sie sind.
   star: {i: Platz des Stars in der Aufstellung, f: seine Form -2..2, m: 1 = Lukas verteidigt ihn, kalt: 1 = er fehlt heute} */
(function(S){
const {Sim,rimD,dist,hyp,clamp,rand,lerp}=S;
const SP={
 eng:.22, engLay:.34, quote:.095,             // Abzug bei voller Bedrängung (draußen, am Korb; sonst GEG.eng, GEG.engLay) und Zuschlag auf jede Quote
 wurf:.07, form:.035, eng1:.75,              // Quote des Stars: Zuschlag, je Stufe seiner Form; so viel vom Abzug trifft ihn (er trifft auch bedrängt)
 ball:.85, start:.65,                         // so oft führt er den Ball, wenn er nicht Lukas' Mann ist; so oft beginnt der Angriff bei Lukas' Mann, wenn der Star es ist
 solo:.8, mut:.82, pass:.4, halt:.75,                  // Bekommt er den Ball im Spielzug, geht er so oft selbst; so bedrängt wirft er noch; so oft gibt er ab, wenn Hilfe kommt; so oft wirft er, wenn er gestellt wird
 /* Riskanter Pass: so oft je Angriff; frühestens nach so vielen Sekunden; so weit steht Lukas dann neben der Bahn; holt: So lange holt er vorher sichtbar aus (beide Hände über dem Kopf), der andere ruft mit dem Arm; Länge des Passes; Flug langsamer und höher; Griffweite mit Steal; Chance ohne Steal, wenn er in der Bahn steht */
 risk:{p:.34,ab:[.6,3.4],bahn:[.9,2.4],holt:.38,weit:[4,10],flug:1.3,mind:.54,bogen:.8,griff:1,koerper:.85}
};
Object.assign(Sim.prototype,{ SP,
 /* Vor jedem gegnerischen Angriff. Wer der Star ist und ob Lukas ihn deckt, steht schon fest */
 spReset(){ this.rk=null; const s=this.star; if(!s||!this.def||this.ft) return; if(Math.random()<SP.risk.p) this.rk={ab:rand(...SP.risk.ab),t:0};
  if(s.m&&s.i){ const h=this.hero,p=this.O[s.i],o=h.man; if(p===o) return; this.D[s.i].man=o; h.man=p; for(const k of ['x','z','spot']) [p[k],o[k]]=[o[k],p[k]]; this.H=p; Object.assign(this.ball,{holder:p,x:p.x,z:p.z}); } }, // Star und Lukas' Mann tauschen die Plätze, Lukas steht damit schon bei ihm
 istStar(p){ const s=this.star; return !!s&&!s.kalt&&this.O[s.i]===p; },
 /* Der Star bekommt im Spielzug den Ball: Macht er es selbst? Einmal je Ballbesitz gefragt */
 spSolo(p){ if(!this.istStar(p)||p.i===2||p.hold<.22) return false; if(p.spS===this.passN) return false; p.spS=this.passN; return Math.random()<SP.solo; },
 /* Zuschlag und Abzug auf eine gegnerische Quote: [plus, Anteil der Bedrängung] */
 spQuote(p){ return this.istStar(p)?[SP.quote+SP.wurf+SP.form*(this.star.f||0),SP.eng1]:[SP.quote,1]; },
 /* Einmal je Schritt der Logik: Steht Lukas nah an der Bahn zu einem freien Mitspieler, spielt der Ballführer den Pass trotzdem. Nur Lukas kann ihn abfangen, und nur, wenn er sofort hingeht. */
 spTick(dt){
  const r=this.rk,b=this.ball,h=this.hero,p=b.holder; if(!r||this.over||this.phase!=='live'||b.st==='pass'||!p||!this.O.includes(p)||(r.t+=dt)<r.ab||p.shot||p.fakeT>0||p.y>0||h.air||h.stun>0||h.fall>0||h.poke||this.clock<1.5||rimD(p)<3) return; const R=SP.risk; let w=null,bv=9;
  for(const m of this.O){ if(m===p||m.act==='screen'||m.shot) continue; const dx=m.x-p.x,dz=m.z-p.z,l=hyp(dx,dz); if(l<R.weit[0]||l>R.weit[1]) continue; const u=((h.x-p.x)*dx+(h.z-p.z)*dz)/(l*l); if(u<.3||u>.85) continue; const q=Math.abs((h.x-p.x)*dz-(h.z-p.z)*dx)/l; if(q<R.bahn[0]||q>R.bahn[1]||q>=bv) continue; bv=q; w=m; }
  if(!w) return; this.rk=null; w.act='spot'; this.holtAus(p,w); },
 /* p kündigt einen Pass zu w an, nur Lukas kann ihn abfangen */
 holtAus(p,w){ this.rz={p,w,t:0}; p.hal='holt'; w.hal='ruft'; p.dr=null; this.emit('holtAus',{p,m:w}); },
 /* Er holt aus: steht dabei, schaut zum Mitspieler und spielt den Pass dann auf jeden Fall */
 spHolt(dt){ const z=this.rz,{p,w}=z,b=this.ball; if(this.over||this.phase!=='live'||b.holder!==p||p.shot||b.st==='pass'){ this.spAus(); return; } if((z.t+=dt)>=this.spRisk().holt){ this.spAus(); this.spWirft(p,w); } },
 spAus(){ const {p,w}=this.rz; p.hal=w.hal=''; this.rz=null; },
 spSteht(dt){ const {p,w}=this.rz,f=Math.exp(-dt*9); p.vx*=f; p.vz*=f; w.vx*=f; w.vz*=f; this.turn(p,Math.atan2(w.x-p.x,w.z-p.z),dt,14); this.turn(w,Math.atan2(p.x-w.x,p.z-w.z),dt,14); },
 /* In den Szenen aus konter.js geht der Pass schneller */
 spRisk(){ return this.kon?this.KO.pass:this.hf?this.HI.pass:SP.risk; },
 spWirft(p,w){ const R=this.spRisk(),b=this.ball,h=this.hero; if(this.sz) this.szPass(p,w); else { if(p===this.H) this.ai.t=0; this.throwTo(p,w); } b.lob=null; b.riskant=1; b.nur=h; b.sicher=false; b.T=R.mind?Math.max(R.mind,b.T*R.flug):R.flug; b.bogen=SP.risk.bogen; this.emit('riskant',{m:w}); }
});
if(typeof window!=='undefined') window.SP=SP; if(typeof module!=='undefined') module.exports={SP};
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp});
