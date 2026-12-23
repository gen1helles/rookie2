'use strict';
/* Verhandeln (NBA), ohne Grafik: Manager mit Geduld, Wünsche, Boni mit Haken, Bluff, Gegenvorschläge. Erweitert geld.js. Wie die Manager heißen und reden, steht in manager.js (Spoiler), der Bildschirm in geld_ui.js.
   K.mgr[Team] = {n: Nummer in LEUTE, typ, da: schon verhandelt, neu: seit dem letzten Treffen ersetzt}.
   Ein Angebot o trägt seine Verhandlung selbst: ged = Geduld, raus = wie viel schon herausgeholt ist, boni = {Art: Wert}, gegen = {art, x, fuer} offener Gegenvorschlag, druck = Bluff schon versucht, zu = letztes Angebot, sagt = [Zeile], was der Manager gerade sagt, erst = Angebot vom Anfang.
   K.vertrag.boni gilt, solange der Vertrag läuft, auch nach einem Trade. K.vertrag.bruch = {art, nr}: Versprechen, das nach diesem Spiel platzt. K.vertrag.wort = 1: danach darf man ohne Image-Verlust einen Trade fordern. K.besitz.leih: gehört dem Verein. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, MA=node?require('./manager.js'):G.MANAGER, A=X.nba, M=X.gd, GW=M.GW;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)], misch=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]), D=M.dollar, J=M.jahreT, ORD=M.ORD, rund=v=>Math.round(v/500)*500;
/* ---------- Stellwerte ---------- */
const HW={
 basis:[.2,.32,.45], ja:[6,9,13], nein:[36,50,66], gewicht:[.7,1,1.5],   // je Größe des Wunsches: Risiko, Geduld bei Ja und bei Nein, wie sehr er den nächsten erschwert
 raus:.1, genervt:.0022, stufe:[.25,.45], min:.08, max:.92,            // Risiko je Gewicht, das schon herausgeholt ist, und je fehlendem Punkt Geduld; ab hier mittel / hoch
 mehr:1.1, halb:1.05, minus:.92,                                         // Mehr Gehalt, der halbe Wunsch, weniger Gehalt als Gegenleistung
 form:.06, image:.0015, coach:.003,                                      // so wenig hilft, dass du begehrt bist: Auch ein Star kann scheitern
 berater:20, treu:.3, weg:.04,                                           // Geduld mit Berater auf Stufe 2, je Punkt Vertrauen über 50 beim eigenen Verein; Risiko, dass er geht, je Gewicht
 druck:{echt:.24,leer:.46,mehr:1.12,max:1.3,nein:58}, hak:{p:.88,weg:.6,ged:34}, // anderes Angebot ausspielen, bluffen; Nachhaken nach dem letzten Angebot
 wette:[.65,2], praemie:{f:.95,titel:.25,mvp:.15}, stab:.97, aus:.95, kumpel:{f:.9,team:6,r:1}, platz:[.25,-3], auto:[.4,-5], wohnen:.6, veto:-5, wurf:-8, schon:[2,-4], nummer:[2,-8], // Boni: Anteil am Gehalt, Folgen für Coach, Team, Image
 bruch:.45, neuer:.03, drift:.4};                                        // Chance auf ein gebrochenes Versprechen; so oft wird ein Manager ersetzt; Teamstärke je Sommer
/* w: so viel riskanter (+) oder leichter (-) ist ein Wunsch bei diesem Typ. Spoiler wie manager.js */
const TYP={
 rechner:{ged:100,gehalt:1,weg:0,gegen:.5,w:{auto:.14,wohnen:.12,nummer:.05,praemie:-.12,wette:-.12,stab:-.05},echt:-.2,leer:.5},
 fan:{ged:112,gehalt:1.1,weg:.25,gegen:.6,w:{gehalt:-.1,rolle:-.16,mit:-.12,kumpel:-.12,wurf:-.12,nummer:-.1,schon:-.1,veto:-.08},leer:-.12},
 poker:{ged:84,gehalt:1,weg:.2,gegen:.5,w:{wette:-.15,praemie:-.06,gehalt:.04},hak:.25,leer:.06},
 alt:{ged:82,gehalt:1,weg:.45,gegen:.4,treu:[24,-.12],w:{laenger:-.12,kuerzer:.12,aus:.14,veto:.1,auto:.08,schon:.08}},
 traum:{ged:100,gehalt:1,weg:.35,gegen:.45,w:{rolle:-.24,wurf:-.14,auto:-.05,platz:-.08,mit:.2,kumpel:.1}},
 titel:{ged:92,gehalt:.88,weg:.5,gegen:.45,w:{gehalt:.14,laenger:.18,wohnen:.1,auto:.1,platz:.08,mit:-.2,kumpel:-.16,kuerzer:-.1,praemie:-.12}}};

