'use strict';
/* Bildschirme zu Olümpia: Länderliste, Nominierung, vor dem Spiel, Bericht, Siegerehrung, Aus. Dazu die Testansicht. Regeln in olympia.js, Bausteine aus karriere_ui.js (KARH), hängt sich an NBAUI. */
{
const {tip,zahlen,zeige,G,klick,hex,kar,weiter,sichern,ergebnis,pfeil}=KARH, R=KARRIERE, O=R.oly, $=i=>document.getElementById(i), T=R.nba.team;
const weg=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); }), punkt=v=>v.toFixed(1).replace('.',',');
/* Flagge als Bild, k = Kürzel des Landes */
const flagge=(k,b=60)=>`<svg class="flg" viewBox="0 0 60 40" width="${b}" height="${b/1.5}" aria-hidden="true">${O.FLAGGE[k].map(([f,d])=>`<path d="${d}" fill="${f}"/>`).join('')}</svg>`;
const MEDF={1:['#ffd23f','#c98f14'],2:['#e6ebf5','#8f9ab8'],3:['#e79a5a','#9a5424']}, medaille=(p,b=54)=>`<svg viewBox="0 0 40 52" width="${b*.77}" height="${b}" aria-hidden="true"><path d="M8 0h9l6 20h-9zM32 0h-9l-6 20h9z" fill="#ff5a4a" stroke="#1d1640" stroke-width="2"/><circle cx="20" cy="35" r="14.500" fill="${MEDF[p][0]}" stroke="#1d1640" stroke-width="2.500"/><circle cx="20" cy="35" r="10" fill="none" stroke="${MEDF[p][1]}" stroke-width="2"/><text x="20" y="41" text-anchor="middle" font-family="Kanit,sans-serif" font-weight="800" font-size="16" fill="${MEDF[p][1]}">${p}</text></svg>`;
const SCHLOSS='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-label="gesperrt"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>', sterne=kl=>`<i class="kl" aria-label="${O.KLASSE[kl]}">${'★'.repeat(3-kl)}</i>`;
let gerufen=''; const feiern=(k,t)=>{ if(gerufen===k) return; gerufen=k; Ton.jubel(1.4); Ton.perfekt(); SPIEL.rufe(t,'','#ffd23f'); };

function olympia(K){ const t=K.liga.ol; ({wahl,frage,karte,ehrung,aus}[t.st]||karte)(K,t); }
/* Alle zehn Länder. Wer dich nicht will, ist zu sehen, aber gesperrt */
function wahl(K){ const an=O.waehlbar(K).map(l=>l.id);
 zeige('<h2>Für welches Land?</h2><div class="laender">'+O.LAENDER.map(l=>`<button value="${l.id}"${an.includes(l.id)?'':' disabled'}>${flagge(l.k,36)}<b>${l.name}</b>${an.includes(l.id)?sterne(l.kl):SCHLOSS}</button>`).join('')+'</div>',0,BILDER.bild('olruf',K,''));
 for(const b of kar.querySelectorAll('.laender button')) b.onclick=()=>{ Ton.init(); Ton.klick(); O.waehle(K,b.value); sichern(); weiter(); }; }
function frage(K,t){ const l=O.land(t.land),s=O.star(l.id,1),erst=!O.von(K).land;
 zeige(`<h2>Du bist dabei!</h2><div class="nomi">${flagge(l.k,96)}<div><b>${l.name}</b><span>mit ${s.name}</span></div></div><div class="folgen mittig"><span class="minus">Saisonstart: Energie −${100-O.OW.en}</span></div>`+G('Zusagen','kW')+`<div class="zwei">${erst?G('Anderes Land','kZ','leise'):''}${G(`Absagen <em class="minus">Image ${pfeil(-1)}</em>`,'kN','leise')}</div>`,0,BILDER.bild('olruf',K,l.k));
 weg('kW',()=>{ O.antwort(K,1); R.weiter(K); }); weg('kN',()=>{ O.antwort(K,0); R.weiter(K); }); if(erst) weg('kZ',()=>O.zurueck(K)); }
