'use strict';
/* Eigenschaften der Spieler, Vorteile einer Serie und Form im Platzhirsch (gotnext.js). Erweitert Sim nach klug.js, wirkt nur mit gn, läuft auch in Node.
   gn.vor = [Vorteile von Lukas], gn.pz = was über das ganze Spiel weiterläuft: hit eigene Treffer in Folge, ast Assists, stop Stopps in Folge, vorsp der nächste Angriff startet mit Vorsprung, ank so viele Treffer zählen nach einem Ankle Breaker noch mehr, post Gegner nach einem Poster (1 wartet, 2 wirkt), f {a,b} Serie von Lukas und ihrem Star (+ Treffer, - Fehlwürfe).
   Das grüne Feld ändern nur Give and Go und Quick Trigger, zusammen höchstens VT.feld. Wirkt ein Vorteil, kommt das Ereignis vorteil {k} (das Symbol leuchtet). */
(S=>{
const {Sim,rimD,dist,hyp,clamp,rand,KG,MVab,DW}=S;
/* eig: Wirkung der Eigenschaften. ecke: Zuschlag auf den Dreierwert in der Ecke. lob: ab diesem Passwert (sonst MV.ab.lob), fängt: so gut muss jemand ohne die Eigenschaft am Korb sein.
   heat: ab so vielen Treffern. ankle: so viele Treffer nach einem Ankle Breaker. eng: ab dieser Bedrängung (Wurf, Korbleger). gibt: Sekunden bis zum Rückpass. post: so viele Stufen. ecke, dime: Zuschläge auf Werte. block: Sekunden, die der Verteidiger länger hängt; so viel öfter kommen Blöcke von selbst. reb: Zuschlag. clamp: Sekunden ohne Tempo. klau: Chance beim Handwechsel, sonst; aus: so lange aus der Position. stop: Stopps, Sekunden Vorsprung. form: Zuschlag je Stufe für die Mitspieler. gun: So eng stehen sie dann von Anfang an gegen den Dreier */
const VT={eig:{ecke:.12,lock:.12,lockZug:.5,dieb:.1,diebZug:.35,pas:.08,irr:.45,cut:1.8},lob:.52,faengt:.66,
 heat:2,ankle:2,eng:[.985,.97],gibt:2,quick:1,feld:1.25,mal:1.16,post:2,ecke:.2,dime:[2,.05],block:[.3,1.5],reb:.24,clamp:.38,klau:[.18,.06],aus:.85,stop:[2,.4],form:.02,gun:.9};
const P=Sim.prototype, um=(n,f)=>{ const alt=P[n]; P[n]=function(...a){ return this.gn?f.call(this,alt,...a):alt.apply(this,a); }; };
const leerPz=()=>({hit:0,ast:0,stop:0,vorsp:0,ank:0,post:0,f:{a:0,b:0}}), stufe=s=>s>2?2:s>1?1:s<-2?-2:s<-1?-1:0;
let irrL={};

Object.assign(P,{
 VT,
 vor(k){ const v=this.gn&&this.gn.vor; return !!v&&!this.gn.auto&&v.includes(k); },
 /* Form -2 bis 2: Lukas (a) und ihr Star (b). Nur zu sehen, das grüne Feld bleibt gleich */
 kgForm(T){ const z=this.gn.pz; return z?stufe(z.f[T]):0; },
 kgLeuchtet(k){ this.emit('vorteil',{k}); },
 /* Werte eines Spielers mit Eigenschaft, Form und Vorteilen */
 kgWerte(){ const G=this.gn,z=G.pz||{ast:0}; for(const p of this.all){ const w={...(p.team==='a'?G.A:G.B)[p.i]},e=p.eig=w.eig||''; let plus=p===this.hero&&!G.auto?0:Math.max(0,G.pz&&p.i?this.kgForm(p.team):0)*VT.form; const mit=p.team==='a'&&p!==this.hero; if(mit&&this.vor('dime')&&z.ast>=VT.dime[0]) plus+=VT.dime[1];
   if(plus) for(const k of ['lay','mid','drei','drib','pas','def','reb','ath']) w[k]=Math.min(.99,w[k]+plus*(k==='ath'?.5:1)); if(e==='lock') w.def=Math.min(.99,w.def+VT.eig.lock); if(e==='general') w.pas=Math.min(.99,w.pas+VT.eig.pas); p.eck=(e==='ecke'?VT.eig.ecke:0)+(mit&&this.vor('corner')?VT.ecke:0); p.w=w; } },
 /* So viele Punkte zählt ein Treffer von Lukas. Merkt sich in b.vk, welche Vorteile dabei waren */
 kgPunkte(pts){ const z=this.gn.pz||leerPz(),vk=[]; let p=pts; if(this.vor('gun')){ p=pts===3?4:1; if(pts===3) vk.push('gun'); } if(this.vor('heat')&&z.hit>=VT.heat){ p++; vk.push('heat'); } if(this.vor('ankle')&&z.ank>0){ p++; vk.push('ankle'); } if(this.vor('tough')&&this.last&&this.last.c>VT.eng[this.last.lay?1:0]&&!this.last.dunk){ p++; vk.push('tough'); } return [p,vk]; }
});
/* Alles, was gezählt wird, hängt an den Ereignissen: Jedes kommt genau einmal */
um('emit',function(alt,type,d){
 alt.call(this,type,d); const z=this.gn.pz,h=this.hero; if(!z||this.ft) return; d=d||{};
 if(type==='cross'&&d.res==='ankle') z.ank=VT.ankle;
 if(type==='shot'){ if(d.made){ z.hit++; z.f.a=Math.max(0,z.f.a)+1; } else if(!this.sf){ z.hit=0; z.f.a=Math.min(0,z.f.a)-1; } }
 if((type==='oshot'||type==='mshot')&&d.m&&d.m.team==='b'&&d.m.i===0){ z.f.b=d.made?Math.max(0,z.f.b)+1:Math.min(0,z.f.b)-1; }
 if(type==='score'){ const b=this.ball; if(d.by===h){ for(const k of b.vk||[]) this.kgLeuchtet(k); if(z.ank>0) z.ank--; if((b.vk||[]).includes('heat')) z.hit=0; if(d.dunk&&this.vor('poster')){ z.post=1; this.kgLeuchtet('poster'); } } else if(!this.def&&this.passer===h&&this.lz-(this.passT??-9)<3.2){ z.ast++; if(z.ast===VT.dime[0]&&this.vor('dime')){ this.kgWerte(); } if(z.ast>=VT.dime[0]&&this.vor('dime')) this.kgLeuchtet('dime'); } }
 // Ende eines Angriffs: war es ein Stopp?
 if(type==='wechsel'||type==='end'){ const er=type==='wechsel'?!this.def:this.def,pts=d.pts||0; if(er){ if(z.post===2) z.post=0; if(pts||d.why==='foul') z.stop=pts?0:z.stop; else if(++z.stop>=VT.stop[0]&&this.vor('stops')){ z.vorsp=1; } } if(type==='wechsel'){ this.clT=0; if(this.def&&z.post===1) z.post=2; } this.kgWerte(); } });
um('kgReset',function(alt){ this.gn.pz||=leerPz(); alt.call(this); const z=this.gn.pz; this.clT=0; this.pr=null; if(z&&this.def&&!this.ft&&z.post===1) z.post=2; });
/* Nach einem Poster spielt der Gegner schlechter. Ein Floor General irrt sich seltener */
um('kgL',function(alt,p){ const L=alt.call(this,p),T=typeof p==='string'?p:p.team,z=this.gn.pz; if(z&&z.post===2&&T==='b'&&this.def){ const i=KG.stufen.indexOf(L); return i-VT.post>=1?KG.stufen[i-VT.post]:irrL.tief||=({...KG.stufen[1],irr:.6,fein:.24,mut:.76}); } if(p.eig==='general'){ const i=KG.stufen.indexOf(L); return irrL[i]||=({...L,irr:L.irr*VT.eig.irr,rea:L.rea*.9,cut:Math.min(1,L.cut*1.1)}); } return L; });
um('kgFang',function(alt,m,wie){ alt.call(this,m,wie); if(m.eig==='general') m.k.schau*=.5; const h=this.hero; if(m===h&&wie==='pass'){ const r=this.pr; this.gibt=r&&this.lz-r.t<VT.gibt?this.lz:-9; } });
/* Give and Go: Pass und Rückpass vom selben Mann */
um('throwTo',function(alt,p,m){ alt.call(this,p,m); const h=this.hero; if(p===h) this.pr={m,t:this.lz}; else if(m===h&&this.pr&&this.pr.m!==p) this.pr=null; });
um('press',function(alt,vor){ const h=this.hero,war=h.shot,q=this.mine&&this.catchT<VT.quick&&this.passer&&this.passer!==h&&this.kontaktH; alt.call(this,vor); const s=h.shot; if(!s||s===war||this.ft) return; let f=1; s.vk=[]; if(q&&this.vor('quick')){ f*=VT.mal; s.vk.push('quick'); } if(this.lz-(this.gibt??-9)<VT.gibt&&this.vor('givego')){ f*=VT.mal; s.vk.push('givego'); } s.vf=Math.min(VT.feld,f); for(const k of s.vk) this.kgLeuchtet(k); });
um('win',function(alt,c){ const w=alt.call(this,c),s=this.hero.shot; if(!s||!s.vf||s.vf===1||w.p>1) return w; const p=w.p*s.vf; return {...w,p,g:w.g+p-w.p}; });
um('launch',function(alt,p,made,pts,...r){ let vk=null; if(p===this.hero&&!this.ft&&!this.gn.auto&&this.gn.vor) [pts,vk]=this.kgPunkte(pts); alt.call(this,p,made,pts,...r); this.ball.vk=vk; });
um('kgGew',function(alt,T,k){ const v=alt.call(this,T,k); return k==='drei'&&T==='b'&&!this.def&&this.vor('gun')?Math.max(v,VT.gun):v; });
/* Was ein Wurf von Lukas wert ist, wenn seine Dreier 4 zählen und der Rest 1 */
um('kgWurf',function(alt,p,q,o){ const v=alt.call(this,p,q,o); return p===this.hero&&this.vor('gun')?v*(this.kgArt(q)==='drei'?1.33:.55):v; });
um('kgVorbei',function(alt,p,d,dir){ const v=alt.call(this,p,d,dir); if(v>.94||!d.eig) return v; const x=d.eig==='lock'?-VT.eig.lockZug:d.eig==='dieb'?VT.eig.diebZug:0; if(!x) return v; const q=v/(1-v)*Math.exp(x); return clamp(q/(1+q),.05,.97); });
/* Clamps: Die erste Aktion meines Gegenspielers kommt nicht in Schwung */
um('kgTu',function(alt,p,q,d0){ const war=p.k.art; alt.call(this,p,q,d0); if(p.team==='b'&&p.k.art==='zug'&&war!=='zug'&&this.hero.man===p&&!this.clT&&this.vor('clamps')){ this.clT=1; p.stun=Math.max(p.stun,VT.clamp); this.kgLeuchtet('clamps'); } });
um('griff',function(alt){ const h=this.hero,p=this.ball.holder; if(this.vor('pick')&&p&&this.O.includes(p)&&dist(p,h)<S.GEG.stealWeite){ const offen=(p===this.H?this.cutT:p.k.cutT??9)<S.GEG.stealFenster&&!p.shot; if(Math.random()<VT.klau[offen?0:1]){ this.kgLeuchtet('pick'); this.steal(h); return; } } alt.call(this); if(this.vor('pick')&&h.stun>0&&!this.over) h.stun=VT.aus; });
/* Get Stops: Vorsprung, sobald Lukas den Ball vorn hat */
um('kgStep',function(alt){ alt.call(this); const z=this.gn.pz; if(z&&z.vorsp&&!this.def&&!this.over&&this.mine&&!this.raus&&this.phase==='live'&&!this.hero.shot){ z.vorsp=0; z.stop=0; const d=this.kgAm(this.hero); if(d){ d.stun=Math.max(d.stun,VT.stop[1]); this.kgLeuchtet('stops'); } } });
/* Block meiner Mitspieler hält länger */
um('kgBlockDef',function(alt,s,d0,p,m){ const war=s.ent; alt.call(this,s,d0,p,m); if(!war&&s.ent&&m.team==='a'&&m!==this.hero&&this.vor('screen')&&!s.tausch){ d0.stun=Math.max(0,d0.stun)+VT.block[0]; this.kgLeuchtet('screen'); } });

/* ---------- Sprüche mit Anlass ---------- gn.gruss [Spieler, Text] einmal zu Beginn, gn.satz einmal, wenn eine Mannschaft mit Vorwissen die Lieblingsaktion zum ersten Mal stoppt */
um('kgZuruf',function(alt){ const G=this.gn,z=G.pz; if(G.gruss&&z&&!z.gg&&this.phase==='live'&&!this.over&&this.lz>.7){ z.gg=1; this.gb.gerufen=1; this.emit('zuruf',{p:this.B[G.gruss[0]],k:'gruss',text:G.gruss[1]}); return; } alt.call(this); });
um('kgBuch',function(alt){ const G=this.gn,B=this.gb,z=G.pz,r=G.satz&&z&&!z.satz&&B&&B.T==='b'&&B.X===this.hero&&!this.def?G.mem.b.r:null,kennt=r&&Math.max(r[B.erst]||0,r[B.ort]||0)>.3,o=this.over; alt.call(this); if(kennt&&!(o&&(o.pts||o.why==='foul'))){ z.satz=1; const p=this.B.filter(p=>p.fall<=0).sort((a,b)=>dist(a,this.hero)-dist(b,this.hero))[0]; if(p) this.emit('zuruf',{p,k:'satz',text:G.satz}); } });

/* ---------- Alley-oop ---------- Wie in der Halle (moves.js), aber mit den Werten jedes Spielers und für beide Teams gleich */
um('lobWahl',function(alt,p,m){ const Q=this.MV.lob,r=rimD(m)||1,ich=this.kgIch(m),fang=m.eig==='lob',pas=this.kgIch(p)?this.st.pas:p.w.pas; if(this.raus||this.over||m.air||m.stun>0||r>Q.rein||r<1.3||dist(p,m)<2.2||pas<(fang?VT.lob:this.MV.ab.lob)) return false; if(ich?this.st.lay<Q.fuer:!fang&&m.w.lay<VT.faengt) return false; if(-(m.x*m.vx+m.z*m.vz)/r<Q.v) return false;
 const x=m.x/r*Q.platz,z=Math.max(.25,m.z/r*Q.platz); let c=0; for(const d of this.D){ if(d.fall>0||d.stun>0) continue; c=Math.max(c,clamp(1.5-hyp(d.x-x,d.z-z),0,1)); } return c>(fang?.55:.42)?false:[x,z]; });
/* Der Korb zählt wie jeder andere Wurf: Quote mitgeben, damit Messungen stimmen */
um('lobDa',function(alt){ const m=this.ball.lob.m; if(!this.ball.lob.ich){ m.k.art=''; m.k.u=0; } const r=alt.call(this); if(r) this.kgSpAus(); return r; });
const X={VT,leerPz,formStufe:stufe}; if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})(typeof module!=='undefined'?{...require('./sim.js'),...require('./klug.js'),GEG:require('./gegner.js').GEG}:{Sim,rimD,dist,hyp,clamp,rand,KG,GEG});
