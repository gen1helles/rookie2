'use strict';
/* Die NBA ohne Grafik: Liga, Spielplan, Tabelle, Energie, Verletzungen, Rolle, Vereinsziel, Playoffs, Chronik. Läuft auch in Node (dev/nba_test.js).
   Der Ablauf eines Spiels steht in karriere.js. Hier steht, was davor und danach passiert. L = K.liga ist die laufende Saison, K.chronik bleibt für immer.
   Reihenfolge der Bildschirme (K.phase): neuigkeiten (Meldungen der Liga, sterne.js), vorsaison, nba (vor jedem Spiel), spiel, bericht, verletzt, pause, block (alle 5 Spiele), geld (Einkauf nach einem Block, geld.js), ziel (block.js), ereignis (ereignisse.js), geruecht und trade (trade.js), wort (handel.js), allstar, dreier, ehrung, po, serie, rueckblick, vitrine. Nach dem Karriereende: schluss, legende. weiter() entscheidet. Auszeichnungen, Alter und Karriereende: ruhm.js. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, TEAMS=node?require('./gegner.js').TEAMS:G.TEAMS, N=node?require('./namen.js'):G.NAMEN, STORY=node?require('./story_nba.js'):G.STORYNBA, {KLUGNBA:KN}=node?require('./klugnba.js'):G;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)], zahl=n=>n.toFixed(1).replace('.',',');
const norm=()=>{ let u=0; for(let i=0;i<6;i++) u+=Math.random(); return (u-3)/.707; }, misch=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* ---------- Stellwerte ---------- */
const MASS={ende:48,tempo:2.05,basis:1.09,staerke:.004,streu:.75};       // Minuten, Angriffe je Minute, Punkte je Angriff, Einfluss der Stärke, Zufall
const LW={
 spiele:20, block:5, top:2,                                               // Spiele je Saison und Block, Topspiele je Block
 teams:[41,59], abstand:.784, zufall:11,                                  // Stärke vom schwächsten zum stärksten Team; Punkte Abstand je Stärkepunkt und Zufall in Spielen ohne dich
 wert:{Bank:.04,Starter:.14,Star:.28},                                    // So stark hebt dein Gesamtwert über 50 die Teamstärke
 minuten:{Bank:[10,20],Starter:[24,34],Star:[32,40]}, quote:{Bank:.08,Starter:.09,Star:.098}, // Spielzeit bei Vertrauen 0 / 100; Anteil an den Körben des Teams
 crunchAb:{Bank:55,Starter:25,Star:0},                                    // So viel Vertrauen braucht man für die Schlussphase
 guete:[.035,.004,.03],                                                 // Zusammenspiel (0..1): je Punkt Teamstärke über 50, je Punkt Beziehung zum Team, je Punkt des eigenen Stars über 6
 lvl:.27, lvlTeam:.22, lvlStar:.01, lvlTop:.04, lvlPo:.045, poStern:.75, lvlRolle:{Bank:0,Starter:.05,Star:.12}, // Stärke der Gegner auf dem Feld (0..1); in den Playoffs zählt ihr Star mehr
 rolle:{Starter:[45,55],Star:[65,70]}, rolleTeam:.4, runter:{Starter:30,Star:42},                   // Rollencheck: Gesamtwert (Team mit Stärke 40, stärkere verlangen mehr) und Vertrauen; darunter geht es abwärts
 energie:{alltag:10,top:15,bank:.5,pause:5,block:10,erholung:15,erholungAlt:10,training:-5,team:0,poErholung:8,poRunde:10,verpasst:10},
 zonen:[{ab:70,name:'gruen',gr:1,risiko:0},{ab:60,name:'matt',gr:.95,risiko:0},{ab:30,name:'gelb',gr:.9,risiko:.02},{ab:0,name:'rot',gr:.75,risiko:.08}],
 verletzung:[{art:'leicht',p:.7,spiele:2},{art:'mittel',p:.25,spiele:5},{art:'schwer',p:.05,spiele:999}], athletik:3,
 angeschlagen:{gr:.85,gefahr:.2}, grMin:.75,
 zuwachs:[{jahr:3,z:[5,7,8]},{jahr:6,z:[2,3,4]},{alter:30,z:[0,0,1]},{z:[0,0,0]}], anteil:.88, trainingN:.5, fokus:.35, // Gesamtwert je Saison (bis zu diesem NBA-Jahr oder Alter): schwach, normal, überragend. Ab 31 gilt RW.alter in ruhm.js. anteil kommt aus den Spielen, der Rest aus dem Training. fokus: so viel zieht der Schwerpunkt im Spiel zu sich, die Summe bleibt gleich
 schub:[[5,6],[30,4],[60,2]], leicht:-.2,                                 // So viel steigt jeder Wert nach dem Draft (bis zu diesem Pick; ohne Pick wie 2. Runde); so viel schwächer ist dein direkter Gegenspieler in Saison 1 in Alltagsspielen
 erwartet:{Bank:[.2,54],Starter:[.38,58],Star:[.6,72]}, erwartetWert:.014, stufe:2.4, schnitt:[5,6,7.5], // Was von dir bei diesem Gesamtwert erwartet wird (0 = ordentliches Spiel), je Punkt mehr wird mehr verlangt; Punkte auf der Skala 1 bis 10; Saisonschnitt schwach / Erwartung erfüllt / überragend
 gipfel:[87,89], hoch:[90,3],                                           // Zwischen diesen Gesamtwerten läuft das Wachstum aus; höchstens 3 Werte über 90
 teamCoach:2, milo:.2, star:[.03,.02],  // Wirkung von „Team“; so viel stärker als ihr Team sind Milo und Stars (Grundwert, je Klasse)
 co:{kraft:1.8,mitte:7,quote:.025,ab:6,team:82},                         // Co-Star (der Star im eigenen Team): Teamstärke je Klasse über der Mitte, Trefferquote auf dem Feld je Klasse; so viele Punkte wirft das Team ohne Lukas etwa
 ruf:{ich:.5,meister:4,finale:2,sieg:.25},                        // letzte Saison zählt bei Anzeige und Vereinsziel: Titel, Finale, je Sieg über der Hälfte
 ziel:{ok:12,nein:-12,titel:[-12,-6,-6,-3,0]}, anp:[0,.5,.8,1], studiert:.5,                     // Vereinsziel (titel: Titel nicht verteidigt, je erreichter Runde); Anpassung in den Playoffs nach Stufe; Gegner studieren
 siege:[2,2,2,3],
 gejagt:{lvl:.03,r:2.5,max:5}};                                          // Wer schon Titel hat, wird in den Playoffs gejagt: so viel stärker spielen dort alle je Titel, höchstens so oft
const RUNDEN=['Erste Runde','Conference-Halbfinale','Conference-Finale','Finale'], CONF={O:'Eastern Conference',W:'Western Conference'}, AKT={nah:'Zug zum Korb',mid:'Midrange',drei:'Dreier',pass:'Pässe'};
const ANP={nah:'Sie machen die Mitte dicht und helfen früher.',mid:'Dein Mann rückt dir in der Midrange auf die Pelle.',drei:'Dein Mann klebt an der Dreierlinie an dir.',pass:'Sie stehen in deinen Passwegen.'};
const KOERPER=['Knöchel','Handgelenk','Oberschenkel','Knie','Schulter','Rücken'];

/* ---------- Teams ---------- */
const IDS=N.NBA.map(t=>t[2]), CACHE={}, POS={g:0,f:3,c:2};
const STILTEXT={hooks:'Ausgeglichen, können alles ein bisschen.',rain:'Werfen Dreier, sobald sie Platz haben.',bull:'Drücken zum Korb und holen Rebounds.',pick:'Greifen ständig nach dem Ball und doppeln gern.',fast:'Schnell am Ball, viele Crossover.',wall:'Machen den Korb dicht, fallen selten auf Fakes rein.'};
const team=id=>X.oly.istLand(id)?X.oly.team(id):CACHE[id]||(CACHE[id]=(t=>({id,name:t[0],jersey:t[1],kurz:id,shorts:t[3],num:t[4],conf:t[5],stil:t[6],coach:t[7],text:STILTEXT[t[6]],get star(){ return X.st.von(id); }}))(N.NBA[IDS.indexOf(id)]));
const idVon=name=>N.NBA[Math.max(0,N.NBA.findIndex(t=>t[0]===name))][2];

/* ---------- Spielplan ----------
   20 Runden, in jeder spielt jedes Team einmal. Runde t<15: jeder gegen jeden in der Conference ((i+j)%15===t), das übrige Team beider Seiten trifft aufeinander. t>=15: fünf Runden Ost gegen West.
   Macht 14 Spiele in der eigenen Conference und 6 gegen die andere. Gespeichert wird nur die Reihenfolge. */