const gegen=(a,b,mitte)=>`<div class="olg"><div>${flagge(a.k,84)}<b>${a.name}</b></div><i>${mitte}</i><div>${flagge(b.k,84)}<b>${b.name}</b></div></div>`;
function karte(K,t){ const a=O.land(t.land),b=O.land(t.g),p=R.plan(K); SPIEL.platz(KAR.titel());
 zeige(`<h2>${O.RUNDE[t.nr]}</h2>`+tip(gegen(a,b,'–'),t.erg.length?'<div class="liste">'+t.erg.map(e=>`<div><i style="background:${hex(T(e[0]).jersey)}"></i><span>${T(e[0]).name} <small>${O.RUNDE[e[3]]}</small></span><b>${e[1]}:${e[2]}</b></div>`).join('')+'</div>':'','mitte')+`<p class="mitte">${t.zo?'<span class="chip lage">Zone</span> ':''}<span class="chip">${p.star.name}</span></p>`+G('Tip-Off','kW'),1,'');
 weg('kW',()=>O.start(K)); }
function bericht(K){ const b=K.bericht,l=T(b.g); b.coT=b.co&&b.co[1]>=20&&!b.neu.length?'Co-Star '+b.co[0].replace(/\.$/,'').split(' ').pop()+': '+b.co[1]+' Punkte':'';
 zeige(ergebnis(b,[],`<p class="unter">${b.runde} gegen ${l.name}, ${b.wer}: ${b.duell} Punkte</p>`)); weg('kW',()=>R.weiter(K)); }
const jeSpiel=s=>zahlen([['pkt','Punkte'],['a','Assists'],['r','Rebounds']].map(([k,n])=>[punkt(s[k]/Math.max(1,s.sp)),n]));
function ehrung(K,t){ const p=t.platz; zeige(KARTE.knopf()+`<h2 class="med">${medaille(p)}${O.MED[p]}!</h2>`+jeSpiel(t.sum)+G('Weiter','kW'),0,BILDER.bild('siegerehrung',K)); KARTE.hoer(K,weiter,'o'+K.liga.jahr);
 feiern('ol'+K.id+K.liga.jahr,O.MED[p]+'!'); weg('kW',()=>{ O.fertig(K); R.weiter(K); }); }
function aus(K,t){ const l=O.land(t.land); zeige(`<h2>${t.platz===4?'Platz 4':'Ausgeschieden'}</h2><div class="nomi">${flagge(l.k,72)}<div><b>${l.name}</b><span>${t.platz===4?'Knapp an der Medaille vorbei':'Viertelfinale'}</span></div></div>`+jeSpiel(t.sum)+G('Weiter','kW'),0,BILDER.bild('aus',K)); weg('kW',()=>{ O.fertig(K); R.weiter(K); }); }

/* Zeile in der Chronik, z = Eintrag aus K.oly.teil */
const zeile=z=>`<div class="olz">${flagge(O.land(z.land).k,24)}<span>Olümpia: ${O.platzText(z.platz)} <small><br>${punkt(z.pkt/Math.max(1,z.sp))} P · ${O.GAST[z.gast].name}</small></span><b>${z.platz<4?`<button class="mk" data-m="o${z.j}" aria-label="Karte teilen">${KARTE.ZEICHEN}</button>`:''}</b></div>`;

/* ---------- Testansicht ---------- alles auf einer Kopie der Karriere (karriere_ui.js, probeOly). Erst die Stufe wählen, dann das ganze Turnier. Überraschungen bleiben hier weg, sonst wären sie in der Karriere keine mehr. */
function test(K,los,zu){ zeige('<h2>Olympia testen</h2><div class="wahlk">'+O.KLASSE.map((n,i)=>`<button data-i="${i}"><span>${n[0].toUpperCase()+n.slice(1)}</span>${sterne(i)}</button>`).join('')+'</div>'+G('Zurück','kZ','leise'),1,'');
 for(const b of kar.querySelectorAll('[data-i]')) b.onclick=()=>{ Ton.init(); Ton.klick(); los(+b.dataset.i); }; klick('kZ',zu); }
Object.assign(NBAUI,{olympia,olBericht:bericht,olZeile:zeile,olTest:test,flagge,medaille});
}
