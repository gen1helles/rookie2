'use strict';
/* Rhythmus der Saison (NBA), ohne Grafik: Topspiele und Pokal je Block, Blockziel, Schonen, höchstens eine Unterbrechung zwischen zwei Spielen. Erweitert nba.js. Bildschirme: block_ui.js.
   L.pokal = {hf, f}: Halbfinale und Finale, 1 gewonnen, 0 verloren. L.pokAn: Pokalspiel (Spiel ab 0), das schon angekündigt ist. Pokalspiele stehen im Spielplan (plan[].top), zählen auch für die Tabelle und ersetzen ein Topspiel.
   L.bz = {b, wahl:[{art, n, st, lohn:[Art, Betrag]}], an, start}: Ziele für Block b, an = gewähltes. start = Stand zu Blockbeginn. L.bzE = {ok, text, lohn}: wie der letzte Block ausging. L.schon: geschonte Spiele. K.kurz: kürzere Saison an. L.auto: Spiele (ab 0) dieses Blocks, die im Zeitraffer laufen. L.raf: [[Gegner, m, g, Punkte, Neues], ...] seit dem letzten selbst gespielten Spiel. L.unt: nach diesem Spiel gab es schon eine Unterbrechung. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, A=X.nba, LW=A.LW;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)], misch=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]), z1=v=>v.toFixed(1).replace('.',',');
/* ---------- Stellwerte ---------- */
const BW={
 slot:[[0,3],[6,8],[11,13],[16,19]],                       // Plätze der zwei Topspiele je Block (Spiel ab 0). So liegen nie mehr als zwei gewöhnliche Spiele hintereinander
 pokal:[500,3000], ernst:{r:[4,7],lvl:[.03,.06]},           // Preisgeld für Halbfinale und Finale in Tausend Dollar; so viel stärker spielt der Gegner dort
 schon:{max:3,en:20,coach:[-3,-5,-7],ab:80},                // Spiele je Saison, Energie, Vertrauen beim ersten, zweiten, dritten Mal; angeboten unter so viel Energie
 kurz:{ab:8,selbst:3,alt:3,fest:6,merkt:30,streu:.2,note:.5},       // kürzere Saison: ab dieser Saison, so viele Spiele je Block spielt man selbst; so viele Spiele zählt die Schätzung aus der letzten Saison, so viele eigene merkt sie sich (K.eig); Streuung von Statistik und Bewertung
 stat:[.85,1.05,1.3], sieg:[-.6,.3,1.2], gut:7.5,           // Blockziel leicht / mittel / schwer: Anteil am erwarteten Wert; Siege über der Erwartung; ab dieser Bewertung zählt ein Spiel
 basis:{Bank:{pkt:7,a:2,r:2,t3:.8,def:.8},Starter:{pkt:13,a:3.5,r:3,t3:1.4,def:1.2},Star:{pkt:21,a:5.5,r:5,t3:2,def:1.6}}, probe:3, // Schnitt je Rolle, zählt wie so viele Spiele
 lohn:{geld:[.02,.04,.08],coach:[3,5,8],team:[3,5,8],image:[1,2,4],en:[15,25,40],wert:[.3,.6,1]}}; // geld: Anteil am Jahresgehalt

/* ---------- Topspiele und Pokal ----------
   Läuft nach dem letzten Spiel des Blocks davor, damit Szenen den nächsten Gegner kennen. Getauscht werden ganze Runden innerhalb des Blocks, der Spielplan aller Teams bleibt also gültig. */
