'use strict';
/* Ruhm und Karriereende (NBA), ohne Grafik: MVP-Rennen, All-Star-Wahl, Dreierwettbewerb, Auszeichnungen, Vermächtnis, Alter, Abschied. Erweitert nba.js. Texte des Abschieds: abschied.js (Spoiler), Bildschirme: ruhm_ui.js.
   L.mvp: Stand des Rennens nach dem letzten Block [[Kennung, Wert], ...]. L.as: All-Star-Wahl. L.drei: Dreierwettbewerb. L.ehren und saisons[].ehren: gewonnene Auszeichnungen {mvp, fmvp, as, roy, top, dpoy, drei}. L.ehrNeu: noch nicht gezeigt.
   K.ende gibt es nur nach dem Karriereende: {j, alter, art, punkte, titel, trikot, team, redner, stufe}. K.altAth: durch das Alter verlorene Athletik, sie zählt beim Lauftempo nicht. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, A=X.nba, LG=X.lg;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, je=(s,k)=>s.sp?(s.box[k]||0)/s.sp:0;
/* ---------- Stellwerte ---------- */
const RW={
 wert:[1,1.5,1.2,2.5], mvp:{von:15,bis:55,stat:60,siege:40,oben:[10,5]}, plaetze:10, muede:7,  // muede: Wer schon MVP oder bester Verteidiger war, muss je Titel so viel besser sein; Punkte, Assists, Rebounds, Steals je Spiel ergeben den Statistikwert; MVP: 60 % Statistik, 40 % Teamsiege
 allstar:{von:18,bis:52,n:12,knapp:16,star:[20,6],duo:75,andere:[20,20],milo:[45,3,75]}, // halb Statistik, halb Image; Image der anderen: Star (Grundwert, je Klasse), übrige Spieler, Rivale (Grundwert, je Jahr, höchstens)
 dpoy:{s:3,b:3,r:.35,def:.12,ab:60}, block:{g:.35,f:.9,c:1.75},              // bester Verteidiger; Blocks der anderen je Position
 fmvp:1.08,                                                               // Finals-MVP: so viel besser als der eigene Star und der des Gegners muss man im Finale sein
 image:{mvp:4,fmvp:3,as:2,roy:2,top:2,dpoy:2,drei:3,pokal:1},
 punkte:{titel:12,bank:5,sup:8,heim:15,mvp:12,fmvp:8,as:3,roy:4,top:4,dpoy:4,pokal:1,meilen:3,treue:5}, legende0:.25, hof:75, unsterblich:400,
 meilen:{pkt:[3000,6000,9000,12000],a:[1000,2000,3000,4000],s:[300,600,900,1200]}, treue:5,
 alter:{ab:31,ath:3,alt:34,ath2:5,def:2,lern:1,spiel:.04,training:.1}, erfahrung:[32,1.1], // Abzug je Saison; so viel lernt man noch dazu; ab diesem Alter größeres grünes Feld in der Crunch Time
 ende:{ab:10,frei:33,max:40}, frueh:15, gipfel:15,                      // ab so vielen Saisons darf man aufhören; ab diesem Alter können Angebote ausbleiben; mit 40 ist Schluss. frueh: Wer vor dieser Saison aufhört, dessen Punkte werden auf so viele Saisons hochgerechnet, früher aufhören kostet also nichts. gipfel: Punkte für den Abgang als amtierender Meister
 legende:{lang:8,treue:5,liebling:70,titel:1,image:60},
 dreier:{stationen:5,baelle:5,zeit:60,n:7,leicht:.055}};
const EHREN=[['mvp','MVP'],['fmvp','Finals-MVP'],['as','All-Star'],['roy','Rookie des Jahres'],['top','Topscorer'],['dpoy','Bester Verteidiger'],['drei','Dreierwettbewerb'],['pokal','Pokalsieger']], name=k=>EHREN.find(q=>q[0]===k)[1];
const MEIL=[['pkt','Punkte'],['a','Assists'],['s','Steals']];
const ENDEN={unsterblich:'Unsterblich',hof:'Hall of Fame',verein:'Vereinslegende',liebling:'Publikumsliebling',platz:'Freiplatz-Legende',profi:'Echter Profi'};

