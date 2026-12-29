'use strict';
/* Spiellogik ohne Grafik. Einheiten: Meter, Sekunden.
   x = rechts, z = vom Korb weg (zur Kamera), y = Höhe. Ring liegt bei x=0, z=0. */
const TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a), hyp=Math.hypot;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const RIMY=3.05, DT=1/120;
const rimD=p=>hyp(p.x,p.z), dist=(a,b)=>hyp(a.x-b.x,a.z-b.z);
/* Dunks: Name und Korblegerwert, ab dem er im Repertoire ist */
const DUNKS=[['eins',.45],['zwei',.55],['tomahawk',.65],['windmuehle',.78]], HANG={eins:.14,zwei:.36,tomahawk:.18,windmuehle:.16};
/* Rebound: v Absprung des Spielers, r Greifweite im Sprung, zug/zugV Hilfe zum Ball; gv/gh Absprung und Höhennutzung der Gegner (schwach, stark), mv/mh Mitspieler */
const REB={v:3,r:.7,zug:1.1,zugV:2.6,gv:[2.8,3.2],gh:[.6,1],mv:3,mh:.9};
/* Hilfe beim Drive: Anteil volle Hilfe und kurzes Antäuschen, Rest bleibt beim Mann; rot = Chance, dass der dritte Mann mitrotiert (Grundwert, Zuschlag nach Stärke) */
const HELP={voll:.42,kurz:.25,rot:[.3,.4]};
/* Ab 4 gegen 4: Abstand zum Mann ohne Ball in Metern, wenn der Ball nah / weit weg ist (Ballseite eng, Gegenseite sinkt ab) */
/* Anpassung in den Playoffs: Abstand in Metern enger (Midrange, Dreier) oder weiter, schnellere Reaktion und Beine, Crossover wirkt schlechter, bedrängte Würfe werden öfter geblockt */
const ANP={eng:.42,dran:.6,weg:.45,liest:.6,beine:.1,cross:.4,block:.35};
const ABST=[1.45,2.7], NAH=4, RAUS=.8, MEHR={voll:.3,rot:-.25,eng:.65};
/* Foulchance der Gegner: poke = Griff nach dem Ball geht daneben, lay/wurf = Kontakt beim Wurf (schwach, stark) */
const FOUL={poke:.35,lay:[.2,.12],wurf:[.07,.04],nah:1.05};
/* Teamstil des Gegners, hier neutral. Die Teams stehen in TEAMS (gegner.js) und überschreiben nur, was sie anders machen.
   Offense: tempo Lauftempo, ruhe Pause vor dem ersten Zug, zug Gewichte der Spielzüge (Werte aus GEG.zug), mut Wurf trotz Bedrängung (Zuschlag auf die Schwelle), drei/zwei/lay Quoten (Zuschlag), kontakt = so viel Bedrängung am Ring steckt er weg, kraft schiebt den Verteidiger, cuts Lust auf Crossover.
   Defense: fuss Beine, voll/kurz/ring/rot Hilfe beim Drive (volle Hilfe, kurz antäuschen, späte Hilfe am Ring, dritter Mann rotiert mit), poke Gier nach dem Ball, hand Pässe abfangen, block, biss fällt auf Pump Fakes rein, foul. Beides: reb. */
const TM0={tempo:1,ruhe:1,zug:{},mut:0,drei:0,zwei:0,lay:0,kontakt:0,kraft:0,cuts:1,fuss:1,voll:HELP.voll,kurz:HELP.kurz,ring:0,rot:0,poke:1,hand:0,block:0,biss:0,foul:1,reb:0};
/* Eigener Screen: seit Abstand zum Verteidiger, tief so weit Richtung Korb, haengt Tempo seines Verteidigers am Screen, stoppt so oft tritt Lukas' eigener Verteidiger dem Ballführer entgegen (dann ist Lukas frei), sonst bleibt er bei Lukas; drunter so oft läuft der Verteidiger des Ballführers hinter dem Screen durch (lässt den Wurf frei) statt hinterher (lässt den Weg zum Korb frei); fang ab hier steht man automatisch, warten so lange hält der Mitspieler den Ball, steht Mindestdauer, eng so nah muss sein Verteidiger dran sein, blick alle x Sekunden entscheidet er neu, ich Vorliebe für den Pass zurück zu Lukas */
/* Blöcke der Mitspieler je nach Stimmung (wir.block): Chance, dass Lukas' Verteidiger kurz hängen bleibt, wie lange; so weit daneben stehen sie bei schlechter Stimmung */
const BLOCK_GUT=[.6,.45,.45];
const PICK={drunter:.4,seit:.85,tief:.18,haengt:.45,stoppt:.5,fang:.55,warten:4,steht:.3,eng:1.9,blick:.09,tempo:[4.95,4.6],ich:.15};
/* Wurf des Spielers. Halbe Breite des grünen Feldes im Meter, je [bei Wert 50, bei Wert 90], für einen Daumen mit 15 ms Streuung. takt (Sim) macht das Feld so viel breiter, wie der echte Daumen ungenauer ist (gemessen in spiel.js).
   Ziele bei Wert 50, frei / bedrängt: Dreier 45 / 20 %, Midrange 55 / 30 %, nah am Korb 75 / 45 % (dev/wurf_test.js). Grün trifft immer, knapp daneben (gelb) geht er manchmal rein.
   eng volle Bedrängung, lauf aus dem Lauf, dribbel direkt nach einem Crossover (nach einem Ankle Breaker stattdessen ankle: Faktor, so viele Sekunden lang): so viel wird das Feld schmaler. Mit Müdigkeit und Entfernung zusammen nie mehr als hoechst. gelb = Breite und Quote daneben, gelbEng: so viel schmaler wird das gelbe Feld bei voller Bedrängung, gut: so oft fällt ein „gut“ getimter Wurf mindestens (seit 1.0.3, Quote insgesamt wie vorher), pass Feld direkt nach einem Pass,
   weit = ab dieser Entfernung wird es zum Verzweiflungswurf (zählt nicht zum Höchstabzug), dunkFrei = beim Absprung höchstens so bedrängt und so viel Platz auf dem Weg: Dann ist der Dunk sicher, dunkEng = eigenes Feld für den bedrängten Dunk: rund 75 % Treffer, der Rest wird geblockt (dunkBlock mal so oft wie ein Korbleger), gefoult oder geht daneben, fill Sekunden vom Drücken bis zum Ende des Meters */
const FELD={dunkEng:.0208,dunkBlock:3,nah:[.0188,.0275],mid:[.0113,.0172],drei:[.0075,.0122],hoechst:.4,eng:.4,gut:{nah:.2,mid:.17,drei:.15},gelbEng:.75,gelb:{nah:[1.3,.009,.55,.3],mid:[1.3,.0095,.5,.12],drei:[1.3,.0115,.5,.12]},pass:1.25,dribbel:.8,ankle:[1.1,1.9],lauf:.3,weit:[8.2,.22],dunkFrei:[.45,.8],fill:{lay:.76,dunk:.8,wurf:.8}};
/* Wenn du selbst ausgespielt wirst (gegner.js, figuren.js): stolpern bis boden, liegen bis auf, wieder da bei ende (Sekunden) */
const STURZ={boden:.5,kippt:.33,auf:.92,ende:1.3};
/* So oft wird ein bedrängter Wurf geblockt, wenn ein Verteidiger nah dran in der Luft ist (schwach, stark). Gemessen über alle bedrängten Würfe: nah 12 %, Midrange 5 %, Dreier 2 % */
const BLOCK={nah:[.12,.2],mid:[.05,.09],drei:[.02,.04],weite:1.25};
/* Ankle Breaker: Schwelle und Streuung. lern: Jeder weitere im selben Spiel klappt seltener, weil sich der Verteidiger darauf einstellt. gut: Ist der Verteidiger so schnell in die falsche Richtung unterwegs (m/s), bringt der Crossover immer einen Schritt Vorsprung */
const ANKLE={ab:.86,streu:.9,lern:.62,beat:.92,gut:1.5};
/* Angriffe, die mit einem Vorteil beginnen (nur NBA, new Sim({vorteil})): fang = Ball gerade gefangen, der Verteidiger muss erst herauslaufen; spaet = er steht neben statt vor dir; gross = der langsame Center deckt dich */
const VORTEIL={fang:{weit:[7.05,7.4],weg:4.3,stun:.2},spaet:{seit:1.2,hinter:.75,stun:.3,hilfe:.38},gross:{tempo:.74,weg:2.5,plus:-.5,hilfe:.55},knapp:{weit:[7,7.8],weg:2.3,stun:.05,uhr:[3.7,4.5]}}; // knapp (Lage, kein Vorteil): Der Ball kommt erst, wenn die Shot Clock fast abgelaufen ist; hilfe: so viele Sekunden später helfen die anderen
/* Regen (nur Turnier, new Sim({nass})): Quote aller außer Lukas, Crossover wirken stärker, weil jeder rutscht. Sein grünes Feld macht gr kleiner */
const NASS={quote:.06,cross:1.2};
/* Markenzeichen: Ein Wert ab MZ.ab schaltet eine besondere Aktion frei.
   drei „Logo-Dreier“: Von weit draußen (ab weit Meter hinter der Linie) bleibt das Feld bis reicht Meter so groß wie an der Linie. Nach einem Treffer steht der Verteidiger draußen so eng dran (gap), der Weg zum Korb wird frei.
   drib „Doppel-Crossover“: zweiter Richtungswechsel in fenster Sekunden, hinter dem Rücken. Klappt mit dieser Chance (schwacher, starker Gegner) und einmal je Angriff, anks ist die Chance auf den Ankle Breaker.
   lay „Poster“: Steht im Sprint jemand im Weg, wird trotzdem gedunkt, ab weit Meter. eng und block: so viel von Bedrängung und Blockgefahr bleibt. */
const MZ={ab:.9,drei:{weit:1.2,reicht:10.6,gap:[1.05,1.2]},drib:{fenster:[.2,.75],cd:.2,p:[1,.65],stun:.7,anks:.18},lay:{weit:3.4,v:2.4,eng:.85,block:.8}};
const FTX=[[2.95,.6],[-2.95,.6],[2.95,1.7],[-2.95,1.7],[4.4,5.6]], FTX5=[[2.95,.6],[-2.95,.6],[2.95,1.7],[-2.95,1.7],[4.4,6.6],[-4.4,6.6],[2.95,2.8],[-2.95,2.8],[5.8,4.4]];
/* Spielorte: hw/z0/z1 wie weit die Spieler laufen, aus die Linien [Seite, Grundlinie, vorne], r3 Dreierlinie (r3x in den Ecken bis z=r3z), uhr Shot Clock, start Abstand beim Check Ball, spots freie Plätze ohne Ball,
   form Aufstellungen je Spielerzahl für O[1], O[2] (Center, stellt den Screen), O[3], O[4]. Die Halle hat echte FIBA-Maße. */
const ORTE={
 frei:{hw:6.7,z0:-1.3,z1:9.4,aus:[6.95,-1.5,9.7],r3:6.1,r3x:5.75,r3z:2.04,uhr:12,start:8.1,
  spots:[[6.15,1],[-6.15,1],[5.35,3.8],[-5.35,3.8],[3.6,6.1],[-3.6,6.1]], // alle mindestens 40 cm hinter der Linie, sonst sieht es aus, als stünden sie davor (Lukas)
  form:{3:[[[5.35,3.8],[-3.9,3.4]],[[-5.35,3.8],[3.3,1.1]],[[6.15,1.2],[-3.6,4.4]],[[4.4,5.2],[-3.9,1.4]],[[-6.15,1.2],[3.7,3.9]]]}},
 halle:{hw:7.4,z0:-1.4,z1:12.2,aus:[7.5,-1.575,12.43],r3:6.75,r3x:6.6,r3z:1.415,uhr:14,start:8.5,
  spots:[[6.95,.6],[-6.95,.6],[6,4.1],[-6,4.1],[4,6.4],[-4,6.4]],
  form:{5:[[[6,4.1],[-3.4,1.3],[-6,4.1],[6.95,.6]],[[6.95,.6],[-3.6,4.6],[-6.95,.8],[5.4,4.9]],[[5,5.4],[3.2,1.3],[-6,4.1],[-6.95,.6]]]}}
};

