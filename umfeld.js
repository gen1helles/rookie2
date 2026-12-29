'use strict';
/* Neben dem Feld (NBA), ohne Grafik: Beziehungen, Coach-Auftrag, Interviews, Versprechen, Sponsoren, Rivale. Texte der Interviews stehen in interviews.js.
   K.coach, K.team, K.image: 0 bis 100. K.milo: -50 (Feindschaft) bis 50 (Respekt). K.geld: Konto in Tausend Dollar. K.spons: laufende Verträge. K.vers: offenes Versprechen. S.auf: Auftrag des laufenden Spiels.
   Jede Änderung nach einem Spiel ist eine ganze Zahl mit Grund und landet in K.bericht.warum. Es gibt keine versteckten Abzüge. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, A=X.nba;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, pick=a=>a[Math.floor(Math.random()*a.length)], k1=v=>v.toFixed(1).replace('.',',');
/* ---------- Stellwerte ---------- */
const UM={
 auftrag:[3,-2], versprechen:8,                       // Coach bei erfüllt / verfehlt; Image bei gehalten, sonst abgezogen
 coach:[.5,-1.6],                                     // Vertrauen aus der Leistung: Faktor und Grundwert
 pass:{Bank:[1,3],Starter:[3,5],Star:[4,7]}, abend:[4,2,1], // Assists: darunter murrt das Team, ab hier freut es sich; „Zeit mit dem Team“ bei Teamwert unter 65, unter 85, darüber
 spiel:40, block:40, blind:.02, blindMax:.4,          // Teamwert 50 ± so viel = volle Wirkung auf Pässe und Blöcke; je Punkt unter 50 wird man so viel öfter übersehen
 rivale:{feind:-10,freund:10,eng:6,klar:15,haerte:.003}, // Schwellen wie in story_nba.js; knappes und klares Duell; so viel stärker spielt er je Punkt Feindschaft
 interview:{saison:5,po:2,abstand:2,chance:.4,vor:.15,allg:.5,sperre:2}, // höchstens je Saison, dazu in den Playoffs; Spiele dazwischen; Chance ohne großen Anlass, auch vor einem wartenden Ereignis; so oft kommt eine allgemeine Frage vor der zum Spiel; Saisons Pause je Frage
 sponsor:{ab:35,klasse:[0,55,70],geld:[[500,1000],[1500,3000],[3500,5000]],chance:.7,mehr:1.2,deckel:1.4,hoch:1.08}, // ab diesem Image; Image je Klasse; Tausend Dollar je Saison; Aufschlag bei Verlängerung; höchstens so viel mal das beste Angebot der Klasse; so viel mehr als dein Schnitt wird verlangt. Zwei Verträge zusammen bringen 1 bis 10 Mio. (Vorschlag Lukas)
 sommer:.15};

/* ---------- Beziehungen ---------- */
const GRENZE={coach:[0,100],team:[0,100],image:[0,100],milo:[-50,50]}, NAME={coach:'Coach',team:'Team',image:'Image',milo:N.RIVALE.kurz};
/* R sammelt Zeilen [Wert, Summe, [[Änderung, Grund], ...]]. immer: auch zeigen, wenn der Wert schon am Anschlag ist */
function aender(K,R,k,d,grund,immer){ const a=K[k]; K[k]=clamp(a+d,...GRENZE[k]); d=Math.round(K[k]-a); if(!d&&!immer) return; let z=R.find(q=>q[0]===k); if(!z) R.push(z=[k,0,[]]); z[1]+=d; z[2].push([d,grund]); }
/* Was das Team für dich tut: spiel = wie gern sie dir den Ball geben, block = wie gut die Blöcke stehen (beide -1..1, in sim.js) */
const wir=K=>({spiel:clamp((K.team-50)/UM.spiel,-1,1),block:clamp((K.team-50)/UM.block,-1,1)});
const uebersehen=(K,p)=>Math.min(UM.blindMax,p*clamp(1+(50-K.team)*UM.blind,.3,2));
const abend=K=>UM.abend[K.team<65?0:K.team<85?1:2];
const haerte=K=>clamp(-K.milo*UM.rivale.haerte,-.06,.12);