/* ---------- Manager ---------- */
function lade(K){ if(!K.liga) return; if(!K.mgr){ const T=misch(A.IDS),L=misch(MA.LEUTE.map((_,i)=>i)); K.mgr={}; T.forEach((t,i)=>{ K.mgr[t]={n:L[i],typ:MA.TYPEN[i%6]}; }); }
 const S=K.sommer; for(const o of [...(S&&S.angebote||[]),...(S&&S.verl?[S.verl]:[])]) bereite(K,o); }
const mgr=(K,t)=>{ if(!K.mgr) lade(K); return K.mgr[t]; }, wer=(K,t)=>{ const m=mgr(K,t),p=MA.LEUTE[m.n]; return {name:p[0],look:{haut:p[1],frisur:p[2],haar:p[3],hemd:p[4],hose:p[4],krawatte:p[5],brille:p[6]?1:0,bart:p[7]||null,aermel:1},neu:!!m.neu}; }, typ=(K,o)=>TYP[mgr(K,o.t).typ];
/* Jeder Sommer: selten ein neuer Manager. Manche Vereine bauen auf Namen, andere auf Siege, das merkt man über die Jahre an der Teamstärke. */
function sommer(K,r){ lade(K); const da=new Set(Object.values(K.mgr).map(m=>m.n)); for(const t of A.IDS){ const m=K.mgr[t]; if(m.typ==='traum') r[t]=Math.max(38,r[t]-HW.drift); else if(m.typ==='titel') r[t]=Math.min(62,r[t]+HW.drift); if(Math.random()<HW.neuer){ const n=pick(MA.LEUTE.map((_,i)=>i).filter(i=>!da.has(i))); da.add(n); K.mgr[t]={n,typ:pick(MA.TYPEN),...(m.da?{neu:1}:{})}; } } }
const sag=(K,o,k)=>{ o.sagt=pick(MA.REDE[mgr(K,o.t).typ][k]); };
/* Das Angebot eines Vereins trägt die Handschrift des Managers. Danach ist es bereit zum Verhandeln. */
function praege(K,o){ const m=mgr(K,o.t).typ,T=TYP[m]; if(o.typ==='mindest') return bereite(K,o); o.gehalt=clamp(rund(o.gehalt*T.gehalt),GW.mindest,GW.max); if(m==='titel'){ o.mit=1; o.jahre=Math.min(2,o.jahre); } if(m==='traum'&&o.typ!=='verl'&&o.rolle!=='Star'){ o.rolle=ORD[ORD.indexOf(o.rolle)+1]; o.huerde=0; } return bereite(K,o); }
function bereite(K,o){ if(o.ged!=null) return o; const T=typ(K,o),eigen=o.t===K.liga.team; o.ged=o.max=Math.round(clamp(T.ged+(eigen?(T.treu?T.treu[0]:0)+(K.coach-50)*HW.treu:0)+(K.stab.berater>1?HW.berater:0),40,150)); o.raus=0; o.boni=o.boni||{}; o.ja=[]; if(eigen) sag(K,o,'treu'); else sag(K,o,'an');
 const s=A.team(o.t).star.num,L=misch(['1','3','7','8','11','13','21','23','24','30','32','34','77'].filter(n=>n!==String(K.spieler.num)&&n!==s)); o.nr=[[s,1],[L[0],1],[L[1],0],[L[2],0]].filter(q=>q[0]!==String(K.spieler.num)).sort((a,b)=>a[0]-b[0]); o.stabK=pick(['physio','trainer','analyst']); o.kum=kumpel(K,o); return o; }
/* Wen könnte der Verein holen? Einen geförderten Rookie von früher, sonst jemanden aus deiner letzten anderen Mannschaft */
function kumpel(K,o){ const t=K.talente.find(q=>q.reif&&q.team!==o.t); if(t) return {name:t.name,alt:t.team}; const T=[...K.chronik.saisons].reverse().map(e=>e.team).filter(i=>i!==o.t),da=K.talente.map(q=>q.name); if(!T.length||M.talentVon(K,o.t,1)) return null; const p=X.lg.person(K,T[0]+'a'); return da.includes(p.name)?null:{name:p.name}; }

