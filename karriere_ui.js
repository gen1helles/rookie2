'use strict';
/* Bildschirme der Karriere. Die Regeln stehen in karriere.js, das Spielfeld in spiel.js (SPIEL).
   KAR.* wird von spiel.js aufgerufen, solange ein Karrierespiel läuft. Die Bildschirme der NBA stehen in nba_ui.js (NBAUI) und bekommen ihre Bausteine über KARH. */
{
const $=i=>document.getElementById(i), R=KARRIERE, N=NAMEN, KEYS=['rookie2_karriere','rookie2_karriere_2','rookie2_karriere_3'], PLATZ='rookie2_karriere_platz', ALT='rookie2_karriere_alt', ZWEIT=i=>'rookie2_karriere_sicher_'+(i+1), esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), hex=c=>'#'+c.toString(16).padStart(6,'0'), kar=$('kar');
let K=null, sperre='', hinweis='', bearb=null, ahn=null, uhrId=0, platz=0, weg=false, fremd=false; // fremd: Ein anderes Fenster hat die gewählte Karriere weitergespielt. weg: Rückfrage vor dem Löschen ist offen. ahn: beendete Karriere, deren Platz die nächste erbt
/* ---------- Speicher ---------- */
/* Drei getrennte Karrieren. Platz 1 behält den Schlüssel von früher, K ist immer die gewählte Karriere und PL[platz].K dasselbe Objekt. */
const lies=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
const setze=(k,t)=>{ try{ localStorage.setItem(k,t); }catch(e){} };
/* Ist ein Stand beschädigt, springt die Zweitkopie ein: Beginn der NBA-Saison oder letztes College-Spiel (ZWEIT) */
const laden=(k,i)=>{ const roh=lies(k); let d=R.lade(roh),alt=0; if(d.kaputt){ setze(k+'_defekt',roh); const z=R.lade(lies(ZWEIT(KEYS.indexOf(k)))); if(z.K){ d=z; alt=1; setze(k,JSON.stringify(z.K)); } } return {K:d.K,alt,sperre:d.zuNeu?'Dieser Spielstand ist neuer als diese Version. Öffne die App noch einmal mit Internet, dann lädt sie sich neu.':''}; };
const PL=KEYS.map(k=>laden(k));
/* Festgehaltene Szene je Karriere (SPIEL.festhalten). k = Prüfzahl des Spielstands, zu dem sie gehört: Geht die Karriere anderswo weiter, gilt sie nicht mehr. Eine andere Version kennt die Szene nicht, dann beginnt sie neu. */
const SZENE=i=>'rookie2_szene_'+(i+1), kenn=()=>SCHNAPP.kenn(lies(KEYS[platz])||'');
const halte=z=>{ if(sperre||fremd||!K) return; setze(KEYS[platz],JSON.stringify(K)); setze(SZENE(platz),JSON.stringify({...z,k:kenn()})); };
const holeSzene=art=>{ if(art==='karriere'&&!K.spiel.offen||art==='turnier'&&(K.liga?K.liga.tu:K.probe).st!=='spiel') return null; let z; try{ z=JSON.parse(lies(SZENE(platz))); }catch(e){} if(!echt&&z&&z.art===art&&z.v===VERSION&&z.k===kenn()) return z; if(art==='karriere'){ R.ansetzen(K); sichern(); } return null; };
const sichern=()=>{ if(sperre||!K) return; const t=JSON.stringify(K); setze(KEYS[platz],t); if(window.SPIEL&&SPIEL.laeuft) SPIEL.merke(); const n=K.phase==='vorsaison'?K.liga.jahr:K.phase==='saison'?'c'+K.nr:0; if(n&&PL[platz].zweit!==n){ PL[platz].zweit=n; setze(ZWEIT(platz),t); } };
/* Alle Karrieren, die es noch gibt: Spielstände und Archiv */
const alteK=()=>{ let A=[]; try{ A=JSON.parse(lies(ALT)||'[]'); }catch(e){} return [...PL.map(p=>p.K),...A].filter(Boolean); };
function waehle(i){ platz=i; weg=fremd=false; K=PL[i].K; R.starts.nachtrag(K,id=>alteK().find(k=>k.id===id)); R.st.aktiv(K); sperre=PL[i].sperre; hinweis=PL[i].alt?'Spielstand war beschädigt. Eine ältere Kopie ist geladen.':''; PL[i].alt=0; bearb=ahn=null; if(window.NBAUI) NBAUI.leer(); try{ localStorage.setItem(PLATZ,i); }catch(e){} }
waehle(KEYS[+lies(PLATZ)]?+lies(PLATZ):0);
/* Speichert ein zweites Fenster, liest dieses den Stand nur neu: nie die Seite neu laden und nie zurückschreiben, sonst werfen sich zwei Fenster gegenseitig hinaus.
   Ist die gewählte Karriere betroffen, geht es ins Hauptmenü, damit der ältere Stand hier nichts überschreibt. Das freie Spiel läuft weiter.
   Speichert das andere Fenster, während diese Seite noch lädt, gibt es die Bildschirme der NBA noch nicht: Das Hauptmenü zeigt den neuen Stand dann beim Start. */
addEventListener('storage',e=>{ const i=KEYS.indexOf(e.key); if(e.key!==null&&i<0) return; KEYS.forEach((k,j)=>{ if(e.key===null||j===i) PL[j]=laden(k); });
 if(e.key===null||i===platz){ K=PL[platz].K; sperre=PL[platz].sperre; fremd=!!K; hinweis=K?'Läuft in einem anderen Fenster.':''; bearb=ahn=null; if(!window.NBAUI) return; NBAUI.leer(); if($('heim').hidden&&!SPIEL.frei()){ $('ein').hidden=$('fazit').hidden=true; heim(); return; } }
 if(window.NBAUI&&!$('heim').hidden) karten(); });

