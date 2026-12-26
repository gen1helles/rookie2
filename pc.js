'use strict';
/* Spielen am Computer: Tasten, Zielen mit der Maus und die passenden Texte. Auf dem Handy bleibt alles, wie es ist.
   PC.an schaltet sich mit der ersten Mausbewegung oder Spieltaste ein und mit der ersten Berührung wieder aus (Klasse „pc“ am body). Die Eingaben selbst nimmt spiel.js entgegen.
   Browser-Tests spielen mit dem Daumen: dort nur mit window.__pc=1. */
const PC=(()=>{
const darf=!window.__test||!!window.__pc, WEG={KeyW:'o',ArrowUp:'o',KeyS:'u',ArrowDown:'u',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
let an=false, unten=[], pfeile=false, maus=null, zielt=false, ziel=0; // unten: gehaltene Lauftasten, die letzte zählt. zielt: Die Maus wählt den Mitspieler, sonst die Laufrichtung. ziel: markierter Mitspieler
const setz=v=>{ v=v&&darf; if(v===an) return; an=v; unten=[]; ziel=0; document.body.classList.toggle('pc',an); if(an&&typeof HINWEIS!=='undefined') HINWEIS.pc(); };
if(matchMedia('(hover:hover) and (pointer:fine)').matches||window.__pc) setz(true);
for(const t of['pointerdown','pointermove']) addEventListener(t,e=>{ if(e.pointerType!=='mouse'){ if(t==='pointerdown') setz(false); return; } setz(true); if(!maus||t==='pointerdown'||Math.hypot(e.clientX-maus.x,e.clientY-maus.y)>4){ maus={x:e.clientX,y:e.clientY}; zielt=true; } },true);

/* Laufen: Gegenrichtungen heben sich nicht auf, die zuletzt gedrückte Taste gewinnt. So klappt der Crossover auch, wenn die erste noch unten ist */
function taste(e,runter){ const r=WEG[e.code]; if(!r) return false; unten=unten.filter(c=>c!==e.code); if(runter){ setz(true); unten.push(e.code); pfeile=e.code.startsWith('Arrow'); if(pfeile) zielt=false; } return true; }
function stick(){ let x=0,z=0; for(const c of unten){ const r=WEG[c]; if(r==='l') x=-1; else if(r==='r') x=1; else z=r==='o'?-1:1; } const l=Math.hypot(x,z); return l?{x:x/l,z:z/l,m:1}:{x:0,z:0,m:0}; }

/* Wer den Pass bekommt: der Mitspieler, der der Maus am nächsten ist. Ohne Maus der in Laufrichtung, im Stand der freieste. Der Markierte behält einen kleinen Vorsprung, sonst flackert es */
function waehle(sim,marks,proj){ const h=sim.hero,s=stick(); let b=0,bv=-1e9; const H=proj(h.x,1,h.z);
 for(let i=1;i<sim.n;i++){ const q=marks[i]; if(!q) continue; let v; if(zielt&&maus) v=-Math.min(Math.hypot(q.x-maus.x,q.y-maus.y),Math.hypot(q.x-maus.x,q.y-34-maus.y))+(i===ziel?16:0); else { const l=Math.hypot(q.x-H.x,q.y-H.y)||1; v=(s.m?((q.x-H.x)*s.x+(q.y-H.y)*s.z)/l:sim.openness(sim.A[i]))+(i===ziel?.12:0); } if(v>bv){ bv=v; b=i; } }
 return ziel=b; }

/* Tasten statt Joystick, leuchten beim Drücken und wenn der Computer etwas vormacht */
function zeichne(g,q,s){ const T=[['W','↑',0,-1,s.z<-.3],['A','←',-1,0,s.x<-.3],['S','↓',0,0,s.z>.3],['D','→',1,0,s.x>.3]],a=40; g.textAlign='center'; g.textBaseline='middle'; g.font='800 20px Kanit,sans-serif'; g.lineWidth=3;
 for(const [t,p,x,y,d] of T){ const X=q.x+x*(a+5),Y=q.y+16+y*(a+5); g.globalAlpha=d?1:.6; g.fillStyle=d?'#ffd23f':'rgba(31,28,77,.5)'; g.strokeStyle='#fff'; g.beginPath(); g.roundRect(X-a/2,Y-a/2,a,a,10); g.fill(); g.stroke(); g.fillStyle=d?'#1f1c4d':'#fff'; g.fillText(pfeile?p:t,X,Y+1); } g.globalAlpha=1; }
/* Pfeil über dem markierten Mitspieler */
function pfeil(g,p){ g.lineJoin='round'; g.lineWidth=7; g.strokeStyle='#1f1c4d'; g.fillStyle='#fff'; g.beginPath(); g.moveTo(p.x-11,p.y-14); g.lineTo(p.x+11,p.y-14); g.lineTo(p.x,p.y); g.closePath(); g.stroke(); g.fill(); }

/* Menüs: Enter drückt den großen Knopf, Escape geht zurück (zurueck.js) */
let zuletzt=0;
function menue(e){ const t=e.target,feld=/^(input|textarea)$/i.test(t.tagName||'')&&t.type!=='range';
 if(e.key==='Escape'){ if(feld) t.blur(); else ZURUECK(); e.preventDefault(); return; }
 if(/^Arrow(Left|Right)$/.test(e.key)&&NBAUI.imShowroom&&!document.querySelector('#ein:not([hidden]),#info:not([hidden])')){ document.getElementById(e.key==='ArrowLeft'?'srL':'srR').click(); return; }
 if(e.key!=='Enter'||e.repeat) return; const da=q=>q.checkVisibility(), L=AUFTRITT.da?null:['#inst','#info','#ein','.blatt','#auf'].flatMap(s=>[...document.querySelectorAll(s)]).find(q=>!q.hidden&&da(q));
 if(L&&L.contains(t)&&/^(BUTTON|SUMMARY)$/.test(t.tagName)&&t.matches(':focus-visible')) return; // mit Tab ausgewählt: Der Browser drückt ihn selbst
 e.preventDefault(); if(Date.now()-zuletzt<300) return; zuletzt=Date.now(); if(AUFTRITT.da){ AUFTRITT.druck(); return; } const k=L&&[...L.querySelectorAll('.gross')].find(q=>!q.disabled&&da(q)); if(k) k.click(); }

const TIPPS=['Maustaste halten, im Grünen loslassen.','Schnell A und D im Wechsel: Crossover.','Maus zum Mitspieler, Rechtsklick: Pass.','Kurz klicken: Pump Fake.','E: Screen rufen, eng daran vorbeilaufen.','Lieber nur Tasten? Leertaste wirft, Q passt.'];
/* Kurze Texte, die auf dem Handy vom Daumen reden */
const TEXT={'Zum blauen Ring ziehen':'Mit W, A, S, D zum blauen Ring','Jetzt drücken!':'Jetzt klicken!','Drücken und halten':'Maustaste halten','Schnell hin und her':'Schnell A und D im Wechsel','Zieh an, dann den Joystick weg vom Korb.':'Zieh an, dann lauf weg vom Korb.',
 'Richtung reißen':'Schnell A und D im Wechsel','Wurf kurz antippen':'Kurz klicken','Vom Wurf-Knopf hinwischen':'Rechtsklick auf den Mitspieler','Knopf drücken, eng vorbei':'E drücken, eng vorbei','Halten, im Grünen loslassen':'Maustaste halten, im Grünen loslassen'};
return {get an(){ return an; },get ziel(){ return ziel; },TIPPS,taste,stick,waehle,zeichne,pfeil,menue,ohneMaus(){ zielt=false; },leer(){ unten=[]; },text:t=>an&&TEXT[t]||t};
})();