function topspiele(L,b){ const von=b*LW.block,I=[...Array(LW.block)].map((_,i)=>von+i),P=L.plan,[s1,s2]=BW.slot[b],T=A.tabelle(L,A.team(L.team).conf),ich=T.findIndex(t=>t.id===L.team),m=L.milo.team; L.vorb=b; for(const i of I) delete P[i].top;
 const stern=g=>A.team(g).star.s, eng=g=>{ const r=T.findIndex(t=>t.id===g),d=Math.abs(r-ich); return b>1&&r>=0&&d<4?60-d*8:0; }, neu=g=>(A.team(g).star||{}).neu, gew=g=>g===L.ex?102:g===m?101:neu(g)?100:Math.max(eng(g),stern(g)>=9?30+stern(g):stern(g)), art=g=>g===L.ex?'Ex-Verein':g===m?'Rivale':neu(g)?'Duell':eng(g)>Math.max(stern(g),stern(g)>=9?30+stern(g):0)?'Tabellenkampf':stern(g)>=9?'Superstar':'Topspiel';
 const setze=(g,s,a)=>{ const i=I.find(i=>P[i].g===g); if(i!==s){ [L.runden[i],L.runden[s]]=[L.runden[s],L.runden[i]]; [P[i],P[s]]=[P[s],P[i]]; } P[s].top=a; }, rest=(...w)=>I.map(i=>P[i].g).filter(g=>!w.includes(g)).sort((x,y)=>gew(y)-gew(x)), gut=g=>g===m&&L.st[m][0]>=L.st[m][1],stark=(...w)=>rest(...w).sort((x,y)=>gut(y)-gut(x)||(x===L.ex)-(y===L.ex)||L.r[y]-L.r[x])[0];
 if(b===0){ P[0].top=P[0].g===L.ex?'Ex-Verein':'Auftakt'; const g=rest(P[0].g)[0]; setze(g,s2,art(g)); }
 else if(b===1){ L.pokal={}; const R=rest(),w=R.includes(m)?m:R[0]===L.ex?R[0]:[...R].sort((x,y)=>stern(y)-stern(x))[0], h=R.includes(L.ex)&&w!==L.ex?L.ex:stark(w); setze(w,s2,'Weihnachten'); setze(h,s1,'Pokal-Halbfinale'); }
 else if(b===2&&L.pokal&&L.pokal.hf){ const f=stark(); setze(f,s2,'Pokalfinale'); const g=rest(f)[0]; setze(g,s1,art(g)); }
 else { const [g,h]=rest(); setze(g,s2,art(g)); setze(h,s1,art(h)); } }
/* Trade mitten im Block: Gespielte Runden dürfen nicht mehr getauscht werden. Die großen Tage bleiben, wo sie waren, dazu kommt das alte Team. top = bisherige Namen */
function mitten(L,top){ for(let i=L.nr;i<(L.block+1)*LW.block;i++){ const g=L.plan[i].g,t=/^Pokal|^Weihn/.test(top[i]||'')?top[i]:g===L.ex?'Ex-Verein':g===L.milo.team?'Rivale':A.team(g).star.neu?'Duell':top[i]?A.team(g).star.s>=9?'Superstar':'Topspiel':''; if(t) L.plan[i].top=t; } }
/* Aus runde() in nba.js, auch wenn man selbst nicht gespielt hat */
function pokal(K,top,sieg){ const L=K.liga,hf=top==='Pokal-Halbfinale'; if(!hf&&top!=='Pokalfinale'||!L.pokal) return; L.pokal[hf?'hf':'f']=sieg?1:0; if(!sieg) return; K.geld+=BW.pokal[hf?0:1]; if(hf) A.moment(K,'pokal','Ins Pokalfinale eingezogen'); else X.ruhm.gewinne(K,'pokal'); }