/* ---------- Coach-Auftrag ----------
   Es zählt nur, was man in den selbst gespielten Angriffen macht (S.zahl, S.akt), nie die hochgerechnete Statistik. Die Art wechselt: Die letzten drei kommen nicht dran (L.aufAlt). Quoten der Testspieler: node dev/nba_test.js; die Testspieler kennen den Auftrag nicht, Menschen schaffen also mehr. */
const vz=(S,...k)=>k.reduce((s,q)=>s+(S.zahl[q]||0),0), AUF={
 mann:{hoch:1,ist:S=>vz(S,'meiner'),n:(K,p)=>p.top?1:0,kurz:n=>n?'Höchstens 1 Treffer von deinem Mann':'Kein Treffer von deinem Mann',rede:(n,p)=>(p.milo?N.RIVALE.name:p.star.name)+' ist heute deine Aufgabe. '+(n?'Höchstens ein':'Kein')+' Treffer, wenn du ihn deckst.'},
 dicht:{hoch:1,ist:S=>vz(S,'meiner','andere'),n:(K,p)=>p.top?2:1,kurz:n=>'Höchstens '+n+' Treffer für sie, wenn du spielst',rede:n=>'Hinten will ich heute Ruhe. Höchstens '+(n>1?'zwei':'ein')+' Treffer für sie, solange du auf dem Feld bist.'},
 pass:{ist:S=>vz(S,'assist'),n:(K,p)=>p.top?2:1,kurz:n=>n+(n>1?' Assists':' Assist'),rede:n=>'Such heute deine Mitspieler. Ich möchte '+(n>1?'zwei Assists':'einen Assist')+' von dir sehen.'},
 reb:{ist:S=>vz(S,'reb','oreb'),n:()=>1,kurz:n=>n+(n>1?' Rebounds':' Rebound'),rede:n=>'Wir brauchen dich beim Rebound. Hol uns mindestens einen.'},
 steal:{ist:S=>vz(S,'steal'),n:()=>1,kurz:n=>n+(n>1?' Steals':' Steal'),rede:n=>'Sie sind leichtsinnig mit dem Ball. Klau ihn mindestens einmal.'},
 nah:{ist:S=>S.akt.nah,n:(K,p)=>p.top&&K.liga.rolle!=='Bank'?3:2,kurz:n=>n+' Abschlüsse direkt am Korb',rede:n=>'Zieh heute zum Korb. Ich möchte '+n+' Abschlüsse direkt am Ring.'},
 drei:{ist:S=>S.akt.drei,n:(K,p)=>p.top?2:1,kurz:n=>n+' Dreier werfen',rede:n=>'Sie lassen außen viel Platz. Wirf mindestens '+(n>1?'zwei Dreier':'einen Dreier')+'.'},
 ball:{hoch:1,ist:S=>vz(S,'weg','uhr'),n:(K,p)=>p.top?1:0,kurz:n=>n?'Höchstens 1 Ballverlust':'Kein Ballverlust',rede:n=>'Pass heute gut auf den Ball auf. '+(n?'Höchstens ein':'Kein')+' Ballverlust, bitte.'},
 druck:{hoch:1,ist:S=>S.engW||0,n:(K,p)=>p.top?2:1,kurz:n=>'Höchstens '+n+(n>1?' Würfe':' Wurf')+' von außen unter Druck',rede:n=>'Von außen nur freie Würfe heute. Höchstens '+(n>1?'zwei':'einer')+' unter Druck.'}};
