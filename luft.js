'use strict';
/* Dunks, Korbleger, Kontakt in der Luft, Fehlwürfe und Gesichter. Nur Bild: Zeiten, Höhen, Wege und Treffer bestimmt allein die Simulation, hier entsteht nur die Haltung dazu.
   Aus den vier Dunks der Simulation (DUNKS in sim.js) werden acht, aus dem einen Korbleger vier. Was gezeigt wird, hängt vom Anlauf und vom Gegner ab. */
const LU={
 seite:.72,                 // ab diesem Anteil kommt er von der Seite (1 = genau an der Grundlinie): dann geht es rückwärts
 eng:.45,                   // ab so viel Bedrängung kein Schnörkel mehr
 kurz:.5,                   // Mitspieler und Gegner springen kürzer ab (Sekunden): keine ganze Drehung
 kontakt:[1.12,.6],         // Abstand, ab dem sich zwei in der Luft berühren, und Abstand für volle Stärke
 kreisel:[.16,.36], tanzt:.18, // Fehlwurf: so lange rollt der Ball über den Ring, dann holt er seinen echten Weg ein; so oft
 taumel:.75 };              // nach einem Foul in der Luft so lange unsicher auf den Beinen
/* br: Augenbrauen [höher, innen tiefer (+) oder höher (-)], au: Augen [breit, hoch], m: Mund, kopf: Nicken (- = nach oben) */
const MIENE={ froh:{m:'lach',br:[.022,-.2],au:[1.15,.6],kopf:-.22}, schrei:{m:'schrei',br:[-.004,.3],au:[1.2,.55],kopf:-.4}, stolz:{m:'grins',br:[.012,.12],au:[1.12,.62],kopf:-.18}, biss:{m:'zaehne',br:[-.016,.42],au:[1.15,.6],kopf:0},
 trau:{m:'trau',br:[.012,-.5],au:[1,.8],kopf:.2}, wut:{m:'trau',br:[-.02,.55],au:[1.1,.72],kopf:.05}, oh:{m:'oh',br:[.04,-.15],au:[1.2,1.3],kopf:-.12}, schmerz:{m:'zaehne',br:[-.018,-.35],au:[1.25,.22],kopf:.08} };
const NEUTRAL={br:[0,0],au:[1,1],kopf:0};

