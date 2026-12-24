'use strict';
/* Platzhirsch (intern gotnext): Regeln und Ablauf einer Serie ohne Grafik. Mannschaften in crews.js, Bildschirme in gotnext_ui.js, gespielt wird mit klug.js, klugdef.js, gedaechtnis.js, vorteile.js.
   G = {v, seed, st (typ, wahl, spiel, sieg, tausch, aus, ende), nr (gewonnene Spiele = Nummer des nächsten), typ, w (Werte von Lukas 0..100), team [2 Mitspieler], vor [Vorteile], ang [Angebote {id,hart,alt}], wer (Gegner), karten [3], nimm (noch zu wählen), auf (letzte Aufwertung),
        rib (Wiederholungen übrig), erg [[Crew,m,g,Stufe]], alle [gezeigte Crews], weg [abgegebene Mitspieler], prof (was alle Crews gesehen haben), log [Karten], m, g, side, ft, foul, lauf {a,b}, anks, mem {a,b}, pz (vorteile.js)}
   Aller Zufall der Serie kommt aus seed und nr: Ein Neustart der App ändert keine Karte und keinen Gegner.
   Spieler = {name, eig, w (Werte 0..100), look, star}. Reihenfolge einer Crew: Star, zweiter Mann, Schwachpunkt. */
