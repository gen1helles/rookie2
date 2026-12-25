// Pässe im Fastbreak. Was machen Mitspieler aus der zweiten Reihe mit dem Ball: node dev/brk_pass_test.js 200 (Punkte dürfen nie klar über den besten Antworten aus bots_brk.js liegen, stehen bleiben muss bei 0 % sein)
// Kommt der gewischte Pass beim Gemeinten an (Streuung des Daumens 17 Grad, alt = nur die Richtung zählt): node dev/brk_pass_test.js 200 ziel
const {Sim,DT,rimD,hyp,clamp}=require('../gegner.js'); require('../fastbreak.js'); const N=+process.argv[2]||200;
if(process.argv[3]==='ziel'){
const T=require('../lib/three.min.js'),W=390,H=870,cam=new T.PerspectiveCamera(26,W/H,1,90),g=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return (u-3)/.707};
const proj=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(cam);return{x:(v.x+1)/2*W,y:(1-v.y)/2*H}};
for(const art of ['eins','zwei','drei','jagd']) for(const zs of [8,5]){ const S={vorn:[0,0,0],reihe:[0,0,0],erst:[0,0,0]}; let steh=0,k=0;
 for(let n=0;n<N;n++){ const s=new Sim({ort:'halle',n:5,lvl:.4,brk:{art}}); let cx=0,cz=s.hero.z-8.7,t=0; while(!s.over&&s.hero.z>zs&&t++<900){ s.inp={x:-s.hero.x*.05,z:-1,m:1}; s.step(); s.ev.length=0; const q=1-Math.exp(-DT*3.2),h=s.hero; cx+=(clamp(h.x*.62,-3,3)-cx)*q; cz+=(Math.max(clamp((h.z-6)*.16,-.8,.4),h.z-8.7)-cz)*q; }
  if(s.over||!s.mine||s.brk.aus) continue; k++; const vis=Math.max(22,13.2/cam.aspect),d=vis/(2*Math.tan(26*Math.PI/360)); cam.position.set(cx,.8+Math.sin(.98)*d,6.2+cz+Math.cos(.98)*d); cam.lookAt(cx,.8,6.2+cz); cam.updateMatrixWorld();
  const h=proj(s.hero.x,1,s.hero.z),M={}; for(let i=1;i<5;i++){ const q=proj(s.A[i].x,1.1,s.A[i].z); M[i]={x:clamp(q.x,30,W-30),y:q.y}; }
  for(let i=1;i<5;i++){ if(M[i].y>H-20) continue; const a=Math.atan2(M[i].y-h.y,M[i].x-h.x)+g()*.3,dx=Math.cos(a),dy=Math.sin(a); let b=1,bv=-9; for(let j=1;j<5;j++){ const l=Math.hypot(M[j].x-h.x,M[j].y-h.y)||1,v=((M[j].x-h.x)*dx+(M[j].y-h.y)*dy)/l; if(v>bv){bv=v;b=j;} } const mi=Math.min(...s.A.slice(1).filter(p=>!s.brk.M.includes(p)).map(p=>p.z)); const q=S[s.brk.M.includes(s.A[i])?'vorn':s.A[i].z===mi?'erst':'reihe']; q[0]++; q[1]+=b===i; q[2]+=s.brkZiel(M,h.x,h.y,dx,dy,H)===i; } }
 const f=q=>q[0]?`${q[0]}x alt ${(q[1]/q[0]*100).toFixed(0)} neu ${(q[2]/q[0]*100).toFixed(0)} %`:'-'; console.log(art,'z',zs,k,'| vorn',f(S.vorn),'| vorderster zweite Reihe',f(S.erst),'| Rest',f(S.reihe)); }
} else {
for(const art of ['eins','zwei','drei','jagd','allein']) for(const zs of [11,6]){ let k=0,pt=0,lang=0,st=0,ab=0,w={},ende={},hold=0;
 for(let n=0;n<N;n++){ const s=new Sim({ort:'halle',n:5,lvl:.4,st:{lay:.55,mid:.55,speed:.55},brk:{art}}); let t=0,p=0,steh=0,mx=0,back=0,m0=null,weg=0;
  while(!s.over&&t++<2400){ const h=s.hero; if(!p&&h.z<zs&&s.mine){ const L=s.O.filter(q=>q!==h&&!s.brk.M.includes(q)).sort((a,b)=>a.z-b.z); m0=L[0]; s.pass(m0.i); p=1; } s.inp=p?{x:0,z:h.z>3?-.6:0,m:h.z>3?.6:0}:{x:-h.x*.05,z:-1,m:1}; if(p&&s.mine){ back=1; if(rimD(h)<2.6&&!h.shot) s.press(); if(h.shot&&!h.shot.done&&h.shot.mp>=.79) s.release(0); if(!h.shot) s.inp={x:-h.x*.3,z:-1,m:1}; }
   s.step(); s.ev.length=0; const B0=s.ball.holder; for(const q of s.O) if(q.shot&&!q.shot.zz){ q.shot.zz=1; s.wer=(q===h?'ich':s.brk.M.includes(q)?'vorn':q===m0?'er':'andere')+(q.shot.lay?' nah':s.isThree(q)?' drei':' mitte'); } const b=B0; if(b&&b!==h&&b.team==='a'&&!b.shot){ if(hyp(b.vx,b.vz)<.8) steh+=DT; if(!b.w) b.w=0; } if(!isFinite(s.ball.x)) throw 'NaN'; }
  if(!p) continue; k++; pt+=s.over?.pts||0; st+=steh; if(steh>1.2) lang++; const e=s.over?s.over.why:'offen'; ende[e]=(ende[e]||0)+1; const a=w[s.wer]||(w[s.wer]=[0,0]); a[0]++; a[1]+=s.over?.pts||0; }
 console.log(art,'z',zs,k,'Punkte',(pt/k).toFixed(2),'steht im Mittel',(st/k).toFixed(2),'s, über 1,2 s:',(lang/k*100).toFixed(0)+'%',Object.entries(w).sort((a,b)=>b[1][0]-a[1][0]).slice(0,5).map(([k,v])=>k+' '+v[0]+'x '+(v[1]/v[0]).toFixed(2)).join(', ')); }
}
