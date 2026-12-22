'use strict';
/* Testdaten: Das Spiel zählt still mit, nur auf diesem Gerät. Nichts wird gesendet. In den Einstellungen legt „Testdaten kopieren“ eine kurze Zusammenfassung (höchstens MAX Zeichen) in die Zwischenablage.
   Es gibt nur Summen, kein Protokoll, deshalb bleibt der Speicher klein. Gezählt wird je Versionsreihe (0.10.7, auch 0.10.7.1), danach geht es bei null los. Keine Texte aus der Story hineinschreiben.
   Zählen darf das Spiel nie stören: Jeder Aufruf von außen läuft durch still(). */
{
const KEY='rookie2_testdaten', MAX=2000, SAISONS=8, FEHLER=5, $=i=>document.getElementById(i);
const REIHE=VERSION.split('.').slice(0,3).join('.'), neu=()=>({reihe:REIHE,seit:Date.now(),v:[],S:{},G:{},w:{},def:[0,0,0],va:{},fb:{},mv:{},pass:[0,0],bz:{},po:{},raf:[0,0,0],er:[0,0],z:{},bild:[0,0,0],lahm:0,F:[],nix:{}});
let D; try{ D=JSON.parse(localStorage.getItem(KEY)); }catch(e){} if(!D||D.reihe!==REIHE) D={...neu(),...(D&&D.lauf?{lauf:D.lauf}:{})}; else D={...neu(),...D}; if(!D.v.includes(VERSION)) D.v.push(VERSION);
let warte=0; const merke=()=>{ if(!warte) warte=setTimeout(()=>{ warte=0; try{ localStorage.setItem(KEY,JSON.stringify(D)); }catch(e){} },1500); };
const plus=(o,k,L)=>{ const a=o[k]||(o[k]=L.map(()=>0)); L.forEach((v,i)=>{ a[i]=+(a[i]+v).toFixed(2); }); return a; };
function fehler(t){ t=String(t).replace(/https?:\/\/[^\s/]+\/(\S*\/)?/g,'').replace(/\s+/g,' ').slice(0,110); const f=D.F.find(q=>q[0]===t); if(f) f[1]++; else { D.F.push([t,1]); if(D.F.length>FEHLER) D.F.shift(); } merke(); }
const still=f=>(...a)=>{ try{ return f(...a); }catch(e){ fehler('daten: '+e.message); } };
addEventListener('error',e=>fehler((e.message||'Datei fehlt')+(e.filename?' '+e.filename+':'+e.lineno:''))); addEventListener('unhandledrejection',e=>fehler('Promise: '+((e.reason&&e.reason.message)||e.reason)));

/* ---------- Ein Angriff ---------- A sammelt bis zum Ende, was passiert ist */
/* G: das laufende Spiel, liegt mit im Speicher, sonst fehlt nach einem Neustart der Anfang */
let A=null,vor=null,G=D.lauf||(D.lauf={sig:'',pg:0,gut:0,schl:0});
const vorher=K=>{ const S=K.spiel; vor={m:S.m,g:S.g,sig:K.id+'|'+(K.liga?K.liga.jahr+'.'+(K.liga.po?'p':'')+K.liga.spiele.length:K.nr),vl:S.vl.length}; if(G.sig!==vor.sig) G=D.lauf={sig:vor.sig,pg:0,gut:0,schl:0}; };
function ereignis(K,e,s){ const S=K.spiel,h=s.hero; if(!A||A.s!==s) A={s,fake:0,mit:'',pkt:0};
 for(let i=vor.vl;i<S.vl.length;i++){ const a=S.vl[i][2]; if(a>0) G.gut++; else if(a<0) G.schl++; }
 const M=e.type==='cross'?e.mv:e.type==='move'&&e.p===h?e.k:e.type==='shot'&&h.shot&&h.shot.float?'float':e.type==='lob'&&!s.def?'lob':''; if(M) plus(D.mv,M,[1]); if(e.type==='score'&&s.last&&s.last.lob&&!s.def) plus(D.mv,'lob Treffer',[1]);
 if(e.type==='fake') A.fake=1; else if(e.type==='mshot') A.mit=s.passer===h?'pass':'mit';
 else if(e.type==='shot'&&!s.ft){ const f=e.gr==='perfekt'?0:e.gr==='gut'?1:e.gr==='früh'?2:e.gr==='spät'?3:4,Z=[1,e.made?1:0,0,0,0,0,0]; if(f<4) Z[2+f]=1; Z[6]=e.c>.6?1:0; plus(D.w,e.dunk?'Dunk':e.lay?'Korbleger':e.three?'Dreier':'Midrange',Z); A.mit='ich'; }
 else if(e.type==='score'&&!s.def){ A.pkt+=e.pts; if(e.by===h) G.pg+=e.pts; }
 if(e.type==='end'&&!s.ft&&!A.aus){ A.aus=1;
  if(s.def){ D.def[0]++; D.def[1]+=e.why==='score'?e.pts||0:0; if(e.why==='steal'||e.why==='intercept'||e.why==='block') D.def[2]++; }
  else { const weg=A.mit==='pass'||A.mit==='mit'?1:A.fake?2:0,Z=[1,A.pkt,0,0,0]; Z[2+weg]=1; if(A.mit==='pass') plus(D,'pass',[1,A.pkt?1:0]); if(s.brk) plus(D.fb,s.brk.art,Z); else if(s.vari||s.n>3) plus(D.va,s.vari||'normal',Z); } }
 merke(); }

/* ---------- Ein Spiel ---------- p = plan() vor dem Abpfiff */
function partie(K,p,rolle){ const b=K.bericht; if(!b||b.box.pkt==null) return; const L=K.liga,sieg=b.m>b.gg?1:0,k=(K.id||'').slice(-3)+(L?' Jahr '+L.jahr:' College');
 const s=D.S[k]||(D.S[k]={r:{},x:[0,0,0,0,0,0,0]}); s.r[rolle]=(s.r[rolle]||0)+1; plus(s,'x',[1,sieg,b.note,b.box.pkt,G.pg,G.gut,G.schl]); const Q=Object.keys(D.S); if(Q.length>SAISONS) delete D.S[Q[0]];
 const d=L?p.r-p.ich:0; plus(D.G,!L?'College':d>4?'stärker':d<-4?'schwächer':'gleich',[1,sieg,b.m-b.gg]); if(p.top&&/^Pokal/.test(p.top)) plus(D.po,p.top.replace('Pokal-',''),[1,sieg]); if(L&&L.po) plus(D.po,'Playoffs',[1,sieg]); G=D.lauf={sig:'',pg:0,gut:0,schl:0}; merke(); }

/* ---------- Bildschirme ---------- wie lange er steht, und ob Tippen ohne Wirkung bleibt */
let S0=['',0],bzT=''; const lang=n=>{ const t=(Date.now()-S0[1])/1000; if(S0[0]&&t<180) plus(D.z,S0[0],[1,t]); S0=[n,Date.now()]; };
function schirm(K){ lang(K.phase==='spiel'?'':K.phase); const L=K.liga; if(K.phase==='block'&&L.bzE){ const t=K.id+L.jahr+'.'+L.nr; if(t!==bzT&&D.bzT!==t){ D.bzT=bzT=t; plus(D.bz,['leicht','mittel','schwer'][L.bzE.st],[1,L.bzE.ok?1:0]); } } merke(); }
let dreh=0,taps=[]; if($('kar')) new MutationObserver(()=>{ dreh=Date.now(); taps=[]; }).observe($('kar'),{childList:true,subtree:true,attributes:true});
addEventListener('pointerup',e=>{ const b=e.target.closest&&e.target.closest('#kar button'); if(!b||b.disabled) return; const j=Date.now(); taps=taps.filter(t=>j-t<5000); taps.push(j); if(taps.length>=4&&j-dreh>1500){ const n=KAR.K?KAR.K.phase:'?'; D.nix[n]=(D.nix[n]||0)+1; taps=[]; merke(); } },true);
/* Bilder je Sekunde, nur im Spiel. ms = Abstand zum letzten Bild */
let bn=0; const bild=(ms,spielt)=>{ if(!spielt||ms>1500) return; D.bild[0]++; D.bild[1]+=ms; if(ms>50) D.bild[2]++; if(ms>400) D.lahm++; if(++bn>600){ bn=0; D.bild[1]=Math.round(D.bild[1]); merke(); } };

/* ---------- Der Text ---------- */
const k1=v=>(Math.round(v*10)/10).toString().replace('.',','), pz=(a,b)=>b?Math.round(100*a/b)+'%':'–', L=(o,f)=>Object.entries(o).map(([k,v])=>f(k,v)).join(' | ')||'–', weg=v=>['Zug','Pass','Fake'].map((n,i)=>v[2+i]?n+' '+v[2+i]:'').filter(Boolean).join(', ');
function text(){ const g=Object.values(D.G).reduce((s,v)=>s+v[0],0), B=D.bild, Z=[
 `Rookie Testdaten ${D.v.join(', ')} | seit ${new Date(D.seit).toLocaleDateString('de-DE')} | ${g} Spiele | ${innerWidth}×${innerHeight}`,
 'Saisons: '+L(D.S,(k,s)=>{ const x=s.x,n=x[0]; return `${k} ${Object.entries(s.r).map(([r,m])=>r+' '+m).join('/')}: ${x[1]}–${n-x[1]}, Bewertung ${k1(x[2]/n)}, Punkte ${k1(x[3]/n)} (gespielt ${k1(x[4]/n)}), gute/schlechte Szenen ${k1(x[5]/n)}/${k1(x[6]/n)}`; }),
 'Gegner: '+L(D.G,(k,v)=>`${k} ${v[1]}–${v[0]-v[1]} (Ø ${v[2]>0?'+':''}${k1(v[2]/v[0])})`),
 'Pokal/Playoffs: '+L(D.po,(k,v)=>`${k} ${v[1]}–${v[0]-v[1]}`),
 'Blockziele: '+L(D.bz,(k,v)=>`${k} ${v[1]}/${v[0]}`),
 'Würfe: '+L(D.w,(k,v)=>`${k} ${v[1]}/${v[0]} ${pz(v[1],v[0])}, perfekt ${v[2]} gut ${v[3]} früh ${v[4]} spät ${v[5]}, eng ${v[6]}`),
 `Pässe zum Wurf: ${D.pass[1]}/${D.pass[0]}`,
 `Defense: ${D.def[0]} Angriffe, ${k1(D.def[1]/Math.max(1,D.def[0]))} Punkte je Angriff, ${D.def[2]} Ballgewinne`,
 'Gegen Variante: '+L(D.va,(k,v)=>`${k} ${v[0]}×, ${k1(v[1]/v[0])} P (${weg(v)})`),
 'Fastbreak: '+L(D.fb,(k,v)=>`${k} ${v[0]}×, ${k1(v[1]/v[0])} P (${weg(v)})`),
 'Aktionen: '+L(D.mv,(k,v)=>k+' '+v[0]),
 `Zeitraffer: ${D.raf[1]} von ${D.raf[0]} übersprungen${D.raf[1]?', nach '+k1(D.raf[2]/D.raf[1])+' s':''}`,
 `Ereignisse: ${D.er[0]}× oben, ${D.er[1]}× unten`,
 `Technik: ${B[0]?Math.round(1000*B[0]/Math.max(1,B[1])):'–'} Bilder/s, ${pz(B[2],B[0])} langsam, ${D.lahm} Hänger | Tippen ohne Wirkung: ${L(D.nix,(k,v)=>k+' '+v)}`,
 'Fehler: '+(D.F.map(f=>f[1]+'× '+f[0]).join(' | ')||'keine'),
 'Sekunden je Bildschirm: '+Object.entries(D.z).sort((a,b)=>b[1][1]-a[1][1]).slice(0,10).map(([k,v])=>`${k} ${k1(v[1]/v[0])} (${v[0]}×)`).join(', ')];
 const ende='\nMein Eindruck: '; let t=Z.join('\n'); if(t.length>MAX-ende.length) t=t.slice(0,MAX-ende.length-1)+'…'; return t+ende; }
/* Zwischenablage. Geht sie nicht, erscheint der Text zum Markieren. */
async function kopiere(){ const t=text(); try{ await navigator.clipboard.writeText(t); return true; }catch(e){} const a=$('datT'); a.value=t; a.hidden=false; a.focus(); a.select(); try{ return document.execCommand('copy')&&(a.hidden=true); }catch(e){ return false; } }
const b=$('datB'); b.onclick=()=>{ Ton.klick(); kopiere().then(ok=>{ b.textContent=ok?'Kopiert ✓':'Text markieren und kopieren'; setTimeout(()=>{ b.textContent='Testdaten kopieren'; },2500); }); };
window.DATEN={vorher:still(vorher),ereignis:still(ereignis),partie:still(partie),schirm:still(schirm),bild:still(bild),raffer:still((weg,s)=>{ plus(D,'raf',[1,weg?1:0,weg?s:0]); merke(); }),wahl:still(i=>{ D.er[i]++; merke(); }),text,get D(){ return D; }};
}