/* Ist das nächste Spiel im Pokal? */
const pokalSpiel=K=>{ const L=K.liga; return !L.po&&L.nr<LW.spiele&&/^Pokal/.test(L.plan[L.nr].top||''); };
/* Vor einem Pokalspiel kommt einmal der goldene Bildschirm (Phase pokal) */
const pokalOffen=K=>!!K.liga.los&&pokalSpiel(K)&&K.liga.pokAn!==K.liga.nr;
/* Das nächste Pokalspiel, solange es noch vor einem liegt und nicht gerade ansteht: {top, sp: Nummer des Spiels}, sonst null */
function pokalPlan(K){ const L=K.liga,P=L.pokal; if(L.po||pokalSpiel(K)) return null; const top=P&&P.hf?'Pokalfinale':'Pokal-Halbfinale',b=P&&P.hf?2:1; if(P&&(P.f!=null||P.hf===0)||!P&&L.nr>LW.block) return null; const i=L.plan.findIndex(p=>p.top===top),sp=(i<0?BW.slot[b][b-1]:i)+1; return sp>L.nr?{top,sp}:null; }

/* ---------- Rhythmus ----------
   Zwischen zwei Spielen gibt es höchstens eine Unterbrechung: Szene, Interview, Verletzung, Angebot, Markenzeichen, Auszeichnung, geschontes Spiel. Was warten kann, fragt frei() und kommt sonst nach dem nächsten Spiel. Nach einem Block ist die Pause selbst die Unterbrechung. */
const stelle=L=>L.po?'p'+L.spiele.length:L.nr, frei=K=>{ const L=K.liga; return L.unt!==stelle(L)&&!pokalOffen(K)&&(!!L.po||L.nr===0||L.nr%LW.block>0); }, stoere=K=>{ const L=K.liga; if(L.los) L.unt=stelle(L); };

/* ---------- Schonen ---------- nur Alltagsspiele */
const darfSchonen=K=>{ const L=K.liga; return !L.po&&!!L.los&&L.nr<LW.spiele&&!L.plan[L.nr].top&&L.wahl<=0&&(L.schon||0)<BW.schon.max+(X.hd.hat(K,'schon')?X.hd.HW.schon[0]:0)&&L.en<BW.schon.ab; }, schonCoach=K=>BW.schon.coach[Math.min(K.liga.schon||0,2)];
function schone(K){ const L=K.liga,W=[],v=L.verl; if(!darfSchonen(K)) return; const p=A.plan(K),[m,g]=A.simuliere(L,L.team,p.g),c=schonCoach(K); X.lg.merken(K); L.schon=(L.schon||0)+1; L.aus++; X.um.aender(K,W,'coach',c,'geschont'); X.um.loese(K,W,m>g,null); if(v&&v.hurt&&--v.rest<=0) L.verl=null;
 A.energie(L,BW.schon.en); A.runde(K,m,g,null); A.nachRunde(K); L.pause={spiele:[[p.g,m,g]],rest:0,schon:1,warum:W}; K.phase='pause'; L.pauseNr=L.nr; K.szenen=[]; stoere(K); }

/* ---------- Kürzere Saison ----------
   Ab Saison 8 kann man nur die wichtigen Spiele selbst spielen: beide Topspiele je Block und das schwerste übrige, zusammen 12 von 20, dazu alle Playoffs. In den anderen steht man auch auf dem Feld, sie laufen aber im Zeitraffer. Damit daraus kein Nachteil wird, gewinnt man sie genauso oft, wie man selbst gewinnt (K.eig), und sie bringen die eigene Statistik im Schnitt. Kein Rekord, keine Energie, keine Verletzung. */
