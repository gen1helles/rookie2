'use strict';
/* Bildschirme für Vertrag, Geld und Zuhause. Regeln in geld.js, Zeichnungen in zuhause.js. Jede Funktion in NBAUI heißt wie ihre Phase. */
{
const $=i=>document.getElementById(i), {mehr,zeige,G,klick,esc,hex,kar,weiter,sichern,fokusWahl,fokusKlick}=KARH, R=KARRIERE, A=R.nba, M=R.gd, N=NAMEN, T=A.team, D=M.dollar, ROLLE={Bank:'Bankspieler',Starter:'Starter',Star:'Star'};
const weg=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); }), jede=(sel,f)=>{ for(const b of kar.querySelectorAll(sel)) b.onclick=()=>{ if(b.disabled) return; Ton.init(); Ton.klick(); f(b.value,b); }; };
const haus=(K,neu)=>ZUHAUSE.bild(K,neu);

/* ---------- Vertrag ---------- */
const echo=(K,t)=>{ const e=K.sommer.echo; return e&&(!t||e.t===t)?`<div class="neues ${e.ok?'gut':'schlecht'}">${e.text}</div>`:''; };
/* Die vier Werte eines Angebots, jeder mit einer kurzen Erklärung */
function vier(K,o,verl){ const s=M.staerke(K,o),Z=[['Gehalt',D(o.gehalt),'pro Saison, kommt jeden Sommer auf dein Konto'],['Laufzeit',M.jahreT(o.jahre),verl?'zählt erst, wenn dein jetziger Vertrag endet':'danach wird neu verhandelt'],['Rolle',o.rolle,verl?'mindestens so fängst du dann an':o.huerde?'hier spielen schon Stars, der Aufstieg ist schwerer':'so fängst du an, alle 5 Spiele prüft der Coach neu'],['Team',s.text,'Nummer '+s.n+' von 30'+(o.mit?', mit neuem Mitspieler':'')]]; return '<div class="vier">'+Z.map(z=>`<div><span>${z[0]}</span><b>${z[1]}</b><small>${z[2]}</small></div>`).join('')+'</div>'; }
function vertrag(K){ const S=K.sommer,O=S.angebote,arm=O[0].typ==='mindest',treu=O.some(o=>o.typ==='treue'),n=O.length;
 zeige(`<h2>${arm?'Nur ein Anruf':'Wo spielst du weiter?'}</h2>`+echo(K)+`<p class="unter">${arm?'Mehr als das Mindestgehalt will dir gerade keiner zahlen.':'Dein Vertrag ist zu Ende. '+(n===1?'Ein Team will':n+' Teams wollen')+' dich.'}</p><div class="angeb">`
  +O.map((o,i)=>{ const t=T(o.t); return `<button class="karte" value="${i}" style="border-color:${hex(t.jersey)}"><b>${t.name}<i>${D(o.gehalt)}</i></b><span>${M.jahreT(o.jahre)} · ${o.rolle} · ${M.staerke(K,o).text}${o.typ==='treue'?' · <strong>dein Team</strong>':''}</span></button>`; }).join('')+'</div>'
  +(!arm&&!treu&&!(S.echo&&S.echo.t===K.liga.team)?`<p class="unter">Die ${T(K.liga.team).name} machen dir kein Angebot.</p>`:''),0,haus(K)); jede('.angeb button',v=>angebot(K,O[+v])); }
function angebot(K,o){ const t=T(o.t),treu=o.typ==='treue',W=M.wuensche(K,o);
 zeige(`<h2>${t.name}</h2>`+echo(K,o.t)+vier(K,o)+`<p class="unter">${treu?'Hier kennen dich alle: Dein Stand bei Coach und Team bleibt.':o.typ==='mindest'?'Ein Jahr, um es allen zu zeigen.':'Neuer Coach, neue Kabine: Bei beiden fängst du in der Mitte an.'}</p>`+G('Unterschreiben','kW')+(W.length?G('Verhandeln','kV','leise'):'')+(K.sommer.angebote.length>1?G('Zurück','kZ','leise'):''),0,haus(K));
 weg('kW',()=>{ M.unterschreibe(K,o); R.weiter(K); }); if($('kV')) klick('kV',()=>verhandeln(K,o)); if($('kZ')) klick('kZ',()=>vertrag(K)); }
