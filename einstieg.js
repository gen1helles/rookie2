'use strict';
/* Erster Start: sofort aufs Feld. LEHRER zeigt in den Lernszenen (lehre.js) mit einer Hand, was zu tun ist, EINSTIEG führt neue Spieler vom ersten Spiel in die Karriere.
   LEHRER.takt läuft in jedem Bild einer Lernszene (spiel.js). o: {sim, heim (Mitte des Joysticks), proj, marks (Mitspieler auf dem Bildschirm), zeit (Zeitlupe), steuert (Daumen liegt auf)} */
{
const $=i=>document.getElementById(i);
const LEHRER=(()=>{ let t=0,sim=null,war='',lang=0,gelobt=0; const LAUF=1.25;
 const weg=()=>{ $('hand').hidden=true; sim=null; war=''; };
 const knopf=()=>{ const r=$('wurf').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; };
 function takt(dt,o){ const s=o.sim,l=s.lehre; if(!l||s.over){ $('hand').hidden=true; if(l) text(''); if(!l) return; } if(sim!==s){ sim=s; t=lang=0; gelobt=l.ok; } t+=dt;
  if(l.ok&&!gelobt){ gelobt=1; if(s.uebung&&!l.zeig) o.lob(); } if(s.over) return;
  const h=s.hero,k=l.art,w=h.shot,druck=w&&!w.done&&!w.pend,r=rimD(h),q=o.heim; let txt='',H=null; // H = [x, y, gedrückt]
  const tipp=(p,laeuft)=>[p[0],p[1],laeuft||t%.9<.5], ziehe=(dx,dy)=>{ const u=(t%LAUF)/LAUF,e=Math.min(1,u*1.7),c=e*e*(3-2*e); return [q.x+dx*c*66,q.y+dy*c*66,u<.86]; }, halt=(f,bis)=>{ if(lang<bis){ lang+=dt; o.zeit(f,.12); } };
  if(l.zeig){ txt=o.name; if(k==='lob'){ const m=o.marks[1]; if(m&&s.mine) H=tipp([m.x,m.y-10]); } else H=druck||k==='drei'?tipp(knopf(),!!druck):s.inp.m?[q.x+s.inp.x*46,q.y+s.inp.z*46,1]:null; $('wurf').classList.toggle('an',!!druck); }
  else if(s.uebung){ txt=l.ok?'':o.wie; }
  else if(k==='laufen'){ const nah=r<LEHRE.NAH; $('wurf').hidden=!nah&&!w; if(w) ; else if(!nah||!l.ziel){ txt='Zum blauen Ring ziehen'; const z=l.ziel||[0,1],a=o.proj(h.x,0,h.z),b=o.proj(z[0],0,z[1]),d=Math.hypot(b.x-a.x,b.y-a.y)||1; if(!o.steuert) H=ziehe((b.x-a.x)/d,(b.y-a.y)/d); } else { txt='Jetzt drücken!'; H=tipp(knopf()); halt(.3,1.1); } }
  else if(k==='werfen'){ if(druck){ const gruen=w.mp>=w.pt-.05; txt='Im Grünen loslassen'; H=[...knopf(),!gruen]; if(w.mp>.35) halt(.38,1); } else if(!w){ txt='Drücken und halten'; H=tipp(knopf(),t%1.5<1.1); } }
  else if(k==='cross'){ if(!l.ok){ txt='Schnell hin und her'; if(!o.steuert||t>5){ const u=Math.sin(t*6.5); H=[q.x+u*60,q.y-6,1]; } } else if(!w){ txt='Ab zum Korb!'; if(r<LEHRE.NAH) H=tipp(knopf()); } }
  else if(k==='pass'){ if(!l.ok&&s.mine){ txt=o.partner+' antippen'; const m=o.marks[1]; if(m) H=tipp([m.x,m.y-10]); } }
  else if(k==='def'){ const m=s.shooter&&s.shooter(); if(s.knopf==='block'&&m&&m.y>.04){ txt='Block!'; H=tipp(knopf(),1); halt(.4,.5); } else if(l.ziel) txt='Bleib auf dem blauen Ring'; }
  text(txt); const e=$('hand'); e.hidden=!H; if(H){ e.style.transform=`translate(${H[0].toFixed(1)}px,${H[1].toFixed(1)}px)`; e.classList.toggle('druck',!!H[2]); } }
 function text(x){ if(x===war) return; war=x; $('tipp').hidden=!x; if(x) $('tipp').firstElementChild.textContent=x; }
 return {takt,weg}; })();
window.LEHRER=LEHRER;

/* ---------- Der Weg eines neuen Spielers ---------- E.teil: spiel (3 gegen 3 bis 7), szene (jemand am Zaun fragt nach dem Namen), app (Anleitung zum Installieren), neu (Spieler erstellen), fertig.
   nr: Szene im Spiel, die ersten fünf sind Lernszenen. vers: Versuche. S: Spielstand wie beim Turnier. Nur wer noch nie gespielt hat, kommt hierher. */
const KEY='rookie2_einstieg', SZ='rookie2_szene_ein', ZIEL=7, N=NAMEN, MAX=2; // MAX: So oft wird eine Lernszene höchstens wiederholt
const lies=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } }, hat=k=>{ try{ return localStorage.getItem(k)!=null; }catch(e){ return false; } };
const merke=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(E)); }catch(e){} }, karriere=()=>KARH.PL.some(p=>p.K||p.sperre);
/* War er schon woanders auf dem Feld, geht es gleich mit dem Erstellen weiter: Die App auf dem iPhone hat einen eigenen Speicher (Cookie), der Link aus einem eingebauten Browser trägt #weiter. */
const KEKS='rookie_ein', schon=()=>location.hash==='#weiter'||new RegExp('(^|; )'+KEKS+'=1').test(document.cookie), backe=()=>{ try{ document.cookie=KEKS+'=1; path='+location.pathname.replace(/[^/]*$/,'')+'; max-age=2592000; SameSite=Lax'; }catch(e){} };
let E=lies(KEY); if(!E&&(!window.__test||window.__neu)&&!hat('rookie2_v1')&&!karriere()) E={v:1,teil:schon()?'neu':'spiel',nr:0,vers:0,sieg:0,S:{st:'spiel',m:0,g:0,side:'off',ft:0,foul:{off:0,def:0}},frisch:1};
if(location.hash==='#weiter') history.replaceState(history.state,'',location.pathname+location.search);
const offen=()=>!!E&&E.teil!=='fertig'&&!karriere(), kenn=()=>[E.nr,E.vers,E.S.m,E.S.g,E.S.side].join();
const GEGNER={id:'ein',name:'Rot',kurz:'Rot',jersey:0xff4657,shorts:0x4a1f4f,num:'#ffffff',tm:{}}, ST={lay:.57,mid:.6,drei:.55,drib:.6,speed:.6,pas:.55,def:.55,reb:.55,lob:.5};
const tur={ein:1,ziel:ZIEL,ort:'frei',partner:N.RIVALE.kurz,get S(){ return E.S; },live(){},team:()=>GEGNER,koepfe:()=>({A:{1:N.RIVALE.look,2:N.STRASSE.ben.look},B:{}}),
 params:()=>({ort:'frei',n:3,lvl:.1,tm:{},st:{...ST},...(E.nr<LEHRE.FOLGE.length?{lehre:{art:LEHRE.FOLGE[E.nr],vers:E.vers}}:{fluss:!E.S.ft})}),
 korb(wir,pts){ const n=pts===3?2:1; E.S[wir?'m':'g']+=n; merke(); SPIEL.merke(); return n; },
 weiter(o,side,foul,bonus){ const S=E.S,L=LEHRE.FOLGE.length,l=SPIEL.sim.lehre; if(l){ if(l.ok||E.vers>=MAX){ E.nr++; E.vers=0; } else E.vers++; S.side=E.nr===L-1?'def':'off'; S.ft=0; if(E.nr>=L){ const V=SPIEL.einst(); V.tipps=Math.max(V.tipps,3); V.tippsD=Math.max(V.tippsD,1); } }
  else { const reach=o.why==='foul'&&!o.ft; S.foul={...foul}; S.ft=o.ft?1:reach&&foul[side]>=bonus?1:0; S.side=S.ft||reach?side:side==='off'?'def':'off'; } merke(); return S.m>=ZIEL||S.g>=ZIEL; },
 fertig(){ E.sieg=E.S.m>=ZIEL?1:0; zu('szene'); },
 szene(){ const z=lies(SZ); return z&&z.v===VERSION&&z.k===kenn()?z:null; }, halte(z){ try{ localStorage.setItem(SZ,JSON.stringify({...z,k:kenn()})); }catch(e){} }};
const zu=teil=>{ E.teil=teil; merke(); weiter(); };
function weiter(){ for(const i of['heim','kar']) $(i).hidden=true; if(E.teil==='spiel'){ SPIEL.turnier(tur); return; } try{ localStorage.removeItem(SZ); }catch(e){} SPIEL.menue(); backe();
 if(E.teil==='szene'){ const s=STORY.EIN[E.sieg?'sieg':'aus']; KARH.rede(STORY.EIN.wer,s,KARH.G('Name sagen','kW'),()=>KARH.klick('kW',()=>zu('app'))); } else if(E.teil==='app') INST.frage(()=>zu('neu')); else KARH.erstellen(); }
window.EINSTIEG={get offen(){ return offen(); },weiter,
 start(){ if(!offen()) return; if(E.frisch){ delete E.frisch; const V=SPIEL.einst(); V.neu=1; merke(); } weiter(); },
 knopf:()=>E.teil!=='spiel'?'Weiter':E.nr||E.S.m||E.S.g?`Weiter ${E.S.m}:${E.S.g}`:'Erstes Spiel',
 skip:()=>zu('app'), fertig(){ if(!E||E.teil==='fertig') return 0; E.teil='fertig'; merke(); return 1; }};
}
