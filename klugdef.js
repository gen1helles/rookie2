'use strict';
/* Verteidigung der klugen Mannschaften (klug.js). Jeder hat eine Rolle: am Ball, einen Pass entfernt oder Hilfe. Die Rollen wechseln mit dem Ball, gesehen wird mit Reaktionszeit.
   Ist der Mann am Ball geschlagen, kommt die Hilfe (this.kh), der Dritte nimmt den gefährlicheren freien Mann, der Geschlagene läuft zum übrigen. Lukas wird nie bewegt, nur sein Ring wandert mit.
   Spielweisen: mann, zone (einer bleibt am Korb), falle (zwei am Ball), tausch (Block = übernehmen), finte (tut so, als würde er doppeln) */
(S=>{
const {Sim,rimD,dist,hyp,clamp,rand,lerp,KG,STILE,quote}=S;
/* nah: so weit wird die Lieblingsseite zugestellt (m). hilfe: ab so viel Vorsprung (m) gilt der Mann als geschlagen. zurueck: so schnell muss er wieder davor sein, sonst wird getauscht. ecke: Platz des Mannes am Korb in der Zone. falle: Abstand beim Doppeln, seit: seitlich. finte: Sekunden hin, Pause */
const DW={antwort:[.8,1],seite:.95,wippt:.3,raus:.8,sieht:.17,hand:.6,warte:.9,geschlagen:.25,zurueck:.42,zone:{mann:.5,tief:1.15,seit:.34},falle:{ab:.88,seit:.72,warte:.4},finte:{hin:[.35,.6],pause:[1.1,2.4]},tausch:.12,trance:[2.5,6]};

Object.assign(Sim.prototype,{
 kgDArt(){ const T=this.D[0].team,G=this.gn; return G.mem&&G.mem[T].plan||STILE[G.stil[T]].d.art||'mann'; },
 /* Antwort auf eine Gewohnheit, einmal je Angriff entschieden: Wer immer aus der Distanz wirft, wird gedoppelt, wer immer zieht, trifft auf einen Mann am Korb. Dafür ist jedes Mal jemand anderes frei */
 kgAntwort(H){ const art=this.kgDArt(),B=this.gb; if(!B||!this.kgGew||art==='zone'||art==='falle'||B.X!==H||this.raus) return B&&B.art||art; if(B.art==null){ const T=this.D[0].team,x=k=>this.kgGew(T,k),w=Math.max(x('step'),x('drei'),x('mid')*.8),z=Math.max(x('nah'),x('zug')); B.art=''; if(w>=z?Math.random()<w*DW.antwort[0]:false) B.art='falle'; else if(Math.random()<z*DW.antwort[1]) B.art='zone'; } return B.art||art; },
 /* Wer hat den Ball (oder hatte ihn zuletzt)? Bei Lukas' Angriff kann das auch ein Mitspieler sein */
 kgMann(){ const p=this.ball.holder; return p&&this.O.includes(p)?this.kgM=p:this.kgM&&this.O.includes(this.kgM)?this.kgM:this.H; },
 kgDef(dt){
  const D=this.D,b=this.ball,H=this.kgMann(),T=D[0].team,L=this.kgL(T),S0=this.kgS(T).d,art=this.kgAntwort(H); const passt=b.st==='pass';
  if(this.over||b.st==='loose'||b.st==='shot'||b.st==='net'||b.st==='dead'){ for(const d of D){ if(this.kgIch(d)) continue; d.hands=0; if(this.over){ if(this.fuenfZu(d,dt)) continue; this.steer(d,d.x,d.z,1,10,dt); } else if(b.st==='shot'&&d.air) continue; else { this.kgBrett(d,dt,this.kgTempo(d)); continue; } this.turn(d,Math.atan2(b.x-d.x,b.z-d.z),dt,5); } return; }
  const ball=passt?b.to:H, d0=D.find(d=>d.man===ball)||D[0]; this.kgHilfe(dt,d0,ball,L,S0,art); if(art==='falle') this.kgFalle(dt,d0,ball,L); if(art==='finte') this.kgFinte(dt,d0,ball,L); this.helper=this.kh.art==='da'?this.kh.d:null; const seit=ball===this.H?this.catchT:ball.hold||0; // helper: daran erkennen auch Lukas' Mitspieler, wer frei wird
  { const m=D[0]&&this.O.find(p=>p.act==='screen'); if(m&&m!==ball&&!passt){ if(!this.bs||this.bs.m!==m) this.bs={m,st:0,ent:0}; this.bs.st+=dt; this.kgBlockDef(this.bs,d0,ball,m); } else this.bs=null; }
  for(const d of D){ if(this.kgIch(d)) continue; const k=d.k,m=d.man,acc=lerp(12.5,20,d.w.ath); let mx=this.kgTempo(d); d.hands=0; d.hal=''; k.ausT-=dt; if(k.ausT<0){ k.ausT=rand(...DW.trance); k.aus=Math.random()<L.abst*1.6?rand(.25,.5):0; } if(k.aus>0) k.aus-=dt; // einen Moment unaufmerksam
   if(d.fall>0){ continue; } let z=null; const rea=L.rea+(k.aus>0&&d!==d0?.35:0);
   this.kgSpring(d,dt);
   if(this.kh.d===d&&this.kh.art==='da') z=this.kgHelfer(d,ball,rea);
   else if(this.kf&&this.kf.d===d&&this.kf.an) z=this.kgDoppler(d,ball,rea,art);
   else if(m===ball) z=passt||seit<.8&&seit<this.t-1&&dist(d,ball)>1.7?this.kgRaus(d,ball,rea):this.kgAmBall(d,ball,rea,L,S0,art,dt);
   else if(art==='zone'&&d===this.kgAnker(d0)) z=this.kgAnkerOrt(d,ball,rea);
   else z=this.kgDaneben(d,m,ball,rea,L,S0,art);
   if((k.ft-=dt)<0){ k.ft=rand(.7,1.6); const w=rand(0,6.28),q=L.schl*Math.sqrt(Math.random()); k.fx=Math.cos(w)*q; k.fz=Math.sin(w)*q; } if(!passt&&rimD(d)>1.6){ z.x+=k.fx; z.z+=k.fz; } if(m!==ball&&(this.kh.d!==d||dist(d,ball)>1.6)){ const r=hyp(z.x,z.z)||1,w=Math.sin(this.t*2+d.nr*1.7)*DW.wippt*(this.kgStarr(d,dt)>.35?3:1); z.x+=z.z/r*w; z.z-=z.x/r*w; }
   /* wer nicht am Ball ist, bleibt auf den Füßen */ if(z.mx) mx*=z.mx; if(z.tr&&art!=='falle'&&!(k.starr>.35)){ const [a,b,c]=KG.dtrab; mx*=lerp(a,1,clamp((hyp(z.x-d.x,z.z-d.z)-b)/(c-b),0,1)); } if(d.poke){ d.vx*=.97; d.vz*=.97; } else this.steer(d,z.x,z.z,mx,acc,dt); this.turn(d,z.a??Math.atan2(ball.x-d.x,ball.z-d.z),dt,d.stun>0?3:11);
   this.kgGriff(d,ball,dt,passt); } },
 /* Am Ball: zwischen Mann und Korb. Gegen Lukas wirkt hier das Gedächtnis: Lieblingsseite zu, enger beim Stepback, tiefer gegen den Zug */
 kgAmBall(d,h,rea,L,S0,art){
  const s=this.sicht(h,rea),r=hyp(s.x,s.z)||1,ux=-s.x/r,uz=-s.z/r,rd=rimD(h)||1,G=KG.gap,C=this.C; const x=k=>this.kgGew?this.kgGew(d.team,k):0, wurf=h.w.drei; let gap=r>C.r3+1.3?G.weit:r>C.r3-.3?lerp(G.linie+.35,G.linie-.2,clamp((wurf-.4)*2.5,0,1)):r>2.5?G.mitte:G.korb;
  if(!this.raus){ const eng=x('drei')*.4+x('step')*.4+x('cross')*.25,tief=x('nah')*.4+x('zug')*.12; if(r>C.r3-.5) gap+=tief-eng; else if(r>2.6) gap+=tief*.4-x('mid')*.25; gap+=(S0.nah||0)+(art==='eng'?-.32:0); } gap=Math.max(gap,.74);
  if(this.kgGew){ const w=S.MW.wach,o=h.vx*-uz+h.vz*ux; d.k.wach=this.raus?0:Math.min(.55,x('step')*w.step+x('cross')*w.cross+(o>1?x('rechts'):o<-1?x('links'):0)*w.seite); } const seite=this.raus?0:(x('rechts')-x('links'))*DW.seite*clamp((r-2.2)/2,0,1); d.hal=x('step')+x('drei')>.7&&!this.raus&&r>C.r3-.4?'eng':'';
  if(h.shot&&!h.shot.lay&&h.shot.t>(L.rea*1.3+DW.sieht)*(1-.75*Math.max(x('drei'),x('step'),x('cross')))) return {x:h.x+ux*.72,z:h.z+uz*.72,mx:lerp(DW.raus*L.lauf,1.05,Math.max(x('drei'),x('step'),x('cross'))),a:Math.atan2(h.x-d.x,h.z-d.z)}; // sieht den Wurf erst nach seiner Reaktionszeit
  if(rimD(d)>rd-.12&&rd>1.2){ const k=Math.max(.6,rd-1.5)/rd; return {x:h.x*k,z:h.z*k,mx:1.02,a:Math.atan2(h.x-d.x,h.z-d.z)}; } // geschlagen: zurück zwischen Mann und Korb
  const z={x:s.x+ux*gap+(-uz)*seite,z:s.z+uz*gap+ux*seite,a:Math.atan2(h.x-d.x,h.z-d.z)}; return z; },
 /* Ball ist unterwegs oder gerade angekommen: herauslaufen, zum guten Werfer eng, zum schwachen mit Abstand */
 kgRaus(d,m,rea){ const b=this.ball,r=rimD(m)||1; if(b.st==='pass'&&b.t<rea*.8) return this.kgDaneben(d,m,b.from||m,rea,this.kgL(d),{}, 'mann'); const q=b.st==='pass'?b.p1:m,g=rimD(q)>5?lerp(1.65,.95,clamp((m.w.drei-.38)*3,0,1)):1,rr=rimD(q)||1; return {x:q.x*(1-g/rr),z:q.z*(1-g/rr),mx:this.kgL(d).lauf,a:Math.atan2(m.x-d.x,m.z-d.z)}; },
 /* Ohne Ball: zwischen Mann und Ball absinken. Schwache Werfer lässt man stehen. weg: Passweg zustellen */
 kgDaneben(d,m,ball,rea,L,S0,art){
  const s=this.sicht(m,rea+.06),b=this.sicht(ball,rea),r=hyp(s.x,s.z)||1,bx=b.x-s.x,bz=b.z-s.z,l=hyp(bx,bz)||1,rb=hyp(b.x,b.z),x=k=>this.kgGew?this.kgGew(d.team,k):0; const w=clamp((m.w.drei-.36)*2.4,0,1);
  if(r<3.2){ const k=.62; return {x:s.x*k+bx/l*.45,z:s.z*k+bz/l*.45,mx:1}; } // Schnitt oder Mann am Korb: dranbleiben
  let sink=lerp(.42,.23,w)+(S0.sinkt||0)*.4+(l>7?.1:0),zu=clamp(l*.2,.4,1.3); const nehmen=this.raus?0:x('z'+m.i)*(ball===this.gb.X?1:.4),weg=Math.max(S0.weg||0,nehmen*.97); d.hd=nehmen*DW.hand;
  let tx=s.x*(1-sink)+bx/l*zu,tz=s.z*(1-sink)+bz/l*zu; if(weg>.05){ const px=s.x+bx/l*Math.min(1.5,l*.4),pz=s.z+bz/l*Math.min(1.5,l*.4); tx=lerp(tx,px*.97,weg); tz=lerp(tz,pz*.97,weg); }
  // Er zieht immer zum Korb: Die Hilfe steht schon bereit, am liebsten die vom schwächsten Werfer auf der Seite, die er mag
  const frueh=Math.max(x('nah')*.8,Math.max(x('rechts'),x('links'))*.7,L.hilf<=.02?.12:0); if(frueh>.05&&!this.raus&&d===this.kgHelferWahl(ball)&&rb>3.4){ const sg=x('rechts')-x('links'),zx=b.x*.45-b.z/rb*sg*DW.warte*-1,zz=Math.max(1.2,b.z*.45+b.x/rb*sg*DW.warte*-1); tx=lerp(tx,zx,frueh*.9); tz=lerp(tz,zz,frueh*.9); }
  // zieht der Ballführer, sinken alle ein Stück mit
  if(rb<4.6&&!this.raus){ const k=.8-.12*(1-w); tx*=k; tz*=k; } return {x:tx,z:tz,mx:.98,tr:1}; },
 /* Wer hilft: nicht der vom besten Werfer in der Ecke, sondern der den kürzesten Weg hat */
 kgHelferWahl(ball){ let w=null,bv=99; const q={x:ball.x*.4,z:Math.max(.9,ball.z*.4)}; for(const d of this.D){ if(d.man===ball||this.kgIch(d)||d.stun>0||d.fall>0) continue; const v=dist(d,q)+(d.man.w.drei-.5)*2.2+(this.isThree(d.man)?0:-.4)-(d.eig==='turm'?.6:0); if(v<bv){ bv=v; w=d; } } return w; },
 /* Hilfe und Rotation */
 kgHilfe(dt,d0,h,L,S0,art){ const T=d0.team;
  const K=this.kh,rd=rimD(h)||1,b=this.ball; if(b.st==='pass'||this.raus){ if(K.art){ K.art=''; K.d=null; } K.t=0; return; }
  const zuK=-(h.x*h.vx+h.z*h.vz)/rd,weg=d0.fall>0||d0.stun>.12||rimD(d0)>rd-DW.geschlagen||dist(d0,h)>1.9,beat=rd<this.C.r3+.2&&weg&&(zuK>1.2||rd<3.2);
  if(!beat){ K.t=Math.max(0,K.t-dt*2); if(K.art==='da'&&(rd>5||zuK<-.5||(rimD(d0)<rd-.6&&dist(d0,h)<1.5))){ if(d0!==K.d&&!K.rot) {} K.art=''; K.d=null; K.rot=0; } if(K.t<=0) K.err=0; return; }
  K.t+=dt; if(K.art==='da') { this.kgRotiert(K,d0,h,L); return; } if(!K.err) K.err=Math.random()<L.abst?2:1; // 2: Abstimmungsfehler, die Hilfe kommt zu spät
  if(K.t<L.hilf*(1-(S0.ring||0)*.5)+(K.err===2?.45:0)) return; if(h.shot&&!h.shot.lay) return;
  let d=art==='zone'?this.kgAnker(d0):this.kgHelferWahl(h); if(!d||this.kgIch(d)||d===d0) return; const gut=this.kgWurf(d.man,d.man,{T:.8,cs:1}),korb=2*quote('nah',h.w.lay,.3,1.4); if(L.rot>=1&&gut>korb+.15&&rd>3.4) return; if(L.klar&&!(this.kgGew&&this.kgGew(T,'nah')>.3)){ const q={x:h.x/rd*1.5,z:Math.max(.5,h.z/rd*1.5)}; if((dist(d,q)-.5)/this.kgTempo(d)+.06<(rd-2.1)/Math.max(3,zuK)) return; } // hilft erst im letzten Moment, dann bleibt niemand unnötig frei
  // lieber beim starken Werfer bleiben, bis es nicht mehr anders geht
  K.art='da'; K.d=d; K.rot=0; K.t0=this.t; this.helper=d; this.emit('help',{d}); },
 /* Der Helfer hat übernommen: Der Dritte nimmt den Gefährlicheren, der Geschlagene den anderen */
 kgRotiert(K,d0,h,L){
  if(K.rot||this.t-K.t0<DW.zurueck*(L.rot>=1?.35:1)) return; const d=K.d; if(d.man===h) { K.rot=1; return; } if(dist(d,h)>2.1) return; const vorn=rimD(d0)<rimD(h)-.3&&dist(d0,h)<1.3&&d0.stun<=0; if(vorn){ K.rot=1; return; } K.rot=1; if(Math.random()>L.rot+.001&&L.rot<1) return; if(Math.random()<L.abst) return;
  const dt=this.D.find(q=>q!==d&&q!==d0),a=d.man,c=dt.man; if(a===h||c===h) return; const w=m=>this.kgWurf(m,m,{T:.7,cs:1})*this.kgPassP(h,m,.5)+(rimD(m)<2.6?.4:0); d.man=h; const ich=this.kgIch(dt); if(!ich&&w(a)>w(c)+.05){ dt.man=a; d0.man=c; } else { d0.man=a; } this.emit('switch',{rot:1}); },
 kgHelfer(d,h,rea){ const s=this.sicht(h,rea*.7),r=hyp(s.x,s.z)||1,x0=this.kgGew?Math.max(this.kgGew(d.team,'zug'),this.kgGew(d.team,'nah')):0,k=lerp(d.man===h?Math.max(.75,Math.min(r-1,1.9)):clamp(r*.5,.85,2.3),clamp(r-1,.85,3.1),x0); d.hands=dist(d,h)<1.8?1:0; { const q=d.k; if(dist(d,h)<1.45){ if(!q.gr&&!h.shot&&this.ball.holder===h){ q.gr=1; const x=this.kgGew?Math.max(this.kgGew(d.team,'zug'),this.kgGew(d.team,'nah')):0; if(d.pokeCd<=0&&d.stun<=0&&!d.poke&&Math.random()<lerp(...KG.griff,x)){ d.poke={t:0}; d.pokeCd=2; this.emit('poke',{d}); } } } else q.gr=0; } return {x:s.x/r*k,z:s.z/r*k,mx:1.04,a:Math.atan2(h.x-d.x,h.z-d.z)}; },
 /* Zone: der Große am Korb. Die zwei anderen teilen sich den Rest */
 kgAnker(d0){ let w=null,bv=-9; for(const d of this.D){ if(d===d0||this.kgIch(d)) continue; const v=d.w.reb+d.w.def*.5+(d.eig==='turm'?.5:0)-(d.man.w.drei)*.3-(d.k.ank?0:.3); if(v>bv){ bv=v; w=d; } } for(const d of this.D) d.k.ank=d===w?1:0; return w; },
 kgAnkerOrt(d,ball,rea){ const b=this.sicht(ball,rea),Z=DW.zone,m=d.man,tx=clamp(b.x*Z.seit,-1.7,1.7),r=rimD(m); if(r<3) return {x:lerp(tx,m.x*.7,.7),z:lerp(Z.tief,m.z*.8,.7)}; return {x:lerp(tx,m.x*.6,Z.mann),z:lerp(Z.tief+(hyp(b.x,b.z)<4.5?.3:.55),m.z*.6,hyp(b.x,b.z)<4.8?0:Z.mann)}; },
 /* Falle: der Zweite kommt sofort zum Ball */
 kgFalle(dt,d0,ball,L){
  const b=this.ball,F=this.kf; if(b.st==='pass'||this.raus||rimD(ball)<4||this.kh.art==='da'){ if(F){ F.an=0; F.t=0; } return; } if(!F){ this.kf={d:null,an:0,t:0}; return; } F.t+=dt; if(F.an){ if(F.t>4.5||this.clock<2){ F.an=0; F.t=-1.5; } return; }
  if(F.t<L.rea+(this.gb&&this.gb.art==='falle'?0:DW.falle.warte)+(5-this.gn.st[d0.team])*.09) return; let w=null,bv=99; for(const d of this.D){ if(d===d0||this.kgIch(d)||d.stun>0) continue; const v=dist(d,ball)+(d.man.w.drei-.5)*2.5+(rimD(d.man)<3?1.5:0); if(v<bv){ bv=v; w=d; } } if(!w) return; F.d=w; F.an=1; F.t=0; F.bis=9; this.emit('doppel',{d:w,m:w.man,echt:1}); },
 /* Finte: kommt ein Stück heraus und dreht wieder ab, manchmal ist es echt */
 kgFinte(dt,d0,ball,L){
  const b=this.ball; let F=this.kf; if(!F) F=this.kf={d:null,an:0,t:0,bis:rand(...DW.finte.pause)}; if(b.st==='pass'||this.raus||rimD(ball)<4||this.kh.art==='da'){ F.an=0; F.t=0; return; } F.t+=dt; if(F.t<F.bis) return; F.t=0;
  if(F.an){ F.an=0; F.bis=rand(...DW.finte.pause); return; } const w=this.kgHelferWahl(ball); if(!w){ F.bis=.5; return; } F.d=w; F.an=1; F.echt=Math.random()<.3?1:0; F.bis=F.echt?2.2:rand(...DW.finte.hin); this.emit('doppel',{d:w,m:w.man,echt:F.echt}); },
 kgDoppler(d,h,rea,art){ const F=this.kf,s=this.sicht(h,rea),r=hyp(s.x,s.z)||1,ux=-s.x/r,uz=-s.z/r,d0=this.D.find(q=>q.man===h)||d,sg=Math.sign((d.x-d0.x)*-uz+(d.z-d0.z)*ux)||1; if(art==='finte'&&!F.echt){ d.hal='taeuscht'; return {x:lerp(d.man.x,s.x+ux*1.6,.62),z:lerp(d.man.z,s.z+uz*1.6,.62)}; } const Q=DW.falle; return {x:s.x+ux*Q.ab*.6-uz*sg*Q.seit,z:s.z+uz*Q.ab*.6+ux*sg*Q.seit,mx:1.03}; },
 /* Block: übernehmen, drüber (gute Werfer) oder drunter durch */
 kgBlockDef(s,d0,p,m){
  if(s.ent) return; const T=d0.team,L=this.kgL(T),dm=this.D.find(d=>d.man===m); if(s.st<L.rea*.6||!dm||dm===d0) return; s.ent=1; const art=this.kgDArt(); if(this.kgIch(d0)||this.kgIch(dm)) return; const schlecht=d0.w.def-dm.w.def, tausch=art==='tausch'||(p.w.drei>.55&&Math.random()<.35&&schlecht<.15); if(m.eig==='screener'&&d0.stun<=0) d0.stun=.22;
  if(tausch&&Math.random()>=L.abst){ dm.man=p; d0.man=m; s.tausch=1; this.emit('switch',{}); } else if(p.w.drei<.5){ d0.k.drunter=.8; } },
 /* Wurf gesehen: Je nach Stufe springt er auf die Täuschung herein, sonst wartet er, bis es ernst ist */
 kgSiehtWurf(d,p){ if(this.kgIch(d)||dist(d,p)>3.2) return; const L=this.kgL(d),x=this.kgGew?this.kgGew(d.team,'fake'):0; const w=this.kgGew?Math.max(this.kgGew(d.team,'step'),this.kgGew(d.team,'drei')):0; d.k.wart=Math.random()<L.beisst*(1-x)*(dist(d,p)<2?1:.5)?rand(.1,.18):lerp(Math.max(L.rea,.24),.14,w)+rand(0,.06); // rechnet er mit dem Wurf, springt er früher, auch auf eine Täuschung
   d.k.wer=p; },
 kgSpring(d,dt){ const k=d.k; if(!this.kgEr) for(const m of this.O) if(m!==this.hero&&m.shot&&!m.shot.done&&m.shot.mp>.3&&dist(d,m)<1.7&&!d.air){ d.hands=1; this.jump(d,3); return; } if(!k.wer) return; const p=k.wer; if(!p.shot||p.shot.done){ if(k.wart>0.02&&!p.shot&&p.fakeT>0) k.wer=null; else if(!p.shot||p.shot.done) k.wer=null; return; } if(dist(d,p)<1.9) d.hands=1; if((k.wart-=dt)>0) return; if(dist(d,p)<1.75&&d.stun<=0&&!d.air&&d.land<=0){ this.jump(d,3.1); k.wer=null; d.bit=this.t; } },
 /* Griff nach dem Ball: Ablauf, Chance und Foul wie auf dem Freiplatz (poke in sim.js). Eigen ist nur, wann er kommt: Kennt er die Bewegung, greift er früher zu */
 kgGriff(d,h,dt,passt){
  if(h!==this.H){ d.pokeCd-=dt; d.poke=null; return; } const k=d.k,g=dist(d,h),x=n=>this.kgGew?this.kgGew(d.team,n):0; k.lz=(k.lz||0)-dt;
  if(!d.poke&&!passt&&!this.raus&&!h.shot&&this.phase==='live'&&d.pokeCd<=0&&d.stun<=0&&d.fall<=0&&!d.air){ const T=h===this.hero&&!this.gn.auto?this.cutT:h.k.cutT,zug=Math.max(x('nah'),x('zug')); if(T<.05&&g<2.2&&!k.lc){ k.lc=1; if(Math.random()<Math.max(x('step'),x('cross'))*KG.liest.cross){ d.poke={t:0}; d.pokeCd=1.5; this.emit('poke',{d}); } } else if(T>.3) k.lc=0;
   if(!d.poke&&zug>.3&&g<1.2&&rimD(h)<this.C.r3-.3&&hyp(h.vx,h.vz)<3.2&&k.lz<=0){ k.lz=.45; if(Math.random()<zug*KG.liest.zug){ d.poke={t:0}; d.pokeCd=1.5; this.emit('poke',{d}); } } }
  const zwei=this.kf&&this.kf.an&&this.kf.d===d; if(d.poke||(d.man===h||zwei)&&!passt&&!this.raus) this.poke(d,dt); else d.pokeCd-=dt; }
});
if(typeof module!=='undefined') module.exports={DW};
else Object.assign(window,{DW});
})(typeof module!=='undefined'?{...require('./sim.js'),...require('./klug.js'),...require('./gedaechtnis.js')}:{Sim,rimD,dist,hyp,clamp,rand,lerp,KG,STILE,quote,get MW(){ return window.MW; }});
if(typeof module!=='undefined') Object.assign(module.exports,require('./gedaechtnis.js'),require('./vorteile.js'));
