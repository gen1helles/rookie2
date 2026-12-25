'use strict';
/* Rhythmus der Saison (NBA), ohne Grafik: Topspiele und Pokal je Block, Blockziel, Schonen, höchstens eine Unterbrechung zwischen zwei Spielen. Erweitert nba.js. Bildschirme: block_ui.js.
   L.pokal = {hf, f}: Halbfinale und Finale, 1 gewonnen, 0 verloren. L.pokAn: Pokalspiel (Spiel ab 0), das schon angekündigt ist. Pokalspiele stehen im Spielplan (plan[].top), zählen auch für die Tabelle und ersetzen ein Topspiel.
   L.bz = {b, wahl:[{art, n, st, lohn:[Art, Betrag]}], an, start}: Ziele für Block b, an = gewähltes. start = Stand zu Blockbeginn. L.bzE = {ok, text, lohn}: wie der letzte Block ausging. L.schon: geschonte Spiele. L.unt: nach diesem Spiel gab es schon eine Unterbrechung. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, A=X.nba, LW=A.LW;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)], misch=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]), z1=v=>v.toFixed(1).replace('.',',');
/* ---------- Stellwerte ---------- */
const BW={
 slot:[[0,3],[6,8],[11,13],[16,19]],                       // Plätze der zwei Topspiele je Block (Spiel ab 0). So liegen nie mehr als zwei gewöhnliche Spiele hintereinander
 pokal:[500,3000], ernst:{r:[4,7],lvl:[.03,.06]},           // Preisgeld für Halbfinale und Finale in Tausend Dollar; so viel stärker spielt der Gegner dort
 schon:{max:3,en:20,coach:[-3,-5,-7],ab:80},                // Spiele je Saison, Energie, Vertrauen beim ersten, zweiten, dritten Mal; angeboten unter so viel Energie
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
const phi=x=>1/(1+Math.exp(-1.7*x));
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
function waehle(K,i){ const L=K.liga,B=L.bz; if(!B||B.an!=null||!B.wahl[i]) return; B.start={sp:L.spiele.length,s:L.st[L.team][0],aus:L.aus,schon:L.schon||0}; for(const k of ['pkt','a','r','t3','def']) B.start[k]=box(L,k); B.an=i; A.weiter(K); }
/* Stand des laufenden Ziels. Wer verletzt fehlt, muss in Statistiken entsprechend weniger schaffen, geschonte Spiele zählen nicht als Verletzung. */
function stand(K){ const L=K.liga,B=L.bz; if(!B||B.b!==L.block||B.an==null||L.po) return null; const z=B.wahl[B.an],q=ART[z.art],weg=L.aus-B.start.aus-((L.schon||0)-B.start.schon),n=q.summe?Math.max(1,Math.ceil(z.n*(LW.block-weg)/LW.block)):z.n,ist=q.ist(K); return {ist,n,ok:q.hoch?ist<=n:ist>=n,ja:!!q.ja,art:z.art,text:q.text(n,z),lohn:z.lohn}; }
const zielText=z=>ART[z.art].text(z.n,z);
function belohne(K,[k,v]){ const L=K.liga; if(k==='geld') K.geld+=v; else if(k==='en') A.energie(L,v); else if(k==='wert'){ const f=A.fokusse(K)[0]; X.plusWert(K,f,Math.min(v,A.luft(K,f))); } else K[k]=clamp(K[k]+v,0,100); }
/* Am Ende des Blocks, nach dem Rollencheck */
function auswerten(K){ const L=K.liga,s=stand(K); L.bzE=s?{ok:s.ok?1:0,art:s.art,st:L.bz.wahl[L.bz.an].st,text:s.text,lohn:s.lohn}:null; if(s&&s.ok) belohne(K,s.lohn); }

/* Stände vor 0.10.5: Steht ein Block erst bevor, bekommt er schon die neuen Topspiele. Ein laufender Block bleibt, wie er ist. */
function lade(K){ const L=K.liga; if(L.vorb==null&&L.r&&!L.po&&K.phase!=='spiel'&&L.nr===L.block*LW.block&&L.nr<LW.spiele) topspiele(L,L.block);
 if(K.phase==='nba'&&pokalOffen(K)){ L.pokAn=L.nr; K.phase='pokal'; } } // Stände vor 0.11.1, die schon vor dem Pokalspiel stehen

X.bl={mitten,lade,BW,ART,topspiele,pokal,pokalSpiel,pokalOffen,pokalPlan,frei,stoere,darfSchonen,schonCoach,schone,ziele,schritt,waehle,stand,zielText,auswerten};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