const STIL={wall:{drei:3},rain:{dicht:2},pick:{ball:2},fast:{dicht:2,ball:1},bull:{reb:3},hooks:{}};
function auftrag(K,S,p){ const W={mann:p.mi===0||p.milo?4:0,dicht:2,pass:3,reb:1,steal:1,nah:2,drei:1.5,ball:1,druck:2}, st=STIL[A.team(p.g).stil]||{}; for(const k in st) W[k]+=st[k]; const alt=K.liga.aufAlt||(K.liga.aufAlt=[]); for(const k of alt) delete W[k];
 let u=Math.random()*Object.values(W).reduce((a,b)=>a+b,0),art='pass'; for(const k in W) if(W[k]&&(u-=W[k])<0){ art=k; break; } const n=AUF[art].n(K,p); alt.push(art); if(alt.length>3) alt.shift(); S.auf={art,n}; return '„'+AUF[art].rede(n,p)+'“'; }
/* Stand des Auftrags: ok = im Moment erfüllt, text für die Karten im Spiel */
function aufStand(S){ const a=S&&S.auf; if(!a) return null; const q=AUF[a.art],ist=q.ist(S); return {ok:q.hoch?ist<=a.n:ist>=a.n,ist,n:a.n,hoch:!!q.hoch,kurz:q.kurz(a.n),text:q.kurz(a.n)+(q.hoch?' (bisher '+ist+')':' ('+ist+' geschafft)')}; }

/* ---------- Nach dem Abpfiff ---------- r = {sieg,note,alt,dc}, alt = Leistung auf der Skala, mit der hier gerechnet wird (NOTEN.coach in karriere.js), B = Bericht, gibt die Zeilen zurück */
function nachSpiel(K,S,r,p,o){ const R=[],b=S.box,L=K.liga,bank=L.rolle==='Bank',n=r.alt,feind=K.milo<=UM.rivale.feind,d=Math.abs(S.m-S.g);
 // Coach: Auftrag und Leistung. Je weiter oben, desto weniger bringt ein gutes Spiel, je weiter unten, desto weniger kostet ein schlechtes.
 const a=aufStand(S); if(a) aender(K,R,'coach',UM.auftrag[a.ok?0:1],a.ok?'Auftrag erfüllt':'Auftrag verfehlt',1);
 let c=(r.dc+UM.coach[1])*UM.coach[0]; c=Math.round(c*(c>0?clamp((100-K.coach)/50,0,1.2):clamp(K.coach/50,.3,1.2))); aender(K,R,'coach',c,c>0?n>=7.5?'starkes Spiel':n>=6?'gutes Spiel':r.sieg?'Sieg':'ordentliches Spiel':n<=5?'schwaches Spiel':r.sieg?'zu viele Fehler':'Niederlage');
 // Team: Pässe und Siege
 const [wenig,gut]=UM.pass[L.rolle]; if(b.a>=gut) aender(K,R,'team',K.team<60?2:K.team<85?1:0,'gute Pässe'); else if(b.a<wenig) aender(K,R,'team',-2,'kaum gepasst'); if((S.eng||0)>=Math.max(3,S.anz.off)) aender(K,R,'team',-2,'zu viele schwere Würfe');
 if(r.sieg){ if(K.team<65) aender(K,R,'team',1,'Sieg'); } else if(K.team>35) aender(K,R,'team',-1,'Niederlage');
 // Image: was die Leute sehen
 if(o.sw) aender(K,R,'image',2,'Siegwurf'); const top=p.top&&!p.milo&&!p.ex; let i=n>=8.5?2:n>=7.5?1:n<=4?-2:n<=5&&(top||K.image>=50)?-1:0; if(top&&i>0) i++; if(i>0&&bank) i--; if(i>0&&K.image>=65) i--; if(i>0&&K.image>=80) i--; aender(K,R,'image',i*X.er.bild(K),(i>0?'starkes Spiel':'schwaches Spiel')+(top?' vor großem Publikum':'')); if(o.rek&&K.image<65) aender(K,R,'image',1,'Karrierebestwert');
 if(p.milo){ aender(K,R,'image',r.sieg?feind?3:2:feind?-2:-1,(r.sieg?'Sieg':'Niederlage')+' gegen '+N.RIVALE.kurz); if(d<=UM.rivale.eng) aender(K,R,'milo',2,'enges Duell'); else if(d>=UM.rivale.klar) aender(K,R,'milo',-2,'klare Sache'); }
 if(p.ex) aender(K,R,'image',X.trade.TW.ex[r.sieg?'sieg':'nieder'],(r.sieg?'Sieg':'Niederlage')+' gegen dein altes Team');
 loese(K,R,r.sieg,b); return R.sort((x,y)=>Object.keys(NAME).indexOf(x[0])-Object.keys(NAME).indexOf(y[0])); }
