'use strict';
/* Bildschirme zu Trades. Regeln in trade.js, Bausteine aus karriere_ui.js (KARH), hängt sich an NBAUI. */
{
const {tip,zahlen,tabs,tabKlick,zeige,G,klick,hex,kar,weiter,sichern}=KARH, R=KARRIERE, A=R.nba, H=R.trade, TW=H.TW, T=A.team, $=i=>document.getElementById(i);
const weg=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); }), karte=(t,rechts,unten='')=>`<div class="karte" style="border-color:${hex(T(t).jersey)}"><b>${T(t).name}<i>${rechts}</i></b>${unten}</div>`;
/* Vertrauen des Coachs mit der Marke, ab der du bleiben darfst, oder Siege als Punkte */
const marke=(c,z,s)=>s?`<div class="pkte">${Array.from({length:Math.max(z,c)},(_,i)=>`<i class="${i<c?'s':''}"></i>`).join('')}</div><p class="mitte">${c} von ${z} Siegen</p>`:`<div class="ruhm marke"><div class="bahn"><i class="${c>=z?'':'rot'}" style="width:${c}%"></i><u style="left:${z}%"></u></div></div>`+zahlen([[c,'Vertrauen'],[z,'zum Bleiben']]).replace('"zahl"','"zahl zweier"');

function geruecht(K){ const L=K.liga,Q=L.tr; zeige('<h2>Ein Trade droht</h2>'+tip(karte(Q.t,A.platz(L,Q.t)+'. Platz','<span>fragen an</span>'),(Q.sg!=null?'Dein Verein will umbauen. Nur Siege ändern das. ':'Der Coach zweifelt an dir. Gute Spiele und erfüllte Aufträge bringen Vertrauen. ')+(H.veto(K)?'Du hast ein Vetorecht.':'Verpasste Spiele zählen nicht gegen dich.'))+marke(H.stand(K),H.ziel(K),Q.sg!=null)+`<p class="mitte"><span class="chip">${TW.frist-L.nr} Spiele Zeit</span></p>`+G('Ich will bleiben','kW')+(H.darf(K)?G('Ich will auch weg','kF','leise'):''),0,BILDER.bild('geruecht',K,Q.t));
 weg('kW',()=>H.gelesen(K)); if($('kF')) klick('kF',()=>fordern(K,()=>geruecht(K))); }

const neuesTeam=(K,t)=>tip(karte(t,R.gd.rolleBei(K,K.liga.r[t]),`<span>Platz ${A.platz(K.liga,t)} im ${T(t).conf==='O'?'Osten':'Westen'}</span>`),`Coach: ${T(t).coach}. Star: ${T(t).star.name.replace(/\.$/,'')}. Dein Vertrag bleibt gleich. Beim Coach fängst du in der Mitte an.`);
function trade(K){ const L=K.liga,Q=L.tr,s=Q.stand,b=(o,h,ja='Weiter')=>{ zeige(h+G(ja,'kW')+(s==='weg'&&H.veto(K)?G('Veto einlegen','kN','leise'):''),0,o); weg('kW',()=>H.fertig(K)); if($('kN')) weg('kN',()=>H.fertig(K,1)); };
 if(s==='weg'||s==='ja') return b(BILDER.bild('koffer',K,Q.t),`<h2>${s==='ja'?'Trade perfekt!':'Du wurdest getradet'}</h2>`+neuesTeam(K,Q.t),'Koffer packen');
 if(s==='nein') return b(BILDER.bild('handy',K,'leer'),'<h2>Kein Trade</h2><p>Beide Teams sagen ab.</p>');
 b(BILDER.bild(s==='bleibt'?'ansprache':'geruecht',K,Q.t),`<h2>${s==='bleibt'?'Kein Trade: Du bleibst!':'Trade verschoben'}</h2>`+marke(Q.c,Q.z,Q.sg!=null)+(s==='bleibt'?'':'<p class="mitte"><span class="chip">Frist bis zum Sommer</span></p>')); }

