(S=>{
'use strict';
/* Drei seltene Szenen rund um den Ball in der Luft und am Boden, nur Halle. Erweitert Sim aus sim.js, läuft auch in Node. Wann sie kommen, entscheidet regie.js.
   Teil 1, Abschluss in der Luft: In jedem Angriff in der Halle. Knopf beim Rebound gedrückt lassen und den Ball nah am Ring greifen: sofort wieder hinein, als Tip-in oder Dunk. Loslassen: sichern und landen.
   Teil 2, Nachsetzen: new Sim({nach:{}}), Zustand sim.ns. Ein Mitspieler wirft, Lukas' Verteidiger schirmt ihn ab und macht eine Seite zu (zu 1, -1), auf der anderen kommt er vorbei.
   Teil 3, Alley-oop für Lukas: Aufstellung lob in ohneball.js (new Sim({ohne:{art:'lob'}})). Das Timing in der Luft gilt für jeden hohen Pass zu ihm in der Halle, nicht im Platzhirsch.
   Teil 4, Freier Ball: new Sim({frei:{}}), Zustand sim.rb. Der Ball rollt Richtung Aus. Im Angriff ist es unserer, mit def:true ihrer. Der große Knopf heißt dann „Hechten“.
   aus=1: ab da spielen alle weiter wie in einem normalen Angriff. */
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick}=S;
/* weit: So nah am Ring geht es sofort wieder hinein, dunk: ab diesem Wert und so nah als Dunk. quote: [schlecht, gut getimter Sprung], guter Sprung heißt: Er fängt den Ball am höchsten Punkt. T: so lange dauert es */
const TIP={weit:1.9,dunk:[.6,1.4],quote:[.62,.8],vy:3,T:[.2,.26]};
/* pause: Zeit zum Erfassen. ab: so lange hält der Mitspieler den Ball noch. ich: Platz von Lukas vor dem Korb. wurf: Platz des Werfers [Winkel von, bis], [Entfernung von, bis]. rein: so oft trifft er einfach
   vor, seit: So steht der Verteidiger vor Lukas, seitlich auf der zugemachten Seite. haelt: so schnell schiebt er mit (Rebound-Wert 0, 1), stark: Zuschlag für starke Gegner. schwer: so viel vom Zusammenstoß trägt Lukas (Rebound 0, 1)
   ball: So weit vom Ring kommt der Ball herunter, hoch: So hoch springt er ab, offen: so oft auf der offenen Seite. geht: so lange nach dem Abpraller läuft der Verteidiger zum Ball (schwach, stark), v Tempo. nimmt: So oft geht noch ein zweiter Gegner hin */
const NS={pause:.55,ab:.3,ich:[3.5,4.8],wurf:[[.6,1.25],[5.2,7]],rein:.2,vor:.95,seit:.42,haelt:[2.9,1.7],stark:.8,schwer:[.9,.62],ball:[1,1.85],hoch:[2.9,3.9],offen:.6,geht:[.3,.1],v:[3.3,4.2],nimmt:.3};
/* fenster: So weit darf der Druck neben dem richtigen Moment liegen (Sekunden), leicht: bei den ersten Malen. flug: So lange fliegt der Pass mindestens und höchstens, tempo: So schnell rechnet er mit Lukas. sprung: So lange vor dem Ball springt er von selbst ab, hoch: So hoch ist er dann, nah: nur so nah am Korb
   reif: Wann der Pass in der Szene von selbst kommt: Tempo zum Korb, Entfernung von bis, So weit ist der Verteidiger aus dem Weg, am Ring wartet keiner näher als ring. quote: Ist jemand dran, fällt er so oft (Grundwert, Abzug für Bedrängung). hilfe: So oft kommt Hilfe unter den Korb (schwach, stark) */
const OOP={fenster:.12,leicht:.2,flug:[.7,1],tempo:5,sprung:.3,hoch:.86,nah:2.7,T:.26,reif:{v:2.6,von:2,bis:4.9,weg:.72,ring:1.15},quote:[.95,.6],hilfe:[.65,.85],stoert:.2};
/* pause wie oben. roll, brems: Tempo und Bremsen des Balls, linie: So weit ist es bis zur Seitenlinie, quer: schräg nach vorn oder hinten (Bogenmaß), z: Höhe auf dem Feld
   ich, er: Abstand zum Ball von Lukas und dem Gegner, seite: So schräg hinter dem Ball stehen sie. v: Tempo des Gegners, denkt: So spät läuft er los (je schwach, stark)
   wirr: So lange sind die Gegner danach ungeordnet, lahm: ihr Tempo dabei, druck: So viel Druck machen sie dann noch. hecht: reicht Reichweite, vor: So lange im Voraus gerechnet, fliegt Sekunden in der Luft, greift: dann hat er ihn, gibt: dann ist der Ball weg, liegt: danach am Boden, daneben: wenn es zu früh war, v: höchstes Tempo */
const RB={pause:.6,roll:1.95,brems:.75,linie:2.6,quer:[-.4,.4],z:[3.4,6.4],ich:3.6,er:3.9,seite:[.75,1.15],v:[4.8,5.2],denkt:[.82,.72],wirr:1.2,lahm:.25,druck:.5,hecht:{reicht:1.6,vor:.2,fliegt:.3,greift:.18,gibt:.34,liegt:.6,daneben:1,v:6.4}};
const L2=(p,l)=>lerp(p[0],p[1],l), los=(p,x,z)=>{ p.x=x; p.z=z; p.vx=p.vz=0; p.spot=[x,z]; };

Object.assign(Sim.prototype,{ RB, OOP,
 /* Alle schauen zum Ball, der Ballführer zum Korb */
 szNeuIdle(dt){ const b=this.ball; if(this.rb&&this.rb.g!=null) this.all[this.rb.g].poke={t:clamp(this.t/RB.pause*.5,0,.42),hit:1}; for(const p of this.all) this.turn(p,p===b.holder&&!this.rb?Math.atan2(-p.x,-p.z):Math.atan2(b.x-p.x,b.z-p.z),dt,9); },
 szNeuAus(z){ z.aus=1; this.jagd=null; for(const p of this.O){ if(p.act!=='spot') this.endScr(p); p.actT=0; if(p!==this.H) p.spot=p.i===2?[(p.x<0?-1:1)*2.6,1.1]:this.platz(p); } },
 /* Weiter wie immer, schon in diesem Schritt */
 szNormal(dt){ if(this.def) this.lead(dt); this.mates(dt); this.defense(dt); },

 /* ---------- Teil 1: Abschluss in der Luft ---------- */
 /* Lukas hat den Ball gerade im Sprung gegriffen */
 tipWahl(){ const h=this.hero,r=h.reb,d=rimD(h); if(!r||!r.halt||this.n<4||this.gn||this.def||this.solo||this.lehre||this.over||d>TIP.weit) return; const q=1-clamp(Math.abs(h.vy)/TIP.vy,0,1),dunk=this.st.lay>=TIP.dunk[0]&&d<TIP.dunk[1]; h.reb=null; this.luftWurf({k:'tip',dunk:dunk?(this.st.lay>.75?'zwei':'eins'):null,p:lerp(...TIP.quote,q),T:TIP.T[dunk?1:0],frei:0}); },
 /* Wurf aus der Luft ohne Meter: Lukas ist schon oben und bleibt es bis zum Ring */
 luftWurf(o){ const h=this.hero,d=rimD(h)||1,ux=h.x/d,uz=Math.max(.15,h.z/d),r=o.dunk?.55:.72,m0=.4,fill=o.T/(.8-m0),c=this.contest(h),made=Math.random()<o.p; h.air=false; h.vy=0; h.land=0; this.fang=0; this.call=0; this.lv.x=this.lv.z=0;
  h.shot={t:m0*fill,mp:m0,m0,fill,pt:.8,lay:true,dunk:o.dunk,frei:o.frei,mv:0,sx:h.x,sz:h.z,tx:ux*r,tz:uz*r,yA:h.y,pend:1,luft:{gr:o.gr||'',r:0,w:null,c,three:false,d,lay:true,made,dunk:!!o.dunk&&made,art:o.dunk,poster:false,logo:false,sek:null,still:1,[o.k]:1},wurf:{made,r:0,pts:2}}; },
 /* Erst wenn der Ball die Hand verlässt, zählt er als Wurf */
 luftAb(s){ this.last=s.luft; this.emit('shot',this.last); this.kontakt(this.hero,true,false); },

 /* ---------- Teil 2: Nachsetzen ---------- */
 nsReset(){
  const z=this.ns,h=this.hero,s=Math.random()<.5?1:-1,d=this.onBall,m=this.O[pick([1,3,4])],R=this.O.filter(p=>p!==h&&p!==m&&p.i!==2),w=rand(...NS.wurf[0]),r=rand(...NS.wurf[1]),a=rand(-.15,.75),q=rand(...NS.ich);
  los(m,s*Math.sin(w)*r,Math.cos(w)*r); los(h,-s*Math.sin(a)*q,Math.cos(a)*q); los(this.O[2],-s*rand(4.4,5),rand(2.6,3.4)); los(R[0],-s*6.95,.6); los(R[1],Math.cos(w)*r>4.6?s*6.95:-s*.6,Math.cos(w)*r>4.6?.6:7.6);
  Object.assign(z,{t:0,aus:0,m:m.i,d:this.D.indexOf(d),zu:Math.random()<.5?1:-1,rein:z.rein??(Math.random()<NS.rein?1:0),ab:0,tl:0,zwei:-1}); this.wait=NS.pause; this.kontaktH=false; const u=this.nsPlatz(1); los(d,u[0],u[1]);
  for(const p of this.D) if(p!==d){ const k=rimD(p.man)||1,g=p.man===m?1.45:1.7; los(p,p.man.x*(1-g/k),p.man.z*(1-g/k)); } if(Math.random()<NS.nimmt) z.zwei=this.D.indexOf(this.D.find(p=>p.man===this.O[2]));
  const b=this.ball; b.holder=m; b.st='held'; b.x=m.x; b.z=m.z; m.hold=0; for(const p of this.all) p.a=Math.atan2(m.x-p.x,m.z-p.z); m.a=Math.atan2(-m.x,-m.z); },
 /* Hier will der Verteidiger stehen: zwischen Lukas und dem Korb, auf seiner Seite */
 nsPlatz(k){ const h=this.hero,r=rimD(h)||1,ux=-h.x/r,uz=-h.z/r,q=this.ns.zu*NS.seit*k; return [h.x+ux*NS.vor-uz*q,h.z+uz*NS.vor+ux*q]; },
 nsStep(dt){
  const z=this.ns,b=this.ball,h=this.hero,m=this.O[z.m],d=this.D[z.d],L=this.lvl; z.t+=dt;
  if(this.over||(b.st==='held'||b.st==='drib')&&b.holder!==m||b.st==='pass'||z.t>7){ this.szNeuAus(z); this.szNormal(dt); return; }
  if(b.holder===m&&!m.shot&&z.t>NS.ab) this.mateWurf(m,rimD(m),this.contest(m)); if(b.st==='loose'){ if(!z.ab) this.nsPrall(); z.tl+=dt; }
  for(const p of this.O){ if(p===h) continue; if(p.shot){ this.mateShot(p,dt); continue; } this.steer(p,p.spot[0],p.spot[1],2.2,10,dt); this.turn(p,Math.atan2(b.x-p.x,b.z-p.z),dt,9); }
  /* Die anderen schirmen ihren Mann ab */
  const l=this.land||b; for(const p of this.D){ p.hands=0; if(p===d||z.zwei>=0&&this.D[z.zwei]===p&&z.tl>.35) continue; const q=p.man,k=rimD(q)||1,g=q===m?1.45:1.5; this.steer(p,q.x*(1-g/k),q.z*(1-g/k),3,12,dt); if(q===m&&m.shot&&!m.shot.done&&dist(p,m)<1.7) p.hands=1; this.turn(p,Math.atan2(b.x-p.x,b.z-p.z),dt,9); }
  if(z.zwei>=0&&z.tl>.35){ const p=this.D[z.zwei]; this.steer(p,l.x,l.z,L2(NS.v,L),14,dt); this.turn(p,Math.atan2(b.x-p.x,b.z-p.z),dt,9); }
  const vorbei=rimD(h)<rimD(d)-.12; if(vorbei) z.vorbei=1; let t=this.nsPlatz(1),v=L2(NS.haelt,this.st.reb)+NS.stark*L; if(z.ab&&z.tl>L2(NS.geht,L)){ t=[l.x,l.z]; v=L2(NS.v,L); } else if(z.vorbei) t=[d.x*.8,d.z*.8]; this.steer(d,t[0],t[1],v,14,dt); this.turn(d,Math.atan2(b.x-d.x,b.z-d.z),dt,10); },
 /* Der Ball springt so vom Ring, dass er in Reichweite herunterkommt */
 nsPrall(){ const z=this.ns,b=this.ball,h=this.hero,r=rimD(h)||1,R=rand(...NS.ball),sg=Math.random()<NS.offen?-z.zu:z.zu,w=rand(.1,.85)*sg,ux=h.x/r,uz=h.z/r; let x=(ux*Math.cos(w)+uz*Math.sin(w))*R,y=(uz*Math.cos(w)-ux*Math.sin(w))*R; y=Math.max(.35,y); z.ab=1; b.vy=rand(...NS.hoch); const T=(b.vy+Math.sqrt(b.vy**2+19.6*Math.max(.1,b.y-2.2)))/9.8; b.vx=(x-b.x)/T; b.vz=(y-b.z)/T; this.predict(); },
 /* So viel vom Zusammenstoß trägt Lukas, wenn sein Verteidiger ihn abschirmt */
 nsWucht(){ return L2(NS.schwer,this.st.reb); },

 /* ---------- Teil 3: Alley-oop für Lukas ---------- */
 /* Szene: Ist Lukas im vollen Lauf einen Schritt vorbei, kommt der hohe Ball von selbst. Rückgabe: Ort vor dem Ring */
 oopReif(){ const h=this.hero,Q=OOP.reif,r=rimD(h)||1,d=this.onBall,v=-(h.x*h.vx+h.z*h.vz)/r; if(r<Q.von||r>Q.bis||v<Q.v||h.stun>0) return null; const x=h.x/r*this.MV.lob.platz,z=Math.max(.25,h.z/r*this.MV.lob.platz); if(this.D.some(p=>p!==d&&p.stun<=0&&hyp(p.x-x,p.z-z)<Q.ring)) return null;
  if(d.stun<=.15&&rimD(d)<r+.1){ const dx=x-h.x,dz=z-h.z,u=clamp(((d.x-h.x)*dx+(d.z-h.z)*dz)/(dx*dx+dz*dz||1),0,1); if(hyp(h.x+dx*u-d.x,h.z+dz*u-d.z)<Q.weg) return null; } return [x,z]; },
 oopPass(m,o){ const ob=this.ob,b=this.ball; ob.zu=0; ob.ruf=0; ob.flug=0; ob.hilfe=1; const hf=Math.random()<L2(OOP.hilfe,this.lvl)?this.D.filter(d=>d!==this.onBall&&d.stun<=0).sort((a,c)=>rimD(a)-rimD(c))[0]:null; if(hf){ this.helper=hf; this.helpArt='voll'; this.helpT=1.4; } ob.oop=o; this.throwTo(m,this.hero); ob.oop=null; b.nur=this.onBall; if(b.lob) b.lob.sz=1; },
 /* Der hohe Pass zu Lukas ist unterwegs: Im Lauf springt er von selbst ab, der Druck auf den Knopf im richtigen Moment macht den Dunk. true = in der Luft */
 oopFlug(dt){ const h=this.hero,b=this.ball,l=b.lob; if(!l||!l.neu||b.st!=='pass'||b.to!==h) return false; const t=b.T-b.t; if(!l.hoch&&!l.tief&&t<=OOP.sprung){ const d=rimD(h); if(d<OOP.nah&&d>.5&&h.stun<=0&&h.land<=0&&h.fall<=0&&!h.shot){ l.hoch=1; const q=Math.max(.12,t); h.air=true; h.y=.001; h.vy=(OOP.hoch+5*q*q)/q; h.vx=clamp((l.x-h.x)/q,-5.5,5.5); h.vz=clamp((l.z-h.z)/q,-5.5,5.5); } else l.tief=1; }
  if(l.tief) b.p1.y+=(1.45-b.p1.y)*Math.min(1,dt*9); if(!l.hoch) return false; this.turn(h,Math.atan2(-h.x,-h.z),dt,14); return true; },
 /* Wer beim Fang nah dran ist, springt mit */
 oopStoert(){ const b=this.ball,h=this.hero; if(b.T-b.t<OOP.stoert&&b.T-b.t>0) for(const d of this.D) if(!d.air&&d.stun<=0&&d.land<=0&&dist(d,h)<1.9){ d.hands=1; this.jump(d,3); } },
 oopDa(l){ const h=this.hero; if(this.ob&&!this.ob.aus){ this.ob.aus=1; this.obLos(); } h.lobT=0; if(!l.hoch){ if(this.fang){ this.fang=0; this.press(); } return; }
  l.win=this.oopLeicht?OOP.leicht:OOP.fenster; if(l.d==null){ h.oop=l.win; return; } if(this.t-l.d<=l.win) this.oopDunk(); else { const an=this.fang,y=h.y; h.air=false; h.vy=0; this.fang=0; this.press(); if(h.shot){ h.shot.yB=y; if(!an) this.release(); } else { h.air=true; } } },
 oopDunk(){ const h=this.hero,c=this.contest(h); h.oop=0; this.luftWurf({k:'lob',dunk:'zwei',p:c<.5?1:OOP.quote[0]-(c-.3)*OOP.quote[1],T:OOP.T,frei:c<.5?1:0,gr:'perfekt'}); },

 /* ---------- Teil 4: Freier Ball ---------- */
 rbReset(){
  const z=this.rb,h=this.hero,s=Math.random()<.5?1:-1,D=this.def; this.rk=null; this.sz=null; if(D&&this.H.i===2) this.H=this.O[1]; if(D&&h.man===this.H) this.deckt(this.O.find(p=>p!==this.H&&p.i!==2)); const V=D?this.H:this.O[pick([1,3,4])],G=this.D.find(p=>p.man===V),E=D?h.man:this.onBall;
  const w=rand(...RB.quer),dx=s*Math.cos(w),dz=Math.sin(w),bz=clamp(rand(...RB.z)-dz,3,6.6),bx=s*(this.C.aus[0]-RB.linie),um=(q,e)=>[bx-(dx*Math.cos(q)-dz*Math.sin(q))*e,bz-(dz*Math.cos(q)+dx*Math.sin(q))*e],sg=Math.random()<.5?1:-1,H=um(sg*rand(...RB.seite),RB.ich),A=um(-sg*rand(...RB.seite),RB.er);
  Object.assign(z,{t:0,aus:0,los:0,s,dx,dz,v:this.all.indexOf(V),g:this.all.indexOf(G),e:this.all.indexOf(E),wx:H[0]}); this.wait=RB.pause; this.catchT=.3; if(!D) this.kontaktH=false; this.clock=Math.max(9,Math.min(this.clock,11)); if(this.zeit!=null) this.clock=Math.min(this.clock,this.zeit);
  const P=[[-s*6,4.1],[-s*6.95,.6],[-s*1.6,7.6]]; let i=0; for(const p of this.O) if(p!==h&&p!==V&&p!==E) p.i===2?los(p,-s*2.8,1.5):los(p,...P[i++]); los(V,bx-dx*.3,bz-dz*.3); for(const d of this.D) if(d!==h&&d!==G&&d!==E) los(d,d.man.x*.7,d.man.z*.7); los(G,bx-dx*.4+dz*.95,bz-dz*.4-dx*.95); const gr=q=>[clamp(q[0],-6.9,6.9),clamp(q[1],.8,10)]; los(h,...gr(H)); los(E,...gr(A));
  if(!D){ const o=this.D.find(d=>d.man===h); if(o&&o!==E&&o!==G) los(o,h.x*.8,h.z*.8); } const b=this.ball; b.holder=V; b.st='held'; b.x=V.x; b.z=V.z; for(const p of this.all) p.a=Math.atan2(b.x-p.x,b.z-p.z); },
 rbStep(dt){
  const z=this.rb,b=this.ball,L=this.lvl,E=this.all[z.e],V=this.all[z.v],G=this.all[z.g]; z.t+=dt; if(this.over){ this.szNeuAus(z); this.szNormal(dt); return; }
  if(!z.los){ z.los=1; b.st='loose'; b.holder=null; b.t=0; b.roll=1; b.x=V.x+z.dx*.45; b.z=V.z+z.dz*.45; b.y=.13; b.vx=z.dx*RB.roll; b.vz=z.dz*RB.roll; b.vy=0; this.land=null; G.poke=null; G.stun=.7; V.stun=.8; this.emit('tipp',{p:V,m:G}); }
  if(b.st!=='loose'){ this.szNeuAus(z); b.roll=0; this.szNormal(dt); return; }
  for(const p of this.all){ if(p===this.hero) continue; p.hands=0; const f=Math.atan2(b.x-p.x,b.z-p.z); if(p===E&&z.t>L2(RB.denkt,L)){ const q=clamp(dist(p,b)/6,0,.5); this.steer(p,b.x+b.vx*q,b.z+b.vz*q,L2(RB.v,L),19,dt); this.turn(p,Math.atan2(p.vx,p.vz),dt,12); continue; } this.steer(p,p.spot[0],p.spot[1],p===E?1:2.4,10,dt); this.turn(p,f,dt,9); } },
 /* Einer hat den rollenden Ball aufgehoben. Lukas im Angriff: gerettet, die Gegner sind noch ungeordnet */
 rbHat(w,hecht){ if(w===this.hero){ this.wirr=RB.wirr+(hecht?1:0); this.kontaktH=true; this.emit('gerettet',{m:w,hecht:hecht?1:0}); } else this.emit('catch',{m:w}); },
 /* Hechten: Der Sprung geht zum Ball. Ist er zu weit weg, landet Lukas ohne ihn auf dem Bauch */
 hechten(){ const h=this.hero,b=this.ball,Q=RB.hecht; if(h.hecht||h.air||h.stun>0||h.fall>0||!this.rb.los) return; const dx=b.x+b.vx*Q.vor-h.x,dz=b.z+b.vz*Q.vor-h.z,l=hyp(dx,dz)||1,ok=dist(b,h)<=Q.reicht?1:0,v=clamp((l-.75)/Q.vor,1.4,Q.v); h.hecht={t:0,ok,x:dx/l,z:dz/l,v,zu:0,ab:0,ende:Q.fliegt+(ok?Q.liegt:Q.daneben)}; h.poke=null; this.emit('hecht',{p:h}); },
 /* true, solange er fliegt oder liegt */
 hechtStep(dt){ const h=this.hero,q=h.hecht,b=this.ball,Q=RB.hecht; if(!q) return false; q.t+=dt; const u=q.t/Q.fliegt; this.lv.x=this.lv.z=0; if(u<1){ h.vx=q.x*q.v; h.vz=q.z*q.v; h.y=.2*Math.sin(u*Math.PI); } else { const f=Math.exp(-dt*7); h.vx*=f; h.vz*=f; h.y=0; } h.a+=((Math.atan2(q.x,q.z)-h.a+Math.PI*3)%(Math.PI*2)-Math.PI)*(1-Math.exp(-dt*24));
  if(q.ok&&!q.hat&&q.t>=Q.greift&&b.st==='loose'&&!this.over){ q.hat=1; b.roll=0; b.st='held'; b.holder=h; if(this.def){ q.ab=1; this.steal(h); } else { this.clock=Math.max(this.clock,7); this.rbHat(h,1); } }
  if(q.hat&&!q.ab&&q.t>=Q.gibt&&!this.over){ q.ab=1; let m=this.O[q.zu]; if(!q.zu||!m){ let bv=-9; for(const p of this.O) if(p!==h&&p.stun<=0){ const v=this.openness(p)-dist(p,h)*.06; if(v>bv){ bv=v; m=p; } } } this.throwTo(h,m); b.lob=null; b.sicher=true; b.p0.x+=q.x*1.05; b.p0.z+=q.z*1.05; b.p0.y=.4; b.bogen=1.1; }
  if(q.t>=q.ende) h.hecht=null; return true; }
});
/* Getter überstehen Object.assign nicht. szNeu: Läuft gerade Nachsetzen oder ein freier Ball? Dann bewegt die Szene alle außer Lukas */
Object.defineProperties(Sim.prototype,Object.getOwnPropertyDescriptors({ get szNeu(){ return this.ns&&!this.ns.aus?this.ns:this.rb&&!this.rb.aus?this.rb:null; }, get rollt(){ return !!this.rb&&!this.rb.aus&&(this.ball.st==='loose'||!this.rb.los); } }));
if(typeof module!=='undefined') module.exports={TIP,NS,OOP,RB}; else window.CHANCEN={TIP,NS,OOP,RB};
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp,pick});
