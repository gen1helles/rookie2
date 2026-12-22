'use strict';
/* Große Momente: Draft, erster Siegwurf, erste Meisterschaft, Aufnahme in die Hall of Fame. Volles Bild, eigener Klang (MELODIE in ton.js), rund 5 Sekunden, Antippen überspringt.
   an(o, fertig): eigener Bildschirm. o: {art: draft|sieg|titel|hof, oben, titel, unter, farbe, bild: Canvas mit der Figur, offen: das Spielfeld bleibt zu sehen}
   film(weiter), zeig(o): Text und Klang zur Wiederholung des Siegwurfs, die Zeit gibt dort spiel.js vor.
   K.gross merkt sich, was schon da war. Verpasstes wird nicht nachgeholt: Fehlt der Eintrag, gilt das nächste passende Ereignis. neu:1 heißt, die Karriere begann mit dieser Version (dann stimmt „Dein erster“). */
const AUFTRITT=(()=>{
 const AW={dauer:5.2,film:2.4,sperre:350}, e=document.getElementById('auftritt'), esc=KARH.esc, FARBEN=['#ffd23f','#ff6f59','#1cbcab','#fff4dc'], TEST=!!window.__test;
 let offen=false,fertig=null,uhr=0,seit=0,weiter=null;
 const flitter=n=>'<div class="flit">'+Array.from({length:n},(_,i)=>`<i style="left:${(i*37+11)%100}%;background:${FARBEN[i%4]};animation-delay:${(i*.13%1.9).toFixed(2)}s;animation-duration:${(2.1+i%5*.35).toFixed(2)}s"></i>`).join('')+'</div>';
 const text=o=>`<div class="aufT">${o.oben?`<small>${esc(o.oben)}</small>`:''}<b style="--n:${Math.max(7,o.titel.length)}">${esc(o.titel)}</b>${o.unter?`<span>${esc(o.unter)}</span>`:''}</div>`, SKIP='<em>Überspringen</em>';
 function auf(art){ e.className=art; e.hidden=false; offen=true; seit=Date.now(); Ton.lautst('musik',.05); }
 function weg(){ if(!offen) return; offen=false; clearInterval(uhr); weiter=fertig=null; e.hidden=true; e.innerHTML=''; Ton.auftrittAus(); Ton.lautst('musik',1); }
 function zu(){ const f=fertig; weg(); f&&f(); }
 function an(o,f){ weg(); if(TEST&&!window.__auftritt){ f(); return; } auf(o.art+(o.offen?' offen':'')); fertig=f; if(o.farbe) e.style.setProperty('--farbe',o.farbe);
  e.innerHTML=(o.offen?'':'<div class="strahl"></div>')+(o.bild?`<div class="aufB${o.art==='hof'?' rahmen':''}"></div>`:'')+(o.art==='hof'?'':flitter(26))+text(o)+SKIP; if(o.bild) e.querySelector('.aufB').append(o.bild);
  Ton.auftritt(o.art); if(o.jubel) Ton.jubel(o.jubel); let t=0,l=Date.now(); uhr=setInterval(()=>{ const j=Date.now(); if(!document.hidden) t+=Math.min(200,j-l); l=j; if(t>=AW.dauer*1000) zu(); },60); }
 function film(f){ weg(); if(TEST&&!window.__auftritt) return; auf('film'); weiter=f; e.innerHTML=SKIP; Ton.auftritt('warten'); }
 function zeig(o){ if(!offen) return; e.innerHTML=flitter(26)+text(o)+SKIP; Ton.auftritt('sieg'); }
 const druck=()=>{ if(Date.now()-seit<AW.sperre) return; weiter?weiter():zu(); }; e.onclick=druck;
 return {AW,an,film,zeig,weg,druck,get da(){ return offen; },neu:(K,art)=>!(K.gross&&K.gross[art]),war(K,art){ (K.gross=K.gross||{})[art]=1; KARH.sichern(); }}; })();
