'use strict';
/* Bildschirme für Vertrag, Geld und Zuhause. Regeln in geld.js, Zeichnungen in zuhause.js. Jede Funktion in NBAUI heißt wie ihre Phase. */
{
const $=i=>document.getElementById(i), {tip,zahlen,tabs,tabKlick,zeige,G,klick,esc,hex,kar,weiter,sichern,seite,fokusWahl,fokusKlick}=KARH, R=KARRIERE, A=R.nba, M=R.gd, H=R.trade, N=NAMEN, T=A.team, D=M.dollar;
const weg=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); }), jede=(sel,f)=>{ for(const b of kar.querySelectorAll(sel)) b.onclick=()=>{ if(b.disabled) return; Ton.init(); Ton.klick(); f(b.value,b); }; };
const haus=(K,neu)=>ZUHAUSE.bild(K,neu);

/* ---------- Vertrag ---------- */
const echo=(K,t)=>{ const e=K.sommer.echo; return e&&(!t||e.t===t)?`<div class="neues ${e.ok?'gut':'schlecht'}">${e.text}</div>`:''; };
/* Ein Angebot: Gehalt groß, dazu Laufzeit, Rolle und Team. Antippen erklärt. */
const STARK={Titelkandidat:4,Stark:3,Mittelfeld:2,Schwach:1}, sterne=t=>`<span class="staerke" role="img" aria-label="Team: ${t}">${[1,2,3,4].map(i=>`<i class="${i<=STARK[t]?'an':''}"></i>`).join('')}</span>`;
function vier(K,o,verl){ const s=M.staerke(K,o); return tip(`<div class="konto"><b>${D(o.gehalt)}</b></div><div class="zahl klein">${[[M.jahreT(o.jahre),'Laufzeit'],[o.rolle,'Rolle'],[sterne(s.text),s.text]].map(z=>`<div><b>${z[0]}</b><span>${z[1]}</span></div>`).join('')}</div>`,
 'Das Gehalt kommt jeden Sommer. '+(verl?'Der Vertrag zählt erst, wenn dein jetziger endet. ':'')+(o.huerde?'Hier spielen schon Stars, der Aufstieg ist schwerer. ':'Alle 5 Spiele prüft der Coach deine Rolle. ')+'Team: Nummer '+s.n+' von 30'+(o.mit?', mit neuem Mitspieler':'')+'.'+(verl?'':o.typ==='treue'?' Dein Stand bei Coach und Team bleibt.':' Bei Coach und Team fängst du in der Mitte an.')); }
function vertrag(K){ const S=K.sommer,O=S.angebote,arm=O[0].typ==='mindest';
 zeige(`<h2>${arm?'Nur ein Angebot':'Vertragsangebote'}</h2>`+echo(K)+'<div class="angeb">'
  +O.map((o,i)=>{ const t=T(o.t); return `<button class="karte" value="${i}" style="border-color:${hex(t.jersey)}"><b>${t.name}<i>${D(o.gehalt)}</i></b><span class="reihe">${M.jahreT(o.jahre)}${o.typ==='treue'?'<strong>dein Team</strong>':''}${sterne(M.staerke(K,o).text)}</span></button>`; }).join('')+'</div>',0,BILDER.bild('vertrag',K)); jede('.angeb button',v=>angebot(K,O[+v])); }
function angebot(K,o){ const W=M.wuensche(K,o);
 zeige(`<h2>Vertragsangebot</h2><p class="unter">${T(o.t).name}</p>`+echo(K,o.t)+vier(K,o)+G('Unterschreiben','kW')+(W.length?G('Verhandeln','kV','leise'):'')+(K.sommer.angebote.length>1?G('Zurück','kZ','leise'):''),0,BILDER.bild('vertrag',K));
 weg('kW',()=>{ M.unterschreibe(K,o); R.weiter(K); }); if($('kV')) klick('kV',()=>verhandeln(K,o)); if($('kZ')) klick('kZ',()=>vertrag(K)); }
