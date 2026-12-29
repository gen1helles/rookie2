'use strict';
/* Lebendige Saison (NBA), ohne Grafik: Ereignisse, eine Geschichte je Saison, Wirkungen auf Zeit und Spiele mit besonderer Lage. Erweitert nba.js. Texte: story_ereignisse.js (Spoiler), Bildschirm: ereignis_ui.js.
   K.er = {id, teil (nur Geschichte), wahl, ja, plus, da}: das Ereignis vor dem nächsten Spiel. L.er = {n, nr}: wie viele diese Saison, nach welchem Spiel zuletzt. L.gs = {id, w, teil, nr, s, n, pkt, ziel, x}: die Geschichte der Saison.
   L.mods = [{k, v, n}]: Wirkung k mit Stufe v für die nächsten n Spiele (wurf = eigenes grünes Feld, mit = Mitspieler, geg = Gegner, min = Spielzeit). L.lauf = {Team: Siege in Folge, Niederlagen negativ}. plan[].lage: siehe LAGEN. K.gesehen merkt sich je Ereignis (e_) und Geschichte (g_) die Saison.
   Gedächtnis: K.war = {Ereignis: [Antwort, Risiko 1/0/-1, Saison, Spiel, Team]}, K.gsw = {Geschichte: [[Antworten], Saison, Spiel, Team]}, K.sagt = {Interview: [Antwort, Saison, Spiel, Team]}, K.versL = [gehalten 1/0, Saison, Spiel]. frueher(K) macht daraus Fragen, die Ereignisse und Interviews stellen. Alles gilt nur im selben Verein. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, S=node?require('./story_ereignisse.js'):G.STORYER, N=node?require('./namen.js'):G.NAMEN, A=X.nba, LW=A.LW, BL=X.bl;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- Stellwerte ---------- */
const ZW={
 anzahl:8, sperre:4, passt:4, neu:3, nach:4,               // Ereignisse je Saison (ohne Geschichte); so viele Saisons kommt keins doppelt; so viel eher kommt eins, das zur Lage passt / das noch nie da war / das auf Früheres zurückkommt
 frueher:[3,34,60],                                        // Darauf kommt etwas zurück: frühestens und spätestens nach so vielen Spielen, bei Geschichten spätestens
 teile:[[1,4],[7,11],[13,17]], abstand:4, frueh:.45,       // Geschichte: jeder Teil frühestens und spätestens nach diesem Spiel, Spiele dazwischen, Chance in dieser Zeit
 wurf:.09, mit:{wurf:.03,r:4}, geg:{lvl:.035,r:4}, min:5,  // Wirkung je Stufe: Breite des grünen Feldes, Quote und Stärke der Mitspieler, Stärke der Gegner, Minuten
 geld:[.015,50], gr:[.6,1.3],                              // Stufe Geld: Anteil am Jahresgehalt, gerundet auf so viele Tausend; Grenzen für das grüne Feld insgesamt
 lage:[.72,.3], eng:[-13,-7],                              // Chance auf eine besondere Lage, wenn das letzte gewöhnliche Spiel keine / eine hatte; Rückstand beim Einwechseln
 star:{r:-4,sq:.035,wurf:-.02}, kalt:{r:-4,lvl:-.03}, heiss:{r:3,lvl:.03,ab:3}, kader:{r:-2,min:7,kosten:1.5}, start:{min:8}, b2b:{en:-5}, tv:2};

/* ---------- Was gerade los ist ---------- */
const lauf=(L,id=L.team)=>(L.lauf||{})[id]||0;
/* Wie viele Spiele das her ist. Der Sommer zählt 4. */
const her=(K,j,n)=>(K.liga.jahr-j)*24+K.liga.nr-n, frisch=(K,j,n,max=ZW.frueher[1])=>{ const h=her(K,j,n); return h>=ZW.frueher[0]&&h<=max; };
/* war(Ereignis, Antwort, Risiko), gesch(Geschichte, Bedingung an die Antworten), sagte(Interview, Antwort, 1 = nur diese Saison) */
function frueher(K){ const L=K.liga; return {
 war:(id,i,ja)=>{ const m=(K.war||{})[id]; return !!m&&m[4]===L.team&&(i==null||m[0]===i)&&(ja==null||m[1]===ja)&&frisch(K,m[2],m[3]); },
 gesch:(id,ok)=>{ const m=(K.gsw||{})[id]; return !!m&&m[3]===L.team&&(!ok||!!ok(m[0]))&&frisch(K,m[1],m[2],ZW.frueher[2]); },
 sagte:(id,i,jetzt)=>{ const m=(K.sagt||{})[id]; return !!m&&m[3]===L.team&&m[0]===i&&(!jetzt||m[1]===L.jahr)&&frisch(K,m[1],m[2]); },
 wort:K.versL&&her(K,K.versL[1],K.versL[2])<=8?K.versL[0]:undefined}; }
