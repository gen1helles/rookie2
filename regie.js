(()=>{
'use strict';
/* Regie: Wann kommt welche der seltenen Szenen (nur Halle)? Ohne Grafik, läuft auch in Node. Karriere (karriere.js) und freies Spiel (spiel.js) fragen vor jedem Angriff hier nach.
   Der Beutel B ist eine Liste von Szenen und gehört zum Spielstand (K.beutel, SV.beutel). Erst wenn alle Arten dran waren, wird neu gemischt. Was in einem Spiel nicht mehr passt, bleibt vorn liegen.
   arten: seite, auf der sie steht (def, off, beide), da: schon gebaut. Eine Art, die es noch nicht gibt, fällt aus, damit jede andere so selten bleibt wie geplant.
   zahl: Chance auf keine, eine, zwei Szenen je Spiel, gross: Topspiele, Pokal, Playoffs. ab: in diesem Teil des Spiels (0..1) kommen sie. konter: Der Fastbreak wartet länger, damit er meistens aus einem echten Ballverlust entsteht. ruf: So oft ruft ein Mitspieler nach den ersten zwei Malen noch
   unser: So oft ist der freie Ball unserer. warte: So lange wartet eine Szene im Angriff auf einen Angriff ohne Ball, den sie ersetzen kann, spaet: ab da nimmt sie jeden */
const RE={arten:{konter:{seite:'def',da:1},hilfe:{seite:'def',da:0},nachsetzen:{seite:'off',da:1},alleyoop:{seite:'off',da:1},freierball:{seite:'beide',da:1},falle:{seite:'off',da:1},ruecken:{seite:'off',da:1},doppelpass:{seite:'off',da:1}},
 zahl:{normal:[.2,.45,.35],gross:[.1,.45,.45]},ab:[.06,.78],konter:[.4,.78],unser:.6,warte:.15,spaet:.72,ruf:.2}, ARTEN=Object.keys(RE.arten);
const misch=L=>{ for(let i=L.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; } return L; };
/* Seit 1.5.1 gibt es drei neue Arten. In einem älteren Spielstand kommen sie zuerst dran, sonst wartet er, bis der alte Beutel leer ist. Z: Zähler je Art */
const NEUE=['falle','ruecken','doppelpass'], frisch=(B,Z)=>{ if(Z.neu) return; Z.neu=1; if(B.length||Object.keys(Z).length>1) B.unshift(...misch(NEUE.filter(k=>!B.includes(k)))); };
/* Plan für ein Spiel: L [{k Art, u ab diesem Teil des Spiels}], n gespielte. o: gross, max (höchstens so viele), kann(k) */
function neu(B,o={}){
 const q=o.gross?RE.zahl.gross:RE.zahl.normal; let r=Math.random(),n=0; while(n<2&&(r-=q[n])>=0) n++; n=Math.min(n,o.max??2); const L=[];
 for(let i=0;i<n;i++){ const geht=k=>!L.some(s=>s.k===k)&&(!RE.arten[k].da||!o.kann||o.kann(k)), frei=()=>{ const j=B.findIndex(k=>k!=='konter'&&geht(k)); return j<0?B.findIndex(geht):j; }; // Der Fastbreak bleibt bis zuletzt: Bis dahin kann ein echter Ballverlust ihn auslösen
   let j=frei(); if(j<0){ B.push(...misch(ARTEN.filter(k=>!B.includes(k)))); j=frei(); } if(j<0) break; const k=B[j]; if(!RE.arten[k].da){ B.splice(j,1); L.push({k,weg:1}); } else { const a=RE[k]||RE.ab; L.push({k,u:a[0]+Math.random()*(a[1]-a[0]),...(k==='freierball'?{s:Math.random()<RE.unser?'off':'def'}:{})}); } }
 return {L:L.filter(s=>!s.weg),n:0}; }
/* Welche Szene ersetzt diesen Angriff? '' = keine. Vor jedem Angriff genau einmal fragen, sonst stimmt „nie zwei hintereinander“ nicht (P.vor).
   o: seite, u (0..1, wie weit das Spiel ist), erst (erster Angriff), nach (davor war ein Fastbreak), schluss (Schlussphase), verloren (gerade den Ball verloren), ohne (hier käme eine Szene ohne Ball), voll (hier steht schon etwas Besonderes) */
function wahl(P,B,o){ if(!P) return ''; const vor=P.vor; P.vor=0; if(!P.L.length||o.erst||o.nach||o.voll||vor) return '';
 if(o.verloren&&o.seite==='def'&&!o.schluss&&!P.k&&B.includes('konter')&&!P.L.some(s=>s.k==='konter')){ P.L.pop(); P.L.unshift({k:'konter',u:0}); } // echter Ballverlust: Der Fastbreak springt ein, die andere Szene bleibt im Beutel
 const s=P.L.find(s=>{ const a=RE.arten[s.k]; if((s.s||a.seite)!==o.seite) return false; if(s.k==='konter'&&o.verloren) return true; return !o.schluss&&o.u>=s.u&&(o.seite==='def'||o.ohne||o.u>=Math.min(s.u+RE.warte,RE.spaet)); }); if(!s) return '';
 P.L.splice(P.L.indexOf(s),1); P.n++; P.vor=1; if(s.k==='konter') P.k=1; const i=B.indexOf(s.k); if(i>=0) B.splice(i,1); return s.k; }
/* Angaben für new Sim. n: So oft kam die Art schon vor, o: verloren, brems (der Gegner darf abbremsen), wer (Platz des Co-Stars, er führt beim Alley-oop den Ball) */
function lage(k,n,o={}){ const ruf=t=>n<2||Math.random()<RE.ruf?t:''; if(k==='konter'){ const l=Math.random()<KO.jagd?'jagd':'zwei'; return {konter:{lage:l,raub:o.verloren?0:1,brems:o.brems?1:0},ruf:ruf(l==='jagd'?'Hinterher!':'Halt sie auf!')}; } if(k==='hilfe') return {hilfe:{},ruf:'Hilf!'}; // der Ruf ist hier das Startzeichen, er kommt immer
 if(k==='nachsetzen') return {nach:{},ruf:ruf('Nachsetzen!')}; if(k==='alleyoop') return {ohne:{art:'lob',blind:0,wer:[1,3,4].includes(o.wer)?o.wer:1},leicht:n<3?1:0,ruf:''}; if(k==='freierball') return {frei:{},ruf:ruf('Hol ihn!')}; if(k==='falle') return {zange:{},ruf:''}; if(k==='ruecken') return {post:{},ruf:ruf('Dreh dich!')}; if(k==='doppelpass') return {geben:{},ruf:''}; return {}; }
/* Wertung in der Karriere: Welcher Eintrag zählt für ein Gegentor in dieser Szene? undefined = wie immer, '' = keiner. Im Fastbreak hat schon der Ballverlust gezählt. Wer hilft, den trifft der Korb seines eigenen Mannes nicht */
function gegentor(s,e){ const z=s.hf; if(s.kon&&!s.kon.aus) return ''; if(z){ if(z.geholfen&&e.by===s.O[z.m]) return 'andere'; if(!z.geholfen&&e.by===s.O[z.h]&&s.last&&s.last.lay) return 'nichtGeholfen'; } }
const {KO}=typeof module!=='undefined'?require('./konter.js'):window.KONTER, REGIE={RE,frisch,neu,wahl,lage,gegentor}; if(typeof module!=='undefined') module.exports={REGIE}; else window.REGIE=REGIE;
})();