/* ---------- Selbst fordern: zwei Wunschteams ---------- */
function fordern(K,zu,conf,W=[]){ const L=K.liga,c=conf||T(L.team).conf,Q=TW.forderung, S=(L.nr?A.tabelle(L,c).map(z=>z.id):A.IDS.filter(i=>T(i).conf===c).sort((a,b)=>L.r[b]-L.r[a])).map((id,i)=>[id,i+1]).filter(([id])=>H.teams(K).includes(id)), voll=W.length===2, y=conf?kar.scrollTop:0;
 zeige('<h2>Zwei Wunschteams</h2>'+tabs([['O','Osten'],['W','Westen']],c)+'<div class="tab nah rang wuensche">'+S.map(([id,p])=>`<button data-t="${id}" aria-pressed="${W.includes(id)}"><span>${p}</span><i style="background:${hex(T(id).jersey)}"></i><span>${T(id).name}</span><b>${R.gd.rolleBei(K,L.r[id])}</b></button>`).join('')+`</div><div class="fest"><div class="folgen"><span class="minus">Coach −${-Q.coach}</span>${K.vertrag.wort?'':`<span class="minus">Image −${-Q.image}</span>`}${W.filter(t=>R.we.wert(K,t)).map(t=>`<span class="${R.we.wert(K,t)==='sup'?'minus':''}">${T(t).kurz||T(t).name}: Titel ${R.ruhm.RW.punkte[R.we.wert(K,t)]}</span>`).join('')}</div>`+G(voll?`Fordern · ${Math.round(H.chance(K,W)*100)} % Chance`:`Noch ${2-W.length} wählen`,'kW')+G('Zurück','kZ','leise')+'</div>',0,KARH.hintergrund());
 kar.scrollTop=y; $('kW').disabled=!voll; tabKlick(v=>fordern(K,zu,v,W)); for(const b of kar.querySelectorAll('[data-t]')) b.onclick=()=>{ Ton.klick(); const t=b.dataset.t; fordern(K,zu,c,W.includes(t)?W.filter(q=>q!==t):[...W,t].slice(-2)); };
 klick('kW',()=>{ if(!voll||!H.fordere(K,W)) return; sichern(); weiter(); }); klick('kZ',zu); }
/* Superteam oder Heimkehr: Was ein Titel dort für das Vermächtnis zählt */
const zaehlt=(K,t)=>{ const w=R.we.wert(K,t),P=R.ruhm.RW.punkte; return w?`Titel zählt ${P[w]} statt ${P.titel}`:''; };
const titelZaehlt=(K,t)=>{ const z=zaehlt(K,t); return z?tip(`<p class="mitte"><span class="chip">${z}</span></p>`,R.we.wert(K,t)==='heim'?'Hier hat deine NBA-Karriere angefangen. Ein Titel nach der Rückkehr ist mehr wert fürs Vermächtnis.':'Meister oder zwei All-Stars: Mit einem Superteam ist ein Titel weniger wert fürs Vermächtnis, bis dein Trikot unterm Dach hängt.'):''; };
/* Nach fünf Saisons bei einem Verein: Das Trikot wird unters Hallendach gezogen, danach hängt es dort für immer */
function trikot(K,nach){ const L=K.liga,t=T(L.team),n=R.we.jahre(K,L.team); if(!nach){ const o=KAR.titel(); SPIEL.platz({...o,halle:{...o.halle,voll:1,dach:K.spieler.num},feier:1,dach:1}); KARH.hausZu(); kar.hidden=true; $('heim').hidden=true; Ton.applaus(.8);
  AUFTRITT.an({art:'titel',offen:1,oben:n+' Saisons',titel:'Für immer '+K.spieler.num,unter:t.name,jubel:1},()=>trikot(K,1)); return; }
 zeige(`<h2 class="mitte">Dein Trikot hängt!</h2><p class="unter mitte">${t.name}</p>`+(K.klub.sup?`<p class="mitte"><span class="chip">Titel zählt jetzt ${R.ruhm.RW.punkte.titel}</span></p>`:'')+G('Weiter','kW'),1); weg('kW',()=>{ SPIEL.menue(); R.we.haenge(K); }); }
/* Kurz vor dem Spiel: Was der Trade gerade macht */
const kurz=K=>{ const L=K.liga,Q=L.tr; return !Q||L.po||L.fertig?'':H.offen(K)?Q.art==='forderung'?'<strong>Trade gefordert</strong>':`<strong>Trade droht: ${Q.sg!=null?'Siege':'Vertrauen'} ${H.stand(K)}/${H.ziel(K)}</strong>`:''; };
Object.assign(NBAUI,{geruecht,trade,tradeFordern:fordern,tradeKurz:kurz,trikot,titelZaehlt});
}