const LUFT=(()=>{
 const S=(x,a,b)=>{ const u=clamp((x-a)/(b-a),0,1); return u*u*(3-2*u); }, PI=Math.PI;
 const wuerfel=(x,z,n=0)=>{ const v=Math.sin(x*127.1+z*311.7+n*74.7)*43758.5453; return v-Math.floor(v); }; // gleicher Wurf, gleiche Zahl: So ändert sich nichts, wenn eine Szene fortgesetzt wird
 const wahl=(L,r)=>{ let s=0; for(const q of L) s+=q[1]; r*=s; for(const q of L) if((r-=q[1])<0) return q[0]; return L[0][0]; };
 /* s Wurf, p Spieler, eng Bedrängung beim Absprung */
 function waehle(s,p,eng=0){ const x=s.sx??p.x,z=s.sz??p.z,d=hyp(x,z)||1,seit=Math.abs(x)/d>LU.seite,kurz=!!s.T&&s.T<LU.kurz,frei=eng<LU.eng,r=wuerfel(x,z,p.seed||0),lu={d:s.dunk||null,e:0,sg:x>0?1:-1,zwei:s.dunk==='zwei'}; let L;
  if(s.dunk){ const D=s.dunk; L=s.lob||s.poster?[[D,1]]:D==='eins'?[['eins',frei?1:3],['wiege',frei?1.5:0],['ruecken',seit?3:0]]:D==='zwei'?[['zwei',frei?1:3],['pumpe',frei?1.5:.4],['ruecken',seit?3:0]]:D==='windmuehle'?[['windmuehle',1],['dreh',frei&&!kurz&&!seit?1:0]]:[[D,1]]; }
  else if(s.euro) L=[['heber',1]]; else { const lauf=(s.mv??.7)>.3; L=[['heber',1],['roller',lauf?frei?1.6:.3:0],['ruecken',lauf&&seit?3:0],['schutz',frei?0:3]]; }
  lu.k=wahl(L,r); return lu; }
 const NAME={tomahawk:'Tomahawk!',windmuehle:'Windmill!',dreh:'360!',ruecken:'Reverse!'};
 /* Drehung des Körpers beim Sprung */
 const dreh=lu=>lu.k==='ruecken'?lu.sg*(lu.d?.88:.62)*PI*S(lu.e,.28,.85):lu.k==='dreh'?lu.sg*TAU*S(lu.e,.12,.94):lu.k==='schutz'?-lu.sg*.3*Math.sin(PI*S(lu.e,.1,1)):0;
 /* Weg des Balls beim Dunk (rechts, hoch, vor), e läuft von Absprung 0 bis Ring 1. rx, rz: Wo der Ring aus Sicht der Figur ist */
 function ball(o,k,e,sd,rx,rz){
  if(k==='windmuehle'){ const f=lerp(-.35,-5.1,S(e,.02,.97)),r=lerp(.36,.64,S(e,0,.3)); return o.set(sd*lerp(.1,.24,S(e,0,.3)),1.3+r*Math.sin(f),r*Math.cos(f)); }
  const u=S(e,.12,.68),v=S(e,.76,1); switch(k){
   case 'tomahawk': return o.set(sd*lerp(.05,.17,u),lerp(lerp(1,1.74,u),1.92,v),lerp(lerp(.34,-.4,u),.3,v));
   case 'zwei': return o.set(0,lerp(1,1.88,u),lerp(lerp(.34,-.12,u),.3,v));
   case 'pumpe': { const a=S(e,.08,.36),b=S(e,.38,.6),c=S(e,.64,.92); return o.set(0,lerp(lerp(lerp(1,1.8,a),1.02,b),1.93,c),lerp(lerp(lerp(.34,.16,a),.44,b),.3,c)); }
   case 'wiege': { const a=S(e,.05,.46),b=S(e,.42,.8); return o.set(sd*lerp(lerp(.08,.56,a),.17,b),lerp(lerp(1,1.12,a),1.93,b),lerp(lerp(.36,-.34,a),.3,S(e,.55,1))); }
   case 'dreh': { const a=S(e,.5,.9); return o.set(sd*lerp(.2,.16,a),lerp(lerp(1,1.22,u),1.93,a),lerp(.4,.3,a)); }
   case 'ruecken': return o.set(lerp(lerp(sd*.1,0,u),rx*.66,v),lerp(1,1.95,u),lerp(lerp(.34,.12,u),rz*.66,v));
   default: return o.set(sd*lerp(.08,.2,u),lerp(1,1.92,u),lerp(lerp(.34,.02,u),.3,v)); } }
 /* Korbleger: Ball und Hände. D Wurfhand, O die andere */
 function lege(bp,g,k,e,sd,by,rx,rz){ const D=sd>0?1:0,O=1-D,r=S(e,.375,.94),h=lerp(1,1.98,r)+by;
  if(k==='roller'){ const q=Math.sin(PI*clamp(e/.5,0,1)); bp.set(sd*lerp(.2+.14*q,.16,r),h-.24*q,lerp(.34,.42,r)+.12*Math.sin(PI*r)-.3*q); g[D].set(bp.x,bp.y-.1,bp.z-.03); g[O].set(-sd*.46,1.12+.1*r+by,-.06); }
  else if(k==='ruecken'){ bp.set(lerp(sd*.15,rx*.6,r)+sd*.3*Math.sin(PI*r),h,lerp(.34,rz*.6,r)); g[D].set(bp.x*1.04,bp.y-.07,bp.z); g[O].set(-sd*.4,1.3+by,.24); }
  else if(k==='schutz'){ const u=S(e,.06,.62); bp.set(sd*lerp(-.36,.2,u),lerp(.92,1.98,S(e,.25,.94))+by,.2+.24*Math.sin(PI*u)+.1*u); if(e<.7){ g[1].set(bp.x+.1,bp.y-.03,bp.z-.04); g[0].set(bp.x-.1,bp.y-.03,bp.z-.04); } else { g[D].set(bp.x,bp.y-.06,bp.z-.05); g[O].set(-sd*.36,1.5+by,.4); } }
  else { bp.set(lerp(.1,.2,r)*sd,h,lerp(.34,.32,e)); g[D].set(bp.x,bp.y-.06,bp.z-.05); g[O].set(-sd*lerp(.12,.34,r),lerp(1,1.35,r)+by,.3); } }
 /* Beine in der Luft [weiter außen, vor, unter der Hüfte]. vorn: das Schwungbein */
 const hocke=i=>[.05,i?-.3:-.24,.5], schere=v=>v?[0,.3,.4]:[0,-.28,.7];
 function bein(k,dunk,i,v,q,zwei){ if(q!=null) return dunk?[0,(i?.2:.1)+(zwei?.3*Math.sin(Math.min(q,.42)*11):0),.64]:null;
  if(dunk) switch(k){ case 'zwei': case 'tomahawk': return hocke(i); case 'pumpe': return [.03,-.3,.42]; case 'wiege': return v?[.04,.36,.44]:[.02,-.2,.52]; case 'ruecken': return v?[.05,.16,.46]:[.03,-.14,.64]; case 'dreh': return [-.03,i?-.24:-.18,.54]; default: return schere(v); }
  switch(k){ case 'roller': return v?[0,.36,.36]:[0,-.3,.72]; case 'ruecken': return v?[.03,.2,.42]:[0,-.12,.66]; case 'schutz': return v?[.12,.36,.36]:[.06,-.1,.7]; default: return v?[0,.3,.42]:[0,-.22,.74]; } }
 const BEUG={eins:-.05,zwei:-.12,tomahawk:-.2,windmuehle:-.05,pumpe:-.16,wiege:.06,ruecken:-.16,dreh:-.04};

 /* Wer sich in der Luft berührt: {k Stärke 0..1, x, z Richtung zum anderen}. Der Werfer und wer gegen ihn hochsteigt */
 const KON={k:0,x:0,z:0,foul:0};
 function kontakt(p,gegen,foul){ if(!(p.y>.06)) return null; let w=null,bd=LU.kontakt[0]; for(const q of gegen){ if(q===p||q.fall>0||!(q.y>.06||q.hands)) continue; const d=dist(p,q); if(d<bd){ bd=d; w=q; } } if(!w) return null; KON.k=clamp((LU.kontakt[0]-bd)/(LU.kontakt[0]-LU.kontakt[1]),0,1)*(foul?1:.75); KON.x=(w.x-p.x)/(bd||1); KON.z=(w.z-p.z)/(bd||1); KON.foul=foul?1:0; return KON; }
 function lage(sim,p){ const an=sim.O.includes(p); if(an){ return p.shot&&!sim.ft?kontakt(p,sim.D,sim.sf&&sim.H===p||sim.sf&&sim.ball.by===p):null; } if(!p.air||sim.ft) return null; for(const o of sim.O) if(o.shot) return kontakt(p,[o],sim.sf&&sim.sf.by===p); return null; }

 /* Fehlwurf: Der Ball tanzt auf dem Ring oder geht erst ans Brett. Anfang, Ende und Dauer des Flugs bleiben, wie die Simulation sie rechnet */
 let kr=null; const kv=V(); function flug(sim,b,cur){
  if(b.st==='shot'&&!b.made){ if(!kr||kr.p!==b.p0){ const r=wuerfel(b.p0.x,b.p0.z,3),hinten=b.p1.z<-.08&&Math.abs(b.p1.x)<.19; kr={p:b.p0,f:Math.atan2(b.p1.z,b.p1.x),s:r<.5?1:-1,rund:!b.air&&b.p0.y<3.29+.4&&wuerfel(b.p0.x,b.p0.z,5)<LU.tanzt&&b.T>.1,brett:hinten&&b.T>.3}; }
   if(kr.brett){ const k=b.t/b.T; if(k>.8&&k<1) cur.z-=.1*Math.sin((k-.8)/.2*PI); } return; }
  if(b.st==='loose'&&kr&&kr.rund&&b.t<LU.kreisel[1]&&!b.holder){ const w=1-S(b.t,...LU.kreisel),f=kr.f+kr.s*b.t*17; kv.set(Math.cos(f)*.2,RIMY+.13+.03*Math.sin(b.t*40),Math.sin(f)*.2); cur.lerp(kv,w); } else if(b.st!=='loose') kr=null; }

 /* ---------- Gesichter ---------- Der Mund ist nur da, wenn er etwas ausdrückt: Ohne Gefühl sieht jeder aus wie immer */
 const MG={}; let MM=null; const DK=0x1a1530,WS=0xffffff,RT=0x7a1f33;
 const oval=(w,h,y)=>{ const s=new THREE.Shape(); s.absellipse(0,y,w,h,0,TAU); return s; }, kasten=(w,h,y)=>{ const s=new THREE.Shape(); s.moveTo(-w,y-h); s.lineTo(w,y-h); s.lineTo(w,y+h); s.lineTo(-w,y+h); return s; }, schale=(w,o,u)=>{ const s=new THREE.Shape(); s.moveTo(-w,o); s.quadraticCurveTo(0,o-.012,w,o); s.quadraticCurveTo(w*.75,u,0,u); s.quadraticCurveTo(-w*.75,u,-w,o); return s; };
 const strich=(P,d)=>{ const o=[],u=[]; for(let i=0;i<P.length;i++){ const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*d,ny=(b[0]-a[0])/l*d; o.push([P[i][0]+nx,P[i][1]+ny]); u.unshift([P[i][0]-nx,P[i][1]-ny]); } const s=new THREE.Shape(); [...o,...u].forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q)); return s; }, bogen=(w,h,y)=>Array.from({length:9},(_,i)=>{ const t=i/4-1; return [t*w,y+h*(1-t*t)]; });
 const MUND={ lach:()=>[[schale(.108,-.04,-.165),DK],[schale(.09,-.052,-.15),RT],[kasten(.07,.011,-.066),WS]], schrei:()=>[[oval(.084,.076,-.104),DK],[oval(.066,.058,-.106),RT],[kasten(.05,.011,-.062),WS]], oh:()=>[[oval(.042,.052,-.108),DK]], grins:()=>[[strich([[-.06,-.108],[-.02,-.12],[.03,-.112],[.075,-.078]],.013),DK]],
  trau:()=>[[strich(bogen(.07,.042,-.118),.014),DK]], zaehne:()=>[[kasten(.088,.036,-.092),DK],[kasten(.072,.021,-.092),WS],[kasten(.072,.004,-.092),DK],...[-.036,0,.036].map(x=>[strich([[x,-.115],[x,-.07]],.004),DK])] };
 function mund(k){ if(MG[k]) return MG[k]; const P=[],C=[],c=new THREE.Color(); MUND[k]().forEach(([s,f],n)=>{ const g=new THREE.ShapeGeometry(s,8).toNonIndexed(),a=g.attributes.position; c.setHex(f); for(let i=0;i<a.count;i++){ const x=a.getX(i),y=a.getY(i); P.push(x,y,Math.sqrt(Math.max(.01,.058-x*x-y*y))+.004+n*.004); C.push(c.r,c.g,c.b); } g.dispose(); }); const g=MG[k]=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); return g; }
 /* Gesicht der Figur f nachführen. k: Name aus MIENE oder '' */
 function gesicht(f,k,dt){ const q=f.ge; if(!k&&q.ruhe) return; const M=MIENE[k]||NEUTRAL,z=1-Math.exp(-dt*16); q.ruhe=!k; let rest=0; const n=(i,v)=>{ q.w[i]+=(v-q.w[i])*z; rest+=Math.abs(v-q.w[i]); return q.w[i]; }; const h=n(0,M.br[0]),t=n(1,k?1:0),r=n(2,M.br[1]),b=n(3,M.au[0]),o=n(4,M.au[1]); if(rest>.004) q.ruhe=false;
  for(let i=0;i<2;i++){ const s=i?1:-1; q.br[i].position.y=.092+h; q.br[i].rotation.z=s*lerp(q.r0,r,t); q.au[i].scale.set(b,1.35*o,.5); q.gl[i].visible=o>.5; }
  if(M.m){ if(!q.m){ q.m=new THREE.Mesh(mund(M.m),MM??=new THREE.MeshBasicMaterial({vertexColors:true})); f.head.add(q.m); } q.m.geometry=mund(M.m); q.m.visible=true; q.m.scale.setScalar(1); } else if(q.m) q.m.visible=false; }
 return { waehle,dreh,ball,lege,bein,BEUG,lage,kontakt,flug,gesicht,mund,name:f=>f&&f.lu&&NAME[f.lu.k]||'Dunk!',S }; })();