/* ---------- Statistikwert und MVP-Rennen ---------- */
const wertVon=W=>W.reduce((s,v,i)=>s+v*RW.wert[i],0);
/* Was man bei deinen Werten im Schnitt erwarten würde: [Punkte, Assists, Rebounds, Steals] */
const vonWerten=K=>{ const w=K.werte,q=(k,a,b)=>a+(b-a)*clamp((w[k]-50)/45,0,1.1); return [clamp(8+(X.gesamt(w)-55)*.68,4,30),q('pass',2,8),q('reb',3,8.5),q('def',.5,1.9)]; };
/* Deine Statistik zählt zur Hälfte aus den Spielen, zur Hälfte aus deinen Werten. Ein paar heiße Angriffe reichen also nicht. */
const meine=K=>{ const a=LG.werte(K,'ich'),b=vonWerten(K); return a.map((v,i)=>(v+b[i])/2); }, statWert=(K,id)=>wertVon(id==='ich'?meine(K):LG.werte(K,id));
const schon=(K,k)=>A.chronik(K).saisons.filter(e=>e.ehren&&e.ehren[k]).length;
const mvpWert=(w,siege,n)=>RW.mvp.stat*clamp((w-RW.mvp.von)/(RW.mvp.bis-RW.mvp.von),0,1.15)+RW.mvp.siege*(n?siege/n:0);
/* Alles muss zusammenpassen: Das MVP-Rennen führt nur an, wer auch in einer Rangliste weit oben steht (RW.mvp.oben: Platz bei Punkten / Assists, Rebounds, Steals), und die ersten drei des Rennens sind sicher All-Stars. */
const oben=K=>new Set(LG.STATS.flatMap(([k])=>LG.rangliste(K,k).slice(0,RW.mvp.oben[k==='pkt'?0:1]).map(q=>q.id)));
/* Neu berechnet nach jedem Block. Alle, die oft genug gespielt haben. */
function rennen(K){ const L=K.liga,alt=L.mvp,da=oben(K),sort=(a,b)=>b[1]-a[1]||(b[0]==='ich')-(a[0]==='ich'); const Q=LG.rangliste(K).map(q=>[q.id,Math.round((mvpWert(statWert(K,q.id),L.st[q.team][0],L.st[q.team][0]+L.st[q.team][1])-(q.ich?RW.muede*schon(K,'mvp'):0))*10)/10]).sort(sort), best=(Q.find(q=>da.has(q[0]))||[0,99])[1]; for(const q of Q) if(!da.has(q[0])) q[1]=Math.min(q[1],best-1); L.mvp=Q.sort(sort).slice(0,RW.plaetze); L.mvpVor=alt?alt.map(q=>q[0]):null; }
const mvpPlatz=(K,L=K.liga)=>L.mvp?L.mvp.findIndex(q=>q[0]==='ich')+1:0;

/* ---------- All-Star-Wahl nach Block 2 ---------- */
const imageVon=(K,id)=>{ const I=RW.allstar; if(id==='ich') return K.image; if(id==='milo') return Math.min(I.milo[2],I.milo[0]+I.milo[1]*(K.liga.jahr+X.starts.vor(K))); const w=id[3]; if(w==='2') return (X.st.zweiter(id.slice(0,3))||{}).key==='leb'?I.duo:I.star[0]+I.star[1]*(X.st.zweiter(id.slice(0,3))||{s:6}).s; if(w) return I.andere[0]+I.andere[1]*LG.person(K,id).g; return I.star[0]+I.star[1]*A.team(id).star.s; };
const wahlWert=(w,image)=>50*clamp((w-RW.allstar.von)/(RW.allstar.bis-RW.allstar.von),0,1.1)+image/2;
function allstar(K){ const L=K.liga,vorn=(L.mvp||[]).slice(0,3).map(q=>q[0]),R=LG.rangliste(K).map(q=>({id:q.id,team:q.team,w:wahlWert(statWert(K,q.id),imageVon(K,q.id))+(vorn.includes(q.id)?200:0)})).sort((a,b)=>b.w-a.w), wahl=c=>R.filter(q=>A.team(q.team).conf===c), meine=wahl(A.team(L.team).conf), p=meine.findIndex(q=>q.id==='ich')+1;
 L.as={O:wahl('O').slice(0,RW.allstar.n).map(q=>q.id),W:wahl('W').slice(0,RW.allstar.n).map(q=>q.id),platz:p,neu:1}; if(p&&p<=RW.allstar.n){ gewinne(K,'as'); if(!L.verl) L.drei={geg:feld(K),an:0,ich:null}; } }

