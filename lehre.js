(S=>{
'use strict';
/* Lernszenen: der Einstieg für neue Spieler und die Übungsszenen für neue Aktionen. new Sim({ort:'frei',n:3,lehre:{art,zeig,vers}}), nur auf dem Freiplatz. Erweitert sim.js, läuft auch in Node.
   Einstieg, je Szene eine Sache: laufen, werfen, cross, pass, def. Übung: euro, step, float, lob, dreh (moves.js) und die Markenzeichen drei, ball, nah (MZ).
   zeig 1: Der Computer macht es vor (bot). vers: wievielter Versuch, ab dem dritten wird geholfen. ok: Die Sache hat geklappt (gesetzt in lehreEv). ziel: Platz für den blauen Ring.
   Wer hier nichts zu tun hat, steht still, in den Übungen steht er weit draußen (park). Fouls, Ballverluste und die Shot Clock gibt es nur in der Defense-Szene. */
const {Sim,rimD,dist,hyp,clamp}=S;
/* h: Lukas, d: sein Verteidiger, m: der erste Mitspieler, jeweils [x,z]. lauf: Der Verteidiger bewegt sich normal, mit: der Mitspieler auch, leb: die anderen beiden Paare bewegen sich um ihren Platz, damit es wie ein Spiel aussieht */
const LEHRE={
 laufen:{h:[0,8.1],d:[4.4,6.6],ziel:[.3,2.1],leb:1}, werfen:{h:[0,4.7],d:[4.2,2.2],leb:1}, cross:{h:[0,7.6],d:[0,6],lauf:1,leb:1}, pass:{h:[1.2,7.4],d:[1,6],m:[-1.8,1.2],lauf:1,mit:1,leb:1}, def:{},
 euro:{h:[-1.6,7.2],d:[.1,1.15],zug:1}, float:{h:[1.6,8],d:[0,1.2],zug:1}, nah:{h:[1.4,7.4],d:[.1,1.2],zug:1}, step:{h:[0,8.2],d:[0,6.4],lauf:1,zug:1}, dreh:{h:[0,8.2],d:[0,6.4],lauf:1,zug:1}, ball:{h:[1.2,7.4],d:[1,5.9],lauf:1,zug:1}, drei:{h:[0,8.1],d:[4,3],zug:1}, lob:{h:[1.6,7.6],d:[5,6.8],m:[-5.2,3.7],mit:1,zug:1}
};
const FOLGE=['laufen','werfen','cross','pass','def'], NAH=3.05; // NAH: Ab hier zeigt die erste Szene den Wurf-Knopf

/* lern: Gilt hier nur die Lernszene? In der Defense-Szene ist alles echt. (Kein Object.assign, das würde die Getter sofort ausrechnen.) */
Object.defineProperties(Sim.prototype,{ lern:{get(){ return !!this.lehre&&!this.def; }}, uebung:{get(){ return !!this.lehre&&!!LEHRE[this.lehre.art].zug; }} });
Object.assign(Sim.prototype,{
 lehreReset(){ const l=this.lehre,a=LEHRE[l.art],h=this.hero,d=this.D[0],m=this.O[1],zu=(p,q)=>{ p.x=q[0]; p.z=q[1]; p.spot=[p.x,p.z]; p.a=Math.atan2(-p.x,-p.z); }; Object.assign(l,{t:0,ph:0,pt:0,ok:0,los:0,warte:.9,ziel:a.ziel||null}); if(this.def) return;
  zu(h,a.h); zu(d,a.d); d.a=Math.atan2(h.x-d.x,h.z-d.z); if(a.m){ zu(m,a.m); zu(this.D[1],[-5.6,4.6]); } this.ball.x=h.x; this.ball.z=h.z; this.cutAt=99;
  if(a.zug) for(const p of this.all) if(p!==h&&p!==d&&!(a.m&&p===m)){ p.park=1; p.x=60+p.i*3; p.z=60; p.spot=[p.x,p.z]; } if(l.art==='lob') this.phase='live'; },
 /* Vor jedem Schritt */
 lehreStep(dt){ const l=this.lehre,h=this.hero,b=this.ball; if(this.over) return;
  if(this.def){ const m=h.man,r=rimD(m)||1,k=Math.min(1.35,r*.5); l.ziel=this.shooter()||b.st==='shot'||b.st==='loose'||this.phase==='ready'?null:[m.x*(1-k/r),m.z*(1-k/r)]; return; }
  l.t+=dt; l.pt+=dt; this.clock=99; if(l.art==='laufen'&&(h.shot||rimD(h)<1.2)) l.ziel=null;
  if(l.art==='lob'&&this.mine&&!h.shot) this.lehreLob(dt); if(l.zeig) this.lehreBot(); if(b.st==='loose'&&b.t>.4) this.end('miss'); if(l.zeig&&l.t>9) this.end('miss'); },
 /* Alley-oop: Der Mitspieler läuft immer wieder zum Korb */
 lehreLob(dt){ const l=this.lehre,m=this.O[1]; if(m.act==='cut'||hyp(m.x-m.spot[0],m.z-m.spot[1])>.5) return; if((l.warte-=dt)>0) return; l.warte=1.1; m.act='cut'; m.actT=0; },
 /* Wer nichts zu tun hat, bleibt stehen. Mit leb pendelt er langsam um seinen Platz, der Verteidiger bleibt bei seinem Mann. */
 lehreLeb(p){ const l=this.lehre,q=p.lz0||(p.lz0=[p.x,p.z]),u=p.seed+l.t*.9,m=p.man; const x=m?q[0]+(m.x-(m.lz0||[m.x])[0])*.8:q[0]+Math.sin(u)*.75,z=m?q[1]+(m.z-(m.lz0||[0,m.z])[1])*.8:q[1]+Math.cos(u*.8)*.55; p.vx=clamp((x-p.x)*2.2,-1.5,1.5); p.vz=clamp((z-p.z)*2.2,-1.5,1.5); },
 lehreHalt(){ const a=LEHRE[this.lehre.art]; if(this.def||a.lauf&&a.mit&&this.over) return; for(const p of this.all) if(p.park||!this.over&&p!==this.hero&&!(p===this.D[0]&&a.lauf)&&!(p===this.O[1]&&a.mit)) a.leb&&p!==this.D[0]?this.lehreLeb(p):p.vx=p.vz=0; },
 lehreEv(type,e){ const l=this.lehre,k=l.art,h=this.hero; if(l.ok) return;
  if(type==='score'?(k==='laufen'||k==='werfen')&&e.by===h:type==='cross'?k==='cross'&&e.res==='ankle'||e.mv===k||k==='ball'&&e.doppel&&e.res!=='cut':type==='pass'?k==='pass':type==='move'?e.k===k&&e.p===h:type==='lob'?k==='lob'&&e.by===h:type==='shot'?k==='drei'&&e.logo||k==='nah'&&e.poster:type==='end'&&k==='def'){ l.ok=1; l.pt=0; } },
 /* Geht der Wurf in der Lernszene auf jeden Fall rein? ar: so weit daneben */
 lehreHilfe(s,ar){ const l=this.lehre; return this.lern&&(l.zeig||s.lay||(l.vers>1||l.ok)&&ar<.25); },
 /* Vormachen: setzt Joystick und Knopf wie ein Spieler */
 lehreBot(){ const l=this.lehre,h=this.hero,d=this.D[0],k=l.art,s=h.shot,r=rimD(h),v=hyp(this.lv.x,this.lv.z),g=dist(d,h), zu=(x,z)=>{ const a=x-h.x,c=z-h.z,q=hyp(a,c)||1; return {x:a/q,z:c/q,m:1}; }, ph=n=>{ l.ph=n; l.pt=0; }; this.inp={x:0,z:0,m:0};
  if(s){ if(!s.done&&!s.pend&&!s.auto&&s.mp>=.79) this.release(); return; } if(!this.mine||l.t<.9&&k!=='lob') return; const korb=zu(0,.3), wurf=()=>{ l.los=1; this.press(); };
  if(k==='drei'){ wurf(); return; }
  if(k==='lob'){ if(l.t>.5&&this.lobWahl(h,this.O[1])) this.pass(1); return; }
  if(k==='euro'||k==='nah'||k==='float'){ this.inp=korb; if(r<(k==='float'?4.3:2.95)&&v>2.6) wurf(); return; }
  if(l.ok){ if(k==='step'){ if(l.pt>.16) wurf(); return; } this.inp=korb; if(r<2.3) wurf(); return; }
  if(k==='step'){ if(l.ph){ this.inp={x:h.x/r,z:h.z/r,m:1}; if(l.pt>.9) ph(0); } else { this.inp=korb; if(v>3&&r<6.2&&g<2.1) ph(1); } return; }
  if(k==='dreh'){ const q=l.s||1; if(l.ph){ this.inp={x:h.z/r*q*.95-h.x/r*.2,z:-h.x/r*q*.95-h.z/r*.2,m:1}; if(l.pt>.35) ph(0); } else { this.inp=zu(d.x,d.z); if(r>7.4) this.inp=korb; if(g<1.26&&v>2.6&&r>2.2){ l.s=Math.random()<.5?1:-1; ph(1); } } return; }
  if(k==='ball'){ const q=l.ph%2?1:-1; this.inp={x:q*.94,z:-.34,m:1}; if(l.pt>(l.ph?.3:.42)) ph(l.ph+1); if(l.ph>5) ph(0); } }
});
const X={LEHRE,FOLGE,NAH}; if(typeof module!=='undefined') module.exports=X; else window.LEHRE={ART:LEHRE,FOLGE,NAH};
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp});