/* ---------- Wünsche ----------
   g = Größe (0 bis 2), tab: v Vertrag, b Boni. kann = gibt es das hier?, gut / haken = was es bringt und was es kostet, tu = sofort im Angebot, start = wenn der Vertrag beginnt, d(Wert, Änderung) ändert Coach, Team, Image */
const kuerz=(o,f)=>{ o.gehalt=Math.max(GW.mindest,Math.min(o.gehalt-500,rund(o.gehalt*f))); }, nach=(o,f)=>{ const q={gehalt:o.gehalt}; kuerz(q,f); return D(q.gehalt); }, hoeher=(o,f)=>Math.min(GW.max,Math.max(o.gehalt+500,rund(o.gehalt*f)));
const besser=(K,art,o,f)=>{ const B=K.besitz[art],G2=M.GROSS[art],hab=Math.max(...B.map(i=>M.sache(art,i)[2])); return G2.filter(s=>s[2]>hab&&s[2]<=o.gehalt*f&&s[0]!=='anwesen').pop()||null; };
const maxJ=(K,o)=>Math.min(K.liga.alter+1>=GW.alt[0]?GW.alt[1]:4,X.ruhm.RW.ende.max-K.liga.alter-(o.typ==='verl'?1:0)), vh=n=>(n>0?'+':'−')+Math.abs(n), verd=f=>Math.round((1-f)*100)+' % weniger Gehalt';
const WUNSCH={
 gehalt:{n:'Mehr Gehalt',g:1,tab:'v',mehrmals:1,kann:(K,o)=>o.gehalt<GW.max,gut:(K,o)=>D(hoeher(o,HW.mehr))+' statt '+D(o.gehalt),tu:(K,o)=>{ o.gehalt=hoeher(o,HW.mehr); }},
 rolle:{n:'Bessere Rolle',g:2,tab:'v',kann:(K,o)=>o.rolle!=='Star',gut:(K,o)=>ORD[ORD.indexOf(o.rolle)+1]+' statt '+o.rolle,tu:(K,o)=>{ o.rolle=ORD[ORD.indexOf(o.rolle)+1]; o.huerde=0; }},
 laenger:{n:'Ein Jahr länger',g:0,tab:'v',mehrmals:1,kann:(K,o)=>o.jahre<maxJ(K,o),gut:(K,o)=>J(o.jahre+1)+' statt '+o.jahre,tu:(K,o)=>{ o.jahre++; o.lang=1; }},
 kuerzer:{n:'Ein Jahr kürzer',g:0,tab:'v',mehrmals:1,kann:(K,o)=>o.jahre>1,gut:(K,o)=>J(o.jahre-1)+' statt '+o.jahre,tu:(K,o)=>{ o.jahre--; o.kurz=1; }},
 mit:{n:'Starker Mitspieler',g:1,tab:'v',kann:(K,o)=>!o.mit,gut:()=>'Das Team wird stärker',haken:(K,o)=>'Nur '+nach(o,GW.mit[0]),tu:(K,o)=>{ o.mit=1; kuerz(o,GW.mit[0]); }},
 auto:{n:'Auto vom Verein',kurz:'Auto',g:1,tab:'b',kann:(K,o)=>!!besser(K,'auto',o,HW.auto[0]),gut:(K,o)=>{ const s=besser(K,'auto',o,HW.auto[0]); return s[1]+' im Wert von '+D(s[2]); },haken:()=>'Team −'+-HW.auto[1]+', die anderen sind neidisch',wert:(K,o)=>besser(K,'auto',o,HW.auto[0])[0],start:(K,v,d)=>{ besitze(K,'auto',v,d); d('team',HW.auto[1]); }},
 wohnen:{n:'Wohnung vom Verein',kurz:'Wohnung',g:1,tab:'b',kann:(K,o)=>!!besser(K,'wohnen',o,HW.wohnen),gut:(K,o)=>{ const s=besser(K,'wohnen',o,HW.wohnen); return s[1]+' im Wert von '+D(s[2]); },haken:()=>'Weg, sobald du den Verein verlässt',wert:(K,o)=>besser(K,'wohnen',o,HW.wohnen)[0],start:(K,v,d)=>{ besitze(K,'wohnen',v,d); (K.besitz.leih=K.besitz.leih||[]).push(['wohnen',v]); }},
 platz:{n:'Geld für den Freiplatz',kurz:'Freiplatz',g:1,tab:'b',kann:(K,o)=>topf(K,o)>=500,gut:(K,o)=>D(topf(K,o))+' für den Ausbau',haken:()=>'Image −'+-HW.platz[1]+', ihr Logo hängt am Zaun',wert:(K,o)=>topf(K,o),start:(K,v,d)=>{ X.platz.zahle(K,v,1); d('image',HW.platz[1]); }},
 stab:{n:'Betreuer umsonst',kurz:'Betreuer',g:0,tab:'b',kann:(K,o)=>!!o.stabK,gut:(K,o)=>M.STAB[o.stabK][0]+' Stufe 1 auf Vereinskosten',haken:()=>verd(HW.stab),wert:(K,o)=>o.stabK,tu:(K,o)=>kuerz(o,HW.stab)},
 praemie:{n:'Prämie',g:0,tab:'b',kann:(K,o)=>!o.boni.wette,gut:(K,o)=>D(rund(o.gehalt*HW.praemie.titel))+' je Titel, '+D(rund(o.gehalt*HW.praemie.mvp))+' als MVP',haken:()=>verd(HW.praemie.f),tu:(K,o)=>kuerz(o,HW.praemie.f)},
 wette:{n:'Wette auf mich',kurz:'Wette',g:0,tab:'b',kann:(K,o)=>!o.boni.praemie,gut:()=>'Doppeltes Gehalt als All-Star, MVP oder Meister',haken:(K,o)=>'Sonst nur '+nach(o,HW.wette[0]),tu:(K,o)=>kuerz(o,HW.wette[0])},
 nummer:{n:'Wunschnummer',g:0,tab:'b',wahl:1,kann:(K,o)=>o.nr.length>0,gut:()=>'Image '+vh(HW.nummer[0])+', alle wollen das neue Trikot',haken:(K,o,x)=>x&&belegt(o,x)?'Team −'+-HW.nummer[1]+', die Nummer gehört schon jemandem':x?'Dein altes Trikot ist Geschichte':'Rot = trägt schon jemand',wert:(K,o,x)=>x,start:(K,v,d,o)=>{ K.spieler.num=v; d('image',HW.nummer[0]); if(belegt(o,v)) d('team',HW.nummer[1]); }},
 kumpel:{n:'Kumpel holen',kurz:'Kumpel',g:1,tab:'b',kann:(K,o)=>!!o.kum,gut:(K,o)=>o.kum.name+' kommt auch. Team '+vh(HW.kumpel.team),haken:()=>verd(HW.kumpel.f),wert:(K,o)=>o.kum.name,tu:(K,o)=>kuerz(o,HW.kumpel.f),start:(K,v,d,o)=>{ hole(K,v,o.t); d('team',HW.kumpel.team); if(K.sommer) K.sommer.r[o.t]=Math.min(62,K.sommer.r[o.t]+HW.kumpel.r); }},
 veto:{n:'Nein zu Trades',kurz:'Veto',g:1,tab:'b',kann:(K,o)=>o.t!==K.liga.team||X.trade.treue(K)<X.trade.TW.veto,gut:()=>'Kein Trade ohne dein Ja',haken:()=>'Coach −'+-HW.veto,start:(K,v,d)=>d('coach',HW.veto)},
 aus:{n:'Ausstiegsklausel',kurz:'Ausstieg',g:1,tab:'b',kann:(K,o)=>o.jahre>1,gut:()=>'Keine Playoffs? Dann darfst du gehen',haken:()=>verd(HW.aus),tu:(K,o)=>kuerz(o,HW.aus)},
 wurf:{n:'Letzter Wurf',g:1,tab:'b',kann:()=>true,gut:()=>'In der Schlussphase läuft jeder Angriff über dich',haken:()=>'Coach −'+-HW.wurf,start:(K,v,d)=>d('coach',HW.wurf)},
 schon:{n:'Schonzeit',g:0,tab:'b',kann:()=>true,gut:()=>HW.schon[0]+' Spiele mehr auslassen je Saison',haken:()=>'Image −'+-HW.schon[1],start:(K,v,d)=>d('image',HW.schon[1])}};
