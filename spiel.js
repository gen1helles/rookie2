'use strict';
/* Spielablauf, Eingabe, Anzeige */
{
const $=i=>document.getElementById(i), VER='Prototyp '+VERSION, KEY='rookie2_v1', RUNDEN=10, BONUS=4, KA=()=>art==='karriere', WT=()=>art==='wett'?wett:null, TU=()=>art==='turnier'?tur:null; let wett=null,tur=null,titel=null,fest=0; const TI=()=>state==='menu'?titel:null; /* titel: das Bild hinter dem Hauptmenü, aus KAR.titel() */ // ab dem 4. Teamfoul gibt es auch beim Reach-In Freiwürfe
let SV={lay:55,mid:55,drei:55,drib:55,speed:55,lvl:30,ton:true,musik:true,vib:true,links:false,best:0,tipps:0,tippsD:0,tippsB:0,dauer:4,team:'hooks',ort:'frei',spiele:[],ges:null,gegen:{}};
try{ const a=JSON.parse(localStorage.getItem(KEY)||'{}'); if(a.shot!=null){ a.lay??=a.shot; a.mid??=a.shot; a.drei??=a.shot; delete a.shot; } if(a.ort==='h4') a.ort='h5'; Object.assign(SV,a); }catch(e){} // bis 0.5 gab es nur einen Wurfwert und 4 gegen 4
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(SV)); }catch(e){} };
/* Spielort und Spielerzahl */
const FELDER=[{id:'frei',ort:'frei',n:3,name:'Freiplatz'},{id:'h5',ort:'halle',n:5,name:'Halle'}], UB=()=>art==='ohne'&&state!=='menu', feld=()=>TI()?FELDER[+(titel.ort==='halle')]:TU()?FELDER[0]:WT()?FELDER[+(wett.art==='dreier')]:KA()||UB()?FELDER[1]:FELDER.find(f=>f.id===SV.ort)||FELDER[0], gg=f=>f.n+' gegen '+f.n;
const team=()=>KA()?KAR.team():TU()?tur.team():TI()&&titel.geg||TEAMS.find(t=>t.id===SV.team)||TEAMS[0], stufe=l=>(STUFEN.find(s=>s[1]===l)||['Stärke '+l])[0], hex=c=>'#'+c.toString(16).padStart(6,'0');
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches, buzz=n=>{ if(SV.vib!==false) try{ navigator.vibrate&&navigator.vibrate(n); }catch(e){} };
const VIB={gruen:32,dunk:[45,35,90],block:75,sieg:[60,45,60,45,140]}; // die drei wichtigen Momente fühlen sich verschieden an, dazu der Siegwurf
let state='menu',sim,B,figs=[],FA=[],FB=[],hud=$('hud'),g=hud.getContext('2d'),W=0,H=0,D=1,acc=0,last=0,T=0,slow=1,slowT=0,n=0,st,floats=[],meter=null,ballOff=null,lastBall=null,jt=0,next=0,paused=false,frames=[],halt=0,auto=false; // halt: Sekunden, bis es nach einer Unterbrechung weitergeht. auto: Die Pause kam von selbst
const ZG=()=>WT()&&wett.art==='zug', steht=()=>paused||halt>0||!!(sim&&sim.lehre&&sim.lehre.zeig); // ZG: Übungsszene für eine neue Aktion (moves_ui.js)
let art='partie',side='off',mein=0,geg=0,gt=0,foul={off:0,def:0},ftN=0,ot=false,aus=false; // side: was Lukas gerade spielt; foul: Teamfouls des verteidigenden Teams je side
const TIPPS=['Daumen ziehen: laufen. Wurf im Grünen loslassen.','Richtung reißen: Crossover.','Grüner Ring ist frei: vom Wurf-Knopf hinwischen.','Wurf kurz tippen: Pump Fake.','Screen rufen, eng daran vorbeilaufen.','Bei „!“ mit Crossover ausweichen.','Fehlwurf? Zum Schatten laufen, abspringen.','Ohne Ball: Screen drücken, zum blauen Ring.'],
 TIPPSB=['Freilaufen, dann „Ball fordern“.','Beim Fangen halten: sofort werfen.','Dein Verteidiger macht Fehler. Nutz sie.'],
 TIPPSD=['Bleib zwischen deinem Mann und dem Korb.','Steal, wenn er die Hand wechselt.','Block erst, wenn seine Füße abheben.','Zu viele Steals bringen Fouls.','Er ist vorbei? Lauf zum Korb.'];

const LOOK={a:{jersey:0xffd23f,shorts:0xfff4dc,numCol:'#2a1650',band:0xffffff},b:{jersey:0xff4657,shorts:0x4a1f4f,numCol:'#ffffff',band:0x4a1f4f}};
const KOPF=[[{skin:0xc98658,hair:'band',shoe:0xff5a36,num:'1',sleeve:0x2a1650,band:0xff5a36},{skin:0xf0c19a,hair:'zopf',hairCol:0xb5532a,shoe:0xffffff,num:'7'},{skin:0x7d4c31,hair:'afro',shoe:0x1cbcab,num:'23',band:0xffffff},{skin:0xe0aa7d,hair:'iro',hairCol:0x2a1c1c,shoe:0xff5a36,num:'11'},{skin:0x8a5638,hair:'glatze',shoe:0xffffff,num:'32'}],[{skin:0xe0aa7d,hair:'iro',shoe:0xffffff,num:'9'},{skin:0x8a5638,hair:'dutt',shoe:0xffd23f,num:'14'},{skin:0xf0c19a,hair:'glatze',shoe:0xffffff,num:'50'},{skin:0xc98658,hair:'zopf',shoe:0x1cbcab,num:'4'},{skin:0x7d4c31,hair:'afro',shoe:0xffffff,num:'21'}]];

/* ---------- Größe ---------- */
function size(){ W=innerWidth; H=innerHeight; D=Math.min(2.5,devicePixelRatio||1); hud.width=W*D; hud.height=H*D; g.setTransform(D,0,0,D,0,0); B&&B.size(W,H); }
addEventListener('resize',size);

/* ---------- Eingabe: Joystick wie in Sprössling ---------- */
const JR=64, inp={id:null,ox:0,oy:0,x:0,y:0}, keys={};
const heim=()=>({x:SV.links?W-96:96,y:H-104});
function stick(){ if(inp.id!==null){ const dx=inp.x-inp.ox,dy=inp.y-inp.oy,d=Math.hypot(dx,dy); if(d<=6) return {x:0,z:0,m:0}; const m=Math.min(1,(d-6)/14); return {x:dx/d*m,z:dy/d*m,m}; }
 const kx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),ky=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0); if(kx||ky){ const l=Math.hypot(kx,ky); return {x:kx/l,z:ky/l,m:1}; } return {x:0,z:0,m:0}; }
function mateAt(x,y){ if(sim.solo) return 0; let b=0,bd=46; for(let i=1;i<sim.n;i++){ const q=marks[i]||null; if(!q) continue; const d=Math.min(Math.hypot(q.x-x,q.y-y),Math.hypot(q.x-x,q.y-34-y)); if(d<bd){ bd=d; b=i; } } return b; }
const marks={};
hud.addEventListener('pointerdown',e=>{ Ton.init(); if(wh){ wh.weiter=1; return; } if(state!=='play'||steht()) return; e.preventDefault(); const m=mateAt(e.clientX,e.clientY); if(m&&e.clientY<H-170){ if(sim.pass(m)) buzz(8); return; } if(inp.id!==null) return; inp.id=e.pointerId; inp.x=inp.ox=e.clientX; inp.y=inp.oy=e.clientY; try{ hud.setPointerCapture(e.pointerId); }catch(_){} });
hud.addEventListener('pointermove',e=>{ if(e.pointerId!==inp.id) return; inp.x=e.clientX; inp.y=e.clientY; const dx=inp.x-inp.ox,dy=inp.y-inp.oy,d=Math.hypot(dx,dy); if(d>JR){ inp.ox=inp.x-dx/d*JR; inp.oy=inp.y-dy/d*JR; } });
const up=e=>{ if(e.pointerId===inp.id) inp.id=null; }; for(const k of['pointerup','pointercancel','lostpointercapture']) hud.addEventListener(k,up);
const wb=$('wurf'); let wp=null;
/* Sekunden seit dem letzten Schritt der Logik: Das grüne Feld ist schmaler als ein Schritt, deshalb zählt der genaue Zeitpunkt der Berührung */
const genau=e=>clamp((e&&e.timeStamp?(e.timeStamp-last)/1000*slow:0)+acc,0,.034);
wb.addEventListener('pointerdown',e=>{ Ton.init(); e.preventDefault(); if(state!=='play'||steht()||wp||wh) return; wp={id:e.pointerId,x:e.clientX,y:e.clientY}; try{ wb.setPointerCapture(e.pointerId); }catch(_){} wb.classList.add('an'); sim.press(genau(e)); });
wb.addEventListener('pointermove',e=>{ if(!wp||wp.id!==e.pointerId||wp.done) return; const dx=e.clientX-wp.x,dy=e.clientY-wp.y,d=Math.hypot(dx,dy); if(d<40) return; wp.done=1; const h=B.proj(sim.hero.x,1,sim.hero.z); let b=1,bv=-9; for(let i=1;i<sim.n;i++){ const q=marks[i]; if(!q) continue; const l=Math.hypot(q.x-h.x,q.y-h.y)||1,v=((q.x-h.x)*dx+(q.y-h.y)*dy)/(l*d); if(v>bv){ bv=v; b=i; } } if(sim.mine) sim.pass(b); });
/* pointercancel kommt nur vom Handy selbst (Anruf, Systemgeste): Der Wurf geht dann nicht los */
const wu=e=>{ if(!wp||wp.id!==e.pointerId) return; const d=wp.done; wp=null; wb.classList.remove('an'); if(d) return; if(e.type==='pointercancel') sim.absetzen(); else sim.release(genau(e)); }; for(const k of['pointerup','pointercancel','lostpointercapture']) wb.addEventListener(k,wu);
const doBlock=()=>{ if(state==='play'&&!steht()&&sim.screen()) buzz(8); }; $('block').addEventListener('pointerdown',e=>{ e.preventDefault(); Ton.init(); doBlock(); });
addEventListener('keydown',e=>{ const k=e.key.toLowerCase(); if(/^input$/i.test(e.target.tagName||'')) return; if(e.repeat){ if(k===' '||k.startsWith('arrow')) e.preventDefault(); return; } keys[k]=true; if(state!=='play'||steht()||wh){ if(wh) wh.weiter=1; return; } Ton.init(); if(k===' '){ e.preventDefault(); wb.classList.add('an'); sim.press(genau(e)); } if(k==='e') doBlock(); if(k>='1'&&k<='4') sim.pass(+k); if(k.startsWith('arrow')) e.preventDefault(); if(k==='escape') pause(); });
addEventListener('keyup',e=>{ const k=e.key.toLowerCase(); keys[k]=false; if(k===' '&&state==='play'){ wb.classList.remove('an'); if(!steht()) sim.release(genau(e)); } });
for(const e of['contextmenu','gesturestart']) document.addEventListener(e,x=>x.preventDefault());
/* Anruf, App-Wechsel, Benachrichtigung: Pause, und die Szene wird festgehalten, falls Android die App danach beendet. Der Fokus geht auch kurz verloren, ohne dass etwas ist (Vollbild), deshalb der zweite Blick. */
const weggeschaut=()=>{ if(state==='play'&&!paused) pause(1); festhalten(); };
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; inp.id=null; setTimeout(()=>{ if(!document.hasFocus()&&state==='play'&&!paused) weggeschaut(); },200); }); document.addEventListener('visibilitychange',()=>{ if(document.hidden) weggeschaut(); }); addEventListener('pagehide',weggeschaut);