/* ---------- Bausteine ---------- */
const HAUT=[0xf0c19a,0xe0aa7d,0xc98658,0x8a5638,0x7d4c31], HAAR=[0x241a1a,0x7a3b20,0xb5532a,0xd9a441], SCHUH=[0xff5a36,0xffffff,0x1cbcab,0xffd23f], FRISUR=[['band','Stirnband'],['zopf','Zopf'],['afro','Afro'],['iro','Iro'],['dutt','Dutt'],['glatze','Glatze']];
const G=(t,id,k='gross')=>`<button class="${k}" id="${id}">${t}</button>`, klick=(id,f)=>{ $(id).onclick=()=>{ Ton.init(); Ton.klick(); f(); }; };
/* haus: Zeichnung über dem Blatt (zuhause.js), sonst sieht man den Platz */
const hausZu=()=>{ $('haus').hidden=$('ecke').hidden=$('srK').hidden=true; };
/* Weiche Übergänge: Ein neuer Bildschirm blendet seinen Inhalt ein, die Oberkante gleitet auf die neue Höhe, das Bild darüber blendet über. Derselbe Bildschirm mit neuem Stand (Auswahl, Reiter) wechselt sofort. In den Tests ist alles hart geschaltet. */
const HART=!!window.__test&&!window.__weich||matchMedia('(prefers-reduced-motion:reduce)').matches; document.documentElement.classList.toggle('hart',HART); const kopfT=()=>{ const e=kar.querySelector('h2,.wer,.kopf,.stand,.chip,p'); return e?e.textContent:kar.textContent.slice(0,40); };
const gleite=(vor,titel)=>{ if(!kar.animate||titel===kopfT()) return; const d=kar.offsetHeight-vor,ease='cubic-bezier(.2,.75,.3,1)'; if(vor&&Math.abs(d)>2) kar.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:260,easing:ease}); [...kar.children].slice(0,14).forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:220,delay:Math.min(i,5)*22,easing:'ease-out',fill:'backwards'})); };
const bildNeu=haus=>{ const b=$('hausB'),alt=b.firstElementChild; const heim=HEIM.da; b.innerHTML=haus; HEIM.zeig(); ZEICHNUNG.messe(window.__G&&__G.grafik.s); if(heim||HART||!alt||!alt.animate||$('haus').hidden) return; for(const x of b.parentNode.querySelectorAll('.alt')) x.remove(); const h=document.createElement('div'); h.className='alt'; h.append(alt); b.after(h); h.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'}).onfinish=()=>h.remove(); };
/* Ein neuer Bildschirm nimmt im ersten Augenblick keine Berührung an, sonst drückt ein Doppeltipp gleich den nächsten Knopf mit */
let frisch=0; const RUHE=window.__test?window.__finger||0:260; document.addEventListener('click',e=>{ if(Date.now()-frisch<RUHE&&e.isTrusted&&e.target.closest&&e.target.closest('.blatt,#ecke,#haus')){ e.stopPropagation(); e.preventDefault(); } },true);
const zeige=(html,klein,haus)=>{ clearTimeout(uhrId); const war=kar.hidden?'':kopfT(); const hz=$('haus'); if(haus&&hz.stand!==haus){ hz.stand=haus; bildNeu(haus); } hz.hidden=!haus; $('hausK').hidden=BILDER.ist(haus); const da=!HART&&!kar.hidden,vor=da?kar.offsetHeight:0,titel=da?kopfT():''; for(const i of['heim','start','ein','stats','fazit']) $(i).hidden=true; kar.innerHTML=html; if(war!==kopfT()) frisch=Date.now(); kar.classList.toggle('klein',!!klein); kar.hidden=false; kar.scrollTop=0; $('ecke').hidden=!K; $('eEin').hidden=false; $('eTeil').hidden=$('srK').hidden=true; if(da) gleite(vor,titel); };
/* Derselbe Bildschirm mit anderem Inhalt: ohne Bewegung und ohne Sperre, damit schnelles Blättern geht (showroom.js) */
const umbau=(html,klein,haus)=>{ const hz=$('haus'); if(haus&&hz.stand!==haus){ hz.stand=haus; bildNeu(haus); } kar.innerHTML=html; };
const stand=q=>(q.m>q.gg?'S ':'N ')+q.m+':'+q.gg+(q.ot?' OT':''), pickT=p=>p?'Pick '+p:'nicht gelistet', bilanz=(k=K)=>{ const s=R.siege(k); return s+'–'+(k.spiele.length-s); };
const col=c=>N.COLLEGES[c]||R.nba.team(c), geg=()=>R.gegner(R.plan(K));
/* Trikot des Gegners: Sind sich die Farben zu ähnlich, spielt er in Weiß oder Dunkel */
const fern=(a,b)=>Math.hypot((a>>16)-(b>>16),(a>>8&255)-(b>>8&255),(a&255)-(b&255));
function gegTrikot(t=geg(),m=K.liga&&R.ich(K)){ if(!m) return t; if(fern(t.jersey,m.jersey)>120) return t; const hell=fern(0xf2f4ff,m.jersey)>150; return {...t,jersey:hell?0xf2f4ff:0x26242e,shorts:hell?t.jersey:t.shorts,num:hell?'#26242e':'#ffffff'}; }

/* ---------- Hauptmenü ---------- */
function heim(){ if(echt) probeAus(); AUFTRITT.weg(); HINWEIS.weg(); clearTimeout(uhrId); clearInterval(raffT); SPIEL.menue(); frisch=Date.now(); hausZu(); kar.hidden=true; $('start').hidden=$('auf').hidden=true; if(EINSTIEG.offen){ EINSTIEG.heim(); HINWEIS.pc(); return; } $('heim').hidden=false; weg=false; karten(); INST.spaeter(); HINWEIS.pc(); }
const wo=k=>k.liga?NBAUI.kurz(k):k.phase==='ende'?k.nba.team:k.her?k.her==='strasse'?'Freiplatz · '+(k.probe.nr+1)+'/3':'Probetraining':'College · '+Math.min(k.nr+1,R.SPIELE)+'/'+R.SPIELE;
/* Die drei Spielstände: Antippen wählt, der große Knopf spielt. Vor der allerersten Karriere bleiben sie weg. */
function karten(){ const b=$('kLos'),k=$('kKarte'),leer=!PL.some(p=>p.K||p.sperre); b.hidden=!!sperre||weg; b.disabled=false; { const h=$('zuHirsch'),n=window.GNUI?GNUI.stand(platz):0; h.parentNode.hidden=weg; h.disabled=false; h.innerHTML='Platzhirsch'+(n?`<small>Spiel ${n}${n>7?'':' von 7'}</small>`:''); h.onclick=()=>{ Ton.init(); Ton.klick(); GNUI.auf(); }; } b.textContent=!K?'Karriere starten':fremd?'Hier weiterspielen':K.ende?'Karriere ansehen':K.phase==='ende'?'Weiter in die NBA':'Karriere fortsetzen';
 if(leer){ k.innerHTML='<p>Vom Freiplatz in die NBA. Jeder Wurf zählt.</p>'; return; }
 const karte=(p,i)=>`<div class="platz${i===platz?' an':''}"><button class="karte" data-p="${i}" aria-pressed="${i===platz}" aria-label="Spielstand ${i+1}">`+(p.K?`<b>${esc(p.K.spieler.name)} #${esc(p.K.spieler.num)}<i>${p.K.liga?NBAUI.bilanz(p.K):p.K.her?'':bilanz(p.K)}</i></b><span>${wo(p.K)}</span>`:`<span>${p.sperre||'Frei'}</span>`)+'</button>'
  +(i===platz&&p.K&&!sperre&&!weg?'<button class="tonne" id="kWeg" aria-label="Spielstand löschen"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button>':'')+'</div>';
 k.innerHTML=(hinweis?'<div class="hinweis">'+hinweis+'</div>':'')+'<div class="plaetze" role="group" aria-label="Spielstände">'+PL.map(karte).join('')+'</div>'
  +(weg?`<p class="mitte">${esc(K.spieler.name)} wirklich löschen?</p><div class="zwei"><button class="leise" id="kNein">Behalten</button><button class="leise rot" id="kJa">Löschen</button></div>`:'');
 for(const q of k.querySelectorAll('[data-p]')) q.onclick=()=>{ Ton.init(); Ton.klick(); const i=+q.dataset.p; if(i!==platz){ waehle(i); heim(); } else if(weg){ weg=false; karten(); } };
 if($('kWeg')) klick('kWeg',()=>{ weg=true; karten(); }); if(weg){ klick('kNein',()=>{ weg=false; karten(); }); klick('kJa',loesche); } }
/* Der gelöschte Stand kommt ins Archiv (die letzten 5), im Spiel ist er weg */
const archiv=(k=K)=>{ try{ const a=JSON.parse(lies(ALT)||'[]'); a.unshift(k); localStorage.setItem(ALT,JSON.stringify(a.slice(0,5))); }catch(e){} };
function loesche(){ archiv(); try{ localStorage.removeItem(SZENE(platz)); localStorage.removeItem(KEYS[platz]); localStorage.removeItem(ZWEIT(platz)); }catch(e){} PL[platz].K=null; PL[platz].zweit=0; waehle(platz); heim(); }
const COLLEGE={szene,saison,bericht,draft,ende:()=>K.her?STARTS.ende(K):ende(),spiel,probe:()=>STARTS.probe(K)};
/* Einmal nach dem Update auf 0.9.4: Wer mitten in einer NBA-Saison steckt, darf sie neu beginnen. Der alte Stand kommt ins Archiv. */
function neustart(){ const L=K.liga,n=Math.floor(R.gesamt(K.werte)); zeige(`<h2>Saison neu starten?</h2><div class="stand plus"><b>${n-K.schub}</b><u class="pf"></u><b>${n}</b></div><p class="mitte">Dein Gesamtwert steigt so oder so</p>`+G('Weiterspielen','kW')+G('Saison neu starten','kN','leise'),0,ZUHAUSE.bild(K));
 klick('kW',()=>{ delete K.neustart; sichern(); weiter(); }); klick('kN',()=>{ archiv(); R.nba.neustart(K); NBAUI.leer(); sichern(); weiter(); }); }
/* Testansicht: Showroom mit 500 Mio. $ auf einer Kopie der Karriere. sperre verhindert jedes Speichern, echt = was danach wieder gilt */
let echt=null, probeArt=''; function probe(){ const v=K&&K.liga&&!K.ende?K:(PL.find(p=>p.K&&p.K.liga&&!p.K.ende&&!p.sperre)||{}).K; if(!v) return false; if(!echt) echt={K,sperre}; SPIEL.menue(); K=JSON.parse(JSON.stringify(v)); Object.assign(K,{geld:500000,kasse:null,sommer:null,spiel:null,meld:[],echo:null,szenen:[],phase:'nba'}); sperre='Testansicht'; probeArt=''; R.st.aktiv(K); NBAUI.showroom(K,heim); return true; }
/* Testansicht: ein ganzes Olümpia, ebenfalls auf einer Kopie */
function probeOly(){ const v=K&&K.liga&&!K.ende?K:(PL.find(p=>p.K&&p.K.liga&&!p.K.ende&&!p.sperre)||{}).K; if(!v) return false; SPIEL.menue(); NBAUI.olTest(v,c=>{ if(!echt) echt={K,sperre}; K=JSON.parse(JSON.stringify(v)); Object.assign(K,{kasse:null,sommer:null,spiel:null,meld:[],echo:null}); sperre='Testansicht'; probeArt='oly'; R.st.aktiv(K); R.oly.test(K,c); weiter(); },heim); return true; }
function probeAus(){ ({K,sperre}=echt); echt=null; R.st.aktiv(K); }
function weiter(){ if(echt&&probeArt==='oly'){ if(K.liga.ol.st==='fertig') return heim(); } else if(echt&&!K.meld.length) return NBAUI.showroom(K,heim); hinweis=''; R.st.aktiv(K); if(!K){ erstellen(); return; } DATEN.schirm(K); if(K.neustart){ SPIEL.raus(); neustart(); return; } if(K.liga&&K.meld&&K.meld.length&&K.phase!=='spiel'&&K.phase!=='bericht'){ SPIEL.raus(); NBAUI.meldung(K); return; } if(K.phase!=='spiel'&&K.phase!=='bericht') SPIEL.raus(); if(K.liga&&NBAUI[K.phase]) NBAUI[K.phase](K); else COLLEGE[K.phase](); HINWEIS.schau(K); }

/* ---------- Spieler erstellen ---------- */
function erstellen(){
 const s=bearb||(bearb={name:'',num:'5',skin:pick(HAUT),hair:pick(FRISUR)[0],hairCol:HAAR[0],shoe:SCHUH[0]});
 const F=(k,L,n)=>`<div class="zeile"><span>${n}</span><div class="farben" data-k="${k}" role="group" aria-label="${n}">${L.map((c,i)=>`<button value="${c}" aria-label="${n} ${i+1}" style="background:${hex(c)}"></button>`).join('')}</div></div>`;
 zeige(`<h2>Wer bist du?</h2><div class="namen"><input type="text" id="kName" maxlength="16" placeholder="Name" aria-label="Name" autocomplete="off" value="${esc(s.name)}"><input type="text" id="kNum" inputmode="numeric" maxlength="2" aria-label="Rückennummer" value="${esc(s.num)}"></div>`+F('skin',HAUT,'Haut')
  +`<div class="zeile"><span>Frisur</span><div class="arten" data-k="hair" role="group" aria-label="Frisur">${FRISUR.map(f=>`<button value="${f[0]}">${f[1]}</button>`).join('')}</div></div>`+F('hairCol',HAAR,'Haarfarbe')+F('shoe',SCHUH,'Schuhe')+'<p id="kFehl" class="unter" style="margin:0 auto" aria-live="polite"></p>'+G('Los geht’s','kOk')+G('Zurück','kZu','leise'),1);
 const marke=()=>{ for(const g of kar.querySelectorAll('[data-k]')) for(const b of g.children) b.setAttribute('aria-pressed',b.value===String(s[g.dataset.k])); SPIEL.zeigeHeld(s); };
 for(const g of kar.querySelectorAll('[data-k]')) g.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; Ton.klick(); s[g.dataset.k]=g.dataset.k==='hair'?b.value:+b.value; marke(); };
 $('kName').oninput=e=>{ s.name=e.target.value; }; $('kNum').oninput=e=>{ e.target.value=s.num=e.target.value.replace(/\D/g,''); if(s.num) SPIEL.zeigeHeld(s); }; marke();
 klick('kZu',ahn?()=>{ ahn=bearb=null; SPIEL.menue(); weiter(); }:()=>{ EINSTIEG.fertig(); heim(); }); klick('kOk',()=>{ const n=s.name.trim(), num=s.num===''?'':String(+s.num), m=N.MITSPIELER.find(q=>q[0]===num); if(!n||!num||m){ $('kFehl').textContent=!n?'Du brauchst noch einen Namen.':m?'Die '+num+' trägt schon '+m[1]+'.':'Du brauchst noch eine Nummer.'; $('kFehl').scrollIntoView({block:'nearest'}); return; }
  const sp={name:n,num,skin:s.skin,hair:s.hair,hairCol:s.hairCol,shoe:s.shoe}, los=her=>{ const neu=R.starts.beginne(ahn?R.platz.erbe(ahn,sp):R.neu(sp),her); if(!ahn&&EINSTIEG.offen) neu.merk.ein=2; EINSTIEG.fertig(); if(ahn){ const i=PL.findIndex(p=>!p.K&&!p.sperre); if(i>=0) waehle(i); else { archiv(); PL[platz].zweit=0; ahn=null; } } PL[platz].K=K=neu; bearb=null; sichern(); try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{}); }catch(e){} SPIEL.menue(); weiter(); }; const war=starts(); if(ahn||war.length&&!EINSTIEG.offen) STARTS.wahl(war,los,erstellen); else los(''); });
}
/* Mit welchen Starts war schon jemand in der NBA? Leer heißt: allererste Karriere, dann gibt es keine Auswahl (starts_ui.js) */
const starts=()=>alteK().filter(k=>k.liga||k.ende).flatMap(k=>[k.her||'',...(k.fam||[]).map(q=>q.her)]);