function paare(L,q){ const t=L.runden[q],R=[],o=L.O,w=L.W; if(t<15){ for(const c of [o,w]) for(let i=0;i<15;i++){ const j=((t-i)%15+15)%15; if(i<j) R.push([c[i],c[j]]); } const b=(t*8)%15; R.push([o[b],w[b]]); } else for(let i=0;i<15;i++) R.push([o[i],w[(i+t-14)%15]]); return R; }
const gegnerIn=(L,q,id)=>{ const p=paare(L,q).find(p=>p.includes(id)); return p[0]===id?p[1]:p[0]; };
function spielplan(L,K){ const m=L.milo.team;
 L.O=misch(IDS.filter(i=>team(i).conf==='O')); L.W=misch(IDS.filter(i=>team(i).conf==='W')); L.runden=misch([...Array(20).keys()]); const bau=()=>{ L.plan=L.runden.map((_,q)=>({g:gegnerIn(L,q,L.team)})); }, dabei=t=>L.plan.some(p=>p.g===t); bau();
 const muss=[m,L.ex,...IDS.filter(t=>X.st.neuBei(K,t))].filter(t=>t&&t!==L.team), Q=team(L.team).conf==='O'?L.W:L.O; // aus dem eigenen Osten oder Westen kommen alle, vom anderen nur sechs: Wer dabei sein muss, tauscht dort den Platz
 for(const t of muss) if(!dabei(t)){ const x=pick(L.plan.filter(p=>Q.includes(p.g)&&!muss.includes(p.g))).g,i=Q.indexOf(t),j=Q.indexOf(x); Q[i]=x; Q[j]=t; bau(); }
 const tausch=(a,b)=>{ [L.runden[a],L.runden[b]]=[L.runden[b],L.runden[a]]; [L.plan[a],L.plan[b]]=[L.plan[b],L.plan[a]]; }, wo=()=>L.plan.findIndex(p=>p.g===m);
 if(wo()>=0) tausch(wo(),L.jahr===1?10+Math.floor(Math.random()*4):pick([5,6,7,9,10,11,12,13,14,15,16]));
 const gross=L.plan.map((p,i)=>i).filter(i=>L.plan[i].g!==m&&i!==8).sort((a,b)=>team(L.plan[b].g).star.s-team(L.plan[a].g).star.s).slice(0,4); tausch(8,pick(gross)); // Weihnachten gibt es einen großen Namen
 X.bl.topspiele(L,0); }
/* ---------- Tabelle ---------- Siege, dann direkter Vergleich, dann Punktedifferenz */
function tabelle(L,conf){ const Z=IDS.filter(i=>team(i).conf===conf).map(id=>({id,s:L.st[id][0],n:L.st[id][1],d:L.st[id][2]})), H=new Set(L.duelle);
 for(const z of Z) z.v=Z.reduce((q,y)=>q+(y.s===z.s&&y!==z?(H.has(z.id+y.id)?1:H.has(y.id+z.id)?-1:0):0),0);
 return Z.sort((a,b)=>b.s-a.s||b.v-a.v||b.d-a.d||L.r[b.id]-L.r[a.id]); }
const platz=(L,id=L.team)=>tabelle(L,team(id).conf).findIndex(t=>t.id===id)+1;
function eintrag(L,a,b,d){ const [g,v]=d>0?[a,b]:[b,a]; d=Math.abs(d); L.st[g][0]++; L.st[g][2]+=d; L.st[v][1]++; L.st[v][2]-=d; if(team(a).conf===team(b).conf) L.duelle.push(g+v); X.er.merkeLauf(L,g,v); }
/* Spiel ohne dich: Abstand und Punkte der Stars */
function simuliere(L,a,b,ra=L.r[a],rb=L.r[b]){ let d=Math.round((ra-rb)*LW.abstand+norm()*LW.zufall); if(!d) d=Math.random()<.5?1:-1; const s=Math.round(214+norm()*14), m=Math.round((s+d)/2); return [m,m-d]; }
const klasse=s=>13+s*1.35+Math.max(0,s-8)*1.5; // Punkte im Schnitt: Die Besten liegen bei 28 bis 32
const miloPkt=L=>Math.max(2,Math.round(L.milo.form+norm()*5.5));
/* Ganze Runde: dein Ergebnis steht fest, alle anderen spielen parallel */
function runde(K,m,g,duell){ const L=K.liga,weg=t=>X.er.fehlt(K,t); X.er.gespielt(K,m>g); for(const [a,b] of paare(L,L.nr)){ if(a===L.team||b===L.team){ eintrag(L,L.team,a===L.team?b:a,m-g); continue; } const [x,y]=simuliere(L,a,b); eintrag(L,a,b,x-y); X.lg.spieltag(K,a); X.lg.spieltag(K,b); if(a===L.milo.team||b===L.milo.team){ const p=miloPkt(L); X.lg.milo(K,p); const w=(a===L.milo.team)===(x>y); L.milo.last=[p,w]; } }
 if(duell!=null){ X.lg.milo(K,duell); L.milo.last=[duell,m<g]; }
 const o=L.plan[L.nr].g; X.lg.spieltag(K,L.team,L.coPkt,weg(L.team)); L.coPkt=undefined; X.lg.spieltag(K,o,o!==L.milo.team||duell==null?L.starPkt:null,weg(o)); L.starPkt=undefined; const top=L.plan[L.nr++].top; X.bl.pokal(K,top,m>g); }

/* ---------- Rolle, Energie ---------- */
const ORDNUNG=['Bank','Starter','Star'];
const braucht=(L,rolle)=>LW.rolle[rolle][0]+(L.r[L.team]-LW.teams[0])*LW.rolleTeam+(L.huerde||0); // huerde: Vertrag mit kleinerer Rolle bei einem starken Team (geld.js)
const beitrag=(K,rolle=K.liga.rolle)=>(X.gesamt(K.werte)-50)*LW.wert[rolle];
const minuten=K=>Math.round(lerp(...LW.minuten[K.liga.rolle],K.coach/100));
const zone=(K,en=K.liga.en)=>LW.zonen.find(z=>en>=z.ab)||LW.zonen[LW.zonen.length-1];
const gruen=K=>{ const v=K.liga.verl; return Math.max(LW.grMin,zone(K).gr*(v&&v.hurt?LW.angeschlagen.gr:1)); };
/* ---------- Wachstum ----------
   Wie viel, bestimmt die Leistung gegenüber der Erwartung (Rolle und Gesamtwert) im Saisonschnitt. Wo, bestimmt die Spielweise. */
const stufen=L=>LW.zuwachs.find(s=>s.jahr?L.jahr<=s.jahr:!s.alter||L.alter<=s.alter).z;
/* Einmal nach dem Draft: Alle Werte steigen, je früher der Pick, desto mehr. Stände von vor 0.9.4 bekommen es beim Laden nach. */
function schub(K){ if(K.schub!=null) return; const p=(K.vertrag&&K.vertrag.pick)||(K.chronik&&K.chronik.college&&K.chronik.college.pick)||60, n=LW.schub.find(s=>p<=s[0])[1]; for(const [k] of X.WERTE){ K.werte[k]=Math.min(99,K.werte[k]+n); if(K.liga&&K.start) K.start[k]=Math.min(99,K.start[k]+n); } K.schub=n; }
const erwartet=K=>{ const [n,g]=LW.erwartet[K.liga.rolle]; return n+(X.gesamt(K.werte)-g)*LW.erwartetWert; };
const leistung=L=>{ if(!L.erw.n) return 0; const m=L.erw.s/(L.erw.n+2),[a,b,c]=LW.schnitt; return clamp(m>0?m/(c-b):m/(b-a),-1,1); }; // -1 schwach, 0 normal, 1 überragend
const gewachsen=K=>X.gesamt(K.werte)-X.gesamt(K.start);
/* Platz nach oben für einen Wert: höchstens 3 über 90, Saisongrenze je Wert, 99 */
function luft(K,k){ const w=K.werte,max=w[k]<=LW.hoch[0]&&X.WERTE.filter(([q])=>w[q]>LW.hoch[0]).length>=LW.hoch[1]?LW.hoch[0]:99; return Math.max(0,Math.min(max-w[k],K.start[k]+1.4*stufen(K.liga)[2]+1-w[k])); }
function steige(K,menge,anteile){ const g=X.gesamt(K.werte), P={}; let rest=Math.min(menge*clamp((LW.gipfel[1]-g)/(LW.gipfel[1]-LW.gipfel[0]),0,1),Math.max(0,stufen(K.liga)[2]-gewachsen(K))*8);
 for(let n=0;n<4&&rest>.01;n++){ const offen=X.WERTE.map(([k])=>[k,anteile[k]||0,luft(K,k)]).filter(q=>q[1]>0&&q[2]>.005), s=offen.reduce((a,q)=>a+q[1],0); if(!s) break; const m=rest; for(const [k,a,l] of offen){ const d=Math.min(l,m*a/s), [,v,b]=X.plusWert(K,k,d); P[k]=[k,P[k]?P[k][1]:v,b]; rest-=d; } }
 return Object.values(P).filter(q=>q[2]>q[1]); }
function wachse(K,S,note){ const L=K.liga,[a,b,c]=stufen(L); L.erw.s+=note-LW.schnitt[1]; L.erw.n++; if(X.ruhm.erfahren(L)) return X.ruhm.lerne(K,L.po?0:X.ruhm.RW.alter.spiel); const t=leistung(L), G=t<0?lerp(b,a,-t):lerp(b,c,t), W={}, F=fokusse(K), s=Object.values(S.nutz).reduce((x,y)=>x+y,0)||1; for(const [k] of X.WERTE) W[k]=(.05+(S.nutz[k]||0)/s+(F.includes(k)?LW.fokus/F.length:0))*clamp((100-K.werte[k])/40,.12,1); // hohe Werte steigen langsamer
  return steige(K,G*8/LW.spiele*LW.anteil*(L.po?.25:1),W); }
