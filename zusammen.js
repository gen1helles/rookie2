'use strict';
/* Zusammenspiel in der Halle: Was alle ohne Ball tun, während einer dribbelt (vor allem Lukas). Erweitert Sim aus sim.js, läuft auch in Node.
   Güte q (0..1): eigenes Team wir.q, Gegner tq. Gute Teams bewegen sich öfter, stehen besser, ihre Blöcke halten, und der Ball läuft schneller zum freien Mann.
   art   kommt  Der Center stellt Lukas von selbst einen Screen (wie auf Knopfdruck)
         block  Einer stellt sich dem Verteidiger eines Mitspielers in den Weg, der läuft daran vorbei zum freien Platz
         geist  Einer kommt wie zum Screen, dreht ab und läuft an die Dreierlinie
         schnitt Wer in seinem Rücken Platz hat, startet zum Korb (gern für den Alley-oop) */
(S=>{
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick}=S;
/* erst: Sekunden bis zur ersten Aktion, takt: Abstand danach [q schwach, q stark]. wahl: Gewichte. nur: so weit draußen muss der Ballführer sein, ruhe: höchstens so schnell für einen Screen. wer: so oft höchstens je Angriff ein eigener Screen.
   haengt: Chance und Dauer, dass ein Verteidiger am Block hängen bleibt. steht, dauer: So lange steht der Block höchstens, so lange darf alles dauern.
   frei: Freilaufen: alle x Sekunden, um so viel Meter versetzt, beim Zug zum Korb weiter. zurueck: Chance auf den schnellen Rückpass, wenn Lukas zum Korb schneidet; zieht: Chance, dass er am herausstürzenden Verteidiger vorbeizieht; weiter: Extrapass zum freieren Mann */
const ZS={erst:[.75,.15],takt:[2.2,.95],wahl:{kommt:.72,block:.32,geist:.12,schnitt:.2},nur:[4.8,10],ruhe:4.3,wer:2,haengt:{p:[.4,.85],t:[.45,.95]},steht:1.5,dauer:3.4,
 frei:{alle:[.9,.4],um:1.05,zug:1.7},zurueck:[.2,.8],zieht:[.05,.32],weiter:[.15,.75],plaetze:[[0,7.7],[2.7,7.1],[-2.7,7.1]]};
const NULL=[0,0,0];

Object.assign(Sim.prototype,{
 zsNeu(){ this.zs={art:'',t:lerp(...ZS.erst,this.wir.q)+rand(0,.5),n:0,k:0,S:null,W:null}; },
 zsAus(){ const z=this.zs; if(z.S&&z.S.act==='steht'){ z.S.act='spot'; z.S.actT=0; } for(const p of [z.S,z.W]) if(p&&p.act==='lauf'){ p.act='spot'; p.actT=0; } z.art=''; z.S=z.W=null; },
 zsStep(dt){
  const z=this.zs,b=this.ball,H=this.H; if(this.over||this.phase!=='live') return;
  if(this.sz||this.ohne||this.blind||this.brk&&!this.brk.aus||this.pk||this.zug||b.st==='shot'||b.st==='loose'){ if(z.art) this.zsAus(); return; }
  if(z.art){ z.u+=dt; if(z.u>ZS.dauer||b.st==='pass'&&(b.to===z.S||b.to===z.W)&&b.to.act!=='lauf') this.zsAus(); return; }
  if((z.t-=dt)>0) return; const r=rimD(H),sp=hyp(H.vx,H.vz),q=this.guete;
  if(b.holder!==H||H.shot||this.helper||r<ZS.nur[0]||r>ZS.nur[1]||this.clock<1.6){ z.t=.3; return; }
  z.t=lerp(...ZS.takt,q)*rand(.8,1.25); const W={...ZS.wahl}; if(this.def||this.scr||this.scrCd>0||z.k>=ZS.wer||sp>ZS.ruhe||r<this.C.r3-1.4||r>this.C.r3+2.6||this.clock<3||dist(this.onBall,H)>2.6||this.dp||this.O[2].act!=='spot') W.kommt=0; if(this.clock<3) W.block=0;
  let u=Math.random()*Object.values(W).reduce((a,c)=>a+c,0),k='schnitt'; for(const n in W) if((u-=W[n])<0){ k=n; break; }
  if(!this['zs_'+k]()) z.t=.4; },
 /* Mitspieler ohne Ball, die gerade nichts vorhaben (nie Lukas) */
 zsFreie(){ return this.O.filter(p=>p!==this.H&&p!==this.hero&&!p.shot&&p.act==='spot'&&p.i!==2); },
 zs_kommt(){ if(!this.screen(1)) return false; this.zs.k++; return true; },
 zs_schnitt(){ const H=this.H; let w=null,bv=.8; for(const m of this.zsFreie()){ const d=this.D.find(q=>q.man===m); if(!d||d===this.hero&&this.def) continue; const zx=m.x*.25,zz=1.1,frei=this.lane(m,{x:zx,z:zz}),v=Math.min(frei,1.4)+(dist(d,m)>2?.3:0)+(d.stun>0?.8:0)-(rimD(this.O[2])<2.4?.5:0); if(v>bv){ bv=v; w=m; } } if(!w) return false; w.act='cut'; w.actT=0; return true; },
 zs_geist(){ const H=this.H,z=this.zs,d=this.onBall,L=this.zsFreie().filter(p=>dist(p,H)<6.5&&dist(p,H)>2.4); if(!L.length||this.def&&d===this.hero) return false; const w=pick(L),s=Math.sign(w.x-H.x)||1,T=this.zsPlatz(w,3.4); if(!T) return false; Object.assign(z,{art:'geist',u:0,S:null,W:w,los:1,weg:[[d.x+s*1.15,d.z+.1],T]}); w.act='lauf'; return true; },
 zs_block(){ const z=this.zs,L=this.zsFreie(); L.sort(()=>Math.random()-.5);
  for(const w of L){ const dw=this.D.find(q=>q.man===w); if(!dw||dw.stun>0) continue; const T=this.zsPlatz(w,2.8); if(!T) continue; const c=this.O[2],S=c.act==='spot'&&!this.scr&&dist(c,dw)<6?c:L.find(p=>p!==w&&dist(p,dw)<5.5); if(!S) continue;
   const dx=T[0]-w.x,dz=T[1]-w.z,l=hyp(dx,dz)||1,ux=dx/l,uz=dz/l, px=dw.x+ux*.95,pz=dw.z+uz*.95, a=hyp(px,pz)||1; Object.assign(z,{art:'block',u:0,S,W:w,los:0,rub:0,x:clamp(px,.7-this.C.hw,this.C.hw-.7),z:Math.max(.6,pz),weg:[[px+px/a*.95,pz+pz/a*.95],T]}); S.act=w.act='lauf'; return true; }
  return false; },
 /* Freier Platz hinter der Linie für w: weit genug weg von allen anderen */
 zsPlatz(w,min){ const H=this.H; let bs=null,bv=0; for(const s of [...this.C.spots,...ZS.plaetze]){ const q={x:s[0],z:s[1]},l=dist(q,w); if(l<min||l>8||dist(q,H)<3.1) continue; let v=Math.min(dist(q,H),5)*.3+2-l*.16+Math.random()*.5; for(const p of this.O) if(p!==w&&p!==H&&hyp(p.spot[0]-s[0],p.spot[1]-s[1])<2.5) v-=9; for(const d of this.D) if(d.man!==w&&hyp(d.x-s[0],d.z-s[1])<1.6) v-=.5; if(v>bv){ bv=v; bs=s; } } return bs&&[bs[0],bs[1]]; },
 /* Laufwege. true = erledigt */
 zsLauf(m,dt,max){
  const z=this.zs,b=this.ball; if(m.act!=='lauf'&&m.act!=='steht'||b.st==='pass'&&b.to===m||b.holder===m) return false; const face=Math.atan2(b.x-m.x,b.z-m.z);
  if(m===z.S){ const e=hyp(z.x-m.x,z.z-m.z); if(m.act==='lauf'){ if(e<.35){ m.act='steht'; m.actT=0; z.los=1; } else if(m.actT>1.7){ this.zsAus(); return false; } this.steer(m,z.x,z.z,max*1.25,18,dt,6); const sp=hyp(m.vx,m.vz); this.turn(m,sp>1.6?Math.atan2(m.vx,m.vz):face,dt,10); return true; }
   m.vx=m.vz=0; const d=this.D.find(q=>q.man===z.W)||m; this.turn(m,Math.atan2(d.x-m.x,d.z-m.z),dt,9); if(m.actT>ZS.steht||!z.W||z.W.act!=='lauf'){ m.act='spot'; m.actT=.4; z.S=null; if(m.i===2&&Math.random()<.35+.4*this.guete&&rimD(this.O[2])>2.6){ m.act='cut'; m.actT=0; } } return true; }
  if(m!==z.W) return false;
  if(!z.los){ this.steer(m,m.spot[0]+Math.sin(this.t*5)*.35,m.spot[1],2.4,14,dt); this.turn(m,face,dt,8); return true; } // wartet, bis der Block steht
  const p=z.weg[0],e=hyp(p[0]-m.x,p[1]-m.z); if(z.art==='block'&&!z.rub&&z.S&&dist(m,z.S)<1.35) this.zsHaengt(m);
  if(e<(z.weg.length>1?.55:.3)){ if(z.weg.length>1) z.weg.shift(); else { m.spot=[p[0],p[1]]; m.act='spot'; m.actT=0; this.zsAus(); return true; } }
  this.steer(m,p[0],p[1],max*1.18,20,dt,z.weg.length>1?9:5); const sp=hyp(m.vx,m.vz); this.turn(m,sp>1.8&&e>1.2?Math.atan2(m.vx,m.vz):face,dt,10); return true; },
 zsHaengt(w){ const z=this.zs,d=this.D.find(q=>q.man===w); z.rub=1; if(!d||d.stun>0||d===this.hero||dist(d,z.S)>1.7) return; if(Math.random()<lerp(...ZS.haengt.p,this.guete)){ d.stun=lerp(...ZS.haengt.t,this.guete)*rand(.8,1.2); d.vx*=.25; d.vz*=.25; } },
 /* Freilaufen: kleiner Versatz zum Platz, damit die Passbahn offen ist und kein Verteidiger daneben steht. [x, z, eilig] */
 zsFrei(m,dt){
  const H=this.zug||this.H,b=this.ball,F=ZS.frei; if(this.over||this.sz||this.ohne||b.holder!==H||H===m||this.pk) return NULL; const f=m.fr||(m.fr=[0,0,0]); if((m.frT=(m.frT||0)-dt)>0) return f; m.frT=lerp(...F.alle,this.guete)*rand(.85,1.15);
  const zug=rimD(H)<this.C.r3-1&&!!(this.helper||hyp(H.vx,H.vz)>2.5),x=m.spot[0],z=m.spot[1],r=hyp(x,z)||1,drei=this.isThree({x,z}); let bv=-9; f[2]=zug&&this.helper&&this.helper.man===m?1:0; const um=zug?F.zug:F.um;
  for(const s of [0,1,-1]){ const a=s*um/r,c=Math.cos(a),n=Math.sin(a),q={x:clamp(x*c+z*n,.4-this.C.hw,this.C.hw-.4),z:Math.max(.4,z*c-x*n)}; if(drei&&!this.isThree(q)) continue; let g=3; for(const d of this.D) g=Math.min(g,dist(d,q)); let v=Math.min(this.lane(H,q),1.3)+g*.4-Math.abs(s)*.12; for(const p of this.O) if(p!==m&&dist(p,q)<2.2) v-=1; if(v>bv){ bv=v; f[0]=q.x-x; f[1]=q.z-z; } }
  return f; },
 /* Mitspieler hat gerade gefangen: Rückpass zum schneidenden Lukas, Zug am Verteidiger vorbei oder Extrapass. true = erledigt */
 zsBall(m,c,d){
  const h=this.H,q=this.guete; if(m.hold<.1||m.hold>1.2||this.call>0||this.clock<.9) return false; if(m.zsN!==this.passer||m.hold<.12){ m.zsN=this.passer; m.zr=Math.random(); m.zz=Math.random(); m.zw=Math.random(); }
  const rh=rimD(h),v=-(h.x*h.vx+h.z*h.vz)/(rh||1); if(m.zr<lerp(...ZS.zurueck,q)&&rh<5&&rh>1&&v>1.8&&!this.nein(m)&&this.contest(h)<.5&&this.lane(m,h)>.55){ this.throwTo(m,h); return true; }
  if(m.i!==2&&m.zz<lerp(...ZS.zieht,q)+(this.stl(m).dreh?.25:0)&&d>4.6&&d<this.C.r3+1&&c>.2&&this.clock>3){ const g=this.D.find(e=>e.man===m); if(g){ const l=dist(g,m)||1,zu=-((g.x-m.x)*g.vx+(g.z-m.z)*g.vz)/l; if(l<2.4&&zu>2){ const sg=Math.sign((m.x-g.x)*m.z-(m.z-g.z)*m.x)||(Math.random()<.5?1:-1); m.dr={t:0,denk:.2,art:'bleibt',sg,x:m.x,z:m.z,um:1,px:m.z/d*sg,pz:-m.x/d*sg}; m.side=sg; return true; } } }
  if(c>.33&&m.zw<lerp(...ZS.weiter,q)&&m.hold>.2){ const w=this.freier(.72,m); if(w&&w!==h){ this.throwTo(m,w); return true; } }
  return false; }
});
Object.defineProperty(Sim.prototype,'guete',{configurable:true,get(){ return this.def?this.tq:this.wir.q; }}); // Güte des Teams, das gerade angreift
const X={ZS}; if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp,pick});