/* Nach dem Karriereende: weiter als das Kind vom Freiplatz. Die alte Karriere bleibt, solange ein Spielstand frei ist. */
function erben(){ const los=()=>{ ahn=K; bearb=R.platz.kindSpieler(K); erstellen(); }; if(PL.some(p=>!p.K&&!p.sperre)){ los(); return; }
 zeige(`<h2>Kein Spielstand frei</h2><p>Die neue Karriere ersetzt ${esc(K.spieler.name)}.</p>`+G('Zurück','kZ')+G('Ersetzen','kJ','leise rot'),0,BILDER.bild('legende',K)); klick('kZ',weiter); klick('kJ',los); }

/* ---------- Szenen und Interviews ---------- */
/* Eine Zeile nach der anderen, wie in einem Chat. Erst bei der letzten kommen die Antworten, kurz gesperrt, damit niemand aus Versehen wählt. */
const zeile=(z,vor)=>Array.isArray(z)?`<div class="blase${z[0]==='Du'?' ich':''}">${Array.isArray(vor)&&vor[0]===z[0]?'':'<b>'+z[0]+'</b>'}${z[1]}</div>`:`<p>${z}</p>`;
function rede(wer,L,schluss,dann,id){ L=[].concat(L); let i=0; zeige(`<div class="rede"><div class="wer">${wer}</div><div id="rL"></div></div><div id="rS"></div>`,1,K?BILDER.szene(K,id):BILDER.bild(id));
 const los=()=>{ $('rL').insertAdjacentHTML('beforeend',zeile(L[i],L[i-1])); const ende=++i>=L.length; $('rS').innerHTML=ende?schluss:G('Weiter','kW'); if(ende) dann(); else klick('kW',los); kar.scrollTop=kar.scrollHeight; }; los(); }