const darfKurz=K=>K.liga.jahr>=X.starts.kurz(K)&&!X.oly.an(K), phi=x=>1/(1+Math.exp(-1.7*x));
const istAuto=(L,i)=>!L.po&&!!L.auto&&L.auto.includes(i)&&!!L.plan[i]&&!L.plan[i].top;
/* Das nächste Spiel, das man selbst spielt */
const naechstes=L=>{ let i=L.nr; while(istAuto(L,i)) i++; return i; };
/* Welche Spiele des Blocks laufen im Zeitraffer? Steht fest, sobald das Blockziel gewählt ist */
function teile(K){ const L=K.liga,von=L.block*LW.block; L.auto=[]; if(!K.kurz||!darfKurz(K)) return; const Q=[...Array(LW.block)].map((_,i)=>von+i).filter(i=>!L.plan[i].top), w=i=>{ const g=L.plan[i].g; return (X.trade.istEx(K,g)||g===L.milo.team||A.team(g).star.neu?100:0)+L.r[g]+A.team(g).star.s; }; L.auto=Q.sort((a,b)=>w(b)-w(a)).slice(Math.max(0,BW.kurz.selbst-LW.block+Q.length)).sort((a,b)=>a-b); }
const stelleUm=(K,an)=>{ if(darfKurz(K)) K.kurz=an?1:0; };
/* Vorsprung auf dem Papier, in Einheiten von phi. Ein selbst gespieltes Spiel merken: [Vorsprung, gewonnen] */
const papier=p=>(p.ich-p.r)*LW.abstand/LW.zufall, eigen=(K,p,sieg)=>{ if(K.liga.po) return; (K.eig=K.eig||[]).push([Math.round(papier(p)*100)/100,sieg?1:0]); if(K.eig.length>BW.kurz.merkt) K.eig.shift(); };
/* Wie viel besser oder schlechter als auf dem Papier spielt man? Aus den eigenen Spielen, solange es wenige sind auch aus der Bilanz der letzten Saisons */
function plus(K){ const L=K.liga,S=A.chronik(K).saisons.slice(-2),x0=L.plan.reduce((s,q)=>s+(L.r[L.team]+A.beitrag(K)-L.r[q.g])*LW.abstand/LW.zufall,0)/L.plan.length,q=clamp((S.reduce((s,e)=>s+e.s,0)+1)/(S.reduce((s,e)=>s+e.s+e.n,0)+2),.1,.95),v0=Math.log(q/(1-q))/1.7-x0; let v=v0;
 for(let n=0;n<25;n++){ let g=0,h=0; for(const [x,w] of K.eig||[]){ const p=phi(x+v); g+=w-p; h+=1.7*p*(1-p); } const p=phi(x0+v),f=BW.kurz.fest,p0=phi(x0+v0); g+=f*(p0-p); h+=f*1.7*p*(1-p); v+=clamp(g/Math.max(h,.05),-.5,.5); } return clamp(v,-2.5,2.5); }
const norm=()=>{ let u=0; for(let i=0;i<6;i++) u+=Math.random(); return (u-3)/.707; }, rund=v=>Math.floor(v+Math.random());
/* Die eigene Statistik im Schnitt der selbst gespielten Spiele (dazu die letzte Saison wie drei Spiele), leicht gestreut, nie über dem Rekord */
function statistik(K){ const L=K.liga,C=A.chronik(K),R=L.rafS||{sp:0,note:0,min:0,box:{}},v=C.saisons[C.saisons.length-1],alt=v&&v.sum.sp?BW.kurz.alt/v.sum.sp:0,n=L.sum.sp-R.sp+(alt?BW.kurz.alt:0),B=BW.basis[L.rolle],b=X.box0(),je=k=>n?((L.sum.box[k]||0)-(R.box[k]||0)+(alt?(v.sum.box[k]||0)*alt:0))/n:({w:B.pkt*.8,t:B.pkt*.4,w3:B.t3*2.5,t3:B.t3,a:B.a,r:B.r}[k]||0), von=(q)=>n?(L.sum[q]-R[q]+(alt?v.sum[q]*alt:0))/n:q==='note'?6.5:30;
 const max=k=>C.rekorde[k]?C.rekorde[k].v:1e3; for(let i=0,f=1+norm()*BW.kurz.streu;i<20;i++,f*=.93){ f=clamp(f,.3,1.7); const z=k=>rund(je(k)*f*(1+norm()*.12)); b.w3=Math.max(0,z('w3')); b.t3=Math.min(b.w3,max('t3'),rund(b.w3*je('t3')/Math.max(.01,je('w3')))); const w2=Math.max(0,rund((je('w')-je('w3'))*f)),t2=Math.min(w2,rund(w2*(je('t')-je('t3'))/Math.max(.01,je('w')-je('w3')))); b.w=b.w3+w2; b.t=b.t3+t2; b.fw=Math.max(0,z('fw')); b.ft=Math.min(b.fw,rund(b.fw*je('ft')/Math.max(.01,je('fw')))); b.pkt=2*t2+3*b.t3+b.ft; if(b.pkt<=max('pkt')) break; }
 for(const k of ['a','r','s','b','k','d','to','f']) b[k]=Math.max(0,Math.min(max(k),rund(je(k)*(1+norm()*BW.kurz.streu*1.5)))); b.d=Math.min(b.d,b.t-b.t3); b.f=Math.min(b.f,4); return {box:b,note:Math.round(clamp(von('note')+norm()*BW.kurz.note,3,9.8)*10)/10,min:Math.round(von('min'))}; }
