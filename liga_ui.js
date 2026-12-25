'use strict';
/* Bildschirme der Liga: Neuigkeiten vor der Saison, ewige Bestenliste. Regeln in sterne.js und legenden.js, Bausteine aus karriere_ui.js (KARH), hängt sich an NBAUI. */
{
const {tabs,seite,zeige,G,klick,esc,hex,kar,weiter,sichern}=KARH, R=KARRIERE, A=R.nba, ST=R.st, LE=R.leg, T=A.team, $=i=>document.getElementById(i), Z=n=>n.toLocaleString('de-DE');
const weg=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); });

/* ---------- Vor der Saison ---------- jedes Jahr dieselbe Ankündigung, darunter höchstens zwei Wechsel */
function neuigkeiten(K){ zeige(`<h2>Liga-News</h2><p class="blase"><b>LeBaron</b>${ST.spruch(K)}</p>`+K.sterne.news.w.map(([n,t,v])=>`<div class="karte wechselk" style="border-color:${hex(T(t).jersey)}"><b>${esc(n)}</b><span>${T(v).kurz} → <strong>${T(t).name}</strong></span></div>`).join('')+G('Weiter','kW'),0,BILDER.bild('letzte',K)); weg('kW',()=>ST.gelesen(K)); }

/* ---------- Ewige Bestenliste ---------- oben dein Platz und der Nächste, darunter die ersten zehn und deine Nachbarn. Wer noch spielt, hat die Farbe seines Teams und zeigt die Plätze, die er in dieser Saison gutgemacht hat */
let liste='pkt';
function seiteLeg(K,alle){ const k=liste,F=LE.liste(K,k),i=F.findIndex(q=>q.ich),n=LE.naechster(K,k),v=LE.ich(K,k),da=q=>alle||q<LE.TOP||Math.abs(q-i)<=2,mehr=F.some((_,q)=>!da(q));
 seite('<h2>Ranglisten</h2>'+NBAUI.rangTabs('leg')+tabs(LE.LISTEN,k).replace('kTabs','lTabs').replace('reiter','reiter unterr')
  +`<div class="naechst"><b>${LE.drin(K,k)?'Platz '+F[i].p:'Noch nicht drin'}</b>${n?`<span><b>${Z(n.d)}</b> bis ${esc(n.name)}</span>`:'<span>Der Größte aller Zeiten</span>'}</div>`
  +'<div class="tab nah legl">'+F.map((q,z)=>da(z)?`<div class="${q.ich?'ich':q.milo?'milo':''}${z&&!da(z-1)?' luecke':''}"><span>${q.ich&&!LE.drin(K,k)?'–':q.p}</span><i${q.team||q.ich?` style="background:${hex(T(q.team||K.liga.team).jersey)}"`:''}></i><span>${esc(q.name)}${q.auf&&(!q.ich||LE.drin(K,k))?`<u role="img" aria-label="${q.auf} Plätze gutgemacht">▲${q.auf}</u>`:''}</span><b>${Z(q.v)}</b></div>`:'').join('')+'</div>'+(mehr?G('Alle zeigen','kA','leise'):''),weiter);
 NBAUI.rangKlick(K,'leg'); $('lTabs').onclick=e=>{ const b=e.target.closest('button'); if(b){ Ton.klick(); liste=b.value; seiteLeg(K); } }; if(mehr) klick('kA',()=>seiteLeg(K,1)); }

/* ---------- Einer der besten zehn überholt ---------- */
let gerufen='';
function legTop(K){ const [,k,p,name]=K.liga.ehrNeu[0].split(':'),n=LE.naechster(K,k),wie=k==='titel'||k==='mvp'?'eingeholt':'überholt',erster=+p===1;
 zeige(`<h2>${erster?'Der Größte aller Zeiten':'Ewige Bestenliste'}</h2><div class="stand eins wahl"><b>Platz ${p}</b></div><p class="mitte"><span class="chip">${esc(name)} ${wie}</span></p><div class="zahl eine"><div><b>${Z(LE.ich(K,k))}</b><span>${LE.name(k)}</span></div></div>`+G('Weiter','kW'),0,BILDER.bild('galerie',K,+p));
 const m=K.liga.jahr+k+p; if(gerufen!==m){ gerufen=m; Ton.jubel(erster?1.6:1.3); Ton.perfekt(); SPIEL.rufe(erster?'Nummer 1!':'Top '+(+p<=3?3:+p<=5?5:10)+'!','','#ffd23f'); } weg('kW',()=>A.geehrt(K)); }

Object.assign(NBAUI,{neuigkeiten,seiteLeg,legTop});
}