function szene(){
 if(K.echo){ const e=K.echo; rede(e.wer,e.text,`<div class="folgen">${e.folgen.map(f=>`<span class="${f[1]<0?'minus':''}">${f[0]} ${f[1]>0?'+':'−'}${Math.abs(f[1])}</span>`).join('')}</div>`+G('Weiter','kW'),()=>klick('kW',()=>{ R.weiter(K); sichern(); weiter(); }),e.id); return; }
 const s=R.szene(K), nimm=i=>{ R.antwort(K,i); sichern(); weiter(); };
 rede(s.wer,s.text,s.wahl?'<div class="wahlk ich">'+s.wahl.map((t,i)=>`<button data-i="${i}">${t}</button>`).join('')+'</div>':G('Weiter','kW'),()=>{ const ab=Date.now()+(window.__test?0:350); if(s.wahl) for(const b of kar.querySelectorAll('[data-i]')) b.onclick=()=>{ if(Date.now()<ab) return; Ton.init(); Ton.klick(); nimm(+b.dataset.i); }; else klick('kW',()=>nimm(0)); },K.szenen[0]);
}

/* ---------- Saison ---------- */
/* Regel für alle Bildschirme (Lukas, 22.12.2026): 1 Hauptaussage, höchstens 3 Infos, 1 Hauptknopf, höchstens 20 Wörter ohne Dialoge. Alles Weitere steckt hinter tip (Antippen) oder im Bereich „Spieler“. */
const kacheln=(tag,f)=>R.WERTE.map(([k,n])=>f(k,n)).join('');
const tip=(h,mehr,k='')=>mehr?`<details class="tip ${k}"><summary><div>${h}</div></summary><div class="tipT">${mehr}</div></details>`:h;
const pfeil=d=>`<u class="pf${d<0?' ab':''}" role="img" aria-label="${d<0?'sinkt':'steigt'}"></u>`, punkt=v=>v.toFixed(1).replace('.',',');
const zahlen=Z=>'<div class="zahl">'+Z.map(z=>`<div><b>${z[0]}</b><span>${z[1]}</span></div>`).join('')+'</div>';
/* Reiter: tabs([[Wert,Text]],an) und tabKlick(f) */
const tabs=(L,an)=>`<div class="stufen reiter" id="kTabs" style="grid-template-columns:repeat(${L.length},1fr)">${L.map(t=>`<button value="${t[0]}" aria-pressed="${t[0]===an}">${t[1]}</button>`).join('')}</div>`, tabKlick=f=>{ $('kTabs').onclick=e=>{ const b=e.target.closest('button'); if(b){ Ton.klick(); f(b.value); } }; };
/* Auswahl eines Werts (Fokus). nimm(k) merkt ihn sich. */
const fokusWahl=an=>{ const zu=k=>K.liga&&R.ruhm.erfahren(K.liga)&&!R.ruhm.LERNT.includes(k); return `<div class="werte" id="fW" role="group" aria-label="Fokus">${kacheln('',(k,n)=>`<button value="${k}"${zu(k)?' disabled':''} aria-pressed="${!zu(k)&&[].concat(an).includes(k)}"><b>${Math.floor(K.werte[k])}</b>${n}</button>`)}</div>`; };
const fokusKlick=nimm=>{ $('fW').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; Ton.klick(); const an=[].concat(nimm(b.value)||b.value); sichern(); for(const x of b.parentNode.children) x.setAttribute('aria-pressed',an.includes(x.value)); }; };
const wertN=k=>R.WERTE.find(q=>q[0]===k)[1];
const werteTafel=()=>'<div class="werte">'+kacheln('',(k,t)=>{ const d=K.werte[k]-(K.start[k]==null?K.werte[k]:K.start[k]); return `<div><b>${Math.floor(K.werte[k])}</b>${t}${Math.abs(d)>=.05?`<small class="${d<0?'ab':''}">${d<0?'−':'+'}${punkt(Math.abs(d))}</small>`:''}</div>`; })+'</div>';
/* Bereich „Spieler“: L = Kacheln [Kennung, Anzeige, Name, Seite] */
function spielerSeite(team,L){ zeige(KARTE.knopf()+`<div class="kopf"><div><h2>${esc(K.spieler.name)}</h2><p>${team}</p></div></div><div class="felder">${L.map(z=>`<button data-s="${z[0]}"><b>${z[1]}</b>${z[2]}</button>`).join('')}</div>`+G('Zurück','kW'),0,hintergrund());
 for(const b of kar.querySelectorAll('[data-s]')) b.onclick=()=>{ Ton.init(); Ton.klick(); L.find(z=>z[0]===b.dataset.s)[3](); }; KARTE.hoer(K,spieler); klick('kW',weiter); }
