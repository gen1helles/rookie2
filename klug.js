'use strict';
/* Kluge Mannschaften (Platzhirsch, seit 1.1): new Sim({fluss:true,gn:{...}}). Erweitert Sim aus sim.js, läuft auch in Node. Ohne gn bleibt alles beim Alten.
   gn = {A:[Werte],B:[Werte],st:{a:Stufe,b:Stufe},stil:{a:Spielweise,b:Spielweise},mem:{a:Gedächtnis,b:Gedächtnis},auto:1 = auch Lukas' Spieler denkt selbst (KI-Labor),lage:{m,g,ziel,lauf}}
   Werte eines Spielers: {lay,mid,drei,drib,pas,def,reb,ath} je 0..1, eig = Eigenschaft. Alles am Sim sind einfache Daten, damit sich die Szene festhalten lässt (schnapp.js).
   Beide Teams laufen durch denselben Code: gleiche Werte = gleiche Quoten, gleiches Tempo. Die Stufe (KG.stufen) ändert nur, wie schnell und wie richtig jemand entscheidet.
   Ablauf: kgStep ersetzt step. Der Ballführer (H, wechselt mit jedem Pass) schätzt alle 0,17 s die erwarteten Punkte von Wurf, Zug, Pass, Block und Warten (kgDenk) und nimmt das Beste.
   Die anderen suchen freie Plätze, schneiden, stellen Blöcke (kgOhne). Verteidigt wird im Team (kgDef): am Ball, daneben, Hilfe, Rotation. gedaechtnis.js merkt sich, was Lukas macht. */
