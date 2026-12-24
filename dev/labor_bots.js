// Testspieler für das KI-Labor (dev/labor.js): steuern Lukas gegen kluge Mannschaften. rechts, links, step, ecke, mitte, wurf machen immer dasselbe, wechsel mischt, klug spielt, was gerade frei ist. Ballverlust und Defense wie dev/bots_def.js
const {DT,rimD,dist,hyp,rand}=require('../gegner.js'),DEF=require('./bots_def.js').mk;
const g=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return (u-3)/.707}, STREU=.015;
const go=(s,x,z)=>{const h=s.hero,dx=x-h.x,dz=z-h.z,l=hyp(dx,dz);s.inp=l<.12?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m:1}};
const steh=s=>{ s.inp={x:0,z:0,m:0}; };
/* name: Gewohnheit. opt.werfer: Bank des Passziels */
function angriff(name,o={}){
 const m={T:0,ph:0},str=(o.streu||15)/1000,irr=o.irr||0,neb=()=>{ if((m.nt=(m.nt||0)-.2)<=0){ m.nt=.8; m.nz=[0,1,2,3].map(()=>1+g()*irr*.55); } return m.nz; }; if(name==='wechsel') name=angriff.n=['rechts','links','step','ecke','ecke','mitte','klug','klug'].filter(k=>k!==angriff.n)[Math.floor(Math.random()*6)];
 const wirf=s=>{ const h=s.hero; if(m.hold||!s.mine||h.shot||h.reb) return; steh(s); s.press(); if(h.shot){ m.hold=1; m.at=h.shot.pt+g()*str/h.shot.fill; } };
 const zug=(s,dir,ende)=>{ const h=s.hero,r=rimD(h)||1,ux=-h.x/r,uz=-h.z/r; m.z=(m.z||0)+DT; if(m.z>.35&&hyp(h.vx,h.vz)<1.3) m.fest=(m.fest||0)+DT; if(r<2.6||m.fest>.45||s.clock<1.2||ende&&r<ende) return wirf(s); if(!m.o) m.o=[-uz*dir*2.4,ux*dir*2.4]; let tx=m.o[0],tz=Math.max(.6,m.o[1]+.6); if(r<3.1||hyp(tx-h.x,tz-h.z)<.8) tx=0,tz=.4; const l=hyp(tx-h.x,tz-h.z)||1; s.inp={x:(tx-h.x)/l,z:(tz-h.z)/l,m:1}; };
 const P={
  rechts(s){ zug(s,1); }, links(s){ zug(s,-1); }, mitte(s){ if(m.d==null) m.d=Math.random()<.5?1:-1; zug(s,m.d,4.6); },
  step(s){ const h=s.hero,r=rimD(h)||1,ux=-h.x/r,uz=-h.z/r; m.z=(m.z||0)+DT; if(!m.ph){ if(m.z<.4&&s.lz-(s.drT??-9)<.5){ s.inp={x:uz*.6,z:-ux*.6,m:.6}; return; } if(r>6.7){ s.inp={x:ux,z:uz,m:1}; m.z=0; return; } m.ph=1; m.z=0; } if(m.ph===1){ s.inp={x:ux,z:uz,m:1}; if(hyp(s.lv.x,s.lv.z)>2.6&&r<6.5||m.z>.7){ m.ph=2; m.z=0; } return; } if(m.z<.24){ s.inp={x:-ux,z:-uz,m:1}; return; } wirf(s); },
  // Pass zum selben Mitspieler, am liebsten in die Ecke. Kommt der Ball zurück, geht er wieder in die Ecke
  ecke(s){ const h=s.hero; m.z=(m.z||0)+DT; const q=s.A[1],a=Math.abs(q.x)>3.8&&q.z<3.8||m.z>1.6?q:null; if(m.z>.45&&a){ m.z=0; s.pass(a.i); return; } const r=rimD(h)||1; m.q=(m.q||0)-DT; if(m.q<=0){ m.q=.5; m.s=-(m.s||1); } if(r>7.2) go(s,h.x*.9,h.z*.9); else s.inp={x:h.z/r*m.s*.8,z:-h.x/r*m.s*.8,m:.8}; },
  wurf(s){ if(rimD(s.hero)>7) go(s,s.hero.x*.9,6); else wirf(s); },
  // Spielt, was frei ist: offener Wurf, freier Mitspieler, sonst Zug an der Seite, wo Platz ist
  klug(s){ const h=s.hero,d=rimD(h); m.z=(m.z||0)+DT; if((m.k=(m.k||0)-DT)<=0){ m.k=.2; const Q=neb(),w=(d<7.5?s.kgWurf(h,h,{T:.5,cs:s.catchT<.9,dr:s.cutT<.9}):0)*Q[0],u=Math.max(.8,1.25-(12-s.clock)*.05); if(w>u){ m.w=1; } else { m.w=0; for(const i of [1,2]){ const v=s.kgWert(h,s.A[i]); if(v.v*Q[i]>u&&v.v*Q[i]>w&&m.z>.4){ s.pass(i); m.z=0; return; } } } const d0=s.kgAm(h); if(!m.zg&&m.z>.6) { const l=s.kgVorbei(h,d0,-1),r=s.kgVorbei(h,d0,1); m.zg=Math.random()<irr*.6?(Math.random()<.5?1:-1):l>r?-1:1; m.z=0; m.fest=0; m.o=null; } } if(m.w||m.hold) return wirf(s); if(m.zg){ zug(s,m.zg); if(m.fest>.4&&s.clock>3&&!m.hold){ m.zg=0; m.fest=0; m.o=null; } } else s.inp={x:Math.sin(s.t*3)*.6,z:0,m:.6}; }
 };
 return s=>{ const h=s.hero,b=s.ball; if(m.hold&&(!h.shot||h.shot.done)) m.hold=0; if(m.hold&&h.shot.mp>=Math.max(.32,m.at)){ s.release((m.at-h.shot.mp)*h.shot.fill); m.hold=0; } if(m.hold||s.over) return; m.T+=DT;
  if(s.raus&&s.mine){ const q=s.rausZiel(h,DT); return go(s,q[0],q[1]); } if(s.raus) return go(s,0,6.8);
  if(s.mine) return P[name](s); if(b.st==='loose') return go(s,(s.land||b).x,(s.land||b).z); m.z=0; m.zg=0; m.ph=0; m.fest=0; m.o=null; if(b.st==='pass'&&b.to===h) return go(s,b.p1.x,b.p1.z);
  if(b.st==='drib'&&name!=='ecke'&&m.T>(m.ru||0)){ if(o.streu&&(m.ru==null||s.clock>3&&(s.kgBedr(h,h,.6,1)>.15||rimD(h)>7))){ m.ru=m.T+.7; return go(s,h.x*.9,6.2); } m.ru=m.T+.7; s.press(); s.release&&s.release(); } go(s,h.x*.9,6.2); };
}
/* fuer partie({bot}): ang = Name oder Funktion(Nummer des Angriffs) */
const bot=(ang,def='klug')=>(vorn,r)=>vorn?angriff(typeof ang==='function'?ang(r.ang.a.length):ang):DEF(def);
/* Testspieler in verschiedener Stärke (dev/serie_test.js): o = {streu Daumen in ms, irr so ungenau schätzt er, abwehr Bot aus bots_def.js, lahm Anteil der Zeit, in der er hinten nicht aufpasst} */
const spieler=(o,vorn)=>{ if(vorn) return angriff('klug',o); const d=DEF(o.abwehr); let t=0,aus=0; return s=>{ if((t-=DT)<=0){ t=.7; aus=Math.random()<o.lahm; } if(aus&&!s.raus){ steh(s); return; } d(s); }; };
module.exports={bot,angriff,spieler};
