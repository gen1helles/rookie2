// Testspieler nach echten Testdaten: freund (141 Spiele, 125–16) und lukas (23–4 in 1.4.0). Beide ziehen fast immer selbst. Benutzt von dev/karriere_test.js (ART freund, lukas), Angriffe einzeln: node dev/bots_stark.js 400 .75 freund,lukas (KLUG=.8 davor: kluge Gegner, LEG=1: Legende, VAR=doppel, ZONE=rein, ST='{"drei":.8}', ANT=0..1: So oft spielt er beim Doppeln den freien Mann an)
// j: Streuung des Daumens gegenüber dem gemessenen Wert (15 ms = so breit ist das Feld gemacht), re: Reaktionszeit, drei: Anteil Angriffe, in denen er den Dreier sucht, ab: so viele Meter Platz braucht er dafür (Stolpern des Gegners zählt mit), klau: greift beim Handwechsel zu, spring: springt beim echten Wurf, ant: spielt den freien Mann an, wenn gedoppelt wird
const {KN}=require('../klugnba.js').KLUGNBA,{Sim,DT,rimD,dist,hyp,clamp,rand}=require('../gegner.js');
const TYP={freund:{j:.0085,re:[.18,.26],drei:.52,ab:2.35,klau:.85,spring:.85,ant:.25,fake:.12},lukas:{j:.0125,re:[.24,.34],drei:.45,ab:2.35,klau:.62,spring:.7,ant:.35,fake:.06}};
const g=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return (u-3)/.707};
const go=(s,x,z,k=1)=>{ const h=s.hero,dx=x-h.x,dz=z-h.z,l=hyp(dx,dz); s.inp=l<.1?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m:Math.min(1,l*3)*k}; }, steh=s=>{ s.inp={x:0,z:0,m:0}; };
function off(art){ const Q={...TYP[art],...(process.env.ANT?{ant:+process.env.ANT}:{})},m={T:0,re:rand(...Q.re),drei:Math.random()<Q.drei,ant:Math.random()<Q.ant,n:0,d:Math.random()<.5?1:-1,sw:rand(.35,.6),sb:rand(.2,.9),sn:0,q:[]};
 const wirf=s=>{ if(m.hold||!s.mine||s.hero.shot||s.hero.reb) return; if(rimD(s.hero)>3.3) steh(s); s.press(); if(s.hero.shot){ m.hold=1; m.at=s.hero.shot.pt+g()*Q.j/s.hero.shot.fill; } };
 return s=>{ const h=s.hero,b=s.ball,d=rimD(h);
  if(m.hold){ if(!h.shot||h.shot.done) m.hold=0; else if(h.shot.mp>=Math.max(.32,m.at)){ s.release((m.at-h.shot.mp)*h.shot.fill); m.hold=0; } if(m.hold) return; } if(s.over) return steh(s); m.T+=DT;
  if(b.st==='loose'){ const l=s.land||b; go(s,l.x,l.z); if(m.rt==null) m.rt=.32+g()*.07; const y=b.y+b.vy*m.rt-4.9*m.rt*m.rt; if(b.vy-9.8*m.rt<0&&y<2.95&&hyp(l.x-h.x,l.z-h.z)<1.2&&!h.air){ m.rt=null; s.press(); s.release(); } return; }
  if(b.st==='shot') return go(s,h.x*.4,Math.max(1.6,h.z*.6)); if(!s.mine){ m.w=0; return b.st==='pass'&&b.to===h?steh(s):go(s,clamp(h.x,-5,5),6.9); }
  m.w=(m.w||0)+DT; const D=s.onBall,gd=dist(D,h)+Math.min(1,Math.max(0,D.stun)*2.2)+(D.fall>0?3:0),c=s.contest(h); m.q.push([gd,s.dp&&s.dp.ph==='lauf'&&s.vari==='doppel'||0]); const v=m.q[Math.max(0,m.q.length-1-Math.round(m.re/DT))]; if(m.w<m.re) return; // sieht alles mit Verzögerung
  if(m.ant&&v[1]){ const f=s.frei||s.dp&&s.dp.d.man; if(f&&s.lane(h,f)>.45){ m.ant=0; s.pass(s.A.indexOf(f)); return; } }
  const logo=s.mz('drei'),r3=s.C.r3,weit=logo?9.4:r3+.75; if(d>r3+.05&&d<weit&&v[0]>(m.drei?Q.ab:Q.ab+.5)&&gd>1.9) return wirf(s);
  if(s.clock<1.6) return d<3?wirf(s):wirf(s); const sp=hyp(h.vx,h.vz);
  if(d<2.75&&sp>2||d<1.9) return wirf(s);
  if(m.f){ if(m.T>m.f){ s.release(); m.f=0; } return; }
  // Er wackelt vor dem Verteidiger: Zug zur Seite, Richtungswechsel, wenn der mitläuft, dann zum Korb. Sucht er den Dreier, bleibt er dabei draußen
  if((m.sw-=DT)<=0&&m.n<(m.drei?5:2)){ m.d*=-1; m.n++; m.z=m.T; m.sw=m.n===1&&s.mz('drib')?rand(.24,.4):rand(.45,.75); if(s.scrCd<=0&&!s.scr&&m.n===1&&Math.random()<.15) s.screen(); }
  const frei=D.stun>0||m.n>=2&&m.T-m.z>.12;
  // Dreier: hart anziehen, zurückspringen (Stepback), aus dem frischen Abstand werfen
  if(m.drei&&!m.st&&d>r3-.6&&m.T>m.sb){ m.st=m.T+rand(.32,.5); m.sx=rand(-.35,.35); }
  if(m.st){ const t=m.T-m.st; if(t<0) return void(s.inp={x:-h.x/d+m.sx,z:-h.z/d,m:1}); if(t<.24) return void(s.inp={x:h.x/d,z:h.z/d,m:1}); if(t<.5&&h.mv&&d<weit) return wirf(s); if(t<.34) return steh(s); if(gd>2.1&&d>r3+.03) return wirf(s); m.st=0; m.sb=m.T+rand(.8,1.4); if(++m.sn>1) m.drei=false; }
  if(m.drei&&s.clock>4&&d>5){ const zx=clamp(h.x+m.d*2,-5.6,5.6); go(s,zx,Math.sqrt(Math.max(1,(r3+.35)**2-Math.min(zx*zx,36)))); return; }
  if(frei||d<4.5){ const u=1/(d||1); go(s,h.x*.35+m.d*(d>4?.6:.1),.4); return; } const l=hyp(m.d*.72-h.x*.06,1); s.inp={x:(m.d*.72-h.x*.06)/l,z:-.75/l,m:1}; }; }