/* Punkte = Risiko. Was der Wunsch bringt und warum er riskant ist, steht beim gewählten. */
function verhandeln(K,o){ const S=K.sommer,W=M.wuensche(K,o); let an=null;
 zeige(tip(`<h2>Vertrag verhandeln</h2><p class="unter" style="margin:0">${S.fragen===1?'Noch 1 Wunsch':'Noch '+S.fragen+' Wünsche'}</p>`,'Die Punkte zeigen das Risiko. Sagen sie Nein, sinkt das Gehalt. Bei hohem Risiko kann das Angebot ganz weg sein.')+'<div class="wahlk wunsch">'
  +W.map(([art,n,t])=>{ const z=M.risiko(K,o,art); return `<button value="${art}" aria-pressed="false"><b>${n}<span class="risiko r${z.stufe}" role="img" aria-label="Risiko ${z.name}">${[0,1,2].map(i=>`<i class="${i<=z.stufe?'an':''}"></i>`).join('')}</span></b><small>${t}${z.stufe?'. '+z.grund:''}</small></button>`; }).join('')+'</div>'+G('Fordern','kW')+G('Zurück','kZ','leise'),0,BILDER.bild('vertrag',K));
 const b=$('kW'); b.disabled=true; jede('.wunsch button',(v,x)=>{ an=v; for(const y of x.parentNode.children) y.setAttribute('aria-pressed',y===x); b.disabled=false; b.textContent=v==='bluff'?'Bluffen':'Fordern'; });
 klick('kW',()=>{ if(!an) return; const e=M.fordere(K,o,an); sichern(); e&&e.weg?vertrag(K):angebot(K,o); }); klick('kZ',()=>angebot(K,o)); }
function verlaengern(K){ const o=K.sommer.verl; zeige(`<h2>Vertrag verlängern?</h2><p class="unter">${T(o.t).name}</p>`+vier(K,o,1)+G('Verlängern','kW')+G('Abwarten','kN','leise'),0,BILDER.bild('vertrag',K)); weg('kW',()=>{ M.verlaengere(K,1); R.weiter(K); }); weg('kN',()=>{ M.verlaengere(K,0); R.weiter(K); }); }