/* ---------- Dreierwettbewerb ---------- 25 Bälle, der letzte jeder Station zählt doppelt, höchstens 30 Punkte */
function feld(K){ const L=K.liga,z=(id,p)=>({id,name:LG.person(K,id).name,team:LG.person(K,id).team,p}), Q=A.IDS.filter(i=>i!==L.team).map(i=>[i,{rain:.56,fast:.5}[A.team(i).stil]||.43]).map(([i,p])=>[i,p+A.team(i).star.s*.008+(A.team(i).star.pos==='c'?-.12:0)+(A.team(i).star.key==='GSW'?.06:0)]).sort((a,b)=>b[1]+Math.random()*.12-a[1]-Math.random()*.12).slice(0,RW.dreier.n).map(([i,p])=>z(i,p)); if([...L.as?[...L.as.O,...L.as.W]:[]].includes('milo')) Q[Q.length-1]=z('milo',.53);
 for(const q of Q){ q.n=0; for(let i=0;i<25;i++) if(Math.random()<q.p-RW.dreier.leicht) q.n+=i%5===4?2:1; } return Q; }
/* Ergebnis eintragen. Bei Gleichstand steht der eigene Name vorn. */
function dreierFertig(K,n){ const L=K.liga,D=L.drei,C=A.chronik(K); if(!D||D.ich!=null) return; D.ich=n; D.platz=1+D.geg.filter(q=>q.n>n).length; D.rek=!C.wurf3||n>C.wurf3.v?1:0; if(D.rek) C.wurf3={v:n,j:L.jahr}; if(D.platz===1) gewinne(K,'drei',1); }

/* ---------- Auszeichnungen ---------- */
function gewinne(K,k,still){ const L=K.liga; L.ehren=L.ehren||{}; if(L.ehren[k]) return; L.ehren[k]=1; K.image=clamp(K.image+RW.image[k],0,100); A.moment(K,'ehre',k==='as'?'Ins All-Star-Team gewählt':k==='drei'?'Dreierwettbewerb gewonnen':k==='pokal'?'Pokal gewonnen':name(k)+' der Saison'.repeat(k==='mvp'?1:0),null,null); if(!still&&k!=='as') (L.ehrNeu=L.ehrNeu||[]).push(k); }
const defWert=(s,b,r,def)=>{ const D=RW.dpoy; return D.s*s+D.b*b+D.r*r+Math.max(0,def-D.ab)*D.def; };
function defVon(K,id){ const L=K.liga; if(id==='ich'){ const m=meine(K); return defWert(m[3],(je(L.sum,'b')+RW.block.f*.5)/2,m[2],K.werte.def)-RW.muede/4*schon(K,'dpoy'); } const w=LG.werte(K,id),p=LG.person(K,id); return defWert(w[3],RW.block[p.pos]*p.k,w[2],50+45*p.k); }
/* Kandidaten für den Rookie des Jahres im ersten Jahr: du, der Rivale und je ein junger Spieler der schwächsten Teams */
const rookies=K=>['milo',...A.IDS.slice(0,8).map(t=>t+'c')];
/* Nach der regulären Saison */
function ehren(K){ const L=K.liga,R=LG.rangliste(K),da=R.some(q=>q.ich); L.ehren=L.ehren||{}; L.geehrt=1; X.leg.mvp(K,L.mvp[0][0]); if(!da) return; if(L.mvp[0][0]==='ich'){ gewinne(K,'mvp'); X.leg.melde(K,['mvp']); } if(R[0].ich) gewinne(K,'top'); const ich=defVon(K,'ich'); L.def=[ich,Math.max(...R.filter(q=>!q.ich).map(q=>defVon(K,q.id)))].map(v=>Math.round(v*10)/10); if(L.def[0]>=L.def[1]) gewinne(K,'dpoy');
 if(L.jahr===1&&!X.starts.alt(K)){ const w=wertVon(LG.werte(K,'ich')); if(!rookies(K).some(id=>statWert(K,id)>w)) gewinne(K,'roy'); } }
/* Finals-MVP nach dem Titel: im Finale besser als beide Stars */
const finWert=s=>wertVon([je(s,'pkt'),je(s,'a'),je(s,'r'),je(s,'s')]);
function finale(K){ const L=K.liga; if(L.po.meister!==L.team||L.fin.sp<2) return; if(finWert(L.fin)>=Math.max(...L.po.finale.map(t=>wertVon(sollVon(K,t))))*RW.fmvp) gewinne(K,'fmvp'); }
const sollVon=(K,id)=>{ const p=LG.person(K,id); return [p.pkt,...LG.soll(p)]; };