/* Ein Spiel im Zeitraffer. Danach geht es mit weiter() von selbst weiter */
function raffe(K){ const L=K.liga,p=A.plan(K),frei0=frei(K),q=papier(p)+plus(K),sieg=Math.random()<phi(q),s=statistik(K),v=L.verl; let d=0; for(let i=0;i<60&&(!d||d>0!==sieg);i++) d=Math.round(q*LW.zufall+norm()*LW.zufall); if(!d||d>0!==sieg) d=sieg?3:-3;
 let m=Math.round((214+norm()*14+d)/2); m=Math.max(m,Math.round(s.box.pkt*1.3+s.box.a*1.5)); const g=m-d, R=L.rafS=L.rafS||{sp:0,min:0,note:0,box:X.box0()},C=A.chronik(K),neu=[],mods=L.mods;
 for(const z of [L.sum,C.summe.liga,R]) A.dazu(z,s.box,s.min,s.note); X.we.nachSpiel(K,s.note,sieg); { const t=X.leg.nachSpiel(K),u=X.ruhm.meilen(K,s.box),e=X.abschied.geschenk(K,p.g); if(t) neu.push(t); if(u) neu.push(u+'!'); if(e) neu.push(e); }
 const n=L.erw.n; A.wachse(K,{nutz:{}},n?LW.schnitt[1]+L.erw.s/n:LW.schnitt[1]+.5); L.spiele.push([p.g,m,g,0,s.note,s.box.pkt,s.box.a,s.box.r,s.box.s,0,0,1]); (L.raf=L.raf||[]).push([p.g,m,g,s.box.pkt,...(neu.length?[neu[0]]:[])]);
 A.runde(K,m,g,null); L.mods=mods; if(v&&v.hurt&&--v.rest<=0) L.verl=null; A.nachRunde(K); if(!frei0) stoere(K); else if(!K.szenen.length&&!K.er&&!K.angebot&&!(L.ehrNeu&&L.ehrNeu.length)&&L.nr%LW.block) K.szenen=A.szenen(K,'spiel'); }