const topf=(K,o)=>X.platz.naechste(K)?Math.min(X.platz.fehlt(K),rund(o.gehalt*HW.platz[0])):0, belegt=(o,x)=>o.nr.some(q=>q[0]===x&&q[1]), nameVon=a=>a==='druck'?'Bluff':WUNSCH[a].kurz||WUNSCH[a].n;
function besitze(K,art,id,d){ const B=K.besitz,s=M.sache(art,id); if(B[art].includes(id)) return; B[art].push(id); B.an[art]=id; if(K.sparziel&&K.sparziel[1]===id) K.sparziel=null; if(!B.war.includes(id)){ B.war.push(id); if(s[3]) d('image',s[3]); } }
function hole(K,name,team){ const t=K.talente.find(q=>q.name===name); if(t){ t.team=team; return; } let num; do num=String(3+Math.floor(Math.random()*90)); while(num===String(K.spieler.num)||num===A.team(team).star.num); K.talente.push({name,team,n:1,ziel:1,bez:0,reif:1,look:{skin:pick([0xf0c19a,0xe0aa7d,0xc98658,0x8a5638,0x7d4c31]),hair:pick(['band','zopf','afro','iro','dutt','glatze']),hairCol:0x241a1a,shoe:0xffffff,num}}); }

/* ---------- Risiko ---------- Wahrscheinlichkeit für ein Nein, Stufe 0 bis 2 und der wichtigste Grund. x = gewählte Nummer */
const andere=(K,o)=>(K.sommer.angebote||[]).filter(z=>z!==o&&z.gehalt>o.gehalt).sort((a,b)=>b.gehalt-a.gehalt)[0];
function risiko(K,o,art,x){ const T=typ(K,o),r=K.sommer.r,n=M.rang(r,o.t),F=[],f=(K.chronik.saisons[K.chronik.saisons.length-1]||{form:0}).form; let p; const q=(d,rauf,runter)=>{ if(Math.abs(d)<.015) return; p+=d; F.push([d,d>0?rauf:runter]); };
 if(o.zu) return {p:T.hak||HW.hak.p,stufe:2,name:'hoch',grund:'Das war das letzte Angebot.'}; // sieht bei allen gleich aus
 if(art==='druck'){ const e=andere(K,o); p=e?HW.druck.echt:HW.druck.leer; q((e?T.echt:T.leer)||0,'Hier wird nachgefragt.','Hier glaubt man dir gern.'); if(!e) F.push([.2,'Niemand sonst zahlt dir mehr.']); }
 else { const w=WUNSCH[art]; p=HW.basis[Math.min(2,w.g+(art==='nummer'&&x&&belegt(o,x)?1:0))]; q(T.w[art]||0,'Das hört man hier nicht gern.','Dafür hat man hier ein offenes Ohr.');
  if(art==='gehalt') q(n<=6?.08:n>=20?-.05:0,'Viele gute Spieler kosten schon viel Geld.','Hier ist noch Geld übrig.'); else if(art==='rolle'){ q(clamp((X.nba.LW.rolle[ORD[ORD.indexOf(o.rolle)+1]][0]+(r[o.t]-X.nba.LW.teams[0])*X.nba.LW.rolleTeam-X.gesamt(K.werte))*.03,-.15,.35),'Dafür bist du noch nicht gut genug.','Gut genug dafür bist du.'); } else if(art==='mit') q(n<=6?-.05:n>=20?.08:0,'Gute Spieler wollen hier nicht hin.','Hier will jeder spielen.');
  if(art==='laenger'&&K.liga.alter>=30) q(.12,'Du bist nicht mehr der Jüngste.'); }
 q(o.raus*HW.raus,'Du hast hier schon viel herausgeholt.'); q((o.max-o.ged)*HW.genervt,'Die Geduld wird knapp.'); q(-f*HW.form,'Deine letzte Saison war schwach.','Deine letzte Saison war stark.'); q(-(K.image-50)*HW.image,'Dein Image ist nicht gut.','Die Fans wollen dich sehen.');
 if(o.t===K.liga.team){ q(-(K.coach-50)*HW.coach,'Der Coach zweifelt an dir.','Der Coach will dich behalten.'); if(T.treu) q(T.treu[1],'','Treue zählt hier.'); }
 p=clamp(p,HW.min,art==='druck'?.97:HW.max); const stufe=p<HW.stufe[0]?0:p<HW.stufe[1]?1:2,g=F.filter(z=>stufe?z[0]>0:z[0]<0).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]))[0];
 return {p,stufe,name:['niedrig','mittel','hoch'][stufe],grund:g?g[1]:stufe===2?'Das ist viel verlangt.':stufe?'Das kostet den Verein etwas.':'Das ist ein kleiner Wunsch.'}; }
