(S=>{
'use strict';
/* Kluge Gegner in der NBA (nur Halle, new Sim({klug})). Erweitert sim.js, läuft auch in Node. Sie lesen nur Gewohnheiten, nie Werte oder Treffer:
   q      wie klug sie sind (0..1): gute Teams, Rivale, Playoffs, in „Legende“ alle
   allein so sehr schließt Lukas immer selbst ab (0..1): Sie doppeln öfter, der zweite kommt schneller. Der freie Mann winkt und trifft besser, weil keiner bei ihm ist.
   nah    so sehr lebt er vom Zug zum Korb: Am Ring steht öfter ein zweiter, zu zweit wird das Feld des Dunks schmal. Über einen allein geht er wie immer.
   drei   so sehr lebt er vom Dreier: Sein Mann rückt auf und stolpert beim Stepback kürzer.
   klau   so oft greift er nach dem Ball: Der Ballführer täuscht den Handwechsel an. Wer den kurzen ersten abwartet, bekommt gleich danach einen echten.
   Zu erkennen an Rufen (RUFE) und an der Haltung. */
const {Sim,rimD,dist,clamp,rand,lerp,pick}=S;
/* merkt: so viele eigene Abschlüsse zählen, ab: so viele braucht es mindestens. allein, nah, drei: Anteil [ab da, voll]. klau: Griffe je Angriff [ab da, voll].
   doppel: so oft bei voller Klugheit und Gewohnheit. ab, haltung, tempo: der zweite Verteidiger kommt früher und schneller. frei: Zuschlag für den freien Mann nach dem Pass aus dem Doppeln, so viele Sekunden lang.
   zwei: so viel schmaler wird das Feld im Meter, wenn beim Doppeln zwei an ihm stehen [am Ring, draußen], weite: so nah [innen, draußen]. wand: So stellt sich der zweite neben den ersten auf den Weg zum Korb [Meter vor Lukas innen, draußen und beim Wurf, zur Seite], voraus: so viele Sekunden denkt er voraus, wenn Lukas zieht, bleibt: so lange, griff: so viel später greifen sie in der Falle nach dem Ball (Zeit für den Pass), hilfe: mehr volle Hilfe. dran: Meter näher am Dreier, step: so viel kürzer stolpert er. finte: so oft, kurz: Sekunden bis zurück, folgt: dann kommt der echte, vorbei: so lange steht man daneben. ruf: ab Sekunde, so oft rufen sie. leg (Modus „Legende“): Feld im Meter mal [frei, voll bedrängt] */
const KN={merkt:8,ab:4,allein:[.6,.9],nah:[.4,.8],drei:[.4,.8],klau:[.3,.65],doppel:1,start:[.1,.45],haltung:.4,tempo:1.3,frei:.4,freiT:1.4,zwei:[.95,.7],weite:[1.75,2.05],wand:[1.05,.8,.5],voraus:.42,bleibt:5,griff:.6,hilfe:.1,dran:.45,step:.6,finte:.85,kurz:.17,folgt:.5,vorbei:1.1,ruf:[.7,.4],leg:[.8,.5]};
const RUFE={doppel:['Doppelt ihn!','Zwei auf ihn!','Zu zweit!'],nah:['Mitte zu!','Er zieht wieder!'],drei:['Bleib dran!','Nicht werfen lassen!'],klau:['Er greift gleich!','Täusch ihn!']};
const st=(v,[a,b])=>clamp((v-a)/(b-a),0,1);
/* Gewohnheiten aus den letzten Abschlüssen L ('nah','mid','drei','pass') und Griffen [Angriffe, Griffe] */
function lies(L,G=[0,0]){ const l=L.slice(-KN.merkt),n=l.length,a=k=>l.filter(x=>x===k).length/n; if(n<KN.ab) return {allein:0,nah:0,drei:0,klau:G[0]>=4?st(G[1]/G[0],KN.klau):0}; return {allein:st(1-a('pass'),KN.allein),nah:st(a('nah'),KN.nah),drei:st(a('drei'),KN.drei),klau:G[0]>=4?st(G[1]/G[0],KN.klau):0}; }
/* Doppeln sie in diesem Angriff? */
const doppelt=k=>Math.random()<KN.doppel*k.q*k.allein;

const alt={dpStep:Sim.prototype.dpStep,dpVer:Sim.prototype.dpVer,win:Sim.prototype.win,lead:Sim.prototype.lead,defense:Sim.prototype.defense,griff:Sim.prototype.griff,variGap:Sim.prototype.variGap};
Object.assign(Sim.prototype,{
 KN,
 knStart(){ const k=this.klug; this.tm.voll+=KN.hilfe*k.nah*k.q; this.frei=this.freiM=this.hwF=null; this.freiT=-9; this.hwN=this.knG=0; },
 knRuf(k){ const L=this.B.filter(p=>p!==this.H&&p.fall<=0&&p!==(this.dp&&this.dp.d)); if(L.length) this.emit('zuruf',{p:pick(L),k:'klug',text:pick(RUFE[k])}); },
 /* Manchmal rufen sie sich zu, worauf sie achten */
 defense(dt){ const k=this.klug; if(k&&!this.knG&&this.phase==='live'&&!this.over&&this.t>KN.ruf[0]){ this.knG=1; const a=this.def?k.klau>.4?'klau':'':this.vari==='doppel'||this.zn||this.brk?'':k.drei>.5&&k.drei>=k.nah?'drei':k.nah>.5?'nah':''; if(a&&Math.random()<KN.ruf[1]) this.knRuf(a); } alt.defense.call(this,dt); },
 /* Der Mann, der beim Doppeln frei steht. Winkt, bis der Ball kommt oder die Falle offen ist */
 knFrei(){ const p=this.dp,k=this.klug; if(!k||this.vari!=='doppel') return; const m=p&&p.ph==='lauf'&&this.mine?p.d.man:null; if(this.frei&&this.frei!==m&&this.frei.hal==='ruft') this.frei.hal=''; if(m&&this.frei!==m) this.emit('frei',{m}); this.frei=m; if(m){ m.hal='ruft'; this.freiM=m; this.freiT=this.t; } },
 dpStep(D0,dt){ const k=this.klug,war=this.dp; if(k&&this.vari==='doppel'&&this.dpT==null) this.dpT=rand(...KN.start); alt.dpStep.call(this,D0,dt); if(!k) return; if(this.dp&&!war&&this.vari==='doppel') this.knRuf('doppel'); if(this.dp&&this.dp.ph==='da'&&this.vari==='doppel'&&this.dp.t>KN.haltung){ this.dp.ph='lauf'; this.dp.z=0; } if(this.dp&&this.dp.ph==='lauf'&&this.vari==='doppel'&&this.mine&&this.dp.t<KN.bleibt) this.dp.z=0; this.knFrei(); },
 /* Der zweite läuft nicht hinter Lukas her, sondern stellt sich auf den Weg zum Korb, auf die Seite, die der erste offen lässt */
 dpVer(d,mx,dt){ const p=this.dp,h=this.hero,z=alt.dpVer.call(this,d,mx,dt); if(!this.klug||this.vari!=='doppel'||p.ph!=='lauf') return z; const v=-(h.x*h.vx+h.z*h.vz)/(rimD(h)||1),l=v>1.5?KN.voraus:.2,x=h.x+h.vx*l,y=h.z+h.vz*l,r=Math.hypot(x,y)||1,ux=-x/r,uz=-y/r,o=this.onBall,q=(o.x-x)*-uz+(o.z-y)*ux,s=p.s||(p.s=q>0?-1:1); if(q*s>.35) p.s=-s; const w=Math.min(KN.wand[r>this.C.r3-.6||h.shot?1:0],r*.6); return {...z,tx:x+ux*w-uz*p.s*KN.wand[2],tz:y+uz*w+ux*p.s*KN.wand[2],mx:mx*KN.tempo}; },
 /* Quote: Wer aus dem Doppeln heraus angespielt wurde, wirft in Ruhe */
 knQuote(m){ return this.klug&&this.freiM===m&&this.t-this.freiT<KN.freiT+.8?KN.frei:0; },
 /* Stehen beim Doppeln zwei Verteidiger an ihm? Sonst bleibt der Meter, wie er ist */
 knZwei(h){ if(!this.klug||this.vari!=='doppel') return 0; let n=0; for(const d of this.D) if(d.fall<=0&&d.stun<=0&&dist(d,h)<KN.weite[rimD(h)>this.C.r3-.5?1:0]) n++; return n>1?1:0; },
 /* Stehen zwei zwischen ihm und dem Ring, gibt es keinen Dunk, nur den Korbleger. Über einen allein geht er */
 knWand(h){ if(this.vari!=='doppel') return false; let n=0; for(const d of this.D){ if(d.fall>0||d.stun>0) continue; const l=rimD(h)||1,g=dist(d,h); if(g<1.9&&rimD(d)<l+.1&&((d.x-h.x)*-h.x+(d.z-h.z)*-h.z)/((g||1)*l)>.35) n++; } return n>1; },
 win(c){ const w=alt.win.call(this,c),s=this.hero.shot; if(this.leg&&s&&!s.frei&&!this.def&&!this.ft){ const f=lerp(...KN.leg,Math.min(1,c/.78)); w.p*=f; w.g*=(1+f)/2; } if(s&&!s.frei&&!this.def&&this.knZwei(this.hero)){ const f=1-KN.zwei[s.lay?0:1]*(.4+.6*this.klug.q); w.p*=f; w.g*=.5+.5*f; } return w; },
 variGap(d,gap,r){ const g=alt.variGap.call(this,d,gap,r),k=this.klug; return k&&r>this.C.r3-.8&&this.vari!=='sink'?Math.max(.8,g-KN.dran*k.drei*k.q):g; },
 /* Angetäuschter Handwechsel: kurz hinüber und zurück. Danach kommt sicher ein echter */
 lead(dt){ const a=this.ai,k=this.klug,war=this.cutT; alt.lead.call(this,dt); if(!k||!k.klau||!a) return;
  if(this.hwF){ if(this.hwF.t!=null&&(this.hwF.t-=dt)<=0){ this.side*=-1; this.hwF.t=null; a.hw=KN.folgt; } if(this.t-this.hwF.ab>1.4) this.hwF=null; return; }
  if(this.cutT===0&&war>0&&a.st==='set'&&!this.hwN&&Math.random()<KN.finte*k.klau*(.5+.5*k.q)){ this.hwN=1; this.hwF={t:KN.kurz,ab:this.t}; } },
 griff(){ const f=this.hwF,h=this.hero,p=this.H; if(f&&this.ball.holder===p&&this.t-f.ab<KN.kurz+.25&&dist(p,h)<2){ this.hwF=null; h.stun=KN.vorbei; const g=dist(p,h)||1; h.vx=(p.x-h.x)/g*2.4; h.vz=(p.z-h.z)/g*2.4; this.emit('reachMiss',{fake:1}); if(!p.shot){ this.zieh(true); this.burst=.6; } return; } alt.griff.call(this); }
});
const X={KN,RUFE,lies,doppelt}; if(typeof module!=='undefined') module.exports={KLUGNBA:X}; else window.KLUGNBA=X;
})(typeof module!=='undefined'?require('./gegner.js'):{Sim,rimD,dist,clamp,rand,lerp,pick});
