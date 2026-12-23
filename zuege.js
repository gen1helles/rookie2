'use strict';
/* Spielzüge für fünf gegen fünf: Pässe, Blöcke, Cuts. Erweitert Sim aus sim.js.
   Der Gegner beginnt damit die meisten Angriffe (szGegner), das eigene Team, wenn es Lukas übersieht (szEigen in ohneball.js).
   Rollen: b führt den Ball, w steht auf der Ballseite außen, s auf der anderen Seite, e in der Ecke, c ist immer der Center O[2]. Wer welche Rolle spielt, wird ausgelost.
   Ein Zug ist eine Liste von Schritten. Klappt ein Pass nicht, weil jemand im Weg steht, geht es mit dem nächsten Schritt weiter. Danach spielt, wer den Ball hat, frei weiter (lead in gegner.js). */
(function(S){
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick,GEG}=S;
const SPZ={
 start:.4, solo:.35,                 // so oft beginnt der Ball bei Lukas' Mann; so oft davon ohne Spielzug, eins gegen eins
 meiner:{w:.4,s:.4,e:.2},            // sonst spielt sein Mann eine dieser Rollen
 uhr:[10,11.5],                             // so lange dauert ein Angriff des Gegners höchstens
 stern:.5, noch:.75,                 // so oft führt der Star den Ball, wenn er nicht Lukas' Mann ist; so oft hängen sehr gute Teams einen zweiten Zug an
 blick:.12, sieht:[.35,.85],         // so oft schaut der Ballführer, ob jemand ganz frei steht, und so oft sieht er ihn
 unten:[.55,.36],                     // so gedeckt darf der Empfänger unter dem Korb sein, gute Teams warten auf bessere Lagen
 bahn:.62, mut:.34, zu:.62           // Pass nur, wenn die Bahn so weit frei ist; am Ende des Schritts riskiert er mehr; so gedeckt darf der Empfänger sein
};
/* ort: Aufstellung für die rechte Seite (links gespiegelt). Schritt: weg = Laufwege, block = Block stellen, führt = Ballführer dribbelt dorthin, pass = an wen, ab/bis = Zeitfenster in Sekunden, nah = Pass unter den Korb, hand = Übergabe, dann:'zieh' = danach sofort zum Korb */
const ZUEGE={
 // Geben und gehen: Pass auf den Flügel, Schnitt zum Korb, sonst wandert der Ball auf die andere Seite
 geben:{ort:{b:[.5,8],w:[5.1,5],c:[-2.9,1.3],s:[-5.1,4.9],e:[-6.9,.8]},schritte:[{pass:'w',ab:.3,bis:1.5},{weg:{b:[.8,1.1]},pass:'b',ab:.45,bis:1.2,nah:1},{weg:{b:[6.8,.8],s:[-.6,7.5],e:[-5.3,4.5]},pass:'s',ab:.4,bis:1.5},{pass:'e',ab:.2,bis:.9}]},
 // Werfer: startet unter dem Korb, läuft eng am Block vorbei nach außen und bekommt den Ball zum Wurf
 werfer:{ort:{b:[-.8,8.1],w:[-5.3,4.6],c:[3.1,2.9],s:[1.1,1.2],e:[-6.9,.8]},schritte:[{fuehrt:[1.2,7.8],block:{c:[3.5,2.8]},ab:0,bis:.55},{weg:{s:[[3.9,1.5],[5.5,4.5]]},fuehrt:[1.7,7.7],pass:'s',ab:.55,bis:1.9},{weg:{c:[1.2,1.2]},pass:'c',ab:.25,bis:.8,nah:1}]},
 // Übergabe: Ball einmal hin und her, dann kommt der Flügel entgegen, nimmt den Ball aus der Hand und zieht. Der Passgeber steht im Weg.
 hand:{ort:{b:[1.2,8.1],w:[5.7,3.6],c:[-2.7,1.3],s:[-5.2,4.6],e:[-6.9,.8]},schritte:[{pass:'s',ab:.25,bis:1.2},{weg:{b:[.9,7.7]},pass:'b',ab:.3,bis:1.3},{fuehrt:[3.6,6.5],ab:0,bis:.8},{weg:{w:[3.5,7.1]},fuehrt:[3.8,6.3],pass:'w',ab:.1,bis:1.5,hand:1,dann:'zieh'}]},
 // Hinterlauf: Ball zum Center an die Freiwurflinie, der Flügel täuscht an und schneidet hinter seinem Verteidiger zum Korb, sonst holt sich der Aufbau den Ball zurück
 hinter:{ort:{b:[-.6,8.2],w:[5.3,4.6],c:[2.6,1.6],s:[-5.2,4.6],e:[-6.9,.8]},schritte:[{weg:{c:[1.6,5.1]},pass:'c',ab:.35,bis:1.5},{weg:{w:[[5.6,5.5],[1.1,1]]},pass:'w',ab:.65,bis:1.45,nah:1},{weg:{b:[.7,5.9],w:[6.7,.8]},pass:'b',ab:.15,bis:1.1,hand:1,dann:'zieh'},{pass:'s',ab:.1,bis:.8}]},
 // Hörner: Zwei stehen auf Höhe der Freiwurflinie. Der Center blockt für den Aufbau und rollt ab, der andere kommt nach oben und ist frei, wenn alle dem Center folgen
 hoerner:{ort:{b:[0,8.4],w:[-2.5,5.7],c:[2.5,5.7],s:[-6.9,.9],e:[6.9,.9]},schritte:[{fuehrt:[.3,8.2],block:{c:[1.2,6.9]},ab:0,bis:.5},{fuehrt:[2.9,7.2],ab:0,bis:.5},{weg:{c:[1.1,1.1],w:[-1.3,7.5]},pass:'c',ab:.3,bis:.85,nah:1},{pass:'w',ab:.1,bis:1},{weg:{s:[-.8,1.2],e:[6.3,3.4]},pass:'s',ab:.3,bis:1,nah:1},{pass:'e',ab:.1,bis:.7}]},
 // Treppe: Der Werfer läuft über zwei Blöcke hintereinander nach oben, der zweite Blocksteller startet danach zum Korb
 treppe:{ort:{b:[2.2,8],w:[-2.9,3.3],c:[-.9,4.6],s:[-5.5,1],e:[6.9,.9]},schritte:[{fuehrt:[2.9,7.5],block:{w:[-3.1,3],c:[-1.1,4.7]},ab:0,bis:.45},{weg:{s:[[-2.6,4.1],[-1,6],[.1,7.4]]},pass:'s',ab:.75,bis:2.1},{weg:{c:[.9,1.1],w:[-5.8,3.9]},pass:'c',ab:.3,bis:.9,nah:1},{pass:'e',ab:.1,bis:.7}]},
 // Kreuz: Ball auf den Flügel, unter dem Korb blockt ein Kleiner den Center frei und kommt danach selbst nach oben
 kreuz:{ort:{b:[.2,8.2],w:[5.4,4.6],c:[-2.7,1.3],s:[2.2,1.5],e:[-6.1,4]},schritte:[{pass:'w',ab:.25,bis:1.2},{block:{s:[-1.2,1.7]},ab:.2,bis:.6},{weg:{c:[[-.3,.75],[2.3,1.2]]},pass:'c',ab:.45,bis:1.3,nah:1},{weg:{s:[[-.6,4.4],[-.4,7.3]]},pass:'s',ab:.6,bis:1.7},{pass:'b',ab:.1,bis:.8}]},
 // Spanisch: Block für den Aufbau, der Center rollt ab, und hinter ihm blockt noch einer dessen Verteidiger und geht dann nach außen
 spanisch:{ort:{b:[-.2,8.4],w:[6.2,3.7],c:[1.4,6.6],s:[.3,4.3],e:[-6.3,2.8]},schritte:[{fuehrt:[0,8.2],block:{c:[1,6.8]},ab:0,bis:.4},{fuehrt:[2.8,7],block:{s:[1.2,5]},ab:0,bis:.5},{weg:{c:[.7,1.1]},pass:'c',ab:.35,bis:.95,nah:1},{weg:{s:[-.7,7.4]},pass:'s',ab:.35,bis:1.2},{pass:'w',ab:.1,bis:.8,dann:'zieh'}]}
};
const wahl=W=>{ let r=Math.random()*Object.values(W).reduce((a,b)=>a+b,0),k; for(k in W) if((r-=W[k])<0) return k; return k; };

Object.assign(Sim.prototype,{
 /* Start eines gegnerischen Angriffs: Wer hat den Ball, und welchen Zug laufen sie? */
 szGegner(){
  this.clock=lerp(...SPZ.uhr,this.tq); this.sz=null; const stern=this.star&&!this.star.kalt?this.O[this.star.i]:this.O.slice(1).find(p=>p.stil)||(this.O[0].stil?this.O[0]:null); const O=this.O,M=this.hero.man,ich=Math.random()<(this.istStar(M)?this.SP.start:SPZ.start); if(ich&&Math.random()<SPZ.solo) return; const s=Math.random()<.5?1:-1, Z={geben:1,werfer:1,hand:1,hinter:1,hoerner:1,treppe:1,kreuz:1,spanisch:1,...this.tm.spiel},ZS=this.stl(stern).zuege; for(const k in ZS) Z[k]=(Z[k]||0)+ZS[k]; const art=wahl(Z), rest=[O[0],O[1],O[3],O[4]].filter(p=>p!==M).sort(()=>Math.random()-.5), rolle={c:O[2]};
  rolle[ich?'b':wahl(SPZ.meiner)]=M; if(stern&&stern!==M&&stern.i!==2){ rest.splice(rest.indexOf(stern),1); const L=['b','s','w'].filter(r=>!rolle[r]); rolle[!rolle.b&&Math.random()<(this.istStar(stern)?this.SP.ball:SPZ.stern)?'b':L[L.length-1]]=stern; } for(const r of ['b','w','s','e']) if(!rolle[r]) rolle[r]=rest.pop();
  this.szBau(art,s,rolle); const ort=ZUEGE[art].ort; for(const r in rolle){ const p=rolle[r]; p.x=ort[r][0]*s+rand(-.25,.25); p.z=ort[r][1]+rand(-.2,.2); p.spot=[p.x,p.z]; }
  this.H=rolle.b; for(const d of this.D){ const p=d.man,r=rimD(p)||1,g=p===this.H?1.9:Math.min(1.5,r*.6); d.x=p.x-p.x/r*g; d.z=p.z-p.z/r*g; } Object.assign(this.ball,{st:'drib',holder:this.H,x:this.H.x,z:this.H.z}); this.ai.x=this.H.x; this.ai.z=this.H.z;
 },
 /* Zug des eigenen Teams aus dem laufenden Spiel heraus. Lukas bleibt außen vor. */
 szEigen(m){ const h=this.hero,A=this.O.filter(p=>p!==h&&p!==m&&p.i!==2),s=A[0].x>A[1].x?1:-1; this.szBau(pick(this.wir.q>.4?['geben','hinter','treppe','spanisch']:['geben','hinter']),s,{b:m,w:A[0],s:A[1],e:h,c:this.O[2]},1); },
 szBau(art,s,rolle,auf){ this.sz={art,s,rolle,i:-1,t:0,weg:new Map(),zu:null,q:null,blick:0,wartet:0,schluss:0,liste:auf?[{auf:1,ab:9,bis:.75},...ZUEGE[art].schritte]:ZUEGE[art].schritte}; },
 szPunkte(l){ const s=this.sz.s; return (Array.isArray(l[0])?l:[l]).map(q=>[q[0]*s,q[1]]); },
 szWeiter(){
  const z=this.sz,p=this.ball.holder,q=z.q=z.liste[++z.i]; z.t=0; z.zu=null; if(!q) return this.szNoch()||this.szEnde(); for(const o of this.O) if(o.szB&&!q.halt){ o.szB=0; if(o.act==='screen') o.act='spot'; }
  const L={...(q.auf?ZUEGE[z.art].ort:q.weg),...q.block}; for(const r in L){ const o=z.rolle[r]; if(o!==p&&!(o===this.hero&&!this.def)){ z.weg.set(o,this.szPunkte(L[r])); if(q.block&&q.block[r]) o.szB=1; } }
  if(q.fuehrt&&p===z.rolle.b) z.weg.set(p,this.szPunkte(q.fuehrt)); else z.weg.delete(p); if(q.pass){ const m=z.rolle[q.pass]; if(m===p||(m===this.hero&&!this.def)) return this.szWeiter(); z.zu=m; }
 },
 /* Einmal je Schritt der Logik: Zeitfenster, Pässe, Abschluss */
 szTick(dt){
  const z=this.sz,b=this.ball; if(!z||this.phase!=='live') return; if(this.over||b.st==='shot'||b.st==='loose'||this.clock<3){ this.szEnde(); return; } if(b.st==='pass') return;
  const p=b.holder,d=rimD(p),c=this.contest(p),big=p.i===2; if(z.wartet){ z.wartet=0; if(z.schluss||z.q&&z.q.dann){ this.szEnde(z.q&&!z.schluss&&z.q.dann); return; } this.szWeiter(); if(this.sz!==z) return; } else if(z.i<0) this.szWeiter();
  if(p.hold>.16&&(d<2.4&&c<.78||!big&&c<(this.isThree(p)?.46+this.dtmO.mut*.6:.14)&&d<this.C.r3+.9&&p.hold>.14)){ this.szEnde(); this.def?this.wurf(p):this.mateWurf(p,d,c); return; }
  if(this.star&&this.def&&this.spSolo(p)){ if(p!==this.H) this.neuerH(p); this.szEnde('zieh'); return; }
  z.t+=dt; const q=z.q; if((z.blick-=dt)<=0&&p.hold>.25){ z.blick=SPZ.blick; const m=this.szFrei(p); if(m){ z.schluss=1; this.szPass(p,m); return; } }
  if(z.zu&&z.t>q.ab){ const m=z.zu,l=this.lane(p,m),k=this.contest(m),spaet=z.t>q.ab+(q.bis-q.ab)*.65; if(q.hand?dist(p,m)<1.35:q.nah?rimD(m)<3.6&&l>.55&&k<lerp(...SPZ.unten,this.guete):l>SPZ.bahn&&k<SPZ.zu||spaet&&l>SPZ.mut&&Math.random()<dt*2.5){ this.szPass(p,m,q.hand); return; } }
  if(z.t>q.bis) this.szWeiter();
 },
 /* Steht jemand ganz frei? Wer seinen Mann stehen lässt, wird so bestraft. */
 szFrei(p){ const L=this.def?clamp(this.lvl*.6+this.tq*.4+(this.stl(p).auge||0),0,1):.25+.35*this.wir.q; for(const m of this.O){ if(m===p||m===this.hero&&!this.def||m.act==='screen') continue; const d=rimD(m); if(!(d<2.6||m.i!==2&&d<this.C.r3+.6)||this.contest(m)>.02||this.lane(p,m)<.9||this.openness(m)<.7) continue; if(Math.random()<lerp(...SPZ.sieht,L)*.6) return m; } return null; },
 /* Gute Teams hören nach dem ersten Zug nicht auf, solange noch Zeit ist */
 szNoch(){ const z=this.sz,p=this.ball.holder; if(!this.def||z.noch||this.clock<5.4||!p||p.i===2||!this.O.includes(p)||Math.random()>SPZ.noch*this.tq) return false; const A=this.O.filter(o=>o!==p&&o.i!==2).sort((a,c)=>c.x-a.x),s=p.x>=0?1:-1; if(s<0) A.reverse(); this.szBau(pick(['geben','hinter','treppe','spanisch'].filter(k=>k!==z.art)),s,{b:p,w:A[0],e:A[1],s:A[2],c:this.O[2]},1); this.sz.noch=1; this.szWeiter(); return true; },
 szPass(p,m,hand){ const b=this.ball; m.act='spot'; m.szB=0; if(p===this.H&&this.def) this.ai.t=0; this.throwTo(p,m); if(hand){ b.sicher=true; b.T=.18; b.bogen=.1; } this.sz.wartet=1; },
 /* Zug vorbei: Alle suchen sich freie Plätze, der Ballführer spielt weiter */
 szEnde(dann){
  const b=this.ball,p=b.holder; this.sz=null; for(const o of this.O){ o.szB=0; if(o===this.hero&&!this.def||o.shot) continue; if(o.act==='screen'&&o!==this.scr) o.act='spot'; o.actT=0; if(o!==this.H||!this.def) o.spot=o.i===2?[(this.H.x>0?-1:1)*3.1,1]:this.platz(o); } if(this.over||!p||!this.O.includes(p)||b.st==='shot') return;
  if(this.def){ if(p===this.H){ this.leadCatch(); this.ai.dur=rand(.1,.4)*this.tm.ruhe; if(dann==='zieh'||rimD(p)<4.4) this.zieh(dann==='zieh'); } return; }
  if(p.i!==2){ const sg=Math.random()<.5?1:-1,r=rimD(p)||1; p.dr={t:0,denk:.2,art:'bleibt',sg,x:p.x,z:p.z,um:1,px:p.z/r*sg,pz:-p.x/r*sg}; p.side=sg; }
 },
 /* Laufwege während des Zugs. true = erledigt */
 szLauf(p,dt){
  const z=this.sz,b=this.ball; if(!z||this.over||this.phase!=='live'||b.st==='shot'||b.st==='loose'||b.st==='pass'&&b.to===p) return false; const W=z.weg.get(p),ziel=W&&W[0]||p.spot,e=hyp(ziel[0]-p.x,ziel[1]-p.z),max=(this.def?lerp(...GEG.tempo,this.lvOf(p))*this.tm.tempo:4.9)*(p.i===2?.94:1), rim=Math.atan2(-p.x,-p.z);
  if(W&&e<(W.length>1?.5:.25)){ if(W.length>1) W.shift(); else { z.weg.delete(p); p.spot=[ziel[0],ziel[1]]; if(p.szB) p.act='screen'; } }
  if(p===b.holder){ p.hold=(p.hold||0)+dt; const h=p===this.H; if(!W) p.spot=[p.x,p.z]; this.still=Math.min(this.still,.35); this.steer(p,ziel[0],ziel[1],W?max*.72:1,16,dt,4); this.turn(p,rim,dt,9); if(h&&this.def&&(this.ai.hw-=dt)<=0){ this.ai.hw=rand(.7,1.3); this.side*=-1; this.cutT=0; this.emit('dreh'); } return true; }
  if(p.act==='screen'){ p.vx=p.vz=0; this.turn(p,Math.atan2(b.x-p.x,b.z-p.z),dt,8); return true; }
  if(!W) p.actT=0; this.steer(p,ziel[0],ziel[1],max*(W?1.02:.7),19,dt,W&&W.length>1?9:5); const sp=hyp(p.vx,p.vz); this.turn(p,sp>1.8?Math.atan2(p.vx,p.vz):Math.atan2(b.x-p.x,b.z-p.z),dt,10); return true;
 },
 /* Neuer Ballführer: Wer beim Gegner den Ball bekommt, darf alles (außer dem Center) */
 neuerH(m){ if(m===this.H||m.i===2) return; const a=this.H; this.H=m; this.hist.length=0; m.act='spot'; a.act='spot'; a.actT=0; if(this.scr&&!this.sz) this.endScr(this.scr); if(!this.sz) a.spot=this.platz(a); this.cutT=9; this.ai.cuts=0; }
});
Object.defineProperty(Sim.prototype,'dtmO',{configurable:true,get(){ return this.def?this.tm:S.TM0; }}); // Stil des Teams, das angreift
if(typeof module!=='undefined') module.exports={SPZ,ZUEGE};
})(typeof module!=='undefined'?{...require('./sim.js'),GEG:require('./gegner.js').GEG}:{Sim,rimD,dist,hyp,clamp,rand,lerp,pick,TM0,GEG:window.GEG});