const groesse=(o,art,x)=>Math.min(2,WUNSCH[art].g+(art==='nummer'&&x&&belegt(o,x)?1:0)), neinGed=(o,art,x)=>art==='druck'?HW.druck.nein:HW.nein[groesse(o,art,x)], knapp=(o,art,x)=>o.ged-neinGed(o,art,x)<=0;
/* Gesicht des Managers: 0 strahlt bis 4 kocht */
const gesicht=o=>{ if(o.zu) return 4; const v=o.ged/Math.min(o.max,110); return v>.85?0:v>.6?1:v>.38?2:v>.15?3:4; };
/* Was man hier noch verlangen kann: [Art, Name, bringt, Haken] */
function wuensche(K,o,tab){ bereite(K,o); if(o.zu||o.gegen||o.typ==='mindest') return []; const R=[]; for(const art in WUNSCH){ const w=WUNSCH[art]; if(tab&&w.tab!==tab||!w.mehrmals&&o.ja.includes(art)||!w.kann(K,o)||art==='laenger'&&o.kurz||art==='kuerzer'&&o.lang) continue; R.push([art,w.n,w.gut(K,o),w.haken?w.haken(K,o):'']); }
 if(tab!=='b'&&!o.druck&&o.gehalt<GW.max){ const e=andere(K,o); R.push(['druck',e?'Angebot ausspielen':'Bluffen',(e?'„Die '+A.team(e.t).name+' zahlen '+D(e.gehalt)+'.“':'„Ich habe ein besseres Angebot.“')+' Klappt es: '+D(druckZiel(o,e)),'']); } return R; }
