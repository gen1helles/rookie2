'use strict';
/* Erster Start: Titelbildschirm, ein Spiel mit Tutorial, dann die Karriere. LEHRER zeigt in den Lernszenen (lehre.js) mit einer Hand, was zu tun ist, EINSTIEG führt neue Spieler vom ersten Spiel in die Karriere.
   LEHRER.takt läuft in jedem Bild einer Lernszene (spiel.js). o: {sim, heim (Mitte des Joysticks), proj, marks (Mitspieler auf dem Bildschirm), steuert (Daumen liegt auf)}
   Das Tempo bleibt immer gleich: keine Zeitlupe in den Lernszenen (Lukas, 23.12.2026: verwirrend). */
{
const $=i=>document.getElementById(i);
const LEHRER=(()=>{ let t=0,sim=null,war='',gelobt=0; const LAUF=1.25;
 const weg=()=>{ $('hand').hidden=true; $('tipp').classList.remove('hoch'); sim=null; war=''; };
 const knopf=()=>{ const r=$('wurf').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; };
 function takt(dt,o){ const s=o.sim,l=s.lehre; if(!l||s.over){ $('hand').hidden=true; if(l) text(''); if(!l) return; } if(sim!==s){ sim=s; t=0; gelobt=l.ok; } t+=dt;
  if(l.ok&&!gelobt){ gelobt=1; if(s.uebung&&!l.zeig) o.lob(); } if(s.over) return;
  const h=s.hero,k=l.art,w=h.shot,druck=w&&!w.done&&!w.pend,r=rimD(h),q=o.heim; let txt='',H=null; // H = [x, y, gedrückt]
  const tipp=(p,laeuft)=>[p[0],p[1],laeuft||t%.9<.5], wisch=()=>{ const m=o.marks[1],a=o.proj(h.x,1,h.z),p=knopf(); if(!m) return null; const x=m.x-a.x,y=m.y-a.y,d=Math.hypot(x,y)||1,u=(t%1.5)/1.5,e=Math.max(0,Math.min(1,(u-.2)*2.2)),c=e*e*(3-2*e)*120; return [p[0]+x/d*c,p[1]+y/d*c,u<.8]; }, ziehe=(dx,dy)=>{ const u=(t%LAUF)/LAUF,e=Math.min(1,u*1.7),c=e*e*(3-2*e); return [q.x+dx*c*66,q.y+dy*c*66,u<.86]; };
  if(l.zeig){ txt=o.name; if(k==='lob'){ if(s.mine) H=wisch(); } else H=druck||k==='drei'?tipp(knopf(),!!druck):s.inp.m?[q.x+s.inp.x*46,q.y+s.inp.z*46,1]:null; $('wurf').classList.toggle('an',!!druck); }
  else if(s.uebung){ txt=l.ok?'':o.wie; }
  else if(k==='laufen'){ const nah=r<LEHRE.NAH; $('wurf').hidden=!nah&&!w; if(w) ; else if(!nah||!l.ziel){ txt='Zum blauen Ring ziehen'; const z=l.ziel||[0,1],a=o.proj(h.x,0,h.z),b=o.proj(z[0],0,z[1]),d=Math.hypot(b.x-a.x,b.y-a.y)||1; if(!o.steuert) H=ziehe((b.x-a.x)/d,(b.y-a.y)/d); } else { txt='Jetzt drücken!'; H=tipp(knopf()); } }
  else if(k==='werfen'){ if(druck){ const gruen=w.mp>=w.pt-.05; txt='Im Grünen loslassen'; H=[...knopf(),!gruen]; } else if(!w){ txt='Drücken und halten'; H=tipp(knopf(),t%1.5<1.1); } }
  else if(k==='cross'){ if(!l.ok){ txt='Schnell hin und her'; if(!o.steuert||t>5){ const u=Math.sin(t*6.5); H=[q.x+u*60,q.y-6,1]; } } else if(!w){ txt='Ab zum Korb!'; if(r<LEHRE.NAH) H=tipp(knopf()); } }
  else if(k==='pass'){ if(!l.ok&&s.mine){ txt=PC.an?'Maus zu '+o.partner+', Rechtsklick':'Vom Wurf-Knopf zu '+o.partner+' wischen'; H=wisch(); } }
  else if(k==='def'){ const m=s.shooter&&s.shooter(); if(s.knopf==='block'&&m&&m.y>.04){ txt='Block!'; H=tipp(knopf(),1); } else if(l.ziel) txt='Bleib auf dem blauen Ring'; }
  text(PC.text(txt)); if(PC.an) H=null; $('tipp').classList.toggle('hoch',k==='pass'&&!s.uebung); const e=$('hand'); e.hidden=!H; if(H){ e.style.transform=`translate(${H[0].toFixed(1)}px,${H[1].toFixed(1)}px)`; e.classList.toggle('druck',!!H[2]); } }
 function text(x){ if(x===war) return; war=x; $('tipp').hidden=!x; if(x) $('tipp').firstElementChild.textContent=x; }
 return {takt,weg}; })();
window.LEHRER=LEHRER;

/* ---------- Der Weg eines neuen Spielers ---------- E.teil: spiel (Titelbildschirm, dann 3 gegen 3 bis 11), wahl („Karriere starten“ oder „Nochmal?“), fertig. Nur wer noch nie gespielt hat, kommt hierher.
   PLAN: Was die ersten Angriffe zeigen, immer Offense und Defense im Wechsel wie in jedem Spiel. frei = ganz normaler Angriff. Hat er etwas schon von selbst gemacht (E.kann), ist der Angriff normal.
   nr: Stelle im Plan, vers: Versuche, frei: Partie ohne Tutorial („Nochmal?“), sieg: 1/0, null = nicht zu Ende gespielt. S: Spielstand wie beim Turnier. */
const KEY='rookie2_einstieg', SZ='rookie2_szene_ein', ZIEL=11, N=NAMEN, MAX=2, PLAN=['laufen','def','werfen','frei','pass','frei','cross']; // MAX: So oft wird eine Lernszene höchstens wiederholt
const lies=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } }, hat=k=>{ try{ return localStorage.getItem(k)!=null; }catch(e){ return false; } };
const merke=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(E)); }catch(e){} }, karriere=()=>KARH.PL.some(p=>p.K||p.sperre), null0=()=>({st:'spiel',m:0,g:0,side:'off',ft:0,foul:{off:0,def:0}});
/* Die App auf dem iPhone hat einen eigenen Speicher, der Link aus einem eingebauten Browser trägt #weiter. Beide kommen erst nach dem ersten Spiel ins Spiel (INST.frage), deshalb geht es dort gleich mit der Wahl weiter. */
const schon=()=>location.hash==='#weiter'||navigator.standalone===true;
let E=lies(KEY); if(!E&&(!window.__test||window.__neu)&&!hat('rookie2_v1')&&!karriere()) E={v:2,teil:schon()?'wahl':'spiel',nr:0,vers:0,kann:{},plan:[...PLAN],frei:0,sieg:null,S:null0(),frisch:1};
/* Wer in 0.15 oder 0.16 mitten im Einstieg aufgehört hat: Der Spielstand bleibt, die Lernszenen sind dann vorbei */
if(E&&E.v!==2) E={v:2,teil:E.teil==='fertig'?'fertig':E.teil==='spiel'?'spiel':'wahl',nr:0,vers:0,kann:{},plan:[...PLAN],frei:E.nr>=5?1:0,sieg:E.teil==='spiel'?null:E.sieg,S:E.nr>=5?E.S:null0()};
if(location.hash==='#weiter') history.replaceState(history.state,'',location.pathname+location.search);
const offen=()=>!!E&&E.teil!=='fertig'&&!karriere(), kenn=()=>[E.nr,E.vers,E.S.m,E.S.g,E.S.side].join(), stand=()=>E.S.m+':'+E.S.g, los=()=>E.nr||E.S.m||E.S.g;
const zeigt=k=>k&&k!=='frei'&&!E.kann[k], lern=()=>!E.frei&&zeigt(E.plan[E.nr])?E.plan[E.nr]:null, tutorial=()=>!E.frei&&E.plan.slice(E.nr).some(zeigt);
const GEGNER={id:'ein',name:'Rot',kurz:'Rot',jersey:0xff4657,shorts:0x4a1f4f,num:'#ffffff',tm:{}}, ST={lay:.7,mid:.66,drei:.6,drib:.62,speed:.64,pas:.6,def:.6,reb:.6,lob:.5};
const tur={ein:1,ziel:ZIEL,ort:'frei',partner:N.RIVALE.kurz,get S(){ return E.S; },live(){},team:()=>GEGNER,koepfe:()=>({A:{1:N.RIVALE.look,2:N.STRASSE.ben.look},B:{}}), get tutorial(){ return tutorial(); },
 params(){ const l=!E.S.ft&&lern(); return {ort:'frei',n:3,lvl:0,tm:{},st:{...ST},...(l?{lehre:{art:l,vers:E.vers}}:{fluss:!E.S.ft&&!tutorial()})}; },
 ereignis(e,s){ const k=e.type==='pass'&&s.passer===s.hero?'pass':e.type==='cross'&&e.res!=='cut'&&!s.def?'cross':''; if(k&&!E.kann[k]){ E.kann[k]=1; merke(); } },
 korb(wir,pts){ const n=pts===3?2:1; E.S[wir?'m':'g']+=n; merke(); SPIEL.merke(); return n; },
 weiter(o,side,foul,bonus){ const S=E.S,l=SPIEL.sim.lehre,tut=tutorial()||!!l;
  if(l&&!SPIEL.sim.def&&!l.ok&&o.why!=='score'&&E.vers<MAX){ E.vers++; S.side=side; S.ft=0; }
  else { /* Getroffen, ohne das Neue zu machen: Das Spiel geht weiter, die Lernszene kommt später einmal wieder */ if(l){ const noch=!l.ok&&o.why==='score'&&!E.spaet; E.kann[l.art]=noch?0:1; if(noch){ E.spaet=1; E.plan.push('frei',l.art); } }
   const reach=o.why==='foul'&&!o.ft; S.foul={...foul}; S.ft=o.ft?1:reach&&foul[side]>=bonus?1:0; S.side=S.ft||reach?side:side==='off'?'def':'off'; if(tut&&S.side!==side){ E.nr++; E.vers=0; } }
  merke(); return S.m>=ZIEL||S.g>=ZIEL; },
 fertig(){ E.sieg=E.S.m>=ZIEL?1:0; E.teil='wahl'; merke(); Kulisse.ende(!!E.sieg); heim(E.sieg); },
 szene(){ const z=lies(SZ); return z&&z.v===VERSION&&z.k===kenn()?z:null; }, halte(z){ try{ localStorage.setItem(SZ,JSON.stringify({...z,k:kenn()})); }catch(e){} }};
