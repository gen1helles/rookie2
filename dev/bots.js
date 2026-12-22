// Testspieler für die Simulation (nur Entwicklung). VAR=eng|sink|doppel|finte|mix: Defense-Variante, BRK=allein|jagd|eins|zwei|drei: Fastbreak (Bots lauf, laufpass), ST='{"drib":.92}': Werte, beides nur mit N=5. Gegnerteam wählen: TEAM=rain node dev/bots.js 300. Halle: N=5 davor
const {Sim,DT,rimD,dist,hyp,clamp,rand}=require('../gegner.js'), {TEAMS}=require('../gegner.js'), {variWahl}=require('../varianten.js'), STW=JSON.parse(process.env.ST||'{}'), TM=(TEAMS.find(t=>t.id===process.env.TEAM)||TEAMS[0]).tm, FELD=process.env.N>3?{ort:'halle',n:+process.env.N}:{};
const g=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return (u-3)/.707};
const go=(s,x,z)=>{const h=s.hero,dx=x-h.x,dz=z-h.z,l=hyp(dx,dz);s.inp=l<.1?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m:1}};
function mk(name,jit){ const m={T:0}, spring=name.endsWith('+'); if(spring) name=name.slice(0,-1); // „+“ = nutzt den Rebound-Knopf
 const shootNow=s=>{ if(!m.hold&&s.mine&&!s.hero.shot&&!s.hero.reb){ s.inp={x:0,z:0,m:0}; s.press(); if(s.hero.shot){m.hold=1; m.at=s.hero.shot.pt+g()*jit/s.hero.shot.fill;} } };
 const rel=s=>{ if(m.hold&&(!s.hero.shot||s.hero.shot.done)) m.hold=0; if(m.hold&&s.hero.shot.mp>=Math.max(.32,m.at)){ s.release((m.at-s.hero.shot.mp)*s.hero.shot.fill); m.hold=0; } };
 const P={
  sofort(s){ if(rimD(s.hero)>6.6) go(s,s.hero.x*.9,6.2); else shootNow(s); },
  gerade(s){ if(rimD(s.hero)>2.6) go(s,0,.6); else shootNow(s); },
  cross(s){ const h=s.hero; if(m.dir==null){m.dir=h.x>0?-1:1;m.sw=.55} m.T+=DT; if(m.T<m.sw) s.inp={x:m.dir*.8,z:-.6,m:1}; else { if(!m.f){m.f=1;m.sg=-m.dir} const d=rimD(h); if(s.contest(h)<.12&&d<7.2&&m.T>m.sw+.3&&d>3.2) return shootNow(s); if(d<2.7) return shootNow(s); if(m.T<m.sw+.35) s.inp={x:m.sg*.85,z:-.5,m:1}; else go(s,m.sg*.5,.6); } },
  klug(s){ const h=s.hero,d=rimD(h),c=s.contest(h); m.T+=DT; if(!s.mine){ go(s,h.x*.9,Math.min(h.z,5.6)); return; }
    for(let i=1;i<s.n;i++){ const a=s.A[i]; if(s.openness(a)>.8&&(rimD(a)<2.4||(m.T>1.5&&c>.3))&&s.t>(m.pt||0)){ m.pt=s.t+.6; s.pass(i); return; } }
    if(c<.15&&d<6.9&&m.T>.8) return shootNow(s); if(d<2.6) return shootNow(s);
    if(!m.sc&&m.T>.25){ m.sc=1; s.screen(); }
    const S=s.A[2]; if(S.act==='toScreen'&&m.T<2.2){ s.inp={x:0,z:0,m:0}; return; } if(S.act==='screen'){ const sx=S.x+Math.sign(S.x-s.B[0].x||1)*.9; go(s,sx,S.z-.6); return; }
    m.c=(m.c||0)-DT; if(m.c<=0){ m.c=rand(.4,.8); m.d=-(m.d||1);} s.inp={x:.75*m.d-h.x*.08,z:-.6,m:1}; const l=hyp(s.inp.x,s.inp.z); s.inp.x/=l; s.inp.z/=l; },
  wartet(s){ if(!m.da&&s.mine){ go(s,s.hero.x,6.3); if(s.hero.z<6.5) m.da=1; return; } m.w=(m.w||0)+DT; if(m.w<1.4&&s.mine){ s.inp={x:0,z:0,m:0}; return; } P.dish(s); },
  dish(s){ const h=s.hero,d=rimD(h); m.T+=DT; if(!s.mine){ go(s,0,5); return; } if(s.helper&&!m.p){ m.w=(m.w||0)+DT; if(m.w>.2){ m.p=1; s.pass(s.helper.man.i); return; } } if(d<2.4) return shootNow(s); if(!m.dir) m.dir=h.x>0?-1:1; if(m.T<.5) s.inp={x:m.dir*.8,z:-.6,m:1}; else go(s,-m.dir*.6,.6); },
  roll(s){ const h=s.hero,d=rimD(h),S=s.A[2]; m.T+=DT; if(!s.mine){ go(s,0,5.5); return; } if(!m.sc){ if(rimD(h)>7) go(s,h.x,6.6); else { m.sc=1; s.press; s.screen(); } return; } if(S.act==='toScreen'){ s.inp={x:0,z:0,m:0}; return; } if(S.act==='screen'){ m.sg=S.sg; go(s,S.x+(S.x-s.B[0].x)*1.3,S.z-.5); return; } if(S.act==='roll'&&S.actT>.35&&s.openness(S)>.6&&!m.p){ m.p=1; s.pass(2); return; } if(s.contest(h)<.15&&d<6.9&&d>3||d<2.4) return shootNow(s); go(s,h.x*.5,.8); },
  // Eigener Screen: abspielen, Screen stellen, danach zum Korb abrollen (pick) oder an die Dreierlinie zurück (pop)
  pick(s,pop){ const h=s.hero,d=rimD(h),k=s.pk; m.T+=DT; if(s.mine){ if(!m.p){ if(m.T<.3) return go(s,h.x,6.6); let w=0,bd=99; for(const i of s.n>3?[1,3,4]:[1,2]){ const q=dist(s.A[i],h); if(q<bd&&s.lane(h,s.A[i])>.7){ bd=q; w=i; } } if(w){ m.p=1; s.pass(w); s.screen(); } return; } if((s.contest(h)<.2&&d<7.1)||d<2.4) return shootNow(s); return go(s,h.x*.4,.7); }
    if(k){ if(!k.set) go(s,k.x,k.z); else { m.weg=s.t; if(k.st<(pop===2?1.25:pop===1?.55:.85)) s.inp={x:0,z:0,m:0}; else pop===1?go(s,h.x*1.6,h.z+3):go(s,Math.sign(h.x)*1.2,.9); } return; } if(m.weg&&s.t-m.weg<2.2) return pop===1&&d>6.6?go(s,h.x,h.z):pop===1?go(s,h.x*1.6,h.z+3):go(s,Math.sign(h.x)*1.2,.9); go(s,0,5.6); },
  pop(s){ P.pick(s,1); }, spaet(s){ P.pick(s,2); }, // spaet = bleibt länger stehen, bis beide Verteidiger am Ball sind
  // Fastbreak: allein zum Korb, laufpass gibt ab, wenn der Verteidiger auf ihn geht, lauffake täuscht vor dem Ring
  lauf(s){ const h=s.hero,d=rimD(h); if(!s.mine){ go(s,1,1.5); return; } if(d<2.7||(m.T+=DT)>7) return shootNow(s); go(s,h.x*.4,.7); },
  laufpass(s){ const B=s.brk,h=s.hero; if(!s.mine){ go(s,h.x*.4,1.5); return; } const Bm=B&&B.M&&B.M[0]; if(Bm&&!m.p&&B.V[0]&&B.V[0].wo==='ball'&&(m.w=(m.w||0)+DT)>.18){ m.p=1; s.pass(Bm.i); return; } P.lauf(s); },
  lauffake(s){ const h=s.hero,d=rimD(h); m.T+=DT; if(!m.f&&d<+(process.env.FD||3.3)){ m.f=1; s.press(); m.r=m.T+.14; return; } if(m.r&&m.T>m.r){ s.release(); m.r=0; m.g=m.T; } if(m.r) return; P.lauf(s); },
  // Doppeln: sofort zum freien Mann. frei wirft, sobald er frei ist, sonst Zug
  abgeber(s){ const d=s.dp&&s.dp.d,h=s.hero; if(s.mine&&d&&(m.w=(m.w||0)+DT)>+(process.env.W||.9)&&!m.p){ m.p=1; s.pass(d.man.i); return; } m.p?go(s,h.x>0?4:-4,5.4):s.inp=s.mine&&rimD(h)<6.4?{x:0,z:0,m:0}:{x:0,z:-.7,m:.7}; },
  frei(s){ const h=s.hero,d=rimD(h); m.T+=DT; if(!s.mine){ go(s,0,5.5); return; } if(d>7.05) return go(s,h.x*.8,6.2); if(s.contest(h)<.16) return shootNow(s); P.cross(s); },
  doppelt(s){ const h=s.hero; if(!s.mine) return go(s,0,5.5); if(rimD(h)<2.6||(s.contest(h)<.1&&rimD(h)<7&&m.T>.8)) return shootNow(s); m.T+=DT; if(m.dir==null) m.dir=h.x>0?-1:1; const z=m.T<.55?1:m.T<.85?-1:m.T<1.05?1:0; z?s.inp={x:m.dir*z*.85,z:-.52,m:1}:go(s,m.dir*.5,.6); },
  vorbei(s){ const h=s.hero; if(!s.mine) return go(s,0,5.5); if(rimD(h)<2.6) return shootNow(s); m.T+=DT; if(m.dir==null) m.dir=h.x>0?-1:1; m.T<.55?s.inp={x:m.dir*.8,z:-.6,m:1}:go(s,-m.dir*(m.T<.9?6:.6),m.T<.9?h.z-2:.6); },
  zweimal(s){ const h=s.hero; if(!s.mine) return go(s,0,5.5); if(rimD(h)<2.6) return shootNow(s); m.T+=DT; if(m.dir==null) m.dir=h.x>0?-1:1; const z=m.T<.55?1:m.T<.88?-1:m.T<1.2?1:0; z?s.inp={x:m.dir*z*.85,z:-.52,m:1}:go(s,m.dir*.5,.6); },
  weit(s){ const h=s.hero; if(!s.mine) return go(s,0,5.5); (m.T+=DT)>.2?shootNow(s):go(s,h.x,8.6); },
  fake(s){ const h=s.hero,d=rimD(h); m.T+=DT; if(d>6.4&&!m.f){ go(s,h.x,6.0); return; } if(!m.f){ m.f=1; s.press(); m.r=m.T+.14; return; } if(m.r&&m.T>m.r){ s.release(); m.r=0; m.g=m.T; } if(m.r) return; if(d<2.7||(s.contest(h)<.1&&m.T>m.g+.35)) return shootNow(s); go(s,(h.x>0?-1:1)*1.1,.8); }
 };
 // Rebound: zum Landepunkt laufen, abspringen, wenn der Ball in gut 0,3 s greifbar ist (mit Streuung)
 const reb=s=>{ const h=s.hero,b=s.ball,l=s.land||b; go(s,l.x,l.z); if(m.rt==null) m.rt=.32+g()*.09; const y=b.y+b.vy*m.rt-4.9*m.rt*m.rt; if(b.vy-9.8*m.rt<0&&y<2.95&&hyp(l.x-h.x,l.z-h.z)<1.2){ m.rt=null; s.press(); s.release(); } };
 return s=>{ rel(s); if(m.hold||s.over) return; if(spring&&s.ball.st==='loose'&&!s.hero.shot) reb(s); else P[name](s); };
}
module.exports={mk};
if(require.main===module){ const N=+process.argv[2]||1500, stufen=process.argv[3]?[+process.argv[3]]:[.3,.6], lay=+(process.argv[4]||.5); // node dev/bots.js Anzahl [Gegner 0..1] [Korbleger 0..1] [nur diese, z. B. klug,dish]
 for(const lvl of stufen) for(const n of process.argv[5]?process.argv[5].split(','):['sofort','gerade','gerade+','cross','fake','klug','klug+','dish','roll']){ const r={p:0,w:{},a:0,t:0,an:0,o:0,oj:0,du:0,df:0,gr:{}}; for(let i=0;i<N;i++){ const s=new Sim({...FELD,lvl,st:{lay,...STW},tm:TM,vari:process.env.VAR==='mix'?variWahl(process.env.LIEB||'eng',i%5,0):process.env.VAR,brk:process.env.BRK&&{art:process.env.BRK},zuletzt:i%4+1}),b=mk(n,+process.env.J||.02); s.phase='live'; let k=0; while(k++<120*25&&!s.over){ b(s); s.step(); for(const e of s.ev){ if(e.type==='cross'&&e.res==='ankle')r.an++; if(e.type==='oreb'){r.o++;if(e.jump)r.oj++;} if(e.type==='shot'&&e.art)e.made?r.du++:r.df++; if(e.type==='mshot'){r.ms=(r.ms||0)+1;if(s.zugT){r.zw=(r.zw||0)+1;r.zm=(r.zm||0)+e.made;e.lay?r.zl=(r.zl||0)+1:e.three?r.z3=(r.z3||0)+1:0;}r.mc=(r.mc||0)+e.c;r.mm=(r.mm||0)+e.made} if(e.type==='shot')r.gr[e.gr]=(r.gr[e.gr]||0)+1;} s.ev.length=0; if(!isFinite(s.hero.x)) throw 'NaN'; } if(!s.over) r.w.haengt=(r.w.haengt||0)+1; else { r.w[s.over.why]=(r.w[s.over.why]||0)+1; r.p+=(s.over.pts||0)+(s.over.ft||0)*.75; r.a+=s.over.ast?1:0; } r.t+=s.t; }
  console.log(lvl,n.padEnd(7),'Pkt/Angr',(r.p/N).toFixed(2),'t',(r.t/N).toFixed(1),'ast',r.a,'mate',(r.ms||0)+'/'+(r.mm||0)+' c'+(r.mc/r.ms).toFixed(2),'ankle',r.an,'oreb',r.o+'/'+r.oj,'dunk',r.du+'/'+(r.du+r.df),JSON.stringify(r.w),JSON.stringify(r.gr)); } }