const druckZiel=(o,e)=>Math.min(GW.max,hoeher(o,e?clamp(e.gehalt/o.gehalt,HW.druck.mehr,HW.druck.max):HW.druck.mehr));
const verhandelbar=(K,o)=>o.typ!=='mindest'&&(bereite(K,o),!o.zu||!o.hak);

/* ---------- Verhandeln ---------- */
function gib(K,o,art,x){ const w=WUNSCH[art]; const v=w.wert?w.wert(K,o,x):1; if(w.tu) w.tu(K,o); if(w.tab==='b') o.boni[art]=v; o.ja.push(art); o.raus+=HW.gewicht[groesse(o,art,x)]; }
const stand=o=>{ o.erst=o.erst||{gehalt:o.gehalt,jahre:o.jahre,rolle:o.rolle}; };
/* Ergebnis für die Anzeige: ok, was, text (nach einem Nein: was schiefging), weg = Manager ist gegangen, letzt = letztes Angebot */
function echo(K,o,e){ const S=K.sommer; S.echo={t:o.t,...e}; if(e.weg){ (S.raus=S.raus||[]).push(o.t); if(S.verl===o) S.verl=null; else { S.angebote=S.angebote.filter(q=>q!==o); if(!S.angebote.length) S.angebote=[M.notangebot(K)]; } } return S.echo; }
/* Einen Wunsch stellen. art 'druck' = anderes Angebot ausspielen oder bluffen, 'hak' = nach dem letzten Angebot noch einmal fragen */
function fordere(K,o,art,x){ bereite(K,o); const m=mgr(K,o.t),T=TYP[m.typ]; if(o.gegen||o.typ==='mindest'||(art==='hak'?!o.zu||o.hak:o.zu)) return null; if(art==='druck'?o.druck||o.gehalt>=GW.max:art!=='hak'&&(!WUNSCH[art]||!wuensche(K,o).some(q=>q[0]===art)||WUNSCH[art].wahl&&!o.nr.some(q=>q[0]===x))) return null;
 stand(o); m.da=1; delete m.neu; const z=risiko(K,o,art,x),nein=Math.random()<z.p, geht=extra=>{ sag(K,o,'weg'); return echo(K,o,{ok:0,weg:1,sagt:o.sagt,text:'Die '+A.team(o.t).name+' sind raus. '+extra}); };
 if(art==='hak'){ if(!nein){ o.zu=0; o.ged=HW.hak.ged; sag(K,o,'hak'); return echo(K,o,{ok:1,text:'Es geht doch weiter.'}); } o.hak=1; if(T.weg&&Math.random()<HW.hak.weg) return geht('Letztes Angebot heißt letztes Angebot.'); sag(K,o,'letzt'); return echo(K,o,{ok:0,text:'Nein. Es bleibt beim letzten Angebot.'}); }
 if(art==='druck'){ const e=andere(K,o); o.druck=1; if(!nein){ const v=o.gehalt; o.gehalt=druckZiel(o,e); o.ged=Math.max(4,o.ged-HW.ja[1]); o.raus+=HW.gewicht[1]; sag(K,o,'druck'); return echo(K,o,{ok:1,text:'Ja! '+D(o.gehalt)+' statt '+D(v)}); }
  const grund=e?'Nein: Das Angebot der '+A.team(e.t).name+' macht hier keinen Eindruck.':'Bluff geflogen: Niemand sonst zahlt dir mehr.'; sag(K,o,e?'nein':'luege'); if(!e&&m.typ==='alt') { const s=o.sagt,q=geht(grund); q.sagt=s; return q; } return runter(K,o,HW.druck.nein,grund,geht,!e); }
 if(!nein){ const v=o.gehalt; o.ged=Math.max(4,o.ged-HW.ja[groesse(o,art,x)]); gib(K,o,art,x); sag(K,o,'ja'); return echo(K,o,{ok:1,text:'Ja: '+nameVon(art)+(art==='gehalt'?', '+D(o.gehalt)+' statt '+D(v):'')}); }
 const kost=neinGed(o,art,x), P=o.ged-kost/2>0&&Math.random()<T.gegen?preise(K,o,art):[]; if(P.length){ o.ged-=kost/2; o.gegen={art,x,fuer:pick(P)}; sag(K,o,'gegen'); return echo(K,o,{ok:0,gegen:1,text:''}); }
 sag(K,o,'nein'); return runter(K,o,kost,'Nein zu „'+nameVon(art)+'“: '+(z.stufe?z.grund:'Diesmal hattest du Pech.'),geht); }