/* Was dir gehört, wer zu dir gehört und was in der Liga los ist. Für Ereignisse und Interviews */
function umwelt(K){ const L=K.liga,T=X.st,C=K.chronik.saisons,v=C[C.length-1],b=K.bericht&&K.bericht.nba?K.bericht:null,V=K.vertrag,W=K.sterne&&K.sterne.news&&K.sterne.news.j===L.jahr?K.sterne.news.w:[],pf=L.plan.findIndex(p=>p.top==='Pokalfinale'),m=v&&v.liga&&v.liga.mvp,n=b?T.neuBei(K,b.g):null,l=b&&(b.neu||[]).find(q=>/ überholt!$/.test(q)),t=X.gd.talentVon(K,L.team,0);
 return {klubJ:L.jahr-K.klub.j+1,titel:C.filter(q=>q.titel).length,vorTitel:!!(v&&v.titel),ex:!!K.ex&&K.ex.j>=L.jahr-1,auslauf:V.bis===L.jahr&&!V.folge,auto:K.besitz.an.auto,hund:K.merk.hund||'',schuh:!!K.schuh&&K.schuh.paare>0,talent:t?t.name:'',sp:K.spons[0]||null,fp:K.platz?K.platz.stufe:0,kind:K.kind&&!K.kind.team&&X.platz.alter(K)<16?K.kind.name:'',
  mvp:X.ruhm.mvpPlatz(K),mvpVor:!!(m&&m[2]),mvpName:m&&!m[2]?m[0]:'',pokal:!!L.pokal&&L.pokal.f===1&&L.nr>pf&&L.nr<=pf+6,miloSieg:!!(L.milo.last&&L.milo.last[1]),gegMilo:!!b&&b.g===L.milo.team,dunks:b?b.box.d:0,t3:b?b.box.t3:0,r:b?b.box.r:0,
  leb:A.IDS.some(i=>i!==L.team&&[T.von(i),T.zweiter(i)].some(s=>s&&s.key==='leb')),neuS:n?{name:T.stern(n.k).name,n:n.d[0]+n.d[1]}:null,leg:X.leg.naechster(K,'pkt'),legN:l&&!X.leg.spieltNoch(l.replace(/ überholt!$/,''))?l.replace(/ überholt!$/,''):'',starNeu:W.some(q=>q[1]===L.team&&q[0]===A.team(L.team).star.name),starWeg:K.klub.j<L.jahr?(W.find(q=>q[2]===L.team&&q[1]!==L.team)||[''])[0]:''}; }
function fakten(K){ const L=K.liga,q=L.spiele[L.spiele.length-1],b=K.bericht&&K.bericht.nba?K.bericht:null,R=L.spiele.slice(-3),s=L.sum,l=lauf(L);
 return {siege:Math.max(0,l),nied:Math.max(0,-l),sieg:!!q&&q[1]>q[2],d:q?Math.abs(q[1]-q[2]):9,note:R.length>1?R.reduce((a,z)=>a+z[4],0)/R.length:6,pkt:q?q[5]:0,a:b?b.box.a:3,schnitt:s.sp?s.box.pkt/s.sp:0,en:L.en,coach:K.coach,team:K.team,image:K.image,milo:K.milo,geld:K.geld,rolle:L.rolle,her:K.her||'',jahr:L.jahr,alter:L.alter,nr:L.nr,platz:A.platz(L),...frueher(K),...umwelt(K)}; }