/* Neben den Wurfwerten: pas Passtempo und Risiko abgefangener Pässe, def Steal, Block und Bedrängen, reb Griffweite im Sprung. .5 = neutral, so läuft das freie Spiel.
   wir (nur Karriere): wurf Zuschlag auf die Quote der Mitspieler, def Zuschlag auf ihre Stärke in der Defense, spiel wie gern sie Lukas den Ball geben, block wie gut ihre Blöcke stehen (beide -1..1, 0 = wie im freien Spiel).
   plus (nur Karriere): Zuschlag auf die Stärke einzelner Gegner {Index:Zuschlag}, für Stars. anks: So viele Ankle Breaker gab es in diesem Spiel schon.
   takt: wie viel ungenauer als 15 ms der Daumen ist. vorteil (nur NBA): siehe VORTEIL.
   mit (nur Turnier): Stärken einzelner Mitspieler {Index:{drei, mid, lay: Zuschlag auf die Quote, tempo: Faktor, reb: Meter höher, hand: Pässe abfangen, block}}.
   eile (nur Schlussphase): 1 = der Gegner liegt kurz vor Schluss hinten und wirft früher. ein: Einwurf, die Uhr (zeit) läuft erst, wenn Lukas den Ball hat.
   lehre (nur Freiplatz): Lernszene, siehe lehre.js.
   zone (nur Halle): Der Gegner verteidigt im Raum, siehe zone.js. ruf: Diesen Satz ruft ein Mitspieler zu Beginn.
   konter, hilfe (nur Halle, nur def): Fastbreak gegen Lukas und Helfen, siehe konter.js.
   zeit (nur Schlussphase der Karriere): Restzeit des Spiels in Sekunden. Sie läuft im Angriff mit und deckelt die Shot Clock.
   klug (nur NBA): So lesen kluge Gegner Lukas' Gewohnheiten, leg: Modus „Legende“, siehe klugnba.js.
   gr (nur Karriere): Breite der Zonen im Meter, 1 = ausgeruht. knick (nur Karriere): Ab 85 wächst das grüne Feld kaum noch. anp (nur Playoffs): So stark stellt sich der Gegner auf nah, mid und drei ein (0..1), sein Mann steht dann anders. */