/* Versprechen: gilt für das nächste Spiel. Ohne dich (b fehlt) zählt nur das Ergebnis, ein Punkteversprechen verfällt. */
function loese(K,R,sieg,b){ const v=K.vers; if(!v) return; K.vers=null; if(!b&&v.art!=='sieg') return; const ok=v.art==='sieg'?sieg:b.pkt>=v.n; K.versL=[ok?1:0,K.liga.jahr,K.liga.nr]; aender(K,R,'image',ok?UM.versprechen:-UM.versprechen,ok?'Versprechen gehalten':'Versprechen gebrochen',1); }
const versText=K=>K.vers?K.vers.art==='sieg'?'Du hast einen Sieg versprochen.':'Du hast '+K.vers.n+' Punkte versprochen.':'';
/* Saisonende: Image */
function saisonende(K,e){ const R=[]; if(e.titel) aender(K,R,'image',6,'Meister'); else if(e.finale) aender(K,R,'image',3,'Finale erreicht'); else if(!e.po) aender(K,R,'image',-2,'keine Playoffs'); if(!e.ziel.ok&&X.gd.hat(K,'extra','yacht')) aender(K,R,'image',X.gd.GW.yacht,'Yacht nach verfehltem Ziel'); return R; }

/* ---------- Interviews ----------
   fakten() liefert, was wirklich passiert ist. Jede Frage hat einen Anlass, den anlass() aus dem letzten Spiel ableitet. Große Anlässe kommen sicher, der Rest nur manchmal. */
const mehrz=(n,e,m)=>n+' '+(n===1?e:m);
function fakten(K){ const L=K.liga,C=K.chronik,b=K.bericht,t=A.team(L.team),P=L.po,I=P&&P.ich,F={her:K.her||'',jahr:L.jahr,nr:L.nr,alter:L.alter,rolle:L.rolle,ich:K.spieler.name,team:t.name,star:t.star.name,coach:t.coach,conf:t.conf==='O'?'Osten':'Westen',platz:A.platz(L),milo:K.milo,freund:K.milo>=UM.rivale.freund,feind:K.milo<=UM.rivale.feind,vertrag:K.vertrag,college:C.college,coachW:K.coach,teamW:K.team,image:K.image,sp:K.spons[0]||null,po:P};
 const s=L.sum; F.schnitt=s.sp?s.box.pkt/s.sp:0; F.schnittT=k1(F.schnitt); F.ziel=Math.max(8,Math.round(F.schnitt)+4); F.vor=C.saisons[C.saisons.length-1]||null; F.titel=C.saisons.filter(q=>q.titel).length;
 const D=C.momente.filter(m=>m.art==='milo'); F.duelle=D.length; F.duelleS=D.filter(m=>m.wert===1).length;
 if(b&&b.nba){ const x=b.box; Object.assign(F,{m:b.m,gg:b.gg,sieg:b.m>b.gg,d:Math.abs(b.m-b.gg),geg:A.team(b.g).name,gegStar:A.team(b.g).star.name,duell:b.duell,pkt:x.pkt,a:x.a,P:mehrz(x.pkt,'Punkt','Punkte'),note:b.note,top:b.top,rek:b.rek||null,sw:!!b.sw,zur:!!b.zur,gegMilo:b.g===L.milo.team}); let n=0; for(const q of [...L.spiele].reverse()){ if(q[10]!==(P?P.runde:0)||(q[1]>q[2])!==F.sieg) break; n++; } F.serie=n; }
 if(I){ F.s=I.s; F.n=I.n; F.stand=I.s>I.n?'Ihr führt '+I.s+':'+I.n:I.s<I.n?'Ihr liegt '+I.s+':'+I.n+' hinten':'In der Serie steht es '+I.s+':'+I.n; F.anp=P.anp?A.AKT[P.anp.art]:''; F.runde=A.RUNDEN[P.runde-1]; }
 F.weiter=P?!P.vorbei:L.nr<A.LW.spiele; return Object.assign(F,X.er.frueher(K),X.er.umwelt(K)); }