/* ---------- Wirkungen ---------- */
const summe=(K,k)=>((K.liga&&K.liga.mods)||[]).reduce((s,m)=>s+(m.k===k?m.v:0),0);
const preis=K=>Math.max(ZW.geld[1],Math.round(K.vertrag.gehalt*ZW.geld[0]/ZW.geld[1])*ZW.geld[1]);
/* Betrag, wie er angezeigt wird. Mehr, als auf dem Konto ist, kostet nichts. */
const betrag=(K,k,v)=>k==='geld'?Math.max(-K.geld,v*preis(K)):v;
const SOFORT=['geld','en','coach','team','image','milo'];
/* Führt eine Wirkung aus und gibt zurück, was sich wirklich geändert hat: [k, Betrag] oder [k, Stufe, Spiele] */
function wirke(K,e){ const L=K.liga,R=[],G0=X.um.GRENZE; for(const k in e){ const v=e[k]; if(Array.isArray(v)){ (L.mods=L.mods||[]).push({k,v:v[0],n:v[1]}); R.push([k,v[0],v[1]]); continue; }
  const d=betrag(K,k,v); if(k==='geld'){ K.geld+=d; if(d) R.push([k,d]); } else if(k==='en'){ const a=L.en; A.energie(L,d); if(Math.round(L.en-a)) R.push([k,Math.round(L.en-a)]); } else { const a=K[k]; K[k]=clamp(a+d,...G0[k]); if(Math.round(K[k]-a)) R.push([k,Math.round(K[k]-a)]); } } return R; }
/* Ein Spiel ist vorbei, auch eins ohne dich */
function gespielt(K,sieg){ const L=K.liga,g=L.gs; if(L.mods) L.mods=L.mods.map(m=>({...m,n:m.n-1})).filter(m=>m.n>0); if(g&&g.teil<3){ g.n++; if(sieg) g.s++; } }

/* ---------- Auswahl ---------- */
const karte=(K,e)=>{ const q=e.teil==null?S.LISTE[e.id]:S.GESCHICHTEN[e.id].teile[e.teil], g=K.liga.gs, w=f=>typeof f==='function'?f(K,g):f; const a=w(q.a); return {wer:e.teil==null?'':S.GESCHICHTEN[e.id].wer,teil:e.teil,b:q.b,t:w(q.t),tipp:q.tipp,a:a.map(z=>({t:z[0],e:z[1],echo:z[2]}))}; };
const darf=(K,k)=>{ const m=K.gesehen[k]; return m==null||K.liga.jahr-m>=ZW.sperre; };
/* Nach dem Abpfiff: Kommt vor dem nächsten Spiel ein Ereignis? Die Geschichte geht vor. Der Rest verteilt sich auf die freien Lücken der Saison. */
function plane(K){ const L=K.liga; if(L.po||L.fertig||!L.nr||L.nr>=LW.spiele) return null; const E=L.er||(L.er={n:Math.round(ZW.anzahl*(L.nr-1)/LW.spiele)}),F=fakten(K),g=L.gs;
 const t=g?g.teil:0; if(t<3&&(!g||L.nr-g.nr>=ZW.abstand)){ const [von,bis]=ZW.teile[t]; if(L.nr>=von&&(L.nr>=bis||Math.random()<ZW.frueh)){ if(g) return {id:g.id,teil:t};
   if(L.nr<=bis+4){ const all=Object.keys(S.GESCHICHTEN).filter(i=>{ const w=S.GESCHICHTEN[i].teile[0].w; return darf(K,'g_'+i)&&(!w||w(F)); }),neu=all.filter(i=>K.gesehen['g_'+i]==null),id=pick(neu.length?neu:all); if(id) return {id,teil:0}; } } }
 let frei=0; for(let q=L.nr;q<LW.spiele;q++) if(q%LW.block) frei+=K.kurz&&X.bl.darfKurz(K)?X.bl.BW.kurz.selbst/LW.block:1; if(E.n>=ZW.anzahl||Math.random()>(ZW.anzahl-E.n)*2.2/frei) return null;
 const Q=Object.keys(S.LISTE).filter(i=>darf(K,'e_'+i)&&(!S.LISTE[i].w||S.LISTE[i].w(F))&&S.LISTE[i].a.every(z=>!z[1].geld||z[1].geld>0||K.geld>=-z[1].geld*preis(K))); if(!Q.length) return null;
 const W=Q.map(i=>(S.LISTE[i].w?ZW.passt:1)*(K.gesehen['e_'+i]==null?ZW.neu:1)*(S.LISTE[i].nach?ZW.nach:1)); let u=Math.random()*W.reduce((a,b)=>a+b,0); for(let i=0;i<Q.length;i++) if((u-=W[i])<0) return {id:Q[i]}; return {id:Q[0]}; }