/* ---------- Blockziel ---------- */
const box=(L,k)=>k==='def'?L.sum.box.s+L.sum.box.b:L.sum.box[k], seit=(L,k)=>box(L,k)-L.bz.start[k], imBlock=L=>L.spiele.slice(L.bz.start.sp).filter(q=>!q[10]), summe=(k,e,m)=>({summe:1,ist:K=>seit(K.liga,k),text:n=>n+' '+(n===1?e:m)});
const ART={
 siege:{ist:K=>K.liga.st[K.liga.team][0]-K.liga.bz.start.s,text:n=>n+(n>1?' Siege':' Sieg')},
 pkt:summe('pkt','Punkt','Punkte'),a:summe('a','Assist','Assists'),r:summe('r','Rebound','Rebounds'),t3:summe('t3','Dreier','Dreier'),def:summe('def','Steal oder Block','Steals und Blocks'),
 gut:{summe:1,ist:K=>imBlock(K.liga).filter(q=>q[4]>=BW.gut).length,text:n=>n+'× Bewertung '+z1(BW.gut)},
 top:{ist:K=>imBlock(K.liga).filter(q=>q[9]&&q[1]>q[2]).length,text:n=>n>1?'Beide Topspiele gewinnen':'1 Topspiel gewinnen'},
 coach:{ist:K=>Math.round(K.coach),text:n=>'Coach auf '+n},
 en:{ist:K=>Math.round(K.liga.en),text:n=>'Energie '+n+' am Blockende'},
 platz:{hoch:1,ist:K=>A.platz(K.liga),text:n=>n>1?'Platz '+n+' oder besser':'Platz 1'},
 rolle:{ja:1,ist:K=>K.liga.rolle===K.liga.bz.wahl[K.liga.bz.an].rolle?1:0,text:(n,z)=>z.rolle==='Star'?'Star werden':'Starter werden'},
 hf:{ja:1,ist:K=>K.liga.pokal&&K.liga.pokal.hf?1:0,text:()=>'Ins Pokalfinale'},
 f:{ja:1,ist:K=>K.liga.pokal&&K.liga.pokal.f?1:0,text:()=>'Pokal gewinnen'}};
/* Ein Ziel dieser Art in Schwierigkeit st (0 bis 2), null = passt nicht */
function ziel(K,art,st){ const L=K.liga,b=L.block,R=BW.basis[L.rolle],nr=L.sum.sp,Z=n=>({art,n,st}), je=k=>(R[k]*BW.probe+box(L,k))/(BW.probe+nr);
 switch(art){
  case 'pkt': case 'a': case 'r': case 't3': case 'def': { const n=Math.round(je(art)*LW.block*BW.stat[st]); return n<2?null:Z(n); }
  case 'siege': { const ich=L.r[L.team]+A.beitrag(K),e=L.plan.slice(b*LW.block,(b+1)*LW.block).reduce((s,p)=>s+phi((ich-L.r[p.g])*LW.abstand/LW.zufall),0); return Z(clamp(Math.round(e+BW.sieg[st]),1+(st>1),5)); }
  case 'gut': { const p=(L.spiele.filter(q=>q[4]>=BW.gut).length+1)/(L.spiele.length+4); return Z(clamp(Math.round(p*5+[0,.7,1.6][st]),1+(st>1),4)); }
  case 'top': return st?st>1?Z(2):null:Z(1);
  case 'coach': { const n=Math.round(K.coach)+[1,3,6][st]; return n>92?null:Z(n); }
  case 'en': return st>1?null:Z([50,65][st]);
  case 'platz': { const p=A.platz(L),n=p-[0,1,3][st]; return b<1||n<1||n>12?null:Z(n); }
  case 'rolle': { const h={Bank:'Starter',Starter:'Star'}[L.rolle]; if(!h||st<1) return null; const d=A.braucht(L,h)-X.gesamt(K.werte); return d>(st>1?2.5:1)||st===1&&K.coach<LW.rolle[h][1]?null:{...Z(1),rolle:h}; }
  case 'hf': return b===1&&st===1?Z(1):null;
  case 'f': return b===2&&st===1&&L.pokal&&L.pokal.hf?Z(1):null; } }
/* Drei Ziele, leicht bis schwer, jedes mit anderer Art und anderer Belohnung. Was zum Block passt, kommt zuerst: Rolle, Pokal, Pokalfinale, Playoffs. */
function ziele(K){ const L=K.liga,b=L.block,W=[],erst=[['rolle','coach'],['hf'],['f'],['platz']][b], lohn=misch(['geld','coach','team','image','en','wert'].filter(k=>!(k==='coach'&&K.coach>88||k==='team'&&K.team>88||k==='image'&&K.image>88||k==='wert'&&X.gesamt(K.werte)>=LW.gipfel[1])));
 const Q=misch(['siege','pkt','a','r','t3','def','gut','top','coach','en','platz']), da=art=>W.some(z=>z&&z.art===art); let fest=0; for(const art of erst) for(const st of misch([0,1,2])){ if(fest||W[st]) continue; const z=ziel(K,art,st); if(z){ W[st]=z; fest=1; } }
 for(let st=0;st<3;st++) if(!W[st]) for(const art of Q){ if(da(art)) continue; const z=ziel(K,art,st); if(z){ W[st]=z; break; } }
 for(const z of W){ const i=lohn.findIndex(k=>k!==z.art),k=lohn.splice(i,1)[0]; z.lohn=[k,k==='geld'?Math.max(100,Math.round(K.vertrag.gehalt*BW.lohn.geld[z.st]/50)*50):BW.lohn[k][z.st]]; } return W; }