/* ---------- Vermächtnis ----------
   alle(K): Auszeichnungen je Saison, die laufende eingeschlossen. vermaechtnis(K): Punkte mit Posten [Name, Anzahl, Punkte]. */
const alle=K=>{ const L=K.liga,S=A.chronik(K).saisons; return [...S.map(e=>({...e.ehren,titel:e.titel,bank:e.titel&&e.rolle==='Bank'?1:0,sup:e.tw==='sup'?1:0,heim:e.tw==='heim'?1:0})),...(!L||L.fertig?[]:[L.ehren||{}])]; };
const pokale=K=>{ const S=alle(K),Z={}; for(const k of ['titel','bank','sup','heim',...EHREN.map(q=>q[0])]) Z[k]=S.reduce((s,e)=>s+(e[k]?1:0),0); return Z; };
const treue=K=>{ const Z={}; for(const e of A.chronik(K).saisons) Z[e.team]=(Z[e.team]||0)+1; const [team,n]=Object.entries(Z).sort((a,b)=>b[1]-a[1])[0]||['',0]; return {team,n}; };
const stufe=(K,k)=>{ const v=A.chronik(K).summe.liga.box[k]||0; return RW.meilen[k].filter(m=>v>=m).length; };
/* Modus „Legende“: Zuschlag auf Titel und Auszeichnungen jeder Saison, anteilig nach den Spielen in diesem Modus */
const legBonus=K=>{ const P=RW.punkte,L=K.liga,w=[...A.chronik(K).saisons.map(e=>e.leg||0),...(!L||L.fertig?[]:[L.leg?L.leg[0]/L.leg[1]:0])]; return Math.round(alle(K).reduce((s,e,i)=>s+(w[i]?w[i]*((e.titel?e.bank?P.bank:e.sup?P.sup:e.heim?P.heim:P.titel:0)+EHREN.reduce((q,[k])=>q+(e[k]&&P[k]||0),0)):0),0)*RW.legende0); };
/* Welche Pokale kommen aus einer Saison, die mindestens zur Hälfte in „Legende“ gespielt wurde? Sie leuchten im Schrank */
const goldene=K=>{ const L=K.liga,C=A.chronik(K).saisons,Z={}; alle(K).forEach((e,i)=>{ const w=C[i]?C[i].leg||0:L&&L.leg?L.leg[0]/L.leg[1]:0; if(w>=.5) for(const k of ['titel',...EHREN.map(q=>q[0])]) if(e[k]) Z[k]=1; }); return Z; };
/* E: Karriereende {j, gipfel}. Steht es noch bevor, rechnet aussicht(K) damit, was man bekäme */
function vermaechtnis(K,E=K.ende){ const Z=pokale(K),P=RW.punkte,L=[], q=(n,z,p)=>{ if(z) L.push([n,z,z*p]); }; q('Titel',Z.titel-Z.bank-Z.sup-Z.heim,P.titel); q('Titel nach der Heimkehr',Z.heim,P.heim); q('Titel mit einem Superteam',Z.sup,P.sup); q('Titel als Bankspieler',Z.bank,P.bank); for(const [k,n] of EHREN) if(P[k]) q(n,Z[k],P[k]); for(const [k,n] of MEIL) q((RW.meilen[k][stufe(K,k)-1]||0).toLocaleString('de-DE')+' '+n,stufe(K,k),P.meilen); if(treue(K).n>=RW.treue) q('Vereinstreue',1,P.treue); L.push(...X.oly.posten(K)); { const b=legBonus(K); if(b) L.push(['Legende-Bonus',1,b]); }
 if(E){ const s=L.reduce((s,z)=>s+z[2],0),f=Math.round(s*(RW.frueh/Math.min(RW.frueh,E.j)-1)); q('Früher Abschied',f>0?1:0,f); q('Abgang als Meister',E.gipfel?1:0,RW.gipfel); }
 return {punkte:L.reduce((s,z)=>s+z[2],0),posten:L}; }