function verhandeln(K,o){ const S=K.sommer,W=M.wuensche(K,o); let an=null;
 zeige(`<h2>Verhandeln</h2><p class="unter">${S.fragen?'Noch '+S.fragen+(S.fragen>1?' Wünsche':' Wunsch')+' in diesem Sommer.':'Keine Wünsche mehr übrig.'} Sagen sie Nein, sinkt das Gehalt. Bei hohem Risiko kann das Angebot ganz weg sein.</p><div class="wahlk wunsch">`
  +W.map(([art,n,t])=>{ const z=M.risiko(K,o,art); return `<button value="${art}" aria-pressed="false">${n}<small>${t}</small><small><em class="r${z.stufe}">Risiko ${z.name}</em> ${z.grund}</small></button>`; }).join('')+'</div>'+G('Wähle einen Wunsch','kW')+G('Zurück','kZ','leise'),0,haus(K));
 const b=$('kW'); b.disabled=true; jede('.wunsch button',(v,x)=>{ an=v; for(const y of x.parentNode.children) y.setAttribute('aria-pressed',y===x); b.disabled=false; b.textContent=v==='bluff'?'Bluffen':'Fordern'; });
 klick('kW',()=>{ if(!an) return; const e=M.fordere(K,o,an); sichern(); e&&e.weg?vertrag(K):angebot(K,o); }); klick('kZ',()=>angebot(K,o)); }
function verlaengern(K){ const o=K.sommer.verl; zeige(`<h2>Länger bleiben?</h2><p class="unter">Die ${T(o.t).name} wollen mit dir verlängern. Das ist sicher, zahlt aber etwas weniger. Sonst verhandelst du nächsten Sommer mit allen.</p>`+vier(K,o,1)+G('Verlängern','kW')+G('Abwarten','kN','leise'),0,haus(K)); weg('kW',()=>{ M.verlaengere(K,1); R.weiter(K); }); weg('kN',()=>{ M.verlaengere(K,0); R.weiter(K); }); }