/* Eine Seite daraus, zurück geht es zum Bereich */
const seite=(html,zu)=>{ zeige(html+G('Zurück','kW'),0,hintergrund()); klick('kW',zu); };
/* Unterseiten behalten das Bild, das gerade zu sehen ist */
const hintergrund=()=>$('haus').hidden?'':$('haus').stand;
/* Nach dem Spiel. W = Änderungen [Name, Betrag], gezeigt wird nur, was sich deutlich ändert */
const DEUTLICH=4;
/* Spielverlauf: oben führt das eigene Team. Volle Punkte sind gute eigene Szenen, leere Ringe schlechte */
function kurve(b){ const L=b.vl; if(!L||L.length<3) return ''; const W=220,H=80,E=Math.max(K.liga?48:40,L[L.length-1][0]),mx=Math.max(8,...L.map(q=>Math.abs(q[1])),Math.abs(b.m-b.gg)),X=t=>5+t/E*(W-10),Y=d=>H/2-d/mx*(H/2-7),P=[[0,0],...L,[E,b.m-b.gg]].map(q=>X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1));
 return `<svg class="kurve" viewBox="0 0 ${W} ${H}" role="img" aria-label="Spielverlauf"><path d="M5 ${H/2}H${W-5}" stroke="#6d68b8" stroke-width="2" stroke-dasharray="3 5"/><path d="M${P.join('L')}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>${L.filter(q=>q[2]).map(q=>`<circle cx="${X(q[0]).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="${q[2]>0?5:4}" ${q[2]>0?'fill="#5dff9b" stroke="#1f1c4d" stroke-width="1.5"':'fill="#1f1c4d" stroke="#ff9a8c" stroke-width="2.4"'}/>`).join('')}</svg>`; }
function ergebnis(b,W,mehr){ Kulisse.ende(b.m>b.gg,[K.nr,K.liga&&K.liga.jahr,K.liga&&K.liga.nr,b.m,b.gg].join()); const gabe=b.geschenk, neu=[...gabe||b.pokal?['']:[],...(b.neu||[]).filter(t=>t!=='Im Pokalfinale!')], chip=b.pokal?b.pokal:gabe?`<span>${gabe}</span>`:neu.length?`<span class="chip">${neu[0]}</span>`:b.hinweis?'<span>Du bist wieder fit.</span>':b.coT?`<span class="chip">${b.coT}</span>`:'', plus=[...b.plus].sort((x,y)=>y[2]-y[1]-x[2]+x[1]).slice(0,2).filter(q=>q[2]-q[1]>=.05), w=W.filter(q=>Math.abs(q[1])>=DEUTLICH), x=b.box;
 return `<h2>${b.m>b.gg?'Sieg':'Niederlage'} ${b.m}:${b.gg}</h2><div class="note"><b>${R.NOTE(b.note)}</b>${kurve(b)||`<div>${chip}</div>`}</div>`+(chip&&kurve(b)?`<p class="dazu">${chip}</p>`:'')+zahlen([[x.pkt,'Punkte'],[x.a,'Assists'],[x.r,'Rebounds']])
  +(plus.length||w.length?'<div class="folgen">'+plus.map(q=>`<span>${wertN(q[0])} +${punkt(q[2]-q[1])}</span>`).join('')+w.map(q=>`<span class="${q[1]<0?'minus':''}">${q[0]} ${pfeil(q[1])}</span>`).join('')+'</div>':'')+G('Weiter','kW')
  +`<details class="mehr"><summary>Details</summary>${neu.slice(1).map(t=>`<span class="chip">${t}</span> `).join('')}`+zahlen([[x.t+'/'+x.w,'Würfe'],[x.t3+'/'+x.w3,'Dreier'],[x.s+'/'+x.b,'Steals/Blocks']])+mehr+(b.plus.length>2?'<div class="folgen">'+b.plus.map(q=>`<span>${wertN(q[0])} +${punkt(q[2]-q[1])}</span>`).join('')+'</div>':'')+'</details>'; }
function saison(){
 if(!K.nr&&K.merk.sofort){ delete K.merk.sofort; R.start(K); sichern(); weiter(); return; } // Das allererste Spiel beginnt gleich nach der Szene
 const p=R.plan(K),c=col(p.g);
 zeige(`<p class="unter lauf">${R.er.zone(p.g)?'<span class="chip lage">Zone</span>':`Spiel ${K.nr+1}/${R.SPIELE}`}</p>`+tip(`<div class="karte" style="border-color:${hex(c.jersey)}"><b>${c.name}</b>${p.g==='dook'?`<span>Dein Mann: ${N.RIVALE.kurz}</span>`:''}</div>`,c.text)
  +tip(`<div class="karte" style="border-color:var(--tuerkis)"><b>${wertN(K.training)}<i>${Math.floor(K.werte[K.training])}</i></b><span>Dein Fokus</span></div>`,fokusWahl(K.training),'wahlT')+G('Tip-Off','kW')+G('Spieler','kSp','leise'),0,BILDER.bild('campus',K)); KARTE.ecke(K);
 fokusKlick(k=>{ K.training=k; sichern(); saison(); }); klick('kW',()=>{ R.start(K); sichern(); weiter(); }); klick('kSp',spieler);
}
function spieler(){ const pr=R.prognose(K),mp=R.miloPick(K),wo=v=>v?100-(v-1)/59*100:0;
 spielerSeite(N.TEAM.name,[['werte',Math.floor(R.gesamt(K.werte)),'Werte',()=>seite('<h2>Werte</h2>'+werteTafel(),spieler)],
  ['coach',Math.round(K.coach),'Coach',()=>seite(`<h2>Coach</h2><div class="balken"><div><b>Vertrauen</b><span>${R.rolle(K)}, ${R.minuten(K)} Min.</span></div><div class="bahn"><i style="width:${K.coach}%"></i></div></div>`,spieler)],
  ['draft',pr?'#'+pr:'–','Draft',()=>seite(`<h2>Draft</h2><div class="balken"><div><b>Du: ${pickT(pr)}</b><span>${N.RIVALE.kurz}: Pick ${mp}</span></div><div class="bahn"><em class="milo" style="left:${3+wo(mp)*.94}%"></em><em style="left:${3+wo(pr)*.94}%"></em></div></div>`,spieler)],
  ['spiele',bilanz(),'Spiele',()=>seite('<h2>Spiele</h2>'+(K.nr?`<div class="liste">${K.spiele.map(q=>`<div><i style="background:${hex(col(q.g).jersey)}"></i><span>${col(q.g).name} <small>${R.NOTE(q.note)}</small></span><b>${stand(q)}</b></div>`).join('')}</div>`:'<p>Noch keins.</p>'),spieler)]]); }

