'use strict';
/* Neue Aktionen ohne eigenen Knopf und der Stil der Stars. Erweitert Sim aus sim.js, läuft auch in Node.
   Jede Aktion entsteht aus dem, was man sowieso macht, sobald der passende Wert reicht (MV.ab). Darunter passiert dasselbe wie immer:
   step  Stepback   Zug abbrechen und den Joystick vom Korb wegziehen: Der Verteidiger rutscht weiter, der Wurf danach zählt nicht als Wurf aus dem Dribbling
   dreh  Spin Move  Richtungswechsel, während der Verteidiger direkt vor einem steht: einmal um ihn herum
   euro  Eurostep   Korbleger mit einem Verteidiger im Weg: erst zur einen, dann zur anderen Seite (Joystick quer = Seite wählen)
   float Floater    Wurf im Lauf aus der Zone, wenn unter dem Korb jemand wartet: hoch über ihn drüber
   lob   Alley-oop  Pass zu einem Mitspieler, der zum Korb läuft: hoher Ball, er stopft ihn in der Luft. Kommt der hohe Ball zu Lukas, reicht ein Druck auf den Wurf-Knopf
   Dunks gehen immer vor, sie bleiben wie bisher. */
(S=>{
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick,HANG}=S;
/* ab: Wert (0..1), ab dem die Aktion klappt, von: welcher Wert. p: Chance, dass der Verteidiger darauf hereinfällt [schwach, stark], jede Wiederholung im selben Angriff mal nochmal. stun: so lange ist er weg.
   step: v Tempo nach hinten, halt so lange hält er es, frei Sekunden ohne Abzug, weit bis so weit hinter die Dreierlinie. dreh: nah so dicht muss er stehen. euro: hin, her so weit seitlich, eng Bedrängung mal. float: [von, bis] Meter, bahn so nah am Weg steht jemand, eng, block, hoch Flugzeit mal.
   lob: rein höchstens so weit vom Korb, v Tempo zum Korb, platz Ort vor dem Ring, sprung Sekunden in der Luft, quote, eng Abzug, hand Chance, ihn abzufangen (schwach, stark), mit so oft spielen ihn die anderen (mal Zusammenspiel) */
const MV={ab:{euro:.58,step:.62,float:.66,lob:.68,dreh:.74},von:{euro:'lay',step:'drib',float:'mid',lob:'pas',dreh:'drib'},p:[.95,.62],nochmal:.55,
 step:{v:4.8,halt:.13,stun:[.9,.7],T:.42,frei:1.15,weit:1.3},dreh:{nah:1.32,stun:[.5,.34],T:.44},euro:{hin:.3,her:.5,eng:.72,stun:.3},float:{von:2.5,bis:5.2,bahn:.95,eng:.55,block:.3,hoch:1.3},
 lob:{rein:4.5,v:1.5,platz:.85,sprung:.34,quote:.97,eng:.45,hand:[.12,.3],mit:.75,fuer:.6}};
/* Stil einzelner Spieler (new Sim({stil:{Index:Art}}) für den Gegner, stilA für Mitspieler). zug wie in TM0. mut, drei, zwei, lay, cuts, kraft: Zuschlag bzw. Faktor wie beim Team.
   weit: so weit hinter der Linie wirft er noch. dreh, euro, float: wie oft er diese Aktion zeigt. lob: spielt hohe Pässe, auge: sieht freie Mitspieler. zuege: diese Spielzüge laufen öfter für ihn. ring: Blocks unter dem Korb */
const STIL={
 scharf:{zug:{drive:.45,fake:.5,screen:.7,pass:.5,step:1.5},mut:.2,weit:1.5,drei:.03,lay:-.04,zuege:{werfer:2,treppe:2.5}},
 wucht:{zug:{drive:2.2,fake:.3,screen:.2,pass:.08,step:0},mut:-.25,drei:-.1,lay:.02,kraft:.14,cuts:.6,dreh:.5,euro:.6,zuege:{hand:2,hinter:1}},
 ball:{zug:{drive:1.3,fake:.35,screen:.25,pass:.2,step:.5},cuts:2.3,dreh:.35,euro:.4,float:.4,zuege:{hoerner:1.5}},
 regie:{zug:{drive:.7,fake:.3,screen:.9,pass:1.1,step:.15},auge:.35,lob:1,float:.35,zuege:{spanisch:2.5,geben:1}},
 mitte:{zug:{drive:.8,fake:1.3,screen:.3,pass:.12,step:.2},zwei:.05,drei:-.02,mitte:.75,cuts:1.3,zuege:{hand:1.5,hoerner:1}},
 turm:{lay:.02,ring:.12,zuege:{kreuz:2.5,spanisch:2}},
 post:{lay:.02,auge:.4,lob:1,zuege:{hinter:3,kreuz:1.5}}
};

Object.assign(Sim.prototype,{
 MV,
 /* Beherrscht Lukas diese Aktion? */
 mv(k){ return !this.solo&&(k==='lob'?this.st.lob??this.st.pas:this.st[MV.von[k]])>=MV.ab[k]; },
 stl(p){ return p&&STIL[p.stil]||STIL.nix; },
 /* Klappt sie? L Stärke des Verteidigers */
 mvKlappt(k,L){ if(this.lern) return true; const N=this.mvN||(this.mvN={}),n=N[k]||0; N[k]=n+1; return Math.random()<lerp(...MV.p,L)*MV.nochmal**n; },
 /* Bei jedem Richtungswechsel (cross): hv bisherige Laufrichtung, d nächster Verteidiger */
 mvCross(hv,hs,d,g){
  const h=this.hero,I=this.inp,r=rimD(h)||1,ox=h.x/r,oz=h.z/r,L=this.lvOf(d); if(g>2.3||d.fall>0||d.air||this.phase!=='live'||this.brk&&!this.brk.aus||this.raus) return '';
  const weg=(I.x*ox+I.z*oz)/(I.m||1), vor=((d.x-h.x)*hv.x+(d.z-h.z)*hv.z)/((g||1)*hs);
  if(weg>.7&&this.mv('step')&&r>2.6&&r<this.C.r3+MV.step.weit&&rimD(d)<r+.15){ if(!this.mvKlappt('step',L)) return ''; h.mv={k:'step',t:0,T:MV.step.T,x:ox,z:oz}; h.vx=ox*MV.step.v; h.vz=oz*MV.step.v; this.stepT=this.t; d.stun=Math.max(d.stun,lerp(...MV.step.stun,L)*(this.klug?1-this.KN.step*this.klug.drei*this.klug.q:1)); d.vx=hv.x*.6-ox*.8; d.vz=hv.z*.6-oz*.8; return 'step'; }
  if(weg<.4&&vor>.3&&g<MV.dreh.nah&&r>1.9&&this.mv('dreh')){ if(!this.mvKlappt('dreh',L)) return ''; h.mv={k:'dreh',t:0,T:MV.dreh.T,s:Math.sign(I.x*Math.cos(h.a)-I.z*Math.sin(h.a))||1}; d.stun=Math.max(d.stun,lerp(...MV.dreh.stun,L)); d.vx*=.3; d.vz*=.3; this.vorbei=d; return 'dreh'; }
  return ''; },
 /* Korbleger mit jemandem im Weg */
 mvEuro(s,d,sp){ const h=this.hero,I=this.inp,c=this.contest(h); if(d<1.25||sp<1.6||!this.mv('euro')) return; const w=this.imWeg()||(c>.4?this.D.filter(q=>q.fall<=0&&dist(q,h)<1.9&&rimD(q)<d+.1).sort((a,b)=>dist(a,h)-dist(b,h))[0]:null); if(!w) return;
  const px=-h.z/d,pz=h.x/d,ich=I.x*px+I.z*pz,er=(w.x-h.x)*px+(w.z-h.z)*pz, L=this.lvOf(w); s.euro=Math.abs(ich)>.45?Math.sign(ich):-Math.sign(er)||1; s.px=px; s.pz=pz; s.tx+=px*s.euro*.3; s.tz=Math.max(.05,s.tz+pz*s.euro*.3); if(w.stun<=0&&!w.air&&this.mvKlappt('euro',L)) w.stun=MV.euro.stun; h.mv={k:'euro',t:0,T:s.fill*s.pt,s:s.euro}; this.emit('move',{k:'euro',p:h}); },
 /* Seitlicher Versatz im Korbleger, u = Anteil des Wegs */
 euroWeg(s,u){ return s.euro*(u<.42?-MV.euro.hin*Math.sin(u/.42*Math.PI):MV.euro.her*Math.sin((u-.42)/.58*Math.PI)); },
 mvFloat(d,to,sp){ const q=MV.float,h=this.hero; if(this.ft||d<q.von||d>q.bis||to<.35||sp<1.7||!this.mv('float')||this.isThree(h)) return false; const l2=d*d; return this.D.some(e=>{ if(e.fall>0||rimD(e)>d-.2) return false; const t=clamp(1-(e.x*h.x+e.z*h.z)/l2,0,1); return hyp(h.x*(1-t)-e.x,h.z*(1-t)-e.z)<q.bahn; }); },
 /* ---------- Alley-oop ---------- */
 /* Lohnt sich der hohe Pass von p zu m? Er muss zum Korb laufen, und am Ring darf keiner auf ihn warten. */
 lobWahl(p,m){ if(this.ob&&this.ob.oop) return this.ob.oop; const Q=MV.lob,b=this.ball,r=rimD(m)||1,ich=m===this.hero; if(this.solo||this.fluss&&!(this.gn&&this.KG.selbst.lob&&!this.def&&!this.raus)||this.brk&&!this.brk.aus||m.air||m.stun>0||r>Q.rein||r<1.3||dist(p,m)<2.2) return false; const v=-(m.x*m.vx+m.z*m.vz)/r; if(v<Q.v&&!((m.act==='roll'||m.act==='cut')&&v>.8)) return false;
  if(p===this.hero){ if(!this.mv('lob')) return false; } else if(Math.random()>Q.mit*(this.def?this.tq:this.wir.q)*(this.stl(p).lob?1.5:1)) return false; if(ich&&this.st.lay<Q.fuer) return false;
  const x=m.x/r*Q.platz,z=Math.max(.25,m.z/r*Q.platz); let c=0; for(const d of this.D){ if(d.fall>0||d.stun>0) continue; const g=hyp(d.x-x,d.z-z); c=Math.max(c,clamp((1.5-g)/1,0,1)); } if(c>(p===this.hero?.45:.35)) return false; return [x,z]; },
 lobPass(p,m,o){ const b=this.ball,Q=MV.lob,ich=m===this.hero; b.lob={m,x:o[0],z:o[1],ich}; b.T=clamp(Math.max(dist(p,m)/11,ich?0:(rimD(m)-Q.platz)/5.4),.44,.95); b.bogen=1.5; if(ich&&this.n>3&&!this.gn){ const O=this.OOP; b.lob.neu=1; b.p1.y=2.95; b.T=clamp(Math.max(dist(p,m)/11,(rimD(m)-Q.platz)/O.tempo),...O.flug); } else if(ich){ b.p1.y=2.3; } else b.p1={x:o[0],y:3.15,z:o[1]}; m.lobT=1; this.emit('lob',{m,by:p}); },
 /* Lauf und Absprung des Mitspielers. true = erledigt */
 lobLauf(m,dt){ const b=this.ball,l=b.lob; if(!l||l.ich||b.st!=='pass'||b.to!==m) return false; const rest=b.T-b.t,s=MV.lob.sprung; if(m.air) return true; if(rest<=s){ const t=Math.max(.12,rest); m.air=true; m.vy=(.95+5*t*t)/t; m.y=.001; m.vx=clamp((l.x-m.x)/t,-7,7); m.vz=clamp((l.z-m.z)/t,-7,7); return true; }
  const zx=l.x-m.x,zz=l.z-m.z,g=hyp(zx,zz)||1,vor=Math.min(1.5,g*.5); this.steer(m,l.x-zx/g*vor*.6,l.z-zz/g*vor*.6,6.2,26,dt,7); this.turn(m,Math.atan2(-m.x,-m.z),dt,12); return true; },
 /* Der hohe Ball ist da */
 lobDa(){ const b=this.ball,l=b.lob,m=l.m; b.lob=null; m.lobT=0;
  if(l.ich) return false; // Lukas fängt normal (lobIch)
  if(hyp(m.x-l.x,m.z-l.z)>1||m.stun>0||!m.air){ b.st='loose'; b.t=0; b.holder=null; this.jagd=null; b.vx=rand(-1.2,1.2); b.vz=rand(.6,1.8); b.vy=.5; this.predict(); return true; }
  const c=this.contest(m),d=rimD(m), s=m.shot={t:.44,T:.44,lay:true,dunk:'zwei',mate:1,mp:.8,pt:.8,sx:m.x,sz:m.z,y0:m.y,done:1,rel:this.t,hang:0,lob:1}; m.air=false; m.vy=0; m.act='spot'; m.actT=0; if(this.scr===m) this.endScr(m);
  let by=null; for(const q of this.D){ if(!q.air||q.y<.16||dist(q,m)>1.25) continue; if(Math.random()<(q===this.hero?.62*(.75+.5*this.st.def):.12+.2*(this.def?this.mlvl:this.lvOf(q)))){ by=q; break; } }
  if(by){ this.emit(this.def?'oshot':'mshot',{mate:1,c,three:false,d,made:false,lay:true,m}); this.swat(m,s,by); return true; }
  const made=Math.random()<MV.lob.quote-c*MV.lob.eng; s.hang=made?HANG.zwei:.04; this.last={mate:1,opp:this.def?1:0,c,three:false,d,made,lay:true,dunk:made,lob:1}; this.emit(this.def?'oshot':'mshot',{...this.last,m}); this.kontakt(m,true,false); this.launch(m,made,2,made?0:pick([-.1,.1]),true,'zwei'); return true; },
 /* Hoher Ball für Lukas, Knopf gedrückt: Er stopft ihn, ohne zu dribbeln */
 lobIch(){ const h=this.hero; this.press(); const s=h.shot; if(!s) return; const c=this.contest(h),d=rimD(h); if(!s.lay||d>3||c>.62) return; const ux=h.x/d,uz=Math.max(.15,h.z/d); s.dunk='zwei'; s.euro=0; s.frei=c<.5; s.fill=.5; s.tx=ux*.55; s.tz=uz*.55; this.shoot(s.pt); if(this.last) this.last.lob=1; },
 /* ---------- Gegner ---------- */
 /* Spin Move eines Gegners: Wer direkt vor ihm steht, wird umkurvt */
 oppDreh(d,h){ const L=this.lvOf(h),a=this.ai; this.side*=-1; this.cutT=0; this.burst=.4; a.dir*=-1; a.t=.1; a.cuts++; a.stop=0; h.mv={k:'dreh',t:0,T:MV.dreh.T,s:a.dir}; let res='cut'; if(d.stun<=0&&!d.air&&Math.random()<lerp(.4,.65,L)){ d.stun=.26; this.vorbei=d; res='beat'; } this.emit('oppCross',{res,d}); this.emit('move',{k:'dreh',p:h}); }
});
STIL.nix={}; 
const X={MV,STIL}; if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp,pick,HANG});
