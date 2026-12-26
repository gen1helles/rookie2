'use strict';
/* Showroom: Autos, Häuser, Style und Extras einzeln ansehen, kaufen, benutzen, verkaufen, umlackieren. Oben das Bild (Drehscheibe: schauraum.js, sonst das Zuhause mit dem Ding darin), unten ein Ding mit Preis und einem Knopf.
   Regeln in geld.js (kaufe, lackiere, nutze, verkaufe). Gekauft wird sofort. NBAUI.showroom(K, zu): zu = wohin „Zurück“ führt. */
{
const $=i=>document.getElementById(i), {tabs,tabKlick,zeige,umbau,G,klick,esc,hex,kar,weiter,sichern}=KARH, R=KARRIERE, M=R.gd, HD=R.hd, N=NAMEN, D=M.dollar;
const JA=1000, REITER=[['auto','Autos'],['wohnen','Häuser'],['style','Style'],['extra','Extras']], HART=()=>document.documentElement.classList.contains('hart');
let S=null; // {art Reiter, sub 'schuh'|'arm'|'outfit'|'kopf'|'kette', id je Reiter, farbe je Auto, frage 1 = „Für … kaufen“, weg 1 = „Wirklich?“, info 1 = Folgen offen, zu, seit}
const FELD=[['schuh','Schuhe'],['arm','Ärmel']], PRIVAT=[['outfit','Outfit'],['kopf','Kopf'],['kette','Kette']], OHNE={outfit:'Trikot',kopf:'Kopf frei',kette:'Ohne Kette'};
const minus=v=>(v<0?'−':'+')+Math.abs(v), mio=v=>D(v).replace(/\.000\s\$/,' Tsd. $');

/* ---------- Was in den Reitern steht ---------- */
function style(K,art){ const B=K.besitz,P=K.spieler, e=(id,name,farbe,o)=>({art:'klein',sub:art,id,name,farbe,mein:true,an:B.an[art]===id,...o}), kl=N.KLEIN.filter(s=>s[1]===art).map(s=>{ const da=B.klein.includes(s[0]); return e(s[0],s[2],s[4],{mein:da,an:da&&B.an[art]===s[0],preis:s[3],sohle:0xffffff}); });
 if(M.PRIVAT.includes(art)) return [e(art+'0',OHNE[art],null,{an:!B.an[art],ohne:1}),...kl];
 return art==='arm'?[e('arm0','Dein erster Ärmel',null),e('arm1','Ohne Ärmel',0),...kl]:[e('schuh0','Deine ersten Schuhe',B.shoe0,{sohle:0xffffff}),...(K.schuh?[e('sig',esc(K.schuh.name),K.schuh.farbe,{sohle:K.schuh.sohle})]:[]),...kl,...N.KARTON.filter(k=>B.karton.includes(k[0])).map(k=>e(k[0],k[2],k[3]??B.shoe0,{sohle:k[4]}))]; }
/* Im allerersten Sommer gibt es noch keine Extras */
const frueh=K=>K.liga.jahr===1&&!K.liga.los;
function reihe(K,art=S.art){ if(art==='style') return style(K,S.sub); return M.GROSS[art].filter(s=>M.hat(K,art,s[0])||s[2]&&!(art==='extra'&&frueh(K))).map(s=>{ const id=s[0],mein=M.hat(K,art,id); return {art,id,name:id==='hund'&&mein&&K.merk.hund?esc(K.merk.hund):s[1],preis:M.preis(K,art,id),voll:s[2],mein,an:mein&&(art==='extra'||K.besitz.an[art]===id),leih:mein&&HD.geliehen(K,art,id),vk:M.verkaeuflich(K,art,id)?M.erloes(K,art,id):0}; }); }
const reiter=K=>REITER.filter(q=>q[0]!=='extra'||reihe(K,'extra').length);
/* Hier fängt ein Reiter an: Sparziel, sonst das erste, das man noch nicht hat, sonst das, was in Gebrauch ist */
const start=(K,L)=>(L.find(q=>K.sparziel&&K.sparziel[1]===q.id)||L.find(q=>!q.mein)||L.find(q=>q.an)||L[0]).id, merk=()=>S.art==='style'?S.sub:S.art;
const jetzt=(K,L=reihe(K))=>{ const i=L.findIndex(q=>q.id===S.id[merk()]); if(i>=0) return i; S.id[merk()]=start(K,L); return L.findIndex(q=>q.id===S.id[merk()]); };
const lack=(K,q)=>S.farbe[q.id]??M.lackVon(K,q.id);
/* Was es bringt: alle Folgen als kurze Texte, die wichtigste zuerst */
function folgen(K,q){ if(q.art==='klein') return []; const s=M.sache(q.art,q.id),neu=!K.besitz.war.includes(q.id),Z=NBAUI.BLITZ,F=[]; if(s[3]&&neu&&!q.mein) F.push('Image +'+s[3]); if(q.id==='meer') F.push(`${Z} +${M.GW.meer} je Block`); if(q.id==='anwesen') F.push('Eigener Court'); if(q.id==='jet') F.push(`Topspiel ${Z} +${M.GW.jet}`); if(s[4]&&neu&&!q.mein) F.push('Coach '+minus(s[4])); if(s[6]&&q.art==='extra') F.push(`Team ${minus(s[6])} je Sommer`); else if(s[6]&&neu&&!q.mein) F.push('Team '+minus(s[6])); if(M.unterhalt(q.art,q.id)) F.push('Unterhalt '+D(M.unterhalt(q.art,q.id))); return F; }
const chip=t=>`<span class="${/−|Unterhalt/.test(t)?'minus':''}">${t}</span>`;

/* ---------- Bild ---------- */
function bild(K,q){ if(!q) return ''; if(q.art==='auto') return ZUHAUSE.halle(K,{art:'auto',id:q.id,farbe:q.id==='rost'?undefined:lack(K,q)}); if(q.art==='klein'&&M.PRIVAT.includes(q.sub)) return ZUHAUSE.halle(K,{art:q.sub,id:q.id,farbe:q.farbe??undefined,kl:{...KLEIDUNG.von(K),[q.sub]:q.id}}); if(q.art==='klein') return q.sub==='schuh'?ZUHAUSE.halle(K,{art:'schuh',id:q.id,farbe:q.farbe,sohle:q.sohle??0xffffff}):ZUHAUSE.halle(K,{art:'arm',id:q.id,farbe:q.farbe,sp:q.id==='arm0'?{sleeve:undefined}:{sleeve:q.farbe}});
 if(ZUHAUSE.SAMM[q.id]) return ZUHAUSE.halle(K,{art:'samm',id:q.id}); if(ZUHAUSE.GROSSE.includes(q.id)) return ZUHAUSE.meer(K,null,q.id); if(q.art==='wohnen') return ZUHAUSE.bild(K,{kauf:[['wohnen',q.id]]}); return ZUHAUSE.bild(K,q.mein?null:{extra:[q.id]}); }

/* ---------- Bildschirm ---------- */
const PF=r=>`<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${r?'M9 4l8 8-8 8':'M15 4l-8 8 8 8'}"/></svg>`;
function html(K,L,i){ const q=L[i],F=folgen(K,q),auto=q.art==='auto'&&M.LACK[q.id]&&!q.leih,bunt=auto&&q.mein&&lack(K,q)!==M.lackVon(K,q.id),geld=M.budget(K,q.mein?null:q.id),kostet=bunt?M.GW.lack:q.mein?0:q.preis,fehlt=kostet-geld;
 const chips=S.frage||S.info?F.map(chip).join(''):F.length?`<button id="srI" aria-expanded="false">${F[0]}${F.length>1?'<i aria-hidden="true">+'+(F.length-1)+'</i>':''}</button>`:'';
 const preis=q.ohne?'<b>&nbsp;</b>':q.mein?`<b class="da">${q.leih?'Vom Verein':'Gehört dir'}</b>`:`<b>${q.voll>q.preis?`<s>${D(q.voll)}</s> `:''}${mio(q.preis)}</b>`;
 const knopf=S.frage?'<div class="zwei ford">'+G('Abbrechen','kN','leise')+G('Für '+mio(kostet)+(bunt?' lackieren':' kaufen'),'kW')+'</div>'
  :bunt||!q.mein?fehlt>0?`<div class="srM"><button class="gross" id="kW" disabled>Noch ${mio(fehlt)}</button>${bunt||q.art==='klein'?'':NBAUI.stern(K,q.art,q.id)}</div>`:G(bunt?'Umlackieren '+mio(kostet):'Kaufen','kW'):q.an?`<button class="gross" id="kW" disabled${q.art==='extra'?' style="visibility:hidden"':''}>In Gebrauch</button>`:G('Benutzen','kW');
 return tabs(reiter(K),S.art)+`<div class="srZ"><button id="srL" aria-label="Vorheriges"${L.length<2?' disabled':''}>${PF(0)}</button><div><h2${q.name.length>16?' class="lang"':''}>${q.name}</h2>${preis}</div><button id="srR" aria-label="Nächstes"${L.length<2?' disabled':''}>${PF(1)}</button></div><div class="srF folgen">${chips}</div>`
  +`<div class="srP" role="img" aria-label="${i+1} von ${L.length}">${L.map((x,n)=>`<i class="${n===i?'an':''}${x.mein?' da':''}"></i>`).join('')}</div>`
  +(S.art==='style'?`<div class="srS">${[['Auf dem Feld',FELD],['Privat',PRIVAT]].map(([n,L])=>`<div role="group" aria-label="${n}"><span>${n}</span>${L.map(t=>`<button value="${t[0]}" aria-pressed="${S.sub===t[0]}">${t[1]}</button>`).join('')}</div>`).join('')}</div>`:S.art==='auto'?`<div class="srC farben" role="group" aria-label="Farbe">${auto?M.LACK[q.id].map((c,n)=>`<button value="${c}" aria-label="Farbe ${n+1}" aria-pressed="${c===lack(K,q)}" style="background:${hex(c)}"></button>`).join(''):''}</div>`:'')
  +knopf+(q.art==='klein'?'':`<div class="srV">${q.vk&&!S.frage?`<button id="kV">${S.weg?'Wirklich verkaufen?':'Verkaufen +'+mio(q.vk)}</button>`:''}</div>`); }
/* neu: 1 = der Bildschirm wird geöffnet, sonst tauscht nur der Inhalt. dir: von welcher Seite das nächste Ding kommt */
function mal(K,neu,dir=1){ const L=reihe(K),i=jetzt(K,L),q=L[i],b=bild(K,q); HEIM.dir=dir; HEIM.hart=HART(); (neu?zeige:umbau)(`<div class="sr">${html(K,L,i)}</div>`,0,b); $('hausK').hidden=true; $('ecke').hidden=false; $('srK').hidden=false; $('srG').textContent=D(K.kasse?M.frei(K):K.geld);
 { const n=L[(i+dir+L.length)%L.length]; if(n!==q) HEIM.naechstes(()=>bild(K,n)); } hoer(K,L,i); }
function hoer(K,L,i){ const q=L[i], still=()=>{ S.frage=S.weg=S.info=0; }, geh=d=>{ if(L.length<2) return; Ton.init(); Ton.klick(); still(); S.id[merk()]=L[(i+d+L.length)%L.length].id; mal(K,0,d); };
 tabKlick(v=>{ still(); S.art=v; mal(K); }); $('srL').onclick=()=>geh(-1); $('srR').onclick=()=>geh(1); $('srZ').onclick=()=>{ Ton.init(); Ton.klick(); raus(K); }; if($('srI')) klick('srI',()=>{ S.info=1; mal(K); });
 const wahl=(s,f)=>{ for(const b of kar.querySelectorAll(s)) b.onclick=()=>{ Ton.init(); Ton.klick(); still(); f(b.value,b); }; }; wahl('.srS button',v=>{ S.sub=v; mal(K); }); wahl('.srC button',v=>{ S.farbe[q.id]=+v; mal(K); }); wahl('.stern',()=>{ M.sparen(K,q.art,q.id); sichern(); mal(K); });
 if($('kN')) klick('kN',()=>{ still(); mal(K); }); if($('kV')) klick('kV',()=>{ if(!S.weg){ S.weg=1; return mal(K); } still(); const e=M.verkaufe(K,q.art,q.id); if(e){ delete S.farbe[q.id]; DATEN.laden('verkauft'); } sichern(); mal(K); });
 $('kW').onclick=()=>{ if($('kW').disabled) return; Ton.init(); Ton.klick(); if(q.mein&&!(q.art==='auto'&&M.LACK[q.id]&&!q.leih&&lack(K,q)!==M.lackVon(K,q.id))){ still(); q.art==='klein'?M.trage(K,q.id):M.nutze(K,q.art,q.id); sichern(); return mal(K); }
  if(q.mein){ if(M.lackiere(K,q.id,lack(K,q))){ DATEN.laden('lackiert'); Ton.perfekt(); } still(); sichern(); return mal(K); }
  if(q.preis>=JA&&!S.frage){ S.frage=1; return mal(K); } still(); if(!M.kaufe(K,q.art,q.id,q.art==='auto'?lack(K,q):null)) return mal(K); DATEN.laden(q.art==='klein'?q.sub:q.art); sichern(); Ton.perfekt();
  if(!K.meld.length) return mal(K); const fort=()=>{ if(!S) return; raus(K,1); }; if(q.art==='auto'&&HEIM.fahre(fort)){ for(const b of document.querySelectorAll('.sr button,#srZ')) b.disabled=true; setTimeout(fort,2500); } else fort(); }; } // Sicherheitsnetz: Kommt kein Bild mehr, geht es trotzdem weiter
/* Verlassen. gekauft: zur Meldung „Gehört dir!“, danach geht es dort weiter, wo der Showroom aufging */
function raus(K,gekauft){ const zu=S.zu,ph=K.phase; DATEN.laden('zeit',(Date.now()-S.seit)/1000); S=null; $('srZ').disabled=false; $('srK').hidden=true; if(KAR.test&&!gekauft) return zu(); M.raus(K); sichern(); gekauft||K.phase!==ph?weiter():zu(); }
function showroom(K,zu,art){ S={art:art||'auto',sub:'schuh',id:{},farbe:{},frage:0,weg:0,info:0,zu:zu||weiter,seit:Date.now()}; mal(K,1); }
/* Wischen auf dem Blatt blättert. Danach zählt das Loslassen nicht als Tippen. */
{ let w=null,zu=0; kar.addEventListener('pointerdown',e=>{ w=NBAUI.imShowroom?{x:e.clientX,y:e.clientY}:null; }); addEventListener('pointerup',e=>{ if(!w||!S){ w=null; return; } const x=e.clientX-w.x,y=e.clientY-w.y; w=null; if(Math.abs(x)<44||Math.abs(x)<Math.abs(y)*1.4) return; zu=Date.now(); const b=$(x<0?'srR':'srL'); if(b) b.onclick(); }); addEventListener('pointercancel',()=>{ w=null; }); kar.addEventListener('click',e=>{ if(Date.now()-zu<350&&e.isTrusted){ e.stopPropagation(); e.preventDefault(); } },true); }
/* Knopf, der hierher führt */
const tuer=K=>`<button class="srT" id="kSr"><svg viewBox="0 0 64 44" width="64" height="44" aria-hidden="true"><ellipse cx="32" cy="35" rx="30" ry="8" fill="#1f1c4d"/><ellipse cx="32" cy="32" rx="30" ry="8" fill="#fff4dc" stroke="#ffd23f" stroke-width="3"/><path d="M10 29v-7c1-4 7-5 12-6l7-8c5-2 14-2 18 1l6 8c5 1 8 3 8 7l-1 5z" fill="#ff5a4a" stroke="#1d1640" stroke-width="2.5" stroke-linejoin="round"/><path d="M27 16l5-6h11l4 6z" fill="#9fd4e4"/><circle cx="21" cy="29" r="5.500" fill="#1d1640"/><circle cx="48" cy="29" r="5.500" fill="#1d1640"/></svg><b>Showroom</b><span>${PF(1)}</span></button>`, tuerKlick=(K,zu)=>{ if($('kSr')) klick('kSr',()=>showroom(K,zu)); };
Object.assign(NBAUI,{showroom,tuer,tuerKlick}); Object.defineProperty(NBAUI,'imShowroom',{get:()=>!!S&&!$('srK').hidden});
}
