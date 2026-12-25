'use strict';
/* Bildschirme von Platzhirsch. Regeln in gotnext.js, Crews in crews.js, Symbole in zeichen.js. Eigener Speicherplatz je Spielstand, Rekorde gelten für alle (rookie2_gn_rekord), die Karriere bleibt unberührt.
   GNUI: auf() öffnet, test() ist die Testansicht (fünfmal auf „Einstellungen“ tippen): zeigt über jedem Gegner, was er vorhat, und was seine Mannschaft sich gemerkt hat. */
{
const $=i=>document.getElementById(i), N=GOTNEXT, {G:knopf,klick,esc,hex}=KARH, TEST='rookie2_gn_test', REK='rookie2_gn_rekord', ENDG=['','_2','_3'];
const lies=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, setze=(k,t)=>{ try{ localStorage.setItem(k,t); }catch(e){} };
let G=null, R=N.ladeR(lies(REK)), platz=0, zeig=lies(TEST)==='1', wahl=0, offen=-1;
const KEY=()=>'rookie2_gotnext'+ENDG[platz], SZ=()=>'rookie2_szene_gn'+ENDG[platz], sichern=()=>setze(KEY(),JSON.stringify(G)), PARK=()=>'rookie2_gn_park'+ENDG[platz], park=()=>N.lade(lies(PARK())), laeuft=g=>g.st!=='typ'&&g.st!=='ende', kenn=()=>SCHNAPP.kenn(lies(KEY())||''), rekord=()=>setze(REK,JSON.stringify(R));
const ZEIT=['tag','tag','tag','abend','abend','abend','flut'], jetzt=()=>Math.min(6,G.nr-(G.st==='sieg'||G.st==='tausch'||G.st==='ende'&&G.nr>6?1:0)), // das Spiel, um das es gerade geht
 /* Ein Nachmittag vergeht: mit jedem Spiel und im Spiel mit den Punkten (buehne.js, LAUF) */
 zeit=()=>({jahr:'sommer',tag:ZEIT[jetzt()],lauf:G.st==='typ'?0:Math.min(6.8,jetzt()+(G.st==='wahl'?0:.8*Math.min(1,Math.max(G.m,G.g)/N.ziel({nr:Math.min(6,G.nr)}))))});
/* Wer gerade gegenübersteht: beim Wählen die angetippte Crew, sonst der letzte Gegner */
const gegner=()=>{ const a=G.st==='wahl'?G.ang[wahl]||G.ang[0]:G.wer,nr=G.st==='sieg'||G.st==='tausch'||G.st==='ende'&&G.nr>6?G.nr-1:G.nr; return a?N.crew(G,a,nr):null; };
const farben=()=>{ const c=gegner(); return c?{...c.farbe,name:c.name,kurz:c.kurz}:TEAMS[0]; }, koepfe=()=>{ const c=gegner(); return {wir:hemd(),A:{1:G.team[0].look,2:G.team[1].look},B:c?Object.fromEntries(c.leute.map((p,i)=>[i,p.look])):{}}; };
/* Freigeschaltetes Aussehen (LOOKS in gotnext.js): Trikot der eigenen Mannschaft, Ball, Boden */
const wahlL=art=>N.LOOKS[art][N.look(R,art)][2], /* Zu ähnlich wie das Trikot des Gegners? Dann spielt man im gelben */
 trikot=()=>{ const t=wahlL('hemd'),c=gegner(),q=(a,b)=>Math.hypot(...[16,8,0].map(s=>(a>>s&255)-(b>>s&255))); return c&&q(t.jersey,c.farbe.jersey)<120?N.LOOKS.hemd[0][2]:t; }, hemd=()=>{ const t=trikot(); return {jersey:t.jersey,shorts:t.shorts,numCol:t.num}; }, boden=()=>{ const b=wahlL('platz'); return b?{stufe:2,boden:{nr:'7',...b},gast:[]}:null; }, optik=()=>({hof:boden(),ball:wahlL('ball')});
const zeige=(html,voll)=>{ KARH.zeige(html,!voll); $('ecke').hidden=false; $('eEin').hidden=true; };
const alte=()=>G.wer&&G.wer.id==='alte'&&G.st!=='wahl'||G.st==='wahl'&&G.ang[0].id==='alte', gewonnen=()=>G.st==='sieg'||G.st==='tausch'||G.st==='ende'&&G.nr>6;
/* Nach dem Sieg über die drei bleiben ihre Stühle leer, solange die Serie weiterläuft */
const mitAlt=()=>!!G.lang&&G.erg.some(e=>e[0]==='alte'&&e[1]>e[2]);
/* Wer am Rand steht (rand.js, meute.js): mehr Leute mit jedem Sieg, nach einem gewonnenen Spiel an der Linie, dazu die geschlagenen Crews */
const besiegt=()=>{ return G.erg.filter(e=>e[1]>e[2]).slice(0,jetzt()).map(e=>N.CREWS[e[0]]).filter(Boolean); };
const rand=()=>({da:!alte()&&!mitAlt(),leer:mitAlt()||alte()&&!(G.st==='ende'&&G.nr>6),stuhl:!!R.stuhl,licht:zeit().tag==='flut',meute:{nr:G.st==='ende'&&G.nr>6?7:jetzt(),crews:G.st==='typ'?[]:besiegt(),linie:gewonnen()?1:0,voll:G.st==='ende'&&G.nr>6?1:0}});
/* Beste Szene der Serie, nur solange die App läuft (Aufnahme aus wiederholung.js) */
let clip=null; const film=()=>clip&&clip.seed===G.seed?clip:null;
/* Was hinter dem Blatt zu sehen ist (einlauf.js) */
const szene=()=>{ const id=G.wer&&G.wer.id; return {typ:null,wahl:()=>({art:'crew',id:(G.ang[wahl]||G.ang[0]).id,still:G.ang[0].id==='alte'}),sieg:()=>({art:'sieg'}),tausch:()=>({art:'sieg'}),aus:()=>({art:'aus',id}),ende:()=>({art:'ende',film:film(),k:koepfe(),geg:farben(),feier:G.nr>=N.GW.spiele,hand:G.nr>=N.GW.spiele&&id==='alte'})}[G.st]; };
/* Steht das Bild schon da (nur eine andere Karte angetippt), bleibt es */
let bildT=null,bildK=''; const hinten=()=>{ const s=szene(),k=[G.seed,G.st,G.erg.length,G.zug,G.team.map(p=>p.name),(G.ang[wahl]||{}).id].join('|'); if(bildT&&SPIEL.bild===bildT&&bildK===k) return; bildK=k; bildT={ort:'frei',...optik(),k:koepfe(),geg:farben(),zeit:zeit(),rand:rand(),szene:s?s():null}; SPIEL.platz(bildT); };
const BAR=[['wurf','Wurf'],['angriff','Angriff'],['abwehr','Abwehr']], WERTE=[['lay','Korbleger &amp; Dunk'],['mid','Midrange'],['drei','Dreier'],['drib','Ballhandling'],['pas','Passing'],['def','Defense'],['reb','Rebound'],['ath','Athletik']];
const balken=w=>{ const b=N.bar(w); return '<span class="gnb">'+BAR.map(([k,t])=>`<span>${t}</span><i><u style="width:${b[k]}%"></u></i><b>${b[k]}</b>`).join('')+'</span>'; };
/* Kopfbild eines Spielers im Trikot seiner Mannschaft */
const BILD={}, WIR=()=>trikot(), bild=(p,t,q)=>{ const k=p.name+t.jersey+(p.look.skin||'')+(q?q.pose:''); if(!(k in BILD)){ BILD[k]=''; try{ BILD[k]=SPIEL.portraet({...p.look,jersey:t.jersey,shorts:t.shorts,numCol:t.num,band:t.shorts,sleeve:p.look.sleeve??p.look.skin},{w:220,h:275,...q}).toDataURL(); }catch(e){} } return BILD[k]?`<img src="${BILD[k]}" alt="">`:''; };
const HELD={name:'Du',look:{skin:0xc98658,hair:'band',hairCol:0x241a1a,shoe:0xffffff,num:'7'}}, held=()=>{ let h=null; try{ h=KAR.held(); }catch(e){} return {name:h&&h.name||HELD.name,look:h?{skin:h.skin,hair:h.hair,hairCol:h.hairCol,shoe:h.shoe,num:h.num,...(h.sleeve!=null?{sleeve:h.sleeve}:{})}:HELD.look}; };
const plus=d=>d>0?`<em class="plus">▲ +${d}</em>`:d<0?`<em class="minus">▼ −${-d}</em>`:'<em>=</em>';
/* Tausch: neuer und alter Balken übereinander, dahinter der Unterschied */
const vergleich=(alt,neu)=>{ const a=N.bar(alt),n=N.bar(neu); return '<div class="gnv">'+BAR.map(([k,t])=>`<span>${t}</span><i><u style="width:${n[k]}%"></u><u class="alt" style="width:${a[k]}%"></u></i>${plus(n[k]-a[k])}`).join('')+'</div>'; };
const marke=()=>G.wo?'Woche '+G.wo%100:G.lv?'Street Level '+G.lv:'', punkte=()=>(marke()?`<p class="gnm">${marke()}</p>`:'')+(G.nr>=N.GW.spiele?`<p class="gnf"><b>${siege(G.nr)}</b></p>`:pkte()), pkte=()=>`<div class="pkte" role="img" aria-label="${G.nr} von ${N.GW.spiele} Siegen">${Array.from({length:N.GW.spiele},(_,i)=>`<i class="${i<G.nr?'s':''}"></i>`).join('')}</div>`;
const tippe=(s,f)=>{ for(const b of document.querySelectorAll('#kar '+s)) b.onclick=()=>{ Ton.init(); Ton.klick(); f(b); }; };

/* 1. Start: drei Spielertypen */
const POSE={shooter:'wurf',slasher:'dunk',playmaker:'drib'};
function typ(){ const h=held(); platzTyp(); const st=N.geschafft(R),lv=N.wahlLv(R); zeige('<h2>'+N.NAME+'</h2>'+(R.n?(R.best?`<p class="gnf">Beste Serie: <b>${R.best}</b></p>`:''):'<p class="gnf">Wer gewinnt, bleibt. Nach jedem Sieg wählst du eine Belohnung.</p>')+'<div class="gnd typen">'+Object.entries(N.TYP).map(([k,t])=>`<button data-t="${k}">${bild({name:'typ'+h.name,look:h.look},WIR(),{pose:POSE[k],w:240,h:360})}<b>${t.name}</b>${R.typ[k]?`<small>${ZEICHEN('oneman')} ${R.typ[k]}</small>`:''}</button>`).join('')+'</div>'
  +(st>=0?`<div class="gnl"><button data-l="-1" aria-label="leichter" ${lv<1?'disabled':''}>‹</button><span><b>${lv?'Street Level '+lv:'Normal'}</b>${lv?`<small>${lv>1?'Dazu: ':''}${STREET[lv]}</small>`:''}</span><button data-l="1" aria-label="schwerer" ${lv>Math.min(4,st)?'disabled':''}>›</button></div>`:'')
  +(R.n?`<div class="gnq">${wochenK()}`+(st>=0?`<button id="kAu"><b>Aussehen</b>${R.neuL?'<i class="neu" aria-label="neu"></i>':''}</button>`:'')+'</div>':''),1);
 tippe('[data-t]',b=>{ G.lv=lv; N.waehle(G,b.dataset.t,R); wahl=0; sichern(); weiter(); }); tippe('[data-l]',b=>{ R.lv=lv+ +b.dataset.l; rekord(); typ(); });
 if($('kWo')) klick('kWo',zurWoche); if($('kAu')) klick('kAu',()=>{ delete R.neuL; rekord(); aussehen(); }); }
const platzTyp=()=>SPIEL.platz({ort:'frei',...optik(),k:{wir:hemd(),A:koepfe().A,B:{}},geg:TEAMS[0],zeit:zeit(),rand:rand()});
/* Street Levels: was mit jeder Stufe dazukommt */
const STREET=['','Crews stärker','Crews klüger','nur 2 Belohnungen','kein Run it back','viel stärker, neues Finale'], siege=n=>n+(n===1?' Sieg':' Siege');
/* Wochen-Serie: Der erste Versuch zählt, danach sieht man das Ergebnis und kann üben */
const wocheJetzt=()=>N.woche(window.__datum?new Date(window.__datum):new Date()), wochenStart=W=>{ const p=park(); if(p&&p.wo&&p.wo!==W){ N.beende(p); N.buche(R,p,held()); } const g=N.wochenSerie(W,R); rekord(); wechsle(g); };
/* Eigene Serie und Wochen-Serie laufen nebeneinander: eine ist offen (KEY), die andere liegt daneben (PARK). Eine Wochen-Serie von früher wird beim Start der neuen verbucht */
function wechsle(g){ const p=park(),rest=laeuft(G)?G:p&&!p.wo!==!g.wo?p:null; setze(PARK(),rest?JSON.stringify(rest):''); G=g; wahl=0; offen=geht=wv=-1; sichern(); weiter(); }
const wLage=()=>{ const W=wocheJetzt(),p=park(); return {W,w:R.woche&&R.woche.id===W?R.woche:null,p:p&&p.wo===W?p:null}; };
const wochenK=kurz=>{ const {W,w}=wLage(),t=w?w.karte?ZEICHEN('oneman')+' '+siege(w.nr):'Läuft':kurz?'':N.TYP[N.wTyp(W)].name; return `<button id="kWo"><b>Wochen-Serie</b>${t?`<small>${t}</small>`:''}</button>`; }, zurWoche=()=>{ const {W,w,p}=wLage(); p&&p.erst?wechsle(p):w?woche(W,w):wochenStart(W); };
/* Aus der Wochen-Serie zurück zur eigenen */
const eigeneK=()=>{ const p=park(); return `<button id="kEi"><b>${p&&!p.wo?`Meine Serie</b><small>Spiel ${p.nr+1}</small>`:'Neue Serie</b>'}</button>`; }, zurEigenen=()=>{ const p=park(); wechsle(p&&!p.wo?p:N.neu()); };
/* Serie beenden, mit Rückfrage. Ohne ein beendetes Spiel gibt es nichts zu zeigen, außer beim Versuch der Woche */
const folge=()=>G.erst?'Dein Versuch dieser Woche ist dann vorbei.':G.nr?siege(G.nr)+(G.nr===1?' zählt.':' zählen.'):'', beenden=()=>{ if(!G.erg.length&&!G.erst){ frisch(); return; } offen=wv=-1; N.beende(G); sichern(); weiter(); };
function schluss(){ zeige(`<h2 class="mitte">Serie beenden?</h2><p class="gnf">${folge()}</p>`+knopf('Weiterspielen','kN')+knopf('Beenden','kJ','leise rot')); $('kN').dataset.zu=1; klick('kN',weiter); klick('kJ',beenden); }
function woche(W,w){ zeige(`<h2 class="mitte">Woche ${W%100}</h2>${w.karte?`<div class="gnn"><strong>${w.nr}</strong><span>${w.nr===1?'Sieg':'Siege'}</span></div>`:'<p class="gnf">Dein Versuch läuft in einem anderen Spielstand.</p>'}<p class="gnf">Montag kommt eine neue.</p>`+(w.karte?knopf('Teilen','kS'):'')+knopf(wLage().p?'Weiter üben':'Üben, zählt nicht','kU','leise')+knopf('Zurück','kZ','leise')); if(w.karte) klick('kS',()=>GNKARTE.seite(w.karte,()=>woche(W,w))); klick('kU',()=>{ const p=wLage().p; p?wechsle(p):wochenStart(W); }); klick('kZ',weiter); }
/* Aussehen: Trikot, Ball, Platz. Wer ein Street Level schafft, bekommt etwas dazu, nie Stärke */
const LART=[['hemd','Trikot'],['ball','Ball'],['platz','Platz']], hx=c=>typeof c==='number'?hex(c):c, PROBE={hemd:t=>[hx(t.jersey),t.num,hx(t.shorts)],ball:t=>t?[t[0],t[1],t[2]]:['#ff8a2a','#3b1a12','#ff8a2a'],platz:t=>t?t.f===1?['#e07536','#fff4dc','#8f2f4a']:['#42465f','#ffd23f','#b8303f']:['#4a4fbe','#fff4dc','#16a79a']};
let zuL=''; function aussehen(){ platzTyp(); zeige('<h2>Aussehen</h2>'+LART.map(([a,t])=>`<div class="gnp"><b>${t}</b>${N.LOOKS[a].map(([n,ab,d],i)=>{ const [f,g,h]=PROBE[a](d),o=N.offen(R,a,i); return `<button data-a="${a}" data-i="${i}" aria-label="${n}" aria-pressed="${N.look(R,a)===i}" class="l${a}${o?'':' zu'}" style="--f:${f};--g:${g};--h:${h}"><i></i>${o?'':ZEICHEN('clamps')}</button>`; }).join('')}</div>`).join('')+`<p class="gnx">${zuL}</p>`+knopf('Fertig','kZ'));
 tippe('[data-a]',b=>{ const a=b.dataset.a,i=+b.dataset.i; if(N.offen(R,a,i)){ (R.look||(R.look={}))[a]=i; zuL=''; rekord(); } else zuL='Schaffe Street Level '+N.LOOKS[a][i][1]; aussehen(); }); klick('kZ',()=>{ zuL=''; typ(); }); }
/* 2. Who's got next? */
const wort=c=>{ const s=SPIELWEISE[c.wort||c.stil]; return `<small>${ZEICHEN(c.wort||c.stil)} ${s[0]}</small>`; };
function next(){ if(wahl>=G.ang.length) wahl=0; hinten(); const scout=G.vor.includes('scout'),letzte=G.nr===N.GW.spiele-1;
 zeige(punkte()+`<h2 class="mitte">${letzte?'„We got next.“':'Who’s got next?'}</h2><div class="gnc">`+G.ang.map((a,i)=>{ const c=N.crew(G,a); return `<button data-i="${i}" aria-pressed="${i===wahl}" style="border-color:${hex(c.farbe.rand||c.farbe.jersey)}"><b>${esc(c.name)}${c.hart?`<i class="hart" aria-label="schwer, 2 Belohnungen">${ZEICHEN('heat')}</i>`:''}</b>${wort(c)}${i===wahl?balken(N.team(c.leute))+(scout&&!letzte?`<em>${SPIELWEISE[c.stil][1]}</em>`:''):''}</button>`; }).join('')+'</div>'+knopf('Check Ball','kW')+'<div class="gnq"><button id="kM"><b>Team</b></button>'+(G.wo?eigeneK():R.n?wochenK(1):'')+'<button id="kE"><b>Beenden</b></button></div>');
 tippe('[data-i]',b=>{ wahl=+b.dataset.i; next(); }); klick('kW',()=>{ N.los(G,G.ang[wahl],R); wahl=0; sichern(); weiter(); }); klick('kM',()=>{ offen=-1; mein(); }); klick('kE',schluss); if($('kWo')) klick('kWo',zurWoche); if($('kEi')) klick('kEi',zurEigenen); }
/* 4. Drei Karten */
const karte=k=>{ if(k.art==='mit'){ const p=N.neuer(G); return {n:p.name,b:bild(p,farben()),t:`${N.EIG[p.eig][0]}: ${N.EIG[p.eig][1]}`,s:p.star}; } if(k.art==='auf'){ const f=N.schaltet(G,k.id); return {n:N.AUF[k.id][0],b:ZEICHEN(k.id),t:N.AUF[k.id][2],f}; } return {n:N.VOR[k.id][0],b:ZEICHEN(k.id),t:N.VOR[k.id][1]}; };
function sieg(){ hinten(); const e=G.erg[G.erg.length-1],K=G.karten.map(karte),k=K[offen]; zeige(`<h2 class="mitte">Sieg ${e[1]}:${e[2]}</h2><div class="gnd karten${K.length<3?' zweier':''}">`+K.map((q,i)=>`<button data-i="${i}" class="${G.karten[i].art}" aria-pressed="${i===offen}"><span class="zb">${q.b}${q.s?'<i class="stern">★</i>':''}</span><b>${esc(q.n)}</b></button>`).join('')+'</div>'+(k?`<p class="gnx">${k.f&&k.f.length?`<b>Schaltet ${k.f.join(' und ')} frei</b>`:esc(k.t)}</p>`+knopf(G.karten[offen].art==='mit'?'Ansehen':'Nehmen','kW'):`<p class="gnx">${G.nimm>1?`Wähle ${G.nimm} Belohnungen`:'Wähle eine Belohnung'}</p>`));
 tippe('[data-i]',b=>{ offen=+b.dataset.i; sieg(); }); if(k) klick('kW',()=>{ const i=offen; offen=-1; N.nimm(G,i,R); geht=-1; if(G.st!=='tausch') Ton.perfekt&&Ton.perfekt(); sichern(); weiter(); }); }
/* 5. Tausch: oben der Neue, darunter meine zwei. Wer angetippt ist, wird verglichen. Der größte Gewinn ist vorgewählt */
let geht=-1; function tausch(){ hinten(); const n=N.neuer(G),t=farben(),D=G.team.map(p=>N.gesamt(n.w)-N.gesamt(p.w)),moegl=[0,1].filter(i=>N.tauschbar(G,i,n)); if(!moegl.includes(geht)) geht=moegl.sort((a,b)=>D[b]-D[a])[0]; const p=G.team[geht],d=D[geht];
 const kopf=(p,t,nur)=>`${bild(p,t)}<span><b>${esc(p.name)}${p.star?' ★':''}</b><small>${nur?ZEICHEN(p.eig):N.EIG[p.eig][0]}</small></span><strong>${N.gesamt(p.w)}</strong>`;
 zeige(`<div class="gnk neu">${kopf(n,t)}</div><p class="gnf">Wer geht?</p><div class="gnw">`+G.team.map((p,i)=>`<button class="gnk" data-i="${i}" aria-pressed="${i===geht}" ${N.tauschbar(G,i,n)?'':'disabled'}>${kopf(p,WIR(),1)}</button>`).join('')+`</div><div class="gnu ${d>0?'plus':d<0?'minus':''}">${d>0?'▲ Upgrade +'+d:d<0?'▼ Schwächer −'+-d:'Gleich stark'}</div>`+vergleich(p.w,n.w)+knopf(esc(p.name)+' tauschen','kT')+knopf('Zurück','kN','leise'));
 tippe('[data-i]',b=>{ geht=+b.dataset.i; tausch(); }); klick('kT',()=>{ N.tausche(G,geht,R); if(window.DATEN&&DATEN.hirsch) DATEN.hirsch('tausch',d); geht=-1; sichern(); weiter(); }); klick('kN',()=>{ N.tausche(G,-1,R); geht=-1; sichern(); weiter(); }); }
/* 6. Mein Team, zwischen den Spielen */
let wv=-1; function mein(){ const h=held(),L=[{...h,w:G.w,ich:1},...G.team]; zeige('<h2>Mein Team</h2><div class="gne">'+L.map((p,i)=>`<button class="gnk" data-i="${i}" aria-expanded="${i===offen}">${bild(p,WIR())}<span><b>${esc(p.name)}${p.star?' ★':''}</b><small>${p.ich?N.TYP[G.typ].name:ZEICHEN(p.eig)+' '+N.EIG[p.eig][0]}</small></span><strong>${N.gesamt(p.w)}</strong></button>`+(i===offen?`<div class="gna">${WERTE.map(([k,t])=>`<span>${t}</span><i><u style="width:${p.w[k]}%"></u></i><b>${p.w[k]}</b>`).join('')}</div>`:'')).join('')+'</div>'+(G.vor.length?'<div class="gnz">'+G.vor.map((k,i)=>`<button data-v="${i}" aria-pressed="${i===wv}" aria-label="${N.VOR[k][0]}">${ZEICHEN(k)}</button>`).join('')+'</div>'+(wv>=0&&G.vor[wv]?`<p class="gnx"><b>${N.VOR[G.vor[wv]][0]}</b> ${N.VOR[G.vor[wv]][1]}</p>`:''):'')+knopf('Zurück','kZ'),1);
 tippe('[data-i]',b=>{ const i=+b.dataset.i; offen=offen===i?-1:i; wv=-1; mein(); }); tippe('[data-v]',b=>{ const i=+b.dataset.v; wv=wv===i?-1:i; offen=-1; mein(); });
 klick('kZ',()=>{ offen=wv=-1; weiter(); }); }
/* Niederlage: noch einmal gegen dieselben, wenn noch eine Wiederholung da ist. Sonst ist Schluss */
function aus(){ if(G.rib<1){ N.beende(G); sichern(); weiter(); return; } hinten(); zeige(`<h2 class="mitte">Verloren</h2><p class="gns">${G.m}<span>:</span>${G.g}</p>`+knopf('Run it back','kW')+knopf('Serie beenden','kN','leise')); klick('kW',()=>{ N.nochmal(G,R); sichern(); weiter(); }); klick('kN',()=>{ N.beende(G); sichern(); weiter(); }); }
/* 7. Ende */
function ende(){ if(!N.gebucht(G)){ const erst=!G.gebucht; N.buche(R,G,held()); if(G.erst&&R.woche&&R.woche.id===G.wo) R.woche.karte=karteD(); rekord(); if(window.DATEN&&DATEN.hirsch) DATEN.hirsch('serie',{typ:N.TYP[G.typ].name+(G.wo?', Woche '+G.wo%100+(G.erst?'':' geübt'):G.lv?', Street Level '+G.lv:'')+(erst?'':', weitergespielt'),nr:G.nr,log:G.log.slice(G.lg||0),vor:G.vor}); G.lg=G.log.length; sichern(); }
 hinten(); const alles=G.nr>=N.GW.spiele,mehr=N.kannWeiter(G); zeige((alles?`<h2 class="mitte gnkr">${ZEICHEN('oneman')} ${N.NAME}!</h2>`:'')+(marke()?`<p class="gnm">${marke()}</p>`:'')+`<div class="gnn"><strong>${G.nr}</strong><span>${G.nr===1?'Sieg':'Siege'}</span></div>${G.neuLv?`<p class="gnf gnrek">${G.neuLv>5?'Alle Street Levels geschafft':'Street Level '+G.neuLv+' ist frei'}</p>`:G.rekord?'<p class="gnf gnrek">Neuer Rekord</p>':''}`+(mehr?knopf('Weiterspielen','kX')+'<div class="zwei">'+knopf('Noch mal','kW','leise')+knopf('Teilen','kS','leise')+'</div>':knopf(G.wo&&park()?'Zu meiner Serie':'Noch mal','kW')+(G.nr?knopf('Teilen','kS','leise'):''))); klick('kW',()=>{ const p=park(); G.wo&&p&&!p.wo?wechsle(p):frisch(); }); if(mehr) klick('kX',()=>{ N.weiterspielen(G); offen=geht=-1; sichern(); weiter(); }); if(G.nr) klick('kS',()=>GNKARTE.seite(karteD(),ende)); }
const karteD=()=>({marke:marke(),name:held().name,typ:N.TYP[G.typ].name,nr:G.nr,spiele:N.GW.spiele,rekord:G.rekord,vor:G.vor,erg:G.erg.filter((e,i)=>e[1]>e[2]||i===G.erg.length-1).slice(0,N.GW.spiele).map(e=>{ const c=N.CREWS[e[0]]||N.FINALE[e[0]]; return [c.kurz,e[1],e[2],hex(c.farbe.rand||c.farbe.jersey)]; }),team:[{...held().look,name:held().name},...G.team.map(p=>p.look)].map(l=>({...l,...hemd(),band:hemd().shorts,sleeve:l.sleeve??l.skin}))});
function frisch(){ G=N.neu(); wahl=0; offen=geht=wv=-1; sichern(); weiter(); }

/* ---------- Spiel ---------- */
/* Im Spiel ist von den Vorteilen nichts zu sehen. Wirkt einer, erscheint sein Symbol kurz unter dem Spielstand */
function leiste(){ const L=$('vorL'),k=G.st==='spiel'?G.vor.join():''; if(L.stand!==k){ L.stand=k; L.innerHTML=G.vor.map(v=>`<i data-k="${v}">${ZEICHEN(v)}</i>`).join(''); } L.hidden=!k; }
const leuchte=k=>{ const e=$('vorL').querySelector(`[data-k="${k}"]`); if(!e) return; e.classList.remove('an'); void e.offsetWidth; e.classList.add('an'); };
/* Testdaten: mitzählen (G.z) und jedes beendete Spiel einmal melden (G.gez = schon gemeldet). Darf das Spiel nie stören */
function zaehle(e,s){ const z=G.z; if(!z) return; const h=s.hero,t=e.type; if(t==='wechsel') z[s.def?'a':'b']++; else if(t==='zuruf') z.ruf++; else if(t==='mshot'&&!s.def&&s.passer===h){ z.x[0]++; if(e.made) z.x[1]++; } else if(t==='steal'||t==='block'){ const p=e.d||e.by; if(p&&p.team==='a'){ z.x[2]++; if(p===h) z.x[3]++; } } else if(t==='foul'&&!s.def) z.x[4]++;
 else if(t==='shot'&&!s.ft){ const k=e.art?'Dunk':e.lay?'Korbleger':e.three?'Dreier':'Midrange',w=z.w[k]||(z.w[k]=[0,0,0,0,0,0,0]),f=['perfekt','gut','früh','spät'].indexOf(e.gr); w[0]++; if(e.made) w[1]++; if(f>=0) w[2+f]++; if(e.c>.6) w[6]++; } }
function melde(){ if(!window.DATEN||!DATEN.hirsch) return; for(let i=G.gez||0;i<G.erg.length;i++){ const [id,m,g,st,hart]=G.erg[i],c=N.CREWS[id]||N.FINALE[id]; DATEN.hirsch('spiel',{nr:G.erg.slice(0,i).filter(e=>e[1]>e[2]).length+1,m,g,crew:c.kurz,st,hart,r:Object.keys(G.mem&&G.mem.b.r||{}).filter(k=>G.mem.b.r[k]>.5),z:i===G.erg.length-1&&G.st!=='spiel'?G.z:null}); } G.gez=G.erg.length; }
const tur={get S(){ return G; },get ziel(){ return N.ziel(G); },ort:'frei',get zeit(){ return zeit(); },get rand(){ return rand(); },gn:1,params:()=>{ leiste(); return N.params(G,zeig); },koepfe,team:farben,live(){},korb:(wir,pts)=>N.korb(G,wir,pts),matchball:()=>N.matchball(G),get letztes(){ return G.nr===N.GW.spiele-1; },get hof(){ return boden(); },get ball(){ return wahlL('ball'); },
 geste(i){ const c=EINLAUF.AUF[G.wer.id]; return c&&(c.g[i]||c.g[0]); }, get clipV(){ const c=film(); return c?c.v:0; }, clip(A,v){ clip={A,v,seed:G.seed,k:koepfe(),geg:farben()}; },
 weiter(o,side,foul,bonus){ const s=SPIEL.sim,z=G.z; if(z){ z.t+=s?s.t:0; if(!G.ft&&!(o.why==='foul'&&!o.ft)) z[side==='off'?'a':'b']++; } const e=N.weiter(G,o,side,foul,bonus,s&&s.gn); if(e) melde(); sichern(); return e; },
 ereignis(e,s){ if(e.type==='cross'&&e.res==='ankle') G.anks++; if(e.type==='vorteil') leuchte(e.k); zaehle(e,s); }, name:k=>N.VOR[k][0],
 halte(z){ sichern(); setze(SZ(),JSON.stringify({...z,k:kenn()})); },
 szene(){ let z; try{ z=JSON.parse(lies(SZ())); }catch(e){} return z&&z.v===VERSION&&z.k===kenn()?z:null; },
 fertig:()=>{ $('vorL').hidden=true; offen=-1; weiter(); }};
function spiel(){ $('kar').hidden=$('ecke').hidden=$('heim').hidden=true; SPIEL.turnier(tur); leiste(); }
function weiter(){ $('vorL').hidden=true; ({typ,wahl:next,spiel,sieg,tausch,aus,ende}[G.st])(); }

/* Testansicht: je Gegner die gewählte Aktion mit Wert, oben links das Gedächtnis (Stärke der Reaktion 0 bis 1) */
function test(g,sim,proj){ if(!zeig||!sim.gn) return; g.save(); g.font='600 13px Kanit,sans-serif'; g.textAlign='center'; g.lineWidth=4; g.strokeStyle='#1f1c4d'; const T=(t,x,y,f)=>{ g.strokeText(t,x,y); g.fillStyle=f; g.fillText(t,x,y); };
 for(const p of sim.B){ const q=proj(p.x,2.3,p.z),k=p.k||{}; T(sim.def?(p===sim.H&&k.sagt||k.art||'steht'):sim.kh.d===p?'hilft '+sim.kh.art:p.man===sim.H?'am Ball'+(p.hal?' '+p.hal:''):p.hal||'deckt '+(p.man?p.man.i:''),q.x,q.y-8,'#fff4dc'); }
 g.textAlign='left'; const m=sim.gn.mem.b,L=Object.entries(m.r).map(([k,v])=>k+' '+v); ['Stufe '+sim.gn.st.b+', '+m.n+' Angriffe'+(m.plan?', '+m.plan:''),...L].forEach((t,i)=>T(t,12,130+i*17,i?'#ffd23f':'#8df0ff')); g.restore(); }
let zahl=0; $('einT').addEventListener('click',()=>{ if(++zahl<5) return; zahl=0; zeig=!zeig; setze(TEST,zeig?'1':'0'); Ton.init(); Ton.klick(); $('einT').textContent=zeig?'Testansicht an':'Testansicht aus'; if(window.SPIEL) SPIEL.probenL(); });
/* Pause im Spiel: „Serie beenden“ fragt auf demselben Blatt nach. Ist das Spiel schon entschieden, zählt es erst, dann kommt der Knopf nicht */
const nachfrage=an=>{ $('ein').classList.toggle('frage',an); $('serT').textContent=an?folge():''; $('serB').textContent=an?'Beenden':'Serie beenden'; if(an){ $('einT').textContent='Serie beenden?'; $('einZu').textContent='Weiterspielen'; } };
$('serB').onclick=()=>{ Ton.init(); Ton.klick(); if(!$('ein').classList.contains('frage')){ nachfrage(true); return; } nachfrage(false); $('ein').hidden=true; beenden(); };
/* Öffnen: die laufende Serie dieses Spielstands oder eine neue */
window.GNUI={get testAn(){ return zeig; },auf(){ platz=KARH.platz||0; R=N.ladeR(lies(REK)); G=N.lade(lies(KEY()))||N.neu(); wahl=0; offen=geht=wv=-1; melde(); sichern(); weiter(); },test,
 pause(da){ nachfrage(false); $('serB').hidden=!(da&&G&&G.st==='spiel'&&!N.vorbei(G)); },get G(){ return G; },get R(){ return R; },
 /* Für den Knopf im Hauptmenü: wie weit ist die laufende Serie? */ stand(i){ const g=N.lade(lies('rookie2_gotnext'+ENDG[i])); return g&&g.st!=='typ'&&g.st!=='ende'?g.nr+1:0; }};
}
