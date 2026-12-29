'use strict';
/* Hinweise für neue Spieler: ein kleines Fenster über dem Bildschirm, wenn etwas Wichtiges zum ersten Mal zählt. Jeder nur einmal je Handy, frühestens zwei Spiele nach dem letzten (Ausnahme sofort: schon nach dem nächsten Spiel).
   K.info = {schon: gezeigte Kennungen, um: Zeitpunkt des letzten, will: vorgemerkte}. rookie2_info merkt sie sich fürs ganze Handy, damit eine zweite Karriere nicht von vorn beginnt.
   Eintrag in LISTE (Reihenfolge = Vorrang): in: Phasen; wann(K); kennt(K): hat es schon selbst entdeckt, dann kommt nichts; titel, text (zusammen höchstens 20 Wörter); bild(K); zeig(K): Knopf „Ansehen“; kachel: leuchtet danach auf.
   HINWEIS.knopf(Kennung) ist das kleine i neben einer Überschrift, es öffnet den Hinweis noch einmal. */
const HINWEIS=(()=>{
 const R=KARRIERE, {kar,G,weiter,sichern}=KARH, e=document.getElementById('info'), KEY='rookie2_info', ABSTAND=2, SPERRE=window.__test?window.__finger||0:350;
 const lies=()=>{ try{ return JSON.parse(localStorage.getItem(KEY))||[]; }catch(x){ return []; } };
 const O='#15123c', svg=(h,b=300,t=130)=>`<svg viewBox="0 0 ${b} ${t}" aria-hidden="true">${h}</svg>`, T=(x,y,t,g=16,c='#fff4dc')=>`<text x="${x}" y="${y}" font-size="${g}" fill="${c}" text-anchor="middle" font-family="Kanit,sans-serif" font-weight="700">${t}</text>`;
 const kreis=(x,c,h)=>`<circle cx="${x}" cy="52" r="31" fill="${c}" stroke="${O}" stroke-width="5"/><g transform="translate(${x-18} 34) scale(1.5)" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${h}</g>`;
 const POKAL='<path d="M7 3h10v7a5 5 0 0 1-10 0zM12 15v5M8 21h8M7 5H3c0 4 2 6 4 6M17 5h4c0 4-2 6-4 6"/>', BALL='<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.500 5.500c4 4 4 9 0 13M18.500 5.500c-4 4-4 9 0 13"/>', HUT='<path d="M12 5 1 10l11 5 11-5zM6 12.500V17c3 3 9 3 12 0v-4.500M23 10v6"/>';
 const reihe=L=>`<div class="iR">${L.map(q=>`<span>${q[0]}<b>${q[1]}</b></span>`).join('')}</div>`;
 const jahre=K=>K.chronik&&K.chronik.saisons?K.chronik.saisons.length:0, platz=K=>K.platz||{stufe:0};
 const LISTE=[
  /* College */
  {id:'weg',in:['saison'],wann:K=>K.nr>=1,titel:'Dein Weg',text:'Spiel gut, dann wirst du im Draft früh gewählt.',
   bild:()=>svg('<path d="M50 52H250" stroke="#fff4dc" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/>'+kreis(50,'#1cbcab',HUT)+kreis(150,'#ff8a3c',BALL)+kreis(250,'#ffd23f',POKAL)+T(50,112,'College')+T(150,112,'NBA')+T(247,112,'Hall of Fame'))},
  {id:'wachsen',in:['saison'],wann:K=>K.nr>=3,titel:'Du wirst, was du spielst',text:'Was du im Spiel oft machst, wird besser. Dein Fokus wächst immer mit.',
   bild:K=>`<div class="iW"><span>${KARH.wertN(K.training)}</span><b>${Math.floor(K.werte[K.training])}</b><u class="pf"></u><b class="neu">${Math.floor(K.werte[K.training])+1}</b></div>`},
  /* NBA */
  {id:'platz',sofort:1,in:['geld','vorsaison','nba'],wann:K=>K.liga.jahr>1&&(K.phase!=='geld'||!K.kasse.saison),kennt:K=>platz(K).stufe>0||platz(K).topf>0,titel:'Dein Freiplatz',text:'Bau ihn aus, dann wächst auch dein Turnier im Sommer. Er bleibt, sogar nach deiner Karriere.',
   bild:K=>BILDER.bild('freiplatz',K).replace('0 0 400 560','0 222 400 196').replace('style="overflow:visible"','preserveAspectRatio="xMidYMid slice"'),kachel:'platz',zeig:K=>K.phase==='geld'?NBAUI.fachAuf(K,'platz'):NBAUI.oeffne(K,'platz')},
  {id:'hof',in:['nba'],wann:()=>true,titel:'Ziel: Hall of Fame',text:'Erfolge bringen Punkte für dein Vermächtnis. Ab '+R.ruhm.RW.hof+' bist du drin.',
   bild:()=>{ const P=R.ruhm.RW.punkte; return reihe([['Titel','+'+P.titel],['MVP','+'+P.mvp],['All-Star','+'+P.as]]); },kachel:'vitrine',zeig:K=>NBAUI.oeffne(K,'vitrine')},
  {id:'legende',sofort:1,in:['nba','po'],wann:K=>K.liga.jahr>1||K.liga.nr>=10,kennt:K=>!!K.legende,titel:'Neu: Modus Legende',text:'Schwerer, aber Titel und Ehrungen bringen '+Math.round(R.ruhm.RW.legende0*100)+' % mehr Vermächtnis-Punkte. Die zählen für Hall of Fame und „Unsterblich“. Einschalten unter „Vermächtnis“.',
   bild:()=>svg('<path d="M96 92 82 38l36 24 32-44 32 44 36-24-14 54z" fill="#ffd23f" stroke="'+O+'" stroke-width="6" stroke-linejoin="round"/><path d="M98 108h104" stroke="#ff8a3c" stroke-width="11" stroke-linecap="round"/>'),kachel:'vitrine',zeig:K=>NBAUI.oeffne(K,'vitrine')},
  {id:'kurz',sofort:1,in:['ziel'],wann:K=>R.bl.darfKurz(K),kennt:K=>!!K.kurz,titel:'Kürzere Saison',text:'Spiel nur die '+R.bl.BW.kurz.selbst+' wichtigsten je Block. Der Rest läuft im Zeitraffer, so gut wie deine eigenen Spiele.',
   bild:()=>svg([0,1,2,3,4].map(i=>{ const a=i===0||i===2||i===4; return `<g transform="translate(${20+i*54} ${a?28:42}) scale(${a?1.9:1.3})" fill="${a?'#ff8a3c':'#4a4590'}" stroke="${O}" stroke-width="2.2" stroke-linecap="round">${a?BALL:'<path d="M4 4l9 8-9 8zM13 4l9 8-9 8z"/>'}</g>`; }).join(''))},
  {id:'energie',in:['nba'],wann:K=>R.nba.zone(K).name!=='gruen',kennt:K=>jahre(K)>0,titel:'Du bist müde',text:'Unter '+R.nba.LW.zonen[0].ab+' Energie wird dein grünes Feld kleiner. Erholung hilft, Training kostet.',
   bild:()=>svg([[34,'#1cbcab',84],[176,'#ffd23f',46]].map(([x,c,h])=>`<path transform="translate(${x} 38) scale(3)" d="M7.500 0 0 9.600h4.600L3.400 17 12 6.600H7z" fill="${c}"/><rect x="${x+56}" y="10" width="30" height="110" rx="12" fill="#2b2866" stroke="${O}" stroke-width="5"/><rect x="${x+59}" y="${62-h/2+3}" width="24" height="${h/1.6}" rx="6" fill="#5dff9b"/>`).join('')+'<path d="M142 65h18m-7-8 8 8-8 8" stroke="#fff4dc" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')},
  {id:'gegner',in:['po'],wann:K=>!!R.nba.anpassung(K),kennt:K=>jahre(K)>0&&K.chronik.saisons.some(s=>s.po),titel:'Sie lernen dazu',text:'Machst du oft dasselbe, stellt sich der Gegner darauf ein. Wechsle ab.',
   bild:()=>svg('<g fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M150 112V66" stroke="#ff6f59"/><path d="M128 108Q70 96 62 40m-11 13 10-14 14 11M172 108q58-12 66-68m-13 10 14-11 10 14" stroke="#5dff9b"/></g><g stroke="'+O+'" stroke-width="5"><circle cx="132" cy="42" r="16" fill="#ff5a4a"/><circle cx="168" cy="42" r="16" fill="#ff5a4a"/><circle cx="150" cy="112" r="14" fill="#ff8a3c"/></g>')},
  {id:'bez',in:['nba'],wann:K=>K.liga.nr>=2,kennt:K=>jahre(K)>0,titel:'Drei, die zählen',text:'Dein Spiel und deine Entscheidungen verändern sie.',
   bild:()=>reihe([['Coach','Minuten'],['Team','Pässe'],['Image','Sponsoren']]),kachel:'bez',zeig:K=>NBAUI.oeffne(K,'bez')},
  {id:'haus',in:['nba'],wann:K=>K.liga.nr>=5||K.liga.jahr>1,kennt:K=>Object.values(K.stab||{}).some(n=>n)||K.besitz.war.length>2,titel:'Dein Geld',text:'Betreuer bringen Energie und Training, Wohnung und Auto bringen Image. Einkaufen geht vor jedem Spiel.',
   bild:K=>HEIM.kachel(ZUHAUSE.bild(K).replace('0 0 400 560','20 290 360 190').replace('style="overflow:visible"','preserveAspectRatio="xMidYMid slice"')),kachel:'haus',zeig:K=>NBAUI.oeffne(K,'haus')},
  {id:'moves',in:['nba'],wann:K=>(K.info.will||[]).includes('moves'),titel:'Später üben',text:'Unter „Meine Stats“ findest du alle Moves.',
   bild:()=>svg('<path d="M30 110Q90 20 150 74T262 34" stroke="#ffd23f" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round" fill="none"/><g transform="translate(236 8) scale(2.200)" fill="#ff8a3c" stroke="'+O+'" stroke-width="2" stroke-linecap="round">'+BALL+'</g>'),kachel:'stat',zeig:K=>NBAUI.moves(K,weiter)},
  /* Hauptmenü: kommt nie von selbst (in leer), nur über das kleine i am Knopf, auch ohne Karriere */
  {id:'hirsch',in:[],titel:'Platzhirsch',text:'Sieben Spiele 3 gegen 3, die Crews werden immer stärker. Jeder Sieg bringt eine Belohnung. Unabhängig von der Karriere.',
   bild:()=>svg([0,1,2,3,4,5,6].map(i=>`<rect x="${14+i*39}" y="${100-i*10}" width="39" height="${30+i*10}" fill="${i>5?'#ffd23f':i%2?'#1cbcab':'#5dff9b'}" stroke="${O}" stroke-width="5"/>`+T(33.5+i*39,122-i*10,i+1,18,O)).join('')+`<path d="M248 32 243 7l13 9 11.500-14L279 16l13-9-5 25z" transform="translate(0 2)" fill="#ffd23f" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`+`<g transform="translate(24 60) scale(1.600)" fill="#ff8a3c" stroke="${O}" stroke-width="2.200" stroke-linecap="round">${BALL}</g>`)},
  /* Computer (pc.js): einmal beim ersten Öffnen im Hauptmenü oder auf dem Titelbild, siehe pc() */
  {id:'pc',in:[],titel:'Spielen am PC',text:'Maustaste halten, im Grünen loslassen. Der Pfeil zeigt, wer den Pass bekommt.',
   bild:()=>{ const k=(x,y,t)=>`<rect x="${x-15}" y="${y-15}" width="30" height="30" rx="8" fill="#fff4dc" stroke="${O}" stroke-width="4"/>`+T(x,y+6,t,17,O); return svg(k(56,26,'W')+k(22,60,'A')+k(56,60,'S')+k(90,60,'D')+T(56,112,'Laufen')
    +`<path d="M168 46V8a30 30 0 0 0-30 30v8z" fill="#ffd23f"/><path d="M168 46V8a30 30 0 0 1 30 30v8z" fill="#5dff9b"/><path d="M138 46h60v12a30 30 0 0 1-60 0z" fill="#fff4dc"/><path d="M138 38a30 30 0 0 1 60 0v20a30 30 0 0 1-60 0zM138 46h60M168 8v38" fill="none" stroke="${O}" stroke-width="5"/>`+T(143,112,'Wurf',16,'#ffd23f')+T(195,112,'Pass',16,'#5dff9b')+k(256,43,'E')+T(256,112,'Screen')); }}];
 const von=K=>K.info||(K.info={schon:[],um:-9}), wo=K=>K.liga?100*K.liga.jahr+K.liga.nr+(K.liga.posum?K.liga.posum.sp:0):K.nr;
 let da=null,seit=0;
 function merke(K,id){ const I=von(K); if(!I.schon.includes(id)) I.schon.push(id); I.um=wo(K); const L=lies(); if(!L.includes(id)) try{ localStorage.setItem(KEY,JSON.stringify([...L,id])); }catch(x){} sichern(); }
 function naechster(K){ const I=von(K),L=lies(); return LISTE.find(h=>h.in.includes(K.phase)&&!I.schon.includes(h.id)&&!L.includes(h.id)&&wo(K)-I.um>=(h.sofort?1:ABSTAND)&&h.wann(K)&&!(h.kennt&&h.kennt(K))); }
 const weg=()=>{ da=null; e.hidden=true; e.innerHTML=''; };
 /* selbst: kam von allein. Sonst hat man das kleine i angetippt, dann bleibt der Bildschirm, wie er ist. */
 function oeffne(K,h,selbst){ da=h.id; seit=Date.now(); const z=selbst&&h.zeig;
  e.innerHTML=`<div class="iF"><div class="iB">${h.bild(K)}</div><h2>${h.titel}</h2><p>${h.text}</p>${z?G('Ansehen','iA'):''}${G('Okay','iO',z?'leise':'gross')}</div>`; e.hidden=false;
  const zu=f=>()=>{ if(Date.now()-seit<SPERRE) return; Ton.init(); Ton.klick(); weg(); if(h.in.length) merke(K,h.id); else if(h.id==='pc') try{ localStorage.setItem(KEY,JSON.stringify([...lies(),'pc'])); }catch(x){} if(!selbst) return; f(); };
  e.querySelector('#iO').onclick=zu(()=>{ weiter(); leuchte(h.kachel); }); if(z) e.querySelector('#iA').onclick=zu(()=>h.zeig(K)); }
 function leuchte(k){ const b=k&&kar.querySelector(`[data-s=${k}]`); if(!b) return; b.classList.add('glanz'); b.scrollIntoView({block:'nearest'}); }
 for(const s of [kar,document.getElementById('heim')]) s.addEventListener('click',x=>{ const b=x.target.closest('[data-h]'); if(!b) return; Ton.init(); Ton.klick(); oeffne(KAR.K,LISTE.find(h=>h.id===b.dataset.h),0); });
 const knopf=id=>`<button class="iK" data-h="${id}" aria-label="Was ist das?"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M12 11v6M12 7.200v.1" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/></svg></button>`;
 document.getElementById('hirschZ').insertAdjacentHTML('beforeend',knopf('hirsch'));
 return {LISTE,weg,knopf,naechster,get da(){ return da; },
  schau(K){ if(!K||da||kar.hidden||AUFTRITT.da||window.__test&&!window.__info) return; const h=naechster(K); if(h) oeffne(K,h,1); },
  /* Neue Steuerung am Computer, einmal je Gerät, auch ohne Karriere */
  pc(){ const D=i=>!document.getElementById(i).hidden; if(!PC.an||da||AUFTRITT.da||document.getElementById('los').disabled||!D('heim')&&!D('auf')||D('ein')||D('inst')||lies().includes('pc')||window.__test&&!window.__info) return; oeffne(null,LISTE.find(h=>h.id==='pc'),0); },
  kennt:(K,id)=>!!K.info&&K.info.schon.includes(id), will(K,id){ const I=von(K); (I.will=I.will||[]).push(id); }}; })();
