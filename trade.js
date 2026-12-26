'use strict';
/* Trades (NBA), ohne Grafik: Gerücht nach Block 2, Entscheidung nach Block 3, selbst fordern (Antwort nach zwei Spielen), Vetorecht, Ex-Verein. Erweitert nba.js. Szenen dazu in story_nba.js (Spoiler), Bildschirme: trade_ui.js.
   L.tr = {art, stand, neu, t, ziel, sg, aus, w, chance}: art 'geruecht' (der Verein will dich abgeben) oder 'forderung' (du willst weg). t: Team, das dich holen will. ziel: So viel Vertrauen braucht es, um zu bleiben. sg: Statt Vertrauen zählen Siege in den fünf Spielen, sg = eigene Siege davor. w: deine zwei Wunschteams, ab: Spiel der Forderung. neu: Bildschirm noch nicht gezeigt.
   stand: offen, bleibt, sommer (Frist bis zum Saisonende), weg (Verein tauscht dich), ja / nein (Antwort auf deine Forderung), veto, fertig. Höchstens ein Trade je Saison: Gibt es L.tr mit einem anderen Stand als offen, ist die Saison gelaufen.
   K.ex: der letzte Ex-Verein (wechsel.js). L.ex ist dasselbe Team für den Spielplan. L.von = [[altes Team, ab Spiel, Siege, Niederlagen]] bei einem Trade mitten in der Saison. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, A=X.nba;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, pick=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- Stellwerte ---------- */
const TW={
 ab:2, warn:10, frist:15, bis:18, antwort:2,                                                  // ab dieser Saison; Gerücht und Entscheidung nach so vielen Spielen; bis dahin darf man selbst fordern (vor diesem Spiel ab 0), so viele Spiele später kommt die Antwort
 geruecht:{coach:55,basis:.05,je:.02,max:.75, team:.09,unten:[9,.22],letztes:.05,siege:3}, // Der Coach zweifelt: unter so viel Vertrauen, je Punkt mehr. Oder der Verein baut um: immer ein wenig, ab diesem Platz und im letzten Vertragsjahr mehr, dann zählen Siege
 ziel:[9,5], boden:28, gnade:4, fehlt:2,                                   // So viel mehr Vertrauen braucht es (bei Vertrauen 0 / 70), mindestens; so knapp darunter gibt es Aufschub bis zum Sommer; je verpasstem Spiel weniger
 forderung:{chance:.6,form:.1,einig:.2,frust:.1,bank:-.15,stark:-.1,schwach:.1,min:.2,max:.9,coach:-12,image:-6}, // etwa 60 % (Vorschlag Lukas); will dich der Verein selbst abgeben oder verliert ihr trotz guter Spiele (buero.js), geht es leichter
 neu:[50,45], veto:5,                                                      // Coach und Team beim neuen Verein; Vetorecht nach so vielen Saisons am Stück
 ex:{jahre:2,sieg:3,nieder:-2}};                                    // So lange wird gepfiffen; Image nach dem Duell

/* ---------- Wer darf was ---------- */
const treue=K=>{ let n=0; for(const e of [...K.chronik.saisons].reverse()){ if(e.team!==K.liga.team) break; n++; if(e.von) break; } return n; }; // volle Saisons am Stück beim jetzigen Verein
const veto=K=>treue(K)>=TW.veto||!!X.hd.hat(K,'veto'), offen=K=>{ const T=K.liga.tr; return !!T&&T.stand==='offen'; };
const schwer=L=>!!L.verl&&!L.verl.hurt&&L.verl.rest>0;
/* Selbst fordern: vor der Saison oder in der Saison bis TW.bis, einmal je Saison, auch nach einem überstandenen Gerücht. Wer gerade erst unterschrieben hat, muss warten, bis die Saison läuft. */
function darf(K){ const L=K.liga,T=L.tr; return !K.ende&&!K.sommer&&!K.kasse&&L.jahr>=TW.ab&&!L.tour&&!L.po&&!L.fertig&&L.nr<TW.bis&&!K.spiel&&!schwer(L)&&(!T||T.art==='geruecht'&&['offen','bleibt'].includes(T.stand)&&!T.neu&&!T.w)&&(L.los||K.vertrag.von<L.jahr); }
/* Weiß der Manager schon, warum, kostet die Forderung kein Image */
const frei=K=>!!K.vertrag.wort||X.bu.verstanden(K);
const teams=K=>A.IDS.filter(i=>i!==K.liga.team&&i!==K.liga.milo.team);