(S=>{
const {leerMem,leerProfil,leerPz,MW,clamp,CREWS,FINALE,KEYS}=S, V=2;
const GW={ziel:15,letztes:21,matchball:3,spiele:7, // Game Point ab ziel - matchball
 schnitt:[44,53,61,68,75,83,92],stufe:[1,2,2,3,4,5,5],hart:{von:1,bis:5,p:.6,plus:6,st:1}, // schwere Crew: ab welchem Spiel, wie oft, wie viel stärker
 rolle:[7,-2,-5],stark:7,mates:3, // Abstand zum Schnitt der Crew; ab so viel Vorsprung kommt der Star mit; Denkstufe der eigenen Mitspieler
 max:95,rib:1,spot:3,vorwissen:6.6,alt:.8,wieder:.5,champ:.5}; // vorwissen: Gewicht je Gruppe im Gedächtnis des letzten Gegners, alt: so viel zählen frühere Spiele der Serie
const TYP={shooter:{name:'Shooter',w:[56,68,72,62,56,60,48,58]},slasher:{name:'Slasher',w:[72,56,48,68,56,58,52,70]},playmaker:{name:'Playmaker',w:[58,60,56,70,74,60,48,54]}};
const EIG={ecke:['Sharpshooter','Trifft Dreier sicher'],korb:['Finisher','Trifft stark am Korb'],screener:['Screener','Stellt harte Blöcke'],lock:['Lockdown','Kaum zu schlagen'],turm:['Rim Protector','Stört Würfe am Korb'],brett:['Board Man','Holt mehr Rebounds'],dieb:['Ballhawk','Fängt Pässe ab'],general:['Floor General','Macht Mitspieler besser']};
const AUF={shooting:['Shooting',{mid:7,drei:7,drib:7,ath:7},'Wurf, Ballhandling, Athletik +7'],attack:['Attack',{lay:10,drib:10,pas:8,ath:8},'Korbleger, Ballhandling +10, Passing, Athletik +8'],play:['Playmaking',{pas:10,drib:10,mid:8,lay:8},'Passing, Ballhandling +10, Midrange, Korbleger +8'],defense:['Defense',{def:12,reb:10,ath:10},'Defense +12, Rebound und Athletik +10'],talk:['Team Talk',null,'Beide Mitspieler: alles +4']};
/* Vorteile: Name, höchstens 8 Wörter. bis: nach diesem Sieg nicht mehr angeboten, selten: Gewicht */
const VOR={heat:['Heat Check','Nach 2 Treffern in Folge: nächster zählt +1'],ankle:['Ankle Tax','Nach Ankle Breaker: nächste 2 Treffer +1'],tough:['Tough Buckets','Eng verteidigte Treffer zählen +1'],givego:['Give and Go','Pass und Rückpass: grünes Feld größer'],quick:['Quick Trigger','Wurf direkt nach Fangen: grünes Feld größer'],
 poster:['Poster','Nach deinem Dunk wackelt ihr nächster Angriff'],corner:['Green Light','Mitspieler treffen Dreier besser'],screen:['Screen Time','Blöcke halten Verteidiger länger fest'],dime:['Dime Time','Ab deinem 1. Assist: Mitspieler +8'],glass:['Glass Cleaners','Mehr Offensiv-Rebounds fürs Team'],
 clamps:['Clamps','Ihr Star trifft schlechter'],pick:['Pickpocket','Steals gelingen leichter'],stops:['Get Stops','Nach 2 Stopps: nächster Angriff zählt +1'],poker:['Poker Face','Sie durchschauen dich nur halb so schnell'],scout:['Scouting Report','3 Crews zur Wahl, Schwächen sichtbar',4],
 spot:['Spot Me','Start 0:3, dafür immer 2 Belohnungen',4],gun:['Gunslinger','Deine Dreier zählen 4, alles andere 1'],runback:['Run It Back','Ein Wiederholungsspiel mehr',5,.25]};
const MOVES={euro:['lay',58,'Eurostep'],step:['drib',62,'Stepback'],float:['mid',66,'Floater'],lob:['pas',68,'Alley-oop'],dreh:['drib',74,'Spin Move']};
const L=(skin,hair,hairCol,shoe,num,m={})=>({skin,hair,hairCol,shoe,num,...m});
/* Mit diesen beiden fängt jede Serie an: schwach, aber jeder kann eine Sache */
const START=[{name:'Benny',eig:'ecke',w:[42,46,60,42,44,40,42,44],look:L(0xf0c19a,'dutt',0xb5532a,0xffffff,'12')},{name:'Otis',eig:'brett',w:[48,40,38,40,42,48,60,44],look:L(0x7d4c31,'glatze',0x241a1a,0x1cbcab,'44')}];
const W=L=>Object.fromEntries(KEYS.map((k,i)=>[k,Math.round(clamp(L[i],20,99))])), bar=w=>({wurf:Math.round((w.mid+w.drei)/2),angriff:Math.round((w.lay+w.drib+w.pas+w.ath)/4),abwehr:Math.round((w.def+w.reb+w.ath)/3)}), gesamt=w=>{ const b=bar(w); return Math.round((b.wurf+b.angriff+b.abwehr)/3); }, schnitt=w=>KEYS.reduce((a,k)=>a+w[k],0)/KEYS.length;
const team=leute=>Object.fromEntries(KEYS.map(k=>[k,leute.reduce((a,p)=>a+p.w[k],0)/leute.length]));
/* Würfel: gleiche Serie, gleiches Spiel, gleicher Zweck = gleiche Zahlen */
function wuerfel(G,zweck,nr=G.nr){ let h=G.seed^Math.imul(nr+1,0x9e3779b1); for(const c of zweck) h=Math.imul(h^c.charCodeAt(0),0x01000193); return ()=>{ h=h+0x6d2b79f5|0; let t=Math.imul(h^h>>>15,1|h); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const zieh=(L,r,n=1,gew=()=>1)=>{ const R=[...L],Z=[]; while(Z.length<n&&R.length){ let s=R.reduce((a,x)=>a+gew(x),0)*r(),i=0; while(i<R.length-1&&(s-=gew(R[i]))>0) i++; Z.push(...R.splice(i,1)); } return Z; };

/* ---------- Mannschaften ---------- */
/* Crew eines Angebots in der Stärke von Spiel nr */
function crew(G,a=G.wer,nr=G.nr){ nr=Math.min(nr,GW.spiele-1); // nach dem siebten Sieg läuft die letzte Szene noch weiter
 const E=FINALE[a.id],c=E||CREWS[a.id],s=GW.schnitt[nr]+(a.hart?GW.hart.plus:0),st=Math.min(5,GW.stufe[nr]+(a.hart?GW.hart.st:0)); let leute=a.leute||c.leute;
 leute=leute.map((p,i)=>{ const f=p.form.reduce((x,y)=>x+y,0)/8; return {name:p.name,eig:p.eig,star:i===0?1:0,look:p.look,w:W(p.form.map(x=>s+GW.rolle[i]+x-f))}; }); if(a.alt) leute[1]={...leute[1],...a.alt};
 return {...c,...(a.farbe?{farbe:a.farbe}:{}),id:a.id,hart:a.hart?1:0,st,schnitt:s,leute,stil:a.stil||c.stil}; }
/* Wer hat „next“? Zwei Crews (mit Scouting Report drei) mit verschiedenen Spielweisen, eine davon manchmal schwer. Keine kommt zweimal */
function angebote(G,R){
 const r=wuerfel(G,'crew'),H=GW.hart,n=G.vor.includes('scout')?3:2; if(G.nr>=GW.spiele-1) return [finale(G,R,r)];
 const frei=Object.keys(CREWS).filter(k=>!G.alle.includes(k)),P=frei.length>4?frei:Object.keys(CREWS).filter(k=>!G.erg.some(e=>e[0]===k)),Z=[]; for(const k of zieh(P,r,P.length)){ if(Z.length<n&&!Z.some(q=>CREWS[q].stil===CREWS[k].stil)) Z.push(k); }
 const hart=G.nr>=H.von&&G.nr<=H.bis&&r()<H.p,wo=r(),A=Z.map((id,i)=>({id,...(hart&&i===Z.length-1?{hart:1}:{})})); if(G.weg.length&&!G.wiederN&&G.nr>=3&&r()<GW.wieder){ const x=G.weg[Math.floor(wo*G.weg.length)]; if(!G.team.some(p=>p.name===x.name)){ A[Math.floor(wo*7)%A.length].alt=x; G.wiederN=1; } } return A; }
/* Das letzte Spiel */
function finale(G,R,r){ const M=R&&R.meister&&R.meister[R.meister.length-1]; if(!M||r()>GW.champ) return {id:'alte'}; return {id:'champ',leute:M.leute,stil:M.stil}; }
/* Das Wissen des letzten Gegners: das Profil der ganzen Serie, auf das Gewicht eines Spiels gebracht */
function vorwissen(P,m){ const f={}; for(const g in P.sum) f[g]=Math.min(1,GW.vorwissen/Math.max(.01,P.sum[g])); m.profil=leerProfil(); m.profil.n=P.n; for(const g in P.sum) m.profil.sum[g]=P.sum[g]*f[g]; for(const k in P.w) m.profil.w[k]=P.w[k]*(f[MW.gruppe[k]]??1); S.Sim.prototype.kgLerne(m); m.neu=[]; m.offen=[]; return m; }
/* Zwei Profile zusammenlegen, das ältere zählt weniger */
function sammle(A,B,alt=GW.alt){ const Z=leerProfil(); Z.n=A.n+B.n; for(const [q,f] of [[A,alt],[B,1]]){ for(const k in q.w) Z.w[k]=(Z.w[k]||0)+q.w[k]*f; for(const k in q.sum) Z.sum[k]=(Z.sum[k]||0)+q.sum[k]*f; } return Z; }

/* ---------- Ablauf ---------- */
const neu=(seed=Math.floor(Math.random()*2**31))=>({v:V,seed,st:'typ',nr:0,typ:'',w:null,team:START.map(p=>({name:p.name,eig:p.eig,look:p.look,w:W(p.w)})),vor:[],ang:[],wer:null,karten:[],nimm:0,auf:'',rib:GW.rib,erg:[],alle:[],weg:[],prof:leerProfil(),log:[],hoch:0,m:0,g:0,side:'off',ft:0,foul:{off:0,def:0}});
const lade=t=>{ try{ const G=JSON.parse(t); return G&&G.v===V&&G.nr<=GW.spiele&&Array.isArray(G.vor)?G:null; }catch(e){ return null; } };
function waehle(G,typ,R){ G.typ=typ; G.w=W(TYP[typ].w); dran(G,R); }
/* Zur Auswahl der nächsten Crew */
function dran(G,R){ G.ang=angebote(G,R); for(const a of G.ang) if(!G.alle.includes(a.id)) G.alle.push(a.id); G.wer=null; G.st='wahl'; }
const ziel=G=>G.nr===GW.spiele-1?GW.letztes:GW.ziel;
/* Jede Crew sieht Lukas zum ersten Mal: Das Gedächtnis beginnt mit jedem Spiel neu. Nur das letzte Spiel ist anders */
const gross=p=>(p.eig==='screener'?100:0)+p.w.reb;
function los(G,a,R){ if(a) G.wer=a; G.team.sort((p,q)=>gross(p)-gross(q)); // hinten steht der Große: Er stellt den Screen auf Knopfdruck, wie auf dem Freiplatz
 const mem={a:leerMem(),b:leerMem()}; if(G.wer.id==='alte') vorwissen(G.prof,mem.b); if(R&&R.verlor===G.wer.id&&!G.wer.alt&&CREWS[G.wer.id]) G.wer.war=1;
 Object.assign(G,{st:'spiel',m:0,g:G.vor.includes('spot')?GW.spot:0,side:'off',ft:0,foul:{off:0,def:0},lauf:{a:0,b:0},anks:0,mem,pz:leerPz(),z:{t:0,a:0,b:0,ruf:0,w:{},x:[0,0,0,0,0]}}); } // z = Zählung für die Testdaten
const z100=w=>Object.fromEntries(KEYS.map(k=>[k,w[k]/100])), wer=p=>({...z100(p.w),eig:p.eig});
/* Alles für new Sim (gn siehe klug.js) */
function params(G,zeig){ const c=crew(G),w=z100(G.w),a=G.wer; return {ort:'frei',n:3,fluss:!G.ft,lvl:c.schnitt/100,gn:{A:[w,...G.team.map(wer)],B:c.leute.map(wer),st:{a:GW.mates,b:c.st},stil:{a:'mann',b:c.stil},mem:G.mem,pz:G.pz,vor:G.vor,auto:0,lage:{m:G.m,g:G.g,ziel:ziel(G),lauf:{...G.lauf}},...(G.vor.includes('poker')?{ruhig:1}:{}),...(a.id==='alte'?{satz:'Seen that all day.'}:{}),...(a.alt||a.war||a.id==='champ'?{gruss:a.alt?[1,'Remember me?']:a.war?[0,'Back for more?']:[0,'I know you.']}:{}),...(zeig?{zeig:1}:{})},st:{lay:w.lay,mid:w.mid,drei:w.drei,drib:w.drib,speed:w.ath,pas:w.pas,def:w.def,reb:w.reb}}; }
function korb(G,wir,pts){ G[wir?'m':'g']+=pts; G.lauf[wir?'a':'b']+=pts; G.lauf[wir?'b':'a']=0; if(wir) G.hoch=Math.max(G.hoch,G.lauf.a); return pts; }
const vorbei=G=>G.m>=ziel(G)||G.g>=ziel(G), matchball=G=>Math.max(G.m,G.g)>=ziel(G)-GW.matchball;
/* Nach einem Angriff: o = sim.over, side = wer zuletzt angegriffen hat (off = wir). Foul beim Wurf und jedes Reach-In ab dem 4. gibt einen Freiwurf */
function weiter(G,o,side,foul,bonus,gn){ const reach=o.why==='foul'&&!o.ft; if(gn){ G.mem=gn.mem; G.pz=gn.pz||G.pz; if(G.wer) G.wer.gg=1; } G.foul={...foul}; G.ft=o.ft||reach&&foul[side]>=bonus?1:0; G.side=G.ft||reach?side:side==='off'?'def':'off'; if(vorbei(G)) schluss(G); return G.st!=='spiel'; }
function schluss(G){ const sieg=G.m>G.g; G.erg.push([G.wer.id,G.m,G.g,crew(G).st,G.wer.hart||0]); G.ft=0; G.prof=sammle(G.prof,G.mem.b.profil); if(!sieg){ G.st='aus'; return; } if(++G.nr>=GW.spiele){ G.st='ende'; return; } G.nimm=1+(G.wer.hart?1:0)+(G.vor.includes('spot')?1:0); G.zug=0; G.st='sieg'; mische(G); }
/* Niederlage: Wiederholung oder Schluss */
function nochmal(G,R){ G.rib--; const a=G.wer; delete a.gg; los(G,a,R); }
const beende=G=>{ G.st='ende'; };

/* ---------- Belohnungen ---------- */
/* Wer sich anschließt: der zweite Mann, bei klarem Sieg der Star. Ein neuer Star ersetzt den alten */
const neuer=G=>{ const c=crew(G,G.wer,G.nr-1),e=G.erg[G.erg.length-1]; return {...c.leute[e[1]-e[2]>=GW.stark?0:1]}; };
const tauschbar=(G,i,n=neuer(G))=>{ const s=G.team.findIndex(p=>p.star); return !n.star||s<0||s===i; };
const lohnt=G=>{ const n=neuer(G); return !G.team.some(p=>p.name===n.name)&&[0,1].some(i=>tauschbar(G,i,n)&&gesamt(n.w)>gesamt(G.team[i].w)); };
const besser=(w,k,plus)=>Math.max(w[k],Math.min(GW.max,w[k]+plus));
/* Welche Aktionen eine Aufwertung freischaltet */
const schaltet=(G,id)=>{ const A=AUF[id][1]; return A?Object.values(MOVES).filter(([k,ab])=>A[k]&&G.w[k]<ab&&besser(G.w,k,A[k])>=ab).map(m=>m[2]):[]; };
/* Drei Karten: Mitspieler, Aufwertung, Vorteil. Bringt der Mitspieler nichts, gibt es eine zweite Aufwertung */
function mische(G){ const r=wuerfel(G,'karte'+G.zug),mit=lohnt(G),A=zieh(Object.keys(AUF).filter(k=>k!==G.auf),r,mit?1:2),V=zieh(Object.keys(VOR).filter(k=>!G.vor.includes(k)&&G.nr<=(VOR[k][2]||9)),r,1,k=>VOR[k][3]||1); G.karten=[...(mit?[{art:'mit'}]:[]),...A.map(id=>({art:'auf',id})),...V.map(id=>({art:'vor',id}))]; }
const kName=k=>k.art==='mit'?'Mitspieler':k.id;
/* Karte i nehmen. Beim Mitspieler folgt der Tausch, gezählt wird erst dann */
function nimm(G,i,R){ const k=G.karten[i]; if(k.art==='mit'){ G.kn=i; G.st='tausch'; return; } if(k.art==='auf'){ const A=AUF[k.id][1]; G.auf=k.id; if(A) for(const q in A) G.w[q]=besser(G.w,q,A[q]); else for(const p of G.team) for(const q of KEYS) p.w[q]=besser(p.w,q,4); } else { G.vor.push(k.id); if(k.id==='runback') G.rib++; } fertig(G,i,R); }
function fertig(G,i,R){ G.log.push([kName(G.karten[i]),...G.karten.filter((_,j)=>j!==i).map(kName)]); G.zug++; if(--G.nimm>0){ G.st='sieg'; mische(G); } else dran(G,R); }
function tausche(G,i,R){ const n=neuer(G); if(i<0||!tauschbar(G,i,n)){ G.st='sieg'; return; } const a=G.team[i]; if(CREWS_ALLE.has(a.name)||START.some(p=>p.name===a.name)) G.weg.push({name:a.name,eig:a.eig,look:a.look}); G.team[i]=n; fertig(G,G.kn,R); }
const CREWS_ALLE=new Set(Object.values(CREWS).flatMap(c=>c.leute.map(p=>p.name)));

/* ---------- Rekorde ---------- R = {v, best, n (Serien), typ {Typ: Durchläufe}, hoch (höchster Lauf), crews {id:[Siege, Niederlagen]}, profile [letzte 3], meister [Teams, die alles gewonnen haben], verlor (wer die letzte Serie beendet hat)} */
const leerR=()=>({v:1,best:0,n:0,typ:{},hoch:0,crews:{},profile:[],meister:[],verlor:''}), ladeR=t=>{ try{ const R=JSON.parse(t); return R&&R.v===1?{...leerR(),...R}:leerR(); }catch(e){ return leerR(); } };
/* Serie zu Ende: einmal einrechnen. ich = {name, look} von Lukas. Rückgabe: neuer Rekord? */
function buche(R,G,ich){ if(G.gebucht) return G.rekord; G.gebucht=1; R.n++; const alt=R.best; for(const e of G.erg){ const c=R.crews[e[0]]||(R.crews[e[0]]=[0,0]); c[e[1]>e[2]?0:1]++; } R.best=Math.max(R.best,G.nr); R.hoch=Math.max(R.hoch,G.hoch); R.profile=[...R.profile,G.prof].slice(-3); const l=G.erg[G.erg.length-1]; R.verlor=G.nr<GW.spiele&&l&&l[1]<l[2]?l[0]:'';
 if(G.nr>=GW.spiele){ R.typ[G.typ]=(R.typ[G.typ]||0)+1; if(G.wer.id==='alte') R.stuhl=1; const P=G.prof.w,f=w=>{ const s=schnitt(w); return KEYS.map(k=>Math.round(w[k]-s)); }; R.meister=[...R.meister,{typ:G.typ,stil:(P.drei||0)>(P.nah||0)*1.2?'shooters':(P.pass||0)>(P.rechts||0)+(P.links||0)?'switchers':G.typ==='slasher'?'bruisers':'oneman',leute:[{name:ich&&ich.name||'You',eig:'general',form:f(G.w),look:ich&&ich.look||START[0].look},...[...G.team].sort((a,b)=>schnitt(b.w)-schnitt(a.w)).map(p=>({name:p.name,eig:p.eig,form:f(p.w),look:p.look}))]}].slice(-3); }
 G.rekord=G.nr>alt?1:0; return G.rekord; }
const NAME='Platzhirsch'; // steht nur hier, intern heißt der Modus weiter gotnext / gn
const X={GOTNEXT:{NAME,GW,TYP,EIG,AUF,VOR,MOVES,CREWS,FINALE,START,KEYS,bar,gesamt,schnitt,team,crew,neu,lade,waehle,dran,ziel,los,params,korb,vorbei,matchball,weiter,neuer,tauschbar,tausche,nimm,schaltet,nochmal,beende,vorwissen,sammle,leerR,ladeR,buche,wuerfel}};
if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})(typeof module!=='undefined'?{...require('./gegner.js'),...require('./crews.js')}:{leerMem,leerProfil,leerPz,MW,clamp,Sim,CREWS,FINALE,KEYS:GNKEYS});
