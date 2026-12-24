(S=>{
'use strict';
/* Schnappschuss einer laufenden Szene, damit nach einem Anruf, App-Wechsel oder Neustart genau dort weitergespielt wird. Ohne Grafik, läuft auch in Node.
   packe(sim) macht aus dem Sim mit allen Spielern, Querverweisen, Sets und Maps einen JSON-fähigen Baum, lade() baut ihn wieder auf. Deshalb dürfen am Sim keine Funktionen und keine fremden Klassen hängen (dev/schnapp_test.js prüft das).
   Aufbau: Liste aller Objekte [Art, Inhalt], Art 0 Objekt, 1 Liste, 2 Set, 3 Map, 4 Sim. Ein Verweis ist [Nummer], besondere Zahlen und undefined sind Texte in einer Liste. */
const {Sim}=S, art=o=>Array.isArray(o)?1:o instanceof Set?2:o instanceof Map?3:o instanceof Sim?4:Object.getPrototypeOf(o)===Object.prototype?0:-1;
function packe(sim){ const nr=new Map(),L=[],wert=v=>{ if(v===undefined) return ['u']; if(typeof v==='number'&&(!isFinite(v)||Object.is(v,-0))) return [Object.is(v,-0)?'-0':String(v)]; if(v===null||typeof v!=='object'){ if(typeof v==='function') throw new Error('Funktion am Sim'); return v; } if(!nr.has(v)){ nr.set(v,L.length); L.push(v); } return [nr.get(v)]; }; wert(sim); const R=[];
 for(let i=0;i<L.length;i++){ const o=L[i],a=art(o); if(a<0) throw new Error('Fremde Klasse am Sim: '+o.constructor.name); R.push([a,a===1?Array.from(o,wert):a===2?[...o].map(wert):a===3?[...o].map(([k,v])=>[wert(k),wert(v)]):Object.fromEntries(Object.keys(o).map(k=>[k,wert(o[k])]))]); }
 return R; }
function lade(R){ const O=R.map(([a])=>a===1?[]:a===2?new Set():a===3?new Map():a===4?Object.create(Sim.prototype):{}), wert=v=>!Array.isArray(v)?v:typeof v[0]==='number'?O[v[0]]:v[0]==='u'?undefined:Number(v[0]);
 R.forEach(([a,q],i)=>{ const o=O[i]; if(a===1) q.forEach(v=>o.push(wert(v))); else if(a===2) q.forEach(v=>o.add(wert(v))); else if(a===3) q.forEach(([k,v])=>o.set(wert(k),wert(v))); else for(const k in q) o[k]=wert(q[k]); }); return O[0]; }
/* Kurze Prüfzahl eines Textes: Gehört der Schnappschuss noch zu diesem Spielstand? */
const kenn=t=>{ let h=5381; for(let i=0;i<t.length;i++) h=(h*33^t.charCodeAt(i))|0; return t.length+'.'+(h>>>0); };
const SCHNAPP={packe,lade,kenn}; if(typeof module!=='undefined') module.exports=SCHNAPP; else window.SCHNAPP=SCHNAPP;
})(typeof module!=='undefined'?require('./sim.js'):{Sim});