/* ---------- Gerücht ---------- */
const risiko=K=>{ const Q=TW.geruecht,V=K.vertrag,d=Q.coach-K.coach; return d>0?clamp(Q.basis+d*Q.je,0,Q.max):Q.team+(A.platz(K.liga)>=Q.unten[0]?Q.unten[1]:0)+(V.bis===K.liga.jahr&&!V.folge?Q.letztes:0); };
const siege=L=>L.spiele.filter(q=>!q[10]&&q[1]>q[2]).length;
function geruecht(K){ const L=K.liga; if(L.tr||L.tour||schwer(L)||Math.random()>risiko(K)) return; const rest=L.plan.slice(TW.frist).map(p=>p.g).filter(g=>g!==L.milo.team); // Das neue Team spielt danach noch gegen das alte
 L.tr={art:'geruecht',stand:'offen',neu:1,t:pick(rest),ziel:Math.max(TW.boden,Math.round(K.coach+lerp(...TW.ziel,clamp(K.coach/70,0,1)))),aus:L.aus}; if(K.coach>=TW.geruecht.coach){ L.tr.ziel=TW.geruecht.siege; L.tr.sg=siege(L); } }
const ziel=K=>{ const L=K.liga,T=L.tr; return Math.max(0,T.ziel-(L.aus-T.aus)*(T.sg!=null?1:TW.fehlt)); };
const stand=K=>K.liga.tr.sg!=null?siege(K.liga)-K.liga.tr.sg:Math.round(K.coach); // Vertrauen oder Siege, wie es gerade steht
function urteil(K){ const L=K.liga,T=L.tr,z=ziel(K); T.neu=1; T.z=z; T.c=stand(K); T.stand=schwer(L)||T.c>=z?'bleibt':T.sg==null&&T.c>=z-TW.gnade&&K.vertrag.bis>L.jahr?'sommer':'weg'; }

/* ---------- Selbst fordern ---------- */
function chance(K,W){ const L=K.liga,Q=TW.forderung,f=L.los&&L.erw.n?A.leistung(L):(K.chronik.saisons[K.chronik.saisons.length-1]||{form:0}).form; const je=t=>{ const n=X.gd.rang(L.r,t); return (X.gd.rolleBei(K,L.r[t])==='Bank'?Q.bank:0)+(n<=6?Q.stark:n>=20?Q.schwach:0); };
 return clamp(Q.chance+f*Q.form+(offen(K)&&L.tr.art==='geruecht'||K.vertrag.wort?Q.einig:0)+(X.bu.verstanden(K)?Q.frust:0)+W.reduce((s,t)=>s+je(t),0)/(W.length||1),Q.min,Q.max); }
function fordere(K,W){ const L=K.liga,Q=TW.forderung,T=L.tr; if(!darf(K)||W.length!==2||W[0]===W[1]||W.some(t=>!teams(K).includes(t))) return false;
 X.bu.gegangen(K); L.tr={...(offen(K)?T:{}),art:'forderung',stand:'offen',neu:0,ab:L.nr,w:W,chance:chance(K,W)}; K.coach=clamp(K.coach+Q.coach,0,100); if(!frei(K)) K.image=clamp(K.image+Q.image,0,100); A.moment(K,'forderung','Trade gefordert'); if(!L.los) antwort(K); A.weiter(K); return true; }
/* Die Antwort: Ein Wunschteam greift zu oder keins. Hatte der Verein dich ohnehin abgeben wollen, gilt danach wieder sein Plan, vor der Frist erst nach dem Nein (gelesen). */
function antwort(K){ const L=K.liga,T=L.tr; T.neu=1; if(L.nr<A.LW.spiele&&Math.random()<T.chance){ T.stand='ja'; T.t=pick(T.w); } else if(T.t&&L.nr>=TW.frist){ urteil(K); T.art='geruecht'; } else T.stand='nein'; }