/* ---------- Im Spiel ---------- */
/* Zeitraffer: Uhr und Spielstand laufen, eigene Punkte, Assists und Rebounds kommen einzeln dazu. Darüber laufen Blitzszenen (blitz.js, film.js), ihr Eintrag erscheint genau in ihrem Moment. Antippen überspringt. Danach geht es mit fertig() weiter. */
const pokalS=S=>!!S&&/^Pokal/.test(S.top||''), pokB=S=>pokalS(S)?`<i class="pokS">${NBAUI.POKAL}</i>`:'', RAFFER=3600; let raffT=0;
/* Balken = laufendes Viertel (College: Halbzeit): voll ist er nur, wenn es zu Ende ist */
const balken=(S,t,halt)=>{ const v=S.nba?12:20,E=S.nba?48:40; if(t>=E) return 1; const r=t%v; return halt&&t>0&&r<.01?1:r/v; };
function zeitraffer(S,q,fertig){ const r=S.raffer,E=r.ev,ab=r.von[2],bis=Math.max(r.bis,E[E.length-1][0]),mein=E.some(e=>e[3]); let i=0,m=r.von[0],g=r.von[1]; const z=r.von.slice(3);
 zeige(`<div class="raffer" id="raf" role="button" aria-label="Überspringen"><div class="stand"><span>${R.ich(K).name}</span><b id="rS"><i>${m}</i>:<i>${g}</i></b><span>${q.name}</span></div><p class="zeit">${pokB(S)}<span id="rZ"></span></p><div class="bahn"><i id="rB"></i></div>${mein||z.some(v=>v)?zahlen(z.map((v,k)=>[v,['Punkte','Assists','Rebounds'][k]])):''}</div>`,1);
 const L=K.liga; let zu=0,t0=0,takt=Date.now(),dom=-1; const still=window.__test&&!window.__raffer; if(L&&S.ab&&!L.tier&&Math.random()<.04){ L.tier=1; sichern(); SPIEL.tier(); }
 const neu=!r.film, F=still?[]:SPIEL.blitz(K,S,()=>lauf()/1000), W=F.length?blitz.takt(r,F):null, dauer=W?W.dauer*1000:RAFFER*Math.max(.6,Math.min(1,(bis-ab)/14)),B=[...kar.querySelectorAll('.zahl>div')],[mE,gE]=$('rS').children, puls=e=>{ e.classList.remove('hupf'); void e.offsetWidth; e.classList.add('hupf'); };
 if(F.length&&neu) sichern();
 const zeig=(t,darf=E.length,muss=0)=>{ $('rZ').textContent=R.zeitText(S,t); $('rB').style.width=100*balken(S,t,t>=bis)+'%'; for(;i<muss||i<darf&&E[i][0]<=t+1e-6;i++){ const [,sie,p,art]=E[i]; if(sie) g+=p; else m+=p; if(p) puls(sie?gE:mE); if(!art) continue; const k=art-1,d=B[k]; z[k]+=k?1:p; d.firstChild.textContent=z[k]; puls(d.firstChild); const s=document.createElement('em'); s.textContent='+'+(k?1:p); d.append(s); } mE.textContent=m; gE.textContent=g; };
 const ende=weg=>{ if(zu) return; zu=1; DATEN.raffer(weg,t0/1000); clearInterval(raffT); if(F.length) SPIEL.blitzAus(); fertig(); };
 /* t0: gelaufene Zeit. Sie steht, solange man es nicht sieht. Der Film fragt in jedem Bild danach, dazwischen hält der Zeitgeber die Uhr am Laufen. */
 const lauf=()=>{ if(zu||!$('raf')) return t0; const j=window.__uhr?window.__uhr():Date.now(); if(!document.hidden&&!kar.hidden) t0+=Math.max(0,Math.min(150,j-takt)); takt=j; if(W){ const q=W.bei(t0/1000); if(q.muss>i||t0-dom>=50){ dom=t0; zeig(q.t,q.darf,q.muss); } } return t0; };
 $('raf').onclick=()=>{ Ton.klick(); ende(1); }; if(still){ ende(); return; } if(window.__uhr) takt=window.__uhr();
 zeig(ab); raffT=setInterval(()=>{ if(!$('raf')){ clearInterval(raffT); return; } lauf(); const v=t0/dauer; if(W){ if(v>=1){ zeig(bis); ende(); } return; } if(v<1) zeig(ab+(bis-ab)*v); else if(i<E.length) zeig(bis); else if(v>1.16) ende(); },50); zeig(ab); }
/* Zwischen zwei Abschnitten nur Spielstand und Restzeit. Ohne neue Info geht es gleich weiter. Der Auftrag steht hinter dem Spielstand. */
function spiel(){ clearInterval(raffT); const S=K.spiel; if(S.phase==='abEnde'){ SPIEL.pauseFeld(); const p=R.plan(K),r=K.liga?K.liga.rolle:'Spiele'; R.abschnitt(K); if(K.phase!=='spiel') DATEN.partie(K,p,r); if(K.phase==='spiel') SPIEL.pauseFeld(); sichern(); return weiter(); } if(S.phase==='feld'){ const z=holeSzene('karriere'); if(S.phase!=='feld') return spiel(); hausZu(); kar.hidden=true; $('heim').hidden=true; SPIEL.karriere(z); return; }
 const c=S.karte||{},q=geg(),auf=R.um.aufStand(S),los=()=>{ const p=R.plan(K),r=K.liga?K.liga.rolle:'Spiele'; R.los(K); if(K.phase!=='spiel') DATEN.partie(K,p,r); sichern(); weiter(); },null0=!S.aus&&!S.m&&!S.g;
 if(S.raffer&&S.raffer.ev.length){ if(!SPIEL.pausiert) SPIEL.pauseFeld(); zeitraffer(S,q,()=>{ S.raffer=null; sichern(); spiel(); }); return; }
 if(!c.spruch&&(S.aus?!c.text:null0||S.plan&&S.ab&&!S.crunch&&!auf&&S.box.f<4)){ los(); return; }
 if(!SPIEL.pausiert) SPIEL.pauseFeld(); const chip=S.aus?c.text&&c.titel:S.box.f>3?'4 Fouls':'';
 zeige((c.spruch?zeile([K.liga?R.ich(K).coach:N.COACH,c.spruch.replace(/[„“]/g,'')]):'')+(null0?'':tip(`<div class="stand"><span>${R.ich(K).name}</span><b>${S.m}:${S.g}</b><span>${q.name}</span></div>`,auf&&!S.aus&&!c.spruch?'Auftrag: '+auf.text:'','mitte')+(S.aus?'':`<p class="zeit${S.crunch?' heiss':''}">${pokB(S)}${R.uhr(S)}</p>`)+(chip?`<p class="mitte"><span class="chip rot">${chip}</span></p>`:''))+G(S.aus?'Weiter':'Aufs Feld','kW'),1);
 klick('kW',los); }