/* ---------- Geld verteilen: einmal im Sommer ---------- */
let offen='';
const fach=(id,name,was,h)=>`<details class="fach" data-f="${id}" ${offen===id?'open':''}><summary><b>${name}</b><span>${was}</span></summary>${h}</details>`, nur=(K,f)=>{ const q=JSON.parse(JSON.stringify(K.kasse)); f(q); return M.kosten(q)<=K.geld; };
function geld(K,halt){ const q=K.kasse,L=K.liga,B=K.besitz,y=halt?kar.scrollTop:0,stab=Object.entries(q.stab).filter(z=>z[1]).length, kand=M.talentVon(K,L.team,0)||q.kand, erst=L.jahr===1&&!L.los;
 const taste=(art,v,an,titel,text,preis,f)=>`<button data-a="${art}" value="${v}" aria-pressed="${!!an}" ${an||nur(K,f)?'':'disabled'}><b>${titel}<i>${preis}</i></b>${text?`<small>${text}</small>`:''}</button>`;
 const team=[q.essen?'Teamessen':'',q.rookie&&kand?kand.name:''].filter(Boolean).join(', ')||'nichts', kauf=q.kauf?M.sache(...q.kauf)[1]:'nichts';
 const gross=art=>M.GROSS[art].filter(s=>!M.hat(K,art,s[0])).map(s=>taste('kauf',art+':'+s[0],q.kauf&&q.kauf[1]===s[0],s[1],[s[5],s[3]&&!B.war.includes(s[0])?'Image +'+s[3]+(s[4]?', Coach −'+-s[4]:''):''].filter(Boolean).join(' '),D(s[2]),z=>{ z.kauf=[art,s[0]]; })).join('');
 zeige(`<div class="konto"><b>${D(M.frei(K))}</b><span>${erst?'Dein erstes Gehalt! Dein Rookie-Vertrag läuft 3 Jahre.':q.ein.map(e=>e[0]+' '+(e[1]<0?'−':'+')+D(Math.abs(e[1]))).join(' · ')}</span></div>`
  +fach('stab','Betreuer',stab?stab+' von 4':'keine','<p class="unter">Für eine Saison, bezahlt im Voraus.</p>'+Object.entries(M.STAB).map(([k,s])=>`<div class="stab"><b>${s[0]}</b><div>${[0,1,2].map(n=>`<button data-a="stab" value="${k}:${n}" aria-pressed="${q.stab[k]===n}" ${q.stab[k]===n||nur(K,z=>{ z.stab[k]=n; })?'':'disabled'}>${n?D(M.STUFE[n]).replace(/\s\$/,''):'ohne'}</button>`).join('')}</div><small>${s[q.stab[k]||1]}${k==='berater'?' (nächster Vertrag)':''}</small></div>`).join(''))
  +fach('team','Team',team,'<div class="tasten">'+taste('essen',1,q.essen,'Teamessen','Team +'+M.GW.essen,D(1000),z=>{ z.essen=1; })+(kand?taste('rookie',1,q.rookie,kand.name+' fördern','Rookie. '+(kand.n?kand.n+(kand.n>1?' Jahre':' Jahr')+' hast du schon bezahlt. ':'Nach 2 bis 3 Jahren ist er ein starker Mitspieler. ')+'Wechselst du vorher, spielt er später gegen dich.',D(1000),z=>{ z.rookie=1; }):'')+'</div>')
  +fach('wohnen','Wohnen und Auto',kauf,'<p class="unter">Eine große Anschaffung pro Sommer. Sie gehört dir, bis du sie verkaufst.</p><div class="tasten">'+gross('wohnen')+gross('auto')+'</div>')
  +fach('klein','Schuhe und Ärmel',q.klein.length?q.klein.length+' neu':'nichts','<div class="tasten eng">'+N.KLEIN.filter(s=>!B.klein.includes(s[0])).map(s=>taste('klein',s[0],q.klein.includes(s[0]),`<u style="background:${s[4]?hex(s[4]):'transparent'}"></u>${s[2]}`,'',D(s[3]).replace(/\.000\s\$/,' Tsd.'),z=>{ z.klein.push(s[0]); })).join('')+'</div>')
  +G('Fertig','kW')+`<p class="unter mitte" style="margin:10px auto 0">Was übrig bleibt, sparst du.</p>`,1,haus(K,q));
 kar.scrollTop=y; for(const d of kar.querySelectorAll('.fach')) d.ontoggle=()=>{ if(d.open){ offen=d.dataset.f; for(const e of kar.querySelectorAll('.fach')) if(e!==d) e.open=false; } else if(offen===d.dataset.f) offen=''; };
 jede('[data-a]',(v,b)=>{ const a=b.dataset.a,[x,n]=v.split(':'); M.waehle(K,z=>{ if(a==='stab') z.stab[x]=+n; else if(a==='kauf') z.kauf=z.kauf&&z.kauf[1]===n?null:[x,n]; else if(a==='klein') z.klein=z.klein.includes(x)?z.klein.filter(i=>i!==x):[...z.klein,x]; else z[a]=z[a]?0:1; }); sichern(); geld(K,1); });
 weg('kW',()=>{ offen=''; M.kasseFertig(K); R.weiter(K); }); }