/* ---------- Geld verteilen: im Sommer, dazu Einkaufen nach jedem Block (q.saison) ---------- oben die Angebote, darunter alles zum Aufklappen */
let offen='';
const fach=(id,name,was,h)=>`<details class="fach" data-f="${id}" ${offen===id?'open':''}><summary><b>${name}</b><span>${was}</span></summary>${h}</details>`, nur=(K,f)=>!!M.probe(K,f);
function geld(K,halt){ const q=K.kasse,L=K.liga,B=K.besitz,y=halt?kar.scrollTop:0,stab=Object.entries(q.stab).filter(z=>z[1]).length, kand=M.talentVon(K,L.team,0)||q.kand, erst=L.jahr===1&&!L.los, sai=!!q.saison, bau=!erst&&!sai&&R.platz.naechste(K), rest=M.GW.gross-M.grossN(K,q), GRP=`<p class="unter">Noch ${rest} ${rest===1?'großer Kauf':'große Käufe'} dieses Jahr</p><div class="tasten">`;
 const taste=(art,v,an,titel,text,preis,f)=>`<button data-a="${art}" value="${v}" aria-pressed="${!!an}" ${an||nur(K,f)?'':'disabled'}><b>${titel}<i>${preis}</i></b>${text?`<small>${text}</small>`:''}</button>`;
 const taste0=(s,an,f)=>taste('kauf','extra:'+s[0],an,s[1],[s[3]&&!B.war.includes(s[0])?'Image +'+s[3]:'',s[6]?'Team '+(s[6]>0?'+':'−')+Math.abs(s[6])+' je Sommer':'',{meer:'+'+M.GW.meer+' Energie je Block',jet:'Topspiele kosten '+M.GW.jet+' Energie weniger'}[s[0]]||'',M.unterhalt('extra',s[0])?D(M.unterhalt('extra',s[0]))+' Unterhalt':''].filter(Boolean).join(' · '),D(s[2]),f);
 const extras=()=>M.GROSS.extra.filter(s=>!M.hat(K,'extra',s[0])).map(s=>M.nebenbei(s[0])?taste0(s,q.extra.includes(s[0]),z=>{ z.extra.push(s[0]); }).replace('data-a="kauf" value="extra:','data-a="extra" value="'):taste0(s,q.kauf&&q.kauf[1]===s[0],z=>{ z.kauf=['extra',s[0]]; })).join('');
 const team=[q.essen?'Teamessen':'',q.rookie&&kand?kand.name:''].filter(Boolean).join(', ')||'–', kaufVon=art=>q.kauf&&q.kauf[0]===art?M.sache(...q.kauf)[1]:'–';
 const gross=art=>M.GROSS[art].filter(s=>!M.hat(K,art,s[0])).map(s=>taste('kauf',art+':'+s[0],q.kauf&&q.kauf[1]===s[0],s[1],[s[3]&&!B.war.includes(s[0])?'Image +'+s[3]+(s[4]?', Coach −'+-s[4]:''):'',s[0]==='anwesen'?'Eigener Court, 4,5 Mio. $ Unterhalt':''].filter(Boolean).join(' · '),D(s[2]),z=>{ z.kauf=[art,s[0]]; })).join('');
 zeige(`<h2>${sai?'Einkaufen':'Verteile dein '+(erst?'erstes ':'')+'Gehalt'}</h2>`+tip(`<div class="konto"><b>${D(M.frei(K))}</b></div>`,q.ein.map(e=>e[0]+' '+(e[1]<0?'−':'+')+D(Math.abs(e[1]))).join('<br>')+'<br>Was übrig bleibt, sparst du.')+NBAUI.angebote(K,q)+NBAUI.kartonKnopf(K)
  +fach('stab','Betreuer',stab?stab+'/4':'–',Object.entries(M.STAB).map(([k,s])=>`<div class="stab"><b>${s[0]}</b><div>${[0,1,2].map(n=>`<button data-a="stab" value="${k}:${n}" aria-pressed="${q.stab[k]===n}" ${q.stab[k]===n||nur(K,z=>{ z.stab[k]=n; })?'':'disabled'}>${n?D(M.STUFE[n]/M.GW.raten).replace(/\s\$/,'').replace('.000',' Tsd.'):'ohne'}</button>`).join('')}</div><small>${s[q.stab[k]||1]}${k==='berater'?' (nächster Vertrag)':''}</small></div>`).join('')+'<p class="unter">Preis je Block, läuft weiter</p>')
  +(sai?'':fach('team','Team',team,'<div class="tasten">'+taste('essen',1,q.essen,'Teamessen','Team +'+M.GW.essen,D(1000),z=>{ z.essen=1; })+(kand?taste('rookie',1,q.rookie,kand.name+' fördern',kand.n?'Schon '+M.jahreT(kand.n)+' bezahlt':'In 2 bis 3 Jahren ein starker Mitspieler',D(1000),z=>{ z.rookie=1; }):'')+'</div>'))
  +fach('wohnen','Wohnen',kaufVon('wohnen'),GRP+gross('wohnen')+'</div>')
  +fach('auto','Auto',kaufVon('auto'),GRP+gross('auto')+'</div>')
  +fach('klein','Style',q.klein.length?q.klein.length+' neu':'–','<div class="tasten eng">'+N.KLEIN.filter(s=>!B.klein.includes(s[0])).map(s=>taste('klein',s[0],q.klein.includes(s[0]),`<u style="background:${s[4]?hex(s[4]):'transparent'}"></u>${s[2]}`,'',D(s[3]).replace(/\.000\s\$/,' Tsd.'),z=>{ z.klein.push(s[0]); })).join('')+'</div>')
  +(erst||M.GROSS.extra.every(s=>M.hat(K,'extra',s[0]))?'':fach('extra','Extras',[...q.extra.map(i=>M.sache('extra',i)[1]),kaufVon('extra')].filter(t=>t!=='–').join(', ')||'–',GRP+extras()+'</div>'))
  +(bau?fach('platz','Freiplatz',q.platz?bau[0]:'–','<div class="tasten">'+taste('platz',1,q.platz,bau[0],['Neues Brett, neues Netz','Du gestaltest ihn selbst. Stärkere Gegner','Das Finale steigt bei Nacht','Publikum und NBA-Stars','Die Baustelle beginnt','Mit deinem Namen'][R.platz.von(K).stufe],D(bau[1]),z=>{ z.platz=bau[1]; })+'</div>'):'')
  +G(sai?'Fertig':M.kosten(q)?'Fertig':'Alles sparen','kW'),1,haus(K,q)); if($('kK')) klick('kK',()=>NBAUI.karton(K,()=>geld(K,1))); for(const b of kar.querySelectorAll('[data-o]')) b.onclick=()=>{ if(b.disabled) return; Ton.init(); Ton.klick(); NBAUI.nimm(K,+b.dataset.o); sichern(); geld(K,1); };
 kar.scrollTop=y; for(const d of kar.querySelectorAll('.fach')) d.ontoggle=()=>{ if(d.open){ offen=d.dataset.f; for(const e of kar.querySelectorAll('.fach')) if(e!==d) e.open=false; } else if(offen===d.dataset.f) offen=''; };
 jede('[data-a]',(v,b)=>{ const a=b.dataset.a,[x,n]=v.split(':'); M.waehle(K,z=>{ if(a==='stab') z.stab[x]=+n; else if(a==='kauf') z.kauf=z.kauf&&z.kauf[1]===n?null:[x,n]; else if(a==='extra') z.extra=z.extra.includes(v)?z.extra.filter(i=>i!==v):[...z.extra,v]; else if(a==='klein') z.klein=z.klein.includes(x)?z.klein.filter(i=>i!==x):[...z.klein,x]; else if(a==='platz') z.platz=z.platz?0:bau[1]; else z[a]=z[a]?0:1; }); sichern(); geld(K,1); });
 weg('kW',()=>{ offen=''; if(sai&&!M.kosten(q)&&!q.ang.length&&JSON.stringify(q.stab)===JSON.stringify(K.stab)) return M.ladenZu(K); M.kasseFertig(K); if(!sai) R.weiter(K); }); }

