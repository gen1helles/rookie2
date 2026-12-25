(S=>{
'use strict';
/* Fastbreak in der Halle: new Sim({brk:{art,typ}}). Erweitert sim.js, läuft auch in Node. Start in der eigenen Hälfte, 3 bis 5 Sekunden Sprint zum Korb, gesteuert wie immer.
   art, die Lage: allein (alle Gegner dahinter), jagd (einer im Nacken), eins (einer vor mir), zwei (2 gegen 1), drei (3 gegen 2).
   typ, was der wichtigste Verteidiger vorhat. Man erkennt es nur an Haltung und Weg, kein Text. Beste Antwort in Klammern:
   ball geht auf mich (Pass), pass bleibt beim Mitspieler (Sprint), koeder täuscht den Schritt zu mir nur an (Sprint), spring lauert auf den Wurf (Pump Fake), liest folgt mir verzögert: schnell = zu mir, langsam = zum Mitspieler (anlocken, dann abgeben),
   stellt kommt mir weit entgegen (Haken, vorbei), weicht bleibt unten am Korb (Wurf aus der Mitte), block fliegt von hinten heran (Pump Fake), drueckt läuft neben mir und springt nicht (Sprint).
   Fehlwurf, zu lange gewartet (spaet) oder Ball wieder draußen: brk.aus=1, ab da spielen alle weiter wie im normalen Angriff. */
const {Sim,rimD,dist,hyp,clamp,rand,lerp,pick,ORTE}=S;
/* start: Lukas beginnt so weit weg vom Korb, seite: in der Mitte oder am Flügel. ende: so weit hinten dürfen alle laufen. uhr: Shot Clock. spaet: nach so vielen Sekunden ist die Defense zurück. zurueck: Tempo der übrigen beim Zurücklaufen.
   allein: hinten Meter Vorsprung, tempo der Verfolger. vorn: Platz des Verteidigers vor dem Korb. ab: ab hier (Meter zum Korb) entscheidet er sich. um: So lange braucht er nach einem Pass, bis er umdreht (schwach, stark). lag: so spät folgt „liest“.
   lauf: Tempo der Mitspieler, flug: so weit laufen sie vor mir, nach: so weit hinter mir, wenn ich erst allein bin, weit: so viel mehr Abstand haben die übrigen Gegner dann. jagd: hinten Abstand am Anfang, tempo gegenüber Lukas, rest: So weit sind die übrigen weg, seit: So weit seitlich läuft er.
   ball (Mitspieler mit Ball): denk so oft entscheidet er neu, erst nach schau Sekunden, tempo beim Dribbeln, zieh Wert des Wegs zum Korb, drei und mitte Wert eines Wurfs, nah und fern Wert eines Passes unter den Korb und an die Linie, ich Zuschlag für Lukas, mehr: so viel besser muss ein Pass sein, lang: spätestens dann macht er etwas, um: Nach einem Pass nach hinten dreht der Verteidiger so viel schneller um (mal FB.um), er hat ihn vor sich, raus: ab hier (Meter zum Korb) geht der Verteidiger unten auf ihn. griff: Fängt er so nah am Korb, geht er ohne Dribbling hoch.
   rueck: Rückpass des Mitläufers zu Lukas, wenn ihm einer im Weg steht (eng) und Lukas frei ist (höchstens so bedrängt, so frei die Bahn) und höchstens tief Meter weiter weg vom Korb; danach geht auch der Verteidiger, der beim Mitspieler war, auf Lukas; p Chance dafür, besser Chance, wenn Lukas einfach besser steht, höchstens mal je Angriff. deckt: So steht der Verteidiger, der beim Mitspieler bleibt, zwischen ihm und dem Korb (Anteil seitlich, nach vorn).
   ziel (Pass per Wischen): unten Abzug für Mitspieler, die nicht im Bild sind, hinten Abzug für die hinter Lukas, wenn er nach vorn wischt, vorn Zuschlag für die, die mitlaufen, meter Zuschlag je Meter weiter vorn: Stehen zwei fast in derselben Richtung, bekommt ihn der vordere.
   block: Blockgefahr je Typ mal. vorbei: So lange ist er aus dem Spiel, wenn er auf den Pump Fake hereinfällt, flieg: so fliegt er dabei vorbei (seitlich, auf mich zu, von hinten). zu: Näher am Korb lässt er den Mitspieler doch stehen. biss: So oft springt er beim Antäuschen. lauert: So nah verhindert er den Dunk. wahl: Lagen mit Gewicht, typen: Verhalten mit Gewicht */
const FB={start:[15.6,20.4],seite:[0,4.6],ende:25.6,uhr:8,spaet:6.6,zurueck:.9,allein:{hinten:[2.8,4.2],tempo:.98},vorn:[4,5.6],ab:[5.8,7.2],um:[1.05,.85],lag:[.34,.2],lauf:5.7,flug:[-.4,1.6], nach:[2.2,3.2], weit:2.6,
 jagd:{hinten:[1.2,2.2],tempo:[1.05,1.12],rest:[5.4,6.6],seit:.9},block:{spring:2.6,block:2.4,drueckt:.35,koeder:.6,pass:.6},vorbei:.95, flieg:[3.2,1.6,4.6], zu:{pass:2.9,koeder:2.9},lauert:2.1, ball:{denk:.1,schau:.22,tempo:5,zieh:[1.75,1.35],drei:1.35,mitte:.95,nah:1.65,fern:1.2,ich:.15,mehr:.12,lang:2.6,um:.35,raus:4.8}, rueck:{schau:.1,eng:.3,frei:.35,bahn:.55,tief:2.4,p:.62,besser:.45,mal:2}, deckt:[.78,.74], griff:4, ziel:{unten:.6,hinten:.35,vorn:.06,meter:.025}, biss:{spring:.97,block:.92,drueckt:.08,weicht:.15,koeder:.3,pass:.3,ball:.3,liest:.3},
 wahl:[['allein',.12],['jagd',.22],['eins',.2],['zwei',.28],['drei',.18]],typen:{allein:[['',1]],jagd:[['block',.55],['drueckt',.45]],eins:[['stellt',.36],['weicht',.3],['spring',.34]],zwei:[['ball',.2],['pass',.23],['koeder',.2],['spring',.18],['liest',.19]],drei:[['ball',.43],['liest',.22],['pass',.35]]}};
const lose=L=>{ let r=Math.random(); for(const [a,g] of L) if((r-=g)<0) return a; return L[0][0]; }, brkWahl=()=>lose(FB.wahl);

Object.assign(Sim.prototype,{
 /* Endete die Defense in der Halle mit einem eigenen Steal oder einem eigenen Block, den das Team behält? */
 eigenBall(){ const o=this.over; return !!o&&this.def&&this.n>3&&!this.ft&&(o.why==='steal'||o.why==='intercept'?this.ball.holder===this.hero:o.why==='rebound'&&!o.aus&&!!o.by&&this.geblockt===1); },
 brkFeld(){ return {...ORTE.halle,z1:FB.ende,uhr:FB.uhr,aus:[7.5,-1.575,26.4]}; },
 brkReset(){
  const B=this.brk,h=this.hero,art=B.art,s=Math.random()<.5?1:-1,setz=(p,x,z)=>{ p.x=clamp(x,-6.6,6.6); p.z=z; p.a=Math.PI; p.vx=p.vz=0; p.spot=[clamp(x,-6,6),6.4]; };
  Object.assign(B,{typ:B.typ||lose(FB.typen[art]),t:0,s,aus:0,M:[],V:[],ab:rand(...FB.ab),vmax:4.35+1.5*this.st.speed}); this.clock=FB.uhr; this.wait=.55; this.catchT=.3;
  setz(h,s*(art==='drei'?rand(0,1.4):rand(...FB.seite)),rand(...FB.start)-(art==='eins'?FB.weit:0)); this.ball.x=h.x; this.ball.z=h.z;
  const H=this.O.filter(p=>p!==h),V=this.D.slice(); H.forEach((p,i)=>setz(p,h.x-s*(2.4+i*1.5)*(i%2?-1:1),Math.min(FB.ende,h.z+1.6+i*.75))); V.forEach((d,i)=>setz(d,h.x+(i-2)*1.7+rand(-.4,.4),Math.min(FB.ende,h.z+rand(...(art==='allein'?FB.allein.hinten:FB.jagd.rest))+(art==='eins'?FB.weit:0)+Math.abs(i-2)*.3)));
  const mit=(p,x)=>{ p.bahn=x; setz(p,x*rand(3.8,5),h.z-rand(...FB.flug)); B.M.push(p); }, vor=(typ,x,z)=>{ const d=V[B.V.length]; d.typ=typ; d.um=null; d.wo=typ==='liest'?'ball':typ; d.wt=0; setz(d,x,z); d.a=0; B.V.push(d); };
  if(art==='zwei') mit(this.O[1],-s); if(art==='drei'){ mit(this.O[1],-s); mit(this.O[3],s); B.zu=Math.random()<.5?s:-s; }
  if(art==='eins'){ mit(this.O[1],h.x>0?-1:1); this.O[1].z=h.z+rand(...FB.nach); vor(B.typ,h.x*rand(.1,.5),B.typ==='stellt'?rand(7.5,9):rand(3,4.4)); } if(art==='zwei') vor(B.typ,h.x*.4+rand(-.5,.5),rand(...FB.vorn)); if(art==='drei'){ vor(B.typ,h.x*.5,rand(5.4,6.8)); vor('korb',B.zu*1.1,1.8); }
  if(art==='jagd') vor(B.typ,h.x-(h.x>0?1:-1)*rand(.5,.9),h.z+rand(...FB.jagd.hinten)); for(const p of B.V) p.see=0;
  // Die zweite Reihe füllt freie Plätze hinter der Dreierlinie, jeder auf seiner Seite
  { const S=ORTE.halle.spots.slice(2); for(const p of this.O.filter(q=>q!==h&&!B.M.includes(q)).sort((a,q)=>Math.abs(q.x)-Math.abs(a.x))){ S.sort((a,q)=>Math.abs(a[0]-p.x)-Math.abs(q[0]-p.x)); p.spot=S.shift(); } }
  for(const p of this.D) p.man=this.O[p.i];
 },
 /* Lauert einer auf den Wurf, gibt es keinen freien Dunk */
 brkLauert(){ const B=this.brk,h=this.hero; return !!B&&!B.aus&&B.V.some(d=>(d.typ==='spring'||d.typ==='block')&&dist(d,h)<FB.lauert&&!(d.bit&&this.t-d.bit<FB.vorbei+.3)); },
 brkBlock(b){ return this.brk.aus||!this.brk.V.includes(b)?1:FB.block[b.typ]||1; },
 brkStep(dt){
  const B=this.brk,b=this.ball,h=this.hero; if(this.phase==='live') B.t+=dt;
  const mit=b.holder&&b.holder!==h&&b.holder.team==='a'&&(b.holder.hold||0)<FB.ball.lang||b.st==='pass'; // Ein Mitspieler ist gerade dran: erst fertig spielen
  if(!B.aus&&!this.over&&(b.st==='loose'||B.t>FB.spaet&&!mit&&b.st!=='shot'&&!this.O.some(p=>p.shot))){ B.aus=1; this.cutAt=this.t+rand(2,4); for(const d of this.D) d.hal=''; for(const p of this.O) if(p!==h){ p.act='spot'; p.actT=0; p.spot=this.platz(p); } }
  if(B.aus){ this.mates(dt); this.defense(dt); return; }
  // Mitspieler
  for(const m of this.O){ if(m===h) continue; if(m.shot){ this.mateShot(m,dt); continue; } const rd=rimD(m),blick=Math.atan2(b.x-m.x,b.z-m.z); let tx=m.spot[0],tz=m.spot[1],mx=5*FB.zurueck;
   if(this.over){ this.traubeZu(m,dt)||this.steer(m,m.x,m.z,1,10,dt); this.turn(m,blick,dt); continue; }
   if(b.holder===m&&!m.hold) m.fangR=rd;
   if(b.holder===m&&!B.M.includes(m)){ this.brkBall(m,dt); continue; }
   if(B.M.includes(m)){ if(b.holder===m){ m.hold=(m.hold||0)+dt; const c=this.contest(m); if(this.call>0&&this.lane(m,h)>.5&&m.hold>.1){ this.call=0; this.throwTo(m,h); continue; } if(this.brkZurueck(m,rd,c)) continue; if(rd<(c<.4&&hyp(m.vx,m.vz)>2.5?3.3:2.5)||(c>.55&&rd<3.2)){ this.mateWurf(m,Math.min(rd,2.2),c); continue; } tx=m.x*.12; tz=.7; mx=FB.lauf; }
     else if(b.st==='pass'&&b.to===m){ this.steer(m,m.x+m.vx,m.z+m.vz-1,FB.lauf,20,dt); this.turn(m,Math.atan2(m.vx,m.vz),dt); continue; }
     else { const v=clamp(1+(m.z-(h.z-1.1))*.22,.55,1.12); if(m.z>7.4){ tx=m.bahn*4.4; tz=m.z-3; } else { tx=m.bahn*1.7; tz=.9; } mx=FB.lauf*v; } }
   const H=b.holder; if(H&&H!==m&&H.team==='a'&&!B.M.includes(m)){ const g=dist(m,H); if(g<2.8){ tx+=(m.x>=H.x?1:-1)*2.2; if(m.z>H.z) mx*=.8; } } // läuft dem Mann am Ball nicht in die Hacken
   this.steer(m,tx,tz,mx,16,dt); const sp=hyp(m.vx,m.vz); this.turn(m,sp>1.3?Math.atan2(m.vx,m.vz):blick,dt,10); }
  // Verteidiger
  const L=this.lvl,H=b.holder&&b.holder.team==='a'?b.holder:b.st==='pass'?b.to:h,W=this.O.find(p=>p.shot&&!p.shot.done&&!p.shot.fk);
  for(const d of this.D){ const vorn=B.V.includes(d); d.hands=0; d.hal='';
   if(this.over){ this.steer(d,d.x,d.z,1,10,dt); this.turn(d,Math.atan2(b.x-d.x,b.z-d.z),dt,5); continue; }
   if(d.see>0){ d.see-=dt; if(d.see<=0&&dist(d,h)<2.2&&d.stun<=0&&Math.random()<(vorn&&FB.biss[d.typ]!=null?FB.biss[d.typ]:.9-.4*L)){ this.jump(d); d.bit=this.t; if(vorn){ const q=(d.x===h.x?B.s:Math.sign(d.x-h.x))*FB.flieg[0]; d.vx=q; d.vz=B.art==='jagd'?-FB.flieg[2]:FB.flieg[1]; } } }
   if(W&&!d.air&&d.stun<=0&&d.land<=0&&dist(d,W)<1.75){ d.hands=1; if(!(vorn&&d.typ==='drueckt')&&W.shot.mp>(W.shot.mate?.35:.4)) this.jump(d,3.1); }
   const z=vorn?this.brkVorn(d,H,dt):this.brkRest(d,H); if(d.bit&&this.t-d.bit<FB.vorbei){ const s=d.x>h.x?1:-1; if(d.air&&vorn) continue; z.x=d.x+s*2.5; z.z=vorn&&B.art!=='jagd'?h.z+1.5:Math.max(.2,d.z-1); z.mx=4.6; d.hands=0; d.hal=''; }
   if(this.phase!=='live') z.mx=0; this.steer(d,z.x,z.z,z.mx,15,dt); this.turn(d,z.a??Math.atan2(H.x-d.x,H.z-d.z),dt,10); }
 },
 /* Mitläufer mit Ball: Kommt der Verteidiger zu ihm oder steht Lukas besser, spielt er zurück. true = Pass ist unterwegs */
 brkZurueck(m,rd,c){ const Z=FB.rueck,B=this.brk,h=this.hero,rh=rimD(h); if(m.hold<Z.schau||(B.zur||0)>=Z.mal||h.shot||h.air||m.y>0) return false; if(m.zrN!==this.passN){ m.zrN=this.passN; m.zr=Math.random(); }
  const zu=c>Z.eng||this.lane(m,{x:0,z:.4})<.75; if(!(zu&&m.zr<Z.p&&rh<rd+Z.tief||m.zr<Z.besser&&rh<rd-1)||rh>7||this.contest(h)>Z.frei||this.lane(m,h)<Z.bahn) return false; B.zur=(B.zur||0)+1; for(const d of B.V) if(d.wo==='pass'||d.wo==='koeder') d.wo=d.typ='ball'; this.throwTo(m,h); return true; },
 /* Ein Mitspieler aus der zweiten Reihe hat den Ball: Er dribbelt zum Korb und nimmt unterwegs das Beste, Abschluss, Wurf oder Pass zu einem, der besser steht. Bleibt nie einfach stehen. */
 brkBall(m,dt){
  const Q=FB.ball,h=this.hero,rd=rimD(m),c=this.contest(m),r3=this.C.r3; m.hold=(m.hold||0)+dt; if(m.hold<=dt*1.5||m.denk==null) m.denk=Q.schau;
  if(this.call>0&&m.hold>.1&&this.lane(m,h)>.5){ this.call=0; this.throwTo(m,h); return; }
  if(rd<2.5||c<.4&&rd<3.2&&hyp(m.vx,m.vz)>2.5){ this.mateWurf(m,Math.min(rd,2.2),c); return; }
  if((m.denk-=dt)<=0){ m.denk=Q.denk; const eilt=this.clock<.9||m.hold>Q.lang, frei=this.lane(m,{x:0,z:.4}), drei=this.isThree(m);
   let wer=null,bp=0; for(const p of this.O){ if(p===m||p.shot) continue; const r=rimD(p),o=this.openness(p),v=o<.35||r>rd-1&&!(this.isThree(p)&&r<r3+.9)?0:o*(r<4?Q.nah:r<r3+.9&&this.isThree(p)?Q.fern:.6)+(p===h?Q.ich+this.wir.spiel*.2:0); if(v>bp){ bp=v; wer=p; } }
   const zieh=eilt?0:Q.zieh[0]-Q.zieh[1]*clamp(1.35-frei,0,1)*(rd>3.5?.75:1), wurf=rd>r3+(eilt?2:.9)?0:(drei?Q.drei:Q.mitte)*(1-c*1.2)+(eilt?.3:0);
   if(wer&&bp>Math.max(zieh,wurf)+Q.mehr){ this.throwTo(m,wer); return; } if(wurf>zieh||eilt&&rd<r3+2){ this.mateWurf(m,rd,c); return; } }
  // Weg zum Korb, um den Mann davor herum
  let tx=m.x*.55,tz=Math.max(.7,m.z-3); if(rd<4.5){ tx=m.x*.12; tz=.7; } const v=this.D.filter(d=>d.fall<=0&&d.z<m.z+.2&&dist(d,m)<2.6).sort((a,q)=>dist(a,m)-dist(q,m))[0]; if(v&&rd>2.8) tx+=((m.x-v.x)||.1)>0?1.5:-1.5;
  const e=this.O.find(p=>p!==m&&p.z<m.z&&dist(p,m)<3&&Math.abs(p.x-m.x)<1.4); if(e&&rd>3.5) tx+=((m.x-e.x)||.1)>0?1.6:-1.6; // auch nicht durch die eigenen Leute
  this.steer(m,tx,tz,Q.tempo,18,dt); if(hyp(m.vx,m.vz)>1) this.turn(m,Math.atan2(m.vx,m.vz),dt,12); },
 /* Wer mit dem Ball läuft, dribbelt. Nur wer ihn schon nah am Korb fängt, geht direkt hoch (zwei Schritte). */
 brkDribbelt(p){ return !!this.brk&&!this.brk.aus&&p!==this.hero&&p.team==='a'&&p.hold>.12&&(p.fangR>FB.griff||p.hold>.32); },
 /* Auf wen gewischt wird: M Plätze der Mitspieler im Bild, (hx,hy) Lukas, (dx,dy) Richtung, H Höhe des Bildes */
 brkZiel(M,hx,hy,dx,dy,H){ const Z=FB.ziel,h=this.hero,d=hyp(dx,dy)||1; let b=0,bv=-9; for(let i=1;i<this.n;i++){ const q=M[i],m=this.A[i]; if(!q) continue; const l=hyp(q.x-hx,q.y-hy)||1; let v=((q.x-hx)*dx+(q.y-hy)*dy)/(l*d); if(q.y>H-20) v-=Z.unten; if(dy<0&&m.z>h.z+.8) v-=Z.hinten; v+=clamp((h.z-m.z)*Z.meter,-.12,.12); if(this.brk.M.includes(m)) v+=Z.vorn; if(v>bv){ bv=v; b=i; } } return b; },
 /* Wer zurückläuft: erst zum eigenen Mann, unten hilft er am Ring */
 brkRest(d,H){ const hd=rimD(H)||1,u=clamp(hd-1,.5,3),mx=Math.min((4.35+1.4*this.lvl)*FB.zurueck,this.brk.vmax*FB.allein.tempo),x=d.z<3.2?H.x/hd*u:clamp(d.man.x*.6+H.x*.3,-5,5),z=d.z<3.2?H.z/hd*u:Math.min(d.z-2,Math.max(1.6,d.man.z-1)); return {x,z,mx,a:Math.atan2(d.vx||H.x-d.x,d.vz||H.z-d.z)}; },
 /* Die Verteidiger, auf die es ankommt. wo = was er gerade macht (bei „liest“ wechselt es) */
 brkVorn(d,H,dt){
  const B=this.brk,h=this.hero,L=this.lvl,hd=rimD(H)||1,mx=4.6+1.3*L,auf=u=>({x:H.x/hd*u,z:H.z/hd*u,mx});
  if(B.art==='jagd'&&H!==h){ if(hd<FB.ball.raus) return {...auf(Math.max(.7,hd-1)),mx}; const k=Math.max(.7,rimD(h)-.9)/(rimD(h)||1); d.hal=''; return {x:h.x*k,z:h.z*k,mx:mx*.95}; } // Ball ist weg von Lukas: bleibt bei ihm, unten hilft er
  if(B.art==='jagd'){ const v=B.vmax*lerp(...FB.jagd.tempo,L),s=d.x>H.x?1:-1,nah=dist(d,H)<1.1&&hd>3; d.hal=d.typ==='block'?'lauert':''; const seit=d.typ==='drueckt'?.75:hd<3.2?0:FB.jagd.seit; return {x:H.x+s*seit+H.vx*.12,z:nah?H.z-(d.typ==='drueckt'?.1:.35):H.z+H.vz*.18-.3,mx:v,a:Math.atan2(d.vx||H.x-d.x,d.vz||H.z-d.z)}; }
  // Pass gespielt: Er braucht einen Moment, bis er umdreht
  // Ball bei einem aus der zweiten Reihe: Unten nicht herauslaufen, sondern den Mitspieler am Korb decken, bis der Ball nah genug ist
  if(H!==h&&!B.M.includes(H)&&hd>FB.ball.raus&&B.M.length){ d.um=0; const m=d.typ==='korb'?B.M.find(q=>q.bahn===B.zu):B.M.reduce((a,q)=>B.V.length>1&&q.bahn===B.zu?a:q,B.M[0]); return {x:m.x*.72+H.x*.05,z:clamp(m.z*.72+.3,1.1,H.z-1),mx}; }
  if(H!==h){ d.um=(d.um??lerp(...FB.um,L)*(d.wo==='pass'||d.wo==='koeder'?.1:d.typ==='korb'&&H.bahn===B.zu?.2:B.M.includes(H)?1:FB.ball.um))-dt; return d.um>0?{x:lerp(d.x,h.x,.4),z:lerp(d.z,h.z,.4),mx:mx*.6}:{...auf(Math.max(1.1,hd-.8)),mx:mx*.9}; } d.um=null;
  if(d.typ==='korb'){ const m=B.M.find(q=>q.bahn===B.zu); if(hd<3.4) return auf(Math.max(.7,hd-1)); return {x:m.x*.5,z:clamp(m.z*.5,1.3,2.8),mx}; } // deckt nur eine Seite
  if(d.typ==='stellt'){ d.hal='eng'; if(!d.fest&&dist(d,h)<2.3){ d.fest=1; d.zx=h.x+h.vx*.12; d.zz=h.z+.6; d.fT=.6; } if(d.fest&&d.fT>0){ d.fT-=dt; return {x:d.zx,z:d.zz,mx:mx*.8}; } return d.fest?{...auf(Math.max(.7,hd-1)),mx:mx*.8}:{x:h.x*.9,z:h.z-1,mx:hd<13?mx*.85:0}; } // kommt entgegen, legt sich fest, dann ist er überlaufen
  if(d.typ==='weicht'){ d.hal='sinkt'; return {...auf(clamp(hd*.3,.8,1.7)),mx:mx*.9}; }
  if(d.typ==='spring'){ d.hal='lauert'; const v=hd<B.ab?auf(clamp(hd-1.35,1,3.2)):{x:h.x*.3,z:clamp(hd-4.2,2.2,3.6),mx:mx*.8}; return v; }
  if(d.typ==='liest'){ const v=-(h.x*h.vx+h.z*h.vz)/hd, will=v>3.4&&!(h.fakeT>0)?'ball':'pass'; if(will!==d.wo){ if((d.wt+=dt)>lerp(...FB.lag,L)){ d.wo=will; d.wt=0; } } else d.wt=0; }
  const m=B.M.reduce((a,q)=>dist(q,d)<dist(a,d)?q:a,B.M[0]), an=hd<B.ab;
  d.hal={ball:'eng',pass:'sinkt',koeder:'taeuscht'}[d.wo]; if(!an){ const g=d.wo==='pass'?.35:0; return {x:lerp(h.x*.45,m.x*.6,g),z:clamp(hd-4.2,2.2,B.art==='drei'?6:FB.vorn[1]),mx:mx*.8}; }
  if(d.wo==='ball') return auf(Math.max(.75,hd-.95)); if(hd<FB.zu[d.wo]) return {...auf(Math.max(.7,hd-1)),mx:mx*.85};
  const u=clamp(hd*.45,1,2.4),taeuscht=d.wo==='koeder'&&hd>B.ab-1.1,k=taeuscht?.12:.52; if(!taeuscht) return {x:m.x*FB.deckt[0]+h.x*.04,z:Math.max(1,m.z*FB.deckt[1]),mx}; return {x:lerp(h.x/hd*u,m.x,k),z:lerp(h.z/hd*u,m.z,.3),mx};
 }
});
if(typeof module!=='undefined') module.exports={FB,brkWahl}; else Object.assign(window,{FB,brkWahl});
})(typeof module!=='undefined'?require('./sim.js'):{Sim,rimD,dist,hyp,clamp,rand,lerp,pick,ORTE});