/* Die Geduld sinkt. Ist sie weg, steht der Manager auf oder nennt sein letztes Angebot. */
function runter(K,o,kost,text,geht,behalte){ const T=typ(K,o); o.ged-=kost; if(o.ged>0) return echo(K,o,{ok:0,text}); o.ged=0; if(Math.random()<(T.weg?T.weg+o.raus*HW.weg:0)) return geht(text); o.zu=1; if(!behalte) sag(K,o,'letzt'); return echo(K,o,{ok:0,letzt:1,text}); }
/* Gegenvorschlag: „Das ja, aber dafür …“ */
function preise(K,o,art){ const R=[]; if(art==='gehalt') R.push('halb'); if(art!=='kuerzer'&&art!=='laenger'){ if(o.jahre<maxJ(K,o)&&!o.kurz) R.push('laenger'); if(o.jahre>1&&!o.lang&&art!=='aus') R.push('kuerzer'); } if(art!=='gehalt'&&o.gehalt>GW.mindest) R.push('minus'); const T=mgr(K,o.t).typ,w=T==='titel'?'kuerzer':T==='alt'?'laenger':''; return R.includes(w)?[w]:R; }
const gegenText=(K,o)=>{ const g=o.gegen; return g.fuer==='halb'?['Halbe Erhöhung','Nur '+D(hoeher(o,HW.halb))]:[nameVon(g.art)+(g.x?' '+g.x:''),{laenger:'Dafür ein Jahr länger: '+J(o.jahre+1),kuerzer:'Dafür ein Jahr kürzer: '+J(o.jahre-1),minus:'Dafür nur '+nach(o,HW.minus)}[g.fuer]]; };
function antworte(K,o,ja){ const g=o.gegen; if(!g) return null; o.gegen=null; if(!ja){ sag(K,o,'nein'); return echo(K,o,{ok:0,text:'Kein Deal. Alles bleibt, wie es war.'}); } if(g.fuer==='halb'){ o.gehalt=hoeher(o,HW.halb); o.raus+=HW.gewicht[0]; } else { gib(K,o,g.art,g.x); if(g.fuer==='laenger') o.jahre++; else if(g.fuer==='kuerzer') o.jahre--; else kuerz(o,HW.minus); } sag(K,o,'ja'); return echo(K,o,{ok:1,text:'Abgemacht: '+(g.fuer==='halb'?D(o.gehalt):nameVon(g.art))}); }

/* ---------- Der Vertrag gilt ---------- aus geld.js: neuer Vertrag oder eine Verlängerung, die jetzt beginnt. Änderungen an Coach, Team, Image stehen in S.wirkt. */
function beginne(K,o,neu){ const V=K.vertrag,S=K.sommer,F={}; if(neu) raeume(K); V.boni={...(o.boni||{})}; delete V.wort; delete V.bruch; const d=(k,n)=>{ const a=K[k]; K[k]=clamp(a+n,0,100); F[k]=(F[k]||0)+Math.round(K[k]-a); };
 for(const art in V.boni) if(WUNSCH[art]&&WUNSCH[art].start) WUNSCH[art].start(K,V.boni[art],d,o.nr?o:{...o,nr:[]}); const T=Object.entries(F).filter(q=>q[1]).map(([k,n])=>({coach:'Coach',team:'Team',image:'Image'}[k]+' '+vh(n))); if(T.length&&S) S.wirkt='Dein Vertrag wirkt: '+T.join(', ')+'.';
 if(mgr(K,o.t).typ==='fan'){ const B=['mit','kumpel','wurf','schon','veto','stab'].filter(a=>(o.ja||[]).includes(a)); if(B.length&&Math.random()<HW.bruch) V.bruch={art:pick(B),nr:3+Math.floor(Math.random()*5)}; } }