/* Anlässe nach dem letzten Spiel, die großen zuerst: [Name, sicher] */
function anlass(K,F){ const R=[],q=(b,n,s)=>{ if(b) R.push([n,s?1:0]); }, L=K.liga, M=K.chronik.momente, rolle=a=>M.some(m=>m.art===a&&m.j===L.jahr&&m.sp===L.nr&&!L.po);
 if(L.po){ if(L.po.vorbei){ q(L.po.vorbei==='aus','raus',1); q(L.po.vorbei==='sieg'&&L.po.runde<4,'weiter'); return R; } q(F.sw,'siegwurf',1); q(F.gegMilo,F.sieg?'miloS':'miloN'); q(1,F.sieg?'poS':'poN'); return R; }
 q(K.chronik.summe.liga.sp===1,K.her==='comeback'?'comeback':'debuet',1); q(F.sw,'siegwurf',1); q(F.gegMilo,F.sieg?'miloS':'miloN',1); q(F.rek&&F.jahr*20+F.nr>25,'rekord',1); q(rolle('star'),'star',1); q(rolle('starter'),'starter',1); q(F.zur,'zurueck',1);
 q(!F.sieg&&F.d>=14,'pleite',F.d>=20); q(F.serie>=4&&F.sieg,'serieS'); q(F.serie>=4&&!F.sieg,'serieN'); q(F.sieg&&F.top&&!F.gegMilo,'top'); q(/^Pokal/.test(F.top||''),F.sieg?'pokalS':'pokalN',1); q(F.neuS,'stern',1); q(F.legN,'leg'); q(F.nr>=12&&F.mvp>0&&F.mvp<=3,'mvp',1); q(!F.sieg&&F.note>=8&&F.pkt>=15,'allein'); q(F.sieg&&F.note<=6.3,'trotz'); q(F.a>=7,'pass'); q(!F.sieg&&F.d<=4,'knapp');
 for(let i=R.length-1;i>0;i--) if(!R[i][1]){ const j=R.findIndex(z=>!z[1]),t=j+Math.floor(Math.random()*(i+1-j)); [R[i],R[t]]=[R[t],R[i]]; }
 { const a=R.length; q(F.sp,'sponsor'); q(F.nr>=10&&F.platz<=3,'oben'); q(F.nr>=13&&F.nr<20&&F.platz>=7&&F.platz<=11,'rand'); q(F.nr>=12&&F.platz>=13,'keller'); q(F.nr>=4,'geruecht'); const Z=R.splice(a),k=Math.random()<UM.interview.allg?R.filter(z=>z[1]).length:a,M=[]; while(Z.length) M.push(...Z.splice(Math.floor(Math.random()*Z.length),1)); R.splice(k,0,...M); }
 if(offen(K,F,'frueher').length) R.splice(R.filter(z=>z[1]).length,0,['frueher',1]); // Fragen zu Früherem sind selten möglich, dann kommen sie sicher
 const da=(L.iv||{}).da||[]; for(const z of R) if(da.includes(z[0])&&!/^milo/.test(z[0])) z[1]=0; // derselbe Anlass zählt je Saison nur einmal als groß
 return R; }
