// Testspieler für die Szenen ohne Ball: node dev/bots_ohne.js Anzahl [Gegner 0..1] [liest,raus,cut,sofort,wartet] [Szene raus|linie|oben|fluegel]. NEI=ball|eng|normal davor legt die Haltung fest, BLIND=1 = wird übersehen.
// liest = achtet auf die Haltung, raus = läuft immer nach außen, cut = immer zum Korb, sofort = fordert den Ball im Stand, wartet = tut nichts
const {Sim,DT,rimD,dist,hyp,clamp,rand,SZ}=require('../gegner.js'),{mk}=require('./bots.js'); const g=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return (u-3)/.707};
const go=(s,x,z)=>{ const h=s.hero,dx=x-h.x,dz=z-h.z,l=hyp(dx,dz); s.inp=l<.15?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m:1}; };
const ZIEL={raus:[4.7,5.6],linie:[5.9,3.7],oben:[.6,7],fluegel:[5.2,4.6],einwurf:[3.6,5.6]};
function ohne(art,jit=.02,nach='klug'){ const m={k:0},N=mk(nach,jit); let halt=0,ziel=0;
 const ruf=s=>{ if(m.r&&s.t-m.r<.5||s.ball.st==='pass'||s.ball.holder!==s.ob.m) return; m.r=s.t; s.press(); s.release(); };
 return s=>{ const h=s.hero,ob=s.ob; if(!ob) return N(s);
  if(halt){ if(h.shot&&!h.shot.mate){ if(!h.shot.done&&h.shot.mp>=ziel){ s.release((ziel-h.shot.mp)*h.shot.fill); halt=0; } if(h.shot&&h.shot.done) halt=0; } else if(s.mine) halt=0; if(halt) return; }
  if(!s.ohne){ if(s.blind){ go(s,h.x,Math.min(h.z,3)); return; } return N(s); }
  if(s.over) return; const S=ob.s,Z=ZIEL[ob.art],C=s.O[2],d=s.onBall; if(m.w==null) m.w=.3+Math.random()*.25;
  if(s.ball.st==='pass'&&s.ball.to===h){ if(rimD(h)<4.2&&!m.raus) go(s,h.x*.3,.7); else if(m.raus&&s.ball.t/s.ball.T<.6) go(s,Z[0]*S,Z[1]); else s.inp={x:0,z:0,m:0}; const o=s.contest(h); if(s.ball.t/s.ball.T>.55&&(o<.3||!m.raus&&o<.6)&&(art!=='sofort')){ s.press(); halt=1; ziel=.8+g()*jit/.8; } return; }
  if(art==='wartet'){ s.phase='live'; return; } if(art==='sofort'){ s.phase='live'; ruf(s); return; }
  if(ob.t<m.w&&s.phase!=='ready'&&art==='liest') { s.inp={x:0,z:0,m:0}; return; } if(s.phase==='ready'){ s.phase='live'; return; }
  const hal=()=>art==='liest'?d.hal:''; const cut=()=>{ m.raus=0; go(s,h.x*.35,.9); const g=dist(d,h),hint=rimD(d)>rimD(h)-.2; if((g>1.15||hint)&&s.obDeckung()<.3&&rimD(h)<4.6&&rimD(h)>1.2) ruf(s); };
  const raus=()=>{ m.raus=1; // eng am Block vorbei, dann zum freien Platz
   if(ob.art!=='fluegel'&&!m.um){ const a={x:Z[0]*S,z:Z[1]},vx=a.x-C.x,vz=a.z-C.z,l=hyp(vx,vz),sx=-vz/l,sz=vx/l,sg=m.sg||(m.sg=-(Math.sign((d.x-C.x)*sx+(d.z-C.z)*sz)||1)); // auf der Seite vorbei, auf der der Verteidiger nicht steht
     const px=C.x+sx*sg*1.05,pz=C.z+sz*sg*1.05; if(hyp(px-h.x,pz-h.z)<.35||((h.x-C.x)*vx+(h.z-C.z)*vz)/l>.1) m.um=1; else return go(s,px,pz); }
   const e=hyp(Z[0]*S-h.x,Z[1]-h.z); go(s,Z[0]*S,Z[1]); if(e<1.6&&s.obDeckung()<.35||e<.3&&hal()!=='eng') ruf(s); };
  if(art==='raus') return raus(); if(art==='cut') return cut();
  if(m.plan==='cut'||hal()==='ball'){ m.plan='cut'; if(ob.t>2.8&&s.obDeckung()<.3) ruf(s); return cut(); } if(hal()==='eng'&&m.um){ m.plan='cut'; return cut(); } raus(); };
}
module.exports={ohne};
if(require.main===module){ const N=+process.argv[2]||300,lvl=+(process.argv[3]||.3),NEI=process.env.NEI; for(const a of (process.argv[4]||'liest,raus,cut,sofort,wartet').split(',')){ const r={p:0,w:{},c:0,h:0,nie:0,t:0,tp:0,lay:0,drei:0,sh:0,cs:0,mk:0,nei:{}}; for(let i=0;i<N;i++){ const s=new Sim({ort:'halle',n:5,lvl,ohne:{art:process.argv[5],blind:!!process.env.BLIND,nei:NEI==null?undefined:NEI==='normal'?'':NEI}}),b=ohne(a); const n0=s.ob.nei; let k=0,c=0; while(k++<120*25&&!s.over){ b(s); s.step(); for(const e of s.ev){ if(e.type==='haengt') r.h++; if(e.type==='catch'&&e.m===s.hero&&!c){ c=1; r.tp+=s.t; } if(e.type==='shot'){ r.sh++; r.cs+=e.c; r.mk+=e.made; if(e.lay) r.lay++; if(e.three) r.drei++; } } s.ev.length=0; if(!isFinite(s.hero.x+s.onBall.x)) throw 'NaN'; } r.c+=c; const w=s.over?s.over.why:'haengt',p=s.over?(s.over.pts||0)+(s.over.ft||0)*.75:0; r.w[w]=(r.w[w]||0)+1; r.p+=p; const q=r.nei[n0]||(r.nei[n0]=[0,0]); q[0]++; q[1]+=p; if(w==='intercept'&&s.ob.zu!=null&&!c){ const wer=s.D.indexOf(s.ball.holder); r.ab=r.ab||{}; const z=(s.ob.zu>.55?'zu':'frei')+wer; r.ab[z]=(r.ab[z]||0)+1; } }
  console.log(a.padEnd(7),'Pkt/Angr',(r.p/N).toFixed(2),'Ball',(r.c/N).toFixed(2),'nach',(r.tp/r.c).toFixed(1)+'s','hängt',(r.h/N).toFixed(2),'Würfe',r.sh,'lay',r.lay,'drei',r.drei,'treffer',(r.mk/r.sh).toFixed(2),'bedrängt',(r.cs/r.sh).toFixed(2),JSON.stringify(r.w),'abgefangen',JSON.stringify(r.ab||{}),Object.entries(r.nei).map(([k,v])=>(k||'normal')+' '+(v[1]/v[0]).toFixed(2)).join(', ')); } }