const energie=(L,d)=>{ L.en=clamp(L.en+d,0,100); };
const kosten=(K,top)=>(top?LW.energie.top-X.gd.topspiel(K):LW.energie.alltag)*(K.liga.rolle==='Bank'?LW.energie.bank:1)*X.er.kosten(K)*(X.starts.von(K).energie||1);
function rollencheck(K,sommer){ const L=K.liga,g=X.gesamt(K.werte),i=ORDNUNG.indexOf(L.rolle),hoch=ORDNUNG[i+1],von=L.rolle; let text;
 if(hoch&&g>=braucht(L,hoch)&&K.coach>=LW.rolle[hoch][1]){ L.rolle=hoch; K.coach=clamp(K.coach-6,0,100); L.huerde=K.vertrag.huerde=0; text=hoch==='Star'?'Ab jetzt läuft alles über dich.':'Du stehst ab sofort in der Startaufstellung.'; moment(K,hoch==='Star'?'star':'starter',hoch==='Star'?'Zum Star gemacht':'Zum ersten Mal Starter',hoch); }
 else if(i&&K.coach<LW.runter[L.rolle]){ L.rolle=ORDNUNG[i-1]; K.coach=Math.max(K.coach,40); text=L.rolle==='Bank'?'Der Coach setzt dich auf die Bank.':'Der Coach verteilt die Bälle wieder auf mehr Schultern.'; }
 else { const f=[]; if(hoch){ if(g<braucht(L,hoch)) f.push('Gesamtwert '+Math.ceil(braucht(L,hoch))); if(K.coach<LW.rolle[hoch][1]) f.push('mehr Vertrauen'); text='Zum '+hoch+' fehlt noch: '+f.join(' und ')+'.'; if(!f.length) text='Du bleibst '+L.rolle+'.'; } else text='Du bleibst der Star des Teams.'; }
 return {von,nach:L.rolle,text}; }

/* ---------- Vereinsziel ---------- */
const phi=x=>1/(1+Math.exp(-1.7*x));
/* Wie stark ein Team dasteht, nur für Anzeige und Vereinsziel (die Spiele rechnen weiter mit r): Stärke, letzte Saison und mit rolle auch du selbst, zur Hälfte, sonst wäre für einen Star jedes Team Titelkandidat. Platz unter ids, der Meister ist mindestens „Stark“. */
const ruf=(K,t)=>{ const S=chronik(K).saisons,e=S[S.length-1]; return !e?0:(e.liga.meister===t?LW.ruf.meister:e.liga.finale.includes(t)?LW.ruf.finale:0)+(e.team===t?(e.s-LW.spiele/2)*LW.ruf.sieg:0); };
const istMeister=(K,t)=>{ const S=chronik(K).saisons,e=S[S.length-1]; return !!e&&e.liga.meister===t; };
function stand(K,r,t,rolle,ids=IDS,plus=0){ const ich=r[t]+ruf(K,t)+(rolle?beitrag(K,rolle)*LW.ruf.ich:0)+plus; return 1+ids.filter(i=>i!==t&&r[i]+ruf(K,i)>ich).length; }
/* Der Meister will den Titel wieder (Lukas). Verpasst kostet je nach Runde wenig oder nichts, sonst wäre jeder Meister im Jahr danach im Nachteil. */
const verteidigen=()=>({art:'po',n:5,tv:1,text:'Titel verteidigen'}), verfehlt=L=>L.ziel.tv?LW.ziel.titel[L.po.dabei?L.po.erreicht:0]:LW.ziel.nein;
function neuesZiel(K){ const L=K.liga; if(istMeister(K,L.team)) return verteidigen(); const c=team(L.team).conf,ich=L.r[L.team]+beitrag(K), e=L.plan.reduce((s,p)=>s+phi((ich-L.r[p.g])*LW.abstand/LW.zufall),0), rang=stand(K,L.r,L.team,'',IDS.filter(i=>team(i).conf===c)), W=[{art:'siege',n:clamp(Math.round(e+.8),4,16)}], g=X.gesamt(K.werte), hoch=ORDNUNG[ORDNUNG.indexOf(L.rolle)+1];
 if(hoch&&braucht(L,hoch)-g<4) W.push({art:'rolle',n:hoch}); if(rang>=5&&rang<=9) W.push({art:'po',n:1}); if(rang>=3&&rang<=5) W.push({art:'po',n:2}); if(rang<=2) W.push({art:'po',n:3}); if(rang===1&&L.r[L.team]>58) W.push({art:'po',n:5});
 const z=pick(W); z.text=z.art==='siege'?z.n+' Siege holen':z.art==='rolle'?(z.n==='Star'?'Zum Star des Teams werden':'Starter werden'):['','Playoffs erreichen','Zweite Playoff-Runde erreichen','Conference-Finale erreichen','Finale erreichen','Meister werden'][z.n]; return z; }
/* 1 geschafft, 0 offen, -1 verpasst */
function zielStand(K,ende){ const L=K.liga,z=L.ziel,p=L.po; let ok; if(z.art==='siege') ok=L.st[L.team][0]>=z.n; else if(z.art==='rolle') ok=ORDNUNG.indexOf(L.rolle)>=ORDNUNG.indexOf(z.n); else ok=!!p&&(z.n===5?p.meister===L.team:p.dabei&&p.erreicht>=z.n); return ok?1:ende?-1:0; }

/* ---------- Chronik: bleibt für immer (Hall of Fame und Abschied in 0.10) ----------
   saisons: je Saison ein Eintrag mit allem, woraus sich Auszeichnungen später nachrechnen lassen. momente: Siegwürfe, Rekorde, Duelle, Titel. summe: Karrierewerte für Meilensteine. */
const summe0=()=>({sp:0,min:0,note:0,box:X.box0()});
const dazu=(z,b,min,note)=>{ z.sp++; z.min+=min; z.note+=note; for(const k in b) z.box[k]=(z.box[k]||0)+b[k]; };
function chronik(K){ return K.chronik||(K.chronik={saisons:[],momente:[],rekorde:{},summe:{liga:summe0(),po:summe0()}}); }
function moment(K,art,text,wert,g){ const L=K.liga; chronik(K).momente.push({j:L.jahr,sp:L.nr+1,po:L.po?L.po.runde:0,art,text,team:L.team,...(g?{g}:{}),...(wert!=null?{wert}:{})}); }
const REK=[['pkt','Punkte',15],['a','Assists',7],['r','Rebounds',8],['s','Steals',4],['b','Blocks',3],['t3','Dreier',5]];

/* ---------- Einstieg und Sommer ---------- */
const klasseMilo=(K,j)=>(j+=X.starts.vor(K),10)+(30-Math.min(30,K.draft&&K.draft.milo||10))*.18+Math.min(j,7)*1.7+rand(-1,1.5);
function antritt(K){ if(K.liga) return; const H=K.her; const s=K.spiele, box=X.box0(); for(const q of s) for(const k in q.box) box[k]=(box[k]||0)+q.box[k];
 const id=N.NBA[K.nba.rang-1][2]; let mt=idVon(K.nba.milo); K.merk.tausch=0; if(mt===id){ const c=team(id).conf; mt=pick(IDS.filter(i=>i!==id&&team(i).conf===c)); K.merk.tausch=1; }
 K.miloTeam=mt; K.vertrag={von:1,bis:3,auto:0,pick:K.nba.pick,gehalt:X.gd.rookie(K.nba.pick),typ:'rookie',huerde:0,folge:null}; chronik(K); X.st.antritt(K); X.leg.lade(K); K.alte={}; K.trikots={}; K.oly={teil:[]}; K.klub={t:id,j:1,sup:0,heim:0,v:0}; X.sh.lade(K); X.um.lade(K); X.gd.lade(K); K.chronik.college=H?null:{sp:s.length,siege:X.siege(K),note:X.schnitt(K),box,pick:K.nba.pick,miloPick:K.draft&&K.draft.milo}; K.gesehen=K.gesehen||{}; if(H) X.starts.antritt(K); schub(K);
 const rolle=K.nba.rolle==='Starter'?'Starter':'Bank'; K.coach=H?K.nba.coach:{Starter:55,Rotation:46,Bank:36}[K.nba.rolle]||40; K.team=50; const r={}; IDS.forEach((i,n)=>{ r[i]=lerp(...LW.teams,n/29)+norm()*1.5; }); saison(K,{jahr:1,alter:X.starts.alter(K),team:id,rolle,r}); }
