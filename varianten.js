(S=>{
'use strict';
/* So verteidigt der Gegner gegen Lukas (nur Halle, new Sim({vari})). Erweitert sim.js, läuft auch in Node. Erkennbar ist die Variante nur an der Haltung (d.hal):
   eng     'eng'      tief und dicht dran, Hände am Mann. Werfen ist schwer, dafür ist er leicht zu schlagen, und die anderen helfen später.
   sink    'sinkt'    aufrecht, drei Schritte weg, Arme breit. Der Weg zum Korb ist zu, der Wurf ist frei.
   doppel  'lauert'   ein zweiter Verteidiger geht tief wie ein Sprinter und rennt los. Dessen Mann ist frei.
   finte   'taeuscht' er kommt aufrecht mit ausgestrecktem Arm, dreht um und stellt sich in den Passweg. Allein weiterspielen ist richtig.
   Ohne vari verteidigt der Gegner wie im freien Spiel bisher. */
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick}=S;
/* eng: gap Abstand mal, cross Crossover wirken stärker, stun geschlagen ist er so viel länger, hilfe Sekunden später Hilfe. sink: gap Abstand [weit draußen, am Dreier, innen], raus so schnell kommt er beim Wurf heraus, hilfe früher und voll öfter Hilfe.
   doppel, finte: ab Sekunden mit Ball, bis es losgeht; haltung so lange sieht man es kommen; tempo Lauf; nah ab hier ist die Falle zu; still so kurz darf man darin stehen; bleibt so lange doppeln sie; schaut so lange braucht er nach dem Pass, bis er umdreht (schwach, stark); um so weit läuft die Finte; weg so lange steht er im Passweg.
   lieb: Anteil der Lieblingsvariante, takt: frühestens jeder fünfte Angriff mit echtem Doppeln, stern: so viel öfter gegen einen Star (0..1) */
const VAR={eng:{gap:.7,cross:1.5,hilfe:.14,stun:1.6},sink:{gap:[2.6,2.3,1.75],raus:.85,hilfe:-.12,voll:.3},doppel:{ab:[.4,1],haltung:.6,tempo:1.12,nah:1.25,still:.3,bleibt:2.6,schaut:[.6,.35]},finte:{ab:[.4,1],haltung:.6,tempo:1,um:.42,weg:1.5},lieb:.45,takt:5,stern:.5};
const ARTEN=['eng','sink','doppel','finte'];
/* Welche Variante kommt? lieb: Lieblingsvariante, her: Angriffe seit dem letzten echten Doppeln, stern: wie sehr Lukas ein Star ist */
function variWahl(lieb,her,stern=0){ const kann=her>=VAR.takt-1; let v=Math.random()<VAR.lieb?lieb:pick(ARTEN); if(kann&&v!=='doppel'&&Math.random()<VAR.stern*stern*.5) v='doppel'; return v==='doppel'&&!kann?'finte':v; }

Object.assign(Sim.prototype,{
 VAR,
 variGap(d,gap,r){ const r3=this.C.r3; if(this.vari==='eng') return gap*VAR.eng.gap; if(this.vari==='sink'&&r>3) return Math.max(gap,VAR.sink.gap[r>r3+1.2?0:r>r3-.3?1:2]); return gap; },
 /* Zweiter Verteidiger: auswählen und Ablauf. Der freie Mann wechselt von Mal zu Mal (zuletzt) */
 dpStep(D0,dt){
  const h=this.hero,V=VAR[this.vari],p=this.dp; this.falle=0;
  if(!p){ if(this.dpWar||this.over||this.phase!=='live'||!this.mine||h.shot||this.helper||rimD(h)<3.4) return; if((this.dpT=(this.dpT??rand(...V.ab))-dt)>0) return;
   const q=this.klug?{x:h.x*.5,z:h.z*.5}:h,w=this.D.filter(d=>d!==D0&&d.stun<=0&&!d.air&&d.man!==h).sort((a,c)=>dist(a,q)-dist(c,q)), k=w.filter(d=>d.man.i!==this.zuletzt).slice(0,2); const d=k.length?pick(k):w[0]; if(!d) return; this.dpWar=1; this.dp={d,t:0,ph:'da',z:0}; this.emit('doppel',{d,m:d.man,echt:this.vari==='doppel'}); return; }
  p.t+=dt; p.z+=dt; const g=dist(p.d,h);
  if(this.over||p.d.fall>0||p.d.man===h||this.ball.st==='shot'){ this.dp=null; return; }
  if(p.ph==='da'){ if(p.t>V.haltung){ p.ph='lauf'; p.z=0; } }
  else if(p.ph==='lauf'){ if(this.vari==='finte'){ if(p.z>V.um||g<1.9){ p.ph='weg'; p.z=0; } } else { if(!this.mine){ p.ph='zu'; p.z=0; } else if(g<V.nah){ this.falle=1; this.fallT=(this.fallT||0)+dt; } if(p.z>V.bleibt) this.dp=null; } }
  else if(p.ph==='zu'){ if(p.z>lerp(...V.schaut,this.lvl)) this.dp=null; } // Ball ist weg: kurz überrascht, dann zurück zum eigenen Mann
  else if(p.z>V.weg||!this.mine) this.dp=null;
 },
 /* Wohin er läuft. ps: Ziel, Tempo, Blick */
 dpVer(d,mx,dt){
  const p=this.dp,h=this.hero,m=d.man,V=VAR[this.vari],r=rimD(m)||1,zuH=Math.atan2(h.x-d.x,h.z-d.z); d.hal=d.stun>0?'':this.vari==='doppel'?'lauert':'taeuscht';
  if(p.ph==='da'){ return {tx:lerp(d.x,h.x,.12),tz:lerp(d.z,h.z,.12),mx:mx*.35,face:zuH}; }
  if(p.ph==='lauf'){ if(this.vari==='doppel'){ d.hands=dist(d,h)<1.6?1:0; this.poke(d,dt); const o=this.onBall,l=dist(o,h)||1; return {tx:h.x+h.vx*.18-(o.x-h.x)/l*.7,tz:h.z+h.vz*.18-(o.z-h.z)/l*.7,mx:mx*V.tempo,face:zuH}; } return {tx:h.x,tz:h.z,mx:mx*V.tempo,face:zuH}; }
  if(p.ph==='weg'){ d.hal=''; return {tx:lerp(m.x,h.x,.36)*(1-.2/r),tz:lerp(m.z,h.z,.36)*(1-.2/r),mx:mx*1.12,face:Math.atan2(this.ball.x-d.x,this.ball.z-d.z)}; }
  d.hal=''; return {tx:d.x,tz:d.z,mx:mx*.3,face:zuH};
 }
});
if(typeof module!=='undefined') module.exports={VAR,ARTEN,variWahl}; else Object.assign(window,{VAR,variWahl});
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp,pick});