/* Beim ersten Anzeigen: ab jetzt ist es verbraucht, auch wenn die App geschlossen wird */
function zeige(K){ const e=K.er,L=K.liga; if(e.da) return; e.da=1; e.wahl=null; L.er=L.er||{n:0}; if(e.teil==null){ L.er.n++; K.gesehen['e_'+e.id]=L.jahr; return; }
 if(!e.teil){ const z=S.GESCHICHTEN[e.id].teile[0].ziel; L.gs={id:e.id,w:[],teil:0,ziel:z?z(fakten(K)):0,sp:L.sum.sp,p:L.sum.box.pkt}; K.gesehen['g_'+e.id]=L.jahr; } const g=L.gs,n=L.sum.sp-g.sp; g.pkt=n?Math.round((L.sum.box.pkt-g.p)/n*10)/10:0; g.nr=L.nr; }
function waehle(K,i){ const e=K.er,L=K.liga; if(!e||e.wahl!=null) return; const a=karte(K,e).a[i]; if(!a) return; let w=a.e,t=a.echo; if(w.p!=null){ e.ja=Math.random()<w.p?1:0; w=e.ja?w.ja:w.nein; t=t[e.ja?0:1]; } if(typeof t==='function') t=t(K); e.wahl=i; e.echo=t; e.plus=wirke(K,w);
 if(e.teil==null) (K.war=K.war||{})[e.id]=[i,e.ja??-1,L.jahr,L.nr,L.team]; else { const g=L.gs; g.w.push(i); g.x=e.ja; g.teil=e.teil+1; g.s=g.n=0; if(g.teil>2) (K.gsw=K.gsw||{})[g.id]=[[...g.w],L.jahr,L.nr,L.team]; } }
function fertig(K){ K.er=null; A.weiter(K); }
/* Verstecktes: das Bild antippen */
function tippe(K){ const e=K.er; if(!e||e.wahl!=null||e.tipp||e.teil!=null) return ''; const q=S.LISTE[e.id].tipp; if(!q) return ''; e.tipp=1; A.energie(K.liga,q.en); return q.text; }

/* ---------- Spiele mit besonderer Lage ----------
   Nur gewöhnliche Spiele, etwa jedes zweite, nie zweimal dieselbe hintereinander. Entschieden wird es, wenn das Spiel an der Reihe ist, damit alles stimmt, was dort steht. */
const LAGEN={
 star:{name:K=>nach(A.team(K.liga.team).star.name)+' fehlt',text:'Euer Star ist verletzt. Dein Team ist schwächer, dafür bekommst du mehr Würfe.'},
 kalt:{name:(K,g)=>'Ohne '+nach(A.team(g).star.name),text:'Ihr Star ist verletzt.'},
 heiss:{name:(K,g)=>lauf(K.liga,g)+' Siege in Folge',text:'Der Gegner ist gerade stärker als sonst.'},
 kader:{name:()=>'Nur 8 Spieler',text:'Grippe im Team: Du spielst länger und brauchst mehr Energie.'},
 start:{name:()=>'Du startest',text:'Heute stehst du von Anfang an auf dem Feld.'},
 b2b:{name:()=>'Gestern gespielt',text:'Keine Zeit für Training oder Erholung.'},
 tv:{name:()=>'Live im TV',text:'Dein Image ändert sich doppelt so stark.'},
 hinten:{name:K=>K.liga.rolle==='Bank'?'':'Du kommst später',text:'Du stehst im Stau. Das Spiel fängt ohne dich an.'}}, nach=n=>n.split(' ').slice(1).join(' ')||n;
const lage=(K)=>{ const L=K.liga; return L.po||L.nr>=LW.spiele||L.plan[L.nr].top?'':L.plan[L.nr].lage||''; };
function lageWahl(K){ const L=K.liga,p=L.plan[L.nr]; if(L.po||!p||p.lage!=null||p.top) return; const V=L.plan.slice(0,L.nr).filter(q=>!q.top&&q.lage!=null),v=V.length?V[V.length-1].lage:''; p.lage=''; if(Math.random()>ZW.lage[v?1:0]) return;
 const m=p.g===L.milo.team,W={star:2,kalt:m||X.gd.talentVon(K,p.g,1)?0:2,heiss:lauf(L,p.g)>=ZW.heiss.ab?5:0,kader:1.5,start:L.rolle==='Bank'?3:0,b2b:L.nr%LW.block&&L.wahl>0&&L.pauseNr!==L.nr&&L.en>=35?4:0,tv:1.5,hinten:2.5}; if(v) W[v]=0;
 let u=Math.random()*Object.values(W).reduce((a,b)=>a+b,0); for(const k in W) if(W[k]&&(u-=W[k])<0){ p.lage=k; break; } if(p.lage==='b2b'){ L.wahl=0; A.energie(L,ZW.b2b.en); } }
