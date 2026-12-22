'use strict';
/* Karriere ohne Grafik: Spielstand, Hochrechnung, Note, Coach-Vertrauen, Wachstum, Draft. Läuft auch in Node (dev/karriere_test.js).
   College steht hier, die NBA in nba.js: Sobald es K.liga gibt, übernimmt X.nba Gegner, Spielbeginn und alles nach dem Abpfiff. Der Ablauf eines Spiels ist derselbe.
   K ist der ganze Spielstand (reines JSON), S = K.spiel das laufende Spiel. Regel „kein Zurück“: Nach jedem Ereignis, das zählt, wird gespeichert (die Oberfläche ruft dafür sichern auf).
   S.offen steht im Spielstand, solange ein Angriff läuft. Wer die App dann schließt, verliert ihn (verloren). */
(function(G){
const node=typeof module!=='undefined', TEAMS=node?require('./gegner.js').TEAMS:G.TEAMS, {variWahl}=node?require('./varianten.js'):G, {brkWahl}=node?require('./fastbreak.js'):G, N=node?require('./namen.js'):G.NAMEN, STORY=node?require('./story.js'):G.STORY;
const FORMAT=3, SPIELE=8, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=()=>{ let u=0; for(let i=0;i<6;i++) u+=Math.random(); return (u-3)/.707; };
const WERTE=[['nah','Korbleger & Dunk'],['mid','Midrange'],['drei','Dreier'],['ball','Ballhandling'],['pass','Passing'],['def','Defense'],['reb','Rebound'],['ath','Athletik']];
const START={nah:48,mid:45,drei:44,ball:48,pass:46,def:43,reb:39,ath:50};
/* Spielplan: lvl Stärke der Gegner auf dem Feld (0..1), r Teamstärke für die Hochrechnung (Millbrook hat 50) */
const PLAN=[{g:'buttler',lvl:.14,r:46},{g:'gonzola',lvl:.22,r:49},{g:'dook',lvl:.4,r:57},{g:'kanzas',lvl:.26,r:50},{g:'villa',lvl:.3,r:52},{g:'kentacky',lvl:.35,r:53},{g:'karolina',lvl:.4,r:55},{g:'dook',lvl:.5,r:59}];
/* Stellwerte */
const KW={tempo:1.7,                       // Angriffe je Team und Minute
 minuten:[14,36], wenig:30, viel:58,       // Spielzeit bei Vertrauen 0 / 100; unter wenig nur 3 Angriffe je Abschnitt, ab viel 4 Abschnitte
 staerke:.0065, streu:.5, form:[.17,.1],   // Hochrechnung: Punkte je Angriff und Punkt Teamstärke, Zufall, Einfluss der eigenen Form (Offense, Defense)
 crunch:6, mitte:.18, note:3.3, stufe:1.8, // Crunch Time bis zu diesem Abstand; so viel Wertung je Angriff ist normal; wie stark mehr oder weniger zählt; Punkte auf der Skala 1 bis 10 (6 = Erwartung erfüllt)
 milo:.22, spruch:3,                       // So viel stärker ist Milo als sein Team; frühestens nach so vielen Spielen sagt der Coach wieder etwas
 nutz:.34, max:1.1, training:.5, saison:9}; // Wachstum je Aktion, höchstens je Spiel, Schwerpunkt, Deckel je Wert und Saison
/* Szenen ohne Ball: Anteil der Angriffe je Spielertyp (der Typ folgt aus den Werten, fließend), so oft wird man übersehen (College: nach Vertrauen, NBA: nach Rolle) */
/* NBA: Von je drei eigenen Angriffen beginnt einer mit einem Vorteil (VORTEIL in sim.js), die anderen dafür öfter ohne Ball. mindest = so viele eigene Angriffe gibt es in jedem Spiel */
const VOR={arten:['fang','spaet','gross'],ohne:1.5,max:.75,mindest:4};
/* Hochgerechnete Würfe: eigen = Gewicht der selbst gespielten Quote (letzte fenster Würfe, die von heute zählen heute-mal), der Rest kommt aus dem Wert [Quote bei 45, je Punkt]. Bei weniger als voll Würfen zählt der Wert mehr */
const QUOTE={eigen:.7,fenster:24,heute:3,voll:6,zwei:[.45,.003],drei:[.31,.0028]};
const OHNE={anteil:{macher:.2,shooter:.5,slasher:.4},stufe:2,uebersehen:{Bank:.25,Starter:.1,Star:.02}};
/* Wertung je Aktion. Zählt Entscheidungen mit: Fehlwurf bedrängt kostet mehr als Fehlwurf frei, ein guter Pass zählt auch ohne Treffer. */
const W={zwei:.9,drei:1.3,fehlFrei:-.35,fehl:-.55,fehlEng:-.95,assist:.8,guterPass:.3,weg:-1.1,wegMit:-.3,gefordert:-.8,uhr:-.9,foulGezogen:.5,ftTreffer:.2,ftDaneben:-.2,oreb:.5,ankle:.4,
 steal:1.1,block:1,reb:.6,stopp:.35,zu:.4,foul:-.45,foulWurf:-.7,meiner:-.75,andere:-.12};
/* Ein Lob und eine Kritik nach dem Spiel, ohne Zahlen: Die Statistik darunter ist hochgerechnet und würde sonst widersprechen. Als zweites steht, wann der Satz zur Statistik passt. */
const quote=(t,w)=>w?t/w:0, LOB={zwei:['Stark im Abschluss.',b=>quote(b.t,b.w)>=.42],drei:['Sicher von der Dreierlinie.',b=>quote(b.t3,b.w3)>=.35],assist:['Du hast deine Mitspieler gut eingesetzt.',b=>b.a>1],guterPass:['Gute Pässe, auch wenn nicht jeder Wurf fiel.'],steal:['Du hast ihnen den Ball geklaut.'],block:['Am Korb hast du zugemacht.'],reb:['Stark beim Rebound.',b=>b.r>2],oreb:['Du hast zweite Chancen geholt.',b=>b.r>1],ankle:['Dein Gegner kam bei den Crossovern nicht mit.'],zu:['Dein Mann bekam keinen leichten Wurf.'],foulGezogen:['Sie konnten dich nur mit Fouls stoppen.']},
 KRITIK={fehlEng:['Zu viele bedrängte Würfe genommen.'],fehlFrei:['Du hast freie Würfe liegen lassen.',b=>b.w>b.t],fehl:['Deine Würfe waren zu ungenau.',b=>quote(b.t,b.w)<.45],weg:['Zu leichtsinnig mit dem Ball.'],gefordert:['Du wolltest den Ball, obwohl du gedeckt warst.'],uhr:['Zu lange gezögert, die Shot Clock lief ab.'],foul:['Unnötige Fouls.'],foulWurf:['Unnötige Fouls.'],meiner:['Dein Gegenspieler hatte zu viel Platz.'],ftDaneben:['Du hast Freiwürfe liegen lassen.',b=>b.fw<b.ft||b.fw>b.ft]};
const satz=(S,L,vz)=>Object.entries(S.zahl).filter(([k,v])=>v>0&&L[k]&&vz*W[k]*v>.25&&(!L[k][1]||L[k][1](S.box))).sort((a,b)=>vz*(W[b[0]]*b[1]-W[a[0]]*a[1])).slice(0,1).map(([k,v])=>k==='fehlEng'&&v<2?'Unter Druck lieber passen als werfen.':L[k][0]);

/* Werte des laufenden Spiels, die sich zwischen College und NBA unterscheiden. S.nba gibt es nur dort. */
const X={nba:null}, MASS={ende:40,tempo:KW.tempo,basis:1,staerke:KW.staerke,streu:KW.streu}, mass=S=>S.nba?X.nba.MASS:MASS;
const gesamt=w=>WERTE.reduce((s,[k])=>s+w[k],0)/WERTE.length;
const plan=K=>K.liga?X.nba.plan(K):PLAN[K.nr], gegner=p=>p.nba?X.nba.team(p.g):{id:p.g,...N.COLLEGES[p.g]}, ich=K=>K.liga?X.nba.team(K.liga.team):{name:N.TEAM.name,kurz:N.TEAM.kurz};
function neu(sp){ return {v:FORMAT,id:Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36),spieler:sp,werte:{...START},start:{...START},coach:45,team:50,milo:0,hype:0,nr:0,spiele:[],training:'drei',merk:{},phase:'szene',szenen:[...STORY.PROLOG],echo:null,spiel:null,bericht:null,miloP:8,draft:null,nba:null}; }

/* ---------- Szenen ---------- */
const auf=(v,K)=>typeof v==='function'?v(K):v;
/* Wer als Kind vom Freiplatz begonnen hat (K.erbe), bekommt von manchen Szenen eine eigene Fassung: Kennung_e */
const sz=K=>{ const S=STORY.SZENEN,i=K.szenen[0]; return K.erbe&&S[i+'_e']||S[i]; };
function szene(K){ const s=sz(K); return s?{wer:auf(s.wer,K),text:auf(s.text,K),wahl:s.wahl?s.wahl.map(w=>auf(w.t,K)):null}:null; }
function folgen(K,e){ const L=[]; for(const [k,n] of [['coach','Coach'],['team','Team'],['milo',N.RIVALE.kurz],['image','Image'],['hype','Draft'],['en','Energie']]) if(e&&e[k]){ if(k==='en') K.liga.en=clamp(K.liga.en+e.en,0,100); else if(k==='hype') K.hype+=e.hype; else K[k]=clamp((K[k]??50)+e[k],...X.um.GRENZE[k]); L.push([n,e[k]]); } return L; }
/* Antwort i geben (oder ohne Wahl weiter). Danach steht in K.echo, was passiert ist. */
function antwort(K,i){ const s=sz(K); if(!s){ K.szenen.shift(); return weiter(K); } const w=s.wahl?s.wahl[i]:s; if(!w) return; const echo=s.wahl?auf(w.echo,K):null, L=folgen(K,auf(w.e,K)); Object.assign(K.merk,w.merk); if(w.vers) K.vers=w.vers(K); const id=K.szenen.shift(); if(echo) K.echo={id,wer:w.wer||auf(s.wer,K),text:echo,folgen:L}; else weiter(K); }
function weiter(K){ K.echo=null; if(K.liga) X.nba.weiter(K); else if(K.szenen.length) K.phase='szene'; else if(K.nr<SPIELE) K.phase='saison'; else if(!K.draft){ draft(K); K.phase='draft'; } else K.phase='ende'; }

/* ---------- Spiel ---------- */
const minuten=K=>Math.round(lerp(KW.minuten[0],KW.minuten[1],K.coach/100));
const box0=()=>({pkt:0,w:0,t:0,w3:0,t3:0,fw:0,ft:0,a:0,r:0,s:0,b:0,to:0,f:0,k:0,d:0});
function rolle(K){ return K.coach<40?'Du kommst von der Bank':K.coach<KW.viel?'Du startest':'Du bist gesetzt'; }
function start(K){
 if(K.liga) return X.nba.start(K);
 const bank=K.coach<40, drei=K.coach<KW.viel; K.phase='spiel';
 const S=K.spiel={m:0,g:0,min:0,soll:minuten(K),zeiten:drei?(bank?[7,20,33]:[0,17,33]):[0,12,23,34],n:K.coach<KW.wenig?3:4,ab:0,k:0,side:Math.random()<.5?'off':'def',ft:0,phase:'karte',crunch:0,ot:0,offen:null,box:box0(),foul:{off:0,def:0},raus:0,
  wert:{off:0,def:0},anz:{off:0,def:0},seg:0,segN:0,zahl:{},nutz:{},ka:rand(-1,1),kb:rand(-1,1),kd:0,milo:0,eng:0,karte:null,last:0};
 const c=vor(K,S.zeiten[0]); S.karte={titel:bank?'Du wirst eingewechselt':'Tip-Off'};
}
const form=(S,s)=>S.anz[s]?clamp((S.wert[s]/S.anz[s]-KW.mitte)*1.3,-1,1)*S.anz[s]/(S.anz[s]+3):0;
/* Mit dieser Quote treffen die hochgerechneten eigenen Würfe */
function trefferquote(K,drei){ const w=K.werte,[a,b]=QUOTE[drei?'drei':'zwei'],stat=a+((drei?w.drei:(w.nah+w.mid)/2)-45)*b, L=((K.wuerfe||{})[drei?3:2]||[]), h=K.spiel&&K.spiel.wz&&K.spiel.wz[drei?3:2]||0, G=L.map((_,i)=>i>=L.length-h?QUOTE.heute:1), n=G.reduce((s,g)=>s+g,0); if(!n) return stat;
 return lerp(stat,L.reduce((s,t,i)=>s+t*G[i],0)/n,QUOTE.eigen*Math.min(1,n/QUOTE.voll)); }
/* Einen gespielten Wurf merken (zurück = Foul beim Wurf, er zählt doch nicht) */
function merke(K,drei,made,zurueck){ const S=K.spiel,k=drei?3:2,Q=K.wuerfe||(K.wuerfe={2:[],3:[]}),z=S.wz||(S.wz={2:0,3:0}); if(zurueck){ if(z[k]){ Q[k].pop(); z[k]--; } return; } Q[k].push(made?1:0); z[k]++; if(Q[k].length>QUOTE.fenster) Q[k].shift(); }
/* Zeit bis Minute t hochrechnen: beide Teams, dazu die eigene Statistik für die Minuten auf dem Feld */
function vor(K,t){
 const S=K.spiel,p=plan(K),M=mass(S),n=Math.max(0,Math.round((t-S.min)*M.tempo)),b=S.box,b0={...b},m0=S.m,g0=S.g,rest=Math.max(1,M.ende-S.min),anteil=S.raus?0:clamp((S.soll-S.ab*1.2)/rest*(rest/(M.ende-2)),.2,.95),fo=form(S,'off'),fd=form(S,'def'),w=K.werte;
 const diff=(p.ich||50)-p.r, q=p.q||0, scorer=clamp((p.sq||.165)*(1+(K.team-50)*.003)+.07*fo+((w.nah+w.mid+w.drei)/3-45)*(p.nba?.0013:.003),.07,.33), pas=p.nba?clamp(.14+.05*fo+(w.pass-45)*.0022,.07,.27):clamp(.17+.05*fo+(w.pass-45)*.004,.08,.32), dreier=clamp(.3+(w.drei-w.nah)*.012,.12,.6);
 // College: Teamstärke plus Zuschlag, solange man auf dem Feld steht. NBA: Die Form ersetzt je nach Rolle einen Teil (q) der Teamstärke.
 const offP=p.nba?((1-q)*diff+q*X.nba.LW.formwert*fo)*M.staerke:0, defP=p.nba?((1-q)*diff+q*X.nba.LW.formwert*fd)*M.staerke:0;
 const q2=trefferquote(K,0),q3=trefferquote(K,1);
 for(let i=0;i<n;i++){ const da=Math.random()<anteil;
  S.ka+=M.basis+(p.nba?offP:diff*KW.staerke+(da?KW.form[0]*fo+(gesamt(w)-45)*.004:-.02))+norm()*M.streu; let hier=Math.random()<.3?3:2;
  if(da&&Math.random()<scorer){ hier=Math.random()<dreier?3:2; b.w++; if(hier===3) b.w3++; if(Math.random()<(hier===3?q3:q2)){ b.t++; if(hier===3) b.t3++; b.pkt+=hier; S.ka-=hier; S.m+=hier; } } // eigener Wurf
  else if(S.ka>=hier*.5){ if(da&&Math.random()<pas) b.a++; S.ka-=hier; S.m+=hier; } // Korb eines Mitspielers
  else if(da&&Math.random()<.035) b.to++;
  S.kb+=M.basis-(p.nba?defP:diff*KW.staerke+(da?KW.form[1]*fd+(w.def-43)*.003:0))+norm()*M.streu; hier=Math.random()<.3?3:2;
  if(S.kb>=hier*.5){ S.kb-=hier; S.g+=hier; if(p.mq?Math.random()<p.mq:p.g==='dook'&&Math.random()<.32) S.milo+=hier; } else if(da){ const r=Math.random(),st=p.nba?.02+w.def*.0004:.045+w.def*.0005,bl=st+.01+w.def*.0001; if(r<st) b.s++; else if(r<bl) b.b++; else if(r<bl+.058+w.reb*.0015) b.r++; }
 }
 const v=S.nba?12:20; if(Math.floor(S.min/v)<Math.floor(Math.min(t,M.ende-1)/v)) S.foul={off:0,def:0}; S.min=t; // neue Halbzeit, neue Teamfouls
 const d=k=>b[k]-b0[k],T=[]; if(d('pkt')) T.push(d('pkt')+' Punkte'); if(d('a')) T.push(d('a')+(d('a')>1?' Assists':' Assist')); if(d('r')) T.push(d('r')+(d('r')>1?' Rebounds':' Rebound')); if(d('s')) T.push(d('s')+(d('s')>1?' Steals':' Steal'));
 return {m:S.m,g:S.g,lauf:(S.m-m0)+':'+(S.g-g0),dm:S.m-m0-S.g+g0,du:T.join(', ')};
}
const rest=S=>'0:'+String(Math.max(2,58-S.k*18-(S.fb?7:0))).padStart(2,'0'); // Restzeit in der Crunch Time
/* Uhr für die Anzeigetafel: läuft mit jedem Angriff weiter, damit niemand mitzählen kann, wie viele noch kommen */
const uhrKurz=S=>{ if(S.crunch) return S.ot?'OT':rest(S); const v=S.nba?12:20,r=Math.max(20,Math.round((v-(S.min%v))*60-S.k*23-(S.fb?9:0))); return Math.floor(r/60)+':'+String(r%60).padStart(2,'0'); };
const uhr=S=>{ if(S.crunch) return S.ot?'Overtime':(S.nba?'4. Viertel, ':'2. Halbzeit, ')+rest(S); if(S.nba) return Math.min(4,Math.floor(S.min/12)+1)+'. Viertel, '+(12-Math.floor(S.min%12))+':00'; const h=S.min<20?1:2,r=20-(S.min%20); return h+'. Halbzeit, '+r+':00'; };
/* Was sim.js für diesen Angriff braucht */
function params(K){ const ohne=ohneBall(K),S=K.spiel,an=S&&S.side==='off'&&!S.ft&&bereit(S),fb=an&&S.fb,o=an&&!fb&&S.ob||{}; return {...(K.liga?X.nba.params(K):college(K)),ohne,vorteil:!ohne&&o.vt||'',vari:o.va||'',zuletzt:S&&S.zu||0,logo:S&&S.logo||0,brk:fb&&!fb.aus?{art:fb.art}:null}; }
/* Wie verteidigt der Gegner in diesem Angriff (varianten.js)? S.dh: Angriffe seit dem letzten echten Doppeln. Ohne Ball gibt es nur eng decken und absinken, dafür wird dort niemand gedoppelt. */
function variante(K,an,ro){ const S=K.spiel,g=plan(K).g,stil=K.liga?X.nba.team(g).stil:N.COLLEGES[g].stil,her=S.dh??9; let v=variWahl(TEAMS.find(t=>t.id===stil).lieb,an?0:her,{Bank:0,Starter:.4}[ro]??1); if(an&&v==='finte') v=Math.random()<.5?'eng':'sink'; S.dh=v==='doppel'?0:her+1; return v; }
/* Zählt die eigenen Angriffe in Dreiergruppen über Spiele hinweg. In jeder Gruppe ist einer an zufälliger Stelle der mit dem Vorteil. */
function vorteil(K){ const v=K.liga.vort||(K.liga.vort={n:0,p:Math.floor(Math.random()*3)}), an=v.n===v.p; if(++v.n>2) K.liga.vort=null; return an?pick(VOR.arten):''; }
/* Schon hinter der Karte vor einem Abschnitt steht genau die Szene, mit der es losgeht (SPIEL.pauseFeld) */
const bereit=S=>S.phase==='feld'||S.phase==='karte'&&!S.aus;
/* Beginnt dieser Angriff ohne Ball? Wird einmal je Angriff ausgelost und steht im Spielstand. Nie zwei Angriffe hintereinander ohne Ballkontakt (S.nie), in der Crunch Time übersieht dich keiner. */
function ohneAnteil(K){ const d=(...k)=>k.reduce((s,q)=>s+K.werte[q]-START[q],0)/k.length, W=[['macher',d('ball','pass')],['shooter',d('mid','drei')],['slasher',d('nah','ath')]].map(([n,v])=>[n,Math.exp(v/OHNE.stufe)]), g=W.reduce((s,w)=>s+w[1],0); return W.reduce((s,[n,w])=>s+OHNE.anteil[n]*w/g,0); }
function ohneBall(K){ const S=K.spiel; if(!S||S.side!=='off'||S.ft||S.fb||!bereit(S)) return null; const id=[S.ab,S.k,S.crunch,S.ot].join();
 if(!S.ob||S.ob.id!==id){ const vt=K.liga?vorteil(K):'', an=!vt&&!S.nie&&Math.random()<(K.liga?Math.min(VOR.max,ohneAnteil(K)*VOR.ohne):ohneAnteil(K)), ro=K.liga?K.liga.rolle:K.coach<40?'Bank':K.coach<KW.viel?'Starter':'Star'; S.ob={id,vt,va:vt?'':variante(K,an,ro),an:an?1:0,blind:an&&!S.crunch&&Math.random()<X.um.uebersehen(K,OHNE.uebersehen[ro])?1:0}; }
 return S.ob.an?{blind:S.ob.blind}:null; }
function college(K){ const S=K.spiel,p=plan(K),w=K.werte,z=k=>w[k]/100,c=N.COLLEGES[p.g],heiss=p.g==='dook'?clamp(-K.milo*.002,-.03,.05):0;
 return {ort:'halle',n:5,tm:TEAMS.find(t=>t.id===c.stil).tm,lvl:clamp(p.lvl+heiss,0,1),plus:p.g==='dook'?{0:KW.milo}:null,anks:S.box.k,wir:X.um.wir(K),
  st:{lay:z('nah'),mid:z('mid'),drei:z('drei'),drib:z('ball'),speed:z('ath'),pas:z('pass'),def:z('def'),reb:z('reb')}}; }

const zaehl=(S,k,f=1)=>{ const v=W[k]*f; S.wert[S.side]+=v; S.seg+=v; S.zahl[k]=(S.zahl[k]||0)+f; return v; }, nutz=(S,k,v)=>{ S.nutz[k]=(S.nutz[k]||0)+v; };
/* Angriff läuft: Ab jetzt zählt er */
function live(K,s){ const S=K.spiel; if(S.offen) return false; S.offen={preis:2,ft:s.ft?s.ft.n:0}; return true; }
/* Ereignis aus der Simulation. true = jetzt speichern. */
function ereignis(K,e,s){
 const S=K.spiel,b=S.box,h=s.hero,D=s.def; if(!S.offen) live(K,s);
 switch(e.type){
  case 'cross': if(e.res==='ankle'){ b.k++; zaehl(S,'ankle'); nutz(S,'ball',1.5); } else nutz(S,'ball',e.res==='beat'?.8:.15); return false;
  case 'doppel': if(e.echt) S.zu=e.m.i; return false;
  case 'hesi': if(e.ok) nutz(S,'ball',.6); return false;
  case 'shot': if(!s.ft&&S.akt) S.akt[e.lay?'nah':e.three?'drei':'mid']++; if(s.ft){ b.fw++; nutz(S,'mid',.2); return false; } b.w++; if(e.three) b.w3++; merke(K,e.three,e.made); nutz(S,e.lay?'nah':e.three?'drei':'mid',e.made?1.3:.6); if(e.lay) nutz(S,'ath',e.dunk?1.2:.5); S.lastEng=e.c>.6?1:0; S.eng=(S.eng||0)+S.lastEng; S.lastW=S.lastEng&&!e.lay?1:0; S.engW=(S.engW||0)+S.lastW; S.last=e.made?0:zaehl(S,S.lastK=e.c>.6?'fehlEng':e.c<.3?'fehlFrei':'fehl'); return false;
  case 'mshot': if(s.passer===h){ if(S.akt) S.akt.pass++; nutz(S,'pass',.8); if(e.c<.33&&!e.made) zaehl(S,'guterPass'); } return false;
  case 'steal': return false;
  case 'block': if(D&&e.by===h){ b.b++; zaehl(S,'block'); nutz(S,'def',1.5); nutz(S,'ath',.5); } return false;
  case 'foul': if(e.by===h){ b.f++; zaehl(S,e.art==='reach'?'foul':'foulWurf'); if(b.f>=5) S.raus=1; } S.foul[S.side]++; if(!D&&(s.mine||(e.art==='shooting'&&s.last&&!s.last.mate))) zaehl(S,'foulGezogen'); return true;
  case 'oreb': if(!D&&e.m===h){ b.r++; zaehl(S,'oreb'); nutz(S,'reb',1.4); } return false;
  case 'oshot': if(e.m===h.man){ if(e.c>.6) zaehl(S,'zu'); nutz(S,'def',.5); } if(e.three){ S.offen.preis=3; return true; } return false;
  case 'rim': case 'air': if(s.ft){ S.offen.ft=Math.max(0,S.offen.ft-1); if(!D) zaehl(S,'ftDaneben'); return true; } return false;
  case 'score':
   if(D){ if(S.g+e.pts>=S.m) S.sw=0; S.g+=e.pts; if(s.ft) S.offen.ft=Math.max(0,S.offen.ft-1); else { S.offen.preis=0; zaehl(S,e.by===h.man?'meiner':'andere'); } { const p=plan(K); if(p.mq?e.by===s.O[p.mi]:e.by===s.O[0]&&p.g==='dook') S.milo+=e.pts; } return true; }
   if(S.m<=S.g&&S.m+e.pts>S.g) S.sw=e.by===h?1:0; // wer die letzte Führung geholt hat (Siegwurf)
   if(!s.ft&&e.by===h&&s.last&&s.last.logo) S.logo=1;
   S.m+=e.pts; if(s.ft){ S.offen.ft=Math.max(0,S.offen.ft-1); b.ft++; b.pkt+=e.pts; zaehl(S,'ftTreffer'); return true; }
   if(e.by===h){ b.t++; if(e.pts===3) b.t3++; if(e.dunk) b.d++; b.pkt+=e.pts; zaehl(S,e.pts===3?'drei':'zwei'); } else if(s.kontaktH!==false){ b.a++; zaehl(S,'assist'); nutz(S,'pass',1.2); } return true;
  case 'end': { const w=e.why,hat=s.ball.holder===h;
   if(D){ if((w==='steal'||w==='intercept')&&hat){ b.s++; zaehl(S,'steal'); nutz(S,'def',1.6); } else if(w==='rebound'&&e.by===h){ b.r++; zaehl(S,'reb'); nutz(S,'reb',1.6); } else if(w!=='score'&&w!=='foul'&&w!=='ft') zaehl(S,'stopp'); if(w!=='score'&&w!=='foul'&&w!=='ft') nutz(S,'def',.6); }
   else if(s.blind){} else if(s.kontaktH===false&&w==='intercept') zaehl(S,s.ob.rief?'gefordert':'wegMit'); else if(w==='steal'||w==='intercept'){ const ich=w==='steal'||s.passer===h; if(ich) b.to++; zaehl(S,ich?'weg':'wegMit'); } else if(w==='clock'){ b.to++; zaehl(S,'uhr'); }
   else if(w==='foul'&&e.ft&&s.last&&!s.last.mate){ b.w--; if(s.last.three) b.w3--; merke(K,s.last.three,0,1); if(S.lastEng){ S.eng--; S.engW-=S.lastW; S.lastEng=S.lastW=0; } if(S.last){ zaehl(S,S.lastK,-1); S.last=0; } } // Foul beim Wurf: Der Fehlwurf zählt nicht
   if(D&&s.eigenBall&&s.eigenBall()&&!(S.crunch&&S.k+1>=S.n&&(S.m>S.g||S.g-S.m>3))){ S.fb={art:brkWahl()}; S.offen=null; S.last=0; S.ft=0; S.side='off'; return true; } // eigener Steal oder Block: zusätzlicher Angriff als Fastbreak
   if(!D&&!s.ft) S.nie=s.kontaktH===false?1:0; S.leer=s.blind?1:0; if(w==='foul'&&!e.ft){ if(S.ob) S.ob.an=0; if(S.fb) S.fb.aus=1; }
   naechster(K,e.ft||(w==='foul'&&!e.ft&&S.foul[S.side]>=4?2:0),w==='foul'&&!e.ft); return true; }
 } return false; }
/* Nächster Angriff: Freiwürfe, Check Ball oder die andere Seite. Am Ende des Abschnitts wartet S.phase='abEnde' auf abschnitt(). */
function naechster(K,ft,gleich){
 const S=K.spiel; S.offen=null; S.ft=ft||0; S.last=0; if(ft||(gleich&&!S.raus)) return;
 if(S.fb){ S.fb=null; S.leer=0; S.anz.off++; S.segN++; S.side='def'; } // Der Fastbreak war ein Zusatz: weiter, als wäre gerade erst der Ball gewonnen
 if(S.leer) S.leer=0; else { S.anz[S.side]++; S.segN++; } S.k++; S.side=S.side==='off'?'def':'off'; if(S.raus){ S.phase='abEnde'; return; }
 if(!S.crunch){ if(S.k>=S.n){ if(S.nba&&S.ab>=S.zeiten.length-1&&S.anz.off<VOR.mindest) S.n=S.k+1; else S.phase='abEnde'; } return; }
 const d=S.m-S.g; let o=0,f=0; for(let i=S.k;i<S.n;i++) ((i-S.k)%2?(S.side==='off'?'def':'off'):S.side)==='off'?o++:f++;
 if(S.k>=S.n){ if(d) S.phase='abEnde'; else { S.ot++; S.k=0; S.n=2; } } else if(d>4*f||-d>4*o) S.phase='abEnde';
}
/* App mitten im Angriff geschlossen (oder Spiel verlassen): Der Angriff ist verloren. Gibt den Hinweis zurück. */
function verloren(K){ const S=K.spiel; if(!S||!S.offen) return ''; const o=S.offen; let t;
 if(S.ft){ if(S.side==='def'){ S.g+=o.ft; t=o.ft?'Du warst mitten in den Freiwürfen weg. '+(o.ft>1?o.ft+' Treffer':'Ein Treffer')+' für den Gegner.':''; } else { S.box.fw+=o.ft; t=o.ft?'Du warst mitten in den Freiwürfen weg. Sie zählen als vergeben.':''; } }
 else if(S.side==='def'){ S.g+=o.preis; if(S.g>=S.m) S.sw=0; zaehl(S,'meiner'); t='Du warst mitten im Angriff weg. '+o.preis+' Punkte für den Gegner.'; }
 else { S.box.to++; zaehl(S,'weg'); t='Du warst mitten im Angriff weg. Der Ball ist verloren.'; }
 naechster(K,0,false); return t; }
/* Nach dem letzten Angriff eines Abschnitts: Lücke hochrechnen, nächste Karte oder Abpfiff */
function abschnitt(K){
 const S=K.spiel,E=mass(S).ende; if(S.phase!=='abEnde') return; const q=S.segN?S.seg/S.segN:0; let spruch='';
 if(S.crunch){ if(!S.raus||S.k>=S.n||S.aus) return abpfiff(K); S.min=E-.6; vor(K,E); S.phase='karte'; S.aus=1; S.karte={titel:'Fünf Fouls',text:'Den Rest siehst du von der Bank.'}; return; }
 S.min+=S.n*.3; S.ab++; S.k=0; S.seg=S.segN=0; const mehr=S.ab<S.zeiten.length&&!S.raus;
 if(S.raus){ S.karte={titel:'Fünf Fouls',text:'Den Rest siehst du von der Bank.'}; vor(K,E); S.phase='karte'; S.aus=1; return; }
 if(q<-.25){ if(mehr){ S.n=3; S.soll=Math.max(8,S.soll-3); } spruch=sagt(K,['„Setz dich. Und schau zu.“','„Wach auf. Sofort.“']); } else if(q>.5){ if(mehr){ S.n=S.nm||4; S.soll=Math.min(E-2,S.soll+2); } if(q>.8) spruch=sagt(K,['„Du bleibst drin.“','„Genau so. Nicht aufhören.“']); }
 if(mehr){ vor(K,S.zeiten[S.ab]); S.phase='karte'; S.side=S.nba?(S.seite=S.seite==='off'?'def':'off'):Math.random()<.5?'off':'def'; S.karte={titel:'Du bist wieder dran',spruch}; return; }
 vor(K,E-1); const d=S.m-S.g;
 if(Math.abs(d)<=KW.crunch&&S.nba&&!X.nba.darfCrunch(K)){ vor(K,E); S.phase='karte'; S.aus=1; S.karte={titel:'Crunch Time ohne dich',text:'Für die letzte Minute bringt der Coach einen anderen.'}; return; }
 if(Math.abs(d)<=KW.crunch){ S.crunch=1; S.phase='karte'; S.n=S.nc||4; S.side=(d>0)===(S.n%2===0)?'off':'def'; // Wer zurückliegt, hat den letzten Ball
  S.karte={titel:'Crunch Time'}; return; }
 vor(K,E); S.phase='karte'; S.aus=1; S.karte={titel:d>0?'Das Spiel ist entschieden':'Das holt ihr nicht mehr auf',spruch};
}
/* Der Coach redet selten: höchstens alle paar Spiele und nur, wenn etwas Besonderes war */
function sagt(K,L){ const n=K.liga?K.liga.jahr*100+K.liga.spiele.length:K.nr; if(K.cs!=null&&n-K.cs<KW.spruch) return ''; K.cs=n; return pick(L); }
/* Knopf auf der Karte: true = es geht aufs Feld, false = Bericht */
function los(K){ const S=K.spiel; if(S.aus){ abpfiff(K); return false; } S.phase='feld'; S.karte=null; return true; }

/* ---------- Abpfiff: Note, Vertrauen, Wachstum ---------- */
const NOTE=n=>n.toFixed(1).replace('.',',');
/* Wachstum am College: Werte steigen durch das, was man tut, je Saison gedeckelt. In der NBA gelten eigene Regeln (wachse in nba.js). */
const platz=(K,k)=>clamp(1-(K.werte[k]-K.start[k])/KW.saison,0,1);
const plusWert=(K,k,g)=>{ const a=K.werte[k]; K.werte[k]=Math.min(99,rund2(a+g)); return [k,a,K.werte[k]]; }, rund2=v=>Math.round(v*100)/100;
function wachse(K,S,note){ if(K.liga) return X.nba.wachse(K,S,note); const plus=[], f=lerp(.45,1.25,(note-1)/9); for(const [k] of WERTE){ const g=(Math.min(KW.max,(S.nutz[k]||0)*KW.nutz)*f+(k===K.training?KW.training:0))*platz(K,k); if(g>=.05) plus.push(plusWert(K,k,g)); } return plus; }
function abpfiff(K){
 const S=K.spiel,p=plan(K); if(S.m===S.g){ if(Math.random()<.5) S.m+=2; else S.g+=2; S.ot=1; } const sieg=S.m>S.g, n=S.anz.off+S.anz.def, mittel=n?(S.wert.off+S.wert.def)/(S.nba?n+X.nba.LW.notePuffer:n):0;
 const x=clamp((mittel-KW.mitte)*KW.note+(sieg?.25:-.1)-(S.raus?.5:0),-2.5,2.5), note=Math.round(clamp(6+(K.liga?(x-X.nba.erwartet(K))*X.nba.LW.stufe:x*KW.stufe),1,10)*10)/10, dc=Math.round(clamp((x-.1)*4.5+(sieg?1.5:-1),-13,12)); // x: 0 = ordentliches Spiel
 const plus=wachse(K,S,note), gut=satz(S,LOB,1), schlecht=satz(S,KRITIK,-1);
 if(K.liga) return X.nba.abpfiff(K,S,{sieg,note,dc,plus,gut,schlecht});
 const c0=K.coach; K.coach=clamp(K.coach+dc,0,100); K.team=clamp(K.team+(S.box.a>=5?2:S.box.a<2?-2:0)+(sieg?1:-1),0,100);
 // Milo spielt parallel. Im direkten Duell zählen die Punkte, die er wirklich gemacht hat.
 const duell=p.g==='dook', mw=duell?!sieg:Math.random()<.8, mp=duell?S.milo:Math.round(rand(15,28)); K.miloP=clamp(Math.round(K.miloP+rand(-1.6,1.6)+(duell?(sieg?3:-1):mw?0:1)),2,26);
 K.spiele.push({g:p.g,m:S.m,gg:S.g,ot:S.ot?1:0,note,min:Math.round(S.soll),box:S.box,milo:mp}); K.nr++;
 K.bericht={g:p.g,m:S.m,gg:S.g,ot:S.ot?1:0,note,box:S.box,min:Math.round(S.soll),gut,schlecht,plus,coach:[c0,K.coach],duell:duell?mp:null}; K.spiel=null; K.phase='bericht'; K.szenen=[...(STORY.NACH[K.nr]||[])];
}
/* ---------- Draft ---------- */
const siege=K=>K.spiele.filter(s=>s.m>s.gg).length, schnitt=K=>K.spiele.length?K.spiele.reduce((s,q)=>s+q.note,0)/K.spiele.length:6;
/* Voraussichtlicher Pick (1..60), 0 = steht auf keiner Liste */
function prognose(K){ const n=K.spiele.length, note=(K.spiele.reduce((s,q)=>s+q.note,0)+5.5*3)/(n+3), duelle=K.spiele.filter(s=>s.g==='dook').reduce((s,q)=>s+(q.m>q.gg?1:-.4),0);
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
const alteNote=n=>Math.round((n<=3.5?10-(n-1)*1.6:6-(n-3.5)*2)*10)/10, alteSumme=z=>{ if(z&&z.sp) z.note=alteNote(z.note/z.sp)*z.sp; };
function bewertungNeu(K){ for(const q of K.spiele||[]) q.note=alteNote(q.note); if(K.bericht){ K.bericht.note=alteNote(K.bericht.note); K.bericht.gut=[]; K.bericht.schlecht=[]; } if(K.spiel&&K.spiel.karte) K.spiel.karte={titel:K.spiel.karte.titel}; K.neues='';
 const L=K.liga,C=K.chronik; if(L){ for(const q of L.spiele) q[4]=alteNote(q[4]); [L.sum,L.posum,L.fin].forEach(alteSumme); L.erw.s*=L.erw.s>0?3:2; } if(C){ if(C.college) C.college.note=alteNote(C.college.note); [C.summe.liga,C.summe.po].forEach(alteSumme); for(const s of C.saisons) if(!L||s.sum!==L.sum) [s.sum,s.po&&s.po.sum,s.po&&s.po.fin].forEach(alteSumme); } }
/* Ältere Formate hier hochziehen. Neuere (App noch alt) nicht anfassen. Format 2 (0.8): K.liga und K.chronik kommen dazu, beides entsteht erst beim Schritt in die NBA (nba.js). Stände aus 0.7 laufen deshalb ohne Umbau weiter. */
function lade(txt){ if(!txt) return {K:null}; let d; try{ d=JSON.parse(txt); }catch(e){ return {K:null,kaputt:1}; } if(!d||!d.v) return {K:null,kaputt:1}; if(d.v>FORMAT) return {K:null,zuNeu:1}; if(d.v<3){ bewertungNeu(d); d.v=3; } if(d.liga) X.nba.lade(d); return {K:d}; }
Object.assign(X,{FORMAT,SPIELE,WERTE,START,PLAN,KW,gesamt,plan,gegner,miloPick,uhrKurz,neu,szene,antwort,weiter,start,vor,uhr,rest,params,OHNE,ohneAnteil,live,ereignis,verloren,abschnitt,los,minuten,rolle,siege,schnitt,prognose,lade,NOTE,ich,folgen,plusWert,box0});
G.KARRIERE=X; if(node){ module.exports=X; require('./nba.js'); require('./liga.js'); require('./umfeld.js'); require('./geld.js'); require('./ruhm.js'); require('./trade.js'); require('./platz.js'); require('./schuh.js'); require('./angebote.js'); require('./block.js'); }
})(typeof window!=='undefined'?window:globalThis);
