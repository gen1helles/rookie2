'use strict';
/* Testdaten: Das Spiel zählt still mit, nur auf diesem Gerät. Nichts wird gesendet. In den Einstellungen legt „Testdaten kopieren“ eine kurze Zusammenfassung (höchstens MAX Zeichen) in die Zwischenablage.
   Es gibt nur Summen, kein Protokoll, deshalb bleibt der Speicher klein. Gezählt wird je Versionsreihe (0.10.7, auch 0.10.7.1). Bei einer neuen Reihe wandert die alte nach D.alt und bleibt dort (seit 1.0.3), der Text hat je Reihe einen eigenen Abschnitt. Keine Texte aus der Story hineinschreiben.
   Zählen darf das Spiel nie stören: Jeder Aufruf von außen läuft durch still(). */
{
const KEY='rookie2_testdaten', MAX=2000, ALLE=6000, REIHEN=20, SAISONS=8, FEHLER=5, $=i=>document.getElementById(i);
const REIHE=VERSION.split('.').slice(0,3).join('.'), neu=()=>({reihe:REIHE,seit:Date.now(),v:[],S:{},G:{},w:{},def:[0,0,0,0,0,0],sp:[0,0,0,0,0],alt:[],va:{},fb:{},mv:{},pass:[0,0],bz:{},po:{},raf:[0,0,0],vh:{},er:[0,0],z:{},bild:[0,0,0],lahm:0,F:[],nix:{},gn:{},zo:{},sn:{},sr:{},ol:{}});
/* Was von einer alten Reihe bleibt: alles, was über das Spielen etwas sagt */
function ablage(d){ if(!d.reihe||!Object.keys(d.G||{}).length&&!(d.def&&d.def[0])&&!(d.gn&&d.gn.erg)) return null; const {reihe,seit,v,S,G,w,def,sp,va,fb,mv,pass,bz,po,vh,F,gn,zo,sn,sr,ol}=d; return {reihe,seit,v,S,G,w,def,sp,va,fb,mv,pass,bz,po,vh,F,gn,zo,sn,sr,ol}; }
let D; try{ D=JSON.parse(localStorage.getItem(KEY)); }catch(e){} if(!D||D.reihe!==REIHE) D={...neu(),...(D?{lauf:D.lauf,alt:[...(D.alt||[]),ablage(D)].filter(Boolean).slice(-REIHEN)}:{})}; else D={...neu(),...D}; if(!D.v.includes(VERSION)) D.v.push(VERSION);
let warte=0; const merke=()=>{ if(!warte) warte=setTimeout(()=>{ warte=0; try{ localStorage.setItem(KEY,JSON.stringify(D)); }catch(e){} },1500); };
const plus=(o,k,L)=>{ const a=o[k]||(o[k]=L.map(()=>0)); L.forEach((v,i)=>{ a[i]=+((a[i]||0)+v).toFixed(2); }); return a; };
function fehler(t){ t=String(t).replace(/https?:\/\/[^\s/]+\/(\S*\/)?/g,'').replace(/\s+/g,' ').slice(0,110); const f=D.F.find(q=>q[0]===t); if(f) f[1]++; else { D.F.push([t,1]); if(D.F.length>FEHLER) D.F.shift(); } merke(); }
const still=f=>(...a)=>{ try{ return f(...a); }catch(e){ fehler('daten: '+e.message); } };
addEventListener('error',e=>fehler((e.message||'Datei fehlt')+(e.filename?' '+e.filename+':'+e.lineno:''))); addEventListener('unhandledrejection',e=>fehler('Promise: '+((e.reason&&e.reason.message)||e.reason)));

/* ---------- Ein Angriff ---------- A sammelt bis zum Ende, was passiert ist */
/* G: das laufende Spiel, liegt mit im Speicher, sonst fehlt nach einem Neustart der Anfang */
let A=null,vor=null,leer=()=>({sig:'',pg:0,gut:0,schl:0,cr:0,az:0}),G=D.lauf||(D.lauf=leer());
const vorher=K=>{ const S=K.spiel; vor={m:S.m,g:S.g,sig:K.id+'|'+(K.liga?K.liga.jahr+'.'+(K.liga.po?'p':'')+K.liga.spiele.length:K.nr),vl:S.vl.length}; if(G.sig!==vor.sig) G=D.lauf={...leer(),sig:vor.sig}; };
function ereignis(K,e,s){ const S=K.spiel,h=s.hero; G.cr=S.crunch?1:0; G.az=S.azN||0; if(!A||A.s!==s) A={s,fake:0,mit:'',pkt:0};
 for(let i=vor.vl;i<S.vl.length;i++){ const a=S.vl[i][2]; if(a>0) G.gut++; else if(a<0) G.schl++; }
 const M=e.type==='cross'?e.mv:e.type==='move'&&e.p===h?e.k:e.type==='shot'&&h.shot&&h.shot.float?'float':e.type==='lob'&&!s.def?'lob':''; if(M) plus(D.mv,M,[1]); if(e.type==='score'&&s.last&&s.last.lob&&!s.def) plus(D.mv,'lob Treffer',[1]);
 if(s.ns&&e.type==='oreb'&&e.m===h||e.type==='gerettet'||e.type==='shot'&&e.lob&&e.dunk) A.klappt=1;
 if(e.type==='fake') A.fake=1; else if(e.type==='mshot') A.mit=s.passer===h?'pass':'mit';
 else if(e.type==='shot'&&!s.ft){ const f=e.gr==='perfekt'?0:e.gr==='gut'?1:e.gr==='früh'?2:e.gr==='spät'?3:4,Z=[1,e.made?1:0,0,0,0,0,0,0]; if(f<4) Z[2+f]=1; Z[6]=e.c>.6?1:0; Z[7]=f===1&&e.made?1:0; plus(D.w,e.tip?'Tip-in':e.art?'Dunk':e.lay?'Korbleger':e.three?'Dreier':'Midrange',Z); A.mit='ich'; }
 else if(e.type==='score'&&!s.def){ A.pkt+=e.pts; if(e.by===h) G.pg+=e.pts; }
 /* Defense: ein Angriff dauert bis zum Ballwechsel, Freiwürfe zählen mit. Bis 1.0.2 zählte jedes Foul als eigener Angriff ohne Punkte, die Werte waren dadurch rund 0,2 zu niedrig */
 if(s.def){ if(e.type==='score') D.def[1]+=e.pts; else if(e.type==='steal'||e.type==='block'){ const ich=(e.d||e.by)===h; D.def[2]++; if(ich){ D.def[3]++; if(e.type==='steal'&&e.pass&&s.ball.riskant) D.def[5]++; } } else if(e.type==='riskant') D.def[4]++; else if(e.type==='oshot'&&s.star&&s.istStar(e.m)){ D.sp[2]++; if(e.made) D.sp[3]+=e.three?3:2; } else if(e.type==='end'&&!A.zu&&(S.side!=='def'||S.phase!=='feld')){ A.zu=1; D.def[0]++; } }
 if(e.type==='score'&&s.def&&!s.ft) A.gg=e.pts;
 if(e.type==='end'&&!s.ft&&!A.aus){ A.aus=1; if(s.kon||s.hf) plus(D.sn||(D.sn={}),s.hf?'Helfen':s.kon.lage==='jagd'?'Hinterher':'Allein gegen zwei',[1,A.gg||0,s.eigenBall()||e.why==='charge'?1:0]); // seltene Szenen: Anzahl, Punkte (Defense: zugelassen), geklappt
  const nq=s.ns?'Nachsetzen':s.rb?s.def?'Ball erobern':'Freier Ball':s.ob&&s.ob.art==='lob'?'Alley-oop':s.anArt?ANGRIFFE.NAMEN[s.anArt]:''; if(nq) plus(D.sn||(D.sn={}),nq,[1,s.def?A.gg||0:A.pkt,s.def?A.gg?0:1:s.anArt?A.pkt?1:0:A.klappt||0]);
  if(!s.def&&!s.ns&&!s.rb&&!s.anArt){ const weg=A.mit==='pass'||A.mit==='mit'?1:A.fake?2:0,Z=[1,A.pkt,0,0,0]; Z[2+weg]=1; if(A.mit==='pass') plus(D,'pass',[1,A.pkt?1:0]); if(s.brk) plus(D.fb,s.brk.art,Z); else if(s.zn){ const h=A.mit; plus(D.zo||(D.zo={}),s.zn.art,[1,A.pkt,h==='ich'?1:0,h==='pass'&&A.pkt?1:0,e.knack?1:0]); } else if(s.vari||s.n>3) plus(D.va,s.vari||'normal',Z); } }
 merke(); }

/* ---------- Ein Spiel ---------- p = plan() vor dem Abpfiff */
function partie(K,p,rolle){ const b=K.bericht; if(!b||b.box.pkt==null||K.probe) return; if(b.oly){ const e=K.liga.ol; plus(D.ol,KARRIERE.oly.land(e.land).name+' '+b.runde,[1,b.m>b.gg?1:0,b.note,b.box.pkt]); if(e.platz) plus(D.ol,'Platz '+e.platz,[1,0,0,0]); G=D.lauf=leer(); merke(); return; } const L=K.liga,sieg=b.m>b.gg?1:0,k=(K.id||'').slice(-3)+(L?' Jahr '+L.jahr:' College');
 const s=D.S[k]||(D.S[k]={r:{},x:[0,0,0,0,0,0,0]}); s.r[rolle]=(s.r[rolle]||0)+1; plus(s,'x',[1,sieg,b.note,b.box.pkt,G.pg,G.gut,G.schl]); const Q=Object.keys(D.S); if(Q.length>SAISONS) delete D.S[Q[0]];
 const d=L?p.r-p.ich:0; plus(D.G,!L?'College':d>4?'stärker':d<-4?'schwächer':'gleich',[1,sieg,b.m-b.gg]); if(p.top&&/^Pokal/.test(p.top)) plus(D.po,p.top.replace('Pokal-',''),[1,sieg]); if(L&&L.po) plus(D.po,'Playoffs',[1,sieg]); if(K.legende) plus(D.po,'Modus Legende',[1,sieg]); if(L&&!L.po&&K.kurz&&KARRIERE.bl.darfKurz(K)) plus(D.po,'Kürzere Saison',[1,sieg]); if(L) plus(D,'sp',[G.cr,G.az,0,0,1]); G=D.lauf=leer(); merke(); }

/* ---------- Bildschirme ---------- wie lange er steht, und ob Tippen ohne Wirkung bleibt */
let S0=['',0],bzT=''; const lang=n=>{ const t=(Date.now()-S0[1])/1000; if(S0[0]&&t<180) plus(D.z,S0[0],[1,t]); S0=[n,Date.now()]; };
function schirm(K){ lang(K.phase==='spiel'?'':K.phase); const L=K.liga; if(K.phase==='block'&&L.bzE){ const t=K.id+L.jahr+'.'+L.nr; if(t!==bzT&&D.bzT!==t){ D.bzT=bzT=t; plus(D.bz,['leicht','mittel','schwer'][L.bzE.st],[1,L.bzE.ok?1:0]); } } merke(); }
let dreh=0,taps=[]; if($('kar')) new MutationObserver(()=>{ dreh=Date.now(); taps=[]; }).observe($('kar'),{childList:true,subtree:true,attributes:true});
addEventListener('pointerup',e=>{ const b=e.target.closest&&e.target.closest('#kar button'); if(!b||b.disabled) return; const j=Date.now(); taps=taps.filter(t=>j-t<5000); taps.push(j); if(taps.length>=4&&j-dreh>1500){ const n=KAR.K?KAR.K.phase:'?'; D.nix[n]=(D.nix[n]||0)+1; taps=[]; merke(); } },true);
/* Bilder je Sekunde, nur im Spiel. ms = Abstand zum letzten Bild */
let bn=0; const bild=(ms,spielt)=>{ if(!spielt||ms>1500) return; D.bild[0]++; D.bild[1]+=ms; if(ms>50) D.bild[2]++; if(ms>400) D.lahm++; if(++bn>600){ bn=0; D.bild[1]=Math.round(D.bild[1]); merke(); } };

/* ---------- Der Text ---------- */
const k1=v=>(Math.round(v*10)/10).toString().replace('.',','), pz=(a,b)=>b?Math.round(100*a/b)+'%':'–', L=(o,f)=>Object.entries(o).map(([k,v])=>f(k,v)).join(' | ')||'–', weg=v=>['Zug','Pass','Fake'].map((n,i)=>v[2+i]?n+' '+v[2+i]:'').filter(Boolean).join(', ');
/* Ein Abschnitt je Versionsreihe. d: laufende Zählung oder eine alte (ablage) */
/* Platzhirsch: gn = {erg (letzte Ergebnisse), c je Crew [Spiele, Siege, Sekunden, meine Angriffe, meine Punkte, ihre Angriffe, ihre Punkte, Zurufe], w Würfe, x [Pässe zum Wurf, Treffer daraus, Ballgewinne, davon ich, Fouls], t [Tausche, Gewinn, behalten], akt (Spiele der laufenden Serie als Text), se (letzte Serien {t Typ, n Siege, s Spiele, k Karten})} */
function hirsch(art,o){ const g=D.gn; if(art==='tausch'){ plus(g,'t',o==null?[0,0,1]:[1,o,0]); merke(); return; } if(art==='serie'){ (g.se||(g.se=[])).push({t:o.typ,n:o.nr,s:g.akt||[],k:o.log}); g.se=g.se.slice(-8); g.akt=[]; merke(); return; } { const z=o.z,q=(a,b)=>z&&b?(a/b).toFixed(2).replace('.',','):'–'; (g.akt||(g.akt=[])).push(`${o.nr} ${o.crew} ${o.hart?'schwer ':''}St. ${o.st} ${o.m}:${o.g}, ${q(o.m,z&&z.a)} zu ${q(o.g,z&&z.b)} je Angriff${o.r&&o.r.length?', reagiert auf '+o.r.join('+'):''}`); g.akt=g.akt.slice(-10); } (g.erg||(g.erg=[])).push(`${o.m}:${o.g}`); g.erg=g.erg.slice(-12); const z=o.z; if(z){ plus(g.c||(g.c={}),o.crew,[1,o.m>o.g?1:0,z.t,z.a,o.m,z.b,o.g,z.ruf]); for(const k in z.w) plus(g.w||(g.w={}),k,z.w[k]); plus(g,'x',z.x); } merke(); }
const hirschText=g=>{ if(!g||!g.erg) return ''; const w=g.w||{},x=g.x||[0,0,0,0,0],t=g.t; return `Platzhirsch: Ergebnisse ${g.erg.join(', ')}`+(g.c?' | '+L(g.c,(k,v)=>`${k} ${v[1]}–${v[0]-v[1]}, ${k1(v[2]/v[0]/60)} min, ich ${(v[4]/Math.max(1,v[3])).toFixed(2).replace('.',',')} und Gegner ${(v[6]/Math.max(1,v[5])).toFixed(2).replace('.',',')} Punkte je Angriff (${v[3]}/${v[5]}), Zurufe ${v[7]}`)+'\nPlatzhirsch Würfe: '+L(w,(k,v)=>`${k} ${v[1]}/${v[0]}, perfekt ${v[2]} gut ${v[3]} früh ${v[4]} spät ${v[5]}, eng ${v[6]}`)+` | Pässe zum Wurf ${x[1]}/${x[0]} | Ballgewinne ${x[2]} (ich ${x[3]})`+(x[4]?` | Fouls ${x[4]}`:''):'')+(t?` | Tausch ${t[0]}× (Ø ${t[0]?k1(t[1]/t[0]):'–'}), behalten ${t[2]}×`:''); };
/* Eine Zeile je Serie: jedes Spiel mit Crew, Stufe, Punkten je Angriff und Reaktionen, dann die gewählten Karten und in Klammern die liegen gelassenen */
const serienText=g=>!g?'':[...(g.se||[]),...(g.akt&&g.akt.length?[{t:'läuft',s:g.akt}]:[])].map(q=>`Platzhirsch Serie: ${q.t}${q.n!=null?', '+q.n+' Siege':''} | ${q.s.join(' | ')||'–'}${q.k&&q.k.length?' | Karten: '+q.k.map(k=>k[0]+' ('+k.slice(1).join(', ')+')').join(', '):''}`).join('\n');
const spiele=d=>Object.values(d.G||{}).reduce((s,v)=>s+v[0],0);
function teil(d){ const f=d.def||[0,0,0],alt=f.length<4,sp=d.sp||[],n=spiele(d), H=[`## Version ${(d.v||[d.reihe]).join(', ')} | seit ${new Date(d.seit).toLocaleDateString('de-DE')} | ${n} Spiele`];
 if(n) H.push('Saisons: '+L(d.S,(k,s)=>{ const x=s.x,n=x[0]; return `${k} ${Object.entries(s.r).map(([r,m])=>r+' '+m).join('/')}: ${x[1]}–${n-x[1]}, Bewertung ${k1(x[2]/n)}, Punkte ${k1(x[3]/n)} (gespielt ${k1(x[4]/n)}), gute/schlechte Szenen ${k1(x[5]/n)}/${k1(x[6]/n)}`; }),
  'Gegner: '+L(d.G,(k,v)=>`${k} ${v[1]}–${v[0]-v[1]} (Ø ${v[2]>0?'+':''}${k1(v[2]/v[0])})`));
 if(Object.keys(d.po||{}).length) H.push('Pokal/Playoffs: '+L(d.po,(k,v)=>`${k} ${v[1]}–${v[0]-v[1]}`)); if(Object.keys(d.bz||{}).length) H.push('Blockziele: '+L(d.bz,(k,v)=>`${k} ${v[1]}/${v[0]}`));
 H.push('Würfe: '+L(d.w,(k,v)=>`${k} ${v[1]}/${v[0]} ${pz(v[1],v[0])}, perfekt ${v[2]} gut ${v[7]!=null?v[7]+'/':''}${v[3]} früh ${v[4]} spät ${v[5]}, eng ${v[6]}`), `Pässe zum Wurf: ${d.pass[1]}/${d.pass[0]}`,
  `Defense: ${f[0]} Angriffe, ${k1(f[1]/Math.max(1,f[0]))} Punkte je Angriff${alt?' (alte Zählung, rund 0,2 zu niedrig)':''}, ${f[2]} Ballgewinne${alt?'':` (ich ${f[3]}), riskante Pässe ${f[5]}/${f[4]}`}`);
 if(sp[4]) H.push(`Spannung: Schlussphase ${sp[0]}/${sp[4]}, Auszeiten ${sp[1]}, Star ${sp[3]} Punkte aus ${sp[2]} Würfen`);
 { const v=d.vh||{},w=v.w,b=v.b,u=v.u; if(w||u) H.push(`Verhandeln: ${w?`Wünsche ${w[0]}, ja ${w[1]}, Gegenvorschlag ${w[2]}, Team weg ${w[3]}, letztes Angebot ${w[4]}`:'–'}${b?`, Bluff ${b[1]}/${b[0]}`:''}${u?` | Verträge ${u[0]}, Gehalt ${u[1]<0?'':'+'}${Math.round(u[1]/u[0])}%, Boni ${k1(u[2]/u[0])}`:''}`); }
 { const z=Object.values(d.zo||{}),m=Object.values(d.va||{}),u=(q,i)=>q.reduce((s,v)=>s+v[i],0),n=u(z,0),nm=u(m,0); if(n) H.push(`Gegen Zone: ${n}×, ${(u(z,1)/n).toFixed(2).replace('.',',')} P (Mann ${nm}×, ${nm?(u(m,1)/nm).toFixed(2).replace('.',','):'–'} P), eigene Würfe ${pz(u(z,2),n)}, Assists ${pz(u(z,3),n)}, geknackt ${u(z,4)}× | `+L(d.zo,(k,v)=>`${k} ${v[0]}×, ${k1(v[1]/v[0])} P`)); }
 if(Object.keys(d.sn||{}).length) H.push('Seltene Szenen: '+L(d.sn,(k,v)=>`${k} ${v[0]}×, ${(v[1]/v[0]).toFixed(2).replace('.',',')} P${/Hinterher|zwei|Helfen|erobern/.test(k)?' zugelassen':''}, geklappt ${v[2]}×`));
 H.push('Gegen Variante: '+L(d.va,(k,v)=>`${k} ${v[0]}×, ${k1(v[1]/v[0])} P (${weg(v)})`), 'Fastbreak: '+L(d.fb,(k,v)=>`${k} ${v[0]}×, ${k1(v[1]/v[0])} P (${weg(v)})`), 'Aktionen: '+L(d.mv,(k,v)=>k+' '+v[0]), 'Fehler: '+((d.F||[]).map(f=>f[1]+'× '+f[0]).join(' | ')||'keine'));
 if(Object.keys(d.ol||{}).length) H.push('Olümpia: '+L(d.ol,(k,v)=>/^Platz/.test(k)?`${k} ${v[0]}×`:`${k} ${v[1]}–${v[0]-v[1]}, Bewertung ${k1(v[2]/v[0])}, ${k1(v[3]/v[0])} P`));
 if(ladenText(d.sr)) H.push(ladenText(d.sr));
 { const h=[serienText(d.gn),hirschText(d.gn)].filter(Boolean); if(h.length) H.splice(1,0,...h); }
 return H.join('\n'); }
/* Frühere Saisons stehen im Spielstand, auch aus Versionen, deren Zählung noch gelöscht wurde (bis 1.0.2) */
function karriere(){ const K=window.KAR&&KAR.K,C=K&&K.chronik; if(!C||!C.saisons||!C.saisons.length) return ''; return 'Karriere laut Spielstand: '+C.saisons.map((s,i)=>({...s,jahr:i+1})).slice(-10).map(s=>{ const q=s.sum,n=q&&q.sp; return n?`Jahr ${s.jahr} ${s.rolle} ${s.s}–${s.n}, ${k1(q.box.pkt/n)} P, ${pz(q.box.t,q.box.w)}, Bewertung ${k1(q.note/n)}`:''; }).filter(Boolean).join(' | '); }
/* Neueste Version zuerst, ausführlich höchstens MAX, dahinter die älteren. Passt eine nicht mehr ganz hinein, bleibt ihre Bilanz */
function text(){ const B=D.bild, kurz=(t,m)=>t.length>m?t.slice(0,m-1)+'…':t, ende='\nMein Eindruck: ';
 let t=kurz([`Rookie Testdaten | ${spiele(D)+D.alt.reduce((s,d)=>s+spiele(d),0)} Spiele in ${1+D.alt.length} ${D.alt.length?'Versionen':'Version'} | ${innerWidth}×${innerHeight}`,karriere(),teil(D),
 `Zeitraffer: ${D.raf[1]} von ${D.raf[0]} übersprungen${D.raf[1]?', nach '+k1(D.raf[2]/D.raf[1])+' s':''}`,
 `Ereignisse: ${D.er[0]}× oben, ${D.er[1]}× unten`,
 `Technik: ${B[0]?Math.round(1000*B[0]/Math.max(1,B[1])):'–'} Bilder/s, ${pz(B[2],B[0])} langsam, ${D.lahm} Hänger${window.__G?`, Grafikstufe ${__G.grafik.s} von 4`:''} | Tippen ohne Wirkung: ${L(D.nix,(k,v)=>k+' '+v)}`,
 'Sekunden je Bildschirm: '+Object.entries(D.z).sort((a,b)=>b[1][1]-a[1][1]).slice(0,10).map(([k,v])=>`${k} ${k1(v[1]/v[0])} (${v[0]}×)`).join(', ')].filter(Boolean).join('\n'),MAX+600);
 for(const d of [...D.alt].reverse()){ let q=''; try{ q=teil(d); }catch(e){} const rest=ALLE-ende.length-t.length-2,s=Object.values(d.G||{}).reduce((s,v)=>s+v[1],0); if(!q||q.length>rest) q=`## Version ${d.reihe}: ${spiele(d)} Spiele, ${s}–${spiele(d)-s}`; if(q.length<=rest) t+='\n\n'+q; }
 return t+ende; }
/* Zwischenablage. Geht sie nicht, erscheint der Text zum Markieren. */
async function kopiere(){ const t=text(); try{ await navigator.clipboard.writeText(t); return true; }catch(e){} const a=$('datT'); a.value=t; a.hidden=false; a.focus(); a.select(); try{ return document.execCommand('copy')&&(a.hidden=true); }catch(e){ return false; } }
const b=$('datB'); b.onclick=()=>{ Ton.klick(); kopiere().then(ok=>{ b.textContent=ok?'Kopiert ✓':'Text markieren und kopieren'; setTimeout(()=>{ b.textContent='Testdaten kopieren'; },2500); }); };
/* Verhandeln: ein Wunsch, ein unterschriebener Vertrag (Gehalt gegenüber dem ersten Angebot in Prozent) */
function handel(art,e){ if(!e) return; plus(D.vh,'w',[1,e.ok?1:0,e.gegen?1:0,e.weg?1:0,e.letzt?1:0]); if(art==='druck') plus(D.vh,'b',[1,e.ok?1:0]); merke(); }
function vertrag(o){ plus(D.vh,'u',[1,o.erst?100*(o.gehalt/o.erst.gehalt-1):0,Object.keys(o.boni||{}).length]); merke(); }
/* Showroom: 'zeit' (Sekunden je Besuch), 'bild' (Sekunden je Bild in 3D), sonst eine Sache mehr: auto, wohnen, extra, schuh, arm, lackiert, verkauft */
let sb=0; function laden(art,n){ if(KAR.test||art==='bild'&&n>1) return; plus(D.sr||(D.sr={}),art,n==null?[1]:art==='bild'?[1,0]:[1,n]); if(art==='bild'){ sb+=n; if(D.sr.bild[0]%120) return; D.sr.bild[1]=+(D.sr.bild[1]+sb).toFixed(2); sb=0; } merke(); }
const ladenText=q=>{ if(!q||!Object.keys(q).length) return ''; const {zeit:z,bild:b,...K}=q; return `Showroom: ${z?`${z[0]} Besuche, ${k1(z[1]/z[0])} s`:'–'}${b&&b[1]?`, ${Math.round(b[0]/b[1])} Bilder/s`:', kein 3D'} | ${L(K,(k,v)=>k+' '+v[0])}`; };
window.DATEN={laden:still(laden),hirsch:still(hirsch),handel:still(handel),vertrag:still(vertrag),vorher:still(vorher),ereignis:still(ereignis),partie:still(partie),schirm:still(schirm),bild:still(bild),raffer:still((weg,s)=>{ plus(D,'raf',[1,weg?1:0,weg?s:0]); merke(); }),wahl:still(i=>{ D.er[i]++; merke(); }),text,get D(){ return D; }};
}
