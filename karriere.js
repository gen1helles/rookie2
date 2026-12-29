'use strict';
/* Karriere ohne Grafik: Spielstand, Hochrechnung, Note, Coach-Vertrauen, Wachstum, Draft. Läuft auch in Node (dev/karriere_test.js).
   College steht hier, die NBA in nba.js: Sobald es K.liga gibt, übernimmt X.nba Gegner, Spielbeginn und alles nach dem Abpfiff. Der Ablauf eines Spiels ist derselbe.
   K ist der ganze Spielstand (reines JSON), S = K.spiel das laufende Spiel. Regel „kein Zurück“: Nach jedem Ereignis, das zählt, wird gespeichert (die Oberfläche ruft dafür sichern auf).
   S.offen steht im Spielstand, solange ein Angriff läuft. Wer die App dann schließt, spielt später genau dort weiter (schnapp.js), wiederholen lässt sich nichts. */
(function(G){
const node=typeof module!=='undefined', TEAMS=node?require('./gegner.js').TEAMS:G.TEAMS, {variWahl}=node?require('./varianten.js'):G, {brkWahl}=node?require('./fastbreak.js'):G, {ZONE}=node?require('./zone.js'):G, {REGIE}=node?require('./regie.js'):G, {MV}=node?require('./moves.js'):G, {KLUGNBA}=node?require('./klugnba.js'):G, N=node?require('./namen.js'):G.NAMEN, STORY=node?require('./story.js'):G.STORY;
const FORMAT=4, SPIELE=8, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=()=>{ let u=0; for(let i=0;i<6;i++) u+=Math.random(); return (u-3)/.707; };
const WERTE=[['nah','Korbleger & Dunk'],['mid','Midrange'],['drei','Dreier'],['ball','Ballhandling'],['pass','Passing'],['def','Defense'],['reb','Rebound'],['ath','Athletik']];
const START={nah:48,mid:45,drei:44,ball:48,pass:46,def:43,reb:39,ath:50};
/* Spielplan: lvl Stärke der Gegner auf dem Feld (0..1), r Teamstärke für die Hochrechnung (Millbrook hat 50) */
const PLAN=[{g:'buttler',lvl:.14,r:46},{g:'gonzola',lvl:.22,r:49},{g:'dook',lvl:.4,r:57},{g:'kanzas',lvl:.26,r:50},{g:'villa',lvl:.3,r:52},{g:'kentacky',lvl:.35,r:53},{g:'karolina',lvl:.4,r:55},{g:'dook',lvl:.5,r:59}];
/* Stellwerte */
const KW={tempo:1.7,                       // Angriffe je Team und Minute
 minuten:[14,36], wenig:30, viel:58,       // Spielzeit bei Vertrauen 0 / 100; unter wenig nur 3 Angriffe je Abschnitt, ab viel 4 Abschnitte
 staerke:.0065, streu:.5,                  // Zeitraffer: Punkte je Angriff und Punkt Teamstärke, Zufall
 stufe:1.8,                                // Punkte auf der Skala 1 bis 10 (6 = Erwartung erfüllt), nur noch für das Vertrauen des Coaches
 milo:.22, spruch:3,                       // So viel stärker ist Milo als sein Team; frühestens nach so vielen Spielen sagt der Coach wieder etwas
 nutz:.34, max:1.1, training:.5, saison:9}; // Wachstum je Aktion, höchstens je Spiel, Schwerpunkt, Deckel je Wert und Saison
/* Szenen ohne Ball: Anteil der Angriffe je Spielertyp (der Typ folgt aus den Werten, fließend), so oft wird man übersehen (College: nach Vertrauen, NBA: nach Rolle) */
/* NBA: Von je drei eigenen Angriffen beginnt einer mit einem Vorteil (VORTEIL in sim.js), die anderen dafür öfter ohne Ball. mindest = so viele eigene Angriffe gibt es in jedem Spiel, in Topspielen top (mit Schlussphase bis zu 8) */
const VOR={arten:['fang','spaet','gross'],ohne:1.5,max:.75,mindest:5,top:6};
/* Eigene Leistung (seit 0.10.6). Form: fünf Stufen von -2 (kalt) bis 2 (heiß), jedes Spiel beginnt bei 0. Eine Szene ist gut oder schlecht, sobald ihre Wertung (W) über gut liegt oder unter -gut.
   einfluss: So viel vom Zeitraffer entscheidet deine Form, der Rest ist Teamstärke. wert: Beste Form zählt wie so viele Punkte Teamstärke (College / NBA). spiel: so viel davon ist in der NBA die Bewertung des ganzen Spiels, der Rest die letzte Szene.
   Eigene Statistik im Zeitraffer, [kalt, heiß]: Anteil an den Würfen, Assists und Rebounds mal 1±, Quote ±. zwei, drei: [Quote bei Wert 45, je Punkt] */
const FORM={gut:.25,einfluss:{Bank:.1,Starter:.24,Star:.34},wert:[26,28],spiel:.6,wurf:[-.4,1.15],quote:[-.07,.1],assist:[-.4,.4],reb:[-.35,.35],zwei:[.45,.003],drei:[.31,.0028]};
/* Bewertung: beginnt bei 6,0 und bewegt sich mit jeder guten oder schlechten eigenen Szene. Nur schlechte Szenen etwa 3,0, halb und halb 6,0, nur gute 9,5 (Zielwerte von Lukas).
   sockel: So viel zählt jede Szene mindestens, der Rest folgt ihrer Wertung. traege: Je mehr, desto langsamer schlägt sie am Anfang aus. auf, ab: Weg nach oben und unten */
/* coach: Bewertung zurück in die Leistung vor 0.10.6 (College / NBA: [bei 6,0, je Punkt], 0 = ordentliches Spiel). Zuwachs, Coach, Image und Draft rechnen damit weiter und bleiben dadurch, wie sie waren.
   um: bisherige Bewertungen umrechnen, [alt, neu] */
/* Spannung (seit 1.0.3, nur NBA). weniger: eigene Würfe im Zeitraffer. liga: So viele Punkte Teamstärke sind alle Gegner im Zeitraffer besser, je NBA-Saison. Hängt nie von dir ab: Bis 1.1.8 wurde das Team schlechter, je besser Lukas war, das wollte er nicht. kampf: Spielst du mindestens so gut (Bewertung), holt dein Team ab diesem Rückstand auf, je Punkt mehr, höchstens max.
   stern: Je Stufe Form zählt der gegnerische Star so viele Punkte Teamstärke. sternAb: ab so vielen Punkten in einem Zeitraffer wird er heißer, ohne Punkte kälter.
   lauf: Ab diesem Lauf nimmt der Gegner eine Auszeit (eigene Punkte minus lab mal ihre, ab null neu gezählt), höchstens max je Spiel, abstand Angriffe Pause dazwischen */
const SPANN={weniger:.85,liga:[1,7,17.5],kampf:{note:6.5,ab:6,je:3,max:20},stern:6,sternAb:7,lauf:6,lab:1.5,max:2,abstand:4};
const NOTEN={coach:[[-.33,.64],[-.505,.6]],um:[[1,3],[3.6,6],[6,7.6],[9.1,9.5],[10,10]],start:6,sockel:.6,traege:1.3,auf:4.25,ab:3.6,stat:{ab:36,start:7.5,je:.07,max:9.9}};
/* Schlussphase: ab diesem Abstand werden die letzten Sekunden am Stück gespielt (nba: dort). zwischen: So lange dauert es, bis der Ball vorn ist. overtime: Sekunden, solange es unentschieden steht. angriff: rechnet mit so vielen Sekunden je Angriff */
const SCHLUSS={abstand:8,nba:6,jagdAb:6,jagd:12,jagdP:.2,pause:5,auf:[.025,.06],ver:[.1,.18],stufen:4,zeit:120,zwischen:10,mindest:12,overtime:60,angriff:15};
/* jagdAb: Ab diesem Abstand heißt die Schlussphase Aufholjagd oder Führung verteidigen und läuft schneller. jagd: Bis zu diesem Abstand wird aus einem fast entschiedenen Spiel manchmal (jagdP) eine Aufholjagd oder eine Führung, die man retten muss. pause: Dann ist der Ball schneller wieder vorn. auf, ver: Wirkung des Schwungs je Stufe auf die Gegner und auf die eigene Defense, beim Aufholen und beim Verteidigen (höchstens stufen); führt ihr, beginnt der Gegner mit vollem Schwung */
/* Einwurf mit wenigen Sekunden: p so oft am Ende eines Viertels (Starter, Star), uhr Sekunden, bis Sekunden: In der Schlussphase bei Rückstand bis 3 oder Gleichstand immer, wenn nicht mehr übrig ist. fehl: So viel zählen Fehler dabei. knapp: Anteil der Angriffe mit fast abgelaufener Shot Clock */
/* Letzter Angriff eines Viertels (angriffe.js), nur NBA. p: so oft je Spiel, uhr: Sekunden auf der Uhr, rest: Ist nach dem Abschluss mehr übrig, greift der Gegner damit noch einmal an */
const LETZTER={p:.2,uhr:9.4,rest:2.2,rg:S=>S.rest==null||S.rest>5?{letzter:{},ruf:'Letzter Angriff!'}:{ruf:''}};
const EIN={p:.36,uhr:2.2,bis:4.5,fehl:.4,knapp:.09};
const OHNE={anteil:{macher:.2,shooter:.5,slasher:.4},stufe:2,uebersehen:{Bank:.25,Starter:.1,Star:.02}};
/* Wertung je Aktion. Zählt Entscheidungen mit: Fehlwurf bedrängt kostet mehr als Fehlwurf frei, ein guter Pass zählt auch ohne Treffer. */
const W={zwei:.9,drei:1.3,fehlFrei:-.35,fehl:-.55,fehlEng:-.95,assist:.8,guterPass:.3,weg:-1.1,wegMit:-.3,gefordert:-.8,uhr:-.9,foulGezogen:.5,ftTreffer:.2,ftDaneben:-.2,oreb:.5,gerettet:.5,ankle:.4,
 steal:1.1,block:1,reb:.6,stopp:.35,zu:.4,foul:-.45,foulWurf:-.7,meiner:-.75,andere:-.12,nichtGeholfen:-.35};

/* Werte des laufenden Spiels, die sich zwischen College und NBA unterscheiden. S.nba gibt es nur dort. */
const X={nba:null}, MASS={ende:40,tempo:KW.tempo,basis:1,staerke:KW.staerke,streu:KW.streu}, mass=S=>S.nba?X.nba.MASS:MASS;
const gesamt=w=>WERTE.reduce((s,[k])=>s+w[k],0)/WERTE.length;
const plan=K=>K.liga?X.nba.plan(K):PLAN[K.nr], gegner=p=>p.nba?X.nba.team(p.g):{id:p.g,...N.COLLEGES[p.g]}, ich=K=>K.liga?X.nba.team(X.oly.an(K)?K.liga.ol.land:K.liga.team):{name:N.TEAM.name,kurz:N.TEAM.kurz};
function neu(sp){ return {v:FORMAT,id:Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36),spieler:sp,werte:{...START},start:{...START},coach:45,team:50,milo:0,hype:0,nr:0,spiele:[],training:'drei',merk:{kurz:1,sofort:1},phase:'szene',szenen:[...STORY.PROLOG],echo:null,spiel:null,bericht:null,miloP:8,draft:null,nba:null,kach:[],gross:{neu:1}}; }

/* ---------- Szenen ---------- */
const auf=(v,K)=>typeof v==='function'?v(K):v;
/* Wer als Kind vom Freiplatz begonnen hat (K.erbe), bekommt von manchen Szenen eine eigene Fassung: Kennung_e. Mit einem anderen Start (K.her, starts.js) gehen Kennung_s und Kennung_c vor. Wer gerade vom ersten Spiel kommt (merk.ein, einstieg.js): Kennung_n
   merk.kurz (seit 0.16.1): kurzer Beginn, der Rest der Vorgeschichte kommt zwischen den ersten Spielen (NACH_KURZ). merk.sofort: Das erste Spiel beginnt ohne Bildschirm davor. */
const sz=K=>{ const S=STORY.SZENEN,i=K.szenen[0]; return K.her&&S[i+X.starts.suf(K)]||K.erbe&&S[i+'_e']||K.merk.ein&&S[i+'_n']||S[i]; };
function szene(K){ const s=sz(K); return s?{wer:auf(s.wer,K),text:auf(s.text,K),wahl:s.wahl?s.wahl.map(w=>auf(w.t,K)):null}:null; }
function folgen(K,e){ const L=[]; for(const [k,n] of [['coach','Coach'],['team','Team'],['milo',N.RIVALE.kurz],['image','Image'],['hype','Draft'],['en','Energie']]) if(e&&e[k]){ if(k==='en') K.liga.en=clamp(K.liga.en+e.en,0,100); else if(k==='hype') K.hype+=e.hype; else K[k]=clamp((K[k]??50)+e[k],...X.um.GRENZE[k]); L.push([n,e[k]]); } return L; }
/* Antwort i geben (oder ohne Wahl weiter). Danach steht in K.echo, was passiert ist. */
function antwort(K,i){ const s=sz(K); if(!s){ K.szenen.shift(); return weiter(K); } const w=s.wahl?s.wahl[i]:s; if(!w) return; const echo=s.wahl?auf(w.echo,K):null, L=folgen(K,auf(w.e,K)); Object.assign(K.merk,w.merk); if(w.vers) K.vers=w.vers(K); const id=K.szenen.shift(); if(id.startsWith('i_')) (K.sagt=K.sagt||{})[id.slice(2)]=[i,K.liga.jahr,K.liga.nr,K.liga.team]; if(echo) K.echo={id,wer:w.wer||auf(s.wer,K),text:echo,folgen:L}; else weiter(K); }
function weiter(K){ K.echo=null; if(K.liga) X.nba.weiter(K); else if(K.her) X.starts.weiter(K); else if(K.szenen.length) K.phase='szene'; else if(K.nr<SPIELE) K.phase='saison'; else if(!K.draft){ draft(K); K.phase='draft'; } else K.phase='ende'; }

/* ---------- Spiel ---------- */
const minuten=K=>Math.round(lerp(KW.minuten[0],KW.minuten[1],K.coach/100));
const box0=()=>({pkt:0,w:0,t:0,w3:0,t3:0,fw:0,ft:0,a:0,r:0,s:0,b:0,to:0,f:0,k:0,d:0});
function rolle(K){ return K.coach<40?'Du kommst von der Bank':K.coach<KW.viel?'Du startest':'Du bist gesetzt'; }
function start(K){
 if(K.liga) return X.nba.start(K);
 const bank=K.coach<40, drei=K.coach<KW.viel; K.phase='spiel';
 const S=K.spiel={m:0,g:0,min:0,soll:minuten(K),zeiten:drei?(bank?[7,20,33]:[0,17,33]):[0,12,23,34],n:K.coach<KW.wenig?3:4,ab:0,k:0,side:Math.random()<.5?'off':'def',ft:0,phase:'karte',crunch:0,ot:0,offen:null,box:box0(),foul:{off:0,def:0},raus:0,
  ...leistung0(),anz:{off:0,def:0},seg:0,segN:0,zahl:{},nutz:{},ka:rand(-1,1),kb:rand(-1,1),kd:0,milo:0,eng:0,karte:null,last:0};
 vor(K,S.zeiten[0]); S.karte={titel:bank?'Du wirst eingewechselt':'Tip-Off'};
}
/* form, note: siehe FORM und NOTEN. sz: Wertung der laufenden Szene, vl: Spielverlauf für die Kurve [Minute, Abstand, eigene Szene 1 gut / 0 / -1 schlecht], ns, nz: Summe und Zahl der gewerteten Szenen */
const leistung0=()=>({form:0,note:NOTEN.start,sz:0,vl:[],nz:0,ns:0,uhr:SCHLUSS.zeit}), rolleS=K=>K.liga?X.oly.an(K)?'Star':K.liga.rolle:K.coach<40?'Bank':K.coach<KW.viel?'Starter':'Star';
/* Wo steht das Spiel gerade (Minuten) */
const minute=S=>S.crunch?mass(S).ende-(S.ot?-S.ot:S.uhr/60):S.min+S.k*.3;
/* Eine Szene ist vorbei: Form und Bewertung. leer = du hattest nichts damit zu tun */
function wertung(K,leer){ const S=K.spiel,v=S.sz,a=leer?0:v>FORM.gut?1:v<-FORM.gut?-1:0; S.sz=0; S.vl.push([Math.round(minute(S)*10)/10,S.m-S.g,a]); if(leer||!a) return; S.nz++; S.form=clamp(S.form+a,-2,2); S.heiss=S.form>1?(S.heiss||0)+1:0; S.ns+=a*(NOTEN.sockel+(1-NOTEN.sockel)*Math.min(1,Math.abs(v)));
 const q=S.ns/(S.nz+NOTEN.traege); S.note=clamp(NOTEN.start+q*(q>0?NOTEN.auf:NOTEN.ab),1,10); }
/* Zeitraffer bis Minute t: beide Teams, dazu die eigene Statistik für die Minuten auf dem Feld. Wie viel dazukommt, bestimmt die Form. S.raffer hält jeden Korb fest, damit die Oberfläche ihn zeigt:
   von [m,g,Minute,Punkte,Assists,Rebounds], ev [Minute, 0 wir / 1 sie, Punkte, Art] mit Art 1 eigener Korb, 2 eigener Assist, 3 eigener Rebound, 5. Stelle 1 = Lukas steht auf dem Feld.
   mehr [Minute, was, Punkte, Stelle in ev]: 4 eigener Fehlwurf, 8 eigener Wurf geblockt, 5 Steal, 6 Block, 7 Ballverlust. Nur für die Bilder im Zeitraffer (blitz.js) */
function vor(K,t){
 const S=K.spiel,p=plan(K),M=mass(S),n=Math.max(0,Math.round((t-S.min)*M.tempo)),b=S.box,rest=Math.max(1,M.ende-S.min),spielt=!S.raus&&S.min>=S.zeiten[0],gesp=S.plan?S.plan.slice(0,S.ab).reduce((a,b)=>a+b,0)*.3:S.ab*1.2, anteil=spielt?clamp((S.soll-gesp)/rest*(rest/(M.ende-2)),.2,.95):0,f=S.form/2,je=z=>f<0?-f*z[0]:f*z[1],w=K.werte, q=FORM.einfluss[rolleS(K)], von=S.min, R=S.raffer={von:[S.m,S.g,S.min,b.pkt,b.a,b.r],bis:t,ev:[],mehr:[]}, auch=(m,was,p=0)=>R.mehr.push([m,was,p,R.ev.length]);
 const gut=p.nba?lerp(f,clamp((S.note-NOTEN.start)/3,-1,1),FORM.spiel):f, Q=SPANN.kampf, basis=(1-q)*((p.ich||50)-p.r)-(p.nba&&!p.oly?SPANN.liga[Math.min(K.liga.jahr,SPANN.liga.length)-1]:0)+q*FORM.wert[p.nba?1:0]*gut, kampf=()=>{ const d=S.g-S.m-Q.ab; return p.nba&&d>0&&S.note>=Q.note?Math.min(1,S.note-Q.note)*Math.min(Q.max,d*Q.je):0; }, heiss=p.nba?(S.sf||0)*SPANN.stern*M.staerke:0, milo0=S.milo, sicher=(p.nba?0:(gesamt(w)-45)*.004);
 const wurf=clamp((p.sq||.165)*(1+(K.team-50)*.003)*(1+je(FORM.wurf))+((w.nah+w.mid+w.drei)/3-45)*(p.nba?.0013:.003),.05,.42)*(p.nba?SPANN.weniger:1), pas=(p.nba?clamp(.14+(w.pass-45)*.0022,.07,.27):clamp(.17+(w.pass-45)*.004,.08,.32))*(1+je(FORM.assist)), dreier=clamp(.3+(w.drei-w.nah)*.012,.12,.6), reb=(.058+w.reb*.0015)*(1+je(FORM.reb));
 const quote=(z,v)=>z[0]+(v-45)*z[1]+je(FORM.quote), q2=quote(FORM.zwei,(w.nah+w.mid)/2),q3=quote(FORM.drei,w.drei); let min=S.min,vl=S.vl.length?S.vl[S.vl.length-1][0]:-9;
 const angriff=()=>{ const da=Math.random()<anteil,kraft=(basis+kampf())*M.staerke;
  S.ka+=M.basis+kraft+(da?sicher:p.nba?0:-.02)+norm()*M.streu; let hier=Math.random()<.3?3:2;
  if(da&&Math.random()<wurf){ hier=Math.random()<dreier?3:2; b.w++; if(hier===3) b.w3++; if(Math.random()<(hier===3?q3:q2)){ b.t++; if(hier===3) b.t3++; b.pkt+=hier; S.ka-=hier; S.m+=hier; R.ev.push([min,0,hier,1,1]); } else auch(min,p.nba&&hier<3&&Math.random()<.13||p.nba&&Math.random()<.04?8:4,hier); } // eigener Wurf
  else if(S.ka>=hier*.5){ const a=da&&Math.random()<pas; if(a) b.a++; S.ka-=hier; S.m+=hier; if(p.co&&Math.random()<p.co.p) S.co=(S.co||0)+hier; R.ev.push([min,0,hier,a?2:0,+da]); } // Korb eines Mitspielers, manchmal des Co-Stars
  else if(da&&Math.random()<.035){ b.to++; auch(min,7); }
  S.kb+=M.basis-kraft+heiss-(da&&!p.nba?(w.def-43)*.003:0)+norm()*M.streu; hier=Math.random()<.3?3:2;
  if(S.kb>=hier*.5){ S.kb-=hier; S.g+=hier; R.ev.push([min,1,hier,0,+da]); if(p.mq?Math.random()<p.mq:p.g==='dook'&&Math.random()<.32) S.milo+=hier; } else if(da){ const r=Math.random(),st=p.nba?.02+w.def*.0004:.045+w.def*.0005,bl=st+.01+w.def*.0001; if(r<st){ b.s++; auch(min,5); } else if(r<bl){ b.b++; auch(min,6); } else if(r<bl+reb){ b.r++; R.ev.push([min,0,0,3,1]); } }
  if(min-vl>=1){ vl=min; S.vl.push([Math.round(min*10)/10,S.m-S.g]); } };
 for(let i=0;i<n;i++){ min=von+(t-von)*(i+1)/n; angriff(); }
 if(t>=M.ende) for(let i=0;S.m===S.g&&i<60;i++){ S.ot=1; min=M.ende+1; vl=-9; angriff(); } // unentschieden: weiter, bis einer vorn liegt
 if(p.nba&&n>9){ const d=S.milo-milo0; if(d>=SPANN.sternAb) stern(S,1); else if(!d&&S.sf>0) stern(S,-1); } lauf(S,S.m-R.von[0],S.g-R.von[1]);
 const v=S.nba?12:20; if(Math.floor(von/v)<Math.floor(Math.min(t,M.ende-1)/v)) S.foul={off:0,def:0}; S.min=t; // neue Halbzeit, neue Teamfouls
}
/* Form des gegnerischen Stars, -2 bis 2 wie die eigene */
const stern=(S,d)=>{ S.sf=clamp((S.sf||0)+d,-2,2); };
/* Lauf: eigene und gegnerische Punkte seit Beginn des Laufs (S.lf) */
function lauf(S,m,g){ if(!S.nba) return; const L=S.lf||(S.lf=[0,0]); L[0]+=m; L[1]+=g; if(L[0]<=SPANN.lab*L[1]) S.lf=[0,0]; }
/* Nimmt der Gegner jetzt eine Auszeit? Nur nach einem eigenen Lauf, wenn Lukas heiß ist. Die Form sinkt um eine Stufe. S.az zeigt es der Oberfläche einmal */
function auszeit(S){ const L=S.lf; if(!S.nba||!L||L[0]-SPANN.lab*L[1]<SPANN.lauf||S.form<1||(S.azN||0)>=SPANN.max||S.anz.off+S.anz.def-(S.azT??-9)<SPANN.abstand||S.crunch&&S.uhr<8) return; S.form--; S.heiss=0; S.azN=(S.azN||0)+1; S.azT=S.anz.off+S.anz.def; S.az=L; S.lf=[0,0]; }
const mmss=s=>{ s=Math.ceil(Math.max(0,s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
/* Uhr für die Anzeigetafel, lz = Sekunden im laufenden Angriff. Außerhalb der Schlussphase läuft sie so, dass niemand mitzählen kann, wie viele Angriffe noch kommen */
const uhrKurz=(S,lz=0,zeit=null)=>{ if(S.crunch) return mmss(zeit??S.uhr); if(S.ein) return mmss(zeit??EIN.uhr); if(S.le) return mmss(zeit??S.rest??LETZTER.uhr); const v=S.nba?12:20; return mmss(Math.max(20,(v-(S.min%v))*60-S.k*23-(S.fb?9:0)-Math.min(lz,22))); };
const uhr=S=>{ if(S.crunch) return S.ot?'Overtime':(S.nba?'4. Viertel, ':'2. Halbzeit, ')+mmss(S.uhr); return zeitText(S,S.min); };
/* Spielminute als Text. Am Ende eines Viertels steht dort das alte, nicht das neue */
function zeitText(S,t){ const v=S.nba?12:20,E=mass(S).ende; if(t>E) return 'Overtime'; if(t>=E) return (S.nba?'4. Viertel, ':'2. Halbzeit, ')+'0:00'; const h=Math.floor(t/v); return (h+1)+(S.nba?'. Viertel, ':'. Halbzeit, ')+mmss((v-(t%v))*60); }
/* Was sim.js für diesen Angriff braucht */
/* Schwung in der Aufholjagd: Jede gute Szene hilft der Mannschaft, die hinten liegt, eine schlechte nimmt die Hälfte. eile: Der Gegner liegt kurz vor Schluss hinten */
const schwung=(S,p)=>{ if(!S||!S.crunch||p.ft) return p; const s=S.sg||0,d=S.jagd||0,q=d<0?SCHLUSS.ver:SCHLUSS.auf; return {...p,eile:S.g<S.m&&(S.uhr<45||d<0)?1:0,...(s?{lvl:clamp(p.lvl-d*s*q[0],.05,.95),wir:{...p.wir,def:(p.wir.def||0)+d*s*q[1]}}:{})}; };
function params(K){ return schwung(K.spiel,roh(K)); }
function roh(K){ const ohne0=ohneBall(K),S=K.spiel,le=S&&S.le&&!S.ft,rg=le&&S.side==='off'?LETZTER.rg(S):sonder(K),neu=rg&&S.side==='off',ohne=neu?null:ohne0,ein=an0(S)&&S.ein,an=S&&S.side==='off'&&!S.ft&&bereit(S),fb=an&&S.fb,o=an&&!fb&&!neu&&S.ob||{}; return {...(K.liga?X.nba.params(K):college(K)),...(S&&S.nba&&S.side==='def'?{star:X.nba.stern(K)}:{}),ohne,vorteil:!ohne&&o.vt||'',vari:o.zo?'':o.va||'',zone:!ohne&&o.zo||'',ruf:o.ruf||'',...rg,...(le&&S.side==='def'?{ruf:'Noch '+Math.round(S.rest)+' Sekunden!'}:{}),zuletzt:S&&S.zu||0,logo:S&&S.logo||0,brk:fb&&!fb.aus?{art:fb.art}:null,zeit:S&&S.crunch&&!S.ft?S.uhr:ein?EIN.uhr:le?S.rest??LETZTER.uhr:null,ein:ein?1:0}; }
/* Seltene Szenen (regie.js): Plan des Spiels S.rg, dazu id und p, die Angaben für diesen Angriff. Beutel K.rgB und Zähler je Art K.rgZ gelten für die ganze Karriere */
function sonder(K){ const S=K.spiel; if(!S||S.ft||S.fb||S.le||!bereit(S)) return null; REGIE.frisch(K.rgB||(K.rgB=[]),K.rgZ||(K.rgZ={})); const off=S.side==='off',ob=off&&S.ob||{},ro=rolleS(K),R=S.rg||(S.rg=REGIE.neu(K.rgB||(K.rgB=[]),{gross:S.top||K.liga&&K.liga.po,max:!K.liga&&K.nr<2?0:!K.liga||S.oly||ro==='Bank'||zoneArt(K)?1:2,kann:k=>k!=='alleyoop'||lobReif(K)})), id=[S.ab,S.k,S.crunch,S.ot,S.side].join(); if(R.id===id) return R.p; R.id=id; R.p=null;
 const P=S.plan,ges=P?P.reduce((a,b)=>a+b,0):S.zeiten.length*S.n,bis=(P?P.slice(0,S.ab).reduce((a,b)=>a+b,0):S.ab*S.n)+S.k, k=REGIE.wahl(R,K.rgB,{seite:S.side,u:bis/ges,erst:!S.k,nach:S.nf,voll:off&&(S.ein||ob.vt||ob.ruf||ob.blind),ohne:ob.an,schluss:S.crunch,verloren:S.verl}); if(!k) return null;
 const z=K.rgZ||(K.rgZ={}); R.p=REGIE.lage(k,z[k]||0,{verloren:S.verl,brems:K.liga&&K.liga.jahr>1,wer:K.liga&&plan(K).co?plan(K).co.i:0}); z[k]=(z[k]||0)+1; return R.p; }
/* Hohe Pässe für Lukas gibt es erst ab diesem Wert (moves.js) */
const lobReif=K=>K.werte.nah>=MV.lob.fuer*100;
const an0=S=>!!S&&S.side==='off'&&!S.ft&&!S.fb&&bereit(S);
/* Wie verteidigt der Gegner in diesem Angriff (varianten.js)? S.dh: Angriffe seit dem letzten echten Doppeln. Ohne Ball gibt es nur eng decken und absinken, dafür wird dort niemand gedoppelt. */
function variante(K,an,ro){ const S=K.spiel,g=plan(K).g,stil=K.liga?X.nba.team(g).stil:N.COLLEGES[g].stil,her=S.dh??9; let v=variWahl(TEAMS.find(t=>t.id===stil).lieb,an?0:her,{Bank:0,Starter:.4}[ro]??1); if(an&&v==='finte') v=Math.random()<.5?'eng':'sink'; S.dh=v==='doppel'?0:her+1; return v; }
/* Ein kluger Gegner doppelt, wenn Lukas immer selbst abschließt (klugnba.js), höchstens zweimal hintereinander. Das geht vor Vorteil und Angriff ohne Ball */
function gedoppelt(K){ const S=K.spiel,k=K.liga&&X.nba.klug(K),h=S.dk||0; if(k&&h<2&&KLUGNBA.doppelt(k)){ S.dk=h+1; S.dh=0; return true; } S.dk=0; return false; }
/* Zone (zone.js): Art des Gegners, Stand S.zo, Viertel (am College der Abschnitt). K.zn zählt die Spiele gegen eine Zone, danach richtet sich der Ruf */
const zoneArt=K=>X.oly&&X.oly.an(K)?K.liga.ol.zo:N.ZONEN[plan(K).g]||'', zoneV=S=>S.nba?Math.floor((S.crunch?47:S.min)/12):S.crunch?9:S.ab;
function zone(K){ const S=K.spiel,z=S.zo||(S.zo=ZONE.neu()),art=ZONE.wahl(z,zoneArt(K),zoneV(S),S.crunch),ruf=ZONE.ruf(z,art,K.zn||0); if(art&&!z.a&&!z.da){ z.da=1; K.zn=(K.zn||0)+1; } return {zo:art,ruf}; }
/* Zählt die eigenen Angriffe in Dreiergruppen über Spiele hinweg. In jeder Gruppe ist einer an zufälliger Stelle der mit dem Vorteil. */
function vorteil(K){ const v=K.liga.vort||(K.liga.vort={n:0,p:Math.floor(Math.random()*3)}), an=v.n===v.p; if(++v.n>2) K.liga.vort=null; return an?pick(VOR.arten):''; }
/* Schon hinter der Karte vor einem Abschnitt steht genau die Szene, mit der es losgeht (SPIEL.pauseFeld) */
const bereit=S=>S.phase==='feld'||S.phase==='karte'&&!S.aus;
/* Beginnt dieser Angriff ohne Ball? Wird einmal je Angriff ausgelost und steht im Spielstand. Nie zwei Angriffe hintereinander ohne Ballkontakt (S.nie), in der Crunch Time übersieht dich keiner. */
function ohneAnteil(K){ const d=(...k)=>k.reduce((s,q)=>s+K.werte[q]-START[q],0)/k.length, W=[['macher',d('ball','pass')],['shooter',d('mid','drei')],['slasher',d('nah','ath')]].map(([n,v])=>[n,Math.exp(v/OHNE.stufe)]), g=W.reduce((s,w)=>s+w[1],0); return W.reduce((s,[n,w])=>s+OHNE.anteil[n]*w/g,0); }
function ohneBall(K){ const S=K.spiel; if(!S||S.side!=='off'||S.ft||S.fb||S.le||!bereit(S)) return null; if(S.ein) return {art:'einwurf',blind:0}; const id=[S.ab,S.k,S.crunch,S.ot].join();
 if(!S.ob||S.ob.id!==id){ const zd=!(S.zo&&S.zo.az>0||zoneArt(K)||S.zo&&S.zo.sag)&&gedoppelt(K); let vt=K.liga?vorteil(K):''; if(zd) vt=''; const zo0=S.zo&&S.zo.az>0||zoneArt(K), ro=rolleS(K), einw=()=>K.liga&&!vt&&!S.crunch&&ro!=='Bank'&&(S.k>0||S.min%12>.35)&&Math.random()<EIN.knapp, kz=zo0&&einw(), Z=zo0&&!kz||S.zo&&S.zo.sag?zone(K):{zo:'',ruf:''}; if(Z.zo&&vt!=='fang') vt=''; const an=!zd&&!kz&&!Z.zo&&!vt&&!S.nie&&!(S.crunch&&K.liga&&X.hd.hat(K,'wurf'))&&Math.random()<(K.liga?Math.min(VOR.max,ohneAnteil(K)*VOR.ohne):ohneAnteil(K)), knapp=zo0?kz:!zd&&!an&&einw(); S.ob={id,...Z,vt:knapp?'knapp':vt,va:zd?'doppel':vt||knapp||Z.zo?'':variante(K,an,ro),an:an?1:0,blind:an&&!S.crunch&&Math.random()<X.um.uebersehen(K,OHNE.uebersehen[ro])?1:0}; }
 return S.ob.an?{blind:S.ob.blind}:null; }
function college(K){ const S=K.spiel,p=plan(K),w=K.werte,z=k=>w[k]/100,c=N.COLLEGES[p.g],heiss=p.g==='dook'?clamp(-K.milo*.002,-.03,.05):0;
 return {ort:'halle',n:5,tm:TEAMS.find(t=>t.id===c.stil).tm,lvl:clamp(p.lvl+heiss,0,1),plus:p.g==='dook'?{0:KW.milo}:null,stil:p.g==='dook'?{0:'ball'}:null,tq:clamp(.4+(p.r-52)*.04,.1,.8),anks:S.box.k,wir:{...X.um.wir(K),q:clamp(.35+(K.team-50)*.005,.1,.7)},
  st:{lay:z('nah'),mid:z('mid'),drei:z('drei'),drib:z('ball'),speed:z('ath'),pas:z('pass'),def:z('def'),reb:z('reb')}}; }

const zaehl=(S,k,f=1)=>{ const v=W[k]*f*(S.ein&&W[k]<0?EIN.fehl:1); S.sz+=v; S.seg+=v; S.zahl[k]=(S.zahl[k]||0)+f; return v; }, nutz=(S,k,v)=>{ S.nutz[k]=(S.nutz[k]||0)+v; };
/* Angriff läuft: Ab jetzt zählt er */
function live(K,s){ const S=K.spiel; if(S.offen) return false; S.offen={ft:s.ft?s.ft.n:0}; return true; }
/* Gewohnheiten für kluge Gegner (klugnba.js): S.gw.a eigene Abschlüsse, S.gw.g [Angriffe des Gegners, Griffe nach dem Ball] */
const merkt=(S,k)=>{ if(S.gw){ S.gw.a.push(k); if(S.gw.a.length>KLUGNBA.KN.merkt) S.gw.a.shift(); } };
/* Ereignis aus der Simulation. true = jetzt speichern. */
function ereignis(K,e,s){
 const S=K.spiel,b=S.box,h=s.hero,D=s.def; if(!S.offen) live(K,s);
 switch(e.type){
  case 'cross': if(e.res==='ankle'){ b.k++; zaehl(S,'ankle'); if(K.her==='strasse'){ const m=W.ankle*(X.starts.SA.strasse.ankle-1); S.sz+=m; S.seg+=m; } nutz(S,'ball',1.5); } else nutz(S,'ball',e.res==='beat'?.8:.15); return false;
  case 'zuruf': if(e.k==='zone'&&S.ob) S.ob.ruf=''; else if(S.rg&&S.rg.p) S.rg.p.ruf=''; return false;
  case 'gerettet': zaehl(S,'gerettet'); nutz(S,'ath',1.2); return false;
  case 'charge': nutz(S,'def',1); return false;
  case 'doppel': if(e.echt) S.zu=e.m.i; return false;
  case 'hesi': if(e.ok) nutz(S,'ball',.6); return false;
  case 'shot': if(!s.ft&&S.akt){ const k=e.lay?'nah':e.three?'drei':'mid'; S.akt[k]++; merkt(S,k); } if(s.ft){ b.fw++; nutz(S,'mid',.2); return false; } b.w++; if(e.three) b.w3++; nutz(S,e.lay?'nah':e.three?'drei':'mid',e.made?1.3:.6); if(e.lay) nutz(S,'ath',e.dunk?1.2:.5); S.lastEng=e.c>.6?1:0; S.eng=(S.eng||0)+S.lastEng; S.lastW=S.lastEng&&!e.lay?1:0; S.engW=(S.engW||0)+S.lastW; S.last=e.made||e.tip?0:zaehl(S,S.lastK=e.c>.6?'fehlEng':e.c<.3?'fehlFrei':'fehl'); return false;
  case 'reach': if(S.gw) S.gw.g[1]++; return false;
  case 'mshot': if(s.passer===h){ if(S.akt){ S.akt.pass++; merkt(S,'pass'); } nutz(S,'pass',.8); if(e.c<.33&&!e.made) zaehl(S,'guterPass'); } return false;
  case 'steal': if(D&&S.nba) S.abs=[s.O.indexOf(e.pass?s.ball.from:s.H),e.d===h?2:0]; return false;
  case 'block': if(D&&S.nba) S.abs=[s.O.indexOf(e.p),e.by===h?2:0]; if(D&&e.by===h){ b.b++; S.mann=0; zaehl(S,'block'); nutz(S,'def',1.5); nutz(S,'ath',.5); } return false;
  case 'foul': if(e.by===h){ b.f++; zaehl(S,e.art==='reach'?'foul':'foulWurf'); if(b.f>=5) S.raus=1; } S.foul[S.side]++; if(!D&&(s.mine||(e.art==='shooting'&&s.last&&!s.last.mate))) zaehl(S,'foulGezogen'); return true;
  case 'oreb': if(!D&&e.m===h){ b.r++; zaehl(S,'oreb'); nutz(S,'reb',1.4); } return false;
  case 'oshot': S.abs=[s.O.indexOf(e.m),e.m===h.man?1:0]; S.mann=e.m===h.man?1:0; if(S.mann){ if(e.c>.6) zaehl(S,'zu'); nutz(S,'def',.5); } return false;
  case 'rim': case 'air': if(s.ft){ S.offen.ft=Math.max(0,S.offen.ft-1); if(!D&&!s.ftFremd) zaehl(S,'ftDaneben'); return true; } return false;
  case 'score':
   if(D){ if(S.g+e.pts>=S.m) S.sw=0; S.g+=e.pts; lauf(S,0,e.pts); if(s.ft) S.offen.ft=Math.max(0,S.offen.ft-1); else { S.offen.tor=1; const w=REGIE.gegentor(s,e)??(e.by===h.man?'meiner':'andere'); if(w) zaehl(S,w); } { const p=plan(K); if(p.mq?e.by===s.O[p.mi]:e.by===s.O[0]&&p.g==='dook') S.milo+=e.pts; } return true; }
   if(S.m<=S.g&&S.m+e.pts>S.g) S.sw=e.by===h?1:0; // wer die letzte Führung geholt hat (Siegwurf)
   if(!s.ft&&e.by===h&&s.last){ if(s.last.logo) S.logo=1; const q=S.korb||(S.korb=[0,0]); q[0]+=s.last.lay?1:0; q[1]++; } // eigene Körbe: am Ring, alle
   S.m+=e.pts; if(S.nba&&e.by!==h){ const c=plan(K).co; if(c&&e.by===s.O[c.i]) S.co=(S.co||0)+e.pts; } lauf(S,e.pts,0); if(s.ft){ S.offen.ft=Math.max(0,S.offen.ft-1); if(e.by===h){ b.ft++; b.pkt+=e.pts; zaehl(S,'ftTreffer'); } return true; } S.offen.tor=1;
   if(e.by===h){ b.t++; if(e.pts===3) b.t3++; if(e.dunk) b.d++; b.pkt+=e.pts; zaehl(S,e.pts===3?'drei':'zwei'); } else if(s.kontaktH!==false){ b.a++; if(S.oly&&e.by===s.O[4]) S.fuenf=(S.fuenf||0)+1; zaehl(S,'assist'); nutz(S,'pass',1.2); } return true;
  case 'end': { if(D&&!s.ft&&S.gw) S.gw.g[0]++; if(D&&S.nba&&S.abs&&!s.ft&&e.why!=='foul'){ const p=plan(K); if(!p.kalt&&S.abs[0]===p.mi) stern(S,e.why==='score'?1:-S.abs[1]); } S.abs=null; const w=e.why,hat=s.ball.holder===h, aus=w==='clock'&&S.crunch&&s.zeit!=null&&s.zeit<=.05; if(S.crunch&&!s.ft) S.uhr=s.zeit!=null?s.zeit:Math.max(0,S.uhr-(s.lz||11));
   if(D){ if((w==='steal'||w==='intercept')&&hat){ b.s++; zaehl(S,'steal'); nutz(S,'def',1.6); } else if(w==='rebound'&&e.by===h){ b.r++; zaehl(S,'reb'); nutz(S,'reb',1.6); } else if(w==='charge') zaehl(S,'steal'); else if(w!=='score'&&w!=='foul'&&w!=='ft'&&S.mann) zaehl(S,'stopp'); // Ein Fehlwurf zählt für dich, wenn es dein Mann war. Was die anderen verteidigen, ist wie ihre Gegentreffer nicht deine Szene.
    S.mann=0; if(w!=='score'&&w!=='foul'&&w!=='ft') nutz(S,'def',.6); }
   else if(s.blind){} else if(s.kontaktH===false&&w==='intercept') zaehl(S,s.ob&&s.ob.rief?'gefordert':'wegMit'); else if(w==='steal'||w==='intercept'){ const ich=w==='steal'||s.passer===h; if(ich) b.to++; zaehl(S,ich?'weg':'wegMit'); } else if(aus){ if(S.m>S.g) zaehl(S,'stopp'); } else if(w==='clock'&&(S.ein||S.le)){} else if(w==='clock'){ b.to++; zaehl(S,'uhr'); } // Mit der Schlusssirene in Führung: Zeit sauber heruntergespielt
   else if(w==='foul'&&e.ft&&s.last&&!s.last.mate){ b.w--; if(s.last.three) b.w3--; if(S.lastEng){ S.eng--; S.engW-=S.lastW; S.lastEng=S.lastW=0; } if(S.last){ zaehl(S,S.lastK,-1); S.last=0; } } // Foul beim Wurf: Der Fehlwurf zählt nicht
   if(!s.ft) S.verl=!D&&(w==='steal'||w==='intercept')?1:0;
   if(!s.ft&&S.le&&s.zeit!=null) S.rest=s.zeit; if(D&&s.eigenBall&&s.eigenBall()&&!S.le&&!(S.crunch&&(S.uhr<2||vorbei(S,'off')))){ wertung(K); S.anz.def++; S.segN++; S.fb={art:brkWahl()}; S.offen=null; S.last=0; S.ft=0; S.side='off'; return true; } // eigener Steal oder Block: zusätzlicher Angriff als Fastbreak
   if(!D&&!s.ft&&s.zn&&S.zo){ if(w==='foul') S.zo.a++; else if(ZONE.nach(S.zo,w==='score',zoneV(S))) e.knack=1; } // zwei Treffer in Folge: Die Zone ist geknackt
   if(!D&&!s.ft) S.nie=s.kontaktH===false?1:0; S.leer=s.blind?1:0; if(w==='foul'&&!e.ft){ if(S.ob) S.ob.an=0; if(S.rg) S.rg.p=null; if(S.fb) S.fb.aus=1; }
   if(w!=='ft') S.ftw=e.an||0; naechster(K,e.ft||(w==='foul'&&!e.ft&&S.foul[S.side]>=4?2:0),w==='foul'&&!e.ft); if(!S.ft&&w!=='foul'&&!(S.crunch&&S.phase==='abEnde')){ const n=S.azN; auszeit(S); if(S.azN!==n&&K.liga.jahr>1&&rolleS(K)!=='Bank'&&!zoneArt(K)&&S.korb) ZONE.auszeit(S.zo||(S.zo=ZONE.neu()),...S.korb); } return true; }
 } return false; }
/* Nächster Angriff: Freiwürfe, Check Ball oder die andere Seite. Am Ende des Abschnitts wartet S.phase='abEnde' auf abschnitt(). */
function naechster(K,ft,gleich){
 const S=K.spiel; S.offen=null; S.ft=ft||0; S.last=0; if(ft||(gleich&&!S.raus)) return;
 S.nf=S.fb?1:0; if(S.fb){ wertung(K); S.fb=null; S.leer=0; S.anz.off++; S.segN++; S.side='def'; S.zwei=1; } // Der Fastbreak war ein Zusatz: weiter, als wäre gerade erst der Ball gewonnen
 if(S.zwei) S.zwei=0; else { wertung(K,S.leer); if(!S.leer){ S.anz[S.side]++; S.segN++; } } S.leer=0; if(S.jagd){ const f=(S.form-(S.form0||0))*S.jagd; S.sg=f>0?Math.min(SCHLUSS.stufen,S.sg+1):f<0?S.sg>>1:S.sg; S.form0=S.form; } S.ein=0; S.k++; S.side=S.side==='off'?'def':'off'; if(S.raus){ S.phase='abEnde'; return; }
 if(S.le){ if(S.side==='off'||!(S.rest>LETZTER.rest)) S.phase='abEnde'; return; } // Letzter Angriff: Den Rest der Zeit bekommt der Gegner
 if(!S.crunch){ if(S.k>=S.n){ if(S.nba&&S.ab>=S.zeiten.length-1&&S.anz.off<mindest(S)) S.n=S.k+1; else S.phase='abEnde'; } return; }
 if(S.uhr<1){ if(S.m!==S.g) S.phase='abEnde'; else { S.ot++; S.k=0; S.uhr=SCHLUSS.overtime; } } else if(vorbei(S,S.side)&&(!S.nba||S.anz.off>=mindest(S))) S.phase='abEnde'; else S.uhr=Math.max(S.uhr-(S.jagd?SCHLUSS.pause:SCHLUSS.zwischen),Math.min(S.uhr,SCHLUSS.mindest));
 if(S.crunch&&S.phase==='feld'&&S.side==='off'&&S.uhr<=EIN.bis&&S.uhr>=1&&S.g-S.m>=0&&S.g-S.m<=3) S.ein=1;
}
const mindest=S=>S.top?VOR.top:VOR.mindest;
/* Schlussphase: Reicht die Zeit dem Team, das zurückliegt, nicht mehr? dran = wer den Ball bekommt */
function vorbei(S,dran){ const d=S.m-S.g,r=Math.max(1,Math.round(S.uhr/SCHLUSS.angriff)),hinten=d<0?'off':'def'; return Math.abs(d)>3*Math.max(1,dran===hinten?Math.ceil(r/2):Math.floor(r/2)); }
/* Eine laufende Szene ohne Schnappschuss (Absturz, Update): Sie beginnt neu. Was schon gezählt hat, bleibt, nach einem Korb geht es mit dem nächsten Angriff weiter. */
function ansetzen(K){ const S=K.spiel,o=S&&S.offen; if(!o) return; if(o.tor||S.ft&&!o.ft) naechster(K,0,false); else { if(S.ft) S.ft=o.ft; S.offen=null; } }
/* Nach dem letzten Angriff eines Abschnitts: Lücke hochrechnen, nächste Karte oder Abpfiff */
function abschnitt(K){
 const S=K.spiel,E=mass(S).ende; if(S.phase!=='abEnde') return; const q=S.segN?S.seg/S.segN:0; let spruch='';
 if(S.crunch){ if(!S.raus||S.uhr<1&&S.m!==S.g) return abpfiff(K); S.min=E-S.uhr/60; S.crunch=0; vor(K,E); S.phase='karte'; S.aus=1; S.karte={titel:'Fünf Fouls',text:'Den Rest siehst du von der Bank.'}; return; }
 const war=S.einAb===S.ab||S.leAb===S.ab; S.le=0; S.rest=null; if(war) S.min=Math.ceil(S.min/12)*12-.001; else S.min+=S.n*.3; S.ab++; S.k=0; S.seg=S.segN=0; const mehr=S.ab<S.zeiten.length&&!S.raus, P=S.plan; if(mehr&&P) S.n=P[S.ab];
 if(S.raus){ S.karte={titel:'Fünf Fouls',text:'Den Rest siehst du von der Bank.'}; vor(K,E); S.phase='karte'; S.aus=1; return; }
 if(q<-.25){ if(mehr){ if(!P) S.n=3; S.soll=Math.max(8,S.soll-(P?1.5:3)); } spruch=sagt(K,['„Setz dich. Und schau zu.“','„Wach auf. Sofort.“']); } else if(q>.5){ if(mehr){ if(!P) S.n=S.nm||4; S.soll=Math.min(E-2,S.soll+(P?1:2)); } if(q>.8) spruch=sagt(K,['„Du bleibst drin.“','„Genau so. Nicht aufhören.“']); }
 const darf=!S.nba||X.nba.darfCrunch(K), T=E-SCHLUSS.zeit/60, nah=S.nba?SCHLUSS.nba:SCHLUSS.abstand, eng=()=>Math.abs(S.m-S.g)<=nah;
 // Bleibt es bis zwei Minuten vor Schluss eng, ersetzt die Schlussphase den letzten Abschnitt
 if(mehr){ vor(K,S.zeiten[S.ab]); if(darf&&S.ab===S.zeiten.length-1){ const alt=JSON.stringify(S); weiterVor(K,T); if(eng()) return schluss(S,spruch); for(const k in S) delete S[k]; Object.assign(S,JSON.parse(alt)); }
  S.phase='karte'; S.side=S.nba?(S.ab===S.einAb||S.ab===S.leAb?'off':S.seite=S.seite==='off'?'def':'off'):Math.random()<.5?'off':'def'; if(S.ab===S.einAb) S.ein=1; if(S.ab===S.leAb) S.le=1; S.karte={titel:S.le?'Letzter Angriff':'Du bist wieder dran',spruch}; return; }
 vor(K,darf?T:E); if(darf&&eng()) return schluss(S,spruch); if(darf&&S.nba&&Math.abs(S.m-S.g)<=SCHLUSS.jagd&&Math.random()<SCHLUSS.jagdP) return schluss(S,spruch);
 S.phase='karte'; S.aus=1; if(darf) weiterVor(K,E);
 S.karte=darf||Math.abs(S.m-S.g)>nah?{titel:S.m>S.g?'Das Spiel ist entschieden':'Das holt ihr nicht mehr auf',spruch}:{titel:'Schlussphase ohne dich',text:'Für die letzten Minuten bringt der Coach einen anderen.'};
}
/* Denselben Zeitraffer bis Minute t verlängern */
function weiterVor(K,t){ const S=K.spiel,R=S.raffer; vor(K,t); const N=S.raffer; S.raffer={von:R.von,bis:t,ev:[...R.ev,...N.ev],mehr:[...(R.mehr||[]),...(N.mehr||[]).map(q=>[q[0],q[1],q[2],q[3]+R.ev.length])]}; }
/* Die letzten zwei Minuten am Stück. Wer zurückliegt, hat zuerst den Ball */
function schluss(S,spruch){ S.crunch=1; S.k=0; S.uhr=SCHLUSS.zeit; S.phase='karte'; S.side=S.m<S.g||S.m===S.g&&Math.random()<.5?'off':'def'; S.karte={titel:'Schlussphase',spruch};
 if(S.nba&&Math.abs(S.m-S.g)>=SCHLUSS.jagdAb){ S.jagd=S.m<S.g?1:-1; S.sg=S.jagd>0?0:SCHLUSS.stufen; S.form0=S.form; S.karte.titel=S.jagd>0?'Aufholjagd':'Führung verteidigen'; } }
/* Der Coach redet selten: höchstens alle paar Spiele und nur, wenn etwas Besonderes war */
function sagt(K,L){ const n=K.liga?K.liga.jahr*100+K.liga.spiele.length:K.nr; if(K.cs!=null&&n-K.cs<KW.spruch) return ''; K.cs=n; return pick(L); }
/* Knopf auf der Karte: true = es geht aufs Feld, false = Bericht */
function los(K){ const S=K.spiel; if(S.aus){ abpfiff(K); return false; } S.phase='feld'; S.karte=S.raffer=null; return true; }

/* ---------- Abpfiff: Note, Vertrauen, Wachstum ---------- */
/* Leistung hinter einer Bewertung: 0 = ordentliches Spiel, ab 1 stark (NOTEN.coach) */
const leistung=(n,nba)=>{ const [a,b]=NOTEN.coach[nba?1:0]; return a+b*(n-6); };
const NOTE=n=>n.toFixed(1).replace('.',',');
/* Wachstum am College: Werte steigen durch das, was man tut, je Saison gedeckelt. In der NBA gelten eigene Regeln (wachse in nba.js). */
const platz=(K,k)=>clamp(1-(K.werte[k]-K.start[k])/KW.saison,0,1);
const plusWert=(K,k,g)=>{ const a=K.werte[k]; K.werte[k]=Math.min(99,rund2(a+g)); return [k,a,K.werte[k]]; }, rund2=v=>Math.round(v*100)/100;
function wachse(K,S,note){ if(K.liga) return X.nba.wachse(K,S,note); const plus=[], f=lerp(.45,1.25,(note-1)/9); for(const [k] of WERTE){ const g=(Math.min(KW.max,(S.nutz[k]||0)*KW.nutz)*f+(k===K.training?KW.training:0))*platz(K,k); if(g>=.05) plus.push(plusWert(K,k,g)); } return plus; }
/* Eine außergewöhnliche Statistik hebt die Bewertung am Ende an, senkt sie nie. v: Gesamtwert aus Punkten, Quote, Rebounds, Assists, Steals, Blocks. Zuwachs, Coach und Draft rechnen weiter ohne diesen Zuschlag. */
const statWert=b=>b.pkt+.4*b.t-.7*b.w-.4*(b.fw-b.ft)+.7*(b.r+b.a+b.b)+b.s-b.to, hebe=(note,b)=>{ const v=statWert(b),q=NOTEN.stat; return v<q.ab?note:Math.max(note,Math.round(Math.min(q.max,q.start+(v-q.ab)*q.je)*10)/10); };
function abpfiff(K){
 const S=K.spiel,p=plan(K); if(S.m===S.g){ if(Math.random()<.5) S.m+=2; else S.g+=2; S.ot=1; } const sieg=S.m>S.g, note=Math.round(S.note*10)/10; if(S.oly) return X.oly.abpfiff(K,S,{sieg,note:hebe(note,S.box),vl:[[0,0],...S.vl,[mass(S).ende+(S.ot?1:0),S.m-S.g]]}); // unentschieden kommt hier nur nach einem Abbruch an
 // x: 0 = ordentliches Spiel. Für den Coach zählt auch das Ergebnis, für die Bewertung nicht.
 const x=clamp(leistung(note,K.liga)+(sieg?.25:-.1)-(S.raus?.5:0),-2.5,2.5), alt=clamp(6+(K.liga?(x-X.nba.erwartet(K))*X.nba.LW.stufe:x*KW.stufe),1,10), dc=Math.round(clamp((x-.1)*4.5+(sieg?1.5:-1),-13,12)), plus=wachse(K,S,alt), vl=[[0,0],...S.vl,[mass(S).ende+(S.ot?1:0),S.m-S.g]];
 const zeig=hebe(note,S.box); if(K.liga) return X.nba.abpfiff(K,S,{sieg,note:zeig,alt,dc,plus,vl});
 const c0=K.coach; K.coach=clamp(K.coach+dc,0,100); K.team=clamp(K.team+(S.box.a>=5?2:S.box.a<2?-2:0)+(sieg?1:-1),0,100);
 // Milo spielt parallel. Im direkten Duell zählen die Punkte, die er wirklich gemacht hat.
 const duell=p.g==='dook', mw=duell?!sieg:Math.random()<.8, mp=duell?S.milo:Math.round(rand(15,28)); K.miloP=clamp(Math.round(K.miloP+rand(-1.6,1.6)+(duell?(sieg?3:-1):mw?0:1)),2,26);
 K.spiele.push({g:p.g,m:S.m,gg:S.g,ot:S.ot?1:0,note:zeig,roh:note,min:Math.round(S.soll),box:S.box,milo:mp}); K.nr++;
 K.bericht={g:p.g,m:S.m,gg:S.g,ot:S.ot?1:0,note:zeig,box:S.box,min:Math.round(S.soll),vl,plus,coach:[c0,K.coach],duell:duell?mp:null}; K.spiel=null; K.phase='bericht'; K.szenen=[...(K.merk.kurz&&STORY.NACH_KURZ[K.nr]||STORY.NACH[K.nr]||[])];
}
/* ---------- Draft ---------- */
const alteC=n=>clamp(6+(leistung(n)+.1)*KW.stufe,1,10), siege=K=>K.spiele.filter(s=>s.m>s.gg).length, schnitt=K=>K.spiele.length?K.spiele.reduce((s,q)=>s+q.note,0)/K.spiele.length:6;
/* Voraussichtlicher Pick (1..60), 0 = steht auf keiner Liste */
function prognose(K){ const n=K.spiele.length, note=(K.spiele.reduce((s,q)=>s+alteC(q.roh??q.note),0)+5.5*3)/(n+3), duelle=K.spiele.filter(s=>s.g==='dook').reduce((s,q)=>s+(q.m>q.gg?1:-.4),0);
 const D=(note-5.5)*12.2+(gesamt(K.werte)-46)*2.6+(siege(K)-n*.4)*1.8+K.hype*.55+duelle*3, pk=Math.round(55-D); return pk>60?0:Math.max(1,pk); }
/* Milos voraussichtlicher Pick, nie derselbe wie deiner */
const miloPick=K=>{ const m=prognose(K),r=K.miloP; return r!==m?r:r>1&&K.nr%2?r-1:r+1; };
/* Runde 1: Pick 1 = schwächstes Team. In Runde 2 wählen die starken Teams, deshalb gilt immer: später Pick = starkes Team. */
const teamVon=n=>n<=30?n-1:15+Math.floor((n-31)/2);
function draft(K){
 let m=prognose(K); if(m) m=clamp(m+Math.round(norm()*2),1,60); let r=clamp(K.miloP+Math.round(norm()*1.5),1,29); if(r===m) r+=r>1&&Math.random()<.5?-1:1;
 const L=[],weg=new Set(),cs=Object.values(N.COLLEGES).map(c=>c.ort), bis=m?Math.max(m,r):60;
 for(let n=1;n<=bis;n++){ let q; do q=pick(N.VOR)+' '+pick(N.NACH); while(weg.has(q)); weg.add(q); const t=N.NBA[teamVon(n)]; L.push(n===m?{n,t:t[0],f:t[1],ich:1}:n===r?{n,t:t[0],f:t[1],wer:N.RIVALE.name,von:'Dook',milo:1}:{n,t:t[0],f:t[1],wer:q,von:pick(cs)}); }
 const ti=m?teamVon(m):29, ro=m&&m<=12?'Starter':m&&m<=22?'Rotation':'Bank', T=N.NBA[ti]; K.draft={mein:m,milo:r,liste:L,gesehen:0}; K.nba={team:T[0],farbe:T[1],rang:ti+1,pick:m,rolle:ro,milo:N.NBA[teamVon(r)][0]}; K.szenen=[...STORY.EPILOG];
}

/* ---------- Speicher ---------- */
/* Format 3 (0.8.2): Bewertung 1 bis 10 statt Schulnoten. 1 wird 10, 3,5 wird 6, 6 wird 1. */
const alteNote=n=>Math.round((n<=3.5?10-(n-1)*1.6:6-(n-3.5)*2)*10)/10;
/* Format 4 (0.10.6): Eine halb gute, halb schlechte Leistung ist jetzt 6,0 wert */
const neueNote=n=>{ const U=NOTEN.um,i=Math.max(1,U.findIndex(q=>n<=q[0])),[a,b]=[U[i-1],U[i]]; return Math.round(clamp(lerp(a[1],b[1],(n-a[0])/(b[0]-a[0])),1,10)*10)/10; };
/* f auf jede gespeicherte Bewertung anwenden, Summen über ihren Schnitt */
function alleNoten(K,f){ const summe=z=>{ if(z&&z.sp) z.note=f(z.note/z.sp)*z.sp; },L=K.liga,C=K.chronik; for(const q of K.spiele||[]) q.note=f(q.note); if(K.bericht) K.bericht.note=f(K.bericht.note); if(L){ for(const q of L.spiele) q[4]=f(q[4]); [L.sum,L.posum,L.fin].forEach(summe); } if(C){ if(C.college) C.college.note=f(C.college.note); [C.summe.liga,C.summe.po].forEach(summe); for(const s of C.saisons) if(!L||s.sum!==L.sum) [s.sum,s.po&&s.po.sum,s.po&&s.po.fin].forEach(summe); } }
function bewertungNeu(K){ alleNoten(K,alteNote); if(K.bericht){ K.bericht.gut=[]; K.bericht.schlecht=[]; } if(K.spiel&&K.spiel.karte) K.spiel.karte={titel:K.spiel.karte.titel}; K.neues='';
 if(K.liga) K.liga.erw.s*=K.liga.erw.s>0?3:2; }
/* Ältere Formate hier hochziehen. Neuere (App noch alt) nicht anfassen. Format 2 (0.8): K.liga und K.chronik kommen dazu, beides entsteht erst beim Schritt in die NBA (nba.js). Stände aus 0.7 laufen deshalb ohne Umbau weiter. */
function lade(txt){ if(!txt) return {K:null}; let d; try{ d=JSON.parse(txt); }catch(e){ return {K:null,kaputt:1}; } if(!d||!d.v) return {K:null,kaputt:1}; if(d.v>FORMAT) return {K:null,zuNeu:1}; if(d.v<3){ bewertungNeu(d); d.v=3; } if(d.v<4){ alleNoten(d,neueNote); d.v=4; } if(d.liga) X.nba.lade(d); spielNeu(d); return {K:d}; }
/* Stände von vor 0.10.6: Ein laufendes Spiel bekommt Form, Bewertung und Verlauf, die Crunch Time die Uhr der Schlussphase */
function spielNeu(K){ const S=K.spiel; delete K.wuerfe; if(!S||S.form!=null) return; Object.assign(S,leistung0()); if(S.crunch) S.uhr=S.ot?SCHLUSS.overtime:Math.max(20,58-S.k*18); }
Object.assign(X,{FORMAT,SPIELE,WERTE,START,PLAN,KW,gesamt,plan,gegner,miloPick,uhrKurz,neu,szene,antwort,weiter,start,vor,uhr,params,OHNE,EIN,LETZTER,ohneAnteil,live,ereignis,ansetzen,abschnitt,los,minuten,rolle,rolleS,zeitText,FORM,SCHLUSS,leistung0,siege,schnitt,prognose,lade,NOTE,ich,folgen,plusWert,box0});
G.KARRIERE=X; if(node){ module.exports=X; require('./nba.js'); require('./sterne.js'); require('./liga.js'); require('./legenden.js'); require('./umfeld.js'); require('./geld.js'); require('./handel.js'); require('./ruhm.js'); require('./trade.js'); require('./buero.js'); require('./wechsel.js'); require('./platz.js'); require('./olympia.js'); require('./starts.js'); require('./schuh.js'); require('./angebote.js'); require('./block.js'); require('./ereignisse.js'); require('./atmo.js'); }
})(typeof window!=='undefined'?window:globalThis);