/* ---------- Zuhause: anschauen, wechseln, verkaufen ---------- r = Reiter, zu = wohin „Zurück“ führt */
function zuhause(K,halt,r,zu){ const B=K.besitz,y=halt?kar.scrollTop:0; r=r||'wohnen'; zu=zu||weiter;
 const gross=art=>M.GROSS[art].filter(s=>M.hat(K,art,s[0])).map(s=>`<div class="habe"><button data-n="${art}" value="${s[0]}" aria-pressed="${B.an[art]===s[0]}">${s[1]}</button>${s[2]?`<button class="vk" data-v="${art}" value="${s[0]}">Verkaufen<small>+${D(M.erloes(art,s[0]))}</small></button>`:''}</div>`).join('');
 const kl=(art,start)=>[[start,art,art==='schuh'?'Alte Treter':'Alter Ärmel',0,art==='schuh'?B.shoe0:0x2a1650],...(art==='schuh'&&K.schuh?[['sig','schuh',K.schuh.name,0,K.schuh.farbe]]:[]),...(art==='arm'?[['arm1','arm','Ohne Ärmel',0,0]]:[]),...N.KLEIN.filter(s=>s[1]===art&&B.klein.includes(s[0])),...(art==='schuh'?N.KARTON.filter(k=>B.karton.includes(k[0])).map(k=>[k[0],'schuh',k[2],0,k[3]??B.shoe0]):[])].map(s=>`<button data-k="1" value="${s[0]}" aria-pressed="${B.an[art]===s[0]}"><u style="background:${s[4]?hex(s[4]):'transparent'}"></u>${s[2]}</button>`).join('');
 const ex=M.GROSS.extra.filter(s=>M.hat(K,'extra',s[0])),groesser=ex.some(s=>!M.nebenbei(s[0])), exL=ex.map(s=>`<div class="habe"><div class="ding">${s[0]==='hund'&&K.merk.hund||s[1]}</div>${s[0]==='hund'?'':`<button class="vk" data-v="extra" value="${s[0]}">Verkaufen<small>+${D(M.erloes('extra',s[0]))}</small></button>`}</div>`).join(''); if(r==='extra'&&!ex.length) r='wohnen';
 zeige(`<div class="konto"><b>${D(K.geld)}</b></div>`+tabs([['wohnen','Wohnen'],['auto','Auto'],['style','Style'],...ex.length?[['extra','Extras']]:[]],r)+(r==='extra'?exL:r==='style'?'<div class="tragen">'+kl('schuh','schuh0')+kl('arm','arm0')+'</div>':gross(r))+G('Zurück','kW'),1,r==='extra'&&groesser?ZUHAUSE.meer(K):haus(K));
 kar.scrollTop=y; klick('kW',zu); tabKlick(v=>zuhause(K,0,v,zu)); const neu=()=>{ sichern(); zuhause(K,1,r,zu); }; jede('[data-n]',(v,b)=>{ M.nutze(K,b.dataset.n,v); neu(); }); jede('[data-k]',v=>{ M.trage(K,v); neu(); });
 jede('[data-v]',(v,b)=>{ if(!b.dataset.ja){ b.dataset.ja=1; b.firstChild.textContent='Wirklich?'; return; } M.verkaufe(K,b.dataset.v,v); neu(); }); }