/* ---------- Ablauf ---------- */
/* Timing: Die ersten 30 eigenen Würfe messen, wie genau der Daumen auf diesem Handy ist (Streuung in ms). Danach steht der Wert fest, neu gemessen wird nur über die Einstellungen. Das grüne Feld wird im gleichen Verhältnis breiter (FELD in sim.js gilt für 15 ms) */
const TIMING={wuerfe:30,start:30,grenze:[12,75]}, tim=()=>SV.timing||(SV.timing={e:[]});
const streuung=e=>{ const s=e.slice().sort((a,b)=>a-b),q=p=>{ const x=p*(s.length-1),i=Math.floor(x); return lerp(s[i],s[Math.min(i+1,s.length-1)],x-i); }; return clamp((q(.4)/.524+q(.5)/.674+q(.6)/.842)/3,...TIMING.grenze); };
/* Neue Spieler (SV.neu, einstieg.js) beginnen mit einem großzügigen Feld, das bis zum Messwert langsam schmaler wird. In den Lernszenen ist es noch breiter. */
const NEU={start:50,lern:60}, daumen=()=>{ const t=tim(),n=t.e.length; if(t.ms) return t.ms; const m=n<5?TIMING.start:lerp(TIMING.start,streuung(t.e),n/TIMING.wuerfe); return SV.neu?Math.max(m,lerp(NEU.start,m,(n/TIMING.wuerfe)**2)):m; };
function messen(sek){ const t=tim(); if(t.ms||sek==null) return; t.e.push(Math.round(Math.abs(sek)*1000)); if(t.e.length>=TIMING.wuerfe){ t.ms=Math.round(streuung(t.e)); t.e=[]; } save(); }
const params=()=>{ const p=grund(); return {...p,takt:(p.lehre?Math.max(daumen(),NEU.lern):daumen())/15}; }, grund=()=>KA()?KAR.params():TU()?tur.params():ZG()?{ort:'frei',n:3,st:wett.st,lvl:.2,lehre:{art:wett.zug,zeig:wett.zeig,vers:wett.vers}}:WT()?{ort:feld().ort,n:feld().n,st:wett.st,wett:{art:wett.art}}:({ort:feld().ort,n:feld().n,tm:team().tm||{},st:{lay:SV.lay/100,mid:SV.mid/100,drei:SV.drei/100,drib:SV.drib/100,speed:SV.speed/100,lob:SV.drib/100},lvl:clamp(SV.lvl/100+(art==='off'||art==='ohne'?n*.012:0),0,1),ohne:art==='ohne'&&state==='play'&&{},fluss:art==='partie'&&state==='play'&&feld().ort==='frei'&&!ftN,...lage()});
/* Freies Spiel in der Halle: Defense-Variante des Gegners und Fastbreak nach eigenem Steal oder Block. her: Angriffe seit dem letzten echten Doppeln, zu: wer dabei frei war, logo: Logo-Dreier schon getroffen */
let fb=null,LA={}; const lage=()=>state!=='play'||side!=='off'||ftN||feld().ort!=='halle'||art!=='partie'&&art!=='off'?{}:{zuletzt:LA.zu,logo:LA.logo,...(fb&&!fb.aus?{brk:{art:fb.art}}:{vari:LA.va})}, lagePlus=()=>{ LA.va=variWahl(team().lieb,LA.her??9,.5); LA.her=LA.va==='doppel'?0:(LA.her??9)+1; };
const uhrT=t=>{ const s=Math.ceil(Math.max(0,t)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
function tafel(){ $('pokB').hidden=true; if(TU()){ $('pkt').textContent=mein+':'+geg; $('pktL').textContent='Du : '+team().kurz; $('ang').textContent='bis '+tur.ziel; return; } if(ZG()) return; if(WT()){ $('pkt').textContent=mein; $('pktL').textContent='Ziel: '+wett.ziel; $('ang').textContent=uhrT(sim.wett.zeit); return; } if(KA()){ const t=KAR.tafel(); $('pokB').hidden=!t.pokal; $('pkt').textContent=t.pkt; $('pktL').textContent=t.name; if(!sim.over||state!=='play') $('ang').textContent=t.ang; return; } const P=art==='partie'; $('pkt').textContent=P?mein+':'+geg:art!=='def'?mein:geg; $('pktL').textContent=P?'Du : '+team().kurz:art!=='def'?'Punkte':'Kassiert'; $('ang').textContent=P?(ot?'OT':uhrT(gt)):(Math.min(n+1,RUNDEN))+'/'+RUNDEN; }
const tippS=()=>side==='def'?[TIPPSD,'tippsD']:sim.ob?[TIPPSB,'tippsB']:[TIPPS,'tipps'];
/* Ort aufbauen und die Figuren für die Spielerzahl aufstellen (Spieler 4 und 5 entstehen erst, wenn sie gebraucht werden) */
function platzBau(){ if(schale) schale.visible=false; if(figs.length&&figs.length!==sim.n*2) figs.forEach(f=>{ f.g.visible=false; }); { const q=TI()||TU(); const o=TI()?titel.ort:TU()?tur.ort:WT()&&wett.art==='frei'?wett.ort||'nacht':feld().ort,H=o!=='halle'?null:TI()?titel.halle:KA()||WT()?KAR.halle():null; B.ort(o,H,TU()?tur.zeit||null:TI()?titel.zeit:KAR.zeit(WT())); if(o==='halle') B.hl.richte(H); { const h=q||WT(); B.hof(h&&h.hof||null,h&&h.hofO||{}); } } let neu=false; for(let i=FA.length;i<sim.n;i++){ FA.push(new Figur(B.scene,{...LOOK.a,...KOPF[0][i],team:'a'})); FB.push(new Figur(B.scene,{...LOOK.b,...KOPF[1][i],team:'b'})); neu=true; } FA.forEach((f,i)=>{ f.g.visible=i<sim.n&&!sim.A[i].park; FB[i].g.visible=i<sim.n&&!sim.B[i].park; }); aussehen(); const w=!!TI()&&titel.winter; B.schnee(w&&titel.ort!=='halle'); for(const f of figs) f.muetze(w); if(TI()&&titel.solo) figs.forEach((f,i)=>{ f.g.visible=!i; }); }
/* Eigenes Aussehen in der Karriere, der Rivale beim Gegner. Die Figur wird nur neu gebaut, wenn sich etwas ändert. */
const NAHE=[3.4,-3.05]; // Zoom und Kameraversatz, damit die Figur über dem Blatt steht
 let zeigt=null; const ich=()=>zeigt||(KA()||WT()||TU()||state==='menu'?KAR.held():null);
function tausche(F,i,o){ const k=JSON.stringify(o); if(!F[i]||F[i].kenn===k||(!F[i].kenn&&o===F[i].std)) return; const a=F[i],n=new Figur(B.scene,o); n.kenn=k; n.std=a.std||a.o; n.g.visible=a.g.visible; B.scene.remove(a.g); a.g.traverse(m=>{ if(m.material&&m.material!==OUTM){ m.material.map&&m.material.map.dispose(); m.material.dispose(); } }); F[i]=n; }
function aussehen(){ const h=ich(),r=KA()?KAR.koepfe():TU()?tur.koepfe():TI()?titel.k:{A:{},B:{}}; for(let i=0;i<sim.n;i++){ const a=i?r.A[i]:h,b=r.B[i]; const fa=i&&r.F&&r.F.A[i],fb=r.F&&r.F.B[i],mit=(o,f)=>f?{...o,...f}:o; tausche(FA,i,mit(a?{...LOOK.a,...a,...(i?{}:{sleeve:h&&h.sleeve!=null?h.sleeve:0x2a1650}),team:'a'}:FA[i].std||FA[i].o,fa)); tausche(FB,i,mit(b?{...LOOK.b,...b,team:'b'}:FB[i].std||FB[i].o,fb)); } figs=[...FA.slice(0,sim.n),...FB.slice(0,sim.n)]; kleide(); }
const BRK=7.2; // So weit vor Lukas liegt beim Fastbreak die Bildmitte
/* bau stellt die Szene auf, los gibt sie frei. In der Karriere steht sie schon hinter der Karte vor dem Abschnitt (pauseFeld) und läuft danach genau so weiter. */
function angriff(){ bau(); los(); }
/* Eine festgehaltene Szene (festhalten) genau dort fortsetzen, nach kurzem Herunterzählen */
function fortsetzen(z){ state='play'; paused=false; zeigt=null; ({side,n,mein,geg,gt,foul,ftN,ot,aus,fb,LA,st}=z); $('oben').hidden=false; for(const i of['heim','kar','start','fazit','ein','stats','haus','ecke']) $(i).hidden=true; bau(z); los(1); if(sim.over) next=Math.max(.5,z.next||0); halt=HALT; gezaehlt=0; }
/* Neue Szene hinter einem Blatt: nicht hart umschalten, sondern aufblenden. Zwischen zwei Angriffen macht das schon der Schleier in weiter(). */
function blende(){ const q=$('schleier').style; if(hart||q.opacity==='1') return; q.transition='none'; q.opacity=1; void $('schleier').offsetWidth; q.transition='opacity .38s ease-out'; q.opacity=0; setTimeout(()=>{ q.transition=''; },400); }
function bau(z){ blende(); whWeg(); for(const f of figs) f.schuhAn(); if(auf&&!auf.tor) auf.leer(); B.korb.ruhe(); jub=null; if(!z&&!ftN&&!fb&&side==='off') lagePlus(); if(schaerfe){ B.dpr=schaerfe; schaerfe=0; B.size(W,H); } vor=null; halt=0; sim=z?SCHNAPP.lade(z.sim):new Sim({...params(),def:side==='def',ft:ftN}); platzBau(); if(B.hl) B.hl.lang(!!sim.brk); if(sim.brk){ B.cx=0; B.cz=sim.hero.z-BRK; } $('oben').firstElementChild.hidden=!!WT()&&wett.art!=='dreier'; if(WT()&&!ZG()) figs.forEach((f,i)=>{ f.g.visible=!i; }); B.staender(WT()&&wett.art==='dreier'?WETT:null); meter=null; ballOff=null; lastBall=null; next=0; slow=1; slowT=0; figs.forEach(f=>{ f.pv.x=f.pv.z=0; f.cheer=0; f.geste='arme'; f.fall=0; f.lean.set(0,0,0); f.amp=0; }); }
let vor=null; // Spiel, dessen nächste Szene schon steht
function los(z){ const D=side==='def'; if(art==='partie'&&state==='play') neuFest=1;
 const [L,k]=tippS(),t=!z&&!ftN&&!WT()&&!sim.lehre&&SV[k]<L.length&&state==='play'?L[SV[k]]:''; $('tipp').hidden=!t; $('tipp').firstElementChild.textContent=t; if(D&&t) sim.wait=3.2; $('block').hidden=state!=='play'||D||!!ftN||!!WT()||!!sim.brk||!!sim.lehre; LEHRER.weg(); $('skip').hidden=!(state==='play'&&(TU()&&tur.tutorial||ZG())); wb.hidden=state!=='play'||(D&&!!ftN); Kulisse.angriff(hoerbar()); if(z){ tafel(); return; } if(state==='play'&&KA()){ const s=KAR.stimmung(),S=KAR.S; if(!D&&!ftN&&!sim.brk&&KAR.licht()){ B.finster(); Ton.raunen(.6); } if(s===1&&!D) Ton.pfiffe(); if(s===2&&!S.k&&!S.ab&&!S.min){ Ton.applaus(); B.hype=3.2; } } if(state==='play'){ tafel(); if(ftN) rufe(ftN>1?'Freiwürfe':'Freiwurf','',D?'#ff8a7a':'#fff'); } }
function serie(a){ art=a||art; zeigt=null; state='play'; paused=false; n=0; mein=geg=0; gt=SV.dauer*60; auf&&auf.leer(); foul={off:0,def:0}; ftN=0; ot=aus=false; fb=null; LA={}; Kulisse.neu(); side=art==='def'?'def':'off'; st={w:0,t:0,w3:0,t3:0,pkt:0,a:0,p:0,k:0,d:0,s:0,b:0,r:0,f:0}; for(const i of['heim','kar','start','fazit','ein','stats']) $(i).hidden=true; $('oben').hidden=false; angriff(); }
/* Was die Kulisse über das Spiel wissen muss. spaet: 0 bis 1, wie weit das Spiel ist. letzter: Danach ist Schluss */
function hoerbar(){ const K=KA(),S=K?KAR.S:null,P=art==='partie',o=B.wo||'frei',d=sim.def,q=!!S&&state==='play'; return {spiel:state==='play',zwischen:state==='sum',pause:paused,halle:o==='halle',ort:o==='frei'&&B.nachts?'nacht':o,fern:K&&q?KAR.fern():null,wertung:K||P||TU(),def:d,ft:ftN,brk:!!sim.brk,m:q||K&&S?S.m:mein,g:q||K&&S?S.g:geg,buh:buh(),rang:!!TU()&&tur.hof&&tur.hof.stufe>=4,
 spaet:S?S.crunch?1:.7*S.min/(S.nba?48:40):P?(ot?1:1-gt/(SV.dauer*60)):0,letzter:S?!!S.crunch&&S.uhr<=24&&Math.abs(S.m-S.g)<=3:P&&(ot?d:gt<=9),musik:SV.musik!==false,...(K?KAR.ruf():{})}; }
/* Nach jedem Angriff: Freiwürfe, Check Ball (gleiche Seite noch mal) oder Seitenwechsel */
/* Ballwechsel im laufenden Spiel (fluss.js): Seite, Anzeige und Statistik ziehen mit */
/* Schlussphase: Die Spieluhr ist abgelaufen, nicht die Wurfuhr */
/* Horn nur bei abgelaufener Shot Clock und am Spielende, je Szene einmal */
const horn=()=>{ if(!sim.gehupt){ sim.gehupt=1; Ton.hupe(); } }, SCHLUSS_REST=3; // Partie: Bleiben nach einem Angriff weniger Sekunden, ist sie aus
const sirene=()=>sim.zeit!=null&&sim.zeit<=.05;
function drehung(){ side=sim.def?'def':'off'; n++; if(gt<=0) ot=true; meter=null; $('tipp').hidden=true; $('block').hidden=sim.def; for(const r of B.rings) r.material.opacity=0; tafel(); }
/* Lukas' Team hat den Ball erobert. laeuft = das Spiel geht sofort weiter, also kein Jubel der Figur */
function gewinn(w,e,laeuft){ const h=sim.hero,p=e.by||sim.ball.holder||h; if(w==='steal'||w==='intercept'){ if(p===h){ st.s++; rufe('Steal!','','#5dff9b'); B.ring(h.x,h.z,'#5dff9b'); B.hype=1.6; Kulisse.regung(1.1); if(!laeuft) jubel(figs[0],'faust',1.1); } else { pop(p,'Steal','#5dff9b',1); Kulisse.regung(.7); } }
 if(w==='rebound'){ if(e.by===h){ st.r++; pop(h,'Rebound','#5dff9b',1); B.ring(h.x,h.z,'#5dff9b'); buzz(25); } Kulisse.regung(.45); } }
/* Kurz abdunkeln, dann f. Kam in dieser Zeit eine Pause, wartet f, bis es weitergeht. Ging es ins Hauptmenü, fällt f weg: Der Spielstand weiß, wo es weitergeht. */
let lauf=0; function gleich(f){ const m=lauf,s=sim; $('schleier').style.opacity=1; const los=()=>{ if(m!==lauf||s!==sim){ $('schleier').style.opacity=0; return; } if(paused){ $('schleier').style.opacity=0; setTimeout(los,120); return; } f(); $('schleier').style.opacity=0; }; setTimeout(los,170); }
function weiter(){ const o=sim.over; if(TU()){ if(tur.ein&&!sim.lehre){ const [L,k]=tippS(); if(SV[k]<L.length){ SV[k]++; save(); } } const e=tur.weiter(o,side,foul,BONUS); gleich(()=>{ if(e){ hudWeg(); tur.fertig(); } else runde(); }); return; }
 const reach=o.why==='foul'&&!o.ft, fw=o.ft||(reach&&foul[side]>=BONUS?2:0); const [L,k]=tippS(); if(!sim.solo&&SV[k]<L.length){ SV[k]++; save(); }
 if(WT()){ const f=wett.fertig,n=ZG()?sim.lehre.ok:mein; gleich(()=>{ hudWeg(); f(n); }); return; }
 if(KA()){ gleich(()=>KAR.weiter()); return; }
 let ende=false; ftN=fw; if(fb&&reach) fb.aus=1; if(art==='partie'&&sim.eigenBall()&&!(gt<=0&&mein>geg)){ fb={art:brkWahl()}; side='off'; gleich(angriff); return; } if(!fw&&!reach){ if(fb){ fb=null; side='def'; } n++; if(art==='partie'){ if(gt<=0){ if(mein!==geg) ende=true; else ot=true; } side=side==='off'?'def':'off'; } else ende=n>=RUNDEN; }
 gleich(()=>{ if(ende) fazit(); else angriff(); }); }
/* Turnier: Der Stand liegt im Spielstand (platz.js) */
function runde(){ const S=tur.S; mein=S.m; geg=S.g; side=S.side; ftN=S.ft; foul={...S.foul}; angriff(); }
function fazit(){ state='sum'; freiWeg(); $('ruf').classList.remove('los'); for(const i of['oben','wurf','block','tipp','skip']) $(i).hidden=true;
 if(art==='partie'){ const w=mein>geg,d=Math.abs(mein-geg); $('fTitel').textContent=(w?'Sieg ':'Niederlage ')+mein+':'+geg; bilanz(w); Kulisse.ende(w); $('fText').textContent=team().name+(ot?', Overtime':''); }
 else if(art==='def'){ $('fTitel').textContent=geg+' kassiert'; $('fText').textContent=geg<=6?'Lockdown Defense.':geg<=11?'Ordentlich.':'Er war oft frei.'; }
 else { const k=art==='ohne'?'bestOhne':feld().n>3?'best'+feld().n:'best',neu=mein>(SV[k]||0); if(neu){ SV[k]=mein; save(); } $('fTitel').textContent=mein+' Punkte'; $('fText').textContent=neu?'Neue Bestleistung!':'Bestleistung: '+(SV[k]||0); }
 const Z={pts:[st.pkt,'Punkte'],drei:[st.t3+'/'+st.w3,'Dreier'],fg:[st.t+'/'+st.w,'Würfe'],ast:[st.a,'Assists'],reb:[st.r,'Rebounds'],stl:[st.s,'Steals'],blk:[st.b,'Blocks'],pf:[st.f,'Fouls'],per:[st.p,'Perfekt'],ank:[st.k,'Ankle Breaker'],dnk:[st.d,'Dunks']},W=art==='off'||art==='ohne'?[['fg','ast','reb'],['per','ank','dnk']]:art==='def'?[['stl','blk','reb'],['pf']]:[['pts','ast','reb'],['fg','drei','per','stl','blk','pf','ank','dnk']];
 [['fZahl',0],['fMehr',1]].forEach(([id,i])=>{ $(id).innerHTML=W[i].map(k=>`<div><b>${Z[k][0]}</b><span>${Z[k][1]}</span></div>`).join(''); }); $('fDet').open=false; $('noch').textContent=art==='partie'?'Revanche':'Nochmal'; $('fazit').hidden=false; n=0; ftN=0; side='off'; angriff(); }
/* ---------- Szene festhalten (schnapp.js) ---------- Beim Verlassen und immer, wenn der Spielstand mitten in einer Szene gespeichert wird. Karriere, Turnier und Dreierwettbewerb gehören zum Spielstand (KAR.halte), die freie Partie hat einen eigenen Platz.
   Zu wiederholen gibt es nichts: Es geht mit denselben Spielern, Bällen und Sekunden weiter. Zwischen zwei Szenen reicht der Spielstand. */
const FREI='rookie2_szene_frei', HALT=1.5; let neuFest=0, gezaehlt=0;
function festhalten(){ neuFest=0; if(state!=='play'||!sim) return; const frei=art==='partie'; if(!frei&&!(KA()?KAR.offen:TU()?tur.S.st==='spiel'&&sim.phase!=='ready':WT()&&wett.art==='dreier'&&!sim.over)) return;
 try{ const z={v:VERSION,art,side,n,mein,geg,gt,foul,ftN,ot,aus,fb,LA,st,next,sim:SCHNAPP.packe(sim)}; if(!frei) (TU()&&tur.halte||KAR.halte)(z); else localStorage.setItem(FREI,JSON.stringify({...z,wahl:{team:SV.team,lvl:SV.lvl,ort:SV.ort,dauer:SV.dauer}})); }catch(e){} }
const freiWeg=()=>{ try{ localStorage.removeItem(FREI); }catch(e){} }, freiSzene=()=>{ try{ const z=JSON.parse(localStorage.getItem(FREI)); return z&&z.v===VERSION?z:null; }catch(e){ return null; } };
/* Freies Spiel: Eine angefangene Partie geht weiter, daneben steht der Knopf für eine neue */
function freiKnopf(){ const z=freiSzene(); $('los').textContent=z?'Weiter '+z.mein+':'+z.geg:'Tip-Off'; $('neuS').hidden=!z; }
/* ---------- Anschluss für die Karriere (karriere_ui.js) ---------- */
const hudWeg=()=>{ LEHRER.weg(); for(const i of['oben','wurf','block','tipp','skip']) $(i).hidden=true; $('ruf').classList.remove('los'); };
window.SPIEL={ /* Einstellungen und Statistik des freien Spiels für die Sicherung: nur übernehmen, wenn es hier noch keine gibt */
 einst:()=>SV, einstNimm(o){ if(!o||typeof o!=='object'||SV.ges||(SV.timing&&(SV.timing.ms||SV.timing.e.length))) return; Object.assign(SV,o); save(); },
 festhalten:()=>festhalten(), merke(){ neuFest=1; }, get laeuft(){ return state==='play'; }, pause:()=>pause(),
 tier(){ if(tier) tier.weg(); tier=new Vierbeiner(B.scene,6.2); tier.t=0; },
 /* Bewertung nach einer Szene, d = Richtung */
 bewertung(txt,d){ const e=$('bew'); e.innerHTML=txt+'<u class="pf'+(d<0?' ab':'')+'"></u>'; e.className=''; void e.offsetWidth; e.className='los '+(d<0?'ab':'auf'); },
 portraet:(o,q)=>portraet(B,{...LOOK.a,...o,sleeve:o.sleeve!=null?o.sleeve:0x2a1650,team:'a'},q), einstellungen:()=>einAuf('kar'), get sim(){ return sim; }, rufe,tafel,get pausiert(){ return KA()&&state==='sum'; },
 /* zurück ins Menü: Platz im Hintergrund, freies Spiel */
 menue(){ lauf++; halt=0; state='menu'; titel=KAR.titel(); paused=false; art='partie'; zeigt=null; side='off'; n=0; ftN=0; hudWeg(); angriff(); },
 raus(){ if(KA()||WT()||TU()) SPIEL.menue(); }, frei:()=>!KA()&&!WT()&&!TU()&&state!=='menu'&&state!=='neu',
 /* Den Freiplatz hinter einem Blatt zeigen, t wie in KAR.titel() */
 platz(t){ SPIEL.menue(); titel=t; angriff(); if(t.pokal) pokalStart(); }, hof(t){ titel=t; B.hof(t.hof,t.hofO); aussehen(); },
 /* Turnier auf dem Freiplatz (platz_ui.js) */
 turnier(o){ auf&&auf.leer(); art='turnier'; tur=o; state='play'; paused=false; zeigt=null; n=0; gt=1; ot=aus=false; st={w:0,t:0,w3:0,t3:0,pkt:0,a:0,p:0,k:0,d:0,s:0,b:0,r:0,f:0}; $('oben').hidden=false; const z=o.szene?o.szene():KAR.szene('turnier'); z?fortsetzen(z):runde(); },
 /* Figur beim Erstellen von vorn und nah zeigen */
 zeigeHeld(o){ if(state!=='neu'&&B.wo==='frei'&&B.nachts) B.ort('frei',null,{jahr:B.jz||'sommer',tag:'abend'}); state='neu'; zeigt={...o,num:o.num||'0'}; aussehen(); figs.forEach((f,i)=>{ f.g.visible=!i; }); },
 /* Zwischen zwei Abschnitten: Halle im Hintergrund. Geht es gleich weiter, steht dort schon die nächste Szene mit dem richtigen Ballbesitz. */
 pauseFeld(){ const S=KAR.S,da=S&&S.phase==='karte'&&!S.aus; state='sum'; art='karriere'; zeigt=null; side=da?S.side:'off'; ftN=0; hudWeg(); angriff(); vor=da?S:null; },
 /* Dreierwettbewerb und freies Werfen (dreier.js). o: {art, st, ruf, fertig(Punkte), ball(Punkte, Station), weg} */
 wett(o){ art='wett'; wett=o; state='play'; paused=false; zeigt=null; side='off'; ftN=n=mein=geg=0; gt=1; ot=aus=false; st={w:0,t:0,w3:0,t3:0,pkt:0,p:0,a:0}; $('oben').hidden=false; const z=o.art==='zug'?null:KAR.szene('wett'); if(z){ fortsetzen(z); return; } angriff(); if(o.ruf) rufe(...o.ruf); },
 karriere(z){ if(auf&&aufS!==KAR.S) auf.leer(); aufS=KAR.S; art='karriere'; state='play'; paused=false; zeigt=null; ot=aus=false; $('oben').hidden=false; z?fortsetzen(z):SPIEL.angriff(vor&&vor===KAR.S); },
 angriff(steht){ const S=KAR.S; state='play'; side=S.side; ftN=S.ft; foul={...S.foul}; st={}; vor=null; steht===true?los():angriff(); } };
/* ---------- Gegnerwahl und Statistik ---------- */
/* Zählt eine beendete Partie. ges = Summen über alle Spiele, max = Bestwerte, spiele = die letzten 10 */
const SP=[['pkt','Punkte'],['a','Assists'],['r','Rebounds'],['s','Steals'],['b','Blocks'],['d','Dunks'],['k','Ankle Breaker']];
function bilanz(w){ const t=team().id,g=SV.ges||(SV.ges={n:0,w:0,serie:0,sum:{},max:{}}), z=SV.gegen[t]||(SV.gegen[t]=[0,0]); z[w?0:1]++; g.n++; if(w) g.w++; g.serie=w?Math.max(0,g.serie)+1:Math.min(0,g.serie)-1;
 for(const k in st) g.sum[k]=(g.sum[k]||0)+st[k]; for(const [k] of SP) g.max[k]=Math.max(g.max[k]||0,st[k]); SV.spiele=[{t,l:SV.lvl,m:mein,g:geg,ot,min:SV.dauer,n:feld().n},...SV.spiele].slice(0,10); save(); karte(); }
let reiter='schnitt';
function statsBau(){ const g=SV.ges, box=(v,n)=>`<div><b>${v}</b><span>${n}</span></div>`, z=(f,a,b,c='')=>`<div><i style="background:${f}"></i><span>${a} <small>${c}</small></span><b>${b}</b></div>`; $('sReiter').hidden=!g; for(const b of $('sReiter').children) b.setAttribute('aria-pressed',b.value===reiter);
 if(!g){ $('sInhalt').innerHTML='<p>Noch kein Spiel.</p>'; return; }
 const s=g.sum, je=k=>(s[k]/g.n).toFixed(1).replace('.',','), pz=(t,w)=>w?Math.round(t/w*100)+' %':'–';
 $('sInhalt').innerHTML={schnitt:()=>'<div class="zahl">'+box(g.w+'–'+(g.n-g.w),'Bilanz')+box(pz(s.t,s.w),'Wurfquote')+box(pz(s.t3,s.w3),'Dreierquote')+box(je('pkt'),'Punkte')+box(je('a'),'Assists')+box(je('r'),'Rebounds')+box(je('s'),'Steals')+box(je('b'),'Blocks')+'</div>',
  best:()=>'<div class="zahl">'+SP.map(k=>box(g.max[k[0]]||0,k[1])).join('')+'</div>',
  gegner:()=>'<div class="liste">'+TEAMS.filter(t=>SV.gegen[t.id]).map(t=>z(hex(t.jersey),t.name,SV.gegen[t.id].join('–'))).join('')+'</div>',
  spiele:()=>'<div class="liste">'+SV.spiele.map(q=>{ const t=TEAMS.find(x=>x.id===q.t)||TEAMS[0]; return z(hex(t.jersey),t.name,(q.m>q.g?'S ':'N ')+q.m+':'+q.g,stufe(q.l)); }).join('')+'</div>'}[reiter](); }
$('sReiter').onclick=e=>{ const b=e.target.closest('button'); if(b){ Ton.klick(); reiter=b.value; statsBau(); } };
const kleide=()=>{ const t=team(),m=(TI()?titel.ich:(KA()||WT()&&wett.art==='dreier')&&KAR.trikot())||{jersey:LOOK.a.jersey,shorts:LOOK.a.shorts,num:LOOK.a.numCol}, s=m.jersey+m.shorts+m.num; for(const f of FB) f.trikot(t.jersey,t.shorts,t.num); for(const f of FA) if((f.tr||'')!==s&&(f.tr||m.jersey!==LOOK.a.jersey)){ f.trikot(m.jersey,m.shorts,m.num); f.tr=s; } };
function karte(){ const t=team(),z=SV.gegen[t.id]; $('tKarte').style.borderColor=hex(t.jersey); $('tKarte').innerHTML=`<b>${t.name}<i>${z?z.join('–'):''}</i></b>`; for(const b of $('stufen').children) b.setAttribute('aria-pressed',+b.value===SV.lvl); }
const blaettern=d=>{ Ton.klick(); const i=TEAMS.indexOf(team()); SV.team=TEAMS[(i+d+TEAMS.length)%TEAMS.length].id; save(); karte(); kleide(); };
$('tL').onclick=()=>blaettern(-1); $('tR').onclick=()=>blaettern(1);
for(const [name,l] of STUFEN){ const b=document.createElement('button'); b.textContent=name; b.value=l; b.onclick=()=>{ Ton.klick(); SV.lvl=l; $('lvl').value=l; $('lvl').nextElementSibling.textContent=l; save(); karte(); }; $('stufen').append(b); }
for(const f of FELDER){ const b=document.createElement('button'); b.innerHTML=f.name+'<small>'+gg(f)+'</small>'; b.value=f.id; b.onclick=()=>{ Ton.klick(); SV.ort=f.id; save(); orte(); angriff(); }; $('orte').append(b); }
function orte(){ for(const b of $('orte').children) b.setAttribute('aria-pressed',b.value===feld().id); }
karte(); orte();
let statsVon='start'; const statsAuf=v=>{ statsVon=v; statsBau(); $(v).hidden=true; $('stats').hidden=false; $('stats').scrollTop=0; }; $('zuStats').onclick=()=>statsAuf('start'); $('fStats').onclick=()=>statsAuf('fazit'); $('sZu').onclick=()=>{ $('stats').hidden=true; $(statsVon).hidden=false; };
function pause(selbst){ paused=true; auto=!!selbst||halt>0; halt=0; wp=null; wb.classList.remove('an'); sim.absetzen(); $('einT').textContent='Pause'; $('einZu').textContent='Weiter'; $('sichB').hidden=true; tb(); inp.id=null; $('ende').hidden=state!=='play'; $('ende').textContent=KA()||TU()||WT()?'Hauptmenü':'Spiel abbrechen'; $('datB').hidden=!($('regler').hidden=KA()||!!WT()||!!TU()); $('ein').hidden=false; }
let woher=null; const einAuf=v=>{ woher=v; $('einT').textContent='Einstellungen'; $('einZu').textContent='Fertig'; $('sichB').hidden=v!=='heim'; tb(); $(v).hidden=true; $('ende').hidden=true; $('regler').hidden=v!=='start'; $('datB').hidden=v==='start'; $('ein').hidden=false; };
const uebenAuf=an=>{ $('ueben').hidden=!an; $('los').hidden=$('startZ').hidden=an; };
$('menuB').onclick=pause; $('los').onclick=()=>{ Ton.init(); Ton.klick(); const z=freiSzene(); if(!z){ serie('partie'); return; } Object.assign(SV,z.wahl); save(); karte(); orte(); Kulisse.neu(); auf&&auf.leer(); art='partie'; fortsetzen(z); }; $('neuS').onclick=()=>{ Ton.init(); Ton.klick(); serie('partie'); }; $('ubO').onclick=()=>{ Ton.init(); Ton.klick(); serie('off'); }; $('ubB').onclick=()=>{ Ton.init(); Ton.klick(); serie('ohne'); }; $('ubD').onclick=()=>{ Ton.init(); Ton.klick(); serie('def'); }; $('fMenu').onclick=()=>{ Ton.klick(); uebenAuf(false); state='menu'; $('fazit').hidden=true; $('start').hidden=false; freiKnopf(); }; $('noch').onclick=()=>{ Ton.klick(); serie(); }; $('zuEin').onclick=()=>einAuf('start'); $('zuUb').onclick=()=>{ Ton.klick(); uebenAuf(true); }; $('ubZu').onclick=()=>{ Ton.klick(); uebenAuf(false); }; $('zuEinH').onclick=()=>einAuf('heim'); $('zuFrei').onclick=()=>{ Ton.klick(); titel=null; angriff(); $('heim').hidden=true; $('start').hidden=false; freiKnopf(); }; $('zuHeim').onclick=()=>{ Ton.klick(); KAR.heim(); }; 
$('sichB').onclick=()=>{ Ton.klick(); $('ein').hidden=true; SICHERUNG.seite(); };
$('einZu').onclick=()=>{ $('ein').hidden=true; if(state==='play'){ paused=false; if(auto&&!wh){ halt=HALT; gezaehlt=0; } Object.assign(sim.st,params().st); sim.lvl=params().lvl; } else { $(woher||'start').hidden=false; if(woher==='kar') KAR.zurueck(); } };
$('ende').onclick=()=>{ $('ein').hidden=true; if(KA()||TU()||WT()){ festhalten(); KAR.heim(); return; } lauf++; halt=0; paused=false; freiWeg(); state='menu'; n=0; ftN=0; side='off'; for(const i of['oben','wurf','block','tipp']) $(i).hidden=true; $('start').hidden=false; angriff(); freiKnopf(); };
for(const k of['lay','mid','drei','drib','speed','lvl','dauer']){ const e=$(k),o=e.nextElementSibling; e.value=SV[k]; o.textContent=SV[k]; e.oninput=()=>{ SV[k]=+e.value; o.textContent=e.value; save(); karte(); }; }
$('stumm').onclick=()=>{ SV.ton=!SV.ton; Ton.init(); save(); tb(); }; $('skip').onclick=()=>{ if(steht()&&!ZG()) return; Ton.init(); Ton.klick(); ZG()?wett.weg():EINSTIEG.skip(); };
const tb=()=>{ document.body.classList.toggle('stumm',!SV.ton); $('stumm').setAttribute('aria-label',SV.ton?'Ton aus':'Ton an'); Ton.an=SV.ton; $('tonB').textContent='Ton '+(SV.ton?'✓':'✕'); $('musB').textContent='Musik '+(SV.musik!==false?'✓':'✕'); $('musB').disabled=!SV.ton; $('vibB').textContent='Vibration '+(SV.vib!==false?'✓':'✕'); $('vibB').hidden=!navigator.vibrate; $('handB').textContent='Wurf-Knopf: '+(SV.links?'links':'rechts'); document.body.classList.toggle('links',SV.links); const t=tim(); $('timB').textContent=t.ms?'Timing messen (± '+t.ms+' ms)':'Timing: '+t.e.length+' von '+TIMING.wuerfe+' Würfen'; $('timB').disabled=!t.ms; }; tb(); $('timB').onclick=()=>{ SV.timing={e:[]}; save(); tb(); }; $('tonB').onclick=()=>{ SV.ton=!SV.ton; save(); tb(); }; $('musB').onclick=()=>{ SV.musik=SV.musik===false; save(); tb(); }; $('vibB').onclick=()=>{ SV.vib=SV.vib===false; save(); tb(); buzz(VIB.dunk); }; $('handB').onclick=()=>{ SV.links=!SV.links; save(); tb(); };
function rufe(t,sub='',f='#fff'){ const e=$('ruf'); e.textContent=t; if(sub){ const s=document.createElement('small'); s.textContent=sub; e.append(s); } e.style.color=f; e.classList.remove('los'); void e.offsetWidth; e.classList.add('los'); }
const pop=(p,t,c,big)=>floats.push({x:p.x,y:2.6+(p.y||0),z:p.z,t,c,l:1,big});
const zeit=(s,d)=>{ if(!ruhig){ slow=s; slowT=d; } };

/* ---------- Ereignisse aus der Simulation ---------- */
function ereignisse(){ const h=sim.hero; for(const e of sim.ev){ switch(e.type){
 case 'cross': Ton.cut(); B.burst(h.x,.1,h.z,3,['#fff4dc'],1.1); if(e.doppel&&e.res!=='cut'){ B.ring(h.x,h.z,'#ffd23f'); buzz([12,20,12]); zeit(.5,.12); } if(e.res==='ankle'){ sim.gebrochen=1; st&&st.k++; Ton.ankle(); buzz([20,30,50]); zeit(.28,.5); rufe('Ankle Breaker!','','#ffd23f'); B.hype=1.6; B.ring(e.d.x,e.d.z,'#ffd23f'); if(e.d.fall>0&&B.wo==='halle'&&Math.random()<.14&&(KA()?KAR.schuhWeg():!LA.schuh)){ LA.schuh=1; figs[sim.all.indexOf(e.d)].schuhAus(B.scene,e.d.x-h.x,e.d.z-h.z); } } else if(e.mv){ B.ring(h.x,h.z,'#fff4dc'); buzz(14); zeit(.6,.12); } else if(e.res==='beat') buzz(14); break;
 case 'brust': Ton.katsch(); B.burst(e.x,1.3,e.z,12,['#ffd23f','#fff4dc'],1.4); buzz(20); break;
 case 'move': if(e.k==='euro'){ Ton.cut(); if(e.p===h) buzz(14); } break; case 'lob': Ton.wurf(); break;
 case 'oppCross': Ton.cut(); if(e.res==='ankle'){ Ton.ankle(); B.hype=1.6; if(e.d===h){ Ton.ohh(); buzz([20,30,50]); zeit(.5,.4); B.hype=2.4; } } break;
 case 'sturz': Ton.plumps(); buzz(60); shake(.3); B.burst(e.p.x,.1,e.p.z,12,['#fff4dc','#d9c7a8'],1.5); B.ring(e.p.x,e.p.z,'#ff8a7a'); break;
 case 'dreh': Ton.step(); break; case 'doppel': if(!KA()&&e.echt) LA.zu=e.m.i; break; case 'poster': Ton.ohh(); Ton.plumps(); B.hype=2.6; break; case 'hesi': break; case 'oppFake': Ton.wurf(); break;
 case 'stopp': Ton.katsch(); buzz(12); break; case 'bjump': case 'reach': Ton.cut(); buzz(8); break;
 case 'foul': { const wir=sim.def; foul[sim.def?'def':'off']++; if(e.by===h) st.f++; Ton.pfiff(); buzz([30,40,30]); if(e.art==='reach'){ const bo=foul[sim.def?'def':'off']>=BONUS; rufe(wir?'Reach-In Foul':'Foul!',bo?TU()?'Freiwurf':'2 Freiwürfe':'Check Ball',wir?'#ff8a7a':'#8df0ff'); } else rufe(wir?'Foul beim Wurf':'Gefoult!','',wir?'#ff8a7a':'#8df0ff'); break; }
 case 'ftNext': break;
 case 'fake': Ton.wurf(); break;
 case 'windup': B.zoomShot=1; break;
 case 'shot': { Ton.wurf(); aufWurf(); if(!sim.lehre&&slow===1) messen(e.sek); if(!sim.ft){ st.w++; if(e.three) st.w3++; } const G={perfekt:['Perfekt','#5dff9b'],gut:['Gut','#ffd23f'],'früh':['Zu früh','#ff8a7a'],'spät':['Zu spät','#ff8a7a']}[e.gr]; pop(e.lay?{x:h.x,y:-2.6,z:h.z+1.2}:h,G[0]+(e.c>.6?' · Bedrängt':''),G[1],1); if(e.gr==='perfekt'){ st.p++; Ton.perfekt(); buzz(VIB.gruen); B.ring(h.x,h.z,'#5dff9b'); zeit(.45,.09); hot=1; } else hot=0; meter={t:0,fr:1}; if(old&&e.w){ old.w=e.w; old.mp=old.pt+e.r; } break; }
 case 'mshot': aufWurf(); case 'oshot': Ton.wurf(); hot=0; break;
 case 'block': { Ton.block(); if(!sim.def) buzz(30); else if(e.by===h) buzz(VIB.block); shake(.25); if(sim.def){ if(e.by===h){ st.b++; rufe('Block!','','#5dff9b'); zeit(.35,.18); } else pop(e.by,'Block','#5dff9b',1); Kulisse.regung(1); B.hype=1.6; } else { rufe('Geblockt','','#ff8a7a'); Kulisse.regung(-.45); } break; }
 case 'pass': Ton.wurf(); break; case 'catch': Ton.katsch(); break;
 case 'call': Ton.ruf(); break; case 'switch': break; case 'screen': case 'haengt': Ton.katsch(); break; case 'blind': pop(e.m,'Übersieht dich','#ff8a7a'); break;
 case 'poke': Ton.warn(); pop(e.d,'!','#ff5d5d',1); break; case 'pokeMiss': if(e.out) Ton.cut(); break; case 'reachMiss': Ton.cut(); break;
 case 'steal': Ton.steal(); buzz(60); break;
 case 'rim': case 'air': if(e.type==='rim'){ Ton.rim(sim.ball.z<-.1); shake(.05); B.korb.abprall(sim.ball.x,sim.ball.z,sim.ball.z<-.1); } Kulisse.regung(sim.def?.3:-.4); hot=0; break;
 case 'bounce': Ton.bounce(clamp(e.v/7,.15,1),sim.ball.x*.06); break;
 case 'rjump': Ton.cut(); buzz(10); break;
 case 'rebMiss': pop(h,e.why==='weit'?'Zu weit weg':'Zu früh','#ff8a7a'); break;
 case 'oreb': if(sim.def){ Kulisse.regung(-.35); break; } if(e.m===h){ st.r++; pop(h,'Offensiv-Rebound','#8df0ff',1); B.ring(h.x,h.z,'#8df0ff'); buzz(25); } if(e.jump) Ton.katsch(); Kulisse.regung(.5); break;
 case 'score': { B.korb.treffer(e.dunk,HANG[e.dunk],e.clean); const D=sim.def,ich=e.by===h,np=TU()?tur.korb(!D,e.pts,e.dunk):e.pts; if(e.dunk){ Ton.dunk(); shake(.45); if(ich) buzz(VIB.dunk); if(!D) st.d++; zeit(.35,.28); } else Ton.swish(); if(!D&&!sim.ft){ if(ich){ st.t++; if(e.pts===3) st.t3++; } else if(sim.kontaktH) st.a++; } if(!D&&ich) st.pkt+=np; if(D) geg+=np; else mein+=np; tafel(); if(WT()&&!ZG()){ if(wett.art==='dreier'){ Ton.jubel(e.pts>1?1:.5); B.hype=1; if(e.pts>1) B.burst(0,2.7,0,18,['#ffd23f','#fff4dc']); } else zeit(.3,.8); break; } const andOne=!!sim.sf;
   if(D){ if(!sim.ft) rufe(e.dunk?'Dunk':'+'+np,andOne?'And-One':'','#ff8a7a'); if(!sim.ft){ feier(FB,e,np); aufWeg(np); } Kulisse.korb(false,{pts:np,dunk:e.dunk,ft:sim.ft}); if(buh()||auswaerts()){ B.hype=1.7; if(B.hl) B.hl.wer=2; } break; }
   if(sim.ft){ Kulisse.korb(true,{pts:np,ft:1}); break; }
   const sieg=aufTor(e,np); Kulisse.korb(true,{pts:e.pts,dunk:e.dunk,ich,sieg,top:ich&&(sim.last.logo||sim.last.poster)}); if(!buh()){ B.hype=1.7; if(B.hl) B.hl.wer=auswaerts()&&!sieg?1:0; } B.burst(0,2.7,0,e.pts===3||e.dunk?34:20,['#ffd23f','#ff6f59','#1cbcab','#fff4dc']); if(ich&&sim.last.logo){ LA.logo=1; B.hype=2.4; } const kaputt=ich&&e.dunk&&brett(); rufe(kaputt?'Zerschmettert!':sieg&&ich?'Siegwurf!':ich&&sim.last.poster?'Poster!':ich&&sim.last.logo?'Logo-Dreier!':sim.last.lob&&e.dunk?'Alley-oop!':e.dunk?({tomahawk:'Tomahawk!',windmuehle:'Windmill!'}[e.dunk]||'Dunk!'):'+'+np,andOne?'And-One':TU()&&e.dunk&&np>1?'+2':ich||!sim.kontaktH?'':sim.last.pick?'Screen-Assist':'Assist',e.pts===3?'#ffd23f':'#fff'); feier(FA,e,np,sieg); if(sim.last.lob&&!sieg&&!sim.sf&&(ich||sim.passer===h)&&Math.random()<.6){ sim.brust=ich?sim.passer:e.by; next=Math.max(next,2.5); } break; }
 case 'wechsel': if(e.war) gewinn(e.why,e,1); else if(e.why!=='rebound') rufe(e.why==='steal'?'Ball weg':'Abgefangen','','#ff8a7a'); drehung(); break;
 case 'raus': pop(h,'Erst raus','#ffd23f'); break; case 'draussen': if(!sim.def) Ton.klick(); break;
 case 'wurfBall': ballOff=lastBall=null; if(sim.wett.art==='dreier'){ B.staenderBall(sim.wett.st,sim.wett.ball); wett.ball(mein,sim.wett.st); Ton.katsch(); } break; case 'station': Ton.step(); break;
 case 'end': { const w=e.why,D=sim.def; if(w==='wett'){ next=2; if(wett.art==='dreier'){ Ton.pfiff(); wett.ball(mein,4); } break; } if(w==='clock'||sirene()) horn(); if(art==='partie'&&!ot&&gt<SCHLUSS_REST){ if(w!=='foul') gt=0; else if(!e.ft) gt=SCHLUSS_REST; } next=w==='score'?sim.sieg?2.6:1.75:w==='ft'?.7:e.aus?.7:1.35; if(e.aus) pop({x:sim.ball.x,y:-2,z:sim.ball.z},'Aus','#fff4dc',1);
   if(w==='foul'&&e.ft&&!D&&sim.last&&!sim.last.mate){ st.w--; if(sim.last.three) st.w3--; }
   if(D){ gewinn(w,e); if(w==='clock'||w==='miss'){ if(!sirene()) rufe('Shot Clock!','','#5dff9b'); } }
   else { if(w==='steal') rufe('Ball weg','','#ff8a7a'); if(w==='steal'||w==='intercept'||w==='clock') Kulisse.regung(-.4); if(w==='intercept') rufe('Abgefangen','','#ff8a7a'); if(w==='clock'){ if(!sirene()) rufe('Shot Clock','','#ff8a7a'); } } break; }
 } if(KA()) KAR.ereignis(e,sim); else if(TU()&&tur.ereignis) tur.ereignis(e,sim); } sim.ev.length=0; if(sim.over&&!sim.gefeiert&&gewonnen()){ sim.gefeiert=1; for(const f of FA.slice(0,sim.n)) if(!(f.cheer>0)) jubel(f,'arme',2.4); } }
/* ---------- Jubel (Gesten in jubel.js) ---------- */
const jubel=(f,a,d)=>{ f.geste=a; f.cheer=d; f.gz=0; };
let jub=null, eigen={}; // jub: eigener Korb, der Joystick wählt gerade die Geste. eigen: selbst gewählte Geste in diesem Spiel
const spielId=()=>KA()?KAR.S:TU()?tur:st, meineGeste=()=>{ if(eigen.id!==spielId()) eigen={id:spielId()}; return eigen; };
function feier(F,e,np,sieg){ const i=sim.all.indexOf(e.by),D=F===FB,ich=e.by===sim.hero,q=meineGeste(); F.slice(0,sim.n).forEach((f,j)=>{ if(f!==figs[i]) jubel(f,sieg||Math.random()<.45?'arme':'klatsch',sieg?4:1.4); }); if(!figs[i]) return;
 let a=jubelArt({dunk:e.dunk,pts:e.pts,poster:ich&&sim.last.poster,sieg,ankle:ich&&sim.gebrochen,fremd:!D&&buh()}); if(D&&q.art&&!q.zurueck&&e.by===sim.hero.man&&Math.random()<.6){ a=q.art; q.zurueck=1; } jubel(figs[i],a,sieg?4:D?1.5:2.6); if(ich) jub={frei:0,art:a}; }
/* Nach dem eigenen Korb: Daumen kurz loslassen, dann in eine Richtung ziehen */
function jubelWahl(){ const s=sim.inp,h=sim.hero; if(s.m<.15){ jub.frei=1; return; } if(!jub.frei) return; sim.inp={x:0,z:0,m:0}; if(h.shot||h.y>.02||s.m<.6) return; const a=jubelStick(s); if(a===jub.art&&jub.selbst) return; if(!jub.selbst) next=Math.max(next,1.2); if(a==='ohr'&&!jub.ohr){ jub.ohr=1; Kulisse.regung(.95); B.hype=Math.max(B.hype,1.6); } jub.art=jub.selbst=a; meineGeste().art=a; jubel(figs[0],a,3); }
/* Selten hält das Brett einen Dunk nicht aus: nur Halle, starker Dunker, höchstens einmal je Saison oder Partie */
function brett(){ if(B.wo!=='halle'||!(sim.st.lay>=.8)||Math.random()>(sim.last.poster?.12:.03)||(KA()?!KAR.brett():LA.brett)) return false; LA.brett=1; scherben(); return true; }
function scherben(){ B.korb.splittern(); Ton.glas(); shake(.7); B.hype=3.2; B.burst(0,3.5,-.35,48,['#ffffff','#dff3ff','#fdf6e6','#bfe4ff'],2.6); }
/* ---------- Siegwurf: Zeitlupe und Wiederholung (wiederholung.js) ---------- */
let auf=null, aufS=null, wh=null; // auf: Aufnahme. Hat sie ein .tor, ist das der Korb zur Führung, und sie bleibt, bis die Führung weg ist
const stand=()=>KA()?[KAR.S.m,KAR.S.g]:[mein,geg], rest=()=>KA()?KAR.S.crunch&&sim.zeit!=null?sim.zeit:99:art==='partie'?ot?0:gt:TU()?0:99;
const grenze=()=>art==='partie'?SCHLUSS_REST:1; // weniger Restzeit: Nach diesem Korb ist Schluss
const knapp=()=>KA()?!!KAR.S.crunch:TU()?mein+4>=tur.ziel:art==='partie'&&(ot||gt<=30);
const dreht=(m,g,p)=>TU()?m<tur.ziel&&m+p>=tur.ziel:m<=g&&m+p>g;
/* Ist das Spiel nach dieser Szene aus und gewonnen? */
function gewonnen(){ const o=sim.over,S=KA()?KAR.S:null; if(!o||state!=='play') return false; if(S) return S.phase==='abEnde'&&!!S.crunch&&S.m>S.g&&(!S.raus||S.uhr<1); if(TU()) return mein>=tur.ziel; return art==='partie'&&gt<=0&&mein>geg&&!o.ft&&o.why!=='foul'; }
function aufnehmen(sd){ if(ruhig||sim.ft||sim.phase==='ready'||!knapp()) return; if(!auf||auf.n!==sim.n) auf=new Aufnahme(sim.n); if(auf.tor||!sim.def) auf.nimm(sd,figs,B.ball); }
function aufWurf(){ const b=sim.ball; if(auf&&!auf.tor&&b.by) auf.wurf={t:auf.t-(b.lay?.4:0),x:b.by.x,z:b.by.z}; }
/* Eigener Korb. true = damit ist das Spiel gewonnen */
function aufTor(e,np){ let [m,g]=stand(); if(!KA()) m-=np; if(!dreht(m,g,np)) return false; if(auf&&auf.wurf&&!auf.tor) auf.tor={t:auf.t,wer:sim.all.indexOf(e.by),dunk:e.dunk,clean:e.clean}; if(sim.sf||rest()>=grenze()) return false; sim.sieg=1; sim.traube=e.by; buzz(VIB.sieg); zeit(.3,.6); B.hype=4; for(const s of[-1,1]) B.burst(s*2.4,3,1,16,['#ffd23f','#ff6f59','#1cbcab','#fff4dc'],2); return true; }
function aufWeg(np){ const [m,g]=stand(); if(auf&&auf.tor&&!TU()&&g+(KA()?np:0)>=m) auf.leer(); }
/* Der letzte Wurf fliegt: Der Rest des Flugs läuft langsam, egal ob er trifft */
function flug(){ const b=sim.ball; if(b.st!=='shot'||sim.def||sim.ft||b.dunk||sim.over||b.t<b.T*.6||!knapp()||rest()-(b.T-b.t)>=grenze()) return; const [m,g]=stand(),p=TU()?b.pts-1:b.pts; if(TU()?m+p>=tur.ziel:m<=g&&m+p>=g) zeit(.45,.08); }
/* Der erste Siegwurf der Karriere: Text und Klang legen sich über die Wiederholung, am Ende steht das Bild noch kurz (auftritt.js) */
function whStart(){ auf.gesehen=true; wh=new Wiederholung(auf,figs,B); wh.sim=sim; const q=wh; wh.gross=auf.tor.wer===0&&KA()&&KAR.siegwurf(); if(wh.gross) AUFTRITT.film(()=>{ q.weiter=1; }); hudWeg(); floats=[]; for(const m of[...B.rings,B.platz,B.mark,B.linie]) m.material.opacity=0; B.tp=[]; }
function whWeg(){ if(wh){ if(wh.gross) AUFTRITT.weg(); wh.weg(); wh=null; } }
function whTakt(dt){ if(!wh.aus){ const w=wh.takt(dt,(k,t)=>{ if(k==='wurf'){ Ton.wurf(); return; } if(wh.gross){ AUFTRITT.zeig(wh.gross); wh.steht=AUFTRITT.da?AUFTRITT.AW.film:0; } B.korb.treffer(t.dunk,HANG[t.dunk],t.clean); t.dunk?Ton.dunk():Ton.swish(.9); Kulisse.regung(.7); B.hype=2.5; B.burst(0,2.7,0,26,['#ffd23f','#ff6f59','#1cbcab','#fff4dc']); }); if(w&&wh.steht>0) wh.steht-=dt; if((w&&!(wh.steht>0)||wh.weiter)&&dt){ wh.aus=1; if(wh.gross){ KAR.siegwurf(1); AUFTRITT.weg(); } weiter(); } }
 B.frame(wh.aus?0:wh.sd||0,T,{x:0,z:0,zoom:1,hot:0,kam:wh}); g.clearRect(0,0,W,H); const h=H*.09; g.fillStyle='#1f1c4d'; g.fillRect(0,0,W,h); g.fillRect(0,H-h,W,h); if(wh.gross) return; g.fillStyle='#ffd23f'; g.font='italic 800 20px Kanit,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('Wiederholung',W/2,H-h/2); }
const auswaerts=()=>KA()&&KAR.fern()!=null, buh=()=>KA()&&KAR.stimmung()===1; // auswärts beim alten Verein: Das Publikum jubelt nur dem Gegner zu
const hart=document.documentElement.classList.contains('hart'); let hot=0; const shake=v=>{ if(!ruhig) B.shake=v; };

/* ---------- Pokalübergabe ---------- Das Team steht zusammen, der eigene Spieler hält den Pokal hoch (titel.pokal). Kamera nah davor, Blick zum Korb */
let schale=null; const GRUPPE=[[0,7.2],[-1.05,6.75],[1.05,6.8],[-.55,5.95],[.62,5.9]], PKAM={cam:V(),ziel:V(),fov:36};
/* Silber für den Pokal, Gold für die Meisterschaft (titel.pokal 2) */
let metall=null; function pokalBau(){ const g=new THREE.Group(),w=metall=toon(0xe4e8f6),rot=toon(0xff5a4a),dk=toon(0x2a2350),dreh=(P,d)=>new THREE.LatheGeometry(P.map(([r,y])=>new THREE.Vector2(r+(r?d:0),y)),24),K=[[0,0],[.05,0],[.05,.1],[.12,.16],[.21,.27],[.25,.44],[0,.44]];
 part(dreh(K,0),w,dreh(K,.026),g); part(new THREE.CylinderGeometry(.246,.24,.05,24),rot,null,g).position.y=.37; const s=part(new THREE.CylinderGeometry(.13,.15,.11,20),dk,new THREE.CylinderGeometry(.154,.174,.15,20),g); s.position.y=-.05;
 for(const q of[-1,1]){ const h=part(new THREE.TorusGeometry(.1,.024,8,18),w,new THREE.TorusGeometry(.1,.045,8,18),g); h.position.set(q*.25,.3,0); } g.scale.setScalar(1.35); B.scene.add(g); return g; }
function pokalStart(){ GRUPPE.forEach(([x,z],i)=>{ const p=sim.A[i]; p.x=x; p.z=z; p.a=-x*.12; p.vx=p.vz=0; }); sim.ball.holder=null; sim.ball.x=0; sim.ball.y=2; sim.ball.z=60; for(const f of FB) f.g.visible=false; for(const f of FA){ f.geste='arme'; f.cheer=9; } }
function pokalHalt(){ if(!schale) schale=pokalBau(); schale.visible=true; metall.color.set(titel.pokal>1?0xffc93c:0xe4e8f6); const [a,b]=figs[0].hand; schale.position.set(sim.hero.x,(a.y+b.y)/2*FS+.02,sim.hero.z+(a.z+b.z)/2*FS); schale.rotation.y=Math.sin(T*1.3)*.5; const u=ruhig?0:Math.sin(T*.35)*.9; PKAM.cam.set(u,2.7,17.6); PKAM.ziel.set(0,1,6.4); return PKAM; }

/* ---------- Bild ---------- */
const mix=(o)=>o>.72?0x5dff9b:o>.38?0xffd23f:0xff5d5d;
function modus(p,i){ if(state==='neu') return ''; const b=sim.ball; if(p.act==='screen'||p.act==='steht') return 'screen'; if(p.shot) return 'shot'; if(p.reb) return 'reb'; if(b.holder===p){ if(p.fakeT>0) return 'fake'; if(p===sim.H&&(!sim.over||sim.ft)) return sim.catchT<.16&&hyp(p.vx,p.vz)<1.5?'hold':'drib'; return p.dr||sim.raus||sim.auf>0||(sim.pk&&sim.pk.m===p)||(sim.ohne&&sim.ob.m===p&&!sim.ein)?'drib':'hold'; } return ''; }
function zeichne(dt){
 const h=sim.hero,H=sim.H,b=sim.ball,D=sim.def,near=sim.D.reduce((a,q)=>dist(q,H)<dist(a,H)?q:a);
 let bw=null; sim.all.forEach((p,i)=>{ const c={mode:modus(p,i),guard:sim.D.includes(p)&&!sim.over&&!sim.ft,side:p===H?sim.side:p.side||1,got:b.holder===p,oside:0,near:p===near&&sim.led&&dist(p,H)<1.7,cross:sim.cutT<.22,hinten:!!sim.hinter&&sim.cutT<.4&&p===H,ft:!!sim.ft,look:{x:b.x,y:b.y,z:b.z},t:sim.t,reach:b.st==='pass'&&b.to===p&&b.t/b.T>.35,onBounce:sp=>{ if(state==='play') Ton.bounce(.35+sp*.05,p.x*.06); }}; if(sim.D.includes(p)){ const rx=-Math.cos(p.a),rz=Math.sin(p.a); c.oside=Math.sign((H.x-p.x)*rx+(H.z-p.z)*rz+.001)||1; } if(b.holder!==p) figs[i].db=.0; figs[i].update(dt,p,c); if(figs[i].bw&&b.holder===p) bw=figs[i].bw; });
 // Ball: Hand oder Flug, Übergang ohne Sprung
 const bp=B.ball.position, cur=bw?bw:V(b.x,b.y,b.z), key=bw?'h'+sim.all.indexOf(b.holder):'f'; if(key!==lastBall){ if(lastBall!==null) ballOff=bp.clone().sub(cur); lastBall=key; } if(ballOff){ ballOff.multiplyScalar(Math.exp(-dt*20)); cur.add(ballOff); } const mv=V().subVectors(cur,bp); bp.copy(cur); B.ball.visible=state!=='neu'&&!(sim.wett&&sim.wett.lauf); B.gold(!!WT()&&wett.art==='dreier'&&sim.wett.ball===WETT.baelle-1); B.ball.rotateOnWorldAxis(V(1,0,0),(b.st==='shot'?-7*dt:mv.z*3)); B.ball.rotateOnWorldAxis(V(0,0,1),-mv.x*3);
 zeigeForm(dt); if(tier){ tier.t+=dt/3.4; if(tier.t>=1||state!=='sum'){ tier.weg(); tier=null; } else tier.lauf(tier.t); } if(b.st==='shot'&&state==='play'&&KA()&&KAR.S&&KAR.S.heiss>1&&sim.last&&!sim.last.mate&&!D) B.burst(b.x,b.y,b.z,1,['#ffd23f','#ff9a1f','#ff6f59'],.5);
 // Ringe
 const os=sim.over||sim.ft?.0:1; if(D){ B.rings.forEach((r,i)=>{ const p=i?h.man:h; r.position.x=p.x; r.position.z=p.z; r.material.color.set(i?mix(1-sim.openness(p)*1.1):0xffffff); r.scale.set(1,1,1); r.material.opacity+=((i<2&&os&&state==='play'?(i?.95:.8):0)-r.material.opacity)*Math.min(1,dt*10); }); } else B.rings.forEach((r,i)=>{ const p=sim.ohne&&i===1?sim.onBall:sim.A[i]; if(!p){ r.material.opacity=0; return; } r.position.x=p.x; r.position.z=p.z; const o=sim.openness(p); r.material.color.set(sim.ohne?0xffffff:mix(o)); const on=os&&state==='play'&&!(i&&sim.wett)&&!(i&&(b.holder===p||sim.ohne&&i>1)); r.material.opacity+=((on?(i?(sim.ohne?.5:sim.mine?.95:.4):.95):0)-r.material.opacity)*Math.min(1,dt*10); const s=(i&&o>.72&&sim.mine)?1+.09*Math.sin(T*9):1; r.scale.set(s,s,1); });
 { const q=sim.lehre&&sim.lehre.ziel,k=sim.pk||(q?{x:q[0],z:q[1]}:null),m=B.platz.material,an=state==='play'&&k&&!k.set&&!sim.over; if(an){ B.platz.position.x=k.x; B.platz.position.z=k.z; const s=1+.1*Math.sin(T*9); B.platz.scale.set(s,s,1); } m.opacity+=((an?.95:0)-m.opacity)*Math.min(1,dt*14); }
 { const zeigen=state==='play'&&b.st==='loose'&&!sim.over&&!sim.ft&&sim.land&&b.t>.18&&b.y>1.1,m=B.mark.material; if(zeigen){ B.mark.position.x=sim.land.x; B.mark.position.z=sim.land.z; } m.opacity+=((zeigen?.42:0)-m.opacity)*(1-Math.exp(-dt*(zeigen?14:18))); }
 { const L=B.linie,m=L.material,an=state==='play'&&sim.raus&&!D&&!sim.over; m.opacity+=((an?.6+.3*Math.sin(T*7):0)-m.opacity)*Math.min(1,dt*10); L.visible=m.opacity>.02; }
 const om=sim.ohne?sim.ob.m:null, fx=D?(h.x+H.x)/2:om?(h.x+om.x)/2:h.x, fzz=D?(h.z+H.z)/2+.6:h.z; const br=sim.n>3?3:2.4, fz=state!=='play'?{x:0,z:0,zoom:1,hot:0}:{x:clamp(fx*.62,-br,br),z:clamp((fzz-6)*.16,-.8,.4),zoom:sim.ft?1.12:h.shot||(D&&H.shot)?(sim.n>3?1.08:1.13):om?1.24:rimD(H)<4&&sim.led?(sim.n>3?1.04:1.09):1,hot:hot&&(b.st==='shot'||b.st==='net')}; if(sim.brk&&!sim.brk.aus&&state==='play') fz.z=Math.max(fz.z,h.z-BRK-1.5); if(state!=='play') fz.z=$('auf').hidden?2.2:.3; if(B.fin){ fz.hx=sim.hero.x; fz.hz=sim.hero.z; } if(TI()&&titel.pokal) fz.kam=pokalHalt(); if(TI()&&!$('heim').hidden){ fz.frei=$('heim').offsetTop; fz.hx=h.x; fz.hz=h.z; } if(state==='neu'){ const h0=sim.hero; fz.x=h0.x; fz.z=h0.z+NAHE[1]; fz.zoom=NAHE[0]; h0.a=Math.sin(T*.7)*.55; } if(b.st==='shot'||b.st==='net'||b.st==='loose'){ fz.x*=.5; fz.zoom=1.08; } B.frame(dt,T,fz); overlay(dt);
}
let tier=null;
/* Form nur an Figur und Ball (Karriere) */
let ballF=0, formAn=null;
function zeigeForm(dt){ const f=KA()&&KAR.S?KAR.S.form||0:0,i=sim.all.indexOf(sim.hero),F=figs[i]; if(formAn&&formAn!==F) formAn.form(0); if(F){ F.form(f); formAn=F; } const mit=sim.ball.holder===sim.hero||state!=='play'?f:f*.6; ballF+=(mit-ballF)*(1-Math.exp(-dt*5)); B.ballU.visible=scheinAn(B.ballU.material,ballF,T); }
function overlay(dt){
 g.clearRect(0,0,W,H); if(state!=='play') return; const h=sim.hero,b=sim.ball;
 // Mitspieler: Tippflächen, Pfeile am Rand
 if(!sim.def&&!sim.solo) for(let i=1;i<sim.n;i++){ const m=sim.A[i]; if(m.park){ marks[i]=null; continue; } const q=B.proj(m.x,1.1,m.z),x=clamp(q.x,30,W-30); let y=q.y; for(let j=1;j<i;j++) if(marks[j]&&x===marks[j].x&&Math.abs(y-marks[j].y)<40) y=marks[j].y+(y<marks[j].y?-40:40); marks[i]={x,y}; if((q.x<2||q.x>W-2)&&!sim.over&&!sim.ohne){ const o=sim.openness(m); g.fillStyle='#'+mix(o).toString(16).padStart(6,'0'); g.strokeStyle='#1f1c4d'; g.lineWidth=4; g.beginPath(); g.arc(x,y,17,0,TAU); g.stroke(); g.fill(); const s=Math.sign(q.x-x); g.beginPath(); g.moveTo(x+s*28,y); g.lineTo(x+s*17,y-9); g.lineTo(x+s*17,y+9); g.fill(); g.fillStyle='#1f1c4d'; g.font='800 15px Kanit,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(FA[i].o.num,x,y+1); } }
 // Shot-Meter
 const s=h.shot; if(s&&!s.done&&!s.pend){ meter={w:sim.win(sim.contest(h)),mp:s.mp+(paused?0:Math.min(acc,DT)/s.fill),pt:s.pt,t:0}; } else if(meter&&meter.fr){ if(!meter.w&&s){ meter=Object.assign(old||{w:{p:.05,g:.1},mp:.8,pt:.8},{fr:1,t:0}); } meter.t+=dt; if(meter.t>.55) meter=null; } else if(meter) meter=null; if(meter&&meter.w) old=meter;
 if(meter&&meter.w&&(meter.fr||meter.mp>.02)){ const p=B.proj(h.x,1.3+h.y*.6,h.z),L=136,w=20,M=1.1,re=p.x>W-92; const x=re?p.x-62:p.x+42,y0=p.y+L*.52,Y=v=>y0-L*clamp(v/M,0,1); const al=meter.fr?1-clamp((meter.t-.35)/.2,0,1):1; g.globalAlpha=al; g.fillStyle='#1f1c4d'; rr(x-4,y0-L-4,w+8,L+8,11); g.fill(); g.save(); rr(x,y0-L,w,L,8); g.clip(); g.fillStyle='#4c4890'; g.fillRect(x,y0-L,w,L); const z=meter.w; g.fillStyle='#c9a63a'; g.fillRect(x,Y(meter.pt+z.g),w,Y(meter.pt-z.g)-Y(meter.pt+z.g)); g.fillStyle='#45ee8c'; { const o=Y(meter.pt+z.p),u=Y(meter.pt-z.p),h=Math.max(2,u-o); g.fillRect(x,(o+u-h)/2,w,h); } g.fillStyle='rgba(255,255,255,.92)'; g.fillRect(x+6,Y(meter.mp),w-12,y0-Y(meter.mp)); g.restore(); g.fillStyle='#fff'; rr(x-6,Y(meter.mp)-2.5,w+12,5,2.5); g.fill(); g.globalAlpha=1; }
 // Schwebetexte
 g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round'; floats=floats.filter(f=>(f.l-=dt*1.15)>0); for(const f of floats){ const p=B.proj(f.x,f.y,f.z),q=1-f.l,sc=q<.12?.5+q/.12*.6:Math.max(1,1.1-(q-.12)); g.save(); g.translate(clamp(p.x,70,W-70),p.y-18-q*26); g.scale(sc,sc); g.globalAlpha=Math.min(1,f.l*3); g.font='italic 800 '+(f.big?25:19)+'px Kanit,sans-serif'; g.lineWidth=7; g.strokeStyle='#1f1c4d'; g.strokeText(f.t,0,0); g.fillStyle=f.c; g.fillText(f.t,0,0); g.restore(); }
 // Joystick
 if(!sim.halt){ const a=inp.id!==null,q=a?{x:inp.ox,y:inp.oy}:heim(); let kx=q.x,ky=q.y; if(a){ kx=inp.x; ky=inp.y; } else if(sim.lehre&&sim.lehre.zeig){ kx+=sim.inp.x*46; ky+=sim.inp.z*46; } g.globalAlpha=a?.95:.6; g.fillStyle='rgba(31,28,77,.28)'; g.strokeStyle='rgba(255,255,255,.8)'; g.lineWidth=3; g.beginPath(); g.arc(q.x,q.y,JR,0,TAU); g.fill(); g.stroke(); g.fillStyle='#fff'; g.strokeStyle='#1f1c4d'; g.lineWidth=4; g.beginPath(); g.arc(kx,ky,27,0,TAU); g.fill(); g.stroke(); g.globalAlpha=1; }
 // Anzeigen
 if(WT()&&wett.art==='dreier'){ const z=uhrT(sim.wett.zeit); if($('ang').textContent!==z) $('ang').textContent=z; } if(art==='partie'&&!ot){ const z=uhrT(gt); if($('ang').textContent!==z) $('ang').textContent=z; } const u=Math.ceil(sim.clock); if(u!==jt){ jt=u; $('uhr').textContent=u; if(u<=3&&u>0&&sim.phase==='live') Ton.tick(); } { const r=u>4; if(r!==uhrRuhe){ uhrRuhe=r; $('uhrBox').hidden=r; } } const bl=$('block'); bl.classList.toggle('ruf',!!sim.scr||!!sim.pk); bl.classList.toggle('aus',!sim.pickMann&&(!sim.mine||!!sim.raus||(!sim.scr&&sim.scrCd>0)||sim.phase!=='live')); const kn=sim.def&&!sim.over?sim.knopf:'', frei=!sim.over&&!sim.solo&&!h.shot&&(b.st==='shot'||b.st==='loose'); let wt=WT()?'Wurf':sim.def?(sim.over?wb.textContent:kn==='reb'?'Rebound':kn==='block'?'Block':'Steal'):sim.mine||sim.over||sim.ft||h.shot||(sim.ob&&b.st==='pass'&&b.to===h)?'Wurf':frei?'Rebound':sim.ohne?'Ball fordern':'Ball!'; wb.classList.toggle('fordern',wt==='Ball fordern'); wb.classList.toggle('aus',!sim.over&&(sim.def?!kn:sim.mine&&sim.raus?true:sim.blind&&!sim.ohne&&!frei)); if(wb.textContent!==wt) wb.textContent=wt; wb.classList.toggle('reb',frei); wb.classList.toggle('jetzt',frei&&b.st==='loose'); if(sim.lehre) lehrer(dt); else if(sim.phase!=='ready') $('tipp').hidden=true;
}
/* Lernszene: Hand und kurzer Text (LEHRER in einstieg.js) */
const lehrer=dt=>LEHRER.takt(dt,{sim,heim:heim(),proj:(x,y,z)=>B.proj(x,y,z),marks,steuert:inp.id!==null,partner:TU()&&tur.partner,name:ZG()&&wett.name,wie:ZG()&&wett.wie,lob(){ Ton.perfekt(); buzz(VIB.gruen); rufe(wett.name+'!','','#5dff9b'); }});
let old=null, uhrRuhe=null; function rr(x,y,w,h,r){ g.beginPath(); g.roundRect(x,y,w,h,r); }

/* ---------- Takt ---------- */
function tick(now){ requestAnimationFrame(tick); DATEN.bild(now-last,state==='play'&&!paused); let dt=Math.min(.05,(now-last)/1000||0); last=now; schritt(dt); }
/* Die Logik läuft in festen Schritten (120 je Sekunde), der Bildschirm in seinem eigenen Takt (60, 90, 120). Ohne Ausgleich fallen auf ein Bild mal ein, mal zwei Schritte: Das sieht man als Ruckeln.
   Deshalb wird gezeichnet, wo Spieler und Ball genau zwischen den letzten beiden Schritten sind. An der Logik ändert das nichts. */
const alt=new Map(), echt=new Map(); let schaerfe=0, altSim=null;
const setz=(M,p)=>{ let q=M.get(p); if(!q) M.set(p,q={}); q.x=p.x; q.y=p.y; q.z=p.z; };
function merke(){ if(altSim!==sim){ alt.clear(); echt.clear(); altSim=sim; } for(const p of sim.all) setz(alt,p); setz(alt,sim.ball); }
function zwischen(k){ if(altSim!==sim||!alt.size) return false; for(const [p,q] of alt){ setz(echt,p); if(hyp(p.x-q.x,p.z-q.z)>.6) continue; p.x=q.x+(p.x-q.x)*k; p.y=q.y+(p.y-q.y)*k; p.z=q.z+(p.z-q.z)*k; } return true; }
function zurueck(){ for(const [p,q] of echt){ p.x=q.x; p.y=q.y; p.z=q.z; } }
function schritt(dt){ Kulisse.takt(dt,hoerbar(),sim,figs); if(wh&&wh.sim!==sim) whWeg(); if(wh){ if(!paused) T+=dt; whTakt(paused?0:dt); return; } if(paused){ zeichne(0); return; } if(halt>0){ halt-=dt; const z=Math.ceil(halt/HALT*3); if(z>0&&z!==gezaehlt){ gezaehlt=z; rufe(String(z)); Ton.klick(); } acc=0; zeichne(0); return; } T+=dt; if(state==='play') flug(); if(slowT>0){ slowT-=dt; if(slowT<=0) slow=1; } const sd=dt*slow;
 if(state==='play'){ sim.inp=window.__stick?window.__stick():stick(); if(jub&&sim.over) jubelWahl(); acc+=sd; sim.schluss=gt<=0&&mein!==geg; if(art==='partie'&&!ot) sim.zeit=gt; while(acc>=DT){ acc-=DT; if(acc<DT) merke(); sim.step(); } if(KA()&&sim.phase==='live') KAR.live(sim); if(TU()&&sim.phase==='live') tur.live(); if(art==='partie'&&!sim.ft&&sim.phase!=='ready'&&gt>0){ gt-=sd; if(gt<=0){ gt=0; if(!aus){ aus=true; horn(); } } } ereignisse(); if(KA()&&!sim.over) tafel(); if(sim.over&&next>0){ next-=dt; if(next<=0){ if(auf&&auf.tor&&!auf.gesehen&&gewonnen()) whStart(); else if(ruhig&&KA()&&sim.sieg&&sim.traube===sim.hero&&KAR.siegwurf()) AUFTRITT.an({art:'sieg',...KAR.siegwurf(),bild:KARTE.figur(KAR.K,{geste:'arme'})},()=>{ KAR.siegwurf(1); weiter(); }); else weiter(); } } } else { if(!(TI()&&titel.pokal)) sim.idle(dt); sim.ev.length=0; if(TI()&&titel.feier&&!ruhig){ B.hype=1; for(const f of FA) f.cheer=.3; if((fest-=dt)<0){ fest=.22; B.burst(rand(-4,4),rand(2.5,4.2),rand(1,8),22,['#ffd23f','#ff6f59','#1cbcab','#fff4dc'],1.6); } } }
 const z=state==='play'&&zwischen(acc/DT); zeichne(sd); if(z) zurueck(); if(state==='play') aufnehmen(sd); if(neuFest) festhalten();
 if(state==='play'){ frames.push(dt); if(frames.length>=120){ const a=frames.reduce((x,y)=>x+y)/120; frames=[]; if(a>.0195&&B.dpr>1.1&&!window.__test) schaerfe=Math.max(1,B.dpr-.3); } } }
function start(){ try{ B=new Buehne($('buehne')); }catch(e){ $('lade').remove(); $('kLos').textContent='3D geht auf diesem Gerät nicht'; return; }
 size(); angriff(); $('los').disabled=false; freiKnopf(); $('best').textContent=VER; KAR.heim(); EINSTIEG.start(); $('lade').classList.add('weg'); setTimeout(()=>$('lade').remove(),500); window.__G={get sim(){return sim},get B(){return B},get state(){return state},schritt,serie,get figs(){return figs},get pts(){return mein},get geg(){return geg},get gt(){return gt},set gt(v){gt=v},get side(){return side},get art(){return art},SV,get wh(){return wh},get auf(){return auf},gewonnen,scherben,jubel}; if(!window.__test) requestAnimationFrame(t=>{ last=t; tick(t); }); }
/* Erst wenn alle Dateien da sind: Liegt die Schrift schon im Speicher, wäre sie sonst schneller als die letzten Skripte, und das Spiel bliebe beim Start stehen */
if(window.THREE){ const da=new Promise(r=>document.readyState==='loading'?addEventListener('DOMContentLoaded',r,{once:true}):r()), go=()=>da.then(start); (document.fonts&&document.fonts.load?Promise.race([document.fonts.load('800 50px Kanit'),new Promise(r=>setTimeout(r,1200))]):Promise.resolve()).then(go,go); } else { $('lade').remove(); $('kLos').textContent='Laden fehlgeschlagen, bitte neu öffnen'; }
}