/* Wie die Spieler auf ein Ereignis reagieren: Gesicht sofort, eine Geste nur, wenn der Angriff vorbei ist (sonst stünde einer herum, während das Spiel läuft).
   o: {jubel(f,art,dauer), bank(wir,art,dauer)}. Den Jubel nach einem Korb macht feier in spiel.js */
const GEFUEHL=(()=>{
 const TRAU=['kopfH','huefte','aerger','knie'], z=(sim,figs,p)=>p?figs[sim.all.indexOf(p)]:null, zeig=(f,m,d)=>{ if(f) f.miene(m,d); };
 let foul=null, wand=null; // letztes Foul, letzter Block
 function nach(e,sim,figs,o){ if(sim.lehre||sim.solo) return; const F=p=>z(sim,figs,p),h=sim.hero,wir=!sim.def,geste=(p,a,d)=>{ const f=F(p); if(f&&!(f.cheer>0)&&!(p.fall>0)&&!p.sturz) o.jubel(f,a,d); };
  switch(e.type){
   case 'rim': case 'air': zeig(F(sim.ball.by),e.type==='air'?'oh':'trau',1.1); break;
   case 'block': zeig(F(e.by),'schrei',1.6); zeig(F(e.p),'oh',1); wand={p:e.by,sim,t:sim.t}; o.bank(e.by.team==='a','jubel',1.4); break;
   case 'steal': zeig(F(e.d),'stolz',1.4); zeig(F(sim.H),'oh',1); break;
   case 'poster': zeig(F(e.d),'schmerz',2); o.bank(wir,'jubel',2.6); break;
   case 'cross': if(e.res==='ankle'){ zeig(F(e.d),'schmerz',1.6); zeig(F(h),'stolz',1.4); o.bank(true,'jubel',1.5); } else if(e.res==='beat') zeig(F(e.d),'oh',.7); break;
   case 'oppCross': if(e.res==='ankle') zeig(F(sim.H),'stolz',1.4); break;
   case 'foul': { const w=sim.H.shot||e.art==='reach'?sim.H:sim.O.find(p=>p.shot)||sim.H,f=F(w); foul={by:e.by,w,t:0}; zeig(F(e.by),'oh',.6); if(e.art==='shooting'&&f&&!sim.ft){ f.tau=LU.taumel; zeig(f,'schmerz',.8); } else zeig(f,'wut',1); o.bank(w.team==='a','protest',1.5); break; }
   case 'score': { const ich=e.by,gr=e.dunk||e.pts>2||sim.sf; if(sim.ft){ zeig(F(ich),'froh',.8); break; } for(const p of sim.O) zeig(F(p),p===ich?(gr?'schrei':'stolz'):'froh',p===ich?2.4:1.6);
     const m=sim.D.find(d=>d.man===ich)||sim.D[0]; if(sim.sf&&sim.sf.by!==m){ zeig(F(sim.sf.by),'trau',1.8); geste(sim.sf.by,pick(['kopfH','unschuld']),1.6); } zeig(F(m),gr?'trau':'wut',1.8); geste(m,pick(gr?TRAU:['huefte','aerger']),1.5); for(const d of sim.D) if(d!==m) zeig(F(d),'trau',1.2);
     o.bank(ich.team==='a',gr?'jubel':'klatsch',gr?2.2:1.3); if(gr) o.bank(ich.team!=='a','kopf',1.6); break; }
   case 'end': { const w=e.why; if(sim.ft||w==='score'||w==='wett') break;
     if(w==='foul'){ if(foul){ geste(foul.by,pick(e.art==='reach'?['unschuld','meld','kopfH']:['unschuld','unschuld','kopfH','meld']),1.6); zeig(F(foul.by),pick(['oh','trau']),1.6); if(e.art==='shooting'&&foul.w.team!==foul.by.team){ const f=F(foul.w); if(f) f.nachher=[LU.taumel,pick(['klatsch','brust'])]; } } break; }
     const by=e.by||null, v=sim.last&&!sim.def&&!sim.last.mate?h:sim.ball.by&&sim.O.includes(sim.ball.by)?sim.ball.by:sim.H; if(wand&&wand.sim===sim&&sim.t-wand.t<4&&by!==h){ geste(wand.p,'finger',1.4); zeig(F(wand.p),'stolz',1.4); } else if(by&&(w==='steal'||w==='intercept')){ zeig(F(by),'schrei',1.3); if(by!==h) geste(by,'faust',1.1); }
     if(!(e.aus&&!sim.last)){ zeig(F(v),w==='clock'?'wut':'trau',1.4); if(!v.reb&&Math.random()<.75) geste(v,pick(w==='clock'?['kopfH','unschuld']:TRAU),1.3); } o.bank(v.team!=='a','klatsch',1.3); break; }
   case 'wechsel': if(e.by) zeig(F(e.by),'stolz',1.2); break;
  } }
 /* Spiel aus: Sieger feiern verschieden, Verlierer lassen den Kopf hängen */
 function schluss(sim,figs,sieg,o){ const A=['arme','himmel','faust','fluegel','brust'],T=['kopfH','huefte','knie','huefte','kopfH']; sim.all.forEach((p,i)=>{ const f=figs[i],w=(p.team==='a')===sieg; f.miene(w?i%3?'froh':'schrei':'trau',9); if(!(f.cheer>0)||!w) o.jubel(f,w?A[p.i%A.length]:T[p.i%T.length],w?2.4:3); }); o.bank(sieg,'jubel',4); o.bank(!sieg,'kopf',4); }
 return { nach,schluss }; })();