const spiele=()=>{ $('auf').hidden=true; E.teil='spiel'; merke(); const V=SPIEL.einst(); V.tipps=Math.max(V.tipps,3); V.tippsD=Math.max(V.tippsD,1); $('kar').hidden=true; KARH.hausZu(); SPIEL.turnier(tur); };
/* Titelbildschirm vor dem ersten Spiel, danach die Wahl. jubel: Konfetti nach einem Sieg */
function heim(jubel){ $('heim').hidden=true; KARH.hausZu(); $('kar').hidden=true; const wahl=E.teil==='wahl'; $('auf').hidden=wahl; if(!wahl){ SPIEL.menue(); $('jetzt').textContent=los()?'Weiter '+stand():'Jetzt spielen'; return; }
 try{ localStorage.removeItem(SZ); }catch(e){} const t={...KAR.titel(),feier:!!jubel}; SPIEL.platz(t); if(jubel) setTimeout(()=>{ t.feier=false; },4000);
 const mitten=E.sieg==null&&los(); KARH.zeige(`<h2 class="mitte">${E.sieg==null?'Freiplatz':(E.sieg?'Sieg ':'Niederlage ')+stand()}</h2>`+KARH.G('Karriere starten','kW')+KARH.G('Platzhirsch','zuPH')+KARH.G(mitten?'Weiter '+stand():E.sieg==null?'Freiplatz spielen':'Nochmal?','kN','leise'),1);
 KARH.klick('kN',()=>{ if(E.sieg!=null){ Object.assign(E,{S:null0(),frei:1,sieg:null}); } spiele(); }); KARH.klick('kW',()=>INST.frage(frau)); KARH.klick('zuPH',()=>GNUI.auf()); }
/* Jemand am Zaun fragt nach dem Namen */
function frau(){ KARH.rede(STORY.EIN.wer,STORY.EIN[E.sieg==null?'frei':E.sieg?'sieg':'aus'],KARH.G('Name sagen','kW'),()=>KARH.klick('kW',KARH.erstellen),'zaun'); }
$('jetzt').onclick=()=>{ Ton.init(); Ton.klick(); spiele(); };
window.EINSTIEG={get offen(){ return offen(); },heim, /* Hier führt die Zurück-Geste aus der App */ get wahl(){ return offen()&&E.teil==='wahl'&&!!$('zuPH'); },
 start(){ if(!offen()||!E.frisch) return; delete E.frisch; SPIEL.einst().neu=1; merke(); },
 skip(){ E.teil='wahl'; E.sieg=null; merke(); heim(); }, fertig(){ if(!E||E.teil==='fertig') return 0; E.teil='fertig'; merke(); return 1; }};
}