class Sim{
 constructor(o={}){ this.st={lay:.5,mid:.5,drei:.5,drib:.5,speed:.5,pas:.5,def:.5,reb:.5,...o.st}; this.wir={wurf:0,def:0,spiel:0,block:0,q:.5,...o.wir}; this.tq=o.tq??clamp((o.lvl??.45)*.8+.1,0,1); this.stil=o.stil||null; this.stilA=o.stilA||null; this.eile=o.eile||0; this.star=o.star||null; this.ein=o.ein?1:0; this.gr=o.gr??1; this.takt=o.takt||1; this.vt=o.vorteil||''; this.plus=o.plus||null; this.mit=o.mit||null; this.nass=!!o.nass; this.anks=o.anks||0; this.knick=!!o.knick; this.anp=o.anp||null; this.lvl=o.lvl??.45; this.def=!!o.def; this.C=ORTE[o.ort||'frei']; this.n=o.n||3; this.mlvl=o.mlvl??.45; this.zufall=o.mlvl==null; this.tm={...TM0,...o.tm}; this.gn=o.gn||null; this.ev=[]; this.ft=o.ft?{n:o.ft,von:o.ft,t:0,w:o.wirft||0}:null; this.wett=o.wett?{...o.wett}:null; this.solo=!!(o.ft||o.wett); /* solo: Ballverlust, Rebound und Korb beenden nichts */ this.fluss=!!o.fluss&&this.n===3&&!this.ft; this.raus=this.auf=0; this.flip=null; this.vari=!this.def&&this.n>3&&o.vari||''; this.logo=o.logo||0; this.zeit=o.zeit??null; this.zuletzt=o.zuletzt||0; this.brk=o.brk&&!this.def&&this.n>3?{...o.brk}:null; if(this.brk) this.C=this.brkFeld(); const sd=this.def&&this.n>3&&!this.ft&&!o.lehre; this.kon=sd&&o.konter?{...o.konter}:null; this.hf=sd&&!this.kon&&o.hilfe?{...o.hilfe}:null; if(this.kon) this.C={...this.brkFeld(),uhr:14}; this.steh=0; this.ruf=o.ruf?{text:o.ruf,ab:sd&&this.hf?99:sd&&this.kon?.02:.7}:null; this.zn=o.zone&&!this.def&&this.n>3&&!this.ft&&!this.brk&&!this.ein&&!o.ohne?{art:o.zone}:null; if(this.zn) this.vari=''; this.lehre=o.lehre?{...o.lehre}:null; this.obOpt=o.ohne&&!this.def&&!this.ft&&this.n>3?o.ohne:null; const sn=this.n>3&&!this.ft&&!this.brk&&!this.kon&&!this.hf&&!this.wett&&!o.lehre; this.ns=sn&&!this.def&&o.nach?{...o.nach}:null; this.rb=sn&&!this.ns&&o.frei?{...o.frei}:null; if(this.anOpt(o,sn&&!this.def&&!this.gn&&!this.ns&&!this.rb)||this.ns||this.rb){ this.obOpt=this.zn=null; this.vari=this.vt=''; if(this.ruf) this.ruf.ab=.02; } this.oopLeicht=o.leicht?1:0; this.wirr=0; this.klug=this.n>3&&!this.ft&&o.klug||null; this.leg=this.n>3&&o.leg?1:0; this.reset(); if(this.klug) this.knStart(); }
 emit(type,d={}){ this.ev.push({type,...d}); if(this.lehre) this.lehreEv(type,d); }
 mk(team,i,x,z){ return {team,i,x,z,vx:0,vz:0,y:0,vy:0,air:false,a:team==='a'?Math.PI:0,mode:'idle',stun:0,fall:0,land:0,shot:null,seed:Math.random()*9,act:'spot',actT:0,hands:0,touch:0,poke:null,pokeCd:1.2,see:0,reb:null,dr:null}; }
 reset(){
  const m=Math.random()<.5?1:-1, f=pick(this.C.form[this.n]); this.t=0; this.phase='ready'; this.clock=this.C.uhr; this.over=null; this.deadT=0; this.lz=0;
  // O greift an (O[0] = H führt den Ball), D verteidigt. A ist immer das eigene Team, hero immer A[0].
  const o=this.def?'b':'a',v=this.def?'a':'b';
  this.O=[this.mk(o,0,rand(-1,1),this.C.start),...f.map((q,i)=>this.mk(o,i+1,q[0]*m,q[1]))]; this.H=this.O[0];
  this.D=this.O.map((p,i)=>{ const d=rimD(p)||1,g=i?1.5:1.9; const q=this.mk(v,i,p.x-p.x/d*g,p.z-p.z/d*g); q.man=p; q.a=0; return q; }); for(const p of this.O) p.a=Math.PI;
  this.A=this.def?this.D:this.O; this.B=this.def?this.O:this.D; for(const p of this.O) p.spot=[p.x,p.z]; if(this.plus) for(const i in this.plus) if(this.B[i]) this.B[i].plus=this.plus[i]; if(this.mit) for(const i in this.mit) if(this.A[i]) this.A[i].tr=this.mit[i]; for(const [T,Z] of [[this.B,this.stil],[this.A,this.stilA]]) for(const i in Z) if(T[i]&&T[i]!==this.A[0]) T[i].stil=Z[i];
  this.all=[...this.A,...this.B]; this.hero=this.A[0]; this.ball={st:'drib',holder:this.H,x:this.H.x,y:1,z:this.H.z};
  this.inp={x:0,z:0,m:0}; this.hist=[]; this.lv={x:0,z:0}; this.side=1; this.cutCd=0; this.cutT=9; this.cuts=0; this.fakes=0; this.burst=0; this.still=0; this.stopT=0;
  this.helpT=0; this.helper=null; this.helpArt=null; this.rot=null; this.passer=null; this.catchT=9; this.scr=null; this.scrCd=0; this.cutAt=rand(3,6.5); this.stuck=0; this.miss=null; this.ank=0; this.hesN=0; this.hes=0; this.call=0; this.land=null; this.sf=null; this.rz=null; this.ankZ=-9; this.jagd=null; this.pk=null; this.ob=null; this.kontaktH=!this.def; this.sz=null; this.zsNeu(); if(this.def) this.defReset(); if(this.ft) this.ftReset(); if(this.obOpt) this.obReset(); else if(this.vt&&!this.def&&!this.ft&&this.n>3) this.vtReset(); if(this.zn) this.znReset(); if(this.wett) this.wettReset(); this.dp=null; this.dpWar=0; this.dpT=null; this.falle=0; this.fallT=0; this.dopp=0; this.cutZ=9; this.geblockt=0; this.vorbei=null; this.stepT=-9; this.mvN=null; this.brust=this.fuenf=null; if(this.brk) this.brkReset(); if(this.kon) this.konReset(); else if(this.hf) this.hfReset(); else if(this.ns) this.nsReset(); else if(this.rb) this.rbReset(); else this.anReset(); if(this.lehre) this.lehreReset();
 }
 vtReset(){ const h=this.H,d=this.D[0],c=this.D[2],q=VORTEIL[this.vt],s=Math.random()<.5?1:-1; if(!q) return;
  if(this.vt==='fang'||this.vt==='knapp'){ if(q.uhr){ this.clock=rand(...q.uhr); this.zs.t=.1; } const w=s*rand(.1,.95),r=rand(...q.weit); h.x=Math.sin(w)*r; h.z=Math.cos(w)*r; h.spot=[h.x,h.z]; this.catchT=0; d.x=h.x*(1-q.weg/r); d.z=h.z*(1-q.weg/r); d.stun=q.stun; for(const m of this.O) if(m!==h&&dist(m,h)<3){ const w2=w-s*1.15; m.x=Math.sin(w2)*7; m.z=Math.cos(w2)*7; m.spot=[m.x,m.z]; const e=this.D[m.i]; e.x=m.x*.8; e.z=m.z*.8; } }
  else if(this.vt==='spaet'){ const r=rimD(h)||1,ux=h.x/r,uz=h.z/r; d.x=h.x+ux*q.hinter-uz*s*q.seit; d.z=h.z+uz*q.hinter+ux*s*q.seit; d.stun=q.stun; }
  else { const m=this.O[2]; d.man=m; c.man=h; c.lahm=q.tempo; c.plus=(c.plus||0)+q.plus; const r=rimD(h); c.x=h.x*(1-q.weg/r); c.z=h.z*(1-q.weg/r); const k=rimD(m)||1; d.x=m.x*(1-1.5/k); d.z=m.z*(1-1.5/k); }
  this.warte=q.hilfe||0; this.ball.x=h.x; this.ball.z=h.z; for(const p of this.D) p.a=Math.atan2(p.man.x-p.x,p.man.z-p.z); }
 /* Stil des Teams, das gerade verteidigt (das eigene ist neutral), und Reboundstärke der Gegner */
 get dtm(){ return this.def?TM0:this.tm; }
 /* Stärke eines einzelnen Gegners */
 lvOf(p){ return clamp(this.lvl+(p&&p.plus||0),0,1); }
 mz(k){ return this.st[k]>=MZ.ab; }
 get rebL(){ return clamp(this.lvl+this.tm.reb,0,1); }
 /* ---------- Eingaben ---------- */
 isThree(p){ const C=this.C; return p.z>C.r3z?hyp(p.x,p.z)>C.r3:Math.abs(p.x)>C.r3x; }
 get led(){ return this.ball.holder===this.H; }
 get onBall(){ return this.D.find(d=>d.man===this.H)||this.D[0]; }
 get mine(){ return this.ball.holder===this.hero; }
 /* vor = Sekunden, die seit dem letzten Schritt der Logik vergangen sind (spiel.js). So zählt der echte Zeitpunkt des Daumens und nicht der des nächsten Bildes. */
 press(vor=0){
  const h=this.hero; if(this.over) return; if(this.phase==='ready') this.phase='live'; if(this.rollt){ this.hechten(); return; } if(h.hecht) return; if(this.def){ this.pressDef(); return; } if(h.stun>0||h.fall>0) return; if(h.oop>0&&this.mine){ this.oopDunk(); return; }
  if(this.solo&&(!this.mine||this.wett&&this.wett.lauf)) return;
  if(!this.mine){ const st=this.ball.st; if((this.ob||this.ball.lob)&&st==='pass'&&this.ball.to===h){ this.fang=1; if(this.ball.lob) this.ball.lob.d??=this.t+vor; return; } if(this.ohne){ this.fang=1; this.obRuf(); return; } if(st==='shot'||st==='loose') this.rebound(); else this.call=.6; return; }
  if(h.reb){ h.reb.buf=1; return; } if(this.raus){ this.emit('raus'); return; }
  if(h.shot||h.air||this.brk&&rimD(h)>11) return; // Fastbreak: kein Wurf aus Versehen aus der eigenen Hälfte
  const d=rimD(h), sp=hyp(h.vx,h.vz), to=sp>.5?-(h.x*h.vx+h.z*h.vz)/(d*sp):0, po=!this.ft&&!this.solo&&this.mz('lay')&&d<MZ.lay.weit&&d>1.2&&sp>MZ.lay.v&&to>.6?this.imWeg():null, lay=!this.ft&&(d<1.7||(d<3.1&&to>.3&&sp>1.5)||!!po);
  h.shot={t:-vor,mp:0,lay,fill:lay?FELD.fill.lay:FELD.fill.wurf,pt:.8,mv:clamp(sp/5,0,1),sx:h.x,sz:h.z,cs:this.catchT<.9,dr:this.cutT<.9&&this.catchT>this.cutT&&this.t-this.stepT>this.MV.step.frei,ank:this.t-this.ankZ<FELD.ankle[1]}; if(!lay&&this.mvFloat(d,to,sp)){ h.shot.float=1; h.shot.mv=0; this.emit('move',{k:'float',p:h}); }
  if(lay){ let ux=h.x/d,uz=h.z/d; if(uz<.15){ uz=.15; const l=hyp(ux,uz); ux/=l; uz/=l; } h.shot.tx=ux*.72; h.shot.tz=uz*.72;
   if(d>1.2&&sp>2.6&&to>.55){ const zwei=this.klug&&this.knWand(h),a=zwei?null:(this.anHilf&&this.anWand(h)?null:this.dunkArt())||(po?(h.shot.poster=po,Math.random()<.5?'tomahawk':'eins'):null); if(a){ h.shot.dunk=a; h.shot.frei=this.contest(h)<FELD.dunkFrei[0]&&this.lane(h,{x:0,z:.3})>FELD.dunkFrei[1]; h.shot.fill=FELD.fill.dunk; h.shot.tx=ux*.55; h.shot.tz=uz*.55; } } if(!h.shot.dunk) this.mvEuro(h.shot,d,sp); }
  for(const b of this.B) b.see=dist(b,h)<2.6?lerp(.3,.13,this.lvl)*.7+.04:0;
  this.emit('windup',{lay});
 }
 /* Freier Weg und genug Korblegerwert: Dunk statt Korbleger. Bessere Dunks kommen öfter dran. */
 dunkArt(){
  if(this.brk&&this.brkLauert()) return null; const h=this.hero,s=h.shot,L=DUNKS.filter(q=>this.st.lay>=q[1]); if(!L.length||this.contest(h)>.35+.5*this.st.lay||this.lane(h,{x:s.tx,z:s.tz})<.6) return null;
  let r=Math.random()*L.length*(L.length+1)/2; for(let i=0;i<L.length;i++) if((r-=i+1)<0) return L[i][0]; return L[0][0];
 }
 /* Verteidiger, der zwischen Lukas und dem Ring steht (Markenzeichen Poster) */
 imWeg(){ const h=this.hero,rd=rimD(h); let w=null,bd=.75; for(const d of this.D){ if(d.fall>0||d.sturz||rimD(d)>rd-.1) continue; const dx=-h.x,dz=.3-h.z,l2=dx*dx+dz*dz||1,t=clamp(((d.x-h.x)*dx+(d.z-h.z)*dz)/l2,0,1),q=hyp(h.x+dx*t-d.x,h.z+dz*t-d.z); if(q<bd){ bd=q; w=d; } } return w; }
 /* Rebound: Sprung mit leichtem Zug zum Ball. Zu früh = Hände schon unten, wenn er kommt. */
 rebound(){
  const h=this.hero,b=this.ball; if(h.shot||h.air||h.land>0) return; h.air=true; h.vy=REB.v; h.y=.001; h.reb={near:9,halt:1}; h.vx*=.6; h.vz*=.6;
  if(b.st==='loose'){ let t=0,y=b.y,vy=b.vy; for(;t<.6&&!(vy<0&&y<2.85);t+=.02){ vy-=.196; y+=vy*.02; } const dx=b.x+b.vx*t-h.x,dz=b.z+b.vz*t-h.z,l=hyp(dx,dz); if(l<REB.zug){ const v=Math.min(REB.zugV,l/Math.max(t,.2))/(l||1); h.vx=dx*v; h.vz=dz*v; } }
  this.emit('rjump');
 }
 rebLand(h){
  const r=h.reb,b=this.ball; h.reb=null; this.lv.x=this.lv.z=0; if(this.mine){ if(r.buf) this.press(); return; }
  h.land=.2; if(!this.over&&(b.st==='loose'||b.st==='shot')) this.emit('rebMiss',{why:b.st==='loose'&&r.near>.85?'weit':'früh'});
 }
 release(vor=0){
  const h=this.hero,s=h.shot; this.call=0; this.fang=0; if(h.reb) h.reb.buf=h.reb.halt=0; if(!s||s.done||s.pend) return;
  if(!s.lay&&s.mp<.3){ h.shot=null; if(this.solo) return; h.fakeT=.3; this.fakes++; this.fakeAt=this.t; this.emit('fake'); return; }
  if(s.lay&&s.mp<.3){ s.auto=true; return; }
  this.shoot(s.mp+vor/s.fill);
 }
 /* Pause oder das Handy nimmt den Finger weg: Der Wurf geht nicht los. Aus dem Stand wird er abgebrochen wie ein Pump Fake, am Korb legt er den Ball von selbst ab. */
 absetzen(){ const h=this.hero,s=h.shot; this.call=0; this.fang=0; if(h.reb) h.reb.halt=0; if(!s||s.done||s.pend) return; if(s.lay){ s.auto=true; return; } h.shot=null; if(h.y>0){ h.air=true; h.vy=0; } }
 /* Screen-Knopf: mit Ball einen rufen, ohne Ball selbst einen stellen */
 screen(selbst){ if(this.szNeu&&!this.le) return false;
  if(!selbst&&this.pickMann) return this.pick(); if(this.scr&&this.scr.act==='toScreen'&&this.scr.selbst&&!selbst&&this.led){ this.scr.selbst=0; this.emit('call'); return true; } if(this.over||this.phase!=='live'||this.raus||!this.led||this.scr||this.scrCd>0) return false;
  const m=this.O[2].shot?null:this.O[2]; if(!m) return false; m.act='toScreen'; m.actT=0; m.selbst=selbst?1:0; this.scr=m; this.klebt=0;
  const d=this.onBall,h=this.H,rd=rimD(h)||1,ux=-h.x/rd,uz=-h.z/rd; m.sg=Math.sign((m.x-d.x)*-uz+(m.z-d.z)*ux)||1; if(!selbst) this.emit('call'); return true;
 }
 /* ---------- Eigener Screen für den Mitspieler am Ball ---------- */
 /* Mitspieler, für den man gerade einen Screen stellen kann (hat den Ball oder bekommt ihn gleich) */
 get pickMann(){ const b=this.ball,m=b.st==='pass'?b.to:b.holder; return this.def||this.ft||this.over||this.phase!=='live'||this.ohne||this.blind||this.raus||this.auf>0||!m||m===this.hero||!this.O.includes(m)||m.shot||m.dr?null:m; }
 /* Angriff ohne Ball, in dem die Mitspieler Lukas übersehen (bis er selbst an den Ball kommt) */
 get blind(){ return !!this.ob&&!!this.ob.blind&&!this.kontaktH; }
 /* Mitspieler, der gerade nach einem Screen zum Korb zieht */
 get zug(){ const p=this.ball.holder; return p&&p.dr?p:null; }
 pick(){ if(this.pk){ this.pickEnde(); return true; } const m=this.pickMann; this.pk={m,t:0,sg:0,set:0,st:0,x:0,z:0}; this.call=0; this.pickPlatz(); this.emit('call'); return true; }
 pickEnde(){ this.pk=null; this.hero.act='spot'; }
 /* Platz neben seinem Verteidiger, auf der Seite, die näher liegt und Raum zum Ziehen lässt */
 pickPlatz(){
  const k=this.pk,m=k.m,h=this.hero,C=this.C,d=this.D.find(q=>q.man===m)||m,b=this.ball,q=b.st==='pass'?b.p1:m,r=rimD(q)||1,ux=-q.x/r,uz=-q.z/r,nah=dist(d,q)<PICK.eng?d:{x:q.x+ux*.9,z:q.z+uz*.9}; let bv=99;
  for(const sg of [1,-1]){ const px=-uz*sg,pz=ux*sg,x=nah.x+px*PICK.seit+ux*PICK.tief,z=nah.z+pz*PICK.seit+uz*PICK.tief,wx=x+px*1.1,wz=z+pz*1.1; const v=hyp(x-h.x,z-h.z)+(Math.abs(wx)>C.hw-.3||wz<C.z0+.6?9:0)-(sg===k.sg?.6:0); if(v<bv){ bv=v; k.sgN=sg; k.x=x; k.z=z; } } k.sg=k.sgN;
 }
 pickStep(dt){
  const k=this.pk,h=this.hero,m=k.m,b=this.ball,I=this.inp; k.t+=dt;
  if(this.over||!(b.holder===m||(b.st==='pass'&&b.to===m))||h.air||(!k.set&&k.t>PICK.warten)){ this.pickEnde(); return; }
  if(!k.set){ this.pickPlatz(); const d=this.D.find(q=>q.man===m); if(b.holder===m&&d&&dist(d,m)<PICK.eng&&hyp(k.x-h.x,k.z-h.z)<PICK.fang){ k.set=1; k.ix=I.x; k.iz=I.z; h.act='screen'; this.emit('screen',{m:h}); } return; }
  // Steht. Weg kommt man, sobald man den Daumen kurz löst oder in eine andere Richtung zieht.
  k.st+=dt; if(I.m<.15) k.los=1; if(k.st>PICK.steht&&I.m>.3&&(k.los||k.st>1||I.x*k.ix+I.z*k.iz<.5)||k.st>2.2) this.pickEnde();
 }
 pass(i){
  if(this.wett) return false; const h=this.hero,m=this.A[i]; if(this.over||this.def||!m||m===h) return false; if(h.hecht){ if(!h.hecht.ab) h.hecht.zu=i; return !h.hecht.ab; } if(this.phase==='ready') this.phase='live';
  if(this.ball.holder===m){ if(this.ohne) this.obRuf(); else this.call=.6; return true; }
  if(!this.mine||(h.shot&&(h.shot.done||h.shot.pend))||h.reb) return false; h.shot=null; if(h.y>0){ h.air=true; h.vy=0; } this.throwTo(h,m); return true;
 }
 throwTo(p,m){
  const d=dist(p,m), T=clamp(d/(p===this.hero?12.5*(.9+.2*this.st.pas):12.5),.16,.8), b=this.ball; const lead=.95; p.dr=null; b.sicher=false; b.nur=null; b.riskant=0; this.passN=(this.passN||0)+1; b.bogen=.55;
  b.st='pass'; b.holder=null; b.from=p; b.to=m; b.t=0; b.T=T; b.p0={x:p.x,y:1.45+p.y,z:p.z}; b.p1={x:clamp(m.x+m.vx*T*lead,.3-this.C.hw,this.C.hw-.3),y:1.4,z:clamp(m.z+m.vz*T*lead,-1,(this.brk?this.C.z1:Math.min(this.C.z1,10.6))-.4)}; b.tried=new Set(); this.passer=p; p.passT=.3; b.lob=null; const o=this.lobWahl(p,m); if(o) this.lobPass(p,m,o); this.emit('pass');
 }
 /* ---------- Bewertung ---------- */
 contest(p){
  let c=0; const rd=rimD(p)||1;
  for(const d of this.D){ if(d.fall>0) continue; const g=dist(p,d); if(g>2.3) continue;
   const dir=((d.x-p.x)*-p.x+(d.z-p.z)*-p.z)/((g||1)*rd); let k=clamp((2.15-g)/1.3,0,1)*(dir>.3?1:dir>-.3?.75:this.brk?.85:.42);
   k*=d.stun>0?.25:d.air?(d.y>.12?1.05:.8):.78; if(this.def&&d===this.hero) k*=.85+.3*this.st.def; c=Math.max(c,this.wirr>0?k*this.RB.druck:k); }
  return clamp(c,0,1);
 }
 lane(a,b){ let m=9; const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1; for(const d of this.D){ if(d.fall>0) continue; const t=clamp(((d.x-a.x)*dx+(d.z-a.z)*dz)/l2,.12,.95); m=Math.min(m,hyp(a.x+dx*t-d.x,a.z+dz*t-d.z)); } return m; }
 /* Ab 4 gegen 4 zählt die Flugzeit mit: frei ist nur, wer auch dann noch frei ist, wenn der Pass ankommt (nah = so weit kommt ein Verteidiger in dieser Zeit heran). */
 openness(m){ const h=this.ball.holder; let c=this.contest(m); if(this.n>3&&h&&h!==m){ const L=this.def?this.mlvl:this.lvl, nah=Math.max(0,clamp(dist(h,m)/12.5,.16,.8)-lerp(.3,.1,L))*NAH; for(const d of this.D){ if(d.fall>0) continue; const g=dist(d,m)-nah+(d.stun>0?1:0); c=Math.max(c,clamp((2.15-g)/1.3,0,1)*.78); } }
  let v=1-c*1.5; if(h&&h!==m){ const l=this.lane(h,m); if(l<.45) v=Math.min(v,.15); else if(l<.7) v=Math.min(v,.5); } return clamp(v,0,1); }
 /* Welcher Wurfwert zählt: nah am Korb (Layup, Dunk), Midrange (alles bis zur Dreierlinie, auch Freiwürfe) oder Dreier */
 wert(p,lay){ return lay?this.st.lay:!this.ft&&this.isThree(p)?this.st.drei:this.st.mid; }
 /* Halbe Breite der Zonen im Meter (0..1) */
 /* Playoffs: So stark ist der Gegner auf das eingestellt, was von hier aus droht. Dafür lässt er anderswo mehr Platz. */
 anpHier(r){ const a=this.anp; return !a?0:r>this.C.r3-.2?a.drei:r>2.9?a.mid:a.nah; }
 feld(v){ return this.knick&&v>.85?.85+(v-.85)*.2:v; }
 win(c){
  const h=this.hero,s=h.shot,d=rimD(h),lay=s&&s.lay, art=lay?'nah':!this.ft&&this.isThree(h)?'drei':'mid', v=this.feld(this.wert(h,lay)), G=FELD.gelb[art];
  if(lay&&s.frei) return {p:1.2,g:1.2,q:[1,1]}; // freier Dunk: alles grün
  if(lay&&s.dunk){ const p=FELD.dunkEng*Math.max(1-FELD.hoechst,this.gr)*this.takt; return {p,g:p*G[0]+G[1]*this.takt*(1-.35*c),q:[G[2],G[3]]}; } // bedrängter Dunk
  const logo=art==='drei'&&this.mz('drei')&&d>this.C.r3+MZ.drei.weit, weit=logo?MZ.drei.reicht:FELD.weit[0]; let ab=1-FELD.eng*(s&&s.poster?MZ.lay.eng:s&&s.euro?this.MV.euro.eng:s&&s.float?this.MV.float.eng:1)*Math.min(1,c/.78), plus=1; const fern=lay||logo?1:art==='drei'?clamp(1-(Math.min(d,FELD.weit[0])-7)*.12,.8,1.05):clamp(1-(d-4.5)*.07,.8,1.15); if(fern<1) ab*=fern; else plus*=fern;
  if(s&&!lay){ ab*=1-FELD.lauf*s.mv; if(s.cs) plus*=FELD.pass; else if(s.ank) plus*=FELD.ankle[0]; else if(s.dr) ab*=FELD.dribbel; if(this.ft) plus*=2; } ab*=this.gr; if(lay&&this.znWand(h)) ab*=this.ZO.wand.feld;
  const p=Math.max(.5*FELD[art][0],lerp(FELD[art][0],FELD[art][1],(v-.5)/.4))*plus*Math.max(1-FELD.hoechst,ab)*(lay?1:clamp(1-(d-weit)*FELD.weit[1],.2,1))*this.takt;
  return {p,g:p*G[0]+G[1]*this.takt*(1-FELD.gelbEng*c),q:[G[2],G[3]]}; // q: Quote am inneren und äußeren Rand des gelben Feldes
 }
 /* ---------- Wurf ---------- */
 shoot(mp){
  if(this.over){ this.hero.shot=null; return; }
  const h=this.hero,s=h.shot,c=this.contest(h),w=this.win(c),r=mp-s.pt,ar=Math.abs(r),d=rimD(h),three=!this.ft&&this.isThree(h), val=this.wert(h,s.lay);
  let gr,p; if(ar<=w.p){ gr='perfekt'; p=1; } else if(ar<=w.g){ gr='gut'; const q=(ar-w.p)/(w.g-w.p); p=lerp(...w.q,q)+(val-.5)*.3-Math.min(c,.8)*(s.lay?.35:.36); const b=FELD.gut[s.lay?'nah':three?'drei':'mid']; p=Math.max(b,p); } else { gr=r<0?'früh':'spät'; p=(s.lay?.12:.03)*(1-c); }
  if(s.auto&&w.p<1){ gr='gut'; p=.5+(val-.5)*.5-c*.45; }
  let blk=null; if(c>.6&&gr!=='perfekt'&&!this.ft&&!this.lern){ const b=this.B.filter(b=>b.air&&dist(b,h)<BLOCK.weite).sort((x,y)=>dist(x,h)-dist(y,h))[0]; if(b&&Math.random()<lerp(...BLOCK[s.lay?'nah':three?'drei':'mid'],this.lvOf(b))*(1+2*this.tm.block+ANP.block*this.anpHier(d))*(s.dunk?FELD.dunkBlock:1)*(s.poster?MZ.lay.block:s.float?this.MV.float.block:s.euro?this.MV.euro.eng:this.brk?this.brkBlock(b):1)+(s.lay?(this.stl(b).ring||0)+(this.zn?this.znBlock(h,b):0):0)) blk=b; }
  const hilft=!blk&&this.lehreHilfe(s,ar); if(hilft&&ar>w.g) gr='gut'; const made=!blk&&(Math.random()<p||hilft), dunk=!!s.dunk&&made; if(!blk) this.kontakt(h,s.lay,three);
  this.last={gr,r,w,c,three,d,lay:s.lay,made,dunk,art:s.dunk||null,poster:dunk&&!!s.poster,logo:three&&this.mz('drei')&&d>this.C.r3+MZ.drei.weit,sek:s.auto||s.frei||mp>=1.1?null:r*s.fill}; /* sek: so weit lag der Daumen daneben */ this.emit('shot',this.last);
  if(blk){ s.done=true; s.rel=this.t; this.swat(h,s,blk); return; }
  s.wurf={made,r,pts:this.ft?1:three?3:2}; if(s.dunk&&s.mp<s.pt) s.pend=1; else this.abwurf(h,s); // beim Dunk erst am Ring ankommen
 }
 /* Der Ball verlässt die Hand. Daten statt einer Funktion am Wurf, damit sich die Szene festhalten lässt (schnapp.js) */
 abwurf(h,s){ const {made,r,pts}=s.wurf; s.done=true; s.rel=this.t; s.hang=s.dunk?(made?HANG[s.dunk]:.04):0; if(!made&&s.lay&&this.znWand(h)) this.zn.prall=this.t+this.ZO.fehl; this.launch(h,made,pts,r,s.lay,s.dunk); const o=s.poster; if(o&&made&&dist(o,h)<1.9){ o.stun=1.5; o.fall=1.35; const l=dist(o,h)||1; o.vx=(o.x-h.x)/l*2.2; o.vz=(o.z-h.z)/l*2.2; this.emit('poster',{d:o}); } }
 /* Foul beim Wurf: Verteidiger springt in den Werfer. Trifft er: And-One, sonst so viele Freiwürfe wie der Wurf wert war. */
 kontakt(p,lay,three){ if(this.sf||this.ft||this.lehre) return; const l=this.def?this.mlvl:this.lvl; for(const d of this.D){ if(d===this.hero||!d.air||dist(d,p)>FOUL.nah) continue; if(Math.random()<lerp(...(lay?FOUL.lay:FOUL.wurf),l)*this.dtm.foul){ this.shootFoul(d,three,p); return; } } }
 /* an: Platz des Gefoulten in O. Er wirft die Freiwürfe (new Sim({wirft})) */
 shootFoul(by,three,p){ this.sf={by,n:three?3:2,an:Math.max(0,this.O.indexOf(p))}; this.emit('foul',{art:'shooting',by}); }
 reachFoul(by){ this.emit('foul',{art:'reach',by}); this.end('foul',{art:'reach',by,ft:0,an:Math.max(0,this.O.indexOf(this.ball.holder))}); }
 /* Freiwürfe: eigener Ablauf, new Sim({ft:Anzahl,def:Gegner wirft,wirft:Platz des Schützen}). Lukas wirft nur seine eigenen selbst. */
 get ftFremd(){ return !!this.ft&&!this.def&&this.H!==this.hero; }
 ftReset(){ const H=this.H=this.O[this.ft.w]||this.H,O=this.O.filter(p=>p!==H),D=this.D,w=this.n>3?[D[1],D[2],O[0],O[1],D[0],O[2],D[3],D[4],O[3]].filter(p=>p):[...O,...D],F=this.n>3?FTX5:FTX; this.phase='live'; H.x=0; H.z=4.3; this.ball.holder=H; this.ball.x=0; this.ball.z=4.3; w.forEach((p,i)=>{ p.x=F[i][0]; p.z=F[i][1]; p.act='spot'; p.vx=p.vz=0; }); for(const p of w) p.a=Math.atan2(-p.x,1.5-p.z); this.catchT=9; }
 ftStep(dt){
  const f=this.ft,H=this.H,b=this.ball; f.t+=dt; this.catchT+=dt; this.cutT+=dt; if(this.over) this.deadT+=dt;
  if(this.def||H!==this.hero){ if(H.shot) this.oppShot(H,dt); else if(b.holder===H&&f.t>.9&&!this.over) this.wurf(H); } else { this.inp={x:0,z:0,m:0}; this.heroStep(dt); }
  for(const p of this.all){ if(p!==H){ p.vx=p.vz=0; this.turn(p,Math.atan2(b.x-p.x,b.z-p.z),dt,6); } else { H.vx=H.vz=0; if(!H.shot) this.turn(H,Math.PI,dt,9); } if(p.passT>0) p.passT-=dt; }
  this.ballStep(dt);
  if((b.st==='dead'||b.st==='loose')&&!this.over&&b.t>(f.n>1?.65:.3)){ f.n--; f.t=0; if(f.n>0){ if(H.shot) H.shot=null; H.y=0; b.st='drib'; b.holder=H; this.emit('ftNext',{n:f.n}); } else this.end('ft'); }
 }
 swat(p,s,by){ const b=this.ball,d=rimD(p)||1; this.geblockt=by===this.hero?1:0; const von=this.kon&&!this.kon.aus&&this.kon.lage==='jagd'&&by===this.hero; this.emit('block',{by,p,...(von?{chase:1}:{})}); b.st='loose'; this.jagd=null; b.holder=null; b.x=p.x; b.y=s.dunk?2.9:2.4; b.z=p.z; b.vx=p.x/d*2.5+rand(-1.5,1.5); b.vz=3+rand(0,1.5); b.vy=1.5; b.t=0; if(this.zn&&this.znWand(p)){ b.vx*=.35; b.vz*=.3; this.zn.prall=this.t+this.ZO.prall; } /* Block in der Wand: Der Ball fällt unter sie, Lukas prallt erst ab */ if(von) this.konBrett(p); else if(this.def) this.predict(); }
 launch(p,made,pts,r,lay,dunk){
  const b=this.ball,d=rimD(p)||1; b.st='shot'; b.holder=null; b.by=p; b.t=0; b.made=made; b.pts=pts; b.lay=lay; b.dunk=made&&dunk||null; b.T=dunk?.09:lay?.42:(.62+.062*d)*(p.shot&&p.shot.float?this.MV.float.hoch:1);
  b.p0={x:p.x,y:(lay?2.55:2.4)+p.y,z:p.z}; const ux=p.x/d,uz=p.z/d; let tx=0,tz=0; b.air=false;
  if(!made){ const e=.21; if(r<-.3){ b.air=true; tx=ux*.62; tz=uz*.62; } else if(r<-.02){ tx=ux*e; tz=uz*e; } else if(r>.02){ tx=-ux*e; tz=-uz*e; } else { const s=Math.random()<.5?1:-1; tx=-uz*e*s; tz=ux*e*s; } }
  if(dunk){ b.p0={x:p.x-ux*.28,y:3.3,z:p.z-uz*.28}; if(!made){ b.air=false; tx=-ux*.2; tz=-uz*.2; } }
  b.p1={x:tx,y:RIMY+(made?0:.12),z:tz}; if(b.dunk) b.p1.y=RIMY-.05; b.vy0=(b.p1.y-b.p0.y)/b.T+4.9*b.T;
 }
 /* Ball an die Verteidiger verloren: Der Angriff endet, auf dem Freiplatz läuft das Spiel weiter (fluss.js) */
 verloren(why,o={}){ if(this.fluss&&!this.schluss) this.flip={why,...o}; else this.end(why,o); }
 /* Uhr auf 0 und der Ball ist noch in der Hand: Schluss, auch mitten in der Wurfbewegung. Nur ein schon losgelassener Dunk (pend) darf noch an den Ring. */
 ablauf(){ for(const p of this.O) if(p.shot&&!p.shot.done){ p.shot=null; if(p.y>0){ p.air=true; p.vy=0; } } this.end('clock'); }
 end(why,o={}){ if(this.over) return; this.over={why,...o}; this.phase='dead'; this.deadT=0; this.emit('end',this.over); }
 /* ---------- Bewegung ---------- */
 steer(p,tx,tz,max,acc,dt,k=5){
  let dx=tx-p.x,dz=tz-p.z,wx=dx*k,wz=dz*k; const l=hyp(wx,wz); if(l>max){ wx*=max/l; wz*=max/l; }
  if(p.air) return; if(p.stun>0||p.land>0){ wx*=.12; wz*=.12; }
  let ax=wx-p.vx,az=wz-p.vz; const al=hyp(ax,az),mx=acc*dt; if(al>mx){ ax*=mx/al; az*=mx/al; } p.vx+=ax; p.vz+=az;
 }
 jump(p,v=3.2){ if(p.air||p.stun>0) return; p.air=true; p.vy=v; p.y=.001; }
 turn(p,a,dt,k=10){ let d=(a-p.a+Math.PI*3)%TAU-Math.PI; p.a+=d*(1-Math.exp(-dt*k)); }
 seen(dl){ const n=this.hist.length; return n?this.hist[Math.max(0,n-1-Math.round(dl/DT))]:this.hero; }
 step(){
  const dt=DT; this.t+=dt; if(this.wett){ this.wettStep(dt); return; } if(this.ft){ this.ftStep(dt); return; } if(this.lehre) this.lehreStep(dt); const h=this.H,b=this.ball,I=this.inp;
  if(this.ruf&&this.phase==='live') this.rufStep(dt); if(this.phase==='ready'){ if(I.m>.15&&!this.szDef&&!this.szNeu||(this.def||this.brk||this.szNeu)&&this.t>this.wait) this.phase='live'; else { this.idle(dt); return; } }
  if(this.phase==='live'&&!(this.ein&&this.ohne)){ if(b.st!=='shot') this.clock-=dt; if(!this.over){ this.lz+=dt; if(this.zeit!=null){ this.zeit=Math.max(0,this.zeit-dt); this.clock=Math.min(this.clock,this.zeit); } } if(this.clock<=0&&b.st!=='shot'&&b.st!=='loose'&&!this.O.some(p=>p.shot&&p.shot.pend&&!p.shot.done)){ this.clock=0; this.ablauf(); } }
  else if(this.phase!=='live') this.deadT+=dt;
  this.hist.push({x:h.x,z:h.z,vx:h.vx,vz:h.vz}); if(this.hist.length>90) this.hist.shift();
  this.cutCd-=dt; this.cutT+=dt; this.cutZ+=dt; this.burst-=dt; this.catchT+=dt; this.scrCd-=dt; if(this.call>0) this.call-=dt;
  for(const p of this.all){ if(p.stun>0)p.stun-=dt; if(p.fall>0)p.fall-=dt; if(p.land>0)p.land-=dt; if(p.passT>0)p.passT-=dt; if(p.fakeT>0)p.fakeT-=dt; if(p.mv&&(p.mv.t+=dt)>=p.mv.T){ if(p.mv.k==='dreh') this.vorbei=null; p.mv=null; } p.touch=Math.max(0,p.touch-dt); if(p.sturz){ const t=p.sturz.t; p.sturz.t+=dt; if(t<STURZ.boden&&p.sturz.t>=STURZ.boden) this.emit('sturz',{p}); if(p.sturz.t>=STURZ.ende) p.sturz=null; } }
  if(this.rz) this.spHolt(dt); else if(this.rk) this.spTick(dt); if(this.sz&&!this.rz) this.szTick(dt); if(this.pk) this.pickStep(dt); const Z=this.szDef,Y=this.szNeu; if(this.wirr>0) this.wirr-=dt; if(this.def){ this.heroDef(dt); if(!this.rz&&!Z&&!Y) this.lead(dt); } else this.heroStep(dt); if(Y) Y===this.ns?this.nsStep(dt):Y===this.rb?this.rbStep(dt):this.anStep(Y,dt); else if(Z) Z===this.kon?this.konStep(dt):this.hfStep(dt); else if(this.brk) this.brkStep(dt); else { this.mates(dt); this.defense(dt); }
  if(this.rz) this.spSteht(dt); if(this.lehre) this.lehreHalt(); for(const p of this.all){ if(p.park) continue;
   if(p.air){ p.vy-=10*dt; p.y+=p.vy*dt; if(p.y<=0){ p.y=0; p.air=false; p.vy=0; if(this.D.includes(p))p.land=.16; if(p.reb) this.rebLand(p); } }
   p.x+=p.vx*dt; p.z+=p.vz*dt; p.x=clamp(p.x,-this.C.hw,this.C.hw); p.z=clamp(p.z,this.C.z0,this.C.z1); }
  if(this.def&&this.n>3&&!this.gn) this.stehStep(dt); this.collide(dt); this.ballStep(dt); if(this.fluss) this.flussStep(dt);
 }
 idle(dt){ if(this.kon){ this.konIdle(dt); return; } if(this.szNeu){ this.szNeuIdle(dt); return; } if(this.ohne){ this.obIdle(dt); return; } const H=this.H; for(const p of this.D) this.turn(p,Math.atan2(p.man.x-p.x,p.man.z-p.z),dt,6); for(const p of this.O) this.turn(p,p===H?Math.atan2(-p.x,-p.z):Math.atan2(H.x-p.x,H.z-p.z),dt,6); }
 heroStep(dt){ if(this.hechtStep(dt)||this.ball.lob&&this.oopFlug(dt)||this.pu&&this.anHero(dt)) return;
  const h=this.hero,I=this.inp,S=this.st,has=this.mine,d=rimD(h); let max=(4.35+1.5*S.speed)*(has?1:1.07); if(this.burst>0) max*=1.17; if(h.touch>0&&!(this.brk&&!this.brk.aus&&this.brk.art==='jagd')) max*=.74; if(h.fakeT>.18) max*=.35; if(h.land>0) max*=.55;
  if(this.over){ max*=.5; } if(h.stun>0||h.fall>0) max*=.12;
  if(h.oop>0){ h.oop=Math.max(0,h.oop-dt); this.lv.x=this.lv.z=0; h.vx*=.94; h.vz*=.94; this.turn(h,Math.atan2(-h.x,-h.z),dt,14); if(!has) h.oop=0; return; }
  if(h.reb&&h.air){ const f=1-Math.exp(-dt*1.6); h.vx+=(I.x*max*.5-h.vx)*f; h.vz+=(I.z*max*.5-h.vz)*f; const b=this.ball; this.turn(h,has?Math.atan2(-h.x,-h.z):Math.atan2(b.x-h.x,b.z-h.z),dt,12); return; }
  if(h.act==='screen'){ const k=this.pk,d=this.D.find(q=>q.man===k.m)||k.m; h.vx=(k.x-h.x)*9; h.vz=(k.z-h.z)*9; this.lv.x=this.lv.z=0; this.turn(h,Math.atan2(d.x-h.x,d.z-h.z),dt,12); return; }
  if(h.shot){ const s=h.shot; s.t+=dt; if(!s.done){ s.mp=s.t/s.fill;
     if(s.lay){ const u=clamp(s.mp/s.pt,0,1); const e=s.m0?clamp((s.mp-s.m0)/(s.pt-s.m0),0,1):u; const q=s.euro?this.euroWeg(s,u):0; h.vx=(lerp(s.sx,s.tx,e)+(q?q*s.px:0)-h.x)*22; h.vz=(lerp(s.sz,s.tz,e)+(q?q*s.pz:0)-h.z)*22; const t0=s.dunk?.2:.28; h.y=s.mp>t0?(s.dunk?1:.62)*Math.sin(clamp((s.mp-t0)/(s.pt-t0),0,s.dunk?1.1:1.2)*Math.PI/2):0; if(s.m0) h.y=lerp(s.yA,s.dunk?1:.66,e); else if(s.yB) h.y=Math.max(h.y,s.yB*(1-u)); if(s.pend){ if(s.mp>=s.pt){ if(s.luft) this.luftAb(s); this.abwurf(h,s); } } else if(s.auto&&s.mp>=.78){ this.shoot(s.mp); } }
     else { const f=Math.exp(-dt*(s.float?3:7)); h.vx*=f; h.vz*=f; h.y=!this.ft&&s.mp>.36?.46*Math.sin(clamp((s.mp-.36)/(s.pt-.36),0,1.15)*Math.PI/2):0; }
     if(!s.done&&!s.pend&&s.mp>=1.1) this.shoot(1.1); s.y0=h.y; }
    else { const q=Math.max(0,this.t-s.rel-(s.hang||0)); h.y=Math.max(0,s.y0-q*q*5); const f=Math.exp(-dt*5); h.vx*=f; h.vz*=f; if(q>.42&&h.y<=0) h.shot=null; }
    this.turn(h,Math.atan2(-h.x,-h.z),dt,16); return; }
  // Richtungswechsel = Crossover
  const hv=this.lv,hs=hyp(hv.x,hv.z);
  if(has&&I.m>.5&&hs>2.5&&this.cutCd<=0&&!this.over){ const dot=(I.x*hv.x+I.z*hv.z)/(hs*I.m); if(dot<.3) this.cross(hv,hs); }
  // Stop-and-go = Hesitation
  if(I.m<.15){ if(this.stopT===0&&hs>3) this.hes=1; this.stopT+=dt; } else { if(this.hes&&this.stopT>.1&&this.stopT<.75&&has&&I.m>.6&&!this.over) this.hesi(); this.stopT=0; if(I.m>.5&&hs>2) this.hes=0; }
  const k=1-Math.exp(-dt*(this.cutT<.22?24:15)); h.vx+=(I.x*max-h.vx)*k; h.vz+=(I.z*max-h.vz)*k; const zr=h.mv&&h.mv.k==='step'?h.mv:null; if(zr&&zr.t<this.MV.step.halt){ h.vx=zr.x*this.MV.step.v; h.vz=zr.z*this.MV.step.v; } if(I.m===0&&hyp(h.vx,h.vz)<.12) h.vx=h.vz=0; // Stepback: ein Sprung nach hinten, Blick zum Korb
  const lk=1-Math.exp(-dt*9); hv.x+=(h.vx-hv.x)*lk; hv.z+=(h.vz-hv.z)*lk;
  const sp=hyp(h.vx,h.vz); this.still=sp<1.1?this.still+dt:0;
  const rim=Math.atan2(-h.x,-h.z); this.turn(h,sp>1.2&&!zr?Math.atan2(h.vx,h.vz):rim,dt,sp>1.2?13:9);
 }
 cross(hv,hs){
  const h=this.hero,d=this.B.reduce((a,q)=>dist(q,h)<dist(a,h)?q:a); const M=MZ.drib,kann=this.mz('drib')&&!this.dopp,zwei=kann&&this.cutT>M.fenster[0]&&this.cutT<M.fenster[1]&&this.cutZ===this.cutT; this.cutCd=kann&&!zwei?M.cd:.5; this.cutT=this.cutZ=0; this.side*=-1; this.burst=.36; this.hinter=zwei?1:0; const g=dist(d,h); let res='cut';
  if(zwei){ this.dopp=1; if(g<2.7&&d.fall<=0&&!d.air&&this.phase==='live'&&(this.lern||Math.random()<lerp(...M.p,this.lvOf(d)))){ this.cuts++; if(!this.ank&&Math.random()<M.anks*ANKLE.lern**this.anks){ d.stun=1.5; d.fall=1.35; res='ankle'; this.ank=1; } else { d.stun=M.stun; res='beat'; } d.vx=hv.x*.7; d.vz=hv.z*.7; } if(res==='ankle') this.ankZ=this.t; this.emit('cross',{res,d,doppel:1}); return; }
  if(this.lern){ if(this.lehre.art==='cross'&&g<3&&!this.ank){ d.stun=1.5; d.fall=1.35; d.vx*=.5; d.vz*=.5; res='ankle'; this.ank=1; } }
  else if(g<2.5&&d.stun<=0&&!d.air&&this.phase==='live'){ const com=(d.vx*hv.x+d.vz*hv.z)/hs, gut=com>ANKLE.gut, nov=[1,.8,.62,.5][Math.min(3,this.cuts)];
   const q=clamp(com/3.6,0,1.15)*(.62+.85*this.st.drib)*(1.22-.55*this.lvOf(d))*nov*(this.nass?NASS.cross:1)*(1-ANP.cross*this.anpHier(rimD(h))), qe=q*(this.vari==='eng'?this.VAR.eng.cross:1);
   if(com>.9){ this.cuts++; if(q*(this.ank?.45:1)*ANKLE.lern**this.anks>ANKLE.ab+Math.random()*ANKLE.streu){ d.stun=1.5; d.fall=1.35; d.vx*=.5; d.vz*=.5; res='ankle'; this.ank=1; } else if(gut||qe*ANKLE.beat**this.anks>.24+Math.random()*.26+(d.plus||0)){ d.stun=(gut?.22+.2*nov:.4)*(this.vari==='eng'?this.VAR.eng.stun:1); res='beat'; } } }
  const mv=res==='ankle'?'':this.mvCross(hv,hs,d,g); if(mv&&res==='cut') res='beat'; if(res==='ankle') this.ankZ=this.t; this.emit('cross',{res,d,mv});
 }
 /* Nach einem Alley-oop: Der andere (brust, gesetzt von spiel.js) läuft zu Lukas, beide springen Brust an Brust */
 brustZu(m,dt){ const h=this.hero; if(this.brust!==m||h.shot||h.y>.02&&!h.air) return this.brust===m&&!m.air&&(this.steer(m,h.x,h.z,4,16,dt,2),true); const d=dist(m,h)||1; if(!m.air&&!h.air&&d<1.25){ for(const p of [m,h]){ p.air=true; p.vy=3.1; p.y=.001; p.vx=p.vz=0; } this.brust=null; this.emit('brust',{x:(m.x+h.x)/2,z:(m.z+h.z)/2}); return true; } this.steer(m,h.x,h.z,6.6,24,dt,2); this.turn(m,Math.atan2(h.x-m.x,h.z-m.z),dt,12); return true; }
 /* Nach dem Siegwurf laufen die Mitspieler zum Schützen (traube, gesetzt von spiel.js) */
 /* Abklatschen nach einem guten Angriff oder Stopp (fuenf, gesetzt von spiel.js, nur nach dem Ende des Angriffs) */
 fuenfZu(m,dt){ const q=this.fuenf; if(!q||!q.includes(m)||m===this.hero) return false; const o=q[0]===m?q[1]:q[0],d=dist(m,o)||1; this.turn(m,Math.atan2(o.x-m.x,o.z-m.z),dt,12); if(o===this.hero&&this.inp.m<.15) this.turn(o,Math.atan2(m.x-o.x,m.z-o.z),dt,9); if(d<1.12){ this.fuenf=null; m.vx=m.vz=0; this.emit('fuenf',{q,x:(m.x+o.x)/2,z:(m.z+o.z)/2}); return true; } this.steer(m,o.x,o.z,5,18,dt,2); return true; }
 traubeZu(m,dt){ const z=this.traube; if(!z||z===m) return false; const w=m.i*2.4+.6; this.steer(m,z.x+Math.cos(w)*1.15,z.z+Math.sin(w)*1.15,5.2,16,dt); return true; }
 hesi(){ const h=this.hero,d=this.onBall; this.hes=0; this.burst=.4; if(dist(d,h)<2.3&&d.stun<=0&&Math.random()<(.45+.45*this.st.drib)*(1.1-.7*this.lvOf(d))*(this.hesN?.5:1)){ d.stun=.32; this.emit('hesi',{ok:1,d}); } else this.emit('hesi',{}); this.hesN=1; }
 /* ---------- Mitspieler ---------- weit (nur Platzhirsch, vorteile.js): Sharpshooter warten immer hinter der Dreierlinie, auch der Große. Sie schneiden nicht und gehen nach dem Block wieder raus */
 /* Freier Platz an der Dreierlinie: weit weg vom Ballführer, nicht dort, wo schon ein anderer steht */
 platz(m){ const h=this.zug||this.H; let bs=m.spot,bv=-99; for(const s of this.C.spots){ const q={x:s[0],z:s[1]}; let v=Math.min(dist(q,h),5)+Math.min(dist(q,this.O[2]),4)*.6-dist(q,m)*.5; for(const p of this.O) if(p!==m&&p!==h&&p.i!==2&&hyp(p.spot[0]-s[0],p.spot[1]-s[1])<2.4) v-=9; if(v>bv){ bv=v; bs=s; } } return bs; }
 /* Abpraller: zu dritt gehen alle hin. Bei mehr Spielern nur die nächsten (Defense 3, Offense 2), sonst gibt es ein Knäuel unter dem Korb. */
 holt(p){ if(this.n<4) return true; if(!this.jagd){ const l=this.land||this.ball; this.jagd=new Set(); for(const [T,k] of [[this.O,2],[this.D,3]]) T.filter(q=>q!==this.hero).sort((a,c)=>dist(a,l)-dist(c,l)).slice(0,k).forEach(q=>this.jagd.add(q)); } return this.jagd.has(p); }
 mates(dt){
  const h=this.zug||this.H,b=this.ball;
  const viele=this.n>3; if(this.zn) this.znPlan(dt); else if(viele) this.zsStep(dt); for(const m of this.O){ if(m===this.H) continue; const big=m.i===2&&!m.weit,max=(m.i===2?4.5:4.9)*(this.def?this.tm.tempo:1)*(m.tr&&m.tr.tempo||1); m.actT+=dt; let tx=m.spot[0],tz=m.spot[1],face=Math.atan2(b.x-m.x,b.z-m.z),fast=1;
   if(m.shot){ this.mateShot(m,dt); continue; }
   if(b.lob&&this.lobLauf(m,dt)) continue;
   if(this.fluss&&this.flussLauf(m,dt)) continue;
   if(b.st==='loose'&&!this.over){ const l=this.holt(m)?this.land||b:{x:m.spot[0],z:m.spot[1]}; this.steer(m,l.x,l.z,max*(b.t<.3?.25:.85),13,dt); this.turn(m,face,dt); continue; }
   if(this.sz&&this.szLauf(m,dt)||this.zs.art&&this.zsLauf(m,dt,max)) continue;
   if(this.ohne&&b.holder===m){ this.obBall(m,dt); continue; }
   if(b.holder===m&&m.dr&&!this.over){ this.mateZug(m,dt); continue; }
   if(b.holder===m){ this.mateBall(m,dt); this.turn(m,Math.atan2(-m.x,-m.z),dt,9); this.steer(m,m.x,m.z,1,20,dt); continue; }
   if(b.st==='pass'&&b.to===m){ this.steer(m,b.p1.x,b.p1.z,max*1.1,24,dt,7); this.turn(m,face,dt,12); continue; }
   if(this.over){ if(this.fuenfZu(m,dt)) continue; this.brustZu(m,dt)||this.traubeZu(m,dt)||this.steer(m,m.x,m.z,1,12,dt); this.turn(m,face,dt); continue; }
   if(this.zn&&(m.act==='spot'||m.act==='cut')){ m.act='spot'; this.znLauf(m,dt,max); continue; }
   if(m.act==='toScreen'){ const d=this.onBall,rd=rimD(h)||1,ux=-h.x/rd,uz=-h.z/rd; const ab=.8+(this.def?0:Math.max(0,-this.wir.block))*BLOCK_GUT[2]; tx=d.x-uz*m.sg*ab-ux*.12; tz=d.z+ux*m.sg*ab-uz*.12; if(hyp(tx-m.x,tz-m.z)<.3){ m.act='screen'; m.actT=0; m.vx=m.vz=0; this.emit('screen',{m}); } else if(m.actT>2.6||!this.led||m.selbst&&rimD(h)<this.C.r3-1.6){ const lauf=m.selbst&&this.led; this.endScr(m); if(lauf){ m.act='cut'; m.actT=0; } } fast=1.4; }
   if(m.act==='screen'){ m.vx=m.vz=0; if(this.ohne){ this.turn(m,Math.atan2(this.onBall.x-m.x,this.onBall.z-m.z),dt,5); continue; } this.turn(m,Math.atan2(this.onBall.x-m.x,this.onBall.z-m.z),dt,12); if(m.actT>1.7||(m.actT>.3&&(rimD(h)<rimD(m)-.1||dist(h,m)>3))){ m.act='roll'; m.actT=0; if(m.weit){ this.endScr(m); m.spot=this.platz(m); } } continue; }
   if(m.act==='roll'){ tx=clamp(m.x*.35,-1.3,1.3); tz=1.15; fast=1.12; if(m.actT>2.4||hyp(tx-m.x,tz-m.z)<.4&&m.actT>.9){ this.endScr(m); m.spot=[Math.sign(m.x||1)*2.5,.9]; } }
   if(m.act==='cut'){ tx=Math.sign(m.x)*.7; tz=1.1; fast=1.15; if(m.actT>1.7||hyp(tx-m.x,tz-m.z)<.35){ m.act='spot'; const s=Math.sign(m.x||1); m.spot=viele||m.weit?this.platz(m):[-s*5.35,3.8]; } }
   if(big&&this.pk&&m.act==='spot'&&this.pk.m!==m) m.spot=[-Math.sign(this.pk.m.x||1)*3.3,.9]; // macht die Seite frei
   else if(m.act==='spot'&&m.actT>.5){ m.actT=0;
     if(!big){ const g=dist(m,h); if(g<2.7||(h.x*m.x>0&&rimD(h)<4&&Math.abs(h.x)>1.5&&m.z>2.5))m.spot=this.platz(m);
       if(!m.weit&&this.t>this.cutAt&&this.led&&rimD(this.O[2])>2.6&&dist(this.D.find(d=>d.man===m)||m,m)>1.9){ m.act='cut'; this.cutAt=viele?this.t+rand(2.5,5):99; } }
     else if(dist(m,h)<2.4||(rimD(h)<3.6&&h.x*m.x>0&&Math.abs(m.x)<3.4)) m.spot=[-Math.sign(h.x||1)*(rimD(h)<4.5?3.0:3.8),rimD(h)<4.5?.9:2.6]; }
   if(viele&&!big&&m.act==='spot'){ const f=this.zsFrei(m,dt); tx+=f[0]; tz+=f[1]; if(f[2]) fast=1.2; }
   this.steer(m,tx,tz,max*fast*(m.act==='spot'?.8:1),15,dt); const sp=hyp(m.vx,m.vz); this.turn(m,sp>1.6?Math.atan2(m.vx,m.vz):face,dt,9);
  }
 }
 endScr(m){ m.act='spot'; m.actT=0; if(this.scr===m){ this.scr=null; this.scrCd=1; } }
 /* tr.stur (0 bis 1): So oft spielt dieser Mitspieler nicht zu Lukas, solange der nicht ruft und Zeit ist */
 nein(m){ return !!(m.tr&&m.tr.stur)&&this.call<=0&&this.clock>4&&m.tr.stur>(m.zr??1); }
 mateBall(m,dt){
  m.hold=(m.hold||0)+dt; if(this.over) return; const c=this.contest(m),d=rimD(m),h=this.H; if(m.hold<.06) return; if(this.def){ this.mateDecide(m,c,d); return; }
  if(this.pk&&this.pk.m===m){ // wartet auf den Screen, sobald er steht, geht es los
   const k=this.pk; if(this.call>0||this.clock<1.8||(d<2.3&&c<.4)) this.pickEnde(); else { if(k.set&&k.st>.1){ m.dr={t:0,denk:0,art:Math.random()<PICK.stoppt+(this.tm.voll-HELP.voll)*.6-this.lvl*.2?'stoppt':'bleibt',drunter:Math.random()<PICK.drunter,sg:k.sg,x:k.x,z:k.z,um:0}; m.side=k.sg; } return; } }
  if(this.zn){ this.znBall(m,c,d); return; } const bl=this.blind,w0=this.wir.spiel; if(this.n>3&&!bl&&this.zsBall(m,c,d)) return; if(!bl&&(this.call>0||m.hold>.55-w0*.2&&!this.nein(m))&&this.lane(m,h)>.5&&(this.call>0||this.contest(h)<.35+w0*.15)&&!(d<2.4&&c<.6)){ this.call=0; this.throwTo(m,h); return; }
  if(this.n>3&&m.hold>.5&&c>.33&&d>2.3&&this.clock>1.6){ // zugestellt: zurück oder weiter zum nächsten freien Mann, kein erzwungener Wurf
   const w=!bl&&!this.nein(m)&&this.lane(m,h)>.6&&this.contest(h)<.7+w0*.2?h:this.freier(.6,m); if(w){ this.throwTo(m,w); return; } if(m.hold<4) return; }
  const Y=this.stl(m); if((d<2.3&&c<.75)||c<.33+(Y.mut>0&&this.isThree(m)?.16:0)||this.clock<.7||m.hold>2.6) this.mateWurf(m,d,c);
 }
 mateWurf(m,d,c,pick){ m.dr=null; m.shot={pick,t:0,T:d<2.3?.34:.4,lay:d<2.3,mate:1,mp:0,pt:.8,sx:m.x,sz:m.z}; if(m.shot.lay){ const s=m.shot,r=c<.45?.55:.7; if(c<.45){ s.dunk=m.i===2?'zwei':'eins'; s.T=.44; } s.tx=m.x/d*r; s.tz=Math.max(.12,m.z/d)*r; } }
 /* Zug am eigenen Screen vorbei. Er liest die Situation: freier Weg = Layup oder Dunk, Hilfe kommt = Pass zu dem, der frei wird (gern zu Lukas beim Abrollen), niemand kommt heraus = Wurf. */
 mateZug(m,dt){
  const g=m.dr,h=this.hero,d=rimD(m),big=m.i===2; g.t+=dt; m.hold+=dt; let max=PICK.tempo[big?1:0]; if(m.touch>0) max*=.84;
  const d0=this.D.find(q=>q.man===m)||this.D[0]; let tx,tz;
  if(!g.um){ const r=hyp(m.x,m.z)||1,px=m.z/r*g.sg,pz=-m.x/r*g.sg; g.px=px; tx=g.x+px*1.02-m.x/r*.35; tz=g.z+pz*1.02-m.z/r*.35; if(hyp(tx-m.x,tz-m.z)<.45||d<hyp(g.x,g.z)-.05||g.t>1.1) g.um=1; }
  if(g.um){ tx=clamp(m.x*.3,-.6,.6)+g.px*1.9*clamp((d-2)/1.6,0,1); tz=.55; } // zieht einen Bogen, damit Lukas Platz zum Abrollen hat
  const l=hyp(tx-m.x,tz-m.z)||1; this.steer(m,m.x+(tx-m.x)/l*2,m.z+(tz-m.z)/l*2,max,22,dt); this.turn(m,Math.atan2(m.vx,m.vz),dt,13);
  const bl=this.blind; if(!bl&&this.call>0&&this.lane(m,h)>.5){ this.call=0; this.throwTo(m,h); return; }
  if(!g.um&&g.t>.4&&m.i!==2&&d<this.C.r3+.6&&this.contest(m)<(this.isThree(m)?.2:.08)){ this.mateWurf(m,d,0,1); return; } // Verteidiger läuft unten durch: sofort werfen
  if((g.denk-=dt)>0||!g.um) return; g.denk=PICK.blick;
  // Erwartete Punkte je Möglichkeit. frei = Platz auf dem Weg zum Korb, offen = wie frei der Empfänger ist
  const c=this.contest(m),frei=this.lane(m,{x:0,z:.4}),r3=this.isThree(m), wo=(q,o)=>o<.35?0:o*(rimD(q)<(q===h?4.6:2.6)?1.75:this.isThree(q)&&rimD(q)<this.C.r3+.9?1.4:.95);
  if(d<2.3&&c<.62||this.clock<.8){ this.mateWurf(m,d,c,1); return; }
  const zieh=1.75-1.35*clamp((1.35-frei)/1,0,1)*(d>3.5?.75:1)-(g.t>2?.6:0), wurf=d>this.C.r3+.6||m.touch>0?0:(r3?1.45:1.15)*(1-c*1.2)-.12, roll=rimD(h)<4.6&&this.helper&&this.helper.man===h&&this.lane(m,h)>.45?.95-this.contest(h)*.7:0, h1=!bl&&g.t>.3?wo(h,Math.max(roll,this.openness(h)))+PICK.ich+this.wir.spiel*.2:0, w=d<3.6||g.t>1.5?this.freier(g.t>1.5?.38:.6,m):null, w1=w?wo(w,this.openness(w)):0;
  const best=Math.max(zieh,wurf,h1,w1); if(best===h1) this.throwTo(m,h); else if(best===w1) this.throwTo(m,w); else if(best===wurf&&c<.28||d<2.1) this.mateWurf(m,d,c,1); else if(best===wurf||g.t>2.6){ m.dr=null; m.hold=.5; } // kommt nicht durch: hält den Ball und spielt zurück
 }
 mateShot(m,dt){ if(this.def){ this.oppShot(m,dt); return; } const s=m.shot; s.t+=dt; this.turn(m,Math.atan2(-m.x,-m.z),dt,14);
  if(!s.done){ s.mp=s.t/s.T*s.pt; const u=clamp(s.t/s.T,0,1); if(s.lay){ m.vx=(lerp(s.sx,s.tx,u)-m.x)*20; m.vz=(lerp(s.sz,s.tz,u)-m.z)*20; } else { m.vx*=.94; m.vz*=.94; } m.y=(s.dunk?1:s.lay?.6:.42)*Math.sin(clamp((u-.3)/.7,0,1)*Math.PI/2); s.y0=m.y;
   if(s.t>=s.T){ const d=hyp(s.sx,s.sz),c=this.contest(m),three=this.isThree(m),p=this.gn?this.kgQuote(m,s,c,three,d):s.dunk&&c<.35?1:(s.lay?.84:three?.38:.47)-c*(s.lay?.45:.36)+this.wir.wurf+(s.lay?this.stl(m).lay||0:three?this.stl(m).drei||0:this.stl(m).zwei||0)+(m.tr&&m.tr[s.lay?'lay':three?'drei':'mid']||0)-(this.nass?NASS.quote:0)+(this.klug?this.knQuote(m):0)+(this.anF?this.anQuote(m):0),made=this.ns&&!this.ns.aus?!!this.ns.rein:Math.random()<p||this.lern; s.done=1; s.rel=this.t; this.last={mate:1,pick:s.pick,c,three,d,made,lay:s.lay,q:p}; this.last.dunk=!!s.dunk&&made; s.hang=s.dunk?(made?HANG[s.dunk]:.04):0; this.emit('mshot',this.last); this.kontakt(m,s.lay,three); this.launch(m,made,three?3:2,made?0:pick([-.1,.1,0]),s.lay,s.dunk); } }
  else { const q=Math.max(0,this.t-s.rel-(s.hang||0)); m.y=Math.max(0,s.y0-q*q*5); m.vx*=.95; m.vz*=.95; if(q>.42&&m.y<=0) m.shot=null; } }
 /* ---------- Verteidigung ---------- */
 defense(dt){
  const Z=this.zug,h=Z||this.H,led=Z?true:this.led,b=this.ball,L=this.def?this.mlvl:this.lvl,S0=this.dtm,viele=this.n>3,max=(4.25+1.5*L)*S0.fuss*(this.wirr>0?this.RB.lahm:1),acc=lerp(12.5,20,L);
  if(b.st==='loose'&&!this.over){ const l=this.land||b; for(const d of this.D){ if(d===this.hero) continue; if(this.holt(d)) this.steer(d,l.x,l.z,max*(b.t<.14?.4:.97),14,dt); else this.steer(d,d.man.x*.75,d.man.z*.75,max*.6,14,dt); this.turn(d,Math.atan2(b.x-d.x,b.z-d.z),dt); d.hands=0; } return; }
  if(b.lob&&b.lob.neu&&b.st==='pass') this.oopStoert();
  if(this.zn){ this.znDef(dt); return; }
  const D0=Z?this.D.find(d=>d.man===Z)||this.D[0]:this.onBall, rd=rimD(h); if(this.vari==='doppel'||this.vari==='finte') this.dpStep(D0,dt);
  // Hilfe, wenn der Mann geschlagen ist
  const toRim=-(h.x*h.vx+h.z*h.vz)/(rd||1), beat=led&&!this.over&&!this.raus&&rd<this.C.r3+.3&&(D0.stun>0||rimD(D0)>rd-.15||dist(D0,h)>1.9)&&(toRim>1||rd<3.2);
  if(beat&&this.warte>0) this.warte-=dt; else this.helpT=beat?this.helpT+dt:Math.max(0,this.helpT-dt*1.6);
  // Nicht jeder Drive wird gleich verteidigt: volle Hilfe, nur antäuschen (kurz) oder beim Mann bleiben
  if(this.helpT>lerp(.34,.08,L)+(this.vari&&this.VAR[this.vari].hilfe||0)&&!this.helpArt){ const r=Math.random(); const v=S0.voll+(viele?MEHR.voll:0)+(this.vari==='sink'?this.VAR.sink.voll:0); this.helpArt=r<v?'voll':r<v+S0.kurz?'kurz':'bleibt'; if(this.helpArt!=='bleibt') this.setHelper(D0,h,rand(0,1.3)); this.kurzT=rand(.3,.5); }
  if(this.helpArt==='kurz'&&this.helper&&(this.kurzT-=dt)<=0){ this.helper=null; this.helpArt='bleibt'; }
  if(this.helpArt==='bleibt'&&beat&&rd<2.5&&!this.spaet){ this.spaet=1; if(Math.random()<lerp(.35,.75,L)+S0.ring) this.setHelper(D0,h,0); }
  const ps=Z&&Z.dr.t<2?this.D.find(d=>d.man===this.hero):null; if(ps&&Z.dr.um&&Z.dr.art==='stoppt'&&dist(ps,this.hero)>lerp(2.3,1.5,L)) Z.dr.art='bleibt'; // Lukas löst sich nach außen: sein Mann muss zurück
  if(ps&&Z.dr.t>.2&&Z.dr.art==='stoppt'&&ps.stun<=0){ this.helper=ps; this.helpArt='voll'; this.helpT=Math.max(this.helpT,.25); }
  if(this.helpT<=0){ this.helper=null; this.helpArt=null; this.rot=null; this.spaet=0; }
  // Hinter dem Block hängen geblieben -> tauschen
  const S=Z?this.hero:this.O[2]; if(led&&(Z?Z.dr.t<1.6:S.act==='screen'||S.act==='roll')&&D0.touch>0&&dist(D0,h)>1.7) this.stuck+=dt; else this.stuck=Math.max(0,this.stuck-dt);
  if(this.stuck>lerp(.5,.16,L)){ const o=this.D.find(d=>d.man===S); if(o&&o!==D0){ o.man=h; D0.man=S; if(Z) Z.dr.art='bleibt'; this.stuck=0; this.helper=null; this.emit('switch'); } }
  for(const d of this.D){ if(d===this.hero) continue; const m=d.man; let tx,tz,mx=max*(d.tr&&d.tr.tempo||1),ac=acc,face=Math.atan2(m.x-d.x,m.z-d.z); d.hands=0; if(this.vari&&!this.ohne) d.hal='';
   if(this.over){ if(this.fuenfZu(d,dt)) continue; this.steer(d,d.x,d.z,1,10,dt); this.turn(d,Math.atan2(b.x-d.x,b.z-d.z),dt,5); continue; }
   if(d.see>0){ d.see-=dt; if(d.see<=0&&dist(d,h)<2.1&&d.stun<=0){ if(Math.random()<.95+S0.biss-.8*L-.2*Math.max(0,this.fakes-1)){ this.jump(d); d.bit=this.t; } } }
   const hs=h.shot; if(hs&&!hs.mate&&!hs.done&&!d.air&&d.stun<=0&&dist(d,h)<(hs.lay?1.75:1.6)){ d.hands=1; if(hs.mp>(hs.lay?.38:.52)&&d.land<=0) this.jump(d,3.1); }
   const ms=this.O.find(p=>p.shot&&p.shot.mate&&!p.shot.done&&!p.shot.fk); if(ms&&!(this.wirr>0)&&dist(d,ms)<1.7&&!d.air&&ms.shot.mp>.3){ d.hands=1; this.jump(d,3); }
   const dz=this.dp&&this.dp.d===d?this.dpVer(d,mx,dt):null;
   if(dz){ tx=dz.tx; tz=dz.tz; mx=dz.mx; face=dz.face; }
   else if(d===this.helper){ const k=d===ps?Math.max(.8,rd-1.05):clamp(rd*.52,1.05,2.6); tx=h.x/rd*k; tz=h.z/rd*k; if(d===ps){ tx+=h.vx*.3; tz+=h.vz*.3; mx*=1.08; } if(d===ps&&rimD(m)>4.6){ tx=lerp(tx,m.x*.86,.3); tz=lerp(tz,m.z*.86,.3); } mx*=1.05; face=Math.atan2(h.x-d.x,h.z-d.z); d.hands=dist(d,h)<1.8?1:0; }
   else if(m===h&&this.ohne){ const z=this.obVer(d,max,dt); tx=z.tx; tz=z.tz; mx=z.mx; face=z.face; if(d.stun<=0) ac*=1.15; }
   else if(m===h&&this.def&&viele&&(this.catchT<.9&&this.catchT<this.t-1||h.shot&&h.shot.kurz)){ const r=rd||1,k=this.catchT<lerp(.26,.08,L)?1.9:h.shot&&!h.shot.lay?1.4:.95; tx=h.x*(1-k/r); tz=h.z*(1-k/r); mx*=h.shot?.6:RAUS; } // Ball kam gerade per Pass: Er muss erst herauslaufen
   else if(m===h){
    const r0=rimD(h); if(d.plus) mx+=1.5*d.plus*S0.fuss; if(d.lahm) mx*=d.lahm; if(Z&&d.touch>0&&dist(d,this.hero)<1.12) mx*=PICK.haengt; else if(!Z) mx*=1+ANP.beine*this.anpHier(r0); const av=Z?0:this.anpHier(r0),dl=lerp(.27,.12,clamp(L+(d.plus||0),0,1))*(1-ANP.liest*av),s=Z?{x:h.x-h.vx*dl,z:h.z-h.vz*dl,vx:h.vx,vz:h.vz}:this.seen(dl); let px=s.x+s.vx*dl*.5,pz=s.z+s.vz*dl*.5; const r=hyp(px,pz)||1;
    if(led){ let gap=r>this.C.r3+1.2?1.75:r>this.C.r3?1.3:r<2.5?.85:1.1; if(!Z&&this.still>.45&&r<7) gap*=.86; if(this.anp&&!Z&&!hs) gap+=r>this.C.r3?this.anp.nah*ANP.weg+this.anp.mid*ANP.weg*.7-this.anp.drei*ANP.dran:r>2.5?this.anp.nah*ANP.weg*.5-this.anp.mid*ANP.eng*.7:0; if(this.vari&&!Z){ if(!hs){ gap=this.variGap(d,gap,r); d.hal=d.stun>0||d.air?'':this.vari==='eng'?'eng':this.vari==='sink'?'sinkt':''; } else if(this.vari==='sink') mx*=this.VAR.sink.raus; } if(this.logo&&!Z&&!hs&&r>this.C.r3) gap=Math.min(gap,MZ.drei.gap[r>this.C.r3+1.2?1:0]); if(hs) gap=.72; tx=px*(1-gap/r); tz=pz*(1-gap/r);
      if(rimD(d)>rd-.1){ tx=h.x*(1-1.5/Math.max(rd,1.6)); tz=h.z*(1-1.5/Math.max(rd,1.6)); mx*=1.04; }
      if(Z&&!Z.dr.drunter&&Z.dr.t<1.3&&d.stun<=0){ tx=h.x-h.vx*.2; tz=h.z-h.vz*.2; }
      if(!Z) this.poke(d,dt); }
    else { const bx=b.x-px,bz=b.z-pz,bl=hyp(bx,bz)||1; const nah=.95-.25*av,ab=.45-.3*av; tx=px*(1-nah/r)+bx/bl*ab; tz=pz*(1-nah/r)+bz/bl*ab; } }
   else if(d===ps){ const r=rimD(m)||1; tx=m.x*(1-.8/r); tz=m.z*(1-.8/r); }
   else { const r=rimD(m)||1, onB=b.holder===m&&m.hold>lerp(.2,0,L)||(b.st==='pass'&&b.to===m&&b.t>lerp(.32,.14,L));
    if(onB){ tx=m.x*(1-.85/r); tz=m.z*(1-.85/r); mx*=viele?RAUS:1.05; }
    else { const bx=b.x-m.x,bz=b.z-m.z,bl=hyp(bx,bz)||1, s=r<3?.34:viele?lerp(...ABST,clamp((bl-3.5)/6,0,1))/r:lerp(.24,.32,L),k=viele?clamp(bl*.14,.3,1):clamp(bl*.2,.3,1.6); tx=m.x*(1-s)+bx/bl*k; tz=m.z*(1-s)+bz/bl*k; mx*=.92; if(this.ohne&&m===this.O[2]){ tx=this.ob.wache[0]; tz=this.ob.wache[1]; } if(this.rot===d&&this.helper){ const q=this.helper.man; tx=lerp(m.x,q.x,.62)*.88; tz=lerp(m.z,q.z,.62)*.88; mx*=1.1; } else if(this.helper&&d!==this.helper&&rd<4){ const q=viele?MEHR.eng:.72; tx*=q; tz*=viele?MEHR.eng:.75; } } }
   if(d.poke) { d.vx*=.97; d.vz*=.97; } else this.steer(d,tx,tz,mx,ac,dt);
   this.turn(d,face,dt,d.stun>0?3:11);
  }
 }
 /* Helfer: wer am nächsten zum Weg steht (mit Streuung). Der dritte Verteidiger übernimmt manchmal dessen Mann. */
 setHelper(D0,h,streu){ const q={x:h.x*.45,z:h.z*.45},w=new Map(this.D.map(d=>[d,dist(d,q)+Math.random()*streu])); this.helper=this.D.filter(d=>d!==D0&&d!==this.hero&&d.stun<=0&&!(this.dp&&this.dp.d===d)).sort((u,v)=>w.get(u)-w.get(v))[0]||null;
  const L=this.def?this.mlvl:this.lvl; this.rot=this.helper&&Math.random()<HELP.rot[0]+L*HELP.rot[1]+this.dtm.rot+(this.n>3?MEHR.rot:0)?this.D.filter(d=>d!==D0&&d!==this.helper&&d!==this.hero).sort((u,v)=>dist(u,this.helper.man)-dist(v,this.helper.man))[0]||null:null; if(this.helper) this.emit('help',{d:this.helper}); }
 poke(d,dt){
  const h=this.H,g=dist(d,h); if(this.lern) return; d.pokeCd-=dt;
  if(d.poke){ d.poke.t+=dt; if(d.poke.t>=.42&&!d.poke.hit){ d.poke.hit=1; if(g<1.38&&this.cutT>.3&&!h.shot&&this.led){ if(Math.random()<(this.def?.55:.8-.35*this.st.drib+.2*this.lvOf(d))){ this.ball.holder=d; this.ball.st='held'; this.emit('steal',{d}); this.verloren('steal'); } else if(Math.random()<FOUL.poke*this.dtm.foul) this.reachFoul(d); else this.emit('pokeMiss',{d}); }
     else { d.stun=.55; const l=g||1; d.vx=(h.x-d.x)/l*3; d.vz=(h.z-d.z)/l*3; this.emit('pokeMiss',{d,out:1}); } }
   if(d.poke.t>.6) d.poke=null; return; }
  if(!h.shot&&g<1.3&&(this.falle?Math.max(this.still,this.fallT-.7)>this.VAR.doppel.still+(this.klug?this.KN.griff:0):this.still>(this.scr?9:(this.zn?this.ZO.griff:.75)/this.dtm.poke))&&d.pokeCd<=0&&d.stun<=0&&!d.air&&this.phase==='live'){ d.poke={t:0}; d.pokeCd=lerp(2.6,1.5,this.lvl)/this.dtm.poke; this.emit('poke',{d}); }
 }
 collide(dt){
  const P=this.all,R=.43,bk=this.def||this.ft||this.zug?0:this.wir.block,ob=bk?this.onBall:null; for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){ const a=P[i],c=P[j]; if(a.fall>0||c.fall>0||(a.air&&a.y>.5)||(c.air&&c.y>.5)||this.vorbei&&(a===this.vorbei||c===this.vorbei)&&(a.mv||c.mv)) continue; let dx=c.x-a.x,dz=c.z-a.z,l=hyp(dx,dz)||.001; const as=a.act==='screen'||a.act==='steht',cs=c.act==='screen'||c.act==='steht',m=as||cs?.96:R*2; if(l>=m) continue; if(bk>0&&m>.9&&(a===ob||c===ob)&&!this.klebt&&!(ob.stun>0)){ this.klebt=1; if(Math.random()<bk*BLOCK_GUT[0]) ob.stun=BLOCK_GUT[1]; }
   dx/=l; dz/=l; const o=m-l; let wa=.5,wc=.5; if(as||(a.shot&&a.shot.lay)){wa=0;wc=1;} else if(cs){wa=1;wc=0;} else if(a===this.H&&c.stun>0){wa=.15;wc=.85;} else if(this.ns&&!this.ns.aus&&(a===this.hero&&c===this.D[this.ns.d])){wa=this.nsWucht();wc=1-wa;} else if(this.def) [wa,wc]=this.koerper(a,c,dx,dz);
   a.x-=dx*o*wa; a.z-=dz*o*wa; c.x+=dx*o*wc; c.z+=dz*o*wc; const rv=(c.vx-a.vx)*dx+(c.vz-a.vz)*dz; if(rv<0){ a.vx+=dx*rv*wa*.8; a.vz+=dz*rv*wa*.8; c.vx-=dx*rv*wc*.8; c.vz-=dz*rv*wc*.8; }
   if(a.team!==c.team){ a.touch=.12; c.touch=.12; } }
 }
 /* ---------- Ball ---------- */
 ballStep(dt){
  const b=this.ball;
  if(b.st==='drib'||b.st==='held'){ const p=b.holder; if(p){ b.x=p.x; b.z=p.z; b.y=1+p.y; } return; }
  b.t+=dt;
  if(b.st==='pass'){ const u=clamp(b.t/b.T,0,1); const m=b.to,hoch=b.lob&&!b.lob.ich; if(!hoch){ b.p1.x=lerp(b.p1.x,m.x,u*u*.5); b.p1.z=lerp(b.p1.z,m.z,u*u*.5); } b.x=lerp(b.p0.x,b.p1.x,u); b.z=lerp(b.p0.z,b.p1.z,u); b.y=lerp(b.p0.y,b.p1.y,u)+Math.sin(u*Math.PI)*b.T*b.bogen;
   if(!this.over&&!b.sicher&&!(b.lob&&u>.15&&u<.8)) for(const d of this.D){ if(d===this.hero&&d.poke&&u<.96&&hyp(d.x-b.x,d.z-b.z)<(b.riskant?this.spRisk().griff:.95)){ b.st='held'; b.holder=d; this.emit('steal',{d,pass:1}); this.verloren('intercept'); return; } if(b.nur&&d!==b.nur||b.tried.has(d)||d.stun>0||d.fall>0) continue; if(!this.lern&&hyp(d.x-b.x,d.z-b.z)<.5&&u<.93){ b.tried.add(d); const near=u*b.T*12.5<1.5,L=this.def?this.mlvl:this.lvl; if(b.riskant?Math.random()<this.spRisk().koerper:Math.random()<((b.lob?lerp(...this.MV.lob.hand,L):near?.1+.2*L:.4+.35*L)+this.dtm.hand+(d.tr&&d.tr.hand||0))*(b.from===this.hero?1.35-.7*this.st.pas:1)*(this.zn?this.ZO.abfang:1)){ b.st='held'; b.holder=d; this.emit('steal',{d,pass:1}); this.verloren('intercept'); return; } } }
   if(u>=1){ const lob=b.lob; if(this.over){ b.st='held'; b.holder=m; b.lob=null; return; } const oben=!!b.lob; if(oben&&this.lobDa()) return; if(this.def&&this.n>3) this.neuerH(m); b.st=m===this.H?'drib':'held'; b.holder=m; m.hold=0; if(m===this.H){ this.catchT=0; this.still=0; if(this.def) this.leadCatch(); } this.emit('catch',{m}); if(m.act!=='spot'&&m!==this.H) this.endScr(m); if(m===this.hero) this.kontaktH=true; if(oben&&m===this.hero&&lob.neu) this.oopDa(lob); else if(oben&&m===this.hero&&this.fang&&m===this.H){ if(this.ob&&!this.ob.aus){ this.ob.aus=1; this.obLos(); } this.fang=0; this.lobIch(); } else if(this.ob) this.obFang(m); }
   return; }
  if(b.st==='shot'){ const u=b.t; if(u<b.T){ const k=u/b.T; b.x=lerp(b.p0.x,b.p1.x,k); b.z=lerp(b.p0.z,b.p1.z,k); b.y=b.p0.y+b.vy0*u-4.9*u*u; return; }
   b.x=b.p1.x; b.y=b.p1.y; b.z=b.p1.z;
   if(b.made){ b.st='net'; b.t=0; b.vy=b.dunk?-5:-2.2; b.vx=0; b.vz=.15; this.emit('score',{pts:b.pts,by:b.by,dunk:b.dunk,clean:this.last.gr==='perfekt'}); if(!this.solo) this.end('score',{pts:b.pts,ast:b.by!==this.H,ft:this.sf?1:0,an:this.sf?this.sf.an:0}); return; }
   const l=hyp(b.x,b.z)||1,o=rand(1.4,3.1); b.st='loose'; b.t=0; this.jagd=null; if(b.air){ b.vx=-b.x*1.5; b.vz=-b.z*1.5; b.vy=-3; this.emit('air'); } else { b.vx=b.x/l*o+rand(-1.1,1.1); b.vz=Math.abs(b.z/l*o)*.7+rand(.2,1.5); b.vy=rand(1.8,3.3); this.emit('rim'); }
   if(this.sf) this.end('foul',{art:'shooting',by:this.sf.by,ft:this.sf.n,an:this.sf.an}); if(this.fluss&&!(this.zeit<=0)) this.clock=Math.max(this.clock,7); else if(this.clock<=0&&!this.solo) this.end('miss'); this.predict(); return; }
  if(b.roll){ const v=hyp(b.vx,b.vz)||1,f=Math.max(0,v-this.RB.brems*dt)/v; b.vx*=f; b.vz*=f; }
  b.vy-=9.8*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.z+=b.vz*dt;
  if(b.brett&&b.z<=-.22){ b.brett=0; b.z=-.22; b.vz=rand(2.6,3.8); b.vx=b.vx*.4+rand(-.8,.8); b.vy=rand(.4,1.4); this.emit('brett',{x:b.x,y:b.y}); this.jagd=null; this.predict(); }
  if(b.st==='net'){ if(b.y<2.55) b.st='dead'; }
  if(b.y<.13){ b.y=.13; if(b.st==='loose') this.land=null; // aufgekommen: ab jetzt laufen alle dem Ball selbst nach
   if(b.vy<-.8){ this.emit('bounce',{v:-b.vy}); b.vy*=-.62; b.vx*=.8; b.vz*=.8; } else b.vy=0; }
  if(b.z<-1.15&&b.y>2.6&&Math.abs(b.x)<1){ b.z=-1.15; b.vz=Math.abs(b.vz)*.6; }
  b.x=clamp(b.x,-this.C.hw-.8,this.C.hw+.8); b.z=clamp(b.z,-3,this.C.z1+1.6);
  if(b.st==='loose'&&!this.over&&!this.solo&&b.t>.22){ let w=null,bd=9; for(const p of this.all){ const q=hyp(p.x-b.x,p.z-b.z); if(p.reb) p.reb.near=Math.min(p.reb.near,q); if(p.fall>0||p.stun>0||(p===this.hero&&(p.hecht||p.shot||p.land>0||this.zn&&this.t<this.zn.prall))||(p.reb&&p.vy<-1.7)) continue; const top=2.45+p.y*(p.reb?1:p.team==='b'?lerp(...REB.gh,this.rebL):REB.mh+(p.tr&&p.tr.reb||0)), re=b.y<top?(p.reb?REB.r*(p===this.hero?.7+.6*this.st.reb:1):.62):0; if(q<re&&q<bd){ bd=q; w=p; } if(q<1&&b.y>2.3&&b.vy<0&&b.y+b.vy*.25<2.95&&!p.air&&p!==this.hero) this.jump(p,p.team==='b'?lerp(...REB.gv,this.rebL):REB.mv+(p.tr&&p.tr.reb||0)); }
   if(w){ this.land=null; const rollt=b.roll; b.roll=0; if(rollt&&this.def&&w===this.hero){ this.steal(w); } else if(this.D.includes(w)){ b.st='held'; b.holder=w; this.emit('catch',{m:w}); this.verloren('rebound',{by:w,jump:!!w.reb}); } else { if(this.def&&this.n>3) this.neuerH(w); b.st=w===this.H?'drib':'held'; b.holder=w; w.hold=0; if(w===this.H){ this.catchT=0; if(this.def) this.leadCatch(); } this.clock=Math.max(this.clock,7); this.fakes=0; this.geblockt=0; if(w===this.hero) this.kontaktH=true; for(const p of this.O) if(p.act!=='spot') this.endScr(p); if(this.fluss) this.stell(); if(rollt) this.rbHat(w); else { this.emit('oreb',{m:w,jump:!!w.reb}); if(w===this.hero) this.tipWahl(); } } }
   else { const [ax,a0,a1]=this.C.aus,r=b.y<.3?.1:.7; if(Math.abs(b.x)>ax+r||b.z<a0-r||b.z>a1+r) this.end('rebound',{aus:1}); else if(b.t>3) this.end('rebound'); } }
 }
 predict(){ const b=this.ball; let x=b.x,y=b.y,z=b.z,vx=b.vx,vy=b.vy,vz=b.vz; for(let i=0;i<200;i++){ vy-=9.8*.01; x+=vx*.01; y+=vy*.01; z+=vz*.01; if(vy<0&&y<2.2) break; } this.land={x,z}; }
}
if(typeof module!=='undefined') module.exports={MZ,Sim,FELD,VORTEIL,BLOCK,ANKLE,TM0,HELP,FOUL,REB,DT,rimD,dist,hyp,clamp,rand,lerp,pick,HANG,ORTE,PICK,STURZ};