const KARUI={ params(){ const o=K.spiel&&K.spiel.ob,p=R.params(K); if(K.spiel&&K.spiel.ob!==o) sichern(); return p; }, team:gegTrikot, get S(){ return K&&K.spiel; },
 /* Platz des gegnerischen Stars, der glüht (-1: keiner). Auszeit des Gegners einmal melden, erst dann sinkt der Schein */
 stern(){ const s=K&&K.liga&&K.spiel?R.nba.stern(K):null; return s&&!s.kalt?s.i:-1; }, auszeit(){ const S=K&&K.spiel,L=S&&S.az; if(!L) return ''; delete S.az; sichern(); return S.phase==='feld'||S.phase==='abEnde'?`Lauf ${L[0]}:${L[1]}`:''; }, get K(){ return K; }, held:()=>K&&K.spieler, koepfe:()=>!K||K.phase!=='spiel'?{A:{},B:{}}:K.liga?R.nba.koepfe(K):{A:{},B:R.plan(K).g==='dook'?{0:N.RIVALE.look}:{}}, trikot:()=>K&&K.liga?R.ich(K):K&&K.her?R.starts.team(K):null,
 live(s){ if(R.live(K,s)) sichern(); }, ereignis(e,s){ const S=K.spiel,n=S.nz,v=S.note; DATEN.vorher(K); const neu=R.ereignis(K,e,s); DATEN.ereignis(K,e,s); if(neu){ sichern(); SPIEL.tafel(); if(S.nz!==n) SPIEL.bewertung(R.NOTE(S.note),S.note-v); } }, weiter(){ if(K.spiel.phase==='feld') SPIEL.angriff(); else weiter(); },
 tafel(){ const S=K.spiel,s=SPIEL.sim; return {pkt:S.m+':'+S.g,name:'Du : '+geg().kurz,ang:R.uhrKurz(S,s&&s.lz,s&&s.zeit),pokal:pokalS(S)}; },
 /* Erster Siegwurf der Karriere? Liefert den Text für den großen Moment oder null, war=1 merkt ihn sich. Knapp heißt wie in nba.js: höchstens 3 Punkte. */
 siegwurf(war){ if(war){ AUFTRITT.war(K,'sieg'); return null; } const S=K&&K.spiel; return S&&AUFTRITT.neu(K,'sieg')&&S.m-S.g<=3?{oben:S.m+':'+S.g,titel:'Siegwurf!',unter:K.gross&&K.gross.neu?'Dein erster':'gegen '+geg().name}:null; },
 /* Brett zerspringt: höchstens einmal je Saison */
 brett(){ const L=K&&K.liga; if(!L||L.brett) return 0; L.brett=1; sichern(); return 1; },
 schuhWeg(){ const L=K&&K.liga; if(!L||L.barfuss) return 0; L.barfuss=1; sichern(); return 1; },
 licht(){ const L=K&&K.liga; if(!L||L.licht||K.spiel.crunch||Math.random()>.015) return 0; L.licht=1; sichern(); return 1; },
 probe,probeOly,get test(){ return !!echt; },szene:holeSzene, halte, heim, zurueck:weiter, weiterMenue:weiter, get offen(){ return !!(K&&K.spiel&&K.spiel.offen); } };
const jetzt=()=>window.__datum?new Date(window.__datum):new Date();
/* ---------- Startbild ---------- Was hinter dem Hauptmenü zu sehen ist, folgt der gewählten Karriere: Freiplatz, College, eigenes Team gegen den nächsten Gegner, Sommer, Meisterfeier, danach allein bei Nacht.
   {ort, ich, geg: Trikots, halle: Team für Bande und Fans, k: Figuren mit eigenem Aussehen, solo, feier} */
function titel(){ R.st.aktiv(K); const d=jetzt(), o={ort:'frei',zeit:K?R.atmo.zeit(K,d):R.atmo.zeit(null,d),k:{A:{},B:{}}}, T=R.nba.team; if(window.EINSTIEG&&EINSTIEG.offen) return {...o,zeit:null}; if(!K) return o; o.hof=R.platz.bild(K);
 if(K.ende) return {...o,ort:o.hof.stufe>=3?'flut':'nacht',hofO:{nacht:1},solo:1,ich:T(K.ende.team)}; const L=K.liga;
 if(!L){ if(K.her?K.her==='strasse'&&K.phase!=='ende':K.phase==='szene'&&!K.nr&&!K.draft) return o; if(K.nba){ const t=T(N.NBA[K.nba.rang-1][2]); return {...o,ort:'halle',ich:t,halle:K.phase==='probe'?{...R.atmo.leer(t),voll:0}:R.atmo.leer(t),geg:gegTrikot(T(N.NBA.find(q=>q[0]===K.nba.milo&&q[2]!==t.id)?.[2]||(t.id==='BOS'?'LAL':'BOS')),t)}; } const p=K.nr<R.SPIELE?R.plan(K).g:'dook'; return {...o,ort:'halle',halle:R.atmo.halle(K,{heim:1}),geg:N.COLLEGES[p],k:{A:{},B:p==='dook'?{0:N.RIVALE.look}:{}}}; }
 if(K.phase==='turnier'||K.phase==='ausbau') return o; if(R.oly.an(K)&&L.ol.g){ const ich=R.ich(K); return {...o,ort:'halle',ich,halle:R.atmo.halle(K),geg:gegTrikot(T(L.ol.g),ich),k:R.nba.koepfe(K)}; } const ich=T(L.team); if(K.sommer||K.kasse&&!L.los) return {...o,ich}; const da=L.po?L.po.ich&&!L.fertig:!L.fertig&&L.nr<L.plan.length, g=da?R.plan(K).g:L.milo.team;
 return {...o,ort:'halle',ich,halle:R.atmo.halle(K,{heim:1}),geg:gegTrikot(T(g),ich),k:da?R.nba.koepfe(K):{A:{},B:{0:N.RIVALE.look}},feier:!!(L.fertig&&L.po&&L.po.meister===L.team)}; }
