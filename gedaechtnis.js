'use strict';
/* Gedächtnis der klugen Mannschaften (klug.js): Sie zählen mit, was der wichtigste Gegner tut (gegen Lukas: Lukas), und stellen sich darauf ein.
   mem = {n Angriffe, profil {v, n, w {Gewohnheit:Gewicht}, sum {Gruppe:Gewicht}}, r {Gewohnheit:Reaktion 0..1}, ruf, ...}. Nach jedem Angriff verliert Altes 15 % Gewicht (MW.alt).
   Gruppen: akt erste Aktion (links, rechts, step, wurf, pass), ort Abschluss (nah, mid, drei), ziel Mitspieler (z1, z2), nach dem Crossover (cross = Wurf, cz = Zug), fake; in der Defense springt, hilft, klaut, eng, weit.
   kgGew(Team, Gewohnheit) sagt 0..1, wie stark dieses Team darauf reagiert: ab 4 gleichen Beobachtungen und über 40 % Anteil, mal Stufe. Es zählt nur, was auf dem Platz zu sehen war. */
(S=>{
const {Sim,rimD,dist,hyp,clamp,rand,KG}=S;
const MW={alt:.85,ab:2.6,anteil:.4,voll:.72,takt:5,nochmal:14,
 gruppe:{links:'akt',rechts:'akt',step:'akt',wurf:'akt',pass:'akt',nah:'ort',mid:'ort',drei:'ort',z1:'ziel',z2:'ziel',cross:'cr',cz:'cr',fake:'fk',kein:'fk',springt:'d1',steht:'d1',hilft:'d2',bleibt:'d2',klaut:'d3',ruhig:'d3'},
 plan:{lauf:6,halt:5,arten:{zone:['Zone! Zone!','Pack it in!'],falle:['Trap him!','Double him!'],eng:['Pick him up!','Full pressure!'],tausch:['Switch everything!']}},
 ende:5, fuehrt:.06, zurueck:-.08, wach:{step:.45,cross:.4,seite:.3},
 rufe:{links:['Watch the left!','He goes left!'],rechts:['Watch the right!','He goes right!'],step:['He wants the step-back!','Stay up on him!'],drei:['No threes!','Stay tight!'],nah:['Pack the paint!','He wants the rim!'],mid:['Take the pull-up!'],pass:['Watch the pass!','Deny that pass!'],fake:["Don't jump!",'Stay down!'],cross:["Don't bite!",'Stay with him!'],springt:['He jumps! Fake him!'],klaut:['He reaches! Cut!'],hilft:['He helps! Kick it!']}};
/* Das Profil ist alles, was über die Spielweise eines Menschen gelernt wurde: nur Zahlen, eigene Versionsnummer, ohne Bezug auf Mannschaft, Stufe oder Spiel. Wer es liest, braucht nur MW.gruppe.
   Der Rest des Gedächtnisses (Reaktionen r, Zurufe, Umstellen) gehört der Mannschaft und wird daraus berechnet oder gilt nur in diesem Spiel. */
const PROFIL=1, profil=()=>({v:PROFIL,n:0,w:{},sum:{}});
const leer=()=>({n:0,profil:profil(),r:{},ruf:-9,kost:{}});

Object.assign(Sim.prototype,{
 kgNeu(){ const G=this.gn; G.mem||={}; G.mem.a||=leer(); G.mem.b||=leer(); this.gb={}; this.kgPlan(); this.kgObs(); },
 /* Beobachtung des laufenden Angriffs. T: Team, das zusieht. X: der, dem alle zuschauen */
 kgObs(){ const O=this.O[0].team,X=this.gn.auto?this.O[0]:O==='a'?this.hero:null; this.gb={T:this.D[0].team,X:O==='b'?this.O[0]:X,erst:'',ort:'',ziel:'',cr:'',crT:-9,crW:0,fake:0,sx:0,sz:0,an:0,d:{t:0,hilft:0,klaut:0,springt:0,steht:0}}; if(!this.gn.auto&&this.def) this.gb.X=this.hero; },
 kgGew(T,k){ const m=this.gn.mem[T]; if(!m) return 0; const r=m.r[k]||0; return r?Math.min(1,r*KG.stufen[this.gn.st[T]].ged*(this.gn.ruhig&&T==='b'?.5:1)):0; },
 kgLieb(T){ const m=this.gn.mem[T]; return m?m.lieb||-1:-1; },
 kgBekommt(m){ const B=this.gb; if(!B||m!==B.X||this.def&&!this.gn.auto) return; B.sx=m.x; B.sz=m.z; B.an=this.t; },
 kgErst(k){ const B=this.gb; if(!B.erst&&!this.raus) B.erst=k; },
 kgPasst(p,m){ const B=this.gb; if(!B||p!==B.X||this.raus) return; if(!B.erst) this.kgErst('pass'); B.ziel='z'+m.i; },
 // Ein Schritt weg vom Korb und dann der Wurf zählt als Stepback, auch wenn er nicht sauber geklappt hat
 kgWurfBeginnt(p){ const B=this.gb; if(!B||p!==B.X) return; const s=p.shot; if(!s||s.fk) { B.fake=1; return; } if(this.t-B.crT<1) B.cr=s.lay?'cz':'cross'; if(s.lay) return; const step=this.t-this.stepT<1.2||p.mv&&p.mv.k==='step'||this.t-B.crT<1&&B.crW; if(step&&(this.isThree(p)||!B.erst)) B.erst='step'; else if(!B.erst) this.kgErst('wurf'); },
 kgWurfOrt(p,art){ const B=this.gb; if(B&&p===B.X) B.ort=art; },
 /* Jeder Schritt: Was macht er gerade? */
 kgMerke(dt){
  const B=this.gb; if(!B||!B.X) return; const X=B.X,b=this.ball,hat=b.holder===X&&this.O.includes(X); for(const e of this.ev){ if(e.gn) continue; if(e.type==='cross'&&hat){ B.crT=this.t; B.crS=1; B.crW=(X.x*X.vx+X.z*X.vz)/(rimD(X)||1)>.4?1:0; } if(e.type==='fake') B.fake=1; }
  if(this.phase==='live'&&hat&&!this.raus&&!X.shot){ if(B.an===0||B.warRaus){ B.an=this.t; B.sx=X.x; B.sz=X.z; B.warRaus=0; }
   if(!B.erst){ const r0=hyp(B.sx,B.sz)||1,r=rimD(X),ux=-B.sx/r0,uz=-B.sz/r0; if(r>r0+.4){ B.sx=X.x; B.sz=X.z; } else if(r0-r>1.25&&-(X.x*X.vx+X.z*X.vz)/r>1.8){ let q=(X.x-B.sx)*-uz+(X.z-B.sz)*ux; const d=this.kgAm(X); if(Math.abs(q)<.4&&d) q=-((d.x-X.x)*(X.z/r)-(d.z-X.z)*(X.x/r)); B.erst=q>0?'rechts':'links'; } }
   if(B.crS&&this.t-B.crT>.5&&!X.shot){ const r=rimD(X); if(-(X.x*X.vx+X.z*X.vz)/(r||1)>2.4){ B.cr='cz'; B.crS=0; } } }
  if(this.raus) B.warRaus=1; this.kgZuruf();
  // Lukas in der Defense: Springt er auf Täuschungen, hilft er zu viel, greift er ständig zu?
  if(this.def&&!this.gn.auto){ const h=this.hero,D=B.d,m=h.man; D.t+=dt; if(m!==this.H&&rimD(this.H)>3.5&&dist(h,m)>3&&!this.raus) D.hilft+=dt; if(h.poke&&!D.po){ D.po=1; D.klaut++; } if(!h.poke) D.po=0; for(const e of this.ev) if(e.type==='oppFake'&&e.p&&dist(e.p,h)<2.6) h.air?D.springt++:D.steht++; }
  if(this.over&&!B.zu){ B.zu=1; this.kgBuch(); } },
 /* Angriff vorbei: ins Gedächtnis schreiben */
 kgBuch(){
  const B=this.gb,G=this.gn; if(B.T){ const m=G.mem[B.T],k=m.plan||S.STILE[G.stil[B.T]].d.art||'mann',o=this.over,z=m.kost[k]||(m.kost[k]=[0,0]); z[0]+=o&&o.pts||0; z[1]++; } if(!B||!B.X) return; const def=this.def&&!G.auto,m=G.mem[def?'b':B.T],L=[]; if(def){ const D=B.d; if(D.t>1.5){ if(D.springt||D.steht) L.push(D.springt?'springt':'steht'); L.push(D.hilft>1?'hilft':'bleibt',D.klaut?'klaut':'ruhig'); } } else { if(B.erst) L.push(B.erst); if(B.ort) L.push(B.ort); if(B.ziel) L.push(B.ziel); if(B.cr) L.push(B.cr); if(B.erst||B.ort) L.push(B.fake?'fake':'kein'); } if(!L.length) return; m.n++; const P=m.profil; P.n++;
  const gr=new Set(L.map(k=>MW.gruppe[k])); for(const k in P.w) if(gr.has(MW.gruppe[k])) P.w[k]*=MW.alt; for(const g of gr) P.sum[g]=(P.sum[g]||0)*MW.alt; for(const k of L){ P.w[k]=(P.w[k]||0)+1; const g=MW.gruppe[k]; P.sum[g]=(P.sum[g]||0)+1; }
  this.kgLerne(m); },
 kgLerne(m){ const P=m.profil; const alt=m.r; m.r={}; for(const k in P.w){ const s=P.w[k]/Math.max(.01,P.sum[MW.gruppe[k]]); if(P.w[k]>=MW.ab&&s>MW.anteil) m.r[k]=Math.round(clamp(.35+.65*(s-MW.anteil)/(MW.voll-MW.anteil),0,1)*100)/100; } delete m.r.kein; delete m.r.steht; delete m.r.bleibt; delete m.r.ruhig; const z=(P.w.z1||0)-(P.w.z2||0); m.lieb=m.r.z1?1:m.r.z2?2:-1; if(m.lieb>0) m.r.pass=Math.max(m.r.pass||0,m.r['z'+m.lieb]); else delete m.r.pass; if(m.r.links||m.r.rechts) m.r.zug=m.r.links||m.r.rechts; m.neu=Object.keys(m.r).filter(k=>!alt[k]&&MW.rufe[k]); m.offen=[...new Set([...(m.offen||[]).filter(k=>m.r[k]),...m.neu])]; },
 /* Spielstand: bei Führung kurz vor Schluss geduldiger, im Rückstand schneller */
 kgStand(T){ const l=this.gn.lage; if(!l) return {ich:0,er:0,braucht:9,knapp:0}; const ich=T==='a'?l.m:l.g,er=T==='a'?l.g:l.m; return {ich,er,braucht:Math.max(1,l.ziel-ich),knapp:Math.max(ich,er)>=l.ziel-MW.ende?1:0}; },
 kgLage(T){ const z=this.kgStand(T); if(!z.knapp||this.gn.st[T]<2) return 0; return z.ich-z.er>=3?MW.fuehrt:z.er-z.ich>=3?MW.zurueck:0; },
 /* Nach 6 Punkten in Folge gegen sie stellt eine Mannschaft sichtbar um. Sie nimmt, was bisher am wenigsten gekostet hat. lage.lauf = {a,b}: Punkte in Folge */
 kgPlan(){
  const G=this.gn,l=G.lage; if(!l||!l.lauf) return; for(const T of G.auto?['a','b']:['b']){ const m=G.mem[T],X=T==='a'?'b':'a',n=l.lauf[X]||0; if(m.plan&&m.n-m.planN>=MW.plan.halt&&n<MW.plan.lauf) m.plan='';
   if(n>=MW.plan.lauf&&m.planBei!==l[X==='a'?'m':'g']&&G.st[T]>1){ m.planBei=l[X==='a'?'m':'g']; const war=m.plan||S.STILE[G.stil[T]].d.art||'mann',L=Object.keys(MW.plan.arten).filter(k=>k!==war),w=k=>m.kost[k]?m.kost[k][0]/m.kost[k][1]:1+rand(-.1,.1); m.plan=L.sort((a,b)=>w(a)-w(b))[0]; m.planN=m.n; m.sag=m.plan; } } },
 /* Zuruf: nur, wenn wirklich eine Reaktion dahintersteckt, höchstens alle paar Angriffe (takt zählt die Angriffe beider Seiten), denselben erst nach MW.nochmal wieder */
 kgZuruf(){
  const G=this.gn,T=G.auto?this.D[0].team:'b',m=G.mem[T],D=this.D[0].team===T,B=this.gb; if(B.gerufen||this.phase!=='live'||this.raus||this.over||this.lz<.5) return; const sagt=(L,k)=>{ const X=(D?this.D:this.O).filter(p=>p!==this.H&&p.fall<=0&&!this.kgIch(p)&&(!D||p.man!==this.H)),p=X[0]||this.D[1]; B.gerufen=1; m.ruf=m.n; this.emit('zuruf',{p,k,text:L[m.n%L.length]}); };
  if(D&&m.sag){ const k=m.sag; m.sag=''; sagt(MW.plan.arten[k],k); return; } if(!m.offen||!m.offen.length||m.n-m.ruf<MW.takt) return; const def=k=>/^d/.test(MW.gruppe[k]),k=m.offen.filter(k=>def(k)!==D&&this.kgGew(T,k)>.3&&!(m.n-(m.rufK||{})[k]<MW.nochmal)).sort((a,b)=>this.kgGew(T,b)-this.kgGew(T,a))[0]; if(k){ (m.rufK||={})[k]=m.n; m.offen=m.offen.filter(q=>q!==k); sagt(MW.rufe[k],k); } }
});
const um=(n,f)=>{ const P=Sim.prototype,alt=P[n]; P[n]=function(...a){ return this.gn&&!this.ft?f.call(this,alt,...a):alt.apply(this,a); }; };
um('wechsel',function(alt,f){ if(this.gb&&!this.gb.zu) this.kgBuch(); alt.call(this,f); this.kgObs(); });
const X={MW,leerMem:leer,leerProfil:profil}; if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})(typeof module!=='undefined'?{...require('./sim.js'),...require('./klug.js')}:{Sim,rimD,dist,hyp,clamp,rand,KG,STILE});