/* ---------- Ablauf ---------- fragt weiter() in nba.js vor der Saison und vor jedem Spiel. true = es gibt einen Bildschirm */
function schritt(K,kann){ const L=K.liga; if(L.jahr<TW.ab||L.po||L.fertig) return false;
 if(L.los&&L.nr===TW.warn&&!L.trW){ L.trW=1; geruecht(K); } if(L.nr===TW.frist&&!L.trF){ L.trF=1; if(offen(K)&&L.tr.t) L.tr.art==='forderung'?antwort(K):urteil(K); }
 if(L.los&&kann&&offen(K)&&L.tr.art==='forderung'&&L.nr>=(L.tr.ab??TW.frist-TW.antwort)+TW.antwort) antwort(K);
 if(!L.tr||!L.tr.neu) return false; K.phase=L.tr.stand==='offen'?'geruecht':'trade'; return true; }
function gelesen(K){ const T=K.liga.tr; T.neu=0; if(T.art==='forderung'&&T.stand==='nein'&&T.t){ T.art='geruecht'; T.stand='offen'; } A.weiter(K); }
/* Bildschirm trade bestätigt: Trade ausführen, Veto einlegen oder einfach weiter */
function fertig(K,nein){ const T=K.liga.tr; if(T.stand==='weg'&&nein){ if(!veto(K)) return; T.stand='veto'; A.moment(K,'veto','Veto eingelegt'); } else if(T.stand==='weg'||T.stand==='ja'){ tausche(K,T.t,T.art); return A.weiter(K); } gelesen(K); }
function tausche(K,t,art){ const L=K.liga,alt=L.team,T=L.tr,st=L.st[alt],rolle=X.gd.rolleBei(K,L.r[t]),V=K.vertrag;
 X.we.gehe(K,t,art); K.merk.trades=(K.merk.trades||0)+1; [K.coach,K.team]=TW.neu; V.huerde=0; if(V.folge) V.folge.rolle=rolle; T.stand='fertig'; T.neu=0; K.vers=null; X.hd.raeume(K); delete V.wort;
 if(L.los){ L.von=[...(L.von||[]),[alt,L.nr,st[0],st[1]]]; L.team=t; L.rolle=rolle; L.huerde=0; L.ex=alt; L.check=null; L.aufAlt=[]; L.vorher=null; if(L.bz&&L.bz.start) L.bz.start.s+=L.st[t][0]-st[0]; delete L.sporn; X.bu.gegangen(K); X.bu.neuDa(K); A.planNeu(K); } else A.umzug(K,t,rolle);
 A.moment(K,'trade',(art==='forderung'?'Trade gefordert und bekommen: ':'Getauscht: ')+'von den '+A.team(alt).name+' zu den '+A.team(t).name,null,alt); K.szenen=[...K.szenen.filter(i=>!/^i_/.test(i)),...X.nba.szenen(K,'trade')]; }

/* ---------- Sommer ---------- vor dem Rücken der Werte zur Mitte: Reicht das Vertrauen jetzt? */
function sommer(K){ const T=K.liga.tr; return T&&T.stand==='sommer'&&stand(K)<ziel(K)&&K.vertrag.bis>K.liga.jahr&&K.liga.alter+1<X.ruhm.RW.ende.max?{art:'geruecht',stand:'weg',neu:1,t:T.t,z:ziel(K),c:stand(K)}:null; }

/* ---------- Ex-Verein ---------- */
const exTeam=(K,jahr)=>K.ex&&jahr-K.ex.j<=TW.ex.jahre?K.ex.t:null, istEx=(K,g)=>!!g&&g===exTeam(K,K.liga.jahr);
/* Stimmung in der alten Halle: 1 = Pfiffe, 2 = Applaus. Zu Hause nie, in den Playoffs hört die Freundschaft auf. */
const stimmung=K=>{ if(!K||!K.liga||!K.spiel||K.sommer||X.oly.an(K)) return 0; return istEx(K,A.plan(K).g)&&!X.atmo.heim(K)?K.ex.lieb?K.liga.po?0:2:1:0; };

X.trade={schwer,frei,TW,treue,veto,offen,darf,teams,risiko,ziel,stand,chance,fordere,schritt,gelesen,fertig,tausche,sommer,exTeam,istEx,stimmung};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
