'use strict';
/* Bildschirme zu block.js und angebote.js: Blockziel wählen, Stand des Ziels, Angebote, Schuhkarton. Bausteine aus karriere_ui.js (KARH). */
{
const {tip,zeige,G,klick,hex,kar,weiter,sichern,pfeil}=KARH, R=KARRIERE, M=R.gd, D=M.dollar, AN=R.an, BL=R.bl, BLITZ=NBAUI.BLITZ, sign=v=>(v>0?'+':'−')+Math.abs(v);
const weg=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); });
/* ---------- Blockziel ---------- */
const lohnT=([k,v],K)=>k==='geld'?D(v):k==='en'?BLITZ+'+'+v:k==='wert'?R.WERTE.find(q=>q[0]===R.nba.fokusse(K)[0])[1]+' +'+String(v).replace('.',','):{coach:'Coach',team:'Team',image:'Image'}[k]+' +'+v;
function ziel(K){ const B=K.liga.bz; zeige(`<h2>Dein Ziel für ${R.nba.LW.block} Spiele</h2><p class="unter">${K.liga.nr+1}. bis ${K.liga.nr+R.nba.LW.block}. Spiel</p><div class="wahlk kurz ziele">${B.wahl.map((z,i)=>`<button id="z${i}"><span>${BL.zielText(z)}</span><em>${lohnT(z.lohn,K)}</em></button>`).join('')}</div>${BL.darfKurz(K)?selbst(K):''}`,0,BILDER.bild('buero',K)); B.wahl.forEach((_,i)=>weg('z'+i,()=>BL.waehle(K,i)));
 const S=kar.querySelector('#kSelbst'); if(S) for(const b of S.children) b.onclick=()=>{ if(+b.value===(K.kurz||0)) return; Ton.klick(); BL.stelleUm(K,+b.value); sichern(); ziel(K); }; }
/* Kürzere Saison ab Saison 8: alle Spiele des Blocks selbst spielen oder nur die wichtigen */
const selbst=K=>`<div class="modus selbst"><b>Du spielst${HINWEIS.knopf('kurz')}</b><div class="stufen" id="kSelbst" role="group" aria-label="Du spielst">${['Alle '+R.nba.LW.block,'Die '+BL.BW.kurz.selbst+' wichtigsten'].map((t,i)=>`<button value="${i}" aria-pressed="${i===(K.kurz||0)}">${t}</button>`).join('')}</div></div>`;
/* Stand vor dem Spiel, eine kurze Zeile. Statt Text nur Zahlen, wo es geht. */
function stand(K){ const s=BL.stand(K); if(!s) return ''; const t=s.ja||s.art==='platz'||s.art==='top'?s.text:s.ist+'/'+s.text.replace(/^Coach auf /,'').replace(/^Energie (\d+).*/,'$1')+(s.art==='coach'?' Coach':s.art==='en'?' Energie':''); return `<span class="zielz${s.ok?' da':''}">${s.ok?'✓ ':''}${t}</span>`; }
/* Nach dem Block: geschafft oder nicht */
const ergebnis=K=>{ const e=K.liga.bzE; return e?`<div class="karte" style="border-color:${e.ok?'#5dff9b':'#ff5a4a'}"><b><span>${e.text}</span><i>${e.ok?lohnT(e.lohn,K):'✗'}</i></b></div>`:''; };

/* ---------- Angebote ---------- in geld_ui.js ganz oben. an: schon gewählt */
const chips=(K,o)=>{ const F=AN.folgen(o).map(([k,d])=>`<em class="${d<0?'minus':''}">${k==='en'?BLITZ:{coach:'Coach ',team:'Team ',image:'Image '}[k]}${sign(d)}</em>`).join(''),t=AN.text(K,o); return F+(t?`<em>${t}</em>`:''); };
const angebote=(K,q)=>{ const L=K.liga.ang||[]; return L.length?'<div class="tasten angebote">'+L.map((o,i)=>{ const an=q.ang.some(a=>a.id===o.id),geht=an||M.probe(K,z=>{ z.ang.push(o); }); return `<button data-o="${i}" aria-pressed="${an}" ${geht?'':'disabled'}><b>${AN.name(o)}<i>${o.preis<0?'+'+D(-o.preis):o.preis?D(o.preis):'gratis'}</i></b><small>${chips(K,o)}</small></button>`; }).join('')+'</div>':''; };
const nimm=(K,i)=>{ const o=K.liga.ang[i]; M.waehle(K,z=>{ z.ang=z.ang.some(a=>a.id===o.id)?z.ang.filter(a=>a.id!==o.id):[...z.ang,o]; }); };

/* ---------- Schuhkarton ---------- */
const kartonKnopf=K=>AN.kartonDa(K)?`<button class="leise schk karton" id="kK" ${M.frei(K)<AN.AW.karton.preis?'disabled':''}><span>Schuhkarton</span><i>${D(AN.AW.karton.preis)}</i></button>`:'';
function karton(K,zu){ const k=AN.karton(K); if(!k) return zu(); sichern(); Ton.klick();
 const auf=()=>{ zeige(`<h2>${k.name}</h2>`+(k.zettel?'<div class="blase">Die hast du damals vergessen. M.</div>':`<p><span class="chip st${k.stufe}">${AN.KSTUFE[k.stufe]}</span></p>`)+G('Anziehen','kW')+G('Zurück','kZ','leise'),0,BILDER.bild('karton',K,k)); if(k.stufe>1&&!k.zettel) Ton.perfekt(); klick('kW',()=>{ M.trage(K,k.id); sichern(); zu(); }); klick('kZ',zu); };
 zeige('<h2>Schuhkarton</h2>'+G('Öffnen','kW'),0,BILDER.bild('karton',K,{zu:1})); klick('kW',auf); }

/* Spiele im Zeitraffer seit dem letzten eigenen: Ergebnisse, beim Antippen Gegner und eigene Punkte */
const raffer=K=>{ const Q=K.liga.raf; return Q&&Q.length?tip(`<div class="raffer"><i aria-hidden="true"></i>${Q.map(q=>`<b class="${q[1]>q[2]?'s':'n'}">${q[1]}:${q[2]}</b>`).join('')}</div>`,`<div class="liste">${Q.map(q=>`<div><i style="background:${hex(R.nba.team(q[0]).jersey)}"></i><span>${R.nba.team(q[0]).name}${q[4]?'<br><small>'+q[4]+'</small>':''}</span><b>${q[3]} Punkte</b></div>`).join('')}</div>`):''; };
Object.assign(NBAUI,{raffer,ziel,zielStand:stand,zielErgebnis:ergebnis,angebote,nimm,kartonKnopf,karton});
}
