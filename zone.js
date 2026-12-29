'use strict';
/* Zonenverteidigung des Gegners (new Sim({zone:Art}), nur Halle, nur wenn Lukas angreift). Erweitert Sim aus sim.js, läuft auch in Node.
   Fünf Verteidiger bewachen Räume (2-3) und verschieben sich mit dem Ball: Alleingänge enden in einer Wand, schnelle Pässe machen jemanden frei.
   Teil 1: Aufstellung und Verschieben. Teil 2: was die Mitspieler dagegen tun. Teil 3: wann ein Team Zone spielt (zoneWahl, zoneNach, ohne Sim, für Karriere und freies Spiel).
   Rollen fest je Angriff: VL, VR vorn, AL, AR außen, C Center. Welche davon auf den Ball geht, folgt aus dem Bereich, in dem der Ball ist. */
(S=>{
const {Sim,DT,rimD,dist,hyp,clamp,rand,lerp}=S;
/* rea: So spät sieht die Zone, wo der Ball ist [schwach, stark]. gap: Abstand am Ball [draußen, innen], innen: ab hier gilt innen. weit, wartet: Steht der Ball weiter weg, wartet der vordere Mann dort. rand: so weit über die Grenze, bis der Bereich wechselt (sonst zappelt sie). tempo: Lauftempo beim Verschieben, raus: beim Herauslaufen auf den, der den Ball seit höchstens neu Sekunden hat, hoch: der Center dabei, wenn er zur Freiwurflinie hinaufgeht
   zu: Zieht jemand näher als ab zum Korb (v Tempo, nah immer), stellen sich die drei nächsten in den Weg: vor ihn, zweiter Meter dahinter, ring Meter vor dem Korb; haelt Sekunden
   wand: Stehen beim Wurf am Ring (ab) zwei Verteidiger näher als weite, wird das grüne Feld feld-mal so breit und die Blockgefahr steigt um block
   prall: nach einem Block in der Wand kommt Lukas so viele Sekunden nicht an den Ball, fehl: nach einem Fehlwurf in der Wand ab dem Abwurf
   box: Ist der Wurf in der Luft, stellt sich jeder vor seinen Mann, höchstens so weit vom Korb
   griff: erst nach so langem Stehen greifen sie nach dem Ball, abfang: Pässe fangen sie so viel seltener ab
   unruhe: Jeder schnelle Pass (Ball höchstens schnell Sekunden gehalten) macht sie je Sekunden später und tempo langsamer, höchstens max. Wer den Ball ruht Sekunden hält, lässt sie zur Ruhe kommen. Deshalb lohnt sich Geduld
   mit: Mitspieler halten den Ball halt Sekunden, ab c Bedrängung spielen sie ihn weiter. frei: So frei müssen sie sein, um vor Pass ab selbst zu werfen, danach spaet (am Korb ring). kommt: So schnell rechnen sie mit dem Verteidiger (m/s). sucht: Bis zu dieser Bedrängung spielen sie Lukas an. ich: So viele Punkte mehr zählt der Pass zu Lukas [vorher, danach] */
const ZO={rea:[.24,.12],gap:[1.25,.95],innen:4.2,weit:8.2,wartet:6.7,rand:.35,tempo:1,raus:.8,hoch:.5,neu:1.1,
 zu:{ab:5.4,v:1,nah:3.3,zweiter:1.7,ring:.9,haelt:.35},wand:{ab:3.1,weite:1.5,feld:.46,block:.56},prall:2,fehl:2.2,box:3,griff:1.6,abfang:.45,
 unruhe:{je:.12,tempo:.09,raus:.16,max:3,schnell:1.1,ruht:1.3},mit:{halt:[.2,.3],c:.2,kommt:3.4,ab:6,sucht:.7,mitte:.35,frei:.15,spaet:.35,ring:.45,ich:[.9,.7]}};
/* Eigenarten der Teams. rein: keine, nur wirklich schnelle Pässe helfen. spaet: verschiebt spät. breit: vorn höher und eng am Mann. turm: Der Center bleibt am Ring. falle: doppelt in der Ecke */
const ZART={rein:{schnell:.75},spaet:{rea:.32},breit:{vorn:.6,gap:1},turm:{block:1.3,ab:3.6,z:1.1},falle:{}};
/* Plätze für den Ball auf der rechten Seite, links gespiegelt: V1, V2, A1, A2, C (V2 und A2 auf der Ballseite, null = am Ball) */
const PLATZ={
 ecke:[[-.4,3.6],[3.9,3.4],[-1.3,1.7],null,[2.4,.9]],
 linie:[[-1.6,5.2],[1.6,5.2],[-2.6,1.8],[2.6,1.8],null],
 fluegel:[[.6,4.6],null,[-1.9,2.2],[4.9,1.5],[1.4,1.4]],
 mitte:[[-2.1,5.3],null,[-3.9,2.6],[4.1,2.6],[0,1.6]]};
/* Lücken für die Mitspieler, die erste nimmt der Center */
const LUECKE={
 ecke:[[1.2,4.4],[6,4.2],[.4,7.5],[-6,3.6]],
 linie:[[2.8,.7],[6,4.1],[-6,4.1],[-6.95,.6]],
 fluegel:[[.9,4.5],[6.95,.6],[-.6,7.5],[-6.2,3]],
 mitte:[[0,4.6],[6,4.1],[-6,4.1],[6.95,.6]]};
const IN={ecke:(x,z,m)=>z<2.5+m&&x>4-m,linie:(x,z,m)=>x<2.3+m&&z>2.6-m&&z<5.7+m,fluegel:(x,z,m)=>x>=2.6-m&&z<6+m||x>=3.4-m}, FOLGE=['ecke','linie','fluegel'];
/* Bereich des Balls. alt: der bisherige, er bleibt, bis der Ball rand Meter darüber hinaus ist */
function bereich(x,z,alt){ x=Math.abs(x); const r=ZO.rand; for(const k of FOLGE) if(IN[k](x,z,!alt?0:k===alt?r:-r)) return k; return 'mitte'; }
const seite=(x,alt)=>alt&&x*alt>-ZO.rand?alt:x<0?-1:1;
/* Beste Verteilung: Leute P auf Orte Z, w(p,z) = Kosten. Liste der Orte je Person */
function verteile(P,Z,w){ let best=null,b=1e9; const L=[],geh=(i,s)=>{ if(s>=b) return; if(i===P.length){ b=s; best=L.slice(); return; } for(let j=0;j<Z.length;j++) if(!L.includes(j)){ L.push(j); geh(i+1,s+w(P[i],Z[j],j)); L.pop(); } }; geh(0,0); return best||[]; }

Object.assign(Sim.prototype,{
 ZO,
 /* ---------- Teil 1: die Zone ---------- */
 znReset(){
  const z=this.zn,h=this.H,D=this.D,A=ZART[z.art]||(ZART[z.art='rein']); Object.assign(z,{prall:0,ber:bereich(h.x,h.z),s:seite(h.x),h:[],unr:0,seit:0,wer:0,pn:0,zuT:0,rolle:[],pl:null,plK:'',plT:0,o:null}); z.o={ber:z.ber,s:z.s};
  const r=lerp(...ZO.rea,this.lvl); z.rea=A.rea?Math.max(A.rea,r):r; z.vorn=A.vorn||0; z.gap=[A.gap||ZO.gap[0],ZO.gap[1]]; z.schnell=A.schnell||ZO.unruhe.schnell;
  const L=['VL','VR','AL','AR'],ball=this.znBallRolle(),wo=k=>this.znOrt(k,h), rest=[1,3,4]; z.rolle[2]='C'; let frei=L.filter(k=>k!==ball); z.rolle[0]=ball==='C'?frei.shift():ball; if(ball==='C') frei=L.filter(k=>k!==z.rolle[0]);
  const v=verteile(rest,frei,(i,k)=>{ const q=wo(k); return hyp(D[i].x-q.x,D[i].z-q.z); }); rest.forEach((i,j)=>{ z.rolle[i]=frei[v[j]]; });
  D.forEach((d,i)=>{ if(i===0&&this.vt==='fang') return; const q=wo(z.rolle[i]); d.x=q.x; d.z=q.z; }); for(const d of D){ d.a=Math.atan2(h.x-d.x,h.z-d.z); d.hal='zone'; } this.znMann(h); },
 /* Welche Rolle geht auf den Ball? */
 znBallRolle(){ const z=this.zn,R=z.s>0?'R':'L'; return z.ber==='ecke'?'A'+R:z.ber==='linie'?'C':'V'+R; },
 /* Wo steht Rolle k, wenn der Ball bei q ist */
 znOrt(k,q){ const z=this.zn,s=z.s,i=k==='C'?4:(k[0]==='V'?0:2)+(k[1]===(s>0?'R':'L')?1:0),p=PLATZ[z.ber][i]; if(p&&z.art==='falle'&&z.ber==='ecke'&&i===1) return {x:q.x-s*.35,z:q.z+1.05};
  if(k==='C'&&z.art==='turm'&&rimD(q)>ZART.turm.ab) return {x:clamp(q.x*.12,-.5,.5),z:ZART.turm.z}; if(p) return {x:p[0]*s,z:p[1]+(k[0]==='V'?z.vorn:0)};
  const r=rimD(q)||1; if(r>ZO.weit) return {x:clamp(q.x*ZO.wartet/Math.max(q.z,1),-3.5,3.5),z:ZO.wartet+z.vorn}; const g=lerp(z.gap[1],z.gap[0],clamp((r-ZO.innen+.7)/1.4,0,1)); return {x:q.x*(1-g/r),z:q.z*(1-g/r),ball:1}; },
 /* Ballführer, beim Pass schon der Empfänger */
 znX(){ const b=this.ball; return b.st==='pass'?b.to:b.holder&&this.O.includes(b.holder)?b.holder:this.O[this.zn.wer]; },
 /* Jeder bekommt laufend genau einen Gegenspieler: wer auf den Ball geht, den Ballführer, die anderen den nächsten freien. Darauf bauen Crossover, Ringe und Rebound auf */
 znMann(X){ const D=this.D,k=this.znBallRolle(),i=this.zn.rolle.indexOf(k); let a=D[i]; if(a.fall>0||a.stun>.3||dist(a,X)>3.2){ let w=a,bv=dist(a,X)-.8; for(const d of D){ const v=dist(d,X)+(d.stun>0||d.fall>0?2:0); if(v<bv){ bv=v; w=d; } } a=w; }
  a.man=X; const O=this.O.filter(p=>p!==X),R=D.filter(d=>d!==a),v=verteile(R,O,(d,p)=>dist(d,p)-(d.man===p?.5:0)); R.forEach((d,j)=>{ d.man=O[v[j]]; }); return a; },
 /* Was die Zone sieht: Ort des Balls vor rea Sekunden, beim Pass gleich das Ziel */
 znSieht(X){ const z=this.zn,b=this.ball,p=b.st==='pass'?b.p1:X; z.h.push([p.x,p.z,b.st==='pass'?0:X.vx,b.st==='pass'?0:X.vz]); if(z.h.length>80) z.h.shift(); const dl=z.rea+z.unr*ZO.unruhe.je,q=z.h[Math.max(0,z.h.length-1-Math.round(dl/DT))]; return {x:q[0]+q[2]*dl*.5,z:q[1]+q[3]*dl*.5}; },
 znDef(dt){
  const z=this.zn,b=this.ball,h=this.H,D=this.D,L=this.lvl,A=ZART[z.art],U=ZO.unruhe,X=this.znX(),faengt=b.st==='pass'; z.wer=this.O.indexOf(X);
  /* Schnelle Pässe bringen sie durcheinander */
  if((this.passN||0)!==z.pn){ z.pn=this.passN; z.unr=z.seit<z.schnell?Math.min(U.max,z.unr+1):Math.max(0,z.unr-1); z.seit=0; } else if(!faengt){ z.seit+=dt; if(z.seit>U.ruht) z.unr=0; }
  const q=this.znSieht(X),max=(4.25+1.5*L)*this.dtm.fuss*(1-U.tempo*z.unr)*ZO.tempo,acc=lerp(12.5,20,L); z.ber=bereich(q.x,q.z,z.ber); z.s=seite(q.x,z.s); const d0=this.znMann(X),rd=rimD(X)||1,hs=h.shot;
  /* Zug zum Korb: Die drei nächsten machen den Weg zu */
  const zuK=-(X.x*X.vx+X.z*X.vz)/rd,Z=ZO.zu; if(!faengt&&z.ber!=='ecke'&&rd<Z.ab&&b.holder===X&&(zuK>Z.v||rd<Z.nah)) z.zuT=Z.haelt; else z.zuT-=dt; let wand=null; this.helper=null;
  if(z.zuT>0&&!this.over&&b.st!=='shot'){ const s=rimD(q)||1,g=hs&&X===h?.72:z.gap[1],k=Math.max(.45,s-g),k2=Math.max(.5,k-Z.zweiter),Q=[{x:q.x/s*k,z:q.z/s*k},{x:q.x/s*k2,z:Math.max(.35,q.z/s*k2)},{x:clamp(q.x*.1,-.3,.3),z:Z.ring}];
   const W=D.filter(d=>d.stun<=0&&d.fall<=0&&!(z.art==='turm'&&z.rolle[D.indexOf(d)]==='C')).sort((a,c)=>dist(a,X)-dist(c,X)).slice(0,z.art==='turm'?2:3),v=verteile(W,Q.slice(0,W.length),(d,p,j)=>hyp(d.x-p.x,d.z-p.z)*(j?1:1.4)-(d.znP===j?.35:0)); wand=new Map(W.map((d,i)=>[d,Q[v[i]]])); W.forEach((d,i)=>{ d.znP=v[i]; if(v[i]===1) this.helper=d; }); if(this.helper&&this.helper.man===X) this.helper=null; }
  D.forEach((d,i)=>{ const zuB=Math.atan2(b.x-d.x,b.z-d.z); d.hands=0; d.hal=d.stun>0||d.fall>0||d.air?'':'zone'; let mx=max;
   if(this.over){ d.hal=''; if(this.fuenfZu(d,dt)) return; this.steer(d,d.x,d.z,1,10,dt); this.turn(d,zuB,dt,5); return; }
   if(d.see>0){ d.see-=dt; if(d.see<=0&&dist(d,h)<2.1&&d.stun<=0&&Math.random()<.95+this.dtm.biss-.8*L-.2*Math.max(0,this.fakes-1)){ this.jump(d); d.bit=this.t; } }
   if(hs&&!hs.mate&&!hs.done&&!d.air&&d.stun<=0&&dist(d,h)<(hs.lay?1.75:1.6)){ d.hands=1; if(hs.mp>(hs.lay?.38:.52)&&d.land<=0) this.jump(d,3.1); }
   const ms=this.O.find(p=>p.shot&&p.shot.mate&&!p.shot.done); if(ms&&dist(d,ms)<1.7&&!d.air&&ms.shot.mp>.3){ d.hands=1; this.jump(d,3); }
   const k=z.rolle[i]; let t=wand&&wand.get(d); if(t) mx*=1.05; else if(d===d0&&!(k==='C'&&z.art==='turm'&&rd>A.ab)){ const r=rimD(q)||1; if(r>ZO.weit) t=this.znOrt(this.znBallRolle(),q); else { const g=hs&&X===h?.72:lerp(z.gap[1],z.gap[0],clamp((r-ZO.innen+.7)/1.4,0,1)); t={x:q.x*(1-g/r),z:q.z*(1-g/r)}; if(rimD(d)>rd-.1&&b.holder===X){ const n=Math.max(rd,1.6); t={x:X.x*(1-1.5/n),z:X.z*(1-1.5/n)}; } } if(faengt||this.znNeu(X)) mx*=(ZO.raus-U.raus*z.unr)*(k==='C'?ZO.hoch:1); }
   else { t=this.znOrt(k,q); if(t.ball&&d!==d0){ const r=rimD(q)||1; t={x:q.x*(1-2/r),z:q.z*(1-2/r)}; } } // Seine Rolle wäre der Ball, aber ein anderer ist schon dort
   if(b.st==='shot'){ const n=d.man,r=rimD(n)||1,k=Math.max(.8,Math.min(r-.8,ZO.box)); t={x:n.x/r*k,z:n.z/r*k}; } // ausboxen
   if(d.plus) mx+=1.5*d.plus*this.dtm.fuss; if(d===d0&&X===h&&this.mine) this.poke(d,dt); if(d.poke){ d.vx*=.97; d.vz*=.97; } else this.steer(d,t.x,t.z,mx,acc,dt); this.turn(d,zuB,dt,d.stun>0?3:11); }); },
 /* Hat er den Ball gerade erst gefangen? */
 znNeu(X){ return (X===this.H?this.catchT:X.hold||0)<ZO.neu; },
 /* Zwei Verteidiger am Ring dicht bei p: Abschluss durch die Wand */
 znWand(p){ if(!this.zn||rimD(p)>ZO.wand.ab) return false; let n=0; for(const d of this.D) if(d.fall<=0&&d.stun<=0&&dist(d,p)<ZO.wand.weite) n++; return n>1; },
 /* Zuschlag auf die Blockchance von b gegen einen Wurf am Ring */
 znBlock(p,b){ return this.znWand(p)?ZO.wand.block*(this.zn.art==='turm'&&this.zn.rolle[this.D.indexOf(b)]==='C'?ZART.turm.block:1):0; },
 /* ---------- Teil 2: die Mitspieler ---------- */
 /* Sie besetzen die Lücken. Lukas zählt mit: Steht er in einer, geht ein anderer woanders hin */
 znPlan(dt){ const z=this.zn,X=this.znX(),h=this.hero,p=this.ball.st==='pass'?this.ball.p1:X,o=z.o; o.ber=bereich(p.x,p.z,o.ber); o.s=seite(p.x,o.s); z.plT-=dt; const k=o.ber+o.s+this.O.indexOf(X); if(k===z.plK&&z.plT>0) return; z.plK=k; z.plT=.5;
  const L=LUECKE[o.ber].map(q=>({x:q[0]*o.s,z:q[1]})),M=this.O.filter(m=>m!==X&&m!==h); let F=L.map((q,i)=>i); if(h!==X){ let w=-1,bv=2.8; F.forEach(i=>{ const g=hyp(L[i].x-h.x,L[i].z-h.z); if(g<bv){ bv=g; w=i; } }); F=w<0?F:F.filter(i=>i!==w); }
  const v=verteile(M,F,(m,i)=>hyp(m.x-L[i].x,m.z-L[i].z)*.6+i*.25+(m.i===2!==(i===0)?3.5:0)+(h!==X&&hyp(h.x-L[i].x,h.z-L[i].z)<2.2?6:0)); z.pl={}; M.forEach((m,j)=>{ if(v[j]!=null){ const q=L[F[v[j]]]; z.pl[m.i]=1; m.spot=[q.x,q.z]; } }); },
 znLauf(m,dt,max){ const b=this.ball,f=m.i===2?[0,0,0]:this.zsFrei(m,dt); this.steer(m,m.spot[0]+f[0],m.spot[1]+f[1],max,16,dt); const sp=hyp(m.vx,m.vz); this.turn(m,sp>2.2?Math.atan2(m.vx,m.vz):Math.atan2(b.x-m.x,b.z-m.z),dt,9); },
 /* Erwartete Punkte, wenn p von dort wirft, c = Bedrängung */
 znWert(p,c){ const d=rimD(p); return d<2.6?2*(.82-.45*c):this.isThree(p)?d<this.C.r3+.9?3*(.38-.36*c):.4:2*(.36-.3*c); },
 /* Wie bedrängt ist p in T Sekunden? Die Verteidiger laufen solange weiter auf ihn zu */
 znDruck(p,T){ let c=0; for(const d of this.D){ if(d.fall>0) continue; const g=dist(p,d)-Math.max(0,T-Math.max(0,d.stun))*ZO.mit.kommt; c=Math.max(c,clamp((2.15-g)/1.3,0,1)*.85); } return c; },
 /* Mitspieler hat den Ball: Er sucht zuerst Lukas und spielt schnell weiter, sobald einer kommt */
 znBall(m,c,d){
  const h=this.H,Q=ZO.mit,n=this.passN||0,frueh=n<Q.ab&&this.clock>5; if(m.zq!==n){ m.zq=n; m.zh=rand(...Q.halt); m.zv=this.passer===h; } if(this.clock<.75){ this.mateWurf(m,d,c); return; }
  if(this.call>0&&this.lane(m,h)>.45){ this.call=0; this.throwTo(m,h); return; } if(m.hold<m.zh) return;
  const cw=Math.max(c,this.znDruck(m,.38)),ich=this.znWert(m,cw); const lang=m.hold>.6; let w=null,bv=0; for(const q of this.O){ if(q===m||q.shot||dist(q,m)<1.8) continue; const mi=q===h&&bereich(q.x,q.z)==='linie'; if(this.lane(m,q)<(mi?.85:lang?.3:q===h?.65:.45)) continue; const o=this.openness(q),cq=this.znDruck(q,dist(m,q)/12.5+.25); if(q===h?mi?this.contest(q)>.3:cq>(lang?.85:Q.sucht):o<(lang?.15:.35)) continue; const v=this.znWert(q,Math.max(q===h?0:(1-o)/1.5,cq))+(q===h?Q.ich[frueh?0:1]+(mi?Q.mitte:0):0)-(q===this.zn.von?.12:0); if(v>bv){ bv=v; w=q; } }
  if(d<2.5&&c<Q.ring||cw<(frueh?m.zv?Q.frei:-1:Q.spaet)&&ich>=bv-(frueh?0:.1)&&rimD(m)<this.C.r3+.9){ this.mateWurf(m,d,c); return; }
  if(w&&(c>Q.c||bv>ich)){ this.zn.von=m; this.throwTo(m,w); return; } if(m.hold>.9&&!this.nein(m)&&this.lane(m,h)>.5&&this.contest(h)<.6){ this.throwTo(m,h); return; } if(m.hold>2.2&&c<.45||m.hold>3) this.mateWurf(m,d,c); },
 /* ---------- Ruf eines Mitspielers ---------- */
 rufStep(dt){ const r=this.ruf; if(this.over){ this.ruf=null; return; } if((r.ab-=dt)>0) return; const Z=this.hf||this.kon||this.ns||this.rb||this.pu||this.le,L=this.A.filter(p=>p!==this.hero&&p!==this.ball.holder&&p.i!==2),p=this.hf?this.D[this.hf.d]:this.rb&&this.A[2]!==this.hero?this.A[2]:L.sort((a,b)=>dist(a,this.hero)-dist(b,this.hero))[0]; this.ruf=null; if(p) this.emit('zuruf',{p,k:Z?'szene':'zone',text:r.text}); }
});

/* ---------- Teil 3: Wann kommt die Zone? ----------
   z ist ein kleiner Stand je Spiel: a Angriffe gegen die Zone, r Treffer in Folge, weg Viertel, in dem sie geknackt wurde, ge schon einmal geknackt, az so viele Angriffe noch nach der Auszeit, azW Auszeit schon genutzt, sag steht für den Ruf „Die Zone ist weg!“
   anteil: So oft spielen Zonen-Teams Zone, solange sie nicht geknackt ist. az: Zone nach einer Auszeit: Chance und Zahl der Angriffe, korb: Anteil der eigenen Körbe am Ring, ab: So viele muss er haben */
const ZW2={anteil:.8,az:{p:.35,n:2,korb:.5,ab:2}};
const zoneNeu=()=>({a:0,r:0,weg:null,ge:0,az:0,azW:0,sag:0});
/* art: Zone des Gegners oder leer, v: Viertel, schluss: Schlussphase. Gibt die Art für diesen Angriff zurück */
function zoneWahl(z,art,v,schluss){ if(z.az>0){ z.az--; return art||'rein'; } if(!art||z.weg===v||schluss&&z.ge) return ''; return !z.a||Math.random()<ZW2.anteil?art:''; }
/* Nach einem Angriff gegen die Zone. treffer: Korb des eigenen Teams. Zweimal hintereinander knackt sie. true = gerade geknackt */
function zoneNach(z,treffer,v){ z.a++; z.r=treffer?z.r+1:0; if(z.r<2) return false; z.r=0; z.weg=v; z.ge++; z.az=0; z.sag=1; return true; }
/* Der Ruf zu diesem Angriff. spiele: So viele Zonen-Spiele kennt er schon */
function zoneRuf(z,art,spiele){ if(art) return z.a?'':spiele<3?'Zone! Lasst den Ball laufen!':'Zone!'; if(z.sag){ z.sag=0; return 'Die Zone ist weg!'; } return ''; }
/* Auszeit des Gegners: Wer fast nur am Ring trifft, bekommt danach manchmal eine Zone. ring, alle: eigene Körbe */
function zoneAuszeit(z,ring,alle){ if(z.azW||alle<ZW2.az.ab||ring<=alle*ZW2.az.korb||Math.random()>ZW2.az.p) return false; z.azW=1; z.az=ZW2.az.n; return true; }
const X={ZO,ZART,ZONE:{ZW2,neu:zoneNeu,wahl:zoneWahl,nach:zoneNach,ruf:zoneRuf,auszeit:zoneAuszeit}}; if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})(typeof module!=='undefined'?require('./sim.js'):{Sim,DT,rimD,dist,hyp,clamp,rand,lerp});