function saison(K,o){ const st={}; for(const i of IDS) st[i]=[0,0,0]; K.liga={...o,rolle0:o.rolle,lg:1,raten:o.wieder&&K.liga?K.liga.raten:0,stabVor:o.wieder&&K.liga?K.liga.stabVor:null,...(o.wieder&&K.liga&&K.liga.stabZ?{stabZ:K.liga.stabZ}:{}),zt:0,mods:[],en:o.wieder&&K.liga&&K.liga.tu&&K.liga.tu.ja?100-X.platz.PW.energie:o.wieder&&K.liga&&K.liga.ol&&K.liga.ol.gast!=null?X.oly.OW.en:100,so:o.wieder&&K.liga?K.liga.so:0,tu:o.wieder&&K.liga?K.liga.tu:null,...(o.wieder&&K.liga&&K.liga.ol?{ol:K.liga.ol}:{}),szRest:o.wieder&&K.liga?K.liga.szRest:null,verl:null,st,duelle:[],sc:{},nr:0,block:0,wahl:0,check:null,po:null,spiele:[],fokus:K.liga&&K.liga.fokus||K.training,fokus2:K.liga&&K.liga.fokus2||null,huerde:K.vertrag.huerde||0,sum:summe0(),posum:summe0(),erw:{s:0,n:0},fin:summe0(),aus:0,milo:{team:K.miloTeam,form:klasseMilo(K,o.jahr),g:0,pkt:0},pause:null}; K.start={...K.werte}; K.liga.ex=X.trade.exTeam(K,o.jahr); X.st.raus(K,o.team); X.leg.saison(K,o.wieder); spielplan(K.liga,K); K.liga.ziel=neuesZiel(K); K.vers=K.er=null; if(!o.wieder) X.gd.oeffne(K); K.szenen=STORY.szenen(K,'start'); if(o.tour&&!o.wieder){ K.szenen=X.abschied.szenen(K,o.tour===2?'tour':'tour40'); if(o.tour===2) moment(K,'abschied','Abschiedstour angekündigt'); delete K.abtour; } if(o.neu&&!o.wieder){ const w=X.we.ankunft(K); K.szenen=[X.we.abschied(K),...(w?[w]:K.szenen.length?[]:X.um.interview(K,'neuteam')),...K.szenen]; } else if(!K.szenen.length&&o.jahr>1&&!o.wieder) K.szenen=X.um.interview(K,'start'); weiter(K); }
/* Laufende Saison von vorn (einmaliges Angebot nach 0.9.4): Werte wie zu Saisonbeginn, alles aus dieser Saison verschwindet aus Chronik und Konto. Besitz, Betreuer, Vertrag und Geschichte bleiben. */
function neustart(K){ const L=K.liga,C=chronik(K),j=L.jahr, minus=(z,s)=>{ z.sp-=s.sp; z.min-=s.min; z.note-=s.note; for(const k in s.box) z.box[k]=(z.box[k]||0)-s.box[k]; };
 minus(C.summe.liga,L.sum); minus(C.summe.po,L.posum); C.momente=C.momente.filter(m=>m.j!==j||m.art==='vertrag'||m.art==='talent'||m.art==='besitz'); if(j===1) C.rekorde={};
 const zt=L.zt??L.block; for(const s of K.spons) K.geld-=s.seit===j?s.verdient:Math.round(s.geld/4)*zt; K.geld=Math.max(0,K.geld); K.spons=K.spons.filter(s=>s.seit!==j); for(const s of K.spons) s.verdient=Math.max(0,s.verdient-Math.round(s.geld/4)*zt);
 K.werte={...K.start}; if(L.verl&&L.verl.art==='schwer') K.werte.ath+=LW.athletik; if(j===1){ K.coach={Starter:55,Rotation:46,Bank:36}[K.nba.rolle]||40; K.team=50; K.image=50; } K.angebot=K.spiel=K.bericht=K.echo=null; delete K.neustart;
 saison(K,{jahr:j,alter:L.alter,team:L.team,rolle:L.rolle0,r:L.r,wieder:1}); }
/* Trade mitten in der Saison: die restlichen Spiele des neuen Teams und ein Ziel für den Rest */
function planNeu(K){ const L=K.liga,top=L.plan.map(p=>p.top); for(let q=L.nr;q<LW.spiele;q++) L.plan[q]={g:gegnerIn(L,q,L.team)}; L.nr>L.block*LW.block?X.bl.mitten(L,top):X.bl.topspiele(L,L.block); const s=L.st[L.team][0],pl=platz(L),ich=L.r[L.team]+beitrag(K),e=L.plan.slice(L.nr).reduce((a,p)=>a+phi((ich-L.r[p.g])*LW.abstand/LW.zufall),0), W=[{art:'siege',n:s+clamp(Math.round(e+.3),1,LW.spiele-L.nr)}]; if(pl>=6&&pl<=11) W.push({art:'po',n:1}); if(pl<6) W.push({art:'po',n:2});
 L.ziel=pick(W); L.ziel.text=L.ziel.art==='siege'?L.ziel.n+' Siege holen':['','Playoffs erreichen','Zweite Playoff-Runde erreichen'][L.ziel.n]; }
/* Trade vor der Saison: dieselbe Saison beim neuen Team, das Gehalt ist schon gezahlt */
function umzug(K,t,rolle){ const L=K.liga,S=K.szenen,k=K.kasse; saison(K,{jahr:L.jahr,alter:L.alter,tour:L.tour,team:t,neu:1,rolle,r:L.r,notiz:(L.notiz||[]).filter(t=>!/^Neue Rolle/.test(t)),tr:L.tr,wieder:1}); K.szenen=S; if(k&&k.kand) k.kand.team=t; }
function losGehts(K){ X.um.angebot(K,1); K.liga.los=1; K.liga.ang=K.liga.wirkt=null; weiter(K); }
function sommer(K){ const a=K.liga, r=X.st.staerken(K), tr=X.trade.sommer(K), alt=X.ruhm.altern(K,a.alter+1); X.st.sommer(K,r);
 K.coach=Math.round(lerp(K.coach,50,.35)); K.team=Math.round(lerp(K.team,50,.35)); X.um.sommer(K); X.gd.sommer(K,r); K.sommer.alt=alt; if(tr&&!K.sommer.angebote){ K.sommer.tr=tr; K.sommer.verl=null; } else if(!tr&&a.tr&&a.tr.stand==='sommer'&&!K.sommer.angebote) K.sommer.ruhe=1; weiter(K); }
/* Wenn der Vertrag geklärt ist: Rolle, geförderte Rookies, neue Saison */
function neueSaison(K){ const a=K.liga,S=K.sommer,r=S.r,team=S.team||a.team,notiz=[],M=[]; X.gd.talente(K,r,team,notiz,M); { const t=X.platz.kindNba(K,a.alter+1,team,r); if(t){ notiz.push(t); M.push(['kind',t.replace(/\.$/,''),K.kind.team]); } } if(S.wirkt) notiz.push(S.wirkt); if(S.unterschrift) M.push(['vertrag',S.unterschrift,team]); let rolle=S.rolle; K.sommer=null; if(team!==a.team) X.we.gehe(K,team,'vertrag',{jahr:a.jahr+1,...S.ab});
 if(team===a.team){ K.liga={...a,r}; const c=rollencheck(K,1); if(!rolle||ORDNUNG.indexOf(c.nach)>ORDNUNG.indexOf(rolle)) rolle=c.nach; if(rolle!==a.rolle) notiz.push('Neue Rolle: '+rolle+'.'+(rolle===c.nach?' '+c.text:'')); } if(S.alt) notiz.unshift(S.alt+'.'); if(S.ruhe) notiz.unshift('Der Trade ist vom Tisch.'); if(a.verl) notiz.push('Du bist wieder fit.');
 saison(K,{jahr:a.jahr+1,alter:a.alter+1,tour:a.alter+1>=X.ruhm.RW.ende.max?1:K.abtour?2:0,team,neu:team!==a.team?1:0,rolle,r,notiz}); for(const [art,text,g] of M) moment(K,art,text,null,g); if(S.tr){ K.liga.tr=S.tr; weiter(K); } }

/* ---------- Welches Spiel, welche Stärke ---------- */
function plan(K){ if(X.oly.an(K)) return X.oly.plan(K); X.st.aktiv(K); const L=K.liga,po=L.po,g=po?po.ich.g:L.plan[L.nr].g,t=team(g),jagd=po?Math.min(LW.gejagt.max,K.chronik.saisons.filter(s=>s.titel).length):0,top=po?RUNDEN[po.runde-1]:L.plan[L.nr].top||'', ex=X.trade.istEx(K,g), milo=g===L.milo.team, i=POS[t.star.pos];
 const ernst=top==='Pokalfinale'?1:top==='Pokal-Halbfinale'?0:-1, E=X.bl.BW.ernst,Z=X.er.zuschlag(K),C=co(K),stern=Z.kalt?{...t.star,name:'Ihr Ersatzmann',s:3}:t.star; const lvl=clamp(LW.lvl+(ernst<0?0:E.lvl[ernst])+(L.r[g]-40)/20*LW.lvlTeam+stern.s*LW.lvlStar+Z.lvl+(top?LW.lvlTop:0)+LW.lvlRolle[L.rolle]+(po?po.runde*LW.lvlPo+jagd*LW.gejagt.lvl:0)+(milo?clamp(-K.milo*.002,-.03,.05):0),.1,.95);
 return {nba:1,g,lvl,r:L.r[g]+(K.legende?SCHWER.r:0)+(ernst<0?0:E.r[ernst])+(po?t.star.s*LW.poStern+jagd*LW.gejagt.r:0)+Z.r,ich:L.r[L.team]+beitrag(K)+Z.ich+(C?C.kraft:0),sq:LW.quote[L.rolle]+Z.sq,top,milo,ex,co:C,mi:milo?0:i,mq:milo?.17:.1+stern.s*.013,star:stern,mitW:Z.wurf,kalt:Z.kalt}; }