/* Ist man gerade amtierender Meister? */
const gipfel=K=>{ const S=A.chronik(K).saisons,e=S[S.length-1]; return !!e&&!!e.titel&&e.j===K.liga.jahr&&K.liga.fertig===1; };
const aussicht=K=>{ const E={j:K.liga.jahr,gipfel:gipfel(K)?1:0}; return {...E,jetzt:vermaechtnis(K,null).punkte,dann:vermaechtnis(K,E).punkte,art:artVon(K,E)}; };
/* Neue Stufe durch dieses Spiel? v0 = Karrieresumme davor */
function meilen(K,b){ const S=A.chronik(K).summe.liga.box; for(const [k,n] of MEIL){ const m=RW.meilen[k].find(m=>S[k]>=m&&S[k]-b[k]<m); if(m){ const t=m.toLocaleString('de-DE')+' '+n; A.moment(K,'meilen',t+' in der Karriere',m); return t; } } return ''; }

/* ---------- Alter ---------- */
/* Im Sommer: a = Alter in der neuen Saison */
function altern(K,a){ const Q=RW.alter,w=K.werte; if(a<Q.ab) return ''; const alt=a>=Q.alt,d=(k,n)=>{ const v=w[k]; w[k]=Math.max(20,v-n); return v-w[k]; }, x=d('ath',alt?Q.ath2:Q.ath); K.altAth=(K.altAth||0)+x; if(alt){ d('def',Q.def); d('reb',Q.def); } return 'Athletik −'+Math.round(x)+(alt?', Defense und Rebound −'+Q.def:''); }
/* Umlernen: Der Trainingsschwerpunkt bringt bei Würfen, Ballhandling und Passing noch bis zu +1 je Saison */
const LERNT=['nah','mid','drei','ball','pass'], erfahren=L=>L.alter>=RW.alter.ab;
function lerne(K,d){ const L=K.liga,F=A.fokusse(K).filter(k=>LERNT.includes(k)),R=[]; for(const k of F){ const n=Math.min(d/F.length,RW.alter.lern-(L.lern||0),A.luft(K,k)); if(n>.001){ R.push(X.plusWert(K,k,n)); L.lern=(L.lern||0)+n; } } return R.filter(q=>q[2]>q[1]); }
const erfahrung=K=>(X.starts.alt(K)||K.liga.alter>=RW.erfahrung[0])&&K.spiel&&K.spiel.crunch?RW.erfahrung[1]:1;

/* ---------- Karriereende ---------- */
const darf=K=>A.chronik(K).saisons.length>=X.starts.ab(K), letzte=K=>!!K.liga.tour;
/* Abschiedstour ankündigen (vor der Saison, gilt) */
function ankuendigen(K){ const L=K.liga; if(!darf(K)||L.los||L.tour) return; L.tour=1; A.moment(K,'abschied','Abschiedstour angekündigt'); if(X.abschied) K.szenen=X.abschied.szenen(K,'tour'); A.weiter(K); }
/* Welches Ende? Der erste passende Eintrag gilt. Freiplatz-Legende: Turniersiege und Ausbau, siehe platz.js. */
function artVon(K,E){ const p=vermaechtnis(K,E).punkte,t=treue(K).n,Z=pokale(K),Q=RW.legende,S=A.chronik(K).saisons.slice(-3),im=S.reduce((s,e)=>s+(e.bez?e.bez.image:50),0)/(S.length||1); return p>=RW.unsterblich?'unsterblich':p>=RW.hof?'hof':X.platz.legende(K)?'platz':t>=Q.lang?'verein':im>=Q.liebling&&Z.titel<=Q.titel?'liebling':t>=Q.treue?'verein':im>=Q.image?'liebling':'profi'; }
/* Scheideweg: nach Saison 10 einmal eine Szene, laufende Karrieren holen sie nach der nächsten Saison nach. K.merk.scheide: 'weiter', 'tour' oder 'ende' (gewählt), 'da' (erledigt). Tour und Ende werden noch einmal bestätigt (Phase scheide). */
const amWeg=K=>darf(K)&&!K.liga.tour&&!K.merk.scheide&&K.liga.alter+1<RW.ende.max;
/* Von der Vitrine in den Sommer */
function sommer(K){ if(!amWeg(K)) return A.sommer(K); K.szenen=[X.abschied.weg(K)]; A.weiter(K); }
function scheideweg(K){ const w=K.merk.scheide; if(!w||w==='da') return false; if(w==='weiter'){ K.merk.scheide='da'; A.sommer(K); } else K.phase='scheide'; return true; }
/* Antwort auf die Rückfrage. ja: Es bleibt bei der Wahl, sonst geht die Karriere normal weiter */
function entschieden(K,ja){ const w=K.merk.scheide; K.merk.scheide='da'; if(ja&&w==='ende') return beende(K); if(ja) K.abtour=1; A.sommer(K); }
function beende(K){ const L=K.liga,t=treue(K); if(K.ende||!L.fertig) return; const E={j:L.jahr,gipfel:gipfel(K)?1:0}; delete K.abtour; K.merk.keins=K.sommer?1:0; K.sommer=K.angebot=K.kasse=null; A.moment(K,'abschied','Karriereende nach '+L.jahr+' Saisons'); K.ende={j:L.jahr,alter:L.alter,art:artVon(K,E),punkte:vermaechtnis(K,E).punkte,...(E.gipfel?{gipfel:1}:{}),titel:pokale(K).titel,team:t.team||L.team,trikot:t.n>=RW.treue?1:0,redner:X.abschied.redner(K),stufe:0}; K.szenen=X.abschied.szenen(K,'ende'); weiter(K); }
/* Ablauf danach: Szene, letzter Wurf (Phase schluss), Rede, und dann bleibt für immer der Bildschirm legende */
function weiter(K){ const E=K.ende; if(K.szenen.length){ K.phase='szene'; return; } if(E.stufe===0){ E.stufe=1; } if(E.stufe===1){ K.phase='schluss'; return; } K.phase='legende'; }
function schlussFertig(K){ const E=K.ende; if(E.stufe!==1) return; E.stufe=2; K.szenen=X.abschied.szenen(K,'rede'); weiter(K); }