/* Defense: bleibt vor dem Mann, greift nach dem Handwechsel zu, springt beim echten Wurf, geht in riskante Pässe */
function def(art){ const Q=TYP[art],m={q:[],p:0,r:0,re:rand(...Q.re)}; return s=>{ const h=s.hero,H=s.H,b=s.ball,w=s.shooter(),nah=b.holder===H&&dist(H,h)<1.42;
  m.q.push({x:h.man.x,z:h.man.z,vx:h.man.vx,vz:h.man.vz,wurf:w&&w.shot?1:0,echt:w&&w.shot&&w.y>.03?1:0,cut:s.cutT<.02&&nah?1:0,loose:b.st==='loose'?1:0}); const v=m.q[Math.max(0,m.q.length-1-Math.round(m.re/DT))]; m.p-=DT;
  if(v.loose&&b.st==='loose'){ const l=s.land||b; go(s,l.x,l.z); if(m.rt==null) m.rt=.32+g()*.07; const t=m.rt; if(!h.air&&b.vy-9.8*t<0&&b.y+b.vy*t-4.9*t*t<2.95&&hyp(l.x-h.x,l.z-h.z)<1.2) s.press(); return; }
  if(s.rz||b.st==='pass'&&b.riskant){ m.r+=DT; if(m.r>m.re+.05){ const a=s.rz?s.rz.p:b.p0,c=s.rz?s.rz.w:b.p1,dx=c.x-a.x,dz=c.z-a.z,u=clamp(((h.x-a.x)*dx+(h.z-a.z)*dz)/(dx*dx+dz*dz)+.05,.35,.9); go(s,a.x+dx*u,a.z+dz*u); if(b.st==='pass'&&hyp(b.x-h.x,b.z-h.z)<1.5) s.press(); return; } } else m.r=0;
  const px=v.x+v.vx*m.re*.8,pz=v.z+v.vz*m.re*.8,r=hyp(px,pz)||1,k=v.wurf?.75:1.05; go(s,px*(1-k/r),pz*(1-k/r)); if(m.p>0) return; const jetzt=()=>{ m.p=.5; s.press(); };
  if(v.echt){ if(m.sp==null) m.sp=Math.random()<Q.spring; if(m.sp&&s.knopf==='block') jetzt(); } else m.sp=null; if(v.cut&&s.knopf==='steal'&&Math.random()<Q.klau) jetzt(); }; }