/* Vor dem ersten Spiel eines Blocks: true = es ist noch ein Ziel zu wählen */
function schritt(K){ const L=K.liga; if(L.po||L.nr!==L.block*LW.block||L.nr>=LW.spiele) return false; if(!L.bz||L.bz.b!==L.block) L.bz={b:L.block,wahl:ziele(K),an:null}; if(L.bz.an!=null) return false; K.phase='ziel'; return true; }
function waehle(K,i){ const L=K.liga,B=L.bz; if(!B||B.an!=null||!B.wahl[i]) return; B.start={sp:L.spiele.length,s:L.st[L.team][0],aus:L.aus,schon:L.schon||0}; for(const k of ['pkt','a','r','t3','def']) B.start[k]=box(L,k); B.an=i; teile(K); A.weiter(K); }
/* Stand des laufenden Ziels. Wer verletzt fehlt, muss in Statistiken entsprechend weniger schaffen, geschonte Spiele zählen nicht als Verletzung. */
function stand(K){ const L=K.liga,B=L.bz; if(!B||B.b!==L.block||B.an==null||L.po) return null; const z=B.wahl[B.an],q=ART[z.art],weg=L.aus-B.start.aus-((L.schon||0)-B.start.schon),n=q.summe?Math.max(1,Math.ceil(z.n*(LW.block-weg)/LW.block)):z.n,ist=q.ist(K); return {ist,n,ok:q.hoch?ist<=n:ist>=n,ja:!!q.ja,art:z.art,text:q.text(n,z),lohn:z.lohn}; }
const zielText=z=>ART[z.art].text(z.n,z);
function belohne(K,[k,v]){ const L=K.liga; if(k==='geld') K.geld+=v; else if(k==='en') A.energie(L,v); else if(k==='wert'){ const f=A.fokusse(K)[0]; X.plusWert(K,f,Math.min(v,A.luft(K,f))); } else K[k]=clamp(K[k]+v,0,100); }
/* Am Ende des Blocks, nach dem Rollencheck */
function auswerten(K){ const L=K.liga,s=stand(K); L.bzE=s?{ok:s.ok?1:0,art:s.art,st:L.bz.wahl[L.bz.an].st,text:s.text,lohn:s.lohn}:null; if(s&&s.ok) belohne(K,s.lohn); }

/* Stände vor 0.10.5: Steht ein Block erst bevor, bekommt er schon die neuen Topspiele. Ein laufender Block bleibt, wie er ist. */
function lade(K){ const L=K.liga; if(L.vorb==null&&L.r&&!L.po&&K.phase!=='spiel'&&L.nr===L.block*LW.block&&L.nr<LW.spiele) topspiele(L,L.block);
 if(K.phase==='nba'&&pokalOffen(K)){ L.pokAn=L.nr; K.phase='pokal'; } } // Stände vor 0.11.1, die schon vor dem Pokalspiel stehen

X.bl={darfKurz,istAuto,naechstes,teile,stelleUm,eigen,plus,statistik,raffe,mitten,lade,BW,ART,topspiele,pokal,pokalSpiel,pokalOffen,pokalPlan,frei,stoere,darfSchonen,schonCoach,schone,ziele,schritt,waehle,stand,zielText,auswerten};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