/* Der Co-Star neben Lukas: i = Platz auf dem Feld, s = Klasse, p = sein Anteil an den Körben der Mitspieler. null, wenn er fehlt */
const coI=t=>POS[team(t).star.pos]||1, co=K=>{ if(X.oly.an(K)) return X.oly.plan(K).co; const t=K.liga.team,s=team(t).star; return X.er.fehlt(K,t)?null:{i:coI(t),s:s.s,name:s.name,schnitt:klasse(s.s),p:klasse(s.s)/LW.co.team,kraft:(s.s-LW.co.mitte)*LW.co.kraft+(K.liga.sporn?X.bu.BU.sporn.kraft:0),quote:(s.s-LW.co.ab)*LW.co.quote+(K.liga.sporn?X.bu.BU.sporn.quote:0)}; };
/* Figuren mit eigenem Aussehen: Star und Rivale beim Gegner, der Star im eigenen Team */
function koepfe(K){ if(X.oly.an(K)) return X.oly.koepfe(K); const L=K.liga,{g,kalt}=plan(K),s=team(g).star,m=team(L.team).star,B={},A={}; let i=POS[s.pos]; if(g===L.milo.team){ B[0]=N.RIVALE.look; if(!i) i=1; } if(!kalt) B[i]=s.look; const n=m.num===K.spieler.num?String((+m.num+1)%100):m.num; if(!X.er.fehlt(K,L.team)) A[POS[m.pos]||1]={...m.look,num:n}; const t=X.gd.talentVon(K,L.team,1),u=X.gd.talentVon(K,g,1); if(t) A[4]=t.look; if(u) B[4]=u.look; const P=X.platz; if(P.nah(K,L.team)) A[A[3]?1:3]=K.kind.look; if(P.nah(K,g)) B[B[3]?1:3]=K.kind.look; const w=X.we.gegner(K,g); if(w&&w.look){ B[0]=w.look; if(w.art==='talent') delete B[4]; } return {A,B,F:X.sh.traeger(K)}; }
/* Stars sind einzeln stärker als ihr Team: schwerer auszuspielen und treffsicherer */
function staerker(K,p){ const R={},i=POS[p.star.pos]; if(!p.kalt) R[p.milo&&!i?1:i]=LW.star[0]+p.star.s*LW.star[1]; if(p.milo) R[0]=LW.milo+X.um.haerte(K); const w=X.we.gegner(K,p.g); if(X.gd.talentVon(K,p.g,1)) R[w&&w.art==='talent'?0:4]=.2; if(w) R[0]=Math.max(R[0]||0,X.we.WE.eng); if(X.platz.nah(K,p.g)) R[R[3]!=null?1:3]=X.platz.stark(K); if(K.liga.jahr===1&&!p.top&&!K.liga.po&&R[0]==null) R[0]=LW.leicht; return R; }
/* Wie gut spielt ein Team zusammen (zusammen.js)? Eigenes Team: auch die Beziehung und der Star zählen */
const guete=r=>clamp(.5+(r-50)*LW.guete[0],.08,.95), gueteWir=(K,s)=>clamp(guete(K.liga.r[K.liga.team])+(K.team-50)*LW.guete[1]+(s-6)*LW.guete[2],.08,.95);
/* Stil der Stars (STIL in moves.js), {Index:Art} */
function stile(K,p){ const G={},A={},i=POS[p.star.pos],m=team(K.liga.team).star; if(!p.kalt) G[p.milo&&!i?1:i]=p.star.stil; if(p.milo) G[0]='ball'; if(!X.er.fehlt(K,K.liga.team)) A[POS[m.pos]||1]=m.stil; return {stil:G,stilA:A}; }
function params(K){ if(X.oly.an(K)) return X.oly.params(K); const L=K.liga,p=plan(K),w=K.werte,z=k=>w[k]/100,a=anpassung(K),v=a?a.v:0,plus=staerker(K,p),tm={...TEAMS.find(t=>t.id===team(p.g).stil).tm},s=team(L.team).star.s; let anp=null;
 if(v){ anp={nah:0,mid:0,drei:0}; if(a.art==='pass') tm.hand=(tm.hand||0)+.2*v; else anp[a.art]=v; if(a.art==='nah'){ tm.voll=(tm.voll??.42)+.22*v; tm.ring=(tm.ring||0)+.18*v; } }
 const q=X.gd.schwaeche(K); if(q){ const w=X.gd.GW.schwach; if(q.art==='fake') tm.biss=(tm.biss||0)+w.fake; else if(q.art==='drei') anp={nah:0,mid:0,drei:-w.drei}; else if(K.spiel&&K.spiel.side==='off') plus[0]=(plus[0]||0)-w.cross; } const hilf=X.gd.talentVon(K,L.team,1)?1:0;
 if(K.legende) tm.biss=(tm.biss||0)+SCHWER.biss; const C=p.co,cq=C?C.quote:0; return {ort:'halle',n:5,tm,lvl:K.legende?Math.min(.95,p.lvl+SCHWER.lvl):p.lvl,plus,mit:C?{[C.i]:{lay:cq,mid:cq,drei:cq}}:null,tq:guete(L.r[p.g]),...stile(K,p),anks:(K.spiel?K.spiel.box.k:0)+(X.starts.von(K).anks||0),gr:X.er.gruen(K,gruen(K)*X.ruhm.erfahrung(K)),knick:1,anp,klug:klug(K),leg:K.legende?1:0,wir:{...X.um.wir(K),q:gueteWir(K,s),wurf:clamp((s-5)*.004,-.07,.08)+hilf*.03+(X.platz.nah(K,L.team)?.02:0)+p.mitW,def:clamp((L.r[L.team]-50)*.01,-.2,.2)+hilf*.05},
  st:{lay:z('nah'),mid:z('mid'),drei:z('drei'),drib:z('ball'),speed:Math.min(.99,z('ath')+(K.altAth||0)/100),pas:z('pass'),def:z('def'),reb:z('reb')}}; }
/* Kluge Gegner (klugnba.js): nur gute Teams (die besten GUT.teams der Liga), der Rivale, Pokal und Playoffs, in „Legende“ alle. Sie lesen die Abschlüsse dieses Spiels. In den Playoffs bringen sie mit, was sie in der Serie gesehen haben (P.gw), der Rivale weiß es für immer (K.gwM). null = der Gegner liest nichts */
const GUT={teams:8,q:{gut:.6,rivale:.7,pokal:.65,po:[.55,.62,.7,.8]},stud:.7,legende:[.2,.85]};
/* Modus „Legende“ (K.legende, umschalten jederzeit zwischen zwei Spielen): Feld im Meter siehe KN.leg (klugnba.js), alle Gegner klug und stärker (lvl auf dem Feld, r im Zeitraffer), sie fallen seltener auf Fakes herein. Ab dem vierten Abschluss am Ring kostet jeder weitere Energie. bonus: Zuschlag im Vermächtnis auf Titel und Auszeichnungen (ruhm.js), anteilig nach Spielen: L.leg [Spiele in Legende, alle] */
const SCHWER={lvl:.1,r:6,biss:-.25,ring:[3,.7,4]}, schwer=(K,an)=>{ K.legende=an?1:0; };
function klugheit(K){ const L=K.liga; if(!L||X.oly.an(K)||L.jahr<2&&!L.po&&!X.starts.alt(K)) return 0; const p=plan(K),Q=GUT.q,q=L.po?Q.po[L.po.runde-1]*(L.po.stud?GUT.stud:1):Math.max(p.milo?Q.rivale:0,/Pokal/.test(p.top)?Q.pokal:0,Object.values(L.r).filter(r=>r>L.r[p.g]).length<GUT.teams?Q.gut:0); return K.legende?Math.min(1,Math.max(GUT.legende[1],q+GUT.legende[0])):q; }
const vorher=K=>{ const L=K.liga; return L.po&&L.po.gw||(plan(K).milo?K.gwM:null); };
const allein=K=>{ const v=vorher(K); return v?KN.lies(v.a,v.g).allein:0; };
function klug(K){ const S=K.spiel,q=klugheit(K); if(!q||!S||!S.gw) return null; const v=vorher(K); return {q,...KN.lies(v?[...v.a,...S.gw.a]:S.gw.a,v?[v.g[0]+S.gw.g[0],v.g[1]+S.gw.g[1]]:S.gw.g)}; }
/* Starter und Star spielen in jedem Viertel: Angriffe je Viertel in Alltagsspielen, Topspielen mit wenig Vertrauen, Topspielen */
const EINSATZ=[[3,2,2,2],[3,2,2,3],[3,3,3,3]];
/* Ein neues Spiel. o: Topspiel, Rolle, Minuten, Zeiten der Abschnitte, Angriffe je Abschnitt */
const neuS=o=>{ const seite=Math.random()<.5?'off':'def'; return {nba:1,m:0,g:0,min:0,nm:4,ab:0,k:0,side:seite,seite,ft:0,phase:'karte',crunch:0,ot:0,offen:null,box:X.box0(),foul:{off:0,def:0},raus:0,...X.leistung0(),anz:{off:0,def:0},seg:0,segN:0,zahl:{},nutz:{},akt:{nah:0,mid:0,drei:0,pass:0},gw:{a:[],g:[0,0]},ka:rand(-1,1),kb:rand(-1,1),kd:0,milo:0,eng:0,karte:null,last:0,sw:0,...o}; };
/* Manchmal ein Einwurf kurz vor dem Ende eines Viertels, manchmal der letzte Angriff mit mehr Zeit (angriffe.js) */
const einwurf=S=>{ if(!S.plan) return; const z=Math.random(),le=z>=X.EIN.p; if(z<X.EIN.p+X.LETZTER.p){ const q=1+Math.floor(Math.random()*(S.zeiten.length-1)); S[le?'leAb':'einAb']=q; S.zeiten.splice(q,0,q*12-(le?X.LETZTER.uhr/60:.034)); S.plan=[...S.plan.slice(0,q),1,...S.plan.slice(q)]; } };
function start(K){ if(X.oly.an(K)) return X.oly.start(K); const L=K.liga; L.raf=null; const p=plan(K),bank=L.rolle==='Bank'&&X.er.lage(K)!=='start',top=!!p.top,wenig=K.coach<30; K.phase='spiel'; const n=top?(wenig?3:4):5;
 const S=K.spiel=neuS({top:p.top,rolle:L.rolle,soll:minuten(K),zeiten:top?(bank?[9,22,38]:[0,20,38]):(bank?[14,38]:[0,37]),n});
 X.er.anpfiff(K,S); if(!bank){ const z=S.zeiten[0]; S.zeiten=top?[z,13,25,38]:[z,14,26,37]; S.plan=EINSATZ[top?wenig?1:2:0]; S.n=S.plan[0]; } einwurf(S); X.er.vorlauf(K,S,()=>X.vor(K,S.zeiten[0])); K.er=null; const alt=X.we.gegner(K,p.g); S.karte={titel:S.zeiten[0]?'Du wirst eingewechselt':'Tip-Off',text:alt?alt.name+' deckt dich.':p.milo?'Dein Mann: '+N.RIVALE.name+'.':p.mi===0||stern(K).m?'Dein Mann: '+p.star.name+'.':'',spruch:p.top?X.um.auftrag(K,S,p):''}; }
