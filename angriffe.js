(S=>{
'use strict';
/* Vier Szenen für den eigenen Angriff, nur Halle, nicht im Platzhirsch. Erweitert Sim aus sim.js, läuft auch in Node. Wann sie kommen, entscheidet regie.js. aus=1: ab da spielen alle weiter wie in einem normalen Angriff (szNeuAus in chancen.js).
   Falle: new Sim({zange:{}}), Zustand sim.za. Zwei Gegner ducken sich (Haltung „lauert“, Ruf), stürzen dann auf Lukas zu und machen zu. Vorher kommt er zwischen ihnen durch oder spielt den freien Mann an, der winkt.
   Rücken zum Korb: new Sim({post:{}}), Zustand sim.pu. Sein Verteidiger drückt sichtbar auf eine Seite (dr 1, -1), dreht er sich zur anderen, ist er vorbei.
   Doppelpass: new Sim({geben:{}}), Zustand sim.gib. Abspielen zum Mann, der winkt, loslaufen, der Ball kommt im Lauf zurück.
   Letzter Angriff: new Sim({letzter:{},zeit}), Zustand sim.le. Die Restzeit läuft, sein Mann wartet ab, bis Lukas losgeht. Was nach dem Abschluss übrig ist, bekommt der Gegner (karriere.js). */
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick}=S;
/* pause: Zeit zum Erfassen. ich: Platz von Lukas [Winkel von, bis], [Entfernung]. steht: so lange passiert nichts, duckt: so lange sieht man es kommen. v: So schnell stürzen sie los (schwach, stark). zu: So nah stehen dann beide, spaet: spätestens dann ist zu.
   schlupf: ab so vielen Sekunden nach dem Losstürzen kommt er durch, weg: so sehr muss er zum Korb ziehen, stun: so lange stehen beide danach falsch (schwach, stark), ruhe: so viel später hilft jemand. griff: So lange hat er in der Falle, bis sie zugreifen, ende: dann lösen sie sich. zurueck: so lange braucht der zweite nach dem Pass, bis er umdreht. breit: Feld im Meter, wenn beide dran sind
   frei: Zuschlag auf die Quote des freien Manns [zu früh, beide unterwegs], frist: so viele Sekunden lang */
const ZA={pause:.5,ich:[[.8,1.02],[7.5,7.9]],steht:[.3,.7],duckt:.5,v:[5.6,6.3],zu:1.18,spaet:1.05,schlupf:.06,weg:.5,stun:[.75,.5],ruhe:.2,zurueck:[.8,.5],griff:.85,ende:2.6,breit:.6,frei:[.04,.2],frist:2,uhr:[8,10],ruf:['Holt ihn euch!','Jetzt, zu zweit!','Falle!']};
/* ich wie oben. vor, seit: So steht er hinter Lukas, seit zur Seite, auf der er drückt. erst: So lange bleibt die erste Seite, dann: danach wechselt er so oft, rueber: so lange dauert der Wechsel. T: Dauer der Drehung, stun: so lange steht er danach falsch (schwach, stark), ruhe: so viel später hilft jemand. schiebt: so schnell geht es gerade zum Korb, bis: höchstens so nah
   hilft: So oft kommt nach der Drehung sofort ein zweiter unter den Korb. falsch: so lange steckt Lukas nach der falschen Seite fest, hilfe: Dann kommt ein zweiter dazu und die Szene ist vorbei, kostet: So viel früher nach einem Fehlversuch */
const PU={pause:.6,ich:[[.75,1.02],[3.1,3.5]],vor:.78,seit:.62,erst:[1.3,1.9],dann:[1.1,1.7],rueber:.22,T:.42,stun:[.8,.5],hilft:[.35,.65],ruhe:.12,schiebt:.75,bis:2.2,falsch:.55,hilfe:[4,3.3],kostet:1,uhr:[8,10]};
/* ich wie oben. er: Platz des Mitspielers, eng: So nah steht Lukas' Verteidiger. schaut: So lange sieht der nach dem Pass nur dem Ball nach (schwach, stark). zurueck: Wann der Ball kommt: ab bis Meter vor dem Korb, bei weniger als von auch im Stehen, Tempo zum Korb (oder sobald Lukas ruft), so frei ist die Bahn. wartet: So lange hält der Mitspieler den Ball, solo: spielt Lukas nicht ab, geht es nach so vielen Sekunden normal weiter. hilfe: So oft tritt der Verteidiger des Mitspielers noch in den Weg (schwach, stark) */
const GI={pause:.5,ich:[[.1,.42],[7.3,7.7]],er:[[1.5,2.1],[4.4,4.9]],eng:1.05,schaut:[1.5,1.2],v:[4.9,5.6],zurueck:{von:2.6,bis:5,v:2.2,bahn:.42,vor:.05},wartet:2.6,solo:4.5,hilfe:[.4,.7],uhr:[9,11],ruf:['Lauf!','Los, lauf!','Geh durch!']};
/* zeit: Restzeit am Anfang, lock: So weit steht sein Verteidiger weg, los: Geht Lukas so weit an ihn heran, geht es los, nah: Sind nur noch so viele Sekunden übrig, rückt er von selbst auf. */
const LE={pause:.5,zeit:[8.6,9.8],lock:2.7,los:7.3,nah:4.3,start:8.6};
const L2=(p,l)=>lerp(p[0],p[1],l), los=(p,x,z)=>{ p.x=x; p.z=z; p.vx=p.vz=0; p.spot=[x,z]; };
const alt={lobWahl:Sim.prototype.lobWahl,win:Sim.prototype.win,szNeuIdle:Sim.prototype.szNeuIdle};

Object.assign(Sim.prototype,{ ZA,PU,GI,LE,
 /* Aus sim.js: Einstellungen übernehmen, Aufstellung, ein Schritt, Lukas' eigene Bewegung */
 anOpt(o,ok){ this.za=ok&&o.zange?{...o.zange}:null; this.pu=ok&&!this.za&&o.post?{...o.post}:null; this.gib=ok&&!this.za&&!this.pu&&o.geben?{...o.geben}:null; this.le=ok&&!this.za&&!this.pu&&!this.gib&&o.letzter&&this.zeit!=null?{...o.letzter}:null; return !!(this.za||this.pu||this.gib||this.le); },
 anReset(){ this.anF=this.anHilf=null; if(this.za) this.zaReset(); else if(this.pu) this.puReset(); else if(this.gib) this.giReset(); else if(this.le) this.leReset(); if(this.zeit!=null) this.clock=Math.min(this.clock,this.zeit); },
 anStep(Y,dt){ Y.t+=dt; if(this.over||this.hero.fall>0){ this.anEnde(Y,dt); return; } if(Y===this.za) this.zaStep(dt); else if(Y===this.pu) this.puStep(dt); else if(Y===this.gib) this.giStep(dt); else this.leStep(dt); },
 anEnde(Y,dt){ for(const p of this.all) p.hal=''; this.szNeuAus(Y); this.szNormal(dt); },
 /* Lukas dreht sich gerade vorbei oder steht mit dem Rücken zum Korb: true = heroStep hat nichts zu tun */
 anHero(dt){ return !!this.pu&&!this.pu.aus&&this.mine&&!this.hero.shot&&!this.hero.air&&this.hero.stun<=0&&this.hero.fall<=0&&this.puHero(dt); },
 szNeuIdle(dt){ alt.szNeuIdle.call(this,dt); const h=this.hero; if(this.pu) this.turn(h,Math.atan2(h.x,h.z),dt,30); },
 /* Vier Mitspieler auf ihre Plätze, jeder Verteidiger zwischen Mann und Korb */
 anPlatz(P){ for(const p of this.O) if(p!==this.hero) los(p,...P[p.i]); for(const d of this.D){ const m=d.man,r=rimD(m)||1,g=m===this.hero?1.5:r<4?1.1:1.9; los(d,m.x*(1-g/r),m.z*(1-g/r)); } const h=this.hero,b=this.ball; b.x=h.x; b.z=h.z; for(const p of this.all) if(p!==h) p.a=Math.atan2(h.x-p.x,h.z-p.z); h.a=Math.atan2(-h.x,-h.z); this.still=0; },
 /* Alle, die in der Szene nichts zu tun haben, bleiben bei sich. ohne: Liste der Beteiligten */
 anRuhe(dt,ohne){ const b=this.ball,h=this.hero; for(const p of this.O){ if(p===h||ohne.includes(p)) continue; this.steer(p,p.spot[0],p.spot[1],2.4,10,dt); this.turn(p,Math.atan2(b.x-p.x,b.z-p.z),dt,9); }
  for(const d of this.D){ if(ohne.includes(d)) continue; d.hands=0; const m=d.man,r=rimD(m)||1,g=r<4?1.1:1.9; this.steer(d,m.x*(1-g/r),m.z*(1-g/r),2.8,12,dt); this.turn(d,Math.atan2(b.x-d.x,b.z-d.z),dt,9); } },
 /* Wirft Lukas, gehen die Verteidiger in seiner Nähe mit hoch */
 anStoert(L){ const h=this.hero,s=h.shot; if(!s||s.done) return; for(const d of L) if(!d.air&&d.stun<=0&&dist(d,h)<(s.lay?1.75:1.6)){ d.hands=1; if(s.mp>(s.lay?.38:.52)&&d.land<=0) this.jump(d,3.1); } },
 /* Der freie Mann wirft nach dem Pass in Ruhe */
 anQuote(m){ const f=this.anF; return f&&f.m===m&&this.t<f.bis?f.q:0; },
 /* Ein Helfer tritt sichtbar unter den Korb: Solange er im Weg steht, gibt es nur den Korbleger, dafür ist sein Mann frei */
 anHelf(d,t){ if(!d||d.stun>0) return; this.helper=this.anHilf=d; this.helpArt='voll'; this.helpT=t; this.rot=null; const m=d.man; if(m&&m!==this.H&&m.act==='spot'&&rimD(m)>3){ m.act='cut'; m.actT=0; } },
 anWand(h){ const d=this.anHilf; return d.stun<=0&&d.fall<=0&&hyp(d.x-h.x*.3,d.z-.5)<2.2&&rimD(d)<rimD(h)+.2; },
 lobWahl(p,m){ return this.gib&&!this.gib.aus?false:alt.lobWahl.call(this,p,m); },
 win(c){ const w=alt.win.call(this,c),z=this.za; if(z&&!z.aus&&z.ph==='zu'&&!(this.hero.shot&&this.hero.shot.frei)){ w.p*=ZA.breit; w.g*=.5+.5*ZA.breit; } return w; },

 /* ---------- Falle ---------- */
 zaReset(){ const z=this.za,h=this.hero,s=Math.random()<.5?1:-1,w=rand(...ZA.ich[0]),r=rand(...ZA.ich[1]),f=this.O[pick([1,3,4])],R=this.O.filter(p=>p!==h&&p!==f&&p.i!==2),d=this.onBall; los(h,s*Math.sin(w)*r,Math.cos(w)*r);
  this.anPlatz({[f.i]:[-s*rand(.6,1.5),7.6],2:[-s*2.7,1.2],[R[0].i]:[s*6.95,.6],[R[1].i]:[-s*6.2,3.6]}); Object.assign(z,{t:0,aus:0,ph:'steht',pt:0,wann:rand(...ZA.steht),s,f:f.i,d:this.D.indexOf(d),e:this.D.indexOf(this.D.find(q=>q.man===f))}); this.wait=ZA.pause; this.clock=rand(...ZA.uhr);
  const e=this.D[z.e]; los(e,lerp(f.x,h.x,.3)*.86,lerp(f.z,h.z,.3)*.84); },
 zaStep(dt){ const z=this.za,h=this.hero,b=this.ball,d=this.D[z.d],e=this.D[z.e],f=this.O[z.f],L=this.lvl,I=this.inp,r=rimD(h)||1,ux=-h.x/r,uz=-h.z/r,q=Math.sign((e.x-h.x)*-uz+(e.z-h.z)*ux)||1,ge=dist(e,h),gd=dist(d,h); z.pt+=dt;
  if(b.holder!==h){ if(b.st==='pass'&&b.from===h){ const weit=z.ph==='lauf'||z.ph==='zu'; if(weit&&b.to===f) this.anF={m:f,q:ZA.frei[1],bis:this.t+ZA.frist}; else if(b.to===f) this.anF={m:f,q:ZA.frei[0],bis:this.t+ZA.frist}; if(z.ph!=='zu'||z.pt<.3) b.sicher=true; if(weit) e.stun=Math.max(e.stun,L2(ZA.zurueck,L)); } this.anEnde(z,dt); return; }
  const zug=I.m>.5&&I.x*ux+I.z*uz>ZA.weg;
  if(z.ph==='steht'&&z.pt>z.wann){ z.ph='duckt'; z.pt=0; this.emit('frei',{m:f}); this.emit('zuruf',{p:e,k:'klug',text:pick(ZA.ruf)}); }
  else if(z.ph==='duckt'&&z.pt>ZA.duckt){ z.ph='lauf'; z.pt=0; } else if(z.ph==='lauf'&&(ge<ZA.zu&&gd<ZA.zu+.1||z.pt>ZA.spaet)){ z.ph='zu'; z.pt=0; this.emit('zu',{d,e}); }
  if(z.ph!=='steht') f.hal='ruft';
  if(z.ph==='steht'&&r<6.4||z.ph==='duckt'&&r<6.2){ this.setHelper(d,h,0); this.helper=e; this.helpArt='voll'; this.helpT=1; this.anEnde(z,dt); return; } // geht los, bevor sie kommen: Der zweite hilft einfach
  if(z.ph==='lauf'&&z.pt>ZA.schlupf&&zug&&ge<3.4&&!h.shot){ for(const p of [d,e]){ p.stun=Math.max(p.stun,L2(ZA.stun,L)); p.vx*=.35; p.vz*=.35; } z.durch=1; this.burst=.6; this.warte=ZA.ruhe; this.emit('durch',{d,e}); this.anEnde(z,dt); return; }
  this.anRuhe(dt,[d,e]); const lauert=z.ph==='duckt'; d.hal=e.hal=lauert?'lauert':''; this.anStoert([d,e]);
  if(z.ph==='steht'||lauert){ const g=1.75; this.steer(d,h.x+ux*g+uz*q*(lauert?.75:.1),h.z+uz*g-ux*q*(lauert?.75:.1),3.6,16,dt); if(lauert) this.steer(e,h.x+ux*1.9-uz*q*3,h.z+uz*1.9+ux*q*3,2,14,dt); else this.steer(e,e.spot[0],e.spot[1],2,10,dt); }
  else { const v=L2(ZA.v,L),zu=z.ph==='zu',a=zu?.6:.75,k=zu?.5:.68; this.steer(d,h.x+ux*a+uz*q*k,h.z+uz*a-ux*q*k,zu?v:3.2,22,dt); this.steer(e,h.x+ux*a-uz*q*k,h.z+uz*a+ux*q*k,v,26,dt,6); d.hands=e.hands=1; }
  for(const p of [d,e]) this.turn(p,Math.atan2(h.x-p.x,h.z-p.z),dt,12);
  if(z.ph==='zu'){ if(z.pt>ZA.griff&&!z.griff&&!h.shot){ z.griff=1; const p=gd<ge?d:e; p.poke={t:0}; p.pokeCd=9; this.emit('poke',{d:p}); } for(const p of [d,e]) if(p.poke) this.poke(p,dt); if(z.pt>ZA.ende||ge>2.6&&gd>2.2) this.anEnde(z,0); } },

 /* ---------- Rücken zum Korb ---------- */
 puReset(){ const z=this.pu,h=this.hero,s=Math.random()<.5?1:-1,w=rand(...PU.ich[0]),r=rand(...PU.ich[1]),R=this.O.filter(p=>p!==h&&p.i!==2),d=this.onBall; los(h,s*Math.sin(w)*r,Math.cos(w)*r);
  this.anPlatz({2:[-s*2.9,1],[R[0].i]:[s*5.2,5.2],[R[1].i]:[-s*.8,7.6],[R[2].i]:[-s*6.4,3.4]}); Object.assign(z,{t:0,aus:0,s,d:this.D.indexOf(d),dr:Math.random()<.5?1:-1,q:0,wt:rand(...PU.erst),fest:0,sp:null,ende:L2(PU.hilfe,this.lvl)}); z.q=z.dr; this.wait=PU.pause; this.clock=rand(...PU.uhr); h.a=Math.atan2(h.x,h.z); this.ball.st='held'; const u=this.puPlatz(); los(d,...u); d.a=Math.atan2(h.x-d.x,h.z-d.z); d.hal='drueckt'; d.dr=this.puArm(); },
 /* Platz des Verteidigers hinter Lukas */
 puPlatz(){ const z=this.pu,h=this.hero,r=rimD(h)||1,ux=-h.x/r,uz=-h.z/r,q=z.q*PU.seit; return [h.x+ux*PU.vor-uz*q,h.z+uz*PU.vor+ux*q]; },
 /* Welcher Arm drückt: aus Sicht des Verteidigers, der zu Lukas schaut */
 puArm(){ return this.pu.dr; },
 puHero(dt){ const z=this.pu,h=this.hero,I=this.inp,r=rimD(h)||1,ux=-h.x/r,uz=-h.z/r,d=this.D[z.d]; this.catchT=9; this.cutCd=.3; this.stopT=0; this.hes=0;
  if(z.sp){ const p=z.sp; p.t+=dt; const u=clamp(p.t/PU.T,0,1); h.vx=2*(1-u)*(p.b[0]-p.a[0])/PU.T+2*u*(p.c[0]-p.b[0])/PU.T; h.vz=2*(1-u)*(p.b[1]-p.a[1])/PU.T+2*u*(p.c[1]-p.b[1])/PU.T; this.turn(h,Math.atan2(h.vx,h.vz),dt,14); this.lv.x=h.vx; this.lv.z=h.vz; if(u>=1){ z.fertig=1; this.burst=.4; } return true; }
  z.fest-=dt; const vor=I.x*ux+I.z*uz,q=I.x*-uz+I.z*ux; let x=0,y=0;
  if(this.phase==='live'&&I.m>.45&&z.fest<=0){ if(vor<-.75){ z.raus=1; return false; }
   if(Math.abs(q)>.3){ const sg=Math.sign(q); if(z.q*sg<.2){ this.puDreh(sg); return true; } z.fest=PU.falsch; z.ende-=PU.kostet; z.ff=(z.ff||0)+1; h.vx+=-uz*sg*1.6; h.vz+=ux*sg*1.6; this.emit('zuSeite',{d}); }
   else if(r>PU.bis){ x=ux*PU.schiebt; y=uz*PU.schiebt; } }
  const k=1-Math.exp(-dt*9); h.vx+=(x-h.vx)*k; h.vz+=(y-h.vz)*k; this.lv.x=this.lv.z=0; this.still=0; this.turn(h,Math.atan2(h.x,h.z),dt,12); return true; },
 /* Er dreht sich um ihn herum zum Korb */
 puDreh(sg){ const z=this.pu,h=this.hero,d=this.D[z.d],r=rimD(h)||1,ux=-h.x/r,uz=-h.z/r,nx=-uz*sg,nz=ux*sg,vor=Math.min(1.45,r-1.35); z.sp={t:0,sg,a:[h.x,h.z],b:[h.x+nx*.95+ux*.15,h.z+nz*.95+uz*.15],c:[h.x+nx*.62+ux*vor,h.z+nz*.62+uz*vor]};
  h.mv={k:'dreh',t:0,T:PU.T,s:sg}; this.vorbei=d; d.stun=Math.max(d.stun,PU.T+L2(PU.stun,this.lvl)-.25); d.vx=d.vz=0; d.hal=''; this.warte=PU.ruhe; if(Math.random()<L2(PU.hilft,this.lvl))this.anHelf(this.D.find(q=>q.man===this.O[2]),1.4); this.ball.st='drib'; this.emit('move',{k:'dreh',p:h}); this.emit('gedreht',{d}); },
 puStep(dt){ const z=this.pu,h=this.hero,b=this.ball,d=this.D[z.d],L=this.lvl; if(b.holder!==h||z.fertig||z.raus||z.t>z.ende&&!z.sp&&!h.shot){ if(b.holder===h) b.st='drib'; if(!z.fertig&&!z.raus&&b.holder===h){ const o=this.D.filter(q=>q!==d).sort((p,q)=>dist(p,h)-dist(q,h))[0]; this.helper=o; this.helpArt='voll'; this.helpT=1.2; } this.anEnde(z,dt); return; }
  this.anRuhe(dt,[d]); if(z.sp){ this.steer(d,d.x,d.z,1,14,dt); d.hal=''; const q=this.helper; if(q){ const r=rimD(h)||1; this.steer(q,h.x/r*1.15,h.z/r*1.15,5,20,dt); this.turn(q,Math.atan2(h.x-q.x,h.z-q.z),dt,12); q.hands=1; this.anStoert([q]); } return; } if(h.shot){ this.anStoert([d]); this.steer(d,h.x*.8,h.z*.8,3,16,dt); return; }
  if((z.wt-=dt)<=0){ z.dr*=-1; z.wt=rand(...PU.dann); } z.q+=clamp(z.dr-z.q,-dt*2/PU.rueber,dt*2/PU.rueber); const u=this.puPlatz(); d.hal='drueckt'; d.dr=this.puArm(); this.steer(d,u[0],u[1],4.6,30,dt,12); this.turn(d,Math.atan2(h.x-d.x,h.z-d.z),dt,14); },

 /* ---------- Doppelpass ---------- */
 giReset(){ const z=this.gib,h=this.hero,s=Math.random()<.5?1:-1,w=rand(...GI.ich[0]),r=rand(...GI.ich[1]),m=this.O[2],R=this.O.filter(p=>p!==h&&p!==m),d=this.onBall; los(h,s*Math.sin(w)*r,Math.cos(w)*r);
  this.anPlatz({2:[-s*rand(...GI.er[0]),rand(...GI.er[1])],[R[0].i]:[s*6.95,.6],[R[1].i]:[-s*6.95,.8],[R[2].i]:[s*6.3,3.9]}); Object.assign(z,{t:0,aus:0,ph:'ball',pt:0,s,hf:Math.random()<L2(GI.hilfe,this.lvl)?1:0,m:m.i,d:this.D.indexOf(d),e:this.D.indexOf(this.D.find(q=>q.man===m))}); const e=this.D[z.e],k=rimD(m),g=rimD(h); los(e,m.x*(1-.95/k),m.z*(1-.95/k)); los(d,h.x*(1-GI.eng/g),h.z*(1-GI.eng/g)); this.wait=GI.pause; this.clock=rand(...GI.uhr); },
 giStep(dt){ const z=this.gib,h=this.hero,b=this.ball,m=this.O[z.m],d=this.D[z.d],e=this.D[z.e],L=this.lvl,r=rimD(h)||1,ux=-h.x/r,uz=-h.z/r; z.pt+=dt;
  if(z.ph==='ball'){ if(!z.ruft){ z.ruft=1; this.emit('frei',{m}); } if(b.st==='pass'&&b.from===h&&b.to===m){ z.ph='weg'; z.pt=0; b.sicher=true; this.emit('zuruf',{p:m,k:'szene',text:pick(GI.ruf)}); } else if(b.holder!==h||z.t>GI.solo||r<6.2){ this.anEnde(z,dt); return; } }
  else if(b.holder!==m&&!(b.st==='pass'&&b.to===m)||z.pt>GI.wartet){ if(b.holder===m&&this.lane(m,h)>.4){ this.throwTo(m,h); b.sicher=true; } this.anEnde(z,dt); return; } // steht er nur da, bekommt er den Ball einfach zurück
  m.hal=z.ph==='ball'?'ruft':''; this.anRuhe(dt,[m,d,e]); this.steer(m,m.spot[0],m.spot[1],2.4,12,dt); this.turn(m,b.holder===m?Math.atan2(h.x-m.x,h.z-m.z):Math.atan2(b.x-m.x,b.z-m.z),dt,10); const k=rimD(m)||1; if(z.hf&&z.ph==='weg'&&r<6.4&&b.holder===m) this.steer(e,h.x/r*1.5,h.z/r*1.5,4,16,dt); else this.steer(e,m.x*(1-.92/k),m.z*(1-.92/k),3.4,14,dt); this.turn(e,Math.atan2(m.x-e.x,m.z-e.z),dt,10); e.hands=0; this.anStoert([d]);
  if(z.ph==='ball'){ this.steer(d,h.x+ux*GI.eng+h.vx*.12,h.z+uz*GI.eng+h.vz*.12,5,20,dt,7); d.hal='eng'; this.turn(d,Math.atan2(h.x-d.x,h.z-d.z),dt,11); return; }
  if(z.pt<L2(GI.schaut,L)){ d.hal='ball'; const l=dist(b,d)||1; this.steer(d,d.x+(b.x-d.x)/l*.3,d.z+(b.z-d.z)/l*.3,.7,8,dt); this.turn(d,Math.atan2(b.x-d.x,b.z-d.z),dt,9); } else { d.hal=''; this.steer(d,h.x+ux*.8+h.vx*.15,h.z+uz*.8+h.vz*.15,L2(GI.v,L),18,dt); this.turn(d,Math.atan2(d.vx,d.vz),dt,10); }
  const Q=GI.zurueck,v=h.vx*ux+h.vz*uz; if(b.holder===m&&(m.hold+=dt)>.12&&r>.8&&(this.call>0||r<Q.bis&&(v>Q.v||r<Q.von)&&r<rimD(d)-Q.vor)){ const T=clamp(dist(m,h)/12.5,.16,.5),p={x:h.x+h.vx*T,z:h.z+h.vz*T}; if(this.lane(m,p)>Q.bahn){ this.throwTo(m,h); b.sicher=true; z.da=1; this.emit('zurueck',{m}); this.warte=.3; this.anEnde(z,0); if(z.hf) this.anHelf(e,1.4); } } },

 /* ---------- Letzter Angriff ---------- */
 leReset(){ const z=this.le,h=this.hero,d=this.onBall; los(h,rand(-1,1),LE.start); const r=rimD(h); los(d,h.x*(1-LE.lock/r),h.z*(1-LE.lock/r)); this.ball.x=h.x; this.ball.z=h.z; Object.assign(z,{t:0,aus:0,d:this.D.indexOf(d)}); this.wait=LE.pause; this.clock=this.zeit; },
 leStep(dt){ const z=this.le,h=this.hero,d=this.D[z.d],r=rimD(h)||1; if(!this.mine||h.shot||r<LE.los||this.zeit<LE.nah||this.scr){ for(const p of this.all) p.hal=''; z.aus=1; this.szNormal(dt); return; } this.anRuhe(dt,[d]); d.hal='sinkt'; this.steer(d,h.x*(1-LE.lock/r),h.z*(1-LE.lock/r),4.4,15,dt); this.turn(d,Math.atan2(h.x-d.x,h.z-d.z),dt,11); }
});
/* Läuft gerade eine Szene, die alle außer Lukas bewegt? (auch die aus chancen.js) */
Object.defineProperties(Sim.prototype,Object.getOwnPropertyDescriptors({ get anArt(){ return this.za?'zange':this.pu?'post':this.gib?'geben':this.le?'letzter':''; }, get szNeu(){ const z=this.ns||this.rb||this.za||this.pu||this.gib||this.le; return z&&!z.aus?z:null; } }));
/* NAMEN: für die Testdaten */
const X={ZA,PU,GI,LE,NAMEN:{zange:'Falle',post:'Rücken zum Korb',geben:'Doppelpass',letzter:'Letzter Angriff'}}; if(typeof module!=='undefined') module.exports=X; else window.ANGRIFFE=X;
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp,pick});
