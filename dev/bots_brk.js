// Fastbreak: Welche Entscheidung ist gegen welches Verhalten am besten? node dev/bots_brk.js [Anzahl] [Gegner 0..1] [Lage] (Lagen gleichzeitig starten geht schneller). Spalten: Punkte je Angriff für Sprint, Pass, Pump Fake, Wurf aus der Mitte, Haken, und für einen Spieler, der Haltung und Weg liest.
const {Sim,DT,rimD,dist,hyp}=require('../gegner.js'),{FB}=require('../fastbreak.js'),N=+process.argv[2]||300,LVL=+(process.argv[3]||.4);
const g=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return (u-3)/.707};
const go=(s,x,z,m=1)=>{const h=s.hero,dx=x-h.x,dz=z-h.z,l=hyp(dx,dz);s.inp=l<.1?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m};};
function mk(name){ const m={T:0,wahl:name}, wurf=s=>{ if(m.hold||!s.mine||s.hero.shot) return; s.press(); if(s.hero.shot){ m.hold=1; m.at=s.hero.shot.pt+g()*.025/s.hero.shot.fill; } }, rel=s=>{ const q=s.hero.shot; if(m.hold&&(!q||q.done)) m.hold=0; if(m.hold&&q.mp>=Math.max(.32,m.at)){ s.release((m.at-q.mp)*q.fill); m.hold=0; } };
 const frei=s=>s.brk.M.map(p=>[s.openness(p),p]).sort((a,b)=>b[0]-a[0])[0];
 const P={
  sprint(s){ rimD(s.hero)<2.7?wurf(s):go(s,s.hero.x*.4,.7); },
  pass(s){ const h=s.hero,d=rimD(h),f=!m.p&&d<5.6&&s.brk.M.length?frei(s):null; if(f&&(f[0]>.45||d<3.6)){ m.p=1; s.pass(f[1].i); return; } if(s.brk.art==='eins'&&!m.p&&d<5&&(m.w=(m.w||0)+DT)<1.1){ s.inp={x:0,z:0,m:0}; return; } P.sprint(s); },
  fake(s){ const h=s.hero,d=rimD(h); if(!m.f&&d<3.7){ m.f=1; s.press(); m.r=m.T+.14; return; } if(m.r&&m.T>m.r){ s.release(); m.r=0; } if(m.r) return; P.sprint(s); },
  mitte(s){ rimD(s.hero)<4.4?(s.inp={x:0,z:0,m:0},(m.w=(m.w||0)+DT)>.12&&wurf(s)):go(s,s.hero.x*.4,.7); },
  haken(s){ const h=s.hero,d=s.brk.V[0]; if(!m.s) m.s=h.x>0?-1:1; if(d&&h.z>d.z-.6&&dist(h,d)<3.6) return go(s,h.x+m.s*2.2,h.z-1.6); P.sprint(s); },
  locken(s){ P.pass(s); } };
 /* Liest: entscheidet nach dem, was der Verteidiger zeigt, mit 0,2 s Verzögerung */
 const lies=s=>{ const d=s.brk.V[0]; if(!d) return 'sprint'; if(s.brk.art==='jagd') return d.hal==='lauert'?'fake':'sprint'; return {eng:s.brk.art==='eins'?'haken':'pass',sinkt:s.brk.art==='eins'?'pass':'sprint',taeuscht:'sprint',lauert:'fake'}[d.hal]||'sprint'; };
 return s=>{ m.T+=DT; rel(s); if(m.hold||s.over) return; if(s.brk.aus||!s.mine){ if(!s.mine) return go(s,s.hero.x*.4,1.5); return P.sprint(s); } let n=name; if(name==='liest'){ if(!m.f&&!m.p&&(m.c=(m.c||0)+DT)>.2){ m.c=0; m.wahl=lies(s); } n=m.wahl==='liest'?'sprint':m.wahl; } P[n](s); }; }
if(require.main===module){ const A=['sprint','pass','fake','mitte','haken','liest'],ges={}; if(!process.argv[4]||process.argv[4]==='allein') console.log('Lage'.padEnd(16),A.map(a=>a.padStart(7)).join(''));
 for(const [art,ga] of FB.wahl) if(!process.argv[4]||process.argv[4]===art) for(const [typ,gt] of FB.typen[art]){ const Z=A.map(a=>{ let p=0; for(let i=0;i<N;i++){ const s=new Sim({ort:'halle',n:5,lvl:LVL,st:{lay:.55,mid:.55,speed:.55},brk:{art,typ}}),b=mk(a); let k=0; while(k++<120*20&&!s.over){ b(s); s.step(); s.ev.length=0; if(!isFinite(s.hero.x+s.ball.x)) throw 'NaN'; } p+=s.over?(s.over.pts||0)+(s.over.ft||0)*.75:0; } p/=N; ges[a]=(ges[a]||0)+p*ga*gt; return p; }); console.log((art+' '+typ).padEnd(16),Z.map(v=>v.toFixed(2).padStart(7)).join('')); }
 if(!process.argv[4]) console.log('gewichtet'.padEnd(16),A.map(a=>ges[a].toFixed(2).padStart(7)).join('')); }
module.exports={mk};