const offen=(K,F,an)=>X.fragen.filter(q=>q.an===an&&(K.gesehen[q.id]==null||K.liga.jahr-K.gesehen[q.id]>UM.interview.sperre)&&(F.weiter||!q.vers)&&(!q.wenn||q.wenn(F)));
/* Noch nie gestellte Fragen zuerst */
function waehle(K,F,R){ for(const [an] of R){ const Q=offen(K,F,an),neu=Q.filter(q=>K.gesehen[q.id]==null); if(Q.length) return pick(neu.length?neu:Q); } return null; }
/* Gibt es nach diesem Spiel (oder vor der Saison, an='start') ein Interview? Liefert die Liste für K.szenen. nurGross: Es wartet schon ein Ereignis, dann fragt fast nur jemand, wenn wirklich etwas war. */
function interview(K,an,nurGross){ const L=K.liga,I=UM.interview,n=L.spiele.length+L.aus,F=X.fakten(K); L.iv=L.iv||{n:0,po:0,zu:-9}; if(L.verl&&L.verl.neu) return []; let R=an?[[an,1]]:anlass(K,F); if(!R.length) return [];
 if(!an){ if(n-L.iv.zu<=I.abstand) return []; if(L.po?L.iv.po>=I.po:L.iv.n>=I.saison) return []; if(!R.some(q=>q[1])){ if(!L.po&&L.iv.n>=1+L.nr/4) return []; if(Math.random()>(nurGross?I.vor:I.chance)) return []; } else R=[...R.filter(q=>q[1]),...R.filter(q=>!q[1])]; }
 const q=waehle(K,F,R); if(!q) return []; K.gesehen[q.id]=L.jahr; L.iv[L.po?'po':'n']++; L.iv.zu=n; (L.iv.da=L.iv.da||[]).push(q.an); return [q.id]; }

/* ---------- Sponsoren ---------- höchstens zwei, jeder mit einer Bedingung für die ganze Saison */
const zahl2=v=>v%1?k1(v):String(v), jeSp=(s,k)=>s.sp?s.box[k]/s.sp:0;
const BED={ // ist = Stand, neu = Forderung aus dem bisherigen Schnitt (null = passt nicht)
 pkt:{ist:(L,K)=>jeSp(L.sum,'pkt'),neu:(s,f)=>Math.max(6,Math.round(jeSp(s,'pkt')*f+.4)),text:n=>n+' Punkte im Schnitt'},
 a:{ist:L=>jeSp(L.sum,'a'),neu:(s,f)=>Math.max(2,Math.round((jeSp(s,'a')*f+.1)*2)/2),text:n=>zahl2(n)+' Assists im Schnitt'},
 drei:{ist:L=>jeSp(L.sum,'t3'),neu:(s,f)=>Math.max(1,Math.round((jeSp(s,'t3')*f+.1)*2)/2),text:n=>zahl2(n)+' Dreier im Schnitt'},
 dunk:{ganz:1,ist:L=>L.sum.box.d,neu:(s,f)=>s.sp>=5&&s.box.d>=2?Math.ceil(s.box.d/s.sp*20*f):null,text:n=>n+' Dunks in der Saison'},
 fit:{ganz:1,hoch:1,ist:L=>L.aus,neu:(s,f,K)=>(K.liga.los?K.liga.aus:0)+3,text:n=>'Höchstens '+n+' Spiele verpassen'},
 image:{ganz:1,ist:(L,K)=>K.image,neu:(s,f,K)=>clamp(Math.round(K.image)+3,45,85),text:n=>'Image '+n+' am Saisonende'}};