/* ---------- Zuhause: anschauen, wechseln, verkaufen ---------- */
function seite(K,halt){ const B=K.besitz,V=K.vertrag,y=halt?kar.scrollTop:0,C=A.chronik(K),titel=C.saisons.filter(s=>s.titel).length,sw=C.momente.filter(m=>m.art==='siegwurf').length;
 const gross=art=>M.GROSS[art].filter(s=>M.hat(K,art,s[0])).map(s=>`<div class="habe"><button data-n="${art}" value="${s[0]}" aria-pressed="${B.an[art]===s[0]}">${s[1]}</button>${s[2]?`<button class="vk" data-v="${art}" value="${s[0]}">Verkaufen<small>+${D(M.erloes(art,s[0]))}</small></button>`:''}</div>`).join('');
 const kl=(art,start)=>[[start,art,art==='schuh'?'Alte Treter':'Alter Ärmel',0,art==='schuh'?B.shoe0:0x2a1650],...(art==='arm'?[['arm1','arm','Ohne Ärmel',0,0]]:[]),...N.KLEIN.filter(s=>s[1]===art&&B.klein.includes(s[0]))].map(s=>`<button data-k="1" value="${s[0]}" aria-pressed="${B.an[art]===s[0]}"><u style="background:${s[4]?hex(s[4]):'transparent'}"></u>${s[2]}</button>`).join('');
 zeige(`<h2>${M.sache('wohnen',B.an.wohnen)[1]}</h2><p class="unter">Konto: <b>${D(K.geld)}</b> · ${titel?titel+' Titel':'noch kein Titel'}${sw?' · '+sw+(sw>1?' Siegwürfe':' Siegwurf'):''}</p>`
  +'<h3>Hier wohnst du</h3>'+gross('wohnen')+'<h3>Damit fährst du</h3>'+gross('auto')+'<h3>Schuhe und Ärmel</h3><div class="tragen">'+kl('schuh','schuh0')+kl('arm','arm0')+'</div>'
  +`<h3>Dein Vertrag</h3><div class="karte" style="border-color:${hex(T(K.liga.team).jersey)}"><b>${T(K.liga.team).name}<i>${D(V.gehalt)}</i></b><span>${V.bis<=K.liga.jahr?V.folge?'Danach '+M.jahreT(V.folge.jahre)+' für '+D(V.folge.gehalt)+' pro Saison.':'Endet nach dieser Saison.':'Läuft noch '+M.jahreT(V.bis-K.liga.jahr+1)+'.'}</span></div>`
  +(Object.values(K.stab).some(Boolean)?'<h3>Deine Betreuer</h3><div class="warum">'+Object.entries(K.stab).filter(z=>z[1]).map(([k,n])=>`<b>${M.STAB[k][0]}</b><span>${n>1&&['trainer','berater','analyst'].includes(k)?M.STAB[k][1]+'. '+M.STAB[k][2]:M.STAB[k][n]}</span>`).join('')+'</div>':'')+G('Zurück','kW'),1,haus(K));
 kar.scrollTop=y; klick('kW',weiter); jede('[data-n]',(v,b)=>{ M.nutze(K,b.dataset.n,v); sichern(); seite(K,1); }); jede('[data-k]',v=>{ M.trage(K,v); sichern(); seite(K,1); });
 jede('[data-v]',(v,b)=>{ if(!b.dataset.ja){ b.dataset.ja=1; b.firstChild.textContent='Wirklich?'; return; } M.verkaufe(K,b.dataset.v,v); sichern(); seite(K,1); }); }
/* Mit Trainer Stufe 2: Schwerpunkte auch in der Saison ändern */
function schwerpunkte(K){ zeige('<h2>Schwerpunkte</h2>'+fokusWahl('Höchstens zwei. Das Training wird aufgeteilt.',A.fokusse(K))+G('Fertig','kW'),1,haus(K)); fokusKlick(k=>{ A.fokus(K,k); return A.fokusse(K); }); klick('kW',weiter); }
Object.assign(NBAUI,{vertrag,verlaengern,geld,seiteZuhause:seite,seiteFokus:schwerpunkte});
}