/* ---------- Speicher: Stände bis 0.9.6 ----------
   Auszeichnungen früherer Saisons aus der Chronik vergeben: Die Besten der Liga stehen dort nur mit ihren Punkten, der Rest wird geschätzt. */
const ALT={faktor:1.75,siege:9,allstar:71,dpoy:15};
function nachtrag(e){ const E={},s=e.sum,w=wertVon([je(s,'pkt'),je(s,'a'),je(s,'r'),je(s,'s')]),f=e.po&&e.po.fin,image=e.bez?e.bez.image:50; if(s.sp<12) return E; const siege=t=>(e.liga.beste.find(q=>q[0]===t)||[0,ALT.siege])[1], ich=mvpWert(w,e.s,20);
 if(e.liga.scorer[0]&&e.liga.scorer[0][3]) E.top=1; if(e.liga.scorer.every(q=>q[3]||mvpWert(q[2]*ALT.faktor,siege(q[1]),20)<ich)&&ich>=70) E.mvp=1; if(wahlWert(w,image)>=ALT.allstar) E.as=1; if(e.j===1&&e.milo.g&&w>e.milo.pkt/e.milo.g*ALT.faktor) E.roy=1; if(defWert(je(s,'s'),je(s,'b'),je(s,'r'),(e.werte||{}).def||60)>=ALT.dpoy) E.dpoy=1; if(e.titel&&f&&f.sp>1&&finWert(f)>=40) E.fmvp=1; return E; }
function lade(K){ const L=K.liga; for(const e of A.chronik(K).saisons) if(!e.ehren) e.ehren=nachtrag(e); if(!L||K.ende) return; if(L.fertig){ L.ehren=(A.chronik(K).saisons.find(e=>e.j===L.jahr)||{}).ehren||{}; L.geehrt=1; } else if(L.nr>=5&&!L.mvp){ rennen(K); if(L.nr>=20&&!L.geehrt) ehren(K); if(L.nr>10&&!L.as) L.as={O:[],W:[],platz:0,neu:0}; } }

X.ruhm={goldene,legPunkte:k=>Math.round(RW.punkte[k]*(1+RW.legende0)),RW,EHREN,MEIL,ENDEN,LERNT,name,wertVon,statWert,rennen,mvpPlatz,allstar,feld,dreierFertig,gewinne,ehren,finale,alle,pokale,treue,stufe,vermaechtnis,meilen,altern,lerne,erfahren,erfahrung,darf,gipfel,aussicht,amWeg,sommer,scheideweg,entschieden,letzte,ankuendigen,artVon,beende,weiter,schlussFertig,lade};
if(node){ module.exports=X; require('./abschied.js'); }
})(typeof window!=='undefined'?window:globalThis);