module.exports={off,def,TYP};
if(require.main===module){ const {variWahl}=require('../varianten.js'),N=+process.argv[2]||400,lvl=+(process.argv[3]||.7),E=process.env,ST={lay:.95,mid:.82,drei:.92,drib:.9,speed:.85,pas:.8,def:.85,reb:.75,...JSON.parse(E.ST||'{}')},f=v=>v.toFixed(2),pz=(a,b)=>Math.round(100*a/Math.max(1,b))+'%';
 for(const n of (process.argv[4]||'freund,lukas').split(',')){ const Z={},w={},D={n:0,p:0,mein:0,foul:0,griff:0}; let mp=0,mm=0;
  for(let i=0;i<N;i++){ const KL=E.KLUG?{q:+E.KLUG,allein:1,nah:+(E.NAH||.5),drei:+(E.DREI||.5),klau:1}:null,va=E.VAR||(E.ZONE?'':KL&&Math.random()<KN.doppel*KL.q?'doppel':variWahl('eng',i%5,1)),s=new Sim({ort:'halle',n:5,lvl,st:ST,knick:1,vari:va,zone:E.ZONE,klug:KL,leg:+E.LEG||0,wir:{q:.5}}),b=off(n); s.phase='live'; let k=0; while(k++<120*30&&!s.over){ b(s); s.step(); for(const e of s.ev){ if(e.type==='shot'){ const q=e.art?'Dunk':e.lay?'Korbleger':e.three?'Dreier':'Mid',v=w[q]||(w[q]=[0,0,0,0]); v[0]++; v[1]+=e.made?1:0; v[2]+=e.gr==='perfekt'?1:0; v[3]+=e.c>.6?1:0; } if(e.type==='mshot'){ mp++; mm+=e.made?1:0; } } s.ev.length=0; }
   const o=s.over||{why:'haengt'},P=(o.pts||0)+(o.ft||0)*.8,q=Z[va||'zone']||(Z[va||'zone']=[0,0,{}]); q[0]++; q[1]+=P; q[2][o.why]=(q[2][o.why]||0)+1; }
  for(let i=0;i<N;i++){ const s=new Sim({ort:'halle',n:5,def:true,lvl,st:ST,star:{i:1,f:0,m:0},klug:E.KLUG?{q:+E.KLUG,allein:0,nah:0,drei:0,klau:+(E.KLAU||1)}:null,leg:+E.LEG||0}),b=def(n); s.phase='live'; let k=0; while(k++<120*30&&!s.over){ b(s); s.step(); for(const e of s.ev){ if((e.type==='steal'&&e.d||e.type==='block'&&e.by)===s.hero) D.mein++; if(e.type==='reach') D.griff++; if(e.type==='foul'&&e.by===s.hero) D.foul++; } s.ev.length=0; } const o=s.over||{}; D.n++; D.p+=(o.pts||0)+(o.ft||0)*.75+(o.why==='foul'&&!o.ft?.9:0); }
  const T=Object.values(Z).reduce((a,q)=>[a[0]+q[0],a[1]+q[1]],[0,0]); console.log(n,'Angriff',f(T[1]/T[0]),'|',Object.entries(Z).map(([k,q])=>k+' '+f(q[1]/q[0])+' ('+q[0]+') '+Object.entries(q[2]).map(([a,b])=>a+b).join(' ')).join(' | '));
  console.log('  Würfe',Object.entries(w).map(([k,v])=>`${k} ${v[0]}: ${pz(v[1],v[0])}, perfekt ${pz(v[2],v[0])}, eng ${pz(v[3],v[0])}`).join(' | '),'| Mitspieler',mm+'/'+mp,'| Defense: zugelassen',f(D.p/D.n),'Ballgewinne ich',pz(D.mein,D.n),'Griffe',f(D.griff/D.n),'Fouls',f(D.foul/D.n)); } }
