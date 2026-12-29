'use strict';
/* Der Gegner greift an, Lukas verteidigt (new Sim({def:true})). Erweitert Sim aus sim.js.
   Teil 1: eigene Defense (Steal, Block, Bewegung). Teil 2: Ballführer des Gegners. Teil 3: gegnerische Würfe. */
(function(S){
const {Sim,DT,rimD,dist,hyp,clamp,rand,lerp,pick,HANG}=S;
/* Stellwerte. Paare: [Gegner schwach, Gegner stark] */
const GEG={
 tempo:[4.35,5.4], acc:[19,26], ruhe:[1.05,.6],            // Lauftempo, Beschleunigung, Pause vor dem ersten Zug
 wurfT:[.82,.66], layT:[.5,.42], dreier:[.4,.5], zweier:[.51,.62], lay:[.86,.96], eng:.28, engLay:.42, // Wurfdauer, Quoten frei, Abzug bei voller Bedrängung
 zug:{drive:1,fake:.55,screen:.32,pass:.18,step:0},                 // Gewichte der Spielzüge
 stealGut:[.36,.2], stealSonst:[.03,.01], stealFenster:.34, stealWeite:1.45, // Steal: beim Handwechsel / sonst
 blockWeite:1.3, blockHoehe:.16, blockSpaet:-.25,
 reachFoul:[.2,.3],                                       // Foulchance beim ersten danebengegangenen Griff, Zuschlag je weiterem im selben Angriff
 blockFoul:[.3,.55], ft:[.55,.85]                           // Block verfehlt und Körperkontakt: von vorn / von hinten; Freiwurfquote
};
/* Gegnerteams. lieb = Lieblingsvariante in der Defense (varianten.js). Farben fürs Trikot, text fürs Menü, tm = Abweichungen vom neutralen Stil (Erklärung bei TM0 in sim.js). */
const TEAMS=[
 {id:'hooks',lieb:'eng',name:'Red Hooks',kurz:'HKS',text:'Können alles ein bisschen. Guter Einstieg.',jersey:0xff4657,shorts:0x4a1f4f,num:'#ffffff',tm:{}},
 {id:'rain',lieb:'sink',name:'Rainmakers',kurz:'RAIN',text:'Werfen Dreier, sobald sie Platz haben. Schwach unter dem Korb.',jersey:0x3f7bff,shorts:0xffffff,num:'#ffffff',tm:{spiel:{werfer:2,treppe:2.2,kreuz:.5},mut:.2,drei:.09,zwei:.02,lay:-.08,zug:{drive:.6,screen:.45,pass:.55,fake:.45,step:.75},reb:-.25,block:-.12,ring:-.2}},
 {id:'bull',lieb:'eng',name:'Bulldozers',kurz:'BULL',text:'Drücken zum Korb und holen Rebounds. Von draußen harmlos.',jersey:0xf6f4ff,shorts:0x22305c,num:'#22305c',tm:{spiel:{kreuz:2.2,hand:1.6,treppe:.4,werfer:.5},tempo:.98,mut:-.25,drei:-.14,zwei:-.05,lay:.02,kontakt:.35,kraft:.16,zug:{drive:1.7,fake:.4,pass:.06,screen:.22},cuts:.5,reb:.45,fuss:.97,foul:1.5}},
 {id:'pick',lieb:'doppel',name:'Pickpockets',kurz:'PICK',text:'Greifen ständig nach dem Ball und doppeln gern. Dann ist oft jemand frei.',jersey:0xff8a2b,shorts:0x26242e,num:'#26242e',tm:{spiel:{hinter:2.2,geben:1.6},poke:1.5,hand:.15,voll:.75,kurz:.2,rot:-.3,foul:1.3,biss:.12,drei:-.04,zwei:-.03}},
 {id:'fast',lieb:'finte',name:'Fast Lane',kurz:'FAST',text:'Schnell am Ball, viele Crossover. Klein, deshalb schwach am Brett.',jersey:0xff8fc7,shorts:0x4b1237,num:'#4b1237',tm:{spiel:{geben:2.2,hoerner:1.6,kreuz:.5},tempo:1.07,ruhe:.4,cuts:2.2,zug:{drive:1.2,fake:.3,screen:.12,pass:.3},fuss:1.05,reb:-.25,block:-.15,biss:.12,lay:.02}},
 {id:'wall',lieb:'sink',name:'Brick Wall',kurz:'WALL',text:'Verteidigen den Raum. Lass den Ball laufen. Langsame Beine.',jersey:0xa3adbd,shorts:0x23262e,num:'#23262e',tm:{spiel:{spanisch:2.2,hoerner:1.4,geben:.6},tempo:.95,ruhe:1.5,zug:{drive:.8,screen:.9,fake:.6,pass:.2},fuss:.93,voll:.3,kurz:.15,ring:.18,block:.1,biss:-.3,reb:.1,poke:.6}}
];
/* Schwierigkeit: Stärke des Gegners 0..99 */
const STUFEN=[['Rookie',10],['Profi',30],['All-Star',60],['Legende',90]];
const L2=(p,l)=>lerp(p[0],p[1],l);

Object.assign(Sim.prototype,{
 defReset(){ this.wait=.9; this.sperre=0; this.nah=0; this.halt=0; this.griffe=0; if(this.zufall) this.mlvl=clamp(rand(.1,.8)+this.wir.def,0,1); this.ai={st:'set',t:0,dur:(L2(GEG.ruhe,this.lvl)+rand(0,.6))*this.tm.ruhe,dir:1,x:rand(-1.6,1.6),z:rand(6.2,6.9)+this.C.r3-6.1,stop:0,cuts:0,hw:rand(.35,.8),geduld:.25,gelegt:0,mei:0,sah:0,zuege:0}; this.spReset(); if(this.n>3&&!this.ft) this.szGegner(); },

 /* ---------- 1. Eigene Defense ---------- */
 /* Gegner in der Wurfbewegung (auch Pump Fake) in Reichweite */
 shooter(){ const h=this.hero; let w=null,bd=2.7; for(const p of this.O){ const q=dist(p,h); if(((p.shot&&!p.shot.done)||p.fakeT>0||p.lobT&&p.air)&&q<bd){ bd=q; w=p; } } return w; },
 pressDef(){
  const h=this.hero; if(h.air||h.land>0||h.fall>0||h.stun>0||h.poke) return; const k=this.knopf;
  if(k==='reb') this.rebound();
  else if(k==='block'){ const w=this.shooter(),dx=w.x-h.x,dz=w.z-h.z,l=hyp(dx,dz)||1,v=clamp((l-.8)/.3,0,2.6); h.air=true; h.vy=3.2; h.y=.001; h.vx=dx/l*v; h.vz=dz/l*v; if(this.kon&&!this.kon.aus&&this.kon.lage==='jagd'){ h.vx+=w.vx*.85; h.vz+=w.vz*.85; } this.emit('bjump'); }
  else if(k==='steal'&&this.sperre<=0){ h.poke={t:.36}; this.sperre=.9; this.emit('reach'); }
 },
 steal(d){ const b=this.ball; b.holder=d; b.st='held'; this.H.shot=null; this.emit('steal',{d}); this.verloren('steal'); },
 /* Griff nach dem Ball: sicher ist er nur, wenn der Ball beim Handwechsel vor dem Körper ist. Daneben = kurz aus der Position. */
 griff(){
  const h=this.hero,b=this.ball,p=b.holder,l=this.lvl; if(!p||!this.O.includes(p)) return; const g=dist(p,h);
  if(g<GEG.stealWeite){ const offen=p===this.H&&this.cutT<GEG.stealFenster&&!p.shot, q=offen?L2(GEG.stealGut,l):L2(GEG.stealSonst,l)+(p===this.H?0:.08); if(Math.random()<q*(.6+.8*this.st.def)){ this.steal(h); return; } }
  if(g<GEG.stealWeite&&!this.lehre){ if(Math.random()<GEG.reachFoul[0]+GEG.reachFoul[1]*this.griffe++){ this.reachFoul(h); return; } }
  h.stun=.5; const k=g||1; h.vx=(p.x-h.x)/k*2.4; h.vz=(p.z-h.z)/k*2.4; this.emit('reachMiss');
  if(p===this.H&&!p.shot&&g<2) this.zieh(true);
 },
 heroDef(dt){
  if(this.hechtStep(dt)) return; const h=this.hero,I=this.inp,b=this.ball; this.sperre-=dt;
  if(h.poke){ h.poke.t+=dt; if(h.poke.t>=.42&&!h.poke.hit&&!this.over){ if(b.st!=='pass'){ h.poke.hit=1; this.griff(); } } if(h.poke.t>.62) h.poke=null; }
  // Wer ist mein Mann? Läuft man klar zu einem anderen, tauscht der Mitspieler mit.
  if(!this.over&&b.st!=='loose'&&b.st!=='shot'&&!this.tauschZu){ const c=this.O.reduce((a,p)=>dist(p,h)<dist(a,h)?p:a); this.nah=c!==h.man&&dist(c,h)<1.7&&dist(h.man,h)>2.5?this.nah+dt:0; if(this.nah>.35){ const o=this.D.find(d=>d.man===c); if(o&&o!==h){ o.man=h.man; h.man=c; } this.nah=0; } }
  const man=h.man, bx=b.x-h.x,bz=b.z-h.z, ziel=b.st==='loose'||b.st==='shot'||this.over?Math.atan2(bx,bz):Math.atan2(man.x-h.x,man.z-h.z), g=dist(man,h);
  if(h.air){ this.turn(h,ziel,dt,12); if(h.reb){ const f=1-Math.exp(-dt*1.6),m=(4.35+1.5*this.st.speed)*.5; h.vx+=(I.x*m-h.vx)*f; h.vz+=(I.z*m-h.vz)*f; } return; }
  let max=(4.35+1.5*this.st.speed)*1.05; if(h.touch>0) max*=.86; if(h.land>0) max*=.4; if(h.stun>0) max*=.12; if(this.over) max*=.5;
  let vx=I.x*max,vz=I.z*max;
  // Leichte Hilfe: Wer mitläuft, wird sanft auf die Linie zwischen Mann und Korb gezogen. Ohne Eingabe passiert nichts.
  if(I.m>.2&&!this.over&&h.stun<=0&&b.st!=='loose'&&g<3){ const r=rimD(man)||1,k=Math.min(1.15,r*.5),tx=man.x*(1-k/r)-h.x,tz=man.z*(1-k/r)-h.z,l=hyp(tx,tz); if(l>.05&&(tx*I.x+tz*I.z)/l>.1*I.m){ const q=Math.min(1.1,l*2)*I.m/l; vx+=tx*q; vz+=tz*q; const s=hyp(vx,vz); if(s>max*1.04){ vx*=max*1.04/s; vz*=max*1.04/s; } } }
  const k=1-Math.exp(-dt*(h.stun>0?6:15)); h.vx+=(vx-h.vx)*k; h.vz+=(vz-h.vz)*k; if(I.m===0&&hyp(h.vx,h.vz)<.12) h.vx=h.vz=0;
  const sp=hyp(h.vx,h.vz), frei=g>3.4&&sp>2.2; this.turn(h,frei?Math.atan2(h.vx,h.vz):ziel,dt,12);
 },
 /* Körper: Wer sauber vor dem Ballführer steht, hält ihn auf */
 koerper(a,c,dx,dz){
  if(c.shot&&c.shot.lay) return [1,0]; if(c===this.H&&a.stun>0) return [.85,.15]; if(a===this.hero&&this.hf&&!this.hf.aus&&this.steh<.1) return [.45,.55]; // Hilfe im Laufen hält ihn nur halb auf
  if(c===this.H&&this.led&&a.team!==c.team&&a.stun<=0){ const r=rimD(c)||1, vor=(dx*c.x+dz*c.z)/r; if(vor>.45){ if(a===this.hero&&this.halt<=0&&hyp(c.vx,c.vz)>2){ this.halt=1.2; this.emit('stopp'); } const k=this.tm.kraft+(this.stl(c).kraft||0); return [.2+k,.8-k]; } }
  return [.5,.5];
 },

 /* ---------- 2. Ballführer des Gegners ---------- */
 leadCatch(){ const a=this.ai; a.st='set'; a.t=0; a.dur=rand(.25,.7)*this.tm.ruhe; a.x=clamp(this.H.x,-5,5); a.z=clamp(this.H.z,2.5,this.C.r3+.9); a.stop=0; this.H.act='spot'; },
 lead(dt){
  const h=this.H,b=this.ball,L=this.lvOf(h),a=this.ai; a.t+=dt; this.halt-=dt; let max=L2(GEG.tempo,L)*this.tm.tempo; const acc=L2(GEG.acc,L),Y=this.stl(h);
  const sp=hyp(h.vx,h.vz); this.still=sp<1.1?this.still+dt:0;
  if(h.shot){ this.mateShot(h,dt); return; }
  const zuB=Math.atan2(b.x-h.x,b.z-h.z), rd=rimD(h)||1, ux=-h.x/rd, uz=-h.z/rd;
  if(b.st==='loose'&&!this.over){ const l=this.land||b; this.steer(h,l.x,l.z,max*(b.t<.3?.25:.85),13,dt); this.turn(h,zuB,dt); return; }
  if(this.over||b.st==='shot'){ this.steer(h,h.x,h.z,1,12,dt); this.turn(h,zuB,dt); return; }
  if(b.lob&&this.lobLauf(h,dt)) return;
  if(b.st==='pass'&&b.to===h){ this.steer(h,b.p1.x,b.p1.z,max*1.1,24,dt,7); this.turn(h,zuB,dt,12); return; }
  if(this.sz&&this.szLauf(h,dt)) return;
  if(this.raus&&b.holder===h){ a.weg=null; this.rausLead(dt); return; }
  if(b.holder!==h){ // ohne Ball: freien Platz an der Dreierlinie suchen
   if(!a.weg||a.t>1.6){ a.t=0; const s=Math.sign(h.x||1); a.weg=pick(this.n>3?[[s*1.4,7.4],[-s*1.4,7.4]]:[[s*4.6,4.9],[-s*2.4,6.5],[s*1.2,6.8]]); } this.steer(h,a.weg[0],a.weg[1],max*.85,15,dt); this.turn(h,sp>1.8?Math.atan2(h.vx,h.vz):zuB,dt,9); return; }
  a.weg=null; if(h.touch>0) max*=.74; if(this.burst>0) max*=1.17; if(h.fakeT>0) max*=.4;
  const d0=this.onBall,g=dist(d0,h),c=this.contest(h),rx=d0.x-h.x,rz=d0.z-h.z, eilig=this.clock<3.5;
  const lauf=(x,z,v)=>{ this.steer(h,h.x+x*2,h.z+z*2,v,acc,dt); this.turn(h,hyp(h.vx,h.vz)>1.2?Math.atan2(h.vx,h.vz):Math.atan2(ux,uz),dt,13); };
  // Frei gelassen: sofort werfen
  if(rd>2.6&&rd<this.C.r3+.75+(Y.weit||0)&&c<.14+(this.isThree(h)?this.tm.mut+(Y.mut||0)+(this.eile>0?.12:0)+(this.n>3?this.catchT<.9?.34:.08:0):0)&&h.fakeT<=0){ a.frei=(a.frei||0)+dt; if(a.frei>(this.n>3&&this.catchT<.9?.08:lerp(.3,.14,L))&&(this.isThree(h)||rd<5||eilig)){ this.wurf(h); return; } } else a.frei=0;
  if(eilig&&this.clock<1.1&&rd<8){ this.wurf(h); return; }
  if(a.st==='set'){
   const x=a.x+Math.sin(this.t*2.1+h.seed)*.7; this.steer(h,x,a.z,2.5,13,dt,3); this.turn(h,Math.atan2(ux,uz),dt,9);
   a.hw-=dt; if(a.hw<=0){ a.hw=rand(.7,1.35); this.side*=-1; this.cutT=0; this.emit('dreh'); }
   if(a.t>a.dur||eilig) this.waehle(d0,g,c,rd); return; }
  if(a.st==='screen'){ const s=this.O[2]; if(!this.scr||a.t>3||eilig){ this.zieh(); return; }
   if(s.act==='screen'){ const qx=s.x-d0.x,qz=s.z-d0.z,l=hyp(qx,qz)||1,tx=s.x+qx/l*1.05,tz=s.z+qz/l*1.05-.35,e=hyp(tx-h.x,tz-h.z); lauf((tx-h.x)/(e||1),(tz-h.z)/(e||1),max); if(e<.45||rd<rimD(s)+.1){ a.st='drive'; a.t=.6; a.dir=Math.sign(qx||1); a.roll=1; } }
   else { this.steer(h,h.x,h.z,1.2,16,dt); this.turn(h,Math.atan2(ux,uz),dt,9); a.hw-=dt; if(a.hw<=0){ a.hw=rand(.6,1); this.side*=-1; this.cutT=0; this.emit('dreh'); } } return; }
  // Step-Back: kurz weg vom Korb, dann der Dreier
  if(a.st==='step'){ this.steer(h,h.x-ux*2,h.z-uz*2,max*.8,acc*1.3,dt); this.turn(h,Math.atan2(ux,uz),dt,14); if(a.t>.26){ a.st='set'; a.t=0; this.wurf(h); } return; }
  // Zug zum Korb: erst schräg am Verteidiger vorbei, dann gerade
  const th=lerp(1.05,0,clamp((a.t-.18)/.5,0,1))*(rd>3?1:.3), px=-uz*a.dir,pz=ux*a.dir, dx=ux*Math.cos(th)+px*Math.sin(th),dz=uz*Math.cos(th)+pz*Math.sin(th); lauf(dx,dz,max);
  const vor=g<1.2&&d0.stun<=0&&!d0.air&&(rx*dx+rz*dz)/(g||1)>.55; a.stop=vor?a.stop+dt:Math.max(0,a.stop-dt*2);
  if(rd<2.35){ const m=this.freier(.6); if(c>.66&&m&&!a.gelegt&&Math.random()<.55){ this.abspiel(m); return; } a.gelegt=1; if(c<.7||a.stop>.22||a.t>1.6||eilig){ this.wurf(h); return; } }
  if(this.helper&&dist(this.helper,h)<2.5){ a.sah+=dt; if(a.sah>lerp(.32,.1,L)){ a.sah=-9; const m=this.freier(.5); if(m&&Math.random()<(this.istStar(h)?this.SP.pass:.72)){ this.abspiel(m); return; } } }
  if(this.steh>0&&this.n>3&&!this.gn&&h!==this.hero.man&&this.meidet()) return;
  if(a.roll){ const s=this.O[2]; if(s.act==='roll'&&s.actT>.3){ a.roll=0; if(this.openness(s)>.6&&Math.random()<.5){ this.abspiel(s); return; } } }
  // Verteidiger läuft zu weit mit: Crossover
  const com=(d0.vx*h.vx+d0.vz*h.vz)/(sp||1), quer=Math.abs(d0.vx*uz-d0.vz*ux);
  if(this.cutT>.55&&a.t>.22&&g<1.9&&sp>2.4&&rd>2.6&&quer>2.2&&com>1.4&&a.cuts<3&&Math.random()<dt*lerp(1.4,3.6,L)*this.tm.cuts*(Y.cuts||1)){ this.oppCut(d0,h,sp); return; }
  if(Y.mitte&&rd>2.7&&rd<this.C.r3-.5&&a.t>.3&&!a.zog){ a.zog=1; if(Math.random()<Y.mitte){ this.wurf(h); return; } } // lebt vom Wurf aus der Halbdistanz
  if(Y.float&&rd>2.5&&rd<4.4&&!a.flo&&this.helper&&dist(this.helper,h)<2.6){ a.flo=1; if(Math.random()<Y.float){ this.wurf(h,0,1); return; } }
  if(Y.dreh&&vor&&g<1.15&&a.cuts<3&&this.cutT>.5&&rd>2.2&&Math.random()<dt*7*Y.dreh){ this.oppDreh(d0,h); return; }
  if(a.stop>a.geduld){ a.stop=0; a.geduld=rand(.14,.32); const r=Math.random(), m=this.freier(this.n>3?.4:.55);
   const v5=this.n>3; if(r<.42*Math.min(1.4,this.tm.cuts*(Y.cuts||1))&&a.cuts<3&&this.cutT>.45) this.oppCut(d0,h,sp); else if(r<(this.istStar(h)?this.SP.halt:v5?.5:.62)&&rd<this.C.r3&&rd>2.4&&c<(this.istStar(h)?this.SP.mut:lerp(.72,.5,L))) this.wurf(h); else if(r<(v5?.92:.8)&&m) this.abspiel(m); else if(rd>3.2){ a.st='set'; a.t=0; a.dur=rand(.35,.8); a.x=clamp(h.x*1.15,-5,5); a.z=clamp(h.z+1.1,3,this.C.r3+.9); a.sah=0; } }
  if(a.t>2.6){ a.t=0; a.dir*=-1; }
 },
 freier(min,ohne){ let w=null,bv=min; for(const m of this.O){ if(m===this.H||m===ohne||m.act==='toScreen'||m.act==='screen'||m.act==='steht') continue; const v=this.openness(m); if(v>bv){ bv=v; w=m; } } return w; },
 abspiel(m){ if(m.act!=='spot') this.endScr(m); this.throwTo(this.H,m); this.ai.t=0; this.ai.sah=0; },
 /* Spielzug wählen. Dieselben Mittel, die der Spieler im Angriff hat. */
 waehle(d0,g,c,rd){
  const a=this.ai,Z={...GEG.zug,...this.tm.zug,...this.stl(this.H).zug},W=[['drive',Z.drive]]; a.zuege++;
  if(rd<this.C.r3+.7&&g<2.1) W.push(['fake',Z.fake]); if(!this.scr&&this.scrCd<=0&&this.clock>5) W.push(['screen',Z.screen]); const m=this.freier(.55); if(m) W.push(['pass',Z.pass*(a.zuege>1?2:1)*(this.istStar(this.H)?.5:1)]); if((Z.step||this.eile>0)&&this.isThree(this.H)&&rd<this.C.r3+.9+(this.stl(this.H).weit||0)) W.push(['step',Z.step+(this.eile>0?.8:0)]);
  let r=Math.random()*W.reduce((s,w)=>s+w[1],0),k='drive'; for(const w of W){ r-=w[1]; if(r<0){ k=w[0]; break; } }
  if(k==='pass') this.abspiel(m); else if(k==='fake') this.wurf(this.H,1); else if(k==='step'){ a.st='step'; a.t=0; this.side*=-1; this.cutT=0; this.emit('dreh'); } else if(k==='screen'&&this.screen()){ a.st='screen'; a.t=0; } else this.zieh();
 },
 /* Zum Korb, auf der Seite mit mehr Platz */
 zieh(schnell){ const a=this.ai,h=this.H,d=this.onBall,r=rimD(h)||1,ux=-h.x/r,uz=-h.z/r,off=((d.x-h.x)*-uz+(d.z-h.z)*ux)+(d.vx*-uz+d.vz*ux)*.22; a.dir=Math.abs(off)<.14?(Math.random()<.5?1:-1):-Math.sign(off); a.st='drive'; a.t=schnell?.3:0; a.stop=0; a.sah=0; a.gelegt=0; a.roll=0; a.zog=a.flo=0; a.geduld=rand(.14,.32); if(schnell) this.burst=.5; const s=a.dir>0?1:-1; if(s!==this.side){ this.side=s; } },
 oppCut(d,h,sp){
  const a=this.ai; this.side*=-1; this.cutT=0; this.burst=.34; a.dir*=-1; a.t=0; a.cuts++; this.emit('oppCross',{res:this.oppTritt(d,h,sp,a.cuts,this.lvOf(h)),d});
 },
 /* Tritt der Verteidiger d beim n-ten Crossover ins Leere? */
 oppTritt(d,h,sp,n,L){
  let res='cut';
  if(dist(d,h)<2.4&&d.stun<=0&&!d.air){ const com=(d.vx*h.vx+d.vz*h.vz)/(sp||1), q=clamp(com/3.8,0,1.1)*(.55+.6*L)*[1,.8,.6][Math.min(2,n-1)];
   if(com>1.1){ if(!this.ank&&com>3.6&&q>.72&&Math.random()<lerp(.03,.1,L)){ if(d===this.hero){ d.stun=d.fall=S.STURZ.ende; d.sturz={t:0,s:(d.vx*Math.cos(d.a)-d.vz*Math.sin(d.a))>0?-1:1}; d.vx*=.7; d.vz*=.7; } else { d.stun=1.2; d.fall=1.05; d.vx*=.5; d.vz*=.5; } res='ankle'; this.ank=1; } else if(q>.42+Math.random()*.5){ d.stun=.28; res='beat'; } } }
  return res;
 },

 /* ---------- 3. Gegnerische Würfe ---------- */
 /* Beim echten Wurf verlassen die Füße den Boden, beim Pump Fake nicht. */
 wurf(m,fk,flo){
  const d=rimD(m)||1,L=this.lvl,c=this.contest(m),lay=!fk&&!flo&&d<2.5; m.shot={t:0,T:L2(lay?GEG.layT:GEG.wurfT,L)*rand(.92,1.1)*(!lay&&!fk&&this.n>3&&this.catchT<.7?.85:1),lay,mate:1,fk:fk||0,mp:0,pt:.8,sx:m.x,sz:m.z,kurz:!lay&&!fk&&this.n>3&&this.catchT<.7}; const s=m.shot; if(flo){ s.float=1; s.T*=.72; this.emit('move',{k:'float',p:m}); }
  if(lay){ let r=.72; if(c<.4&&(m.i===2||Math.random()<.25+.5*L)){ s.dunk=m.i===2?'zwei':L>.6&&Math.random()<.4?'tomahawk':'eins'; s.T+=.06; r=.55; } s.tx=m.x/d*r; s.tz=Math.max(.12,m.z/d)*r;
   const e=this.stl(m).euro; if(e&&!s.dunk&&c>.3&&d>1.2&&Math.random()<e){ const w=this.onBall; s.px=-m.z/d; s.pz=m.x/d; s.euro=-Math.sign((w.x-m.x)*s.px+(w.z-m.z)*s.pz)||1; s.tx+=s.px*s.euro*.3; s.tz=Math.max(.1,s.tz+s.pz*s.euro*.3); s.T*=1.12; m.mv={k:'euro',t:0,T:s.T,s:s.euro}; this.emit('move',{k:'euro',p:m}); } }
 },
 mateDecide(m,c,d){
  const h=this.H,frei=this.contest(h)<.35&&this.lane(m,h)>.5; if(m.hold<.16) return;
  if(d<2.4&&c<.72||c<.3+this.tm.mut*.7&&d<this.C.r3+.8||this.clock<1){ this.wurf(m); return; }
  if(m.hold>.5&&(frei||m.hold>1)&&this.lane(m,h)>(this.n>3?.65:.45)){ this.throwTo(m,h); return; }
  if(this.n>3&&m.hold>.6){ const w=this.freier(.65,m); if(w){ this.throwTo(m,w); return; } }
  if(m.hold>(this.n>3?3.5:2.2)) this.wurf(m);
 },
 oppShot(m,dt){
  const s=m.shot,L=this.lvOf(m); s.t+=dt; this.turn(m,Math.atan2(-m.x,-m.z),dt,14);
  if(s.done){ const q=Math.max(0,this.t-s.rel-(s.hang||0)); m.y=Math.max(0,s.y0-q*q*5); m.vx*=.95; m.vz*=.95; if(q>.42&&m.y<=0) m.shot=null; return; }
  const u=clamp(s.t/s.T,0,1); s.mp=u*s.pt;
  if(s.fk){ m.vx*=.92; m.vz*=.92; if(u>=.56){ m.shot=null; m.fakeT=.15; this.emit('oppFake'); this.zieh(this.onBall.air||this.onBall.land>0); } return; }
  if(s.lay){ const e=s.euro?this.euroWeg(s,u)*.8:0; m.vx=(lerp(s.sx,s.tx,u)+(e?e*s.px:0)-m.x)*20; m.vz=(lerp(s.sz,s.tz,u)+(e?e*s.pz:0)-m.z)*20; m.y=(s.dunk?1:.6)*Math.sin(clamp((u-.3)/.7,0,1)*Math.PI/2); }
  else { m.vx*=.94; m.vz*=.94; m.y=this.ft?0:.46*Math.sin(clamp((u-.36)/.64,0,1)*Math.PI/2); }
  s.y0=m.y; if(s.t<s.T) return;
  const d=hyp(s.sx,s.sz),c=this.contest(m)*(this.kon&&!this.kon.aus?this.KO.druck[this.kon.lage]:this.hf&&this.hf.geholfen&&!this.hf.gab?this.HI.druck:1),three=!s.lay&&!this.ft&&this.isThree(m),rd=rimD(m)||1; let by=null;
  for(const q of this.D){ if(!q.air||q.reb||q.y<GEG.blockHoehe||(q===this.hero&&q.vy<GEG.blockSpaet)) continue; // zu früh gesprungen: schon auf dem Weg nach unten
   const g=dist(q,m); if(g>GEG.blockWeite) continue;
   const vor=((q.x-m.x)*-m.x+(q.z-m.z)*-m.z)/((g||1)*rd)>-.25; const ich=q===this.hero&&!(this.gn&&this.gn.auto); let k=ich?(g<1.05?.8:.5):c>.72?.05+.2*this.mlvl+(q.tr&&q.tr.block||0):0; const kb=ich?this.konBlock(g):null; if(kb!=null) k=kb; if(ich) k*=.75+.5*this.st.def; if(!vor&&kb==null) k*=.4; if(s.dunk) k*=.6; if(Math.random()<k){ by=q; break; } }
  s.done=1; s.rel=this.t; s.hang=0;
  if(by){ this.swat(m,s,by); return; }
  { const q=this.hero,g=dist(q,m); if(!this.ft&&!this.lehre&&this.D.includes(q)&&q.air&&!q.reb&&g<(this.kon&&!this.kon.aus?this.KO.foul:.95)){ const vor=((q.x-m.x)*-m.x+(q.z-m.z)*-m.z)/((g||1)*rd)>-.1; if(Math.random()<GEG.blockFoul[vor?0:1]) this.shootFoul(q,three,m); } this.kontakt(m,s.lay,three); }
  const S0=this.tm,Y=this.stl(m),N=this.star?this.SP:null,[qp,qe]=N?this.spQuote(m):[0,1],p=this.gn&&!this.ft?this.kgQuote(m,s,c,three,d):s.dunk&&c<.35?1:clamp(this.ft?L2(GEG.ft,this.def?L:this.mlvl):s.lay?L2(GEG.lay,L)+(this.kon&&!this.kon.aus?this.KO.plus[this.kon.lage]:0)+S0.lay+(Y.lay||0)+qp-c*(N?N.engLay:GEG.engLay)*qe*(1-S0.kontakt):L2(three?GEG.dreier:GEG.zweier,L)+(three?S0.drei+(Y.drei||0):S0.zwei+(Y.zwei||0))+qp-c*(N?N.eng:GEG.eng)*qe*(s.float?.6:1)-Math.max(0,d-this.C.r3-.5-(Y.weit||0))*.1-(this.nass&&!this.ft?.06:0),.02,.97), made=Math.random()<p;
  s.hang=s.dunk?(made?HANG[s.dunk]:.04):0; this.last={mate:1,opp:1,c,three,d,made,lay:s.lay,dunk:!!s.dunk&&made,q:p}; this.emit(this.def?'oshot':'mshot',{...this.last,m}); this.launch(m,made,this.ft?1:three?3:2,made?0:pick([-.1,.1,0]),s.lay,s.dunk);
 }
});
// Was der Knopf gerade tut: 'reb', 'block', 'steal' oder '' (zu weit weg). Getter überstehen Object.assign nicht, deshalb hier.
Object.defineProperty(Sim.prototype,'knopf',{configurable:true,get(){ const b=this.ball,h=this.hero; if(this.rollt) return 'hecht'; if(b.st==='shot'||b.st==='loose') return 'reb'; if(this.shooter()) return 'block'; return hyp(b.x-h.x,b.z-h.z)<2.4?'steal':''; }});
if(typeof window!=='undefined') Object.assign(window,{TEAMS,STUFEN,GEG});
if(typeof module!=='undefined'){ module.exports={...S,GEG,TEAMS,STUFEN}; Object.assign(module.exports,require('./spannung.js'),require('./ohneball.js'),require('./zuege.js'),require('./fluss.js'),require('./varianten.js'),require('./zone.js'),require('./fastbreak.js'),require('./konter.js'),require('./chancen.js'),require('./moves.js'),require('./zusammen.js'),require('./lehre.js'),require('./klug.js'),require('./klugnba.js'),require('./angriffe.js')); }
})(typeof module!=='undefined'?require('./sim.js'):{Sim,DT,rimD,dist,hyp,clamp,rand,lerp,pick,HANG,STURZ});