/* Der Star des Gegners in der eigenen Defense (spannung.js). Einen Flügelspieler deckt Lukas selbst, außer in den Alltagsspielen der ersten Saison */
const stern=K=>{ if(X.oly.an(K)){ const p=plan(K); return {i:p.mi,f:K.spiel&&K.spiel.sf||0,m:p.mi===3?1:0,kalt:0}; } const L=K.liga,p=plan(K),S=K.spiel; return {i:p.mi,f:S&&S.sf||0,m:!p.kalt&&p.mi===3&&(L.jahr>1||!!p.top||!!L.po)?1:0,kalt:p.kalt?1:0}; };
const darfCrunch=K=>X.oly.an(K)||K.coach>=LW.crunchAb[K.liga.rolle]||!!X.hd.hat(K,'wurf');

/* ---------- Nach dem Abpfiff ---------- */
function abpfiff(K,S,r){
 const L=K.liga,p=plan(K),b=S.box,min=Math.round(S.soll),t=team(p.g),C=chronik(K),en0=L.en,z=zone(K),fin=L.po&&L.po.runde===4, neu=[]; let hinweis='',sw=0,rek=null;
 X.bl.eigen(K,p,r.sieg); X.lg.merken(K); dazu(L.po?L.posum:L.sum,b,min,r.note); dazu(L.po?C.summe.po:C.summe.liga,b,min,r.note); if(fin) dazu(L.fin,b,min,r.note);
 // Momente für die Chronik
 const erst=C.summe.liga.sp===1&&!L.po; if(erst) moment(K,X.starts.alt(K)?'comeback':'debuet',(X.starts.alt(K)?'Erstes Spiel nach der Verletzung':'Erstes NBA-Spiel')+' gegen die '+t.name+', '+b.pkt+' Punkte',b.pkt,p.g);
 if(S.crunch&&r.sieg&&S.sw&&S.m-S.g<=3){ sw=1; neu.push('Siegwurf!'); moment(K,'siegwurf','Siegwurf gegen die '+t.name+' ('+S.m+':'+S.g+')',S.m-S.g,p.g); }
 for(const [k,n,ab] of REK){ const alt=C.rekorde[k]; if(alt&&b[k]<=alt.v) continue; if(b[k]>=ab&&C.summe.liga.sp>3){ if(!rek) rek={k,v:b[k],n,alt:alt?alt.v:0}; neu.push('Karrierebestwert: '+b[k]+' '+n); moment(K,'rekord',b[k]+' '+n+' gegen die '+t.name,b[k],p.g); } C.rekorde[k]={v:b[k],j:L.jahr,g:p.g}; }
 const zehn=[b.pkt,b.a,b.r,b.s,b.b].filter(v=>v>=10).length; if(zehn>=2){ neu.push(zehn>2?'Triple-Double':'Double-Double'); if(zehn>2||!C.momente.some(m=>m.art==='double')) moment(K,zehn>2?'triple':'double',(zehn>2?'Triple-Double':'Erstes Double-Double')+' gegen die '+t.name,null,p.g); }
 if(p.milo) moment(K,'milo',(r.sieg?'Sieg':'Niederlage')+' im Duell mit '+N.RIVALE.name+', '+b.pkt+' zu '+S.milo+' Punkte',r.sieg?1:0,p.g);
 X.we.nachSpiel(K,r.note,r.sieg); if(p.ex){ K.ex.n++; moment(K,'ex',(r.sieg?'Sieg':'Niederlage')+' gegen dein altes Team, die '+t.name+', '+b.pkt+' Punkte',r.sieg?1:0,p.g); }
 if(!X.we.gegner(K,p.g)||p.mi) X.st.duell(K,p,r.sieg,b.pkt,S.milo); if(!L.po){ const m=X.ruhm.meilen(K,b),l=X.leg.nachSpiel(K); if(l) neu.unshift(l); if(m) neu.unshift(m+'!'); }
 // Beziehungen: was sich warum geändert hat
 const warum=X.um.nachSpiel(K,S,r,p,{sw,rek}), zur=L.zur||0; L.zur=0;
 // Energie und Verletzung
 { const Q=SCHWER.ring; energie(L,-kosten(K,!!p.top)-(K.legende?Math.min(Q[2],Math.max(0,S.akt.nah-Q[0])*Q[1]):0)); const g=L.leg||(L.leg=[0,0]); g[0]+=K.legende?1:0; g[1]++; } const v=L.verl; if(v&&v.hurt){ v.rest--; if(Math.random()<LW.angeschlagen.gefahr) verletze(K,'mittel',v.was); else if(v.rest<=0){ L.verl=null; hinweis='Dein '+v.was+' hat gehalten. Du bist wieder fit.'; } } else if(!v&&Math.random()<z.risiko*(X.starts.von(K).risiko||1)) verletze(K);
 L.spiele.push([p.g,S.m,S.g,S.ot?1:0,r.note,b.pkt,b.a,b.r,b.s,p.top?1:0,L.po?L.po.runde:0]);
 K.bericht={nba:1,g:p.g,m:S.m,gg:S.g,ot:S.ot?1:0,note:r.note,box:b,min,vl:r.vl,plus:r.plus.filter(q=>q[2]-q[1]>=.05),warum,sw,rek,zur,duell:S.milo,wer:p.milo?N.RIVALE.kurz:p.star.name,co:p.co?[p.co.name,S.co||0,(S.co||0)>=p.co.schnitt+7?1:0]:null,en:[en0,L.en],neu,hinweis,top:p.top,geschenk:X.abschied.geschenk(K,p.g)}; if(!L.po&&p.co) L.coPkt=S.co||0; if(!L.po) L.starPkt=p.milo?undefined:S.milo;
 if(S.gw&&p.milo) K.gwM=S.gw; if(L.po) poSpiel(K,r.sieg,S); else { runde(K,S.m,S.g,p.milo?S.milo:null); nachRunde(K); }
 const bs=X.bl.stand(K); if(bs&&bs.ok&&!K.liga.bz.da&&!['en','platz','coach'].includes(bs.art)){ L.bz.da=1; K.bericht.neu.push('Blockziel geschafft'); }
 const still=!L.po&&(L.verl&&L.verl.neu||L.ehrNeu&&L.ehrNeu.length); K.spiel=null; K.phase='bericht'; K.er=null; K.szenen=still?[]:STORY.szenen(K,'spiel'); if(!still&&!K.szenen.length&&X.bl.frei(K)&&!X.sh.neu(K)&&!K.angebot){ const er=X.er.plane(K); K.szenen=X.um.interview(K,'',er); if(!K.szenen.length) K.er=er; } // höchstens eine Unterbrechung bis zum nächsten Spiel
}
function nachRunde(K){ const L=K.liga,ende=L.nr%LW.block===0; energie(L,(ende?LW.energie.block+X.gd.jeBlock(K):LW.energie.pause)+X.an.kochEn(K)); if(ende&&L.nr<LW.spiele) X.bl.topspiele(L,L.nr/LW.block); if(ende){ X.ruhm.rennen(K); if(L.nr===LW.spiele) X.ruhm.ehren(K); } L.wahl=ende?3:1; if(L.nr>=LW.spiele&&platz(L)>8) L.wahl=0; }
function verletze(K,art,was){ const L=K.liga; if(!art){ let u=Math.random(); art=(LW.verletzung.find(v=>(u-=v.p)<0)||LW.verletzung[0]).art; } const d=LW.verletzung.find(v=>v.art===art); L.verl={art,was:was||(Math.random()<(X.starts.von(K).knie||0)?'Knie':pick(KOERPER)),rest:d.spiele,neu:1}; if(art==='schwer'){ K.werte.ath=Math.max(5,K.werte.ath-LW.athletik); K.start.ath-=LW.athletik; moment(K,'verletzung','Schwere Verletzung: '+L.verl.was); } }
/* Antwort auf eine Verletzung. hurt = angeschlagen weiterspielen, geht nur bei leichten */
function verletzt(K,hurt){ const v=K.liga.verl; v.neu=0; v.hurt=hurt&&v.art==='leicht'?1:0; weiter(K); }
/* Verpasste Spiele simulieren, höchstens bis zum Ende des Blocks oder der Serie */
function pausiere(K){ const L=K.liga,v=L.verl,A=[],W=[]; let halt=0; X.lg.merken(K);
 while(v.rest>0&&!halt){ const p=plan(K),[m,g]=simuliere(L,L.team,p.g); v.rest--; L.aus++; X.um.loese(K,W,m>g,null); energie(L,LW.energie.verpasst); A.push([p.g,m,g,p.top]); if(L.po){ poSpiel(K,m>g,null); halt=!!L.po.vorbei; } else { runde(K,m,g,p.milo?miloPkt(L):null); nachRunde(K); halt=L.nr%LW.block===0; } }
 L.pause={spiele:A,rest:v.rest,was:v.was,art:v.art,warum:W}; if(v.rest<=0){ L.verl=null; L.zur=1; } K.phase='pause'; L.pauseNr=L.nr; X.bl.stoere(K); K.szenen=L.po?STORY.szenen(K,'spiel'):[]; }