function seiteVertrag(K,zu,kopf=''){ const V=K.vertrag,S=Object.entries(K.stab).filter(z=>z[1]),n=V.bis-K.liga.jahr;
 seite(`<h2>Vertrag</h2>${kopf}<div class="karte" style="border-color:${hex(T(K.liga.team).jersey)}"><b>${T(K.liga.team).name}<i>${D(V.gehalt)}</i></b><span>${n>0?'Noch '+M.jahreT(n+1):'Letztes Jahr'}</span></div>`
  +(V.folge?`<div class="karte" style="border-color:#5dff9b"><b>Danach<i>${D(V.folge.gehalt)}</i></b><span>${M.jahreT(V.folge.jahre)}</span></div>`:'')
  +(S.length?'<h3>Betreuer</h3>'+S.map(([k,n])=>tip(`<div class="en"><span>${M.STAB[k][0]}</span></div>`,n>1&&['trainer','berater','analyst'].includes(k)?M.STAB[k][1]+'. '+M.STAB[k][2]+'.':M.STAB[k][n]+'.')).join(''):'')+(H.offen(K)&&K.liga.tr.w?`<p class="mitte">Trade gefordert: ${K.liga.tr.w.map(t=>T(t).name).join(' oder ')}</p>`:'')+(H.darf(K)?G('Trade fordern','kF','leise'):''),zu); if($('kF')) klick('kF',()=>NBAUI.tradeFordern(K,weiter)); }
/* Mit Trainer Stufe 2: Schwerpunkte auch in der Saison ändern */
function schwerpunkte(K,zu){ zeige('<h2>Trainingsschwerpunkte</h2>'+fokusWahl(A.fokusse(K))+G('Fertig','kW'),1,haus(K)); fokusKlick(k=>{ A.fokus(K,k); return A.fokusse(K); }); klick('kW',zu||weiter); }
/* ---------- Markenzeichen und eigener Schuh ---------- Regeln in schuh.js */
const SH=R.sh;
function mz(K){ const k=SH.neu(K),Q=k in SH.AKTION?SH.neue(K):null;
 if(Q){ const A=SH.AKTION,eine=Q.length<2; zeige(`<h2>${eine?A[k][0]:'Neue Aktionen'}</h2>`+(eine?`<p class="mitte"><span class="chip">Neue Aktion</span></p><p class="mitte">${A[k][1]}</p>`:Q.map(q=>tip(`<div class="en mz"><span>★ ${A[q][0]}</span></div>`,A[q][1])).join(''))+G('Weiter','kW'),0,BILDER.bild('mz',K,A[k][3])); weg('kW',()=>SH.gezeigt(K)); return; }
 const [n,t]=SH.MARKEN[k]; zeige(`<h2>${n}</h2><p class="mitte"><span class="chip">Neues Markenzeichen</span></p><p class="mitte">${t}</p>`+G('Weiter','kW'),0,BILDER.bild('mz',K,k)); weg('kW',()=>SH.gezeigt(K)); }
let wahlS=null;
function schuh(K){ const m=SH.marke(K); wahlS=wahlS||{farbe:SH.FARBEN[0],sohle:SH.SOHLEN[0]}; const q=wahlS,F=(k,L,n)=>`<div class="zeile"><span>${n}</span><div class="farben" data-w="${k}" role="group" aria-label="${n}">${L.map((c,i)=>`<button value="${c}" aria-label="${n} ${i+1}" aria-pressed="${c===q[k]}" style="background:${hex(c)}"></button>`).join('')}</div></div>`;
 zeige(`<h2>Dein eigener Schuh</h2><p class="mitte">${m} baut ihn. Du gestaltest.</p>`+F('farbe',SH.FARBEN,'Farbe')+F('sohle',SH.SOHLEN,'Sohle')+G('Verkaufsstart','kW'),0,BILDER.bild('eigenschuh',K,{...q,name:SH.vor(K)}));
 for(const g of kar.querySelectorAll('[data-w]')) g.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; Ton.klick(); q[g.dataset.w]=+b.value; schuh(K); }; weg('kW',()=>{ SH.baue(K,q.farbe,q.sohle); wahlS=null; }); }
/* Unter den Sponsoren: der eigene Schuh oder was noch fehlt */
const schuhKarte=K=>K.schuh?tip(`<div class="karte" style="border-color:${hex(K.schuh.farbe)}"><b>${esc(K.schuh.name)}<i>${D(K.schuh.verdient)}</i></b><span>${SH.paare(K)} Paar verkauft</span></div>`,'Du bekommst '+SH.SH.jePaar+' $ je Paar. Je höher dein Image, desto mehr wird verkauft.')
 :`<div class="karte ziel"><b>Eigener Schuh</b><span class="${K.image>=SH.SH.image?'da':''}">Image ${Math.round(K.image)}/${SH.SH.image}</span><span class="${SH.stern(K)?'da':''}">All-Star</span></div>`;
Object.assign(NBAUI,{mz,schuh,schuhKarte,vertrag,verlaengern,geld,seiteZuhause:zuhause,seiteVertrag,seiteFokus:schwerpunkte});
}