/* Verteidigt der Gegner Zone, steht das hier, wenn sonst nichts Besonderes ist */
const ZONENTEXT='Sie bewachen den Raum. Schnelle Pässe öffnen ihn.', zone=g=>N.ZONEN[g]?{k:'zone',name:'Zone',text:ZONENTEXT}:null;
const lageText=(K)=>{ const k=lage(K); return !k?zone((K.liga.plan[K.liga.nr]||{}).g):k?{k,name:LAGEN[k].name(K,K.liga.plan[K.liga.nr].g),text:LAGEN[k].text}:null; };
/* Was Lage und Wirkungen am Spiel ändern: Zuschläge für plan() */
function zuschlag(K){ const k=lage(K),z=ZW[k]||{},m=summe(K,'mit'),g=summe(K,'geg'); return {lvl:(k==='kalt'||k==='heiss'?z.lvl:0)+g*ZW.geg.lvl,r:(k==='kalt'||k==='heiss'?z.r:0)+g*ZW.geg.r,ich:(k==='star'||k==='kader'?z.r:0)+m*ZW.mit.r,sq:k==='star'?z.sq:0,wurf:(k==='star'?z.wurf:0)+m*ZW.mit.wurf,kalt:k==='kalt'}; }
const gruen=(K,g)=>clamp(g*(1+summe(K,'wurf')*ZW.wurf),...ZW.gr), kosten=K=>lage(K)==='kader'?ZW.kader.kosten:1, bild=K=>lage(K)==='tv'?ZW.tv:1;
const fehlt=(K,t)=>{ const L=K.liga,k=lage(K); return k==='star'&&t===L.team||k==='kalt'&&t===L.plan[L.nr].g; };
/* Aus start(): Spielzeit und Aufstellung. Danach rechnet start() bis zur ersten Szene vor. */
function anpfiff(K,s){ const k=lage(K); s.soll=clamp(s.soll+summe(K,'min')*ZW.min+(k==='kader'?ZW.kader.min:k==='start'?ZW.start.min:0),6,44); if(k==='start') s.zeiten=[0,37]; if(k==='hinten'&&!s.zeiten[0]) s.zeiten=[8,37]; if(k==='hinten') s.soll=Math.min(s.soll,40); }
/* Rückstand beim Einwechseln: denselben Zeitraffer so oft auslosen, bis es passt */
function vorlauf(K,s,vor){ if(lage(K)!=='hinten') return vor(); const alt=JSON.stringify(s); let best=null,b=99; for(let i=0;i<80;i++){ for(const k in s) delete s[k]; Object.assign(s,JSON.parse(alt)); vor(); const d=s.m-s.g,q=d<ZW.eng[0]?ZW.eng[0]-d:d>ZW.eng[1]?d-ZW.eng[1]:0; if(q<b){ b=q; best=JSON.stringify(s); } if(!q) return; } for(const k in s) delete s[k]; Object.assign(s,JSON.parse(best)); }
/* Serie aller Teams, aus eintrag() */
function merkeLauf(L,sieger,verlierer){ const l=L.lauf||(L.lauf={}); l[sieger]=Math.max(0,l[sieger]||0)+1; l[verlierer]=Math.min(0,l[verlierer]||0)-1; }
/* Texte, die es nicht mehr gibt: Wer genau dort aufgehört hat, sieht stattdessen einen, der immer passt */
function lade(K){ if(K.er===undefined) K.er=null; if(K.er&&K.er.teil==null&&!S.LISTE[K.er.id]) K.er.id='wecker'; const q=X.fragen; if(q&&K.szenen) K.szenen=K.szenen.map(i=>/^i_/.test(i)&&!q.some(z=>z.id===i)?'i_ge21':i); }

X.er={ZW,LAGEN,fakten,frueher,umwelt,plane,zeige,karte,waehle,fertig,tippe,betrag,summe,gespielt,lage,lageWahl,lageText,zone,zuschlag,gruen,kosten,bild,fehlt,anpfiff,vorlauf,merkeLauf,lauf,lade,SOFORT,TEXTE:S};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