/* ---------- Entscheidungen ---------- */
/* Der Fokus wird einmal vor der Saison gewählt. Training zwischen zwei Spielen verbessert genau diesen Wert. */
function fokus(K,stat){ const L=K.liga; if(!X.WERTE.some(q=>q[0]===stat)) return; if(!K.stab.trainer){ L.fokus=stat; L.fokus2=null; return; } // mit Trainer zwei: antippen schaltet um, der ältere fällt raus
 if(stat===L.fokus){ if(L.fokus2){ L.fokus=L.fokus2; L.fokus2=null; } } else if(stat===L.fokus2) L.fokus2=null; else { if(L.fokus2) L.fokus=L.fokus2; L.fokus2=stat; } }
/* Nur den zweiten setzen, der erste bleibt (Trainer Stufe 1 in der Saison, einmal) */
function fokusZwei(K,stat){ const L=K.liga; if(!K.stab.trainer||!X.WERTE.some(q=>q[0]===stat)||stat===L.fokus) return; L.fokus2=stat===L.fokus2?null:stat; }
const fokusse=K=>[K.liga.fokus||K.training,K.liga.fokus2].filter(Boolean), erholung=K=>(K.liga.po?LW.energie.poErholung:K.liga.alter>=32?LW.energie.erholungAlt:LW.energie.erholung)+X.gd.physio(K);
function entscheide(K,art){ const L=K.liga,E=LW.energie,F2=fokusse(K); if(L.wahl<=0) return null; const e0=L.en,c0=K.coach; let text='',tp=0;
 if(art==='training'){ const nm=k=>X.WERTE.find(q=>q[0]===k)[1], q=X.ruhm.erfahren(L)?X.ruhm.lerne(K,X.ruhm.RW.alter.training):steige(K,LW.trainingN*Math.max(.3,stufen(L)[1])/6,Object.fromEntries(F2.map(k=>[k,1]))); if(X.gd.gratis(K)) L.court=L.block; else energie(L,E.training); text=q.length?q.map(([k,a,b])=>nm(k)+' +'+(b-a).toFixed(2).replace('.',',')).join(', '):F2.map(nm).join(' und ')+(F2.length>1?' sind':' ist')+' im Moment ausgereizt.'; }
 else if(art==='erholung'){ energie(L,erholung(K)); text=pick(['Eisbad, Massage, neun Stunden Schlaf.','Handy aus, Beine hoch.','Du sagst alles ab und schläfst aus.']); }
 else if(art==='team'){ energie(L,E.team); K.coach=clamp(K.coach+LW.teamCoach,0,100); tp=clamp(K.team+X.um.abend(K),0,100)-K.team; K.team+=tp; text=pick(['Du holst Pizza für alle. Der Coach nimmt zwei Stücke.','Videoabend mit dem Team. Jemand hat Popcorn dabei.','Du bleibst länger und wirfst den anderen die Bälle zu.']); }
 else if(art==='studieren'&&L.po){ L.po.stud=1; text='Du kennst jetzt jeden ihrer Laufwege.'; } else return null;
 L.wahl--; const F=[]; if(L.en!==e0) F.push(['Energie',Math.round(L.en-e0)]); if(K.coach!==c0) F.push(['Coach',K.coach-c0]); if(tp) F.push(['Team',tp]); return {text,folgen:F}; }

/* ---------- Ablauf ---------- */
function weiter(K){ X.st.aktiv(K); const L=K.liga,v=L.verl,S=K.sommer; K.echo=null; if(K.ende) return X.ruhm.weiter(K);
 if(X.oly.an(K)&&X.platz.schritt(K)) return; // mitten im Turnier kommt nichts dazwischen
 if(S){ if(S.keins){ K.phase='keins'; return; } if(S.angebote){ K.phase='vertrag'; return; } if(S.verl){ K.phase='verlaengern'; return; } return neueSaison(K); }
 if(!L.los&&X.trade.schritt(K)) return; // im Sommer vor dem Geld
 if(!L.los&&/^w_ab/.test(K.szenen[0])){ K.phase='szene'; return; } // Abschied gleich nach der Unterschrift
 if(K.kasse&&!L.los&&L.jahr>1){ K.phase='geld'; return; } // im ersten Jahr erst nach der Ankunft
 if(!L.los&&!L.po&&!L.fertig&&X.platz.schritt(K)) return;
 if(K.szenen.length){ K.phase='szene'; X.bl.stoere(K); return; }
 if(K.kasse&&!L.po&&!L.fertig){ K.phase='geld'; return; }
 if(!L.los){ K.phase=X.st.offen(K)?'neuigkeiten':'vorsaison'; return; } if(L.fertig){ if(X.ruhm.scheideweg(K)) return; K.phase=L.ehrNeu&&L.ehrNeu.length?'ehrung':!L.rueck?'rueckblick':X.we.faellig(K)?'trikot':'vitrine'; return; }
 if(L.ehrNeu&&L.ehrNeu.includes('pokal')){ K.phase='ehrung'; X.bl.stoere(K); return; } // Pokalsieg: sofort feiern, vor allem anderen
 if(v&&v.neu){ K.phase='verletzt'; X.bl.stoere(K); return; }
 const frei=X.bl.frei(K)&&!(L.ehrNeu&&L.ehrNeu.length)&&!(v&&!v.hurt&&v.rest>0); // was warten kann, wartet
 if(frei&&X.sh.neu(K)){ K.phase='mz'; X.bl.stoere(K); return; }
 if(frei&&K.angebot){ K.phase='angebot'; X.bl.stoere(K); return; }
 if(K.er&&(K.er.da||frei)){ X.er.zeige(K); K.phase='ereignis'; X.bl.stoere(K); return; }
 if(L.po){ if(L.po.vorbei){ K.phase='serie'; return; } if(v&&!v.hurt&&v.rest>0){ pausiere(K); return; } K.phase='po'; return; }
 if(L.nr>=(L.block+1)*LW.block){ if(!L.check){ L.check=rollencheck(K); X.bl.auswerten(K); } X.gd.zahltag(K); K.phase='block'; return; }
 if(!L.po&&L.nr===LW.block*2&&!L.as) X.ruhm.allstar(K);
 if(L.as&&L.as.neu&&L.as.platz&&L.as.platz<=X.ruhm.RW.allstar.knapp){ K.phase='allstar'; return; } if(L.drei&&!L.drei.weg){ K.phase='dreier'; return; }
 if(L.ehrNeu&&L.ehrNeu.length&&(X.bl.frei(K)||L.nr%LW.block===0)){ K.phase='ehrung'; X.bl.stoere(K); return; }
 if(frei&&X.hd.schritt(K)){ X.bl.stoere(K); return; }
 const fit=!(v&&!v.hurt&&v.rest>0),kann=fit||L.nr>=LW.spiele; // Antworten auf eigene Forderungen kommen pünktlich, Gespräche meist zwischen zwei Blöcken
 if(X.trade.schritt(K,kann)){ X.bl.stoere(K); return; }
 if(kann&&X.bu.schritt(K,frei||fit&&L.nr%LW.block===0)){ X.bl.stoere(K); return; }
 if(L.nr>=LW.spiele){ poStart(K); return weiter(K); }
 if(v&&!v.hurt&&v.rest>0){ pausiere(K); return; }
 if(frei&&X.sh.bereit(K)){ K.phase='schuh'; X.bl.stoere(K); return; }
 if(X.bl.schritt(K)) return;
 if(X.bl.istAuto(L,L.nr)){ X.bl.raffe(K); return weiter(K); }
 if(X.bl.pokalOffen(K)){ L.pokAn=L.nr; K.phase='pokal'; X.bl.stoere(K); return; }
 X.er.lageWahl(K); K.phase='nba'; }
function blockFertig(K){ const L=K.liga; if(L.wahl>0) return; L.raf=null; X.gd.zahltag(K); L.block++; L.check=L.ang=L.wirkt=null; L.wahl=0; if(L.nr<LW.spiele){ if(L.vorb!==L.block) X.bl.topspiele(L,L.block); X.um.angebot(K); } weiter(K); }

/* ---------- Playoffs ---------- */
function poStart(K){ const L=K.liga,top=c=>tabelle(L,c).slice(0,8).map(t=>t.id), O=top('O'),W=top('W'), dabei=O.includes(L.team)||W.includes(L.team), bau=s=>[[s[0],s[7]],[s[3],s[4]],[s[2],s[5]],[s[1],s[6]]].map(([a,b])=>({a,b,sa:0,sb:0}));
 L.platz=platz(L); L.setz={O,W}; L.po={runde:1,serien:[...bau(O),...bau(W)],dabei,erreicht:dabei?1:0,ich:null,vorbei:'',stud:0,anp:null,meister:null,finale:null}; if(dabei){ meineSerie(K); K.szenen=STORY.szenen(K,'po'); } else { while(!L.po.meister) rundeZu(L); fertig(K); } }
