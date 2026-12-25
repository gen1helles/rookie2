// Testspieler für die eigene Defense (Gegnerteam: TEAM=rain davor, Halle: N=5): node dev/bots_def.js Anzahl [Gegner 0..1] [nur diese, z. B. folgt,wild]
const {Sim,DT,rimD,dist,hyp,clamp,rand}=require('../gegner.js'), {TEAMS}=require('../gegner.js'), TM=(TEAMS.find(t=>t.id===process.env.TEAM)||TEAMS[0]).tm, FELD=process.env.N>3?{ort:'halle',n:+process.env.N}:{};
const REAKT=+(process.env.REAKT||.27); // Reaktionszeit eines Menschen in Sekunden
function mk(name){ const m={q:[],p:0};
 const go=(s,x,z)=>{ const h=s.hero,dx=x-h.x,dz=z-h.z,l=hyp(dx,dz); s.inp=l<.12?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m:Math.min(1,l*2.5)}; };
 const vor=(s,o,k)=>{ const r=hyp(o.x,o.z)||1; go(s,o.x*(1-k/r),o.z*(1-k/r)); };
 return s=>{ const h=s.hero,H=s.H,b=s.ball,w=s.shooter(); // Alles wird mit Verzögerung gesehen
  m.q.push({x:h.man.x,z:h.man.z,vx:h.man.vx,vz:h.man.vz,wurf:w&&w.shot?1:0,echt:w&&w.shot&&w.y>.03?1:0,cut:s.cutT<.1&&b.holder===H&&dist(H,h)<1.4?1:0,loose:b.st==='loose'}); const v=m.q[Math.max(0,m.q.length-1-Math.round(REAKT/DT))]; m.p-=DT;
  if(name==='steht'){ s.inp={x:0,z:0,m:0}; return; }
  if(name==='ball'){ go(s,b.x,b.z); return; }
  if(v.loose&&b.st==='loose'){ const l=s.land||b; go(s,l.x,l.z); const t=.32; if(name!=='folgt'&&!h.air&&b.vy-9.8*t<0&&b.y+b.vy*t-4.9*t*t<2.95&&hyp(l.x-h.x,l.z-h.z)<1.2) s.press(); return; }
  if(s.rz&&name!=='steht'){ const {p,w}=s.rz; m.r=(m.r||0)+DT; if(m.r>REAKT+(m.rz??(m.rz=Math.random()*.16))){ const dx=w.x-p.x,dz=w.z-p.z,u=clamp(((h.x-p.x)*dx+(h.z-p.z)*dz)/(dx*dx+dz*dz)+.05,.35,.9); go(s,p.x+dx*u,p.z+dz*u); return; } } else if(b.st==='pass'&&b.riskant&&name!=='steht'){ m.r=(m.r||0)+DT; if(m.r>REAKT+(m.rz??(m.rz=Math.random()*.16))){ const u=Math.min(.92,b.t/b.T+.2); go(s,b.p0.x+(b.p1.x-b.p0.x)*u,b.p0.z+(b.p1.z-b.p0.z)*u); if(name!=='folgt'&&hyp(b.x-h.x,b.z-h.z)<1.5) s.press(); return; } } else m.r=m.rz=null;
  vor(s,{x:v.x+v.vx*.12,z:v.z+v.vz*.12},v.wurf?.8:1.15);
  if(m.p>0) return; const jetzt=()=>{ m.p=.6; s.press(); };
  if(name==='springt'&&v.wurf) jetzt(); if(name==='klug'&&v.echt) jetzt(); if((name==='klug'||name==='klaut')&&v.cut&&Math.random()<.6) jetzt(); if(name==='wild'&&Math.random()<DT*2) jetzt(); }; }
module.exports={mk};
if(require.main===module){ const N=+process.argv[2]||400, stufen=process.argv[3]?[+process.argv[3]]:[.3,.6,.9];
 for(const lvl of stufen) for(const n of process.argv[4]?process.argv[4].split(','):['steht','ball','folgt','springt','klaut','wild','klug']){ const r={p:0,t:0,w:{},e:{},x:{},c:0,s:0,lay:0,drei:0,mate:0,mein:{}}; for(let i=0;i<N;i++){ const s=new Sim({...FELD,def:true,lvl,tm:TM}),bot=mk(n); s.phase='live'; let k=0; while(k++<120*30&&!s.over){ bot(s); s.step(); for(const e of s.ev){ r.e[e.type]=(r.e[e.type]||0)+1; if(e.type==='oshot'){ r.s++; r.c+=e.c; if(e.lay)r.lay++; if(e.three)r.drei++; if(e.m!==s.H)r.mate++; } if(e.type==='oppCross')r.x[e.res]=(r.x[e.res]||0)+1; if(e.type==='steal'&&e.d===s.hero)r.mein.steal=(r.mein.steal||0)+1; if(e.type==='block'&&e.by===s.hero)r.mein.block=(r.mein.block||0)+1; if(e.type==='end'&&e.by===s.hero)r.mein.reb=(r.mein.reb||0)+1; } s.ev.length=0; if(s.all.some(p=>!isFinite(p.x+p.z+p.y))) throw 'NaN'; }
   if(!s.over) r.w.haengt=(r.w.haengt||0)+1; else { r.w[s.over.why]=(r.w[s.over.why]||0)+1; let ft=s.over.ft||0; if(s.over.why==='foul'&&!ft){ if(Math.random()<.4) ft=2; else i--; } // Reach-In: Ball bleibt beim Gegner, im Bonus Freiwürfe
     r.p+=(s.over.pts||0)+ft*.7; } r.t+=s.t; }
  const e=r.e; console.log(lvl,n.padEnd(7),'Pkt',(r.p/N).toFixed(2),'t',(r.t/N).toFixed(1),'Würfe',r.s,'c',(r.c/r.s).toFixed(2),'lay',r.lay,'3er',r.drei,'mate',r.mate,'ich',JSON.stringify(r.mein),JSON.stringify(r.w),'block',e.block||0,'foul',e.foul||0,'fake',e.oppFake||0,'screen',e.screen||0,'oreb',e.oreb||0,'pass',e.pass||0,'help',e.help||0,JSON.stringify(r.x)); } }
