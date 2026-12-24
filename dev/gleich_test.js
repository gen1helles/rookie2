// Spielt sich Platzhirsch wie der Freiplatz? node dev/gleich_test.js (etwa 15 s, Fehler = Rückgabe 1)
// Teil 1: gleiche Lage, gleicher Zufall, gleiche Eingaben, die Gegner stehen still. Dann muss jeder Schritt in beiden Modi bis auf die letzte Stelle gleich sein: Laufen, Crossover, Pässe, Fangen, Mitspieler, Wurf, Breite des grünen Feldes, Ball, Körper, Rebounds, eigene Defense.
// Teil 2: Gegner in Bewegung. Ihr Tempo, ihre Pässe und die Dauer ihrer Würfe müssen in dem Bereich liegen, den es auf dem Freiplatz bei gleicher Stärke gibt.
// Eigen sein dürfen nur die Entscheidungen der Gegner, ihre Werte und die Regeln der Partie. Schlägt der Test an, ist ein Sonderwert in den Modus geraten: entfernen, nicht den Test ändern.
const S=require('../gegner.js'),{Sim,DT,dist,hyp,rimD,rand,STILE}=S,P=Sim.prototype,ZUFALL=Math.random;
const saat=n=>{ let a=n>>>0; Math.random=()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
// Vorteile, die nur Punkte, Quoten oder Köpfe der Gegner ändern: Mit ihnen muss alles genauso gleich sein. Die übrigen ändern ausdrücklich etwas (grünes Feld: givego, quick; Block: screen; Steal: pick; Rebound: glass)
const VOR=['heat','ankle','tough','poster','corner','dime','clamps','stops','poker','scout','spot','gun','runback']; let vor0=null;
// Gewollte Abweichung (Lukas, 24.12.): Mitspieler stellen von selbst Blöcke, Alley-oop. Für den Vergleich aus, alles andere muss gleich sein
S.KG.selbst={...S.KG.selbst,rate:0,lob:0};
const V=.5, W=(v=V)=>({lay:v,mid:v,drei:v,drib:v,pas:v,def:v,reb:v,ath:v});
const neu=(gn,def,v=V,st=5,stil='mann')=>new Sim({fluss:true,def,lvl:v,mlvl:v,st:{lay:v,mid:v,drei:v,drib:v,speed:v,pas:v,def:v,reb:v},...(gn?{gn:{A:[W(v),W(v),W(v)],B:[W(v),W(v),W(v)],st:{a:3,b:st},stil:{a:'mann',b:stil},mem:{},...(vor0?{vor:vor0}:{}),auto:0,lage:{m:0,g:0,ziel:15,lauf:{a:0,b:0}}}}:{})});
let fehler=0; const melde=(ok,t)=>{ console.log((ok?'gleich   ':'ANDERS   ')+t); if(!ok) fehler++; };

/* ---------- Teil 1 ---------- */
const steht=function(){ for(const p of this.team0) if(p!==this.hero){ p.vx*=.9; p.vz*=.9; } };
const F=['x','z','y','vx','vz','vy','a','stun','fall','land','act','hold'];
/* Beide Szenen von derselben Aufstellung aus. ein(s, Zeit) = Eingaben, vor(s) = Lage herrichten */
function paar(name,def,ein,vor,sek=5,n=12){
 let schlecht=''; for(let k=0;k<n&&!schlecht;k++){ const L=[0,1].map(gn=>{ saat(k+1); const s=neu(gn,def); s.wait=0; s.phase='live'; return s; }), [a,b]=L;
  // Aufstellung und innere Zufallswerte angleichen, nur die Gegner sind stillgelegt
  a.all.forEach((p,i)=>{ const q=b.all[i]; for(const f of F) q[f]=p[f]; q.seed=p.seed; if(p.spot) q.spot=[...p.spot]; q.pokeCd=p.pokeCd=99; q.man=p.man?b.all[a.all.indexOf(p.man)]:undefined; if(!p.man) delete q.man; }); b.cutAt=a.cutAt; b.ai={...a.ai}; Object.assign(b.ball,{x:a.ball.x,z:a.ball.z});
  for(const s of L){ s.team0=s.B; s.kgSiehtWurf=()=>{}; // die Gegner entscheiden nichts, auch nicht über ihren Sprung
   if(def){ s.lead=function(dt){ steht.call(this); if(this.H.shot) this.mateShot(this.H,dt); }; s.mates=function(dt){ for(const p of this.O) if(p!==this.H&&p.shot) this.mateShot(p,dt); steht.call(this); }; } else s.defense=steht; if(vor) vor(s,k); }
  const Z=L.map(s=>[]); L.forEach((s,j)=>{ saat(1000+k); for(let t=0;t<sek*120&&!(s.over&&s.deadT>.5);t++){ ein(s,t*DT,k); s.step(); const e=s.ev.filter(e=>!['zuruf','vorteil'].includes(e.type)).map(e=>[e.type,e.gr,e.res,e.c&&+e.c.toFixed(9),e.w&&+e.w.p.toFixed(12),e.w&&+e.w.g.toFixed(12)].join()).join(';'); s.ev.length=0; if(s.def!==def) break; const B=s.ball; if(B.st==='shot'&&B.by!==s.hero&&!def) break; Z[j].push([s.all.map(p=>F.map(f=>typeof p[f]==='number'?+p[f].toFixed(9):p[f]||0).join()).join('|'),B.st,[B.x,B.y,B.z,B.T||0].map(x=>x.toFixed(9)).join(),s.clock.toFixed(9),e].join('#')); } });
  const m=Math.max(Z[0].length,Z[1].length); for(let t=0;t<m;t++) if(Z[0][t]!==Z[1][t]){ const x=(Z[0][t]||'zu Ende').split('#'),y=(Z[1][t]||'zu Ende').split('#'); const i=x.findIndex((q,i)=>q!==y[i]); let w=[x[i],y[i]]; if(i===0){ const p=x[0].split('|'),q=y[0].split('|'),j=p.findIndex((v,j)=>v!==q[j]),g=p[j].split(','),h=q[j].split(','),l=g.findIndex((v,l)=>v!==h[l]); w=['Spieler '+j+' '+F[l]+' '+g[l],h[l]]; } schlecht=`Lauf ${k} nach ${(t*DT).toFixed(2)} s: Freiplatz ${w[0]}, Platzhirsch ${w[1]}`; break; } }
 saat(1); Math.random=ZUFALL; melde(!schlecht,name+(vor0?' (mit Vorteilen)':'')+(schlecht?'  '+schlecht:'')); }
const zick=(s,t)=>{ const w=Math.floor(t/.7)*2.1; s.inp={x:Math.sin(w),z:Math.cos(w),m:1}; }, halt=s=>{ s.inp={x:0,z:0,m:0}; };
const wirf=(s,ziel=.8)=>{ const h=s.hero; if(s.mine&&!h.shot&&!s.over&&!h.air) s.press(); if(h.shot&&!h.shot.done&&!h.shot.pend&&h.shot.mp>=ziel) s.release(); };
for(const v of [null,VOR]){ vor0=v;
paar('Laufen und Crossover',false,zick);
paar('Pass, Mitspieler, Rückpass',false,(s,t,k)=>{ if(t<.4) zick(s,t+k); else halt(s); if(s.mine&&t>.5&&s.raus===0&&Math.abs(t-1)<.005) s.pass(1+k%2); if(t>1.8&&t<1.81) s.pass(1+k%2); });
paar('Zuruf „Ball!“',false,(s,t,k)=>{ halt(s); if(Math.abs(t-.3)<.005) s.pass(1+k%2); if(t>1&&t<1.01) s.press(); if(t>1.1&&t<1.11) s.release(); });
for(const [n,x,z,m] of [['Dreier frei',0,6.75,0],['Dreier rechts außen',5.2,4.3,0],['Mitteldistanz',2,4,0],['Korbleger',1.5,3,1]]) paar('Wurf: '+n,false,(s,t,k)=>{ if(m) s.inp={x:-.44,z:-.9,m:1}; else halt(s); if(t>.3) wirf(s,.8+(k%5-2)*.006); },s=>{ s.hero.x=x; s.hero.z=z; });
paar('Wurf: Dreier bedrängt',false,(s,t,k)=>{ halt(s); if(t>.3) wirf(s,.8+(k%5-2)*.004); },(s,k)=>{ s.hero.x=0; s.hero.z=6.8; const d=s.D[0]; d.x=.1; d.z=6.8-.9-k*.1; });
paar('Fehlwurf und Rebound',false,(s,t)=>{ halt(s); if(t>.2) wirf(s,.55); if(s.ball.st==='loose'&&s.ball.vy<0&&!s.hero.air) s.press(); },s=>{ s.hero.x=0; s.hero.z=4; });
paar('Körper: durch den Gegner ziehen',false,(s,t)=>{ s.inp={x:0,z:-1,m:1}; },s=>{ s.hero.x=0; s.hero.z=6; s.D[0].x=.05; s.D[0].z=4; },2);
paar('Screen rufen',false,(s,t)=>{ halt(s); if(Math.abs(t-.2)<.005) s.screen(); if(t>1.4) s.inp={x:.7,z:-.7,m:1}; },null,3);
paar('Defense: Laufen, Steal, Sprung',true,(s,t)=>{ zick(s,t); if(Math.abs(t-.8)<.005||Math.abs(t-2.5)<.005) s.press(); });
paar('Defense: Block gegen einen Wurf',true,(s,t)=>{ halt(s); if(Math.abs(t-.3)<.005) s.wurf(s.H); if(Math.abs(t-.75)<.005) s.press(); },s=>{ s.H.x=0; s.H.z=4.5; s.hero.x=.1; s.hero.z=3.7; });
}
vor0=null;

/* ---------- Teil 2 ----------
   Nur die Gegner: Die eigenen Mitspieler und Lukas laufen durch denselben Code, das prüft Teil 1 */
Math.random=ZUFALL; const O=require('./bots.js').mk,D=require('./bots_def.js').mk;
const raus=s=>{ const h=s.hero,q=s.mine?s.rausZiel(h,DT):[0,6.8],l=hyp(q[0]-h.x,q[1]-h.z); s.inp=l<.15?{x:0,z:0,m:0}:{x:(q[0]-h.x)/l,z:(q[1]-h.z)/l,m:1}; };
function mess(gn,n,st,stil){ const Z={},zu=(k,v)=>(Z[k]||(Z[k]=[])).push(v); for(let i=0;i<n;i++){ const s=neu(gn,i%2===1,.55,st,stil); s.phase='live'; let o=O('klug+',.02),d=D('klug'),hat=null,tH=0; while(!s.over&&s.t<60){ s.def?d(s):s.raus?raus(s):o(s); s.step(); const B=s.ball;
  for(const e of s.ev){ if(e.type==='pass'&&B.from.team==='b'){ const T='Gegner'; zu(T+': Flug je Meter',B.T/dist(B.p0,B.p1)); zu(T+': Ball halten bis zum Pass',s.t-tH); } if(e.type==='oshot'&&e.m&&e.m.shot&&!e.m.shot.lob) zu('Gegner: Ausholen '+(e.lay?'am Korb':'von außen'),e.m.shot.t); if(e.type==='wechsel'){ o=O('klug+',.02); d=D('klug'); } } s.ev.length=0; if(B.holder!==hat){ hat=B.holder; tH=s.t; }
  if(s.phase==='live') for(const p of s.B){ if(p.air||p.shot||p.touch>0||p===s.H&&s.burst>0||p.k&&p.k.burst>0) continue; // Antritte kurz nach einem Crossover gibt es in beiden Modi, sie zählen hier nicht
   const v=hyp(p.vx,p.vz),art=s.D.includes(p)?'Defense':p===B.holder?'mit Ball':p.act==='cut'||p.k&&p.k.art==='cut'?'Schnitt zum Korb':p.act==='toScreen'||p.k&&p.k.art==='block'?'zum Screen':s.raus?'ohne Ball, Ball muss raus':'ohne Ball'; zu('Gegner: Tempo '+art,v); if(p!==B.holder&&!s.D.includes(p)) zu('Gegner: Anteil im Höchsttempo ohne Ball',v>4.9?1:0); }
  } } return Z; }
const mitt=a=>a.reduce((x,y)=>x+y,0)/a.length, ende=(a,von,bis)=>{ a.sort((x,y)=>x-y); const t=a.slice(Math.floor(a.length*von),Math.max(1,Math.ceil(a.length*bis))); return t.reduce((x,y)=>x+y,0)/t.length; };
/* Schnell heißt: das obere Ende, gemittelt, damit der Zufall wenig ausmacht. Langsamer oder ruhiger als der Freiplatz darf ein Gegner sein, hektischer nicht */
const frei=mess(0,140); for(const [st,stil] of [[1,'mann'],[3,'trappers'],[5,'runners']]){ const Y=mess(1,90,st,stil); for(const k of Object.keys(frei).sort()){ const a=frei[k],b=Y[k]; if(!b||a.length<20||b.length<15) continue; const zeit=/Flug|halten|Ausholen/.test(k),x=zeit?ende(a,.02,.2):ende(a,.9,.99),y=zeit?ende(b,.02,.2):ende(b,.9,.99),teil=/Anteil/.test(k),ok=teil?mitt(b)<mitt(a)*2+.01:zeit?y>x*.8-(/halten/.test(k)?.06:0):y<x*1.08; if(!ok||process.argv[2]) melde(ok,`Stufe ${st} ${stil}, ${k}: Freiplatz ${(teil?mitt(a):x).toFixed(2)}, Platzhirsch ${(teil?mitt(b):y).toFixed(2)}`); } }
console.log(fehler?fehler+' Abweichungen':'alles gleich'); process.exit(fehler?1:0);