function meineSerie(K){ const L=K.liga,P=L.po,s=P.serien.find(q=>q.a===L.team||q.b===L.team); P.ich={g:s.a===L.team?s.b:s.a,s:0,n:0,spiele:[]}; P.anp=null; P.gw=null; P.stud=0; P.vorbei=''; L.wahl=1; }
/* Die übrigen Serien der Runde ausspielen und die nächste bauen */
function rundeZu(L){ const P=L.po,ziel=LW.siege[P.runde-1]; for(const q of P.serien) while(q.sa<ziel&&q.sb<ziel){ const [x,y]=simuliere(L,q.a,q.b); x>y?q.sa++:q.sb++; } const w=P.serien.map(q=>q.sa>q.sb?q.a:q.b); P.alt=P.alt||[]; P.alt.push(P.serien.map(q=>[q.a,q.b,q.sa,q.sb]));
 if(P.runde===4){ P.meister=w[0]; P.finale=[P.serien[0].a,P.serien[0].b]; return; } P.runde++; P.serien=[]; for(let i=0;i<w.length;i+=2) P.serien.push({a:w[i],b:w[i+1],sa:0,sb:0}); }
/* Nach jedem Spiel der Serie: Der Gegner verteidigt deine häufigste Aktion stärker. Bleibst du dabei, wird es mehr, wechselst du, fängt er von vorn an. */
function poSpiel(K,sieg,S){ X.er.gespielt(K,sieg); const L=K.liga,P=L.po,I=P.ich,q=P.serien.find(s=>s.a===L.team||s.b===L.team),ziel=LW.siege[P.runde-1]; sieg?I.s++:I.n++; (q.a===L.team)===sieg?q.sa++:q.sb++; if(S) I.spiele.push([S.m,S.g]); L.wahl=1;
 if(S){ if(S.gw) P.gw=S.gw; if(P.anp) P.stud=0; const [art,n]=Object.entries(S.akt).sort((a,b)=>b[1]-a[1])[0]; if(n) P.anp={art,stufe:P.anp&&P.anp.art===art?Math.min(3,P.anp.stufe+1):1}; }
 if(I.s>=ziel||I.n>=ziel){ P.vorbei=I.s>I.n?'sieg':'aus'; L.wahl=0; const g=team(I.g).name,rd=RUNDEN[P.runde-1]; if(P.vorbei==='sieg'){ if(P.runde===4){ P.erreicht=5; moment(K,'titel','Meister mit den '+team(L.team).name,null,I.g); } else moment(K,'serie',rd+' gegen die '+g+' gewonnen ('+I.s+':'+I.n+')',P.runde,I.g); } else moment(K,'aus',rd+' gegen die '+g+' verloren ('+I.s+':'+I.n+')',P.runde,I.g); } }
const anpassung=K=>{ const P=K.liga.po; if(!P||!P.anp) return null; return {art:P.anp.art,stufe:P.anp.stufe,v:LW.anp[P.anp.stufe]*(P.stud?LW.studiert:1)*X.gd.GW.analyst[K.stab.analyst],name:AKT[P.anp.art],text:ANP[P.anp.art],stud:P.stud}; };
/* Nach der Serie weiter: nächste Runde, Titel oder Saisonende */
function serieFertig(K){ const L=K.liga,P=L.po,sieg=P.vorbei==='sieg'; P.vorbei=''; if(sieg&&P.runde<4){ rundeZu(L); energie(L,LW.energie.poRunde); P.erreicht=P.runde; meineSerie(K); K.szenen=STORY.szenen(K,'serie'); return weiter(K); } if(!sieg) P.raus=P.runde; while(!P.meister) rundeZu(L); fertig(K); weiter(K); }

/* Für die Meister-Karte: der Weg durch die Playoffs [[Gegner, Siege, Niederlagen], ...] und das beste eigene Spiel darin [Punkte, Gegner]. Geht auch schon vor serieFertig, dann kommt das Finale aus P.ich. */
function poWeg(L){ const P=L.po,W=(P.alt||[]).map(R=>R.find(q=>q[0]===L.team||q[1]===L.team)).filter(Boolean).map(([a,b,x,y])=>a===L.team?[b,x,y]:[a,y,x]); if(W.length<4&&P.vorbei==='sieg') W.push([P.ich.g,P.ich.s,P.ich.n]); return W; }
const poBest=L=>L.spiele.filter(q=>q[10]>0).reduce((m,q)=>!m||q[5]>m[0]?[q[5],q[0]]:m,null);

/* ---------- Saisonende ---------- */
function fertig(K){ const L=K.liga,P=L.po,C=chronik(K),st=L.st[L.team],z=zielStand(K,1),T=X.lg.rangliste(K),c0=K.coach; L.fertig=1; K.coach=clamp(K.coach+(z>0?LW.ziel.ok:verfehlt(L)),0,100); if(z>0) moment(K,'ziel','Vereinsziel erreicht: '+L.ziel.text);
 const e={j:L.jahr,alter:L.alter,team:L.team,...(L.von?{von:L.von}:{}),rolle:L.rolle,rolle0:L.rolle0,s:st[0],n:st[1],platz:L.platz,sum:L.sum,po:P.dabei?{runde:P.raus||4,sum:L.posum,fin:L.fin}:null,titel:P.meister===L.team?1:0,finale:P.finale.includes(L.team)?1:0,ziel:{text:L.ziel.text,ok:z>0?1:0},aus:L.aus,gehalt:K.vertrag.gehalt,ges:X.gesamt(K.werte),plus:gewachsen(K),form:leistung(L),werte:{...K.werte},rang:T.findIndex(q=>q.ich)+1,
  milo:{team:L.milo.team,g:L.milo.g,pkt:L.milo.pkt,s:L.st[L.milo.team][0]},liga:{meister:P.meister,finale:P.finale,mvp:X.st.mvp(K),scorer:T.slice(0,5).map(q=>[q.name,q.team,Math.round(q.s*10)/10,q.ich?1:0]),beste:IDS.map(i=>[i,L.st[i][0]]).sort((a,b)=>b[1]-a[1]).slice(0,4)}};
 if(e.titel){ Object.assign(e.po,{weg:poWeg(L),best:poBest(L)}); const w=X.we.titelArt(K); if(w) e.tw=w; } e.duo=X.we.duos(K); C.saisons.push(e); X.leg.titel(K,P.meister); X.leg.melde(K,['titel']); const warum=X.um.saisonende(K,e); X.ruhm.finale(K); e.ehren=L.ehren||{}; if(L.leg&&L.leg[0]) e.leg=L.leg[0]/L.leg[1]; e.mvp=X.ruhm.mvpPlatz(K); e.bez={coach:K.coach,team:K.team,image:K.image,milo:K.milo}; e.spons=X.um.abrechnung(K); L.ende={coach:[c0,K.coach],ziel:z,warum}; K.szenen=STORY.szenen(K,'ende'); }
/* Formate der Liga aus älteren Versionen hier nachziehen. Neue Felder immer mit Vorgabe, damit Stände aus 0.8 in 0.9 und 0.10 weiterlaufen. */
function lade(K){ const alt=K.schub==null; K.gesehen=K.gesehen||{}; chronik(K); X.st.lade(K); if(!K.liga.fokus) K.liga.fokus=K.training||'drei'; X.um.lade(K); X.gd.lade(K); X.hd.lade(K); X.platz.lade(K); X.oly.lade(K); schub(K); X.lg.lade(K); X.ruhm.lade(K); X.sh.lade(K); X.bl.lade(K); X.er.lade(K); X.we.lade(K); X.leg.lade(K); { const L=K.liga; if(L.ziel&&!L.fertig&&!L.von&&!L.ziel.tv&&istMeister(K,L.team)) L.ziel=verteidigen(); const e=L.fertig&&L.po&&L.po.alt&&K.chronik.saisons.find(s=>s.j===L.jahr); if(e&&e.titel&&e.po&&!e.po.weg) Object.assign(e.po,{weg:poWeg(L),best:poBest(L)}); } if(alt&&K.liga.los&&K.liga.nr&&!K.liga.fertig&&!K.sommer) K.neustart=1; }

/* Rückblick und Vitrine sind zwei Bildschirme, ehrung zeigt eine Auszeichnung nach der anderen */
function rueck(K){ const L=K.liga,C=chronik(K),p=X.ruhm.vermaechtnis(K).punkte; L.rueck=1; L.vmPlus=C.vm==null&&L.jahr>1?0:p-(C.vm||0); C.vm=p; weiter(K); } // vmPlus: neue Vermächtnispunkte dieser Saison
function geehrt(K){ const L=K.liga; if(K.phase==='allstar') L.as.neu=0; else if(K.phase==='dreier') L.drei.weg=1; else L.ehrNeu.shift(); weiter(K); }

X.nba={dazu,neuS,einwurf,co,stand,istMeister,poWeg,poBest,stern,runde,nachRunde,energie,beitrag,planNeu,umzug,szenen:STORY.szenen,rueck,geehrt,luft,neustart,fokus,fokusZwei,fokusse,erholung,moment,MASS,LW,RUNDEN,CONF,AKT,IDS,team,plan,params,klug,allein,klugheit,schwer,koepfe,start,abpfiff,weiter,darfCrunch,wachse,gewachsen,leistung,erwartet,antritt,losGehts,sommer,tabelle,platz,klasse,minuten,zone,gruen,kosten,rollencheck,braucht,zielStand,verletzt,pausiere,entscheide,blockFertig,serieFertig,anpassung,chronik,lade,paare,simuliere,zahl};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
