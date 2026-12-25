'use strict';
/* Aktionen und Markenzeichen: Bildschirm beim Freischalten, Übungsszene (einmal zeigen, einmal selbst machen) und die Seite „Moves“ unter „Meine Stats“. Regeln in schuh.js, Lernszenen in lehre.js. */
{
const R=KARRIERE, SH=R.sh, {zeige,hausZu,G,klick,weiter,sichern,kar,wertN,seite}=KARH, $=i=>document.getElementById(i);
const ALLE=['euro','float','step','lob','dreh','drei','ball','nah'], VON=k=>SH.AKTION[k]||SH.MARKEN[k], wert=k=>SH.AKTION[k]?SH.AKTION[k][2]:k, hat=(K,k)=>K.werte[wert(k)]>=SH.ab(k);
/* In der Übung sind alle gleich gut: Es geht um den Ablauf, nicht um die Werte */
const ST={lay:.8,mid:.8,drei:.8,drib:.8,speed:.6,pas:.8,def:.6,reb:.6,lob:.8}, FEST={drei:{drei:.95},ball:{drib:.95},nah:{lay:.95}};
/* Eine Aktion üben: Der Computer macht sie vor, danach so viele Versuche wie nötig. dann() auch nach „Überspringen“ */
function uebe(K,k,dann){ let zeig=1,vers=0,aus=0; const hof=R.platz.bild(K), zu=()=>{ if(aus) return; aus=1; SPIEL.menue(); $('heim').hidden=true; dann(); };
 const los=()=>SPIEL.wett({art:'zug',zug:k,zeig,vers,name:VON(k)[0],wie:PC.text(VON(k)[1]),hof,st:{...ST,...FEST[k]},ruf:zeig||vers?null:['Du bist dran',''],fertig(ok){ if(aus) return; if(zeig) zeig=0; else if(ok) return zu(); else vers++; los(); },weg:zu});
 hausZu(); kar.hidden=$('heim').hidden=true; los(); }
const reihe=(K,L,dann)=>L.length?uebe(K,L[0],()=>reihe(K,L.slice(1),dann)):dann();
/* Neu freigeschaltet */
function mz(K){ const k=SH.neu(K); if(!k){ SH.gezeigt(K); sichern(); weiter(); return; } const Q=k in SH.AKTION?SH.neue(K):[k], fertig=()=>{ SH.gezeigt(K); sichern(); weiter(); };
 zeige(`<h2>${Q.length>1?'Neue Aktionen':VON(k)[0]}</h2>`+(Q.length>1?Q.map(q=>`<div class="en mz"><span>★ ${VON(q)[0]}</span></div>`).join(''):`<p class="mitte"><span class="chip">${k in SH.AKTION?'Neue Aktion':'Neues Markenzeichen'}</span></p>`)+G('Ausprobieren','kW')+G('Später','kS','leise'),0,BILDER.bild('mz',K,SH.AKTION[k]?SH.AKTION[k][3]:k));
 klick('kW',()=>reihe(K,Q,fertig)); klick('kS',()=>{ HINWEIS.will(K,'moves'); fertig(); }); }
/* Seite „Moves“: Freigeschaltetes mit Steuerung zum Antippen und Üben, Gesperrtes mit dem nötigen Wert */
const GRUND=[['Wurf','Halten, im Grünen loslassen'],['Korbleger, Dunk','Nah am Korb werfen'],['Crossover','Richtung reißen'],['Pump Fake','Wurf kurz antippen'],['Tip-in','Nah am Korb Rebound gedrückt halten'],['Pass','Vom Wurf-Knopf hinwischen'],['Screen','Knopf drücken, eng vorbei']];
function moves(K,zu){ const S=ALLE.slice().sort((a,b)=>hat(K,b)-hat(K,a)||SH.ab(a)-SH.ab(b));
 seite('<h2>Moves</h2><div class="tasten moves">'+S.map(k=>hat(K,k)?`<button data-m="${k}"><b>${VON(k)[0]}<i>Üben</i></b><small>${PC.text(VON(k)[1])}</small></button>`:`<div class="zuM"><b>${VON(k)[0]}</b><span>${wertN(wert(k))} ${SH.ab(k)}</span></div>`).join('')+'</div><h3>Grundlagen</h3><dl class="steu">'+GRUND.map(q=>`<dt>${q[0]}</dt><dd>${PC.text(q[1])}</dd>`).join('')+'</dl>',zu);
 for(const b of kar.querySelectorAll('[data-m]')) b.onclick=()=>{ Ton.init(); Ton.klick(); const haus=KARH.hintergrund(); uebe(K,b.dataset.m,()=>{ zeige('',0,haus); moves(K,zu); }); }; }
Object.assign(NBAUI,{mz,moves});
}