Object.assign(KARUI,{titel,ruf:()=>{ const L=K&&K.liga,m=L&&R.ruhm.mvpPlatz(K); return {id:K?K.id||K.spieler.name:'',star:!!L&&K.image>=65,mvp:!!m&&m<=3}; },stimmung:()=>R.trade.stimmung(K),/* Name des Co-Stars, wenn Mitspieler i es ist */co:i=>{ const c=K&&K.liga&&K.spiel&&R.nba.co(K); return c&&c.i===i?c.name.replace(/\.$/,'').split(' ').pop():''; },/* Beim ersten eigenen Angriff gegen den alten Verein sagt der frühere Mitspieler etwas, einmal je Spiel */
 gruss(){ const S=K&&K.spiel,L=K&&K.liga; if(!S||!L||S.gruss) return ''; const o=R.olyS.gruss(K); if(o){ S.gruss=2; return o; } if(!R.we.gegner(K,R.plan(K).g)) return ''; S.gruss=1; return R.we.gruss(K); },/* Die Halle bleibt bis zum Spielbericht dieselbe, auch wenn der Spielplan schon weiter ist */
 halle:()=>{ if(!K) return null; if(K.phase==='spiel'||!hBild||hBild.K!==K) hBild={K,H:R.atmo.halle(K)}; return hBild.H; }, fern:()=>K&&K.spiel?R.atmo.fern(K):null, zeit:k=>R.atmo.zeit(k?K:null,jetzt())});
window.KAR=KARUI; let hBild=null;

/* ---------- Spielbericht ---------- */
function bericht(){ const b=K.bericht;
 zeige(ergebnis(b,[['Coach',b.coach[1]-b.coach[0]]],`<p class="unter">${b.min} Minuten gespielt${b.duell!=null?', '+N.RIVALE.kurz+': '+b.duell+' Punkte':''}</p>`));
 klick('kW',()=>{ R.weiter(K); sichern(); weiter(); }); }

/* ---------- Draft Night ---------- */
function draft(){
 const d=K.draft,L=d.liste; let i=0; zeige('<h2>Draft Night</h2><p class="unter" id="dT">Runde 1</p><div class="picks" id="dL"></div>'+G('Schneller','kW','leise'),0,BILDER.bild('draft',K)); let schnell=0,anruf=0;
 const zeile=q=>`<div class="${q.ich?'ich':q.milo?'milo':''}"><b>${q.n}</b><i style="background:${hex(q.f)}"></i><span>${q.ich?esc(K.spieler.name):q.wer}<small>${q.t}, ${q.ich?'Millbrook':q.von}</small></span></div>`;
 const naechster=()=>{ if(document.hidden||kar.hidden){ uhrId=setTimeout(naechster,300); return; } if(i>=L.length){ fertig(); return; } const q=L[i++]; $('dL').insertAdjacentHTML('beforeend',zeile(q)); while($('dL').children.length>14) $('dL').firstChild.remove(); $('dT').textContent=(q.n>30?'Runde 2':'Runde 1');
  let t=schnell?90:q.n<4?800:420; if(q.ich||q.milo){ if(!q.ich) Ton.jubel(.6); t=q.ich?1200:2400; } else Ton.klick(); const v=L[i]; if(v&&(v.ich||v.milo)&&!(q.ich||q.milo)) t=Math.max(t,1500); if(q.ich){ gross('Draft Night','Pick '+q.n,()=>{ uhrId=setTimeout(naechster,t); }); return; } uhrId=setTimeout(naechster,t); };
 const gross=(oben,titel,dann)=>AUFTRITT.an({art:'draft',oben,titel,unter:K.nba.team,farbe:hex(K.nba.farbe),bild:KARTE.figur(K,{geste:'arme'}),jubel:1.4},dann);
 const fertig=()=>{ if(!K.nba.pick&&!anruf){ anruf=1; gross('Kein Pick','NBA!',fertig); return; } const n=K.nba; $('dT').textContent=n.pick?'Pick '+n.pick+': '+n.team:'Kein Pick. Aber '+n.team+' ruft an.'; const b=$('kW'); b.className='gross'; b.textContent='Weiter'; klick('kW',()=>{ R.weiter(K); sichern(); weiter(); }); };
 klick('kW',()=>{ schnell=1; }); uhrId=setTimeout(naechster,900);
}
function ende(){
 const n=K.nba,s=K.spiele,d=k=>(s.reduce((a,q)=>a+q.box[k],0)/s.length).toFixed(1).replace('.',',');
 zeige(KARTE.knopf()+`<h2>${esc(K.spieler.name)}</h2>`+tip(`<div class="karte" style="border-color:${hex(n.farbe)}"><b>${n.team}<i>${n.pick?'Pick '+n.pick:'ungedraftet'}</i></b></div>`,`Rolle: ${n.rolle}. ${N.RIVALE.name}: ${n.milo}.`)+zahlen([[d('pkt'),'Punkte'],[d('a'),'Assists'],[d('r'),'Rebounds']])
  +G('In die NBA','kW')+`<details class="mehr"><summary>Details</summary>${zahlen([[bilanz(),'Bilanz'],[R.NOTE(R.schnitt(K)),'Bewertung'],[Math.floor(R.gesamt(K.werte)),'Gesamt']])}<h3>Werte</h3>${werteTafel()}</details>`,0,BILDER.bild('draft',K,'neu'));
 KARTE.hoer(K); klick('kW',()=>{ R.nba.antritt(K); sichern(); weiter(); });
}
window.KARH={get platz(){ return platz; },rede,erstellen,tip,pfeil,punkt,zahlen,tabs,tabKlick,fokusWahl,fokusKlick,wertN,werteTafel,seite,hintergrund,ergebnis,zeige,umbau,hausZu,erben,wo:k=>wo(k),heim:()=>heim(),PL,KEYS,archiv,setze,G,klick,esc,hex,kar,weiter,sichern};
// Die Zeichnung endet dort, wo das Blatt beginnt. Gemessen wird die Höhe des Blatts, nicht seine Lage: Während es sich verschiebt, stimmt die Lage noch nicht, und mit der Leiste des Browsers ändert sie sich.
const hausMass=()=>{ if(kar.offsetHeight) $('haus').style.setProperty('--hb',Math.max(0,kar.offsetHeight-28)+'px'); }; new ResizeObserver(hausMass).observe(kar); addEventListener('resize',hausMass);
$('hausK').onclick=()=>{ if(!K||!K.liga||K.kasse||K.sommer) return; Ton.init(); Ton.klick(); NBAUI.gesehn(K,'haus'); sichern(); NBAUI.seiteZuhause(K); };
$('eHeim').onclick=()=>{ Ton.init(); Ton.klick(); heim(); }; $('eEin').onclick=()=>{ Ton.init(); Ton.klick(); hausZu(); SPIEL.einstellungen(); };
$('kLos').onclick=()=>{ Ton.init(); Ton.klick(); if(fremd) waehle(platz); weiter(); };
}