const bedText=s=>BED[s.art].text(s.n), bedIst=(K,s)=>BED[s.art].ist(K.liga,K), bedOk=(K,s)=>BED[s.art].hoch?bedIst(K,s)<=s.n:Math.round(bedIst(K,s)*10)/10>=s.n, bedStand=(K,s)=>{ const v=bedIst(K,s); return BED[s.art].ganz?String(Math.round(v)):k1(v); };
const marke=id=>N.SPONSOREN.find(q=>q[0]===id), klasse=i=>UM.sponsor.klasse.reduce((k,ab,j)=>i>=ab?j+1:k,1);
const dollar=t=>t>=1000?k1(t/1000).replace(',0','')+'\u00a0Mio.\u00a0$':Math.round(t)+'.000\u00a0$'; // geschützte Leerzeichen
/* Neues Angebot (K.angebot). Vor der Saison zählt der Schnitt der letzten, danach der laufende. Sind beide Plätze belegt, kommt höchstens eine größere Marke. */
function angebot(K,vor){ const L=K.liga,U=UM.sponsor,C=K.chronik.saisons,s=vor?C.length&&C[C.length-1].sum:L.sum; K.angebot=null; if(!s||s.sp<3||K.image<U.ab||L.nr>10) return; if(Math.random()>(K.spons.length?U.chance:1)) return;
 const voll=K.spons.length>1, alt=voll?[...K.spons].sort((a,b)=>marke(a.id)[1]-marke(b.id)[1]||a.geld-b.geld)[0]:null, k=Math.max(1,klasse(K.image)-(Math.random()<.2?1:0)); if(voll&&(!vor||k<=marke(alt.id)[1])) return;
 L.weg=L.weg||[]; const bleibt=K.spons.filter(q=>q!==alt).map(q=>q.art), Q=N.SPONSOREN.filter(q=>q[1]===k&&!L.weg.includes(q[0])&&!K.spons.some(z=>z.id===q[0])&&!bleibt.includes(q[2])&&BED[q[2]].neu(s,U.hoch,K)!=null); if(!Q.length) return;
 const m=pick(Q),[a,b]=U.geld[k-1],r=k>1?100:50; K.angebot={id:m[0],art:m[2],n:BED[m[2]].neu(s,U.hoch,K),geld:Math.round(lerp(a,b,Math.random())/r)*r,alt:alt?alt.id:null,ref:BED[m[2]].ganz?'':k1(jeSp(s,m[2]==='drei'?'t3':m[2]))}; }
function antwortSponsor(K,ja){ const o=K.angebot,L=K.liga; K.angebot=null; if(!o) return; L.weg.push(o.id); if(!ja) return; if(o.alt) K.spons=K.spons.filter(q=>q.id!==o.alt); if(K.spons.length>1) return; if(!K.chronik.momente.some(m=>m.art==='sponsor')) A.moment(K,'sponsor','Erster Werbevertrag: '+o.id); K.spons.push({id:o.id,art:o.art,n:o.n,geld:o.geld,seit:L.jahr,verdient:0}); }
/* Gezahlt wird nach jedem Block ein Viertel */
function zahltag(K){ for(const s of K.spons){ const g=Math.round(s.geld/4); s.verdient+=g; K.geld+=g; } }
/* Saisonende: Bedingung geschafft = der Vertrag läuft weiter, zahlt mehr und verlangt mehr. Sonst ist Schluss. */
function abrechnung(K){ const R=[],L=K.liga; K.spons=K.spons.filter(s=>{ const ok=bedOk(K,s); R.push({id:s.id,ok:ok?1:0,text:bedText(s),stand:bedStand(K,s)}); if(ok){ s.geld=Math.max(s.geld,Math.min(UM.sponsor.geld[marke(s.id)[1]-1][1]*UM.sponsor.deckel,Math.round(s.geld*UM.sponsor.mehr/10)*10)); if(s.art!=='fit'&&s.art!=='image'){ const n=BED[s.art].neu(L.sum,1.03,K); if(n>s.n) s.n=n; } } return ok; }); return R; }
/* Stände aus 0.8: neue Werte mit Vorgabe */
function lade(K){ if(K.image==null) K.image=50; if(K.geld==null) K.geld=0; if(!K.spons) K.spons=[]; if(K.vers===undefined) K.vers=null; if(K.angebot===undefined) K.angebot=null; K.milo=clamp(K.milo||0,...GRENZE.milo); K.coach=Math.round(K.coach); K.team=Math.round(K.team); }
function sommer(K){ K.image=Math.round(lerp(K.image,50,UM.sommer)); }
X.um={aender,abend,UM,NAME,BED,wir,uebersehen,haerte,auftrag,aufStand,nachSpiel,loese,versText,saisonende,fakten,interview,angebot,antwortSponsor,zahltag,abrechnung,bedText,bedStand,bedOk,marke,dollar,lade,sommer,GRENZE};
if(node){ module.exports=X; require('./interviews.js'); }
})(typeof window!=='undefined'?window:globalThis);