/* Vereinswechsel, auch durch einen Trade: Was dem Verein gehört, bleibt dort */
function raeume(K){ const B=K.besitz; for(const [art,id] of B.leih||[]){ B[art]=B[art].filter(i=>i!==id); if(B.an[art]===id) B.an[art]=M.GROSS[art].filter(q=>B[art].includes(q[0])).pop()[0]; } B.leih=[]; if(K.vertrag) delete K.vertrag.bruch; }
const geliehen=(K,art,id)=>(K.besitz.leih||[]).some(q=>q[0]===art&&q[1]===id), hat=(K,art)=>{ const B=K.vertrag&&K.vertrag.boni; return B&&B[art]||0; };
const stabFrei=K=>{ const s=hat(K,'stab'); return s?{[s]:1}:{}; };
/* Nach der Saison: Wette und Prämie. Kommt mit der ersten Rate aufs Konto (K.bonus). */
function abrechnen(K){ const V=K.vertrag,e=K.chronik.saisons[K.chronik.saisons.length-1]; if(!e||e.j!==K.liga.jahr||V.von>e.j||V.abg===e.j) return; V.abg=e.j; const E=e.ehren||{},R=K.bonus=K.bonus||[]; if(hat(K,'wette')&&(E.as||E.mvp||e.titel)) R.push(['Wette gewonnen',V.gehalt*(HW.wette[1]-1)]); if(hat(K,'praemie')){ if(e.titel) R.push(['Titelprämie',rund(V.gehalt*HW.praemie.titel)]); if(E.mvp) R.push(['MVP-Prämie',rund(V.gehalt*HW.praemie.mvp)]); } }
/* Ausstiegsklausel: nach mindestens einem Jahr und einer Saison ohne Playoffs */
const darfGehen=K=>{ const e=K.chronik.saisons[K.chronik.saisons.length-1]; return !!hat(K,'aus')&&!!e&&!e.po&&K.vertrag.von<=K.liga.jahr&&K.liga.jahr<K.vertrag.bis; };
function bleibe(K){ const S=K.sommer; if(S&&S.aus){ S.angebote=null; S.aus=0; } }

/* ---------- Gebrochenes Versprechen ---------- Phase wort, fragt weiter() in nba.js vor einem Spiel */
function schritt(K){ const L=K.liga,V=K.vertrag,b=V.bruch; if(!b||L.po||!L.los||L.nr<b.nr||L.jahr!==V.von) return false; K.phase='wort'; return true; }
const bruchText=K=>({mit:'Der starke Mitspieler ist wieder weg.',kumpel:hat(K,'kumpel')+' muss wieder gehen.',wurf:'Der letzte Wurf gehört wieder allen.',schon:'Keine extra Schonzeit mehr.',veto:'Du darfst einen Trade nicht mehr ablehnen.',stab:'Der Betreuer kostet dich ab jetzt Geld.'}[K.vertrag.bruch.art]);
const bruchRede=K=>MA.WORT[K.liga.jahr%MA.WORT.length];
function brich(K){ const V=K.vertrag,L=K.liga,b=V.bruch; if(!b) return; delete V.bruch; V.wort=1; if(b.art==='mit'){ V.mit=0; L.r[L.team]=Math.max(38,L.r[L.team]-GW.mit[1]); } else { if(b.art==='kumpel'){ K.talente=K.talente.filter(t=>!(t.name===V.boni.kumpel&&t.team===L.team)); L.r[L.team]=Math.max(38,L.r[L.team]-HW.kumpel.r); } delete V.boni[b.art]; } A.moment(K,'wort','Der Verein bricht sein Versprechen'); }

X.hd={HW,TYP,WUNSCH,mgr,wer,sommer,praege,bereite,risiko,knapp,gesicht,wuensche,verhandelbar,fordere,gegenText,antworte,beginne,raeume,geliehen,hat,stabFrei,abrechnen,darfGehen,bleibe,schritt,bruchText,bruchRede,brich,nameVon,belegt,lade};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