(S=>{
const {Sim,DT,rimD,dist,hyp,clamp,rand,lerp,pick,FELD,BLOCK,ANKLE,FOUL,HANG,REB,STURZ}=S, TAU=Math.PI*2;
/* Stufen 1 bis 5. rea: So alt ist das Bild, das jemand von den Gegnern hat (s). irr: so oft schätzt er eine Lage falsch ein. abst: Abstimmungsfehler in der Defense. ged: Stärke des Gedächtnisses. jagd: greift Schwachpunkte an.
   hilf: So spät kommt die Hilfe (s). rot: rotiert richtig. klar: hilft erst, wenn es sein muss. mut: ab so vielen erwarteten Punkten wirft er zu Beginn der Shot Clock (am Ende .7). fein: Streuung beim Schätzen. blind: so viel von der Bedrängung übersieht er vor dem eigenen Wurf. vorl: Vorlieben [Zug, Wurf aus der Mitte, Dreier], schwache Teams wählen damit schlechtere Würfe. vors: Abzug für unsichere Pässe. beisst: fällt auf Pump Fakes herein. cut: sieht freie Wege. lauf: Tempo beim Herauslaufen zum Werfer. schl: So viele Meter steht er in der Defense falsch */
const KG={stufen:[null,
 {rea:.36,irr:.38,abst:.33,ged:0,  jagd:0, hilf:.46,rot:0,mut:.84,blind:.76,vorl:[.42,.48,-.3],vors:.3,fein:.16,beisst:.5,schl:1.05,lauf:.56, cut:.35},
 {rea:.29,irr:.24,abst:.19,ged:.37,jagd:.3,hilf:.28,rot:.45,mut:.99,blind:.4,vorl:[.27,.27,-.17],vors:.9,fein:.12,beisst:.38,schl:.86,lauf:.64,cut:.5},
 {rea:.25,irr:.16,abst:.12,ged:.6, jagd:.8,hilf:.16,rot:1,mut:1.06,blind:.3,vorl:[.12,.18,-.14],vors:1.4,fein:.08,beisst:.26,schl:.66,lauf:.73,cut:.7},
 {rea:.21,irr:.10,abst:.07,ged:.85,jagd:1, hilf:.08,rot:1,mut:1.05,blind:.18,vorl:[.12,.12,-.1],vors:1.9,fein:.05,beisst:.16,schl:.38,lauf:.85,cut:.85},
 {rea:.18,irr:.05,abst:.04,ged:1,  jagd:1.2,hilf:.04,rot:1,klar:1,mut:1.12,blind:0,vorl:[.12,.02,-.01],vors:2.2,fein:.03,beisst:.09,schl:.05,lauf:1,cut:1}],
 lust:.16, stellt:[1,.7], zweite:.2, frei:[.12,.04,.42], takt:.17, ende:.9, warten:.1,                             // Wert möglicher Fouls beim Wurf; so gern holt er statt zu warten einen Block; stellt: hält Lukas den Ball draußen so lange (s), kommt mit dieser Rate je Sekunde ein Mitspieler zum Block; Wert der Chance auf den eigenen Rebound; Sekunden zwischen zwei Entscheidungen; Schwelle kurz vor Schluss; so viel weniger als die Schwelle ist Warten wert
 tempo:[3.95,1.4], acc:[17,7], dacc:[14,6], dtempo:1.03,   // Lauftempo knapp unter dem von Lukas: Grundwert, Zuschlag nach Athletik; Beschleunigung mit und ohne Ball
 trab:.6, dtrab:[.35,1,3.2], ruhe:[1.2,2], offen:.6, schau:[.3,.6], // Ruhe im Spiel, damit das Tempo dem alten Freiplatz entspricht: Anteil des Lauftempos ohne Ball; Defense abseits vom Ball (Anteil bei kurzem Weg, ab so viel Metern läuft sie voll); Sekunden vor dem ersten Zug eines Angriffs, so viel früher nimmt er einen ganz freien Wurf, nach einem gefangenen Pass
 T:{wurf:.64,lay:.44,step:.24}, ruf:1, gap:{weit:1.75,linie:1.38,mitte:1.02,korb:.82},
 spots:[[5.85,1],[-5.85,1],[5.15,3.9],[-5.15,3.9],[2.7,6.3],[-2.7,6.3],[0,6.95]], kurz:[[2.3,.9],[-2.3,.9]],
 wand:1.6, sieht:.3, liest:[.8,4.5], koerper:[.6,.85,.94], griff:[.12,.75],   // so viel öfter blockt der Mann am Korb in der Zone; so lange braucht ein Verteidiger im Schnitt, bis er einen Wurf sieht; erwartet er genau diesen Wurf, springt er passend (Zuschlag auf Blocks am Korb, draußen); so viel gibt der Ziehende nach, wenn sein Gegenspieler oder die Hilfe im Weg steht; so oft greift die Hilfe nach dem Ball, wenn sie den Zug nicht oder sehr wohl erwartet
 steal:{warte:.85,pause:[3.2,1.8],p:[.62,.3],foul:.3,liest:[1,.33,.22,.6]}, hand:{nah:.12,weit:.42}, werfT:.3};
/* Spielweisen. o: Angriff (Zuschläge auf die erwarteten Punkte: drei, zug, pass, block; mut auf die Schwelle; cut mal so oft; fake mal so oft; brett: geht zum Offensiv-Rebound; stern: Vorliebe für den Star). d: Defense (sinkt: Abstand der Helfer zur Zone, nah: Abstand am Ball, weg: stellt Passwege zu, hand: Pässe abfangen, ring: Hilfe am Korb, art: mann, zone, falle, tausch, finte) */
const STILE={
 mann:{o:{},d:{}},
 shooters:{o:{drei:.1,zug:-.06,pass:.05,mut:-.06,cut:.7,weit:.6},d:{}},
 bruisers:{o:{drei:-.1,zug:.1,brett:1,cut:.8},d:{sinkt:.25,ring:.5}},
 runners:{o:{cut:1.7,pass:.02,tempo:1},d:{weg:.55,hand:.1}},
 wall:{o:{},d:{art:'zone',nah:-.16}},
 trappers:{o:{},d:{art:'falle',hand:.2,weg:.3}},
 tricksters:{o:{fake:2.6,step:.05},d:{art:'finte'}},
 switchers:{o:{block:.05},d:{art:'tausch'}},
 oneman:{o:{stern:.15},d:{}}
};
/* Fehlerfunktion für die Trefferquote */
const erf=x=>{ const t=1/(1+.3275911*x),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x); return y; };
/* Quote eines Spielers: dieselbe Rechnung wie das grüne Feld von Lukas (Sim.win) mit einem Daumen, der 15 ms streut. v Wert, c Bedrängung, d Entfernung, o: {mv Lauf, cs gerade gefangen, dr aus dem Dribbling, dunk, float} */
function quote(art,v,c,d,o={}){
 const G=FELD.gelb[art],lay=art==='nah',F=FELD[art],fill=lay?(o.dunk?FELD.fill.dunk:FELD.fill.lay):FELD.fill.wurf,s=.015/fill; if(o.dunk&&o.frei) return 1; let p;
 if(o.dunk) p=FELD.dunkEng; else { let ab=1-FELD.eng*(o.float?.55:o.euro?.72:1)*Math.min(1,c/.78),plus=1; const fern=lay?1:art==='drei'?clamp(1-(Math.min(d,FELD.weit[0])-7)*.12,.8,1.05):clamp(1-(d-4.5)*.07,.8,1.15); if(fern<1) ab*=fern; else plus*=fern; if(!lay){ ab*=1-FELD.lauf*(o.mv||0); if(o.cs) plus*=FELD.pass; else if(o.dr) ab*=FELD.dribbel; }
  p=Math.max(.5*F[0],lerp(F[0],F[1],(v-.5)/.4))*plus*Math.max(1-FELD.hoechst,ab)*(lay?1:clamp(1-(d-FELD.weit[0])*FELD.weit[1],.2,1)); }
 const g=p*G[0]+G[1]*(1-FELD.gelbEng*c),k=s*Math.SQRT2,a=erf(p/k),b=erf(g/k),q=clamp((G[2]+G[3])/2+(v-.5)*.3-Math.min(c,.8)*(lay?.35:.36)-.02,FELD.gut[art],1); return a+(b-a)*q+(1-b)*(lay?.12:.03)*(1-c);
}
const blockP=(art,def,c)=>c>.6?lerp(...BLOCK[art],def):0;

Object.assign(Sim.prototype,{
 kgL(p){ const T=typeof p==='string'?p:p.team,G=this.gn; return KG.stufen[(G.sd&&this.D[0].team===T?G.sd:G.st)[T]]; },
 kgS(p){ return STILE[this.gn.stil[typeof p==='string'?p:p.team]]||STILE.mann; },
 kgIch(p){ return p===this.hero&&!this.gn.auto; },
 /* ---------- Aufstellen ---------- */
 kgReset(){
  const G=this.gn; this.all.forEach((p,i)=>{ p.nr=i; p.w=(p.team==='a'?G.A:G.B)[p.i]; p.k={hold:0,cutT:9,fx:0,fz:0,ft:0,t:rand(0,.17),art:'',u:0,z:null,zt:0,cut:0,gut:0,irr:0,irrT:0,aus:0,ausT:rand(1,4)}; p.sl=1; }); this.kgWerte();
  this.lvl=(G.B[0].def+G.B[1].def+G.B[2].def)/3; this.mlvl=(G.A[0].def+G.A[1].def+G.A[2].def)/3; this.wait=G.auto?.3:.9;
  this.kh={art:'',t:0,d:null,err:0}; this.falleT=0; this.kgSp=null; this.kgLast=null; this.gb=null; if(!this.ft){ this.kgZuteil(1); this.kgPlaetze(); if(!this.def&&!G.auto&&this.O[0]!==this.hero) throw new Error('Aufstellung'); }
  const n=48*24; this.gh=[]; for(let i=0;i<48;i++) for(const p of this.all) this.gh.push(p.x,p.z,0,0); if(this.gh.length!==n) this.gh.length=n; this.gi=0; this.gz=0; this.kgNeu&&this.kgNeu(); },
 /* Wer deckt wen: der beste Verteidiger den Gefährlichsten, der Schwächste den Schwächsten. Lukas nimmt ihren Star */
 kgZuteil(stell){
  const W=p=>p===this.hero||p.i===0&&p.team==='b'?2:Math.max(p.w.lay,p.w.drei,p.w.mid)+p.w.drib*.4,O=[...this.O].sort((a,b)=>W(b)-W(a)),D=[...this.D].sort((a,b)=>(b.w.def+b.w.ath*.3)-(a.w.def+a.w.ath*.3)); if(this.def&&!this.gn.auto){ D.splice(D.indexOf(this.hero),1); D.unshift(this.hero); }
  D.forEach((d,i)=>{ d.man=O[i]; if(stell){ const m=d.man,r=rimD(m)||1,g=m===this.H?1.7:1.5; d.x=m.x-m.x/r*g; d.z=m.z-m.z/r*g; d.a=0; } }); },
 /* Was jemand (Reaktionszeit rea) von p sieht: etwas alt, dafür mit der alten Richtung weitergedacht */
 sicht(p,rea){ const n=Math.min(47,Math.round(rea*60)),i=((this.gi-n+96)%48)*24+p.nr*4,H=this.gh,v=rea*.55; return {x:H[i]+H[i+2]*v,z:H[i+1]+H[i+3]*v,vx:H[i+2],vz:H[i+3]}; },
 /* Wie lange jemand schon auf der Stelle steht. Nach einer halben Sekunde macht er ein paar Schritte */
 kgStarr(p,dt){ const k=p.k; if(k.qx==null||hyp(p.x-k.qx,p.z-k.qz)>.45){ k.qx=p.x; k.qz=p.z; k.starr=0; } else k.starr+=dt; return k.starr; },
 kgTempo(p){ return KG.tempo[0]+KG.tempo[1]*p.w.ath; },

 /* ---------- Ein Schritt ---------- */
 kgStep(){
  const dt=DT,b=this.ball,I=this.inp,G=this.gn; this.t+=dt;
  if(this.phase==='ready'){ if(I.m>.15&&!G.auto||(this.def||G.auto)&&this.t>this.wait) this.phase='live'; else { this.idle(dt); return; } }
  if(this.phase==='live'){ if(b.st!=='shot'&&b.st!=='loose') this.clock-=dt; if(!this.over) this.lz+=dt; if(this.clock<=0&&b.st!=='shot'&&b.st!=='loose'&&!this.O.some(p=>p.shot&&p.shot.pend&&!p.shot.done)){ this.clock=0; this.ablauf(); } } else this.deadT+=dt;
  const h=this.H; this.hist.push({x:h.x,z:h.z,vx:h.vx,vz:h.vz}); if(this.hist.length>45) this.hist.shift();
  if(this.raus) this.drT=this.lz; if((this.gz^=1)){ this.gi=(this.gi+1)%48; let i=this.gi*24; for(const p of this.all){ this.gh[i++]=r3(p.x); this.gh[i++]=r3(p.z); this.gh[i++]=r3(p.vx); this.gh[i++]=r3(p.vz); } }
  this.cutCd-=dt; this.cutT+=dt; this.cutZ+=dt; this.burst-=dt; this.catchT+=dt; this.scrCd-=dt; if(this.call>0) this.call-=dt;
  for(const p of this.all){ if(p.stun>0)p.stun-=dt; if(p.fall>0)p.fall-=dt; if(p.land>0)p.land-=dt; if(p.passT>0)p.passT-=dt; if(p.fakeT>0)p.fakeT-=dt; if(p.k.burst>0)p.k.burst-=dt; if(p.mv&&(p.mv.t+=dt)>=p.mv.T){ if(p.mv.k==='dreh') this.vorbei=null; p.mv=null; } p.touch=Math.max(0,p.touch-dt); if(p.sturz){ const t=p.sturz.t; p.sturz.t+=dt; if(t<STURZ.boden&&p.sturz.t>=STURZ.boden) this.emit('sturz',{p}); if(p.sturz.t>=STURZ.ende) p.sturz=null; } }
  if(this.pk) this.pickStep(dt);
  if(!G.auto){ if(this.def) this.heroDef(dt); else this.heroStep(dt); }
  this.kgOff(dt); this.kgDef(dt); if(this.kgMerke) this.kgMerke(dt);
  for(const p of this.all){ if(p.air){ p.vy-=10*dt; p.y+=p.vy*dt; if(p.y<=0){ p.y=0; p.air=false; p.vy=0; if(this.D.includes(p))p.land=.16; if(p.reb) this.rebLand(p); } }
   p.x+=p.vx*dt; p.z+=p.vz*dt; p.x=clamp(p.x,-this.C.hw,this.C.hw); p.z=clamp(p.z,this.C.z0,this.C.z1); }
  this.collide(dt); this.kgBallStep(dt); this.flussStep(dt); },

 /* ---------- Angriff ---------- */
 kgOff(dt){
  const b=this.ball,H=this.H; if(this.mine&&!this.gn.auto&&!this.kgSp&&this.scrCd<=0&&this.catchT>KG.stellt[0]&&!this.raus&&this.phase==='live'&&this.clock>4&&!this.hero.shot&&rimD(this.hero)>4.8&&Math.random()<dt*KG.stellt[1]*(this.vor('screen')?this.VT.block[1]:1)) this.screen(1); for(const p of this.O){ if(this.kgIch(p)) continue; const k=p.k; k.u+=dt; let max=this.kgTempo(p); const acc=KG.acc[0]+KG.acc[1]*p.w.ath,zuB=Math.atan2(b.x-p.x,b.z-p.z);
   if(p.shot){ this.kgShot(p,dt); continue; }
   if(this.over){ if(p.team==='a'&&(this.brustZu(p,dt)||this.traubeZu(p,dt))) continue; this.steer(p,p.x,p.z,1,12,dt); this.turn(p,zuB,dt); continue; }
   if(b.st==='loose'||b.st==='shot'){ this.kgBrett(p,dt,max); continue; }
   if(b.st==='pass'&&b.to===p){ if(this.lobLauf(p,dt)) continue; this.steer(p,b.p1.x,b.p1.z,max*1.1,26,dt,7); this.turn(p,zuB,dt,12); continue; }
   if(b.holder===p) this.kgBall(p,dt,max,acc); else this.kgOhne(p,dt,max); } },
 /* Fehlwurf: zum Ball. Im Angriff bleibt einer draußen */
 kgBrett(p,dt,max){
  const b=this.ball,l=b.st==='loose'?this.land||b:{x:0,z:1.6},O=this.O.includes(p); let tx=l.x,tz=l.z,v=max; if(b.st==='shot'){ v=max*.7; if(p===b.by){ v=1.5; tx=p.x*.8; tz=p.z*.8; } else if(O&&rimD(p)>5&&!this.kgS(p).o.brett){ tx=p.x*.8; tz=p.z*.8; } }
  else { if(b.t<this.kgL(p).rea*.8+(O?.22:0)) v*=O?.25:.4; const r=O?this.O.filter(q=>q!==p&&dist(q,l)<dist(p,l)).length:0; if(r>1&&!this.kgS(p).o.brett){ tx=l.x*.5+p.x*.5; tz=Math.max(l.z,5.5); } }
  if(!O){ const m=p.man,g=dist(m,l); if(b.st==='shot'&&g<4){ tx=lerp(m.x,l.x,.42); tz=lerp(m.z,l.z,.42); v=max*.95; } }
  this.steer(p,tx,tz,v,15,dt); this.turn(p,Math.atan2(b.x-p.x,b.z-p.z),dt); p.hands=0; },
 /* Bedrängung, wie sie beim Loslassen in T Sekunden sein wird, wenn p am Ort q wirft */
 kgBedr(p,q,T,frisch){
  let c=0; const rd=hyp(q.x,q.z)||1; for(const d of this.D){ if(d.fall>0) continue; const w=Math.max(0,T-(frisch?.1:KG.sieht)-Math.max(0,d.stun)),v=this.kgTempo(d),g=Math.max(.72,hyp(d.x-q.x,d.z-q.z)-Math.max(0,w*v*(frisch?1:.72)-.3)),zx=d.x-q.x,zz=d.z-q.z,l=hyp(zx,zz)||1; if(g>2.15) continue; const dir=(zx*-q.x+zz*-q.z)/(l*rd); c=Math.max(c,clamp((2.15-g)/1.3,0,1)*(dir>.3?1:dir>-.3?.8:.5)*1.02*(.85+.3*d.w.def)); } return clamp(c,0,1); },
 kgArt(q){ return hyp(q.x,q.z)<2.4?'nah':this.isThree(q)?'drei':'mid'; },
 /* Erwartete Punkte eines Wurfs von p am Ort q */
 kgWurf(p,q,o={}){ const d=hyp(q.x,q.z),art=this.kgArt(q),c=this.kgBedr(p,q,o.T??.5,o.cs)*(1-(o.blind||0)),v=art==='nah'?p.w.lay:art==='drei'?p.w.drei:p.w.mid,st=art==='nah'&&o.stopf&&p.w.lay>=.45&&c<.35+.4*p.w.lay,Q=st?(c<.45?.99:.72):quote(art,v+(p.eck&&art!=='mid'&&q.z<2.2?p.eck:0),c,d,o)*(1-blockP(art,.5,c)*.8); if(o.zeig) o.zeig.c=c; const mehr=art==='drei'?this.gn.lage&&this.kgL(p).jagd>.5?clamp(this.kgStand(p.team).braucht,2,3):3:2; return Q*mehr+(1-Q)*KG.zweite+KG.frei[art==='nah'?0:1]*c; },
 /* Kommt der Pass an? Verteidiger, die bis dahin in der Bahn sein können, kosten */
 kgPassP(p,q,T){ let s=1; const dx=q.x-p.x,dz=q.z-p.z,l=hyp(dx,dz)||1; for(const d of this.D){ if(d.fall>0||d.stun>.2) continue; let t=clamp(((d.x-p.x)*dx+(d.z-p.z)*dz)/(l*l),.06,.94); const g=hyp(p.x+dx*t-d.x,p.z+dz*t-d.z),w=Math.max(0,t*T-.12)*3.4,x=g-w; if(x<.62) s*=1-clamp((.62-x)/.3,0,1)*(t*l<1.5?KG.hand.nah+.06:KG.hand.weit)*(.75+.5*d.w.def); } return s; },
 /* Wo m sein wird, wenn der Pass ankommt */
 kgZiel(p,m){ const T=clamp(dist(p,m)/12.5,.16,.8); return {x:clamp(m.x+m.vx*T*.9,.3-this.C.hw,this.C.hw-.3),z:Math.max(-1,m.z+m.vz*T*.9),T}; },
 /* Wert eines Passes zu m: was er dort anfangen kann */
 kgWert(p,m){
  const q=this.kgZiel(p,m),r=hyp(q.x,q.z),S0=this.kgS(p).o,z={}; let f=0,w=r<7.6?this.kgWurf(m,q,{T:q.T+(r<2.4?.3:.46),cs:1,zeig:z})+(this.isThree(q)?(S0.drei||0):0):0; const d=this.D.find(e=>e.man===m); // kommt sein Verteidiger angeflogen, ist der Weg zum Korb frei
  if(d&&r>2.6){ const g=hyp(d.x-q.x,d.z-q.z),hinten=rimD(d)>r-.2; if(hinten){ const c=this.kgAmKorb(m,q,d); f=2; w=Math.max(w,.8*this.kgKorb(m,c)); } }
  const s=this.kgPassP(p,q,q.T); return {v:w*s,q,r,s,w,c:z.c||0,f}; },
 /* Bedrängung am Korb, wenn p vom Ort q dorthin zieht und an d0 vorbei ist */
 kgAmKorb(p,q,d0){ const r=hyp(q.x,q.z)||1,z={x:q.x/r*1.1,z:Math.max(.3,q.z/r*1.1)},T=Math.max(0,r-1.4)/(this.kgTempo(p)*.95); let c=0; for(const d of this.D){ if(d===d0||d.fall>0) continue; const g=Math.max(.7,hyp(d.x-z.x,d.z-z.z)-Math.max(0,T-.12-Math.max(0,d.stun))*this.kgTempo(d)*.62); c=Math.max(c,clamp((2.15-g)/1.3,0,1)*.92*(.85+.3*d.w.def)); } return Math.max(c,.22); },
 /* Punkte am Ende eines Zugs zum Korb bei Bedrängung c: Dunk, wenn er kann und Platz ist */
 kgKorb(p,c){ const Q=p.w.lay>=.45&&c<.35+.4*p.w.lay?(c<.45?.97:.72):quote('nah',p.w.lay,c,1.5)*(1-blockP('nah',.5,c)); return 2*Q+(1-Q)*KG.zweite+KG.frei[0]*c; },
 /* Chance, auf der Seite dir an d0 vorbeizukommen */
 kgVorbei(p,d,dir){ if(d.fall>0) return .97; const r=rimD(p)||1,ux=-p.x/r,uz=-p.z/r,dx=d.x-p.x,dz=d.z-p.z,vor=dx*ux+dz*uz,seit=(dx*-uz+dz*ux)*dir,vs=((d.vx-p.vx)*-uz+(d.vz-p.vz)*ux)*dir; if(vor<.1) return .95; const g=hyp(dx,dz); return clamp(1/(1+Math.exp(-(-.35-seit*2.3-vs*.28+(p.w.ath-d.w.ath)*2.2+(p.w.drib-d.w.def)*2.2+Math.max(0,d.stun)*7-(g>2.2?.9:0)+(d.air?1.5:0)))),.05,.97); },
 /* Entscheidung des Ballführers. L Stufe, S0 Spielweise */
 kgDenk(p){
  const k=p.k,L=this.kgL(p),S0=this.kgS(p).o,G=this.gn,r=rimD(p)||1,d0=this.kgAm(p),mate=p.team==='a'&&!G.auto,T0=this.C.uhr,o=[],stand=this.kgStand(p.team),jagd=L.jagd*(stand.braucht<=3?1.6:1),schnitt=(this.D[0].w.def+this.D[1].w.def+this.D[2].w.def)/3,lage=this.kgLage?this.kgLage(p.team):0;
  // Lagen, in denen er sich irrt, dauern einen Moment
  if((k.irrT-=KG.takt)<=0){ k.irrT=rand(.6,1.1); k.irr=Math.random()<L.irr?1:0; k.r=[0,0,0,0,0,0].map(()=>Math.random()+Math.random()-1); } const nz=i=>k.r[i]*(k.irr?.5:L.fein*1.6);
  const u=clamp((this.clock-2.6)/(T0-4.5),0,1),thr=lerp(KG.ende,L.mut+(S0.mut||0)+lage,u),warten=this.clock<1.2?.1:thr-KG.warten; let bw=null;
  const lauf=hyp(p.vx,p.vz),cs=p.k.hold<.7,zug=k.art==='zug';
  // Wurf
  if(r<8.1||this.clock<1.1){ const mv=clamp((lauf-1)/5,0,1)*.8,z={},v=this.kgWurf(p,p,{T:r<2.4?.36:.52,cs:cs&&!zug,dr:k.cutT<.9&&L.blind<.3,mv:mv*(1-L.blind),zeig:z,blind:L.blind,stopf:lauf>2,float:zug&&r>2.4&&r<5&&p.w.mid>=.66})+(this.isThree(p)?(S0.drei||0)+(cs&&z.c<.35?0:L.vorl[2]):r>2.5?L.vorl[1]:0)-(mate&&!cs&&r>2.6?.06:0); if(!(mate&&r>2.6&&this.clock>2.4&&z.c>KG.frei[2])) o.push({k:'wurf',v:v+nz(0)*.7,ab:thr,c:z.c,art:this.kgArt(p),r,u,mv,cs}); }
  // Zug auf beiden Seiten
  if(r>2.1&&d0){ for(const dir of [1,-1]){ if(zug&&k.dir!==dir) continue; const pv=this.kgVorbei(p,d0,dir),c=this.kgAmKorb(p,p,d0),d1=this.D.filter(d=>d!==d0).sort((a,b)=>rimD(a)-rimD(b))[0]; let korb=this.kgKorb(p,c); if(c>.45&&d1&&d1.man){ const kv=this.kgFreiWert(d1.man); korb=Math.max(korb,kv*.86,korb*.5+kv*.5); }
    const stark=r>5?-.03:0; o.push({k:'zug',dir,pv,korb,c,r,u,g0:dist(d0,p),st:d0.stun>0?1:0,neu:zug?0:1,v:pv*korb+(1-pv)*(thr-.32)+(S0.zug||0)+L.vorl[0]+stark+nz(dir>0?1:2)+(k.zugN>2?-.12:0)+jagd*.1*clamp((schnitt-d0.w.def)*4,-.6,1)}); } }
  // Pässe
  for(const m of this.O){ if(m===p||m.stun>0||m.k.art==='block') continue; const w=this.kgWert(p,m),h=mate&&m===this.hero; let v=w.v-(1-w.s)*L.vors+(S0.pass||0)-.03+nz(m.i%3+3)*.6; if(h) v+=.08; if(S0.stern&&m.i===0) v+=S0.stern; if(stand.braucht<=3&&stand.knapp&&L.jagd>.5&&m.i===0) v+=.05; if(p.k.von===m&&k.hold<.8) v-=.1; if(w.r>8.4) v-=.3; o.push({k:'pass',m,v,w:w.w,s:w.s,r:w.r,c:w.c,f:w.f,u,ab:h?warten:warten+.02}); }
  // Block holen
  if(!k.irr&&!this.kgSp&&this.scrCd<=0&&this.clock>4&&r>4.6&&r<8.4&&d0&&!mate){ const s=this.kgBlocker(p,L); if(s) o.push({k:'block',m:s.m,v:warten+KG.lust+(s.v-.93)*.5+(S0.block||0)+nz(5)*.5}); }
  // Stepback und Antäuschen
  if(d0&&this.isThree(p)&&r<this.C.r3+1.1&&p.w.drib>=.55&&zug===false&&k.stepN!==1&&this.clock<9){ const v=3*quote('drei',p.w.drei,.42,r+.6,{dr:1})+(S0.step||0)-.1; o.push({k:'step',v:v+nz(4),ab:thr}); }
  if(d0&&!zug&&dist(d0,p)<1.7&&r<7.2&&!k.fakeN&&k.hold>.25){ const b=this.kgBeisst(d0,p); o.push({k:'fake',v:lerp(thr-.25,1.25,b)+.03*(S0.fake||0)+nz(5)}); }
  o.push({k:'halt',v:warten});
  /* Erst schauen, dann handeln: zu Beginn eines Angriffs und nach einem Pass. Ein freier Wurf und ein sehr guter Pass gehen immer */
  const ruhig=this.clock>4&&!this.pk&&!zug&&(this.t<this.kgR||k.hold<k.schau&&!(d0&&dist(d0,p)>1.9));
  for(const q of o){ if(ruhig&&q.k!=='halt'&&!(q.k==='wurf'&&(this.t<this.kgR?q.c<.05&&this.t>this.kgR-KG.offen:q.c<.25))&&!(q.k==='pass'&&q.v>thr+(this.t<this.kgR?.25:.12))) continue; if(q.ab!=null&&q.v<q.ab&&q.k!=='pass') continue; if(q.k==='pass'&&q.v<q.ab) continue; if(!bw||q.v>bw.v) bw=q; }
  if(this.clock<1.05&&bw.k!=='pass') bw=o[0].k==='wurf'?o[0]:bw; if(G.zeig) p.k.sagt=bw.k+(bw.dir?bw.dir>0?' rechts':' links':'')+' '+bw.v.toFixed(2);
  if(this.kgProt) bw=this.kgProt(p,bw,o)||bw; this.kgTu(p,bw,d0); },
 kgFreiWert(m){ const q=m,w=this.kgWurf(m,q,{T:.62,cs:1}); return Math.max(w,.55); },
 kgAm(p){ let w=null,bv=9; for(const d of this.D){ const g=dist(d,p)-(d.man===p?1:0); if(g<bv){ bv=g; w=d; } } return w; },
 kgBeisst(d,p){ if(this.kgIch(d)) return clamp(.25+(this.kgGew?this.kgGew(p.team,'springt')*.6:0),0,.9); const L=this.kgL(d); return clamp(L.beisst*(this.kgGew?1-this.kgGew(d.team,'fake'):1),0,1); },
 /* Bester Blocksteller: am liebsten der, dessen Verteidiger schwach ist */
 kgBlocker(p,L){ let bs=null,bv=0; for(const m of this.O){ if(m===p||this.kgIch(m)||m.k.art==='cut'||dist(m,p)>7) continue; const d=this.D.find(e=>e.man===m),d0=this.kgAm(p); const v=.93+L.jagd*.35*clamp(d0.w.def-(d?d.w.def:.5),-.1,.4)-(dist(m,p)-3)*.02+(m.eig==='screener'?.06:0)-(m.w.drei-.6)*.1; if(v>bv){ bv=v; bs=m; } } return bs&&{m:bs,v:bv}; },
 kgTu(p,q,d0){
  const k=p.k; if(q.k!==k.art&&q.k!=='pass') k.u=0;
  if(q.k==='wurf'){ k.wv=q.v; k.wc=q.c; this.kgWirf(p); return; }
  if(q.k==='pass'){ this.kgPass(p,q.m); return; }
  if(q.k==='zug'){ if(k.art!=='zug'){ k.art='zug'; k.dir=q.dir; k.zugT=0; k.zugN=(k.zugN||0)+1; k.stop=0; p.sl=q.dir; if(p===this.H) this.side=q.dir; } return; }
  if(q.k==='block'){ k.art='halt'; this.kgRuf(p,q.m); return; }
  if(q.k==='step'){ k.art='step'; k.stepN=1; k.u=0; this.kgHand(p); return; }
  if(q.k==='fake'){ k.fakeN=1; this.kgWirf(p,1); return; }
  if(k.art==='zug'){ k.raus=1; } k.art='halt'; },
 kgHand(p){ p.sl*=-1; if(p===this.H){ this.side=p.sl; this.cutT=0; } p.k.cutT=0; this.emit('dreh'); },
 kgPass(p,m){ if(this.kgProtP) this.kgProtP(p,m,this.kgPassP(p,this.kgZiel(p,m),this.kgZiel(p,m).T)); this.kgSpAus(m); p.k.art=''; p.k.nach=1; m.k.von=p; this.throwTo(p,m); },
 kgSpAus(m){ const s=this.kgSp; if(s&&(!m||s.m===m)){ s.m.k.art=''; s.m.act='spot'; this.kgSp=null; this.scrCd=2; } },
 /* Block am Ball: m kommt */
 kgRuf(p,m,leise){ if(this.kgSp) return; this.kgSp={m,p,t:0,st:0,set:0,sg:0}; m.k.art='block'; if(!leise) this.emit('call'); },
 /* Laufen mit Ball */
 kgBall(p,dt,max,acc){
  const k=p.k,b=this.ball,r=rimD(p)||1,ux=-p.x/r,uz=-p.z/r,d0=this.kgAm(p),L=this.kgL(p); k.hold+=dt; p.hold=k.hold; k.cutT=(k.cutT??9)+dt; const sp=hyp(p.vx,p.vz); if(p===this.H) this.still=sp<1.1?this.still+dt:0;
  if(p.touch>0) max*=.74; if(k.burst>0) max*=1.17; if(p.fakeT>.18) max*=.35; if(p.land>0) max*=.55; if(p.stun>0||p.fall>0) max*=.12;
  const lauf=(x,z,v)=>{ this.steer(p,p.x+x*2,p.z+z*2,v,acc,dt); this.turn(p,hyp(p.vx,p.vz)>1.2?Math.atan2(p.vx,p.vz):Math.atan2(ux,uz),dt,13); };
  if(this.raus){ if((k.t-=dt)<=0){ k.t=.14; const h=this.hero,w=k.hold>.12&&(this.call>0&&p.team==='a'&&!this.gn.auto&&this.isThree(h)&&this.kgPassP(p,h,.4)>.8?h:this.rausPass(p)); if(w){ this.call=0; this.kgPass(p,w); return; } }
   const q=this.rausZiel(p,dt),l=hyp(q[0]-p.x,q[1]-p.z)||1; lauf((q[0]-p.x)/l,(q[1]-p.z)/l,max*.94); this.kgWippe(p,dt); return; }
  // Lukas ruft: Ist er frei, bekommt er den Ball sofort
  const mate=p.team==='a'&&!this.gn.auto; if(mate&&this.call>0&&k.hold>.05){ const h=this.hero,q=this.kgZiel(p,h); if(this.kgPassP(p,q,q.T)>.72&&!h.stun){ this.call=0; this.kgPass(p,h); return; } }
  if(this.pk&&this.pk.m===p){ const s=this.pk; if(!s.set||s.st<.1){ if(this.clock<2) this.pickEnde(); else { lauf(0,0,0); this.steer(p,p.x-uz*Math.sin(this.t*2.6)*.6,p.z,1.6,16,dt,3); this.kgWippe(p,dt); return; } } else if(k.art!=='zug'){ k.art='zug'; k.dir=s.sg*this.kgSeit(p,s); k.zugT=.0; k.um={x:s.x,z:s.z,sg:s.sg}; k.t=.3; } }
  if(this.kgR==null) this.kgR=this.t+rand(...KG.ruhe); if((k.t-=dt)<=0&&!(p.fakeT>0)&&!(p.stun>0)&&p.y<=0){ k.t=KG.takt+rand(-.02,.03); this.kgDenk(p); if(b.holder!==p||p.shot) return; }
  if(k.art==='step'){ this.steer(p,p.x-ux*2,p.z-uz*2,max*.85,acc*1.2,dt); this.turn(p,Math.atan2(ux,uz),dt,14); if(!p.mv&&k.u<.05) p.mv={k:'step',t:0,T:.34}; if(k.u>KG.T.step){ k.art=''; if(d0&&d0.stun<=0&&Math.random()<lerp(.75,.45,this.lvOf(d0))) d0.stun=.24; this.kgWirf(p); } return; }
  if(k.art==='zug'){ this.kgZug(p,dt,max,acc,lauf,d0); return; }
  // Halten: vor der Linie hin und her, damit niemand den Ball bekommt und der Verteidiger arbeiten muss
  const S1=this.kgSp; let tx,tz,v=2.7; if(S1&&S1.p===p){ tx=p.x+(-uz)*Math.sin(this.t*2.2+p.nr)*.7; tz=p.z; v=1.8; } else { if(!k.z||k.zt<=0||hyp(k.z[0]-p.x,k.z[1]-p.z)<.3){ const w=Math.atan2(p.x,p.z)+rand(.16,.34)*(k.ws=-(k.ws||1))*(Math.abs(p.x)>4?Math.sign(p.x)*k.ws>0?-.4:1:1),R=clamp(this.C.r3+.55,5,8); k.z=[clamp(Math.sin(w)*R,-5.6,5.6),Math.max(2.6,Math.cos(w)*R)]; k.zt=rand(.6,1.1); } k.zt-=dt; tx=k.z[0]; tz=k.z[1]; if(k.raus){ v=max*.8; if(r>this.C.r3-.3) k.raus=0; } }
  this.steer(p,tx,tz,v,acc*.7,dt,4); this.turn(p,Math.atan2(ux,uz),dt,9); this.kgWippe(p,dt); },
 kgSeit(p,s){ const r=rimD(p)||1; return Math.sign((s.x-p.x)*(p.z/r)-(s.z-p.z)*(p.x/r))||1; },
 /* Hand wechseln: Dabei ist der Ball kurz frei */
 kgWippe(p,dt){ const k=p.k; k.hw=(k.hw??rand(.5,1))-dt; if(k.hw<=0){ k.hw=rand(.75,1.4); this.kgHand(p); } },
 /* Zug zum Korb: schräg am Verteidiger vorbei, dann gerade. Läuft er mit, kommt der Crossover */
 kgZug(p,dt,max,acc,lauf,d0){
  const k=p.k,r=rimD(p)||1,ux=-p.x/r,uz=-p.z/r,L=this.kgL(p); k.zugT+=dt; const sp=hyp(p.vx,p.vz),g=dist(d0,p),rx=d0.x-p.x,rz=d0.z-p.z;
  let dx,dz; if(k.um){ const s=k.um,a=hyp(s.x,s.z)||1,qx=s.x,qz=s.z,ox=-uz*k.dir,oz=ux*k.dir,tx=qx+ox*1.02+ux*.3,tz=qz+oz*1.02+uz*.3,l=hyp(tx-p.x,tz-p.z); if(l<.5||r<a+.05||k.zugT>1.1){ k.um=null; k.zugT=.45; } dx=(tx-p.x)/(l||1); dz=(tz-p.z)/(l||1); }
  if(!k.um){ const th=lerp(1.05,0,clamp((k.zugT-.18)/.5,0,1))*(r>3?1:.3),px=-uz*k.dir,pz=ux*k.dir; dx=ux*Math.cos(th)+px*Math.sin(th); dz=uz*Math.cos(th)+pz*Math.sin(th); }
  lauf(dx,dz,max); const vor=g<1.2&&d0.stun<=0&&!d0.air&&(rx*dx+rz*dz)/(g||1)>.55; k.stop=vor?k.stop+dt:Math.max(0,k.stop-dt*2);
  const com=(d0.vx*p.vx+d0.vz*p.vz)/(sp||1),quer=Math.abs(d0.vx*uz-d0.vz*ux);
  if(k.cutT>.5&&k.zugT>.24&&g<2&&sp>2.4&&r>2.5&&quer>1.9&&com>1.5&&(k.cuts||0)<3&&Math.random()<dt*lerp(1.6,4.2,p.w.drib)*(1-.4*L.irr)){ this.kgCross(p,d0,sp); return; }
  if(k.stop>.26||k.zugT>2.2){ k.stop=0; k.zugT=0; if((k.cuts||0)<3&&k.cutT>.45&&Math.random()<.5) this.kgCross(p,d0,sp); else { k.art='halt'; k.raus=1; k.t=Math.min(k.t,.03); } } },
 /* Crossover: dieselbe Rechnung wie bei Lukas (Sim.cross) */
 kgCross(p,d,sp){
  const k=p.k; k.dir*=-1; k.zugT=.05; k.cuts=(k.cuts||0)+1; k.burst=.36; this.kgHand(p); p.sl=k.dir; if(p===this.H) this.side=k.dir; let res='cut';
  if(dist(d,p)<2.5&&d.stun<=0&&!d.air){ const com=(d.vx*p.vx+d.vz*p.vz)/(sp||1),nov=[1,.8,.62,.5][Math.min(3,k.cuts-1)],q=clamp(com/3.6,0,1.15)*(.62+.85*p.w.drib)*(1.22-.55*this.lvOf(d))*nov;
   if(com>.9){ if(!this.ank&&q>ANKLE.ab+Math.random()*ANKLE.streu*1.6&&Math.random()<(d===this.hero?.35:.7)){ if(d===this.hero){ d.stun=d.fall=STURZ.ende; d.sturz={t:0,s:(d.vx*Math.cos(d.a)-d.vz*Math.sin(d.a))>0?-1:1}; } else { d.stun=1.5; d.fall=1.35; } d.vx*=.5; d.vz*=.5; res='ankle'; this.ank=1; } else if(com>ANKLE.gut&&!this.kgIch(d)||q>.24+Math.random()*.26){ d.stun=this.kgIch(d)?.26:com>ANKLE.gut?.22+.2*nov:.36; res='beat'; } } }
  this.emit('oppCross',{res,d,p}); },

 /* ---------- Ohne Ball ---------- */
 /* Freie Plätze verteilen: kurze Wege, Werfer nach außen, nie zwei nebeneinander */
 kgPlaetze(){
  const b=this.ball,ich=b.st==='pass'?b.to:this.H,M=this.O.filter(p=>p!==ich),H=this.raus&&this.ziel?{x:this.ziel[0],z:this.ziel[1]}:this.H,belegt=[]; for(const m of M.sort((a,b)=>b.w.drei-a.w.drei)){ const q=this.kgPlatz(m,H,belegt,1); m.k.z=q; m.spot=q; m.k.zt=rand(1.2,2.2); m.k.art=''; m.act='spot'; belegt.push(q); } },
 kgPlatz(m,H,belegt,neu){ let bw=null,bv=-99; const L=m.w.drei<.42&&!this.raus?[...KG.spots,...KG.kurz]:KG.spots,zug=!this.raus&&rimD(this.H)<this.C.r3-1;
  for(const s of L){ const q={x:s[0],z:s[1]},g=dist(q,H); let v=Math.min(g,5.2)*.5-dist(q,m)*(neu?.32:.42)+Math.random()*.5; if(g<2.9) v-=4; if(zug){ v+=Math.min(1.6,this.kgBahn(this.H,q))*1.1; if(dist(q,m)>3.6) v-=1.5; } else v+=Math.min(1.2,this.kgBahn(this.H,q))*.5; if(s[1]<1.5&&Math.abs(s[0])>5) v+=(m.w.drei-.5)*1.2+(m.eig==='ecke'?.8:0); for(const b of belegt) if(hyp(b[0]-s[0],b[1]-s[1])<3.1) v-=5; if(v>bv){ bv=v; bw=s; } } return [bw[0]+rand(-.25,.25),bw[1]+rand(-.2,.25)]; },
 /* Platz in der Passbahn */
 kgBahn(a,q){ let m=9; const dx=q.x-a.x,dz=q.z-a.z,l2=dx*dx+dz*dz||1; for(const d of this.D){ const t=clamp(((d.x-a.x)*dx+(d.z-a.z)*dz)/l2,.12,.9); m=Math.min(m,hyp(a.x+dx*t-d.x,a.z+dz*t-d.z)); } return m; },
 kgOhne(p,dt,max){
  const k=p.k,b=this.ball,H=this.H,L=this.kgL(p),S0=this.kgS(p).o,zuB=Math.atan2(b.x-p.x,b.z-p.z); k.hold=0; k.zugN=k.stepN=k.fakeN=k.cuts=0; let v=max*KG.trab,tx,tz;
  if(this.pk&&p===this.pk.m) return;
  if(k.art==='block'){ this.kgBlock(p,dt,max); return; }
  k.zt-=dt; k.cut-=dt;
  if(this.raus){ if(!k.z) k.z=this.kgPlatz(p,H,this.O.filter(q=>q!==p&&q.k.z).map(q=>q.k.z),1); this.steer(p,k.z[0],k.z[1],max*.8,15,dt); this.kgBlick(p,zuB,dt); return; }
  const zug=H.k&&H.k.art==='zug'||hyp(H.vx,H.vz)>2.4&&rimD(H)<this.C.r3-.6;
  // Nach dem eigenen Pass nie stehen bleiben
  if(k.nach){ k.nach=0; k.zt=0; if(Math.random()<.55*(S0.cut||1)) k.cut=Math.min(k.cut,0); }
  if(k.art==='cut'){ const s=Math.sign(k.cx||p.x||1); tx=s*.5; tz=.9; v=max; if(hyp(tx-p.x,tz-p.z)<.55||k.u>1.8){ k.art=''; k.z=[-s*5.7+rand(-.2,.2),1.2+rand(0,2.6)]; k.zt=2; k.cut=rand(2.6,4.6); } else { this.steer(p,tx,tz,v,20,dt); this.kgBlick(p,zuB,dt); return; } }
  // Schneiden, wenn hinter dem Verteidiger frei ist
  if((k.denk=(k.denk??rand(0,.2))-dt)<=0){ k.denk=.2; const d=this.D.find(e=>e.man===p),z={x:p.x*.12,z:.9},r=rimD(p); if(d&&k.cut<=0&&r>3&&this.clock>1.5&&b.st!=='pass'){ const s=this.sicht(d,L.rea*.6),frei=this.kgBahn(p,z),hoch=rimD(s)>r-.55||hyp(s.x-p.x,s.z-p.z)>2.4&&frei>.9||d.stun>.15,leer=!this.O.some(q=>q!==p&&q!==H&&rimD(q)<2.6)&&!(zug&&rimD(H)<3.6); const gier=this.kgGew&&(this.kgGew(p.team,'klaut')*(d===this.hero?1:0)+this.kgGew(p.team,'hilft')*0)||0; if(leer&&(hoch||frei>1.25)&&frei>.62&&Math.random()<L.cut*.4*(S0.cut||1)*(p.eig==='lob'?this.VT.eig.cut:1)*(hoch?1.6:.5)*(1+gier)){ k.art='cut'; k.u=0; k.cx=p.x; k.cut=rand(3,5.5); return; } k.cut=Math.max(k.cut,0); }
   // Zieht der Ballführer, rutschen alle dorthin, wo der Pass durchkommt
   if(zug&&!k.rutsch){ k.rutsch=1; k.zt=0; } if(!zug) k.rutsch=0; }
  if(!k.z||k.zt<=0){ const bel=this.O.filter(q=>q!==p&&q!==H&&q.k.z).map(q=>q.k.z); k.z=this.kgPlatz(p,H,bel,0); p.spot=k.z; k.zt=rand(1.8,3); }
  // am Platz nie einfrieren: in kleinen Schritten dorthin, wo die Bahn frei ist
  tx=k.z[0]; tz=k.z[1]; this.kgStarr(p,dt); if(hyp(tx-p.x,tz-p.z)<1.15){ if((k.wt=(k.wt||0)-dt)<=0){ k.wt=rand(1,1.6); k.ww=-(Math.sign(k.ww||(p.nr%2?1:-1)))*rand(.72,1.05); } const w=k.ww,r=hyp(k.z[0],k.z[1])||1; tx=k.z[0]+k.z[1]/r*w; tz=Math.max(.4,k.z[1]-k.z[0]/r*w*.85); v=k.starr>.35?2.6:1.4; if(k.starr>.35&&k.wt>.5&&hyp(tx-p.x,tz-p.z)<.4) k.wt=0; }
  if(zug) v=max*.9; this.steer(p,tx,tz,v,15,dt,v<2.6?5:3.2); this.kgBlick(p,zuB,dt); },
 kgBlick(p,a,dt){ const sp=hyp(p.vx,p.vz); this.turn(p,sp>2.6?Math.atan2(p.vx,p.vz):a,dt,9); },
 /* Block am Ball stellen, danach abrollen oder nach außen (Werfer) */
 kgBlock(m,dt,max){
  const s=this.kgSp,p=s&&s.p,b=this.ball; if(!s||b.holder!==p||p.shot||this.raus){ this.kgSpAus(m); m.k.art=''; m.act='spot'; return; } s.t+=dt; const d=this.kgAm(p),r=rimD(p)||1,ux=-p.x/r,uz=-p.z/r;
  if(!s.set){ if(!s.sg) s.sg=Math.sign((m.x-d.x)*-uz+(m.z-d.z)*ux)||1; const tx=d.x-uz*s.sg*.85+ux*.1,tz=d.z+ux*s.sg*.85+uz*.1; this.steer(m,tx,tz,max*1.02,18,dt,6); this.kgBlick(m,Math.atan2(d.x-m.x,d.z-m.z),dt); if(hyp(tx-m.x,tz-m.z)<.32||s.t>1.2&&dist(m,d)<.98){ s.set=1; m.act='screen'; m.vx=m.vz=0; this.emit('screen',{m}); if(!this.kgIch(p)){ p.k.art='zug'; p.k.dir=s.sg; p.k.zugT=0; p.k.um={x:m.x,z:m.z}; p.k.t=.34; p.k.stop=0; } } else if(s.t>2.3){ this.kgSpAus(m); } return; }
  s.st+=dt; m.vx=m.vz=0; this.turn(m,Math.atan2(d.x-m.x,d.z-m.z),dt,12); this.kgBlockDef(s,d,p,m); if(s.st>1.1||s.st>.3&&(rimD(p)<rimD(m)-.15||dist(p,m)>2.6)){ m.act='spot'; this.kgSp=null; this.scrCd=2.2; m.k.art=''; if(m.w.drei>.6&&Math.random()<.6){ m.k.z=[clamp(m.x*1.5,-5.2,5.2),Math.max(3,m.z+1.8)]; m.k.zt=1.6; } else { m.k.art='cut'; m.k.u=0; m.k.cx=m.x||1; } } },

 /* ---------- Würfe ---------- */
 kgWirf(p,fk){
  const d=rimD(p)||1,c=this.contest(p),lay=!fk&&d<2.55,sp=hyp(p.vx,p.vz); this.kgSpAus(); const s=p.shot={v:p.k.wv||0,vc:p.k.wc||0,t:0,T:lay?KG.T.lay:KG.T.wurf,lay,mate:1,fk:fk||0,mp:0,pt:.8,sx:p.x,sz:p.z,mv:clamp((sp-1)/5,0,1),cs:p.k.hold<.9,dr:p.k.cutT<.9,kg:1}; p.k.art='';
  if(lay){ let r=.72; if(p.w.lay>=.45&&d>.9&&sp>2.2&&c<.35+.4*p.w.lay&&this.lane(p,{x:p.x/d*.7,z:p.z/d*.7})>.55){ s.dunk=p.w.lay>.78&&Math.random()<.3?'windmuehle':p.w.lay>.62&&Math.random()<.5?'tomahawk':p.i===2?'zwei':'eins'; s.frei=c<FELD.dunkFrei[0]&&this.lane(p,{x:0,z:.3})>FELD.dunkFrei[1]; s.T+=.06; r=.55; } s.tx=p.x/d*r; s.tz=Math.max(.12,p.z/d)*r;
   if(!s.dunk&&c>.3&&d>1.2&&p.w.lay>=MVab('euro')&&Math.random()<.5){ const w=this.kgAm(p); s.px=-p.z/d; s.pz=p.x/d; s.euro=-Math.sign((w.x-p.x)*s.px+(w.z-p.z)*s.pz)||1; s.tx+=s.px*s.euro*.3; s.tz=Math.max(.1,s.tz+s.pz*s.euro*.3); p.mv={k:'euro',t:0,T:s.T,s:s.euro}; this.emit('move',{k:'euro',p}); } }
  else if(!fk&&d<5&&sp>1.6&&p.w.mid>=MVab('float')&&c>.3){ s.float=1; s.mv=0; s.T*=.75; this.emit('move',{k:'float',p}); }
  for(const e of this.D) if(!this.kgIch(e)) this.kgSiehtWurf(e,p); if(!fk&&this.kgWurfBeginnt) this.kgWurfBeginnt(p); },
 kgShot(p,dt){
  const s=p.shot; s.t+=dt; this.turn(p,Math.atan2(-p.x,-p.z),dt,14);
  if(s.done){ const q=Math.max(0,this.t-s.rel-(s.hang||0)); p.y=Math.max(0,s.y0-q*q*5); p.vx*=.95; p.vz*=.95; if(q>.42&&p.y<=0) p.shot=null; return; }
  const u=clamp(s.t/s.T,0,1); s.mp=u*s.pt;
  if(s.fk){ p.vx*=.92; p.vz*=.92; if(u>=.44){ p.shot=null; p.fakeT=.12; this.emit('oppFake',{p}); p.k.t=.02; const d=this.kgAm(p); if(d.air||d.land>0){ p.k.burst=.45; } } return; }
  if(s.lay){ const e=s.euro?this.euroWeg(s,u)*.8:0; p.vx=(lerp(s.sx,s.tx,u)+(e?e*s.px:0)-p.x)*20; p.vz=(lerp(s.sz,s.tz,u)+(e?e*s.pz:0)-p.z)*20; p.y=(s.dunk?1:.6)*Math.sin(clamp((u-.3)/.7,0,1)*Math.PI/2); }
  else { const f=s.float?.98:.94; p.vx*=f; p.vz*=f; p.y=.46*Math.sin(clamp((u-.42)/.58,0,1)*Math.PI/2); }
  s.y0=p.y; if(s.t<s.T) return;
  const d=s.lay?hyp(s.sx,s.sz):rimD(p),c=this.contest(p),three=!s.lay&&this.isThree(p),art=s.lay?'nah':three?'drei':'mid',rd=rimD(p)||1; let by=null; s.done=1; s.rel=this.t; s.hang=0;
  const Q=quote(art,(art==='nah'?p.w.lay:three?p.w.drei:p.w.mid)+(p.eck&&three&&p.z<2.2?p.eck:0),c,d,{mv:s.mv,cs:s.cs,dr:s.dr,dunk:s.dunk,frei:s.frei&&c<.6,float:s.float,euro:s.euro});
  // Block: Lukas mit seinem Sprung wie immer, alle anderen mit derselben Chance wie gegen Lukas
  { const h=this.hero; if(this.D.includes(h)&&this.kgIch(h)&&h.air&&!h.reb&&h.y>S.GEG.blockHoehe&&h.vy>S.GEG.blockSpaet){ const g=dist(h,p); if(g<S.GEG.blockWeite){ const vor=((h.x-p.x)*-p.x+(h.z-p.z)*-p.z)/((g||1)*rd)>-.25; let k=(g<1.05?.8:.5)*(.75+.5*this.st.def); if(!vor) k*=.4; if(s.dunk) k*=.6; if(Math.random()<k) by=h; } } }
  if(!by&&c>.6){ const e=this.D.filter(q=>q.air&&!this.kgIch(q)&&dist(q,p)<BLOCK.weite).sort((x,y)=>dist(x,p)-dist(y,p))[0]; if(e&&Math.random()<lerp(...BLOCK[art],this.lvOf(e))*(s.dunk?FELD.dunkBlock:1)*(s.float?.3:1)*(s.lay?(e.eig==='turm'?1.6:1)*(e.k.ank&&this.kgDArt()==='zone'?KG.wand:1):1)) by=e; }
  if(this.kgWurfOrt) this.kgWurfOrt(p,art); if(this.kgProtW) this.kgProtW(p,art,c,Q,s); if(by){ this.emit(p.team==='a'?'mshot':'oshot',{mate:1,c,three,d,made:false,lay:s.lay,m:p,block:1}); this.swat(p,s,by); this.predict(); return; }
  { const h=this.hero,g=dist(h,p); if(this.D.includes(h)&&this.kgIch(h)&&h.air&&!h.reb&&g<.95){ const vor=((h.x-p.x)*-p.x+(h.z-p.z)*-p.z)/((g||1)*rd)>-.1; if(Math.random()<S.GEG.blockFoul[vor?0:1]) this.shootFoul(h,three); } this.kontakt(p,s.lay,three); }
  const made=Math.random()<Q; s.hang=s.dunk?(made?HANG[s.dunk]:.04):0; this.last={mate:1,opp:p.team==='b'?1:0,c,three,d,made,lay:s.lay,dunk:!!s.dunk&&made,q:Q}; this.emit(p.team==='a'?'mshot':'oshot',{...this.last,m:p}); this.launch(p,made,three?3:2,made?0:pick([-.1,.1,0]),s.lay,s.dunk); },

 /* ---------- Ball ---------- */
 kgFang(m,wie){ const b=this.ball; this.H=m; b.st='drib'; b.holder=m; m.hold=m.k.hold=0; m.k.t=.05; m.k.art=''; m.k.cuts=m.k.zugN=m.k.fakeN=m.k.stepN=0; m.k.z=null; m.k.raus=0; m.k.schau=wie==='pass'?rand(...KG.schau):0; m.act='spot'; this.catchT=0; this.still=0; this.hist.length=0; if(m===this.hero){ this.kontaktH=true; this.lv.x=m.vx; this.lv.z=m.vz; } if(this.kgBekommt) this.kgBekommt(m,wie); },
 kgBallStep(dt){
  const b=this.ball; if(b.st==='pass'){ b.t+=dt; const u=clamp(b.t/b.T,0,1),m=b.to; if(!b.lob||b.lob.ich){ b.p1.x=lerp(b.p1.x,m.x,u*u*.5); b.p1.z=lerp(b.p1.z,m.z,u*u*.5); } b.x=lerp(b.p0.x,b.p1.x,u); b.z=lerp(b.p0.z,b.p1.z,u); b.y=lerp(b.p0.y,b.p1.y,u)+Math.sin(u*Math.PI)*b.T*b.bogen;
   if(!this.over&&!(b.lob&&u>.15&&u<.8)) for(const d of this.D){ const nah=hyp(d.x-b.x,d.z-b.z); if(this.kgIch(d)){ if(d.poke&&u<.96&&nah<.95||nah<.42&&u<.93&&u>.08&&!b.tried.has(d)&&(b.tried.add(d),Math.random()<.3+.4*this.st.def)){ this.kgAb(d); return; } continue; } if(b.tried.has(d)||d.stun>0||d.fall>0) continue; if(nah<.5&&u<.93){ b.tried.add(d); const kurz=u*b.T*12.5<1.5; if(Math.random()<((b.lob?lerp(...this.MV.lob.hand,d.w.def):kurz?KG.hand.nah:KG.hand.weit)*(.75+.5*d.w.def)+(this.kgS(d).d.hand||0)+(d.hd||0)+(d.eig==='dieb'?this.VT.eig.dieb:0))*(1.35-.7*b.from.w.pas)){ this.kgAb(d); return; } } }
   if(u>=1){ if(this.over){ b.st='held'; b.holder=m; b.lob=null; return; } const oben=!!b.lob; if(oben&&this.lobDa()) return; this.kgFang(m,'pass'); m.k.von=b.from; this.emit('catch',{m}); if(oben&&this.kgIch(m)&&this.fang){ this.fang=0; this.lobIch(); } } return; }
  if(b.st!=='loose'){ const st=b.st,H=this.H; this.ballStep(dt); if(b.st==='net'&&st==='shot'&&this.over){ const p=this.passer; this.over.ast=p===this.hero&&b.by!==p&&this.lz-(this.passT??-9)<3.2?1:0; this.over.von=b.by; this.over.pass=p; } return; }
  b.t+=dt; b.vy-=9.8*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.z+=b.vz*dt;
  if(b.y<.13){ b.y=.13; this.land=null; if(b.vy<-.8){ this.emit('bounce',{v:-b.vy}); b.vy*=-.62; b.vx*=.8; b.vz*=.8; } else b.vy=0; }
  if(b.z<-1.15&&b.y>2.6&&Math.abs(b.x)<1){ b.z=-1.15; b.vz=Math.abs(b.vz)*.6; } b.x=clamp(b.x,-this.C.hw-.8,this.C.hw+.8); b.z=clamp(b.z,-3,this.C.z1+1.6);
  if(this.over||b.t<=.22) return; let w=null,bd=9; const gl=!this.def&&this.vor('glass'),glas=p=>gl&&p.team==='a'; for(const p of this.all){ const q=hyp(p.x-b.x,p.z-b.z),ich=this.kgIch(p); if(p.reb) p.reb.near=Math.min(p.reb.near,q); if(p.fall>0||p.stun>0||(ich&&(p.shot||p.land>0))||(p.reb&&p.vy<-1.7)) continue; const R=(p.w.reb*.7+p.w.ath*.3)+(p.eig==='brett'?.2:0)+(glas(p)?this.VT.reb:0),top=2.45+p.y*(p.reb?1:lerp(...REB.gh,R)),re=b.y<top?(p.reb?REB.r*(.7+.6*this.st.reb):lerp(.54,.72,R)*(this.D.includes(p)||glas(p)?1:.86)):0; if(q<re&&q<bd){ bd=q; w=p; } if(q<1&&b.y>2.3&&b.vy<0&&b.y+b.vy*.25<2.95&&!p.air&&!ich) this.jump(p,lerp(...REB.gv,R)); }
  if(w){ this.land=null; if(this.D.includes(w)){ b.st='held'; b.holder=w; this.emit('catch',{m:w}); this.verloren('rebound',{by:w,jump:!!w.reb}); } else { this.kgFang(w,'oreb'); this.clock=Math.max(this.clock,7); this.fakes=0; this.geblockt=0; this.kgPlaetze(); this.emit('oreb',{m:w,jump:!!w.reb}); } }
  else { const [ax,a0,a1]=this.C.aus,r=b.y<.3?.1:.7; if(Math.abs(b.x)>ax+r||b.z<a0-r||b.z>a1+r) this.end('rebound',{aus:1}); else if(b.t>3) this.end('rebound'); } },
 kgAb(d){ const b=this.ball; if(b.lob){ b.lob.m.lobT=0; b.lob=null; } b.st='held'; b.holder=d; this.emit('steal',{d,pass:1}); this.verloren('intercept'); }
});
const MVab=k=>({euro:.58,float:.66,step:.62,dreh:.74})[k], r3=v=>Math.round(v*1e3)/1e3;

/* ---------- Anschluss an die bestehende Logik ---------- Jede Methode verhält sich ohne gn genau wie vorher */
const P=Sim.prototype, um=(n,f)=>{ const alt=P[n]; P[n]=function(...a){ return this.gn?f.call(this,alt,...a):alt.apply(this,a); }; };
um('reset',function(alt){ alt.call(this); this.kgReset(); });
um('step',function(alt){ if(this.ft) return alt.call(this); this.kgStep(); });
um('lvOf',function(alt,p){ return p&&p.w?clamp(p.w.def+(p.k.wach||0),0,1):this.lvl; });
um('contest',function(alt,p){ let c=0; const rd=rimD(p)||1; for(const d of this.D){ if(d.fall>0) continue; const g=dist(p,d); if(g>2.3) continue; const dir=((d.x-p.x)*-p.x+(d.z-p.z)*-p.z)/((g||1)*rd); let k=clamp((2.15-g)/1.3,0,1)*(dir>.3?1:dir>-.3?.75:.42); k*=d.stun>0?.25:d.air?(d.y>.12?1.05:.8):.78; k*=.85+.3*(d.w?d.w.def:.5)+(d.eig==='turm'&&rd<2.6?.12:0); c=Math.max(c,k); } return clamp(c,0,1); });
um('wechsel',function(alt,f){ const w=this.ball.holder; for(const p of this.all) p.k={...p.k,art:'',z:null,cut:rand(.4,2),nach:0,um:null}; this.kgSp=null; this.kgR=null; this.kh={art:'',t:0,d:null,err:0}; alt.call(this,f); this.kgFang(w,'wechsel'); this.kontaktH=w===this.hero; this.kgPlaetze(); });
um('stell',function(){ this.kgPlaetze(); });
um('zieh',function(){ const p=this.H; if(this.kgIch(p)||!p.k) return; p.k.art='zug'; p.k.zugT=.25; p.k.stop=0; p.k.burst=.5; p.k.t=.2; const d=this.hero,r=rimD(p)||1; p.k.dir=-(Math.sign((d.x-p.x)*(p.z/r)-(d.z-p.z)*(p.x/r))||1); });
um('throwTo',function(alt,p,m){ alt.call(this,p,m); this.passT=this.lz; if(this.kgPasst) this.kgPasst(p,m); });
um('swat',function(alt,p,s,by){ alt.call(this,p,s,by); this.predict(); });
/* Screen-Knopf: mit Ball holt er den passenden Mitspieler, ohne Ball stellt Lukas selbst einen (PICK) */
/* Die Wende nach dem Herausbringen ist kein Crossover: Der Verteidiger steht noch vor dem Korb */
um('cross',function(alt,hv,hs){ const p=this.phase; if(this.lz<(this.drT??-9)+.45) this.phase='wende'; alt.call(this,hv,hs); if(this.phase==='wende') this.phase=p; });
/* Körper: Wer beim Zug in jemanden hineinläuft, der schon vor ihm steht, kommt kaum durch. Am eigenen Gegenspieler etwas leichter als an der Hilfe, die wartet */
um('koerper',function(alt,a,c,dx,dz){ const H=this.H,b=this.ball; if(a!==H&&c!==H||a.team===c.team||b.holder!==H||this.raus) return [.5,.5]; const d=a===H?c:a,sg=a===H?1:-1,r=rimD(H)||1,vor=(-H.x*dx*sg-H.z*dz*sg)/r; if(d.stun>0) return a===H?[.15,.85]:[.85,.15]; const x=this.kgIch(d)?0:Math.max(this.kgGew(d.team,'nah'),this.kgGew(d.team,'zug')*.7),w=vor>.45?lerp(d.man===H?KG.koerper[0]:KG.koerper[1],KG.koerper[2],x):.4; return a===H?[w,1-w]:[1-w,w]; });
um('screen',function(alt,selbst){ if(this.over||this.phase!=='live'||this.raus) return false; if(this.pickMann) return this.pick(); if(!this.mine||this.kgSp) return false; const s=this.kgBlocker(this.hero,this.kgL('a')); if(!s) return false; this.kgRuf(this.hero,s.m,selbst); return true; });
/* Ein kurzer Tipp auf „Wurf“ ohne Ball ist ein Ruf nach dem Ball: Er gilt KG.ruf Sekunden, auch nach dem Loslassen */
um('release',function(alt,...a){ const c=this.call; alt.apply(this,a); if(!this.mine&&!this.def) this.call=c; });
um('press',function(alt,vor){ const h=this.hero,war=h.shot,c=this.call; alt.call(this,vor); if(this.call>c) this.call=KG.ruf; if(h.shot&&h.shot!==war){ for(const d of this.B){ d.see=0; if(!this.def) this.kgSiehtWurf(d,h); } { const x=k=>this.kgGew('b',k),l=h.shot.lay; this.tm={...this.tm,block:this.def?0:l?Math.max(x('nah'),x('zug'))*KG.liest[0]+(this.kgDArt()==='zone'?(KG.wand-1)/2:0):Math.max(this.isThree(h)?x('drei'):x('mid'),x('step'),x('cross'))*KG.liest[1]}; } if(this.kgWurfBeginnt) this.kgWurfBeginnt(h); } });
um('pass',function(alt,...a){ const c=this.call,r=alt.apply(this,a); if(this.call>c) this.call=KG.ruf; return r; });
um('shoot',function(alt,mp){ const h=this.hero,d=rimD(h),s=h.shot; if(s&&this.kgWurfOrt&&!this.over) this.kgWurfOrt(h,s.lay?'nah':this.isThree(h)?'drei':'mid'); alt.call(this,mp); });
const X={KG,STILE,quote}; if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})(typeof module!=='undefined'?{...require('./sim.js'),GEG:require('./gegner.js').GEG}:{Sim,DT,rimD,dist,hyp,clamp,rand,lerp,pick,FELD,BLOCK,ANKLE,FOUL,HANG,REB,STURZ,GEG});
if(typeof module!=='undefined') Object.assign(module.exports,require('./klugdef.js'));
