'use strict';
/* Bildschirme der Karriere. Die Regeln stehen in karriere.js, das Spielfeld in spiel.js (SPIEL).
   KAR.* wird von spiel.js aufgerufen, solange ein Karrierespiel läuft. Die Bildschirme der NBA stehen in nba_ui.js (NBAUI) und bekommen ihre Bausteine über KARH. */
{
const $=i=>document.getElementById(i), R=KARRIERE, N=NAMEN, KEYS=['rookie2_karriere','rookie2_karriere_2','rookie2_karriere_3'], PLATZ='rookie2_karriere_platz', ALT='rookie2_karriere_alt', esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), hex=c=>'#'+c.toString(16).padStart(6,'0'), kar=$('kar');
let K=null, sperre='', hinweis='', bearb=null, uhrId=0, platz=0, weg=false; // weg: Rückfrage vor dem Löschen ist offen
/* ---------- Speicher ---------- */
/* Drei getrennte Karrieren. Platz 1 behält den Schlüssel von früher, K ist immer die gewählte Karriere und PL[platz].K dasselbe Objekt. */
const lies=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
const laden=k=>{ const roh=lies(k),d=R.lade(roh); if(d.kaputt) try{ localStorage.setItem(k+'_defekt',roh); }catch(e){} return {K:d.K,sperre:d.zuNeu?'Dieser Spielstand ist neuer als diese Version. Öffne die App noch einmal mit Internet, dann lädt sie sich neu.':''}; };
const PL=KEYS.map(laden);
const sichern=()=>{ if(sperre||!K) return; try{ localStorage.setItem(KEYS[platz],JSON.stringify(K)); }catch(e){} };
function waehle(i){ platz=i; weg=false; K=PL[i].K; sperre=PL[i].sperre; hinweis=''; bearb=null; if(window.NBAUI) NBAUI.leer(); try{ localStorage.setItem(PLATZ,i); }catch(e){}
 if(K&&K.spiel&&K.spiel.offen){ hinweis=R.verloren(K); sichern(); } } // App mitten im Angriff geschlossen: Der Angriff ist weg
waehle(KEYS[+lies(PLATZ)]?+lies(PLATZ):0);
// Läuft die gewählte Karriere in einem zweiten Fenster weiter, darf dieses den Stand nicht überschreiben. Die anderen Plätze werden nur neu gelesen.
addEventListener('storage',e=>{ const i=KEYS.indexOf(e.key); if(e.key===null||i===platz){ sperre='Die Karriere läuft in einem anderen Fenster.'; location.reload(); } else if(i>=0){ PL[i]=laden(KEYS[i]); if(!$('heim').hidden) karten(); } });

/* ---------- Bausteine ---------- */
const HAUT=[0xf0c19a,0xe0aa7d,0xc98658,0x8a5638,0x7d4c31], HAAR=[0x241a1a,0x7a3b20,0xb5532a,0xd9a441], SCHUH=[0xff5a36,0xffffff,0x1cbcab,0xffd23f], FRISUR=[['band','Stirnband'],['zopf','Zopf'],['afro','Afro'],['iro','Iro'],['dutt','Dutt'],['glatze','Glatze']];
const G=(t,id,k='gross')=>`<button class="${k}" id="${id}">${t}</button>`, klick=(id,f)=>{ $(id).onclick=()=>{ Ton.init(); Ton.klick(); f(); }; };
/* haus: Zeichnung über dem Blatt (zuhause.js), sonst sieht man den Platz */
const hausZu=()=>{ $('haus').hidden=true; };
const zeige=(html,klein,haus)=>{ clearTimeout(uhrId); const hz=$('haus'); hz.hidden=!haus; if(haus&&hz.stand!==haus){ hz.stand=haus; $('hausB').innerHTML=haus; } for(const i of['heim','start','ein','stats','fazit']) $(i).hidden=true; kar.innerHTML=html; kar.classList.toggle('klein',!!klein); kar.hidden=false; kar.scrollTop=0; };
const stand=q=>(q.m>q.gg?'S ':'N ')+q.m+':'+q.gg+(q.ot?' OT':''), pickT=p=>p?'Pick '+p:'nicht gelistet', bilanz=(k=K)=>{ const s=R.siege(k); return s+'–'+(k.spiele.length-s); };
const col=c=>N.COLLEGES[c]||R.nba.team(c), geg=()=>R.gegner(R.plan(K));
/* Trikot des Gegners: Sind sich die Farben zu ähnlich, spielt er in Weiß oder Dunkel */
const fern=(a,b)=>Math.hypot((a>>16)-(b>>16),(a>>8&255)-(b>>8&255),(a&255)-(b&255));
function gegTrikot(){ const t=geg(); if(!K.liga) return t; const m=R.ich(K); if(fern(t.jersey,m.jersey)>120) return t; const hell=fern(0xf2f4ff,m.jersey)>150; return {...t,jersey:hell?0xf2f4ff:0x26242e,shorts:hell?t.jersey:t.shorts,num:hell?'#26242e':'#ffffff'}; }

/* ---------- Hauptmenü ---------- */
function heim(){ SPIEL.menue(); hausZu(); kar.hidden=true; $('start').hidden=true; $('heim').hidden=false; weg=false; karten(); }
const wo=k=>k.liga?NBAUI.kurz(k):k.phase==='ende'?'Draft: '+(k.nba.pick?'Pick '+k.nba.pick:'ungedraftet')+', '+k.nba.team:k.phase==='spiel'?'Mitten in Spiel '+(k.nr+1)+' gegen '+R.gegner(R.plan(k)).name:'College, Spiel '+Math.min(k.nr+1,R.SPIELE)+' von '+R.SPIELE;
/* Die drei Spielstände: Antippen wählt, der große Knopf spielt. Vor der allerersten Karriere bleiben sie weg. */
function karten(){ const b=$('kLos'),k=$('kKarte'),leer=!PL.some(p=>p.K||p.sperre); b.hidden=!!sperre||weg; b.disabled=false; b.textContent=!K?'Karriere starten':K.phase==='ende'?'Weiter in die NBA':'Karriere fortsetzen';
 if(leer){ k.innerHTML='<p>Vom Freiplatz in die NBA. Jeder Wurf zählt.</p>'; return; }
 const karte=(p,i)=>`<div class="platz${i===platz?' an':''}"><button class="karte" data-p="${i}" aria-pressed="${i===platz}" aria-label="Spielstand ${i+1}">`+(p.K?`<b>${esc(p.K.spieler.name)} #${esc(p.K.spieler.num)}<i>${p.K.liga?NBAUI.bilanz(p.K):bilanz(p.K)}</i></b><span>${wo(p.K)}</span>`:`<span>${p.sperre||'Freier Spielstand'}</span>`)+'</button>'
  +(i===platz&&p.K&&!sperre&&!weg?'<button class="tonne" id="kWeg" aria-label="Spielstand löschen"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button>':'')+'</div>';
 k.innerHTML=(hinweis?'<div class="hinweis">'+hinweis+'</div>':'')+'<div class="plaetze" role="group" aria-label="Spielstände">'+PL.map(karte).join('')+'</div>'
  +(weg?`<p class="mitte">${esc(K.spieler.name)} wirklich löschen? Die ganze Karriere ist dann weg.</p><div class="zwei"><button class="leise" id="kNein">Behalten</button><button class="leise rot" id="kJa">Löschen</button></div>`:'');
 for(const q of k.querySelectorAll('[data-p]')) q.onclick=()=>{ Ton.init(); Ton.klick(); const i=+q.dataset.p; if(i!==platz){ waehle(i); heim(); } else if(weg){ weg=false; karten(); } };
 if($('kWeg')) klick('kWeg',()=>{ weg=true; karten(); }); if(weg){ klick('kNein',()=>{ weg=false; karten(); }); klick('kJa',loesche); } }
/* Der gelöschte Stand kommt ins Archiv (die letzten 5), im Spiel ist er weg */
function loesche(){ try{ localStorage.removeItem(KEYS[platz]); const a=JSON.parse(lies(ALT)||'[]'); a.unshift(K); localStorage.setItem(ALT,JSON.stringify(a.slice(0,5))); }catch(e){} PL[platz].K=null; waehle(platz); heim(); }
const COLLEGE={szene,saison,bericht,draft,ende,spiel};
function weiter(){ hinweis=''; if(!K){ erstellen(); return; } if(K.phase!=='spiel'&&K.phase!=='bericht') SPIEL.raus(); if(K.liga&&NBAUI[K.phase]) NBAUI[K.phase](K); else COLLEGE[K.phase](); }

/* ---------- Spieler erstellen ---------- */
function erstellen(){
 const s=bearb||(bearb={name:'',num:'5',skin:pick(HAUT),hair:pick(FRISUR)[0],hairCol:HAAR[0],shoe:SCHUH[0]});
 const F=(k,L,n)=>`<div class="zeile"><span>${n}</span><div class="farben" data-k="${k}" role="group" aria-label="${n}">${L.map((c,i)=>`<button value="${c}" aria-label="${n} ${i+1}" style="background:${hex(c)}"></button>`).join('')}</div></div>`;
 zeige(`<h2>Wer bist du?</h2><div class="namen"><input type="text" id="kName" maxlength="16" placeholder="Name" aria-label="Name" autocomplete="off" value="${esc(s.name)}"><input type="text" id="kNum" inputmode="numeric" maxlength="2" aria-label="Rückennummer" value="${esc(s.num)}"></div>`+F('skin',HAUT,'Haut')
  +`<div class="zeile"><span>Frisur</span><div class="arten" data-k="hair" role="group" aria-label="Frisur">${FRISUR.map(f=>`<button value="${f[0]}">${f[1]}</button>`).join('')}</div></div>`+F('hairCol',HAAR,'Haarfarbe')+F('shoe',SCHUH,'Schuhe')+'<p id="kFehl" class="unter" style="margin:0 auto" aria-live="polite"></p>'+G('Los geht’s','kOk')+G('Zurück','kZu','leise'),1);
 const marke=()=>{ for(const g of kar.querySelectorAll('[data-k]')) for(const b of g.children) b.setAttribute('aria-pressed',b.value===String(s[g.dataset.k])); SPIEL.zeigeHeld(s); };
 for(const g of kar.querySelectorAll('[data-k]')) g.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; Ton.klick(); s[g.dataset.k]=g.dataset.k==='hair'?b.value:+b.value; marke(); };
 $('kName').oninput=e=>{ s.name=e.target.value; }; $('kNum').oninput=e=>{ e.target.value=s.num=e.target.value.replace(/\D/g,''); if(s.num) SPIEL.zeigeHeld(s); }; marke();
 klick('kZu',heim); klick('kOk',()=>{ const n=s.name.trim(), num=s.num===''?'':String(+s.num), m=N.MITSPIELER.find(q=>q[0]===num); if(!n||!num||m){ $('kFehl').textContent=!n?'Du brauchst noch einen Namen.':m?'Die '+num+' trägt schon '+m[1]+'.':'Du brauchst noch eine Nummer.'; $('kFehl').scrollIntoView({block:'nearest'}); return; }
  PL[platz].K=K=R.neu({name:n,num,skin:s.skin,hair:s.hair,hairCol:s.hairCol,shoe:s.shoe}); bearb=null; sichern(); try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{}); }catch(e){} SPIEL.menue(); weiter(); });
}

/* ---------- Szenen und Interviews ---------- */
/* Eine Zeile nach der anderen, wie in einem Chat. Erst bei der letzten kommen die Antworten, kurz gesperrt, damit niemand aus Versehen wählt. */
const zeile=(z,vor)=>Array.isArray(z)?`<div class="blase${z[0]==='Du'?' ich':''}">${Array.isArray(vor)&&vor[0]===z[0]?'':'<b>'+z[0]+'</b>'}${z[1]}</div>`:`<p>${z}</p>`;
function rede(wer,L,schluss,dann){ L=[].concat(L); let i=0; zeige(`<div class="rede"><div class="wer">${wer}</div><div id="rL"></div></div><div id="rS"></div>`,1);
 const los=()=>{ $('rL').insertAdjacentHTML('beforeend',zeile(L[i],L[i-1])); const ende=++i>=L.length; $('rS').innerHTML=ende?schluss:G('Weiter','kW'); if(ende) dann(); else klick('kW',los); kar.scrollTop=kar.scrollHeight; }; los(); }
function szene(){
 if(K.echo){ const e=K.echo; rede(e.wer,e.text,`<div class="folgen">${e.folgen.map(f=>`<span class="${f[1]<0?'minus':''}">${f[0]} ${f[1]>0?'+':'−'}${Math.abs(f[1])}</span>`).join('')}</div>`+G('Weiter','kW'),()=>klick('kW',()=>{ R.weiter(K); sichern(); weiter(); })); return; }
 const s=R.szene(K), nimm=i=>{ R.antwort(K,i); sichern(); weiter(); };
 rede(s.wer,s.text,s.wahl?'<div class="wahlk ich">'+s.wahl.map((t,i)=>`<button data-i="${i}">${t}</button>`).join('')+'</div>':G('Weiter','kW'),()=>{ const ab=Date.now()+(window.__test?0:350); if(s.wahl) for(const b of kar.querySelectorAll('[data-i]')) b.onclick=()=>{ if(Date.now()<ab) return; Ton.init(); Ton.klick(); nimm(+b.dataset.i); }; else klick('kW',()=>nimm(0)); });
}

/* ---------- Saison ---------- */
const kacheln=(tag,f)=>R.WERTE.map(([k,n])=>f(k,n)).join(''), mehr=h=>`<details class="mehr"><summary>Mehr</summary>${h}</details>`;
/* Auswahl eines Werts (Fokus). nimm(k) merkt ihn sich. */
const fokusWahl=(titel,an)=>`<h3>${titel}</h3><div class="werte" id="fW" role="group" aria-label="${titel}">${kacheln('',(k,n)=>`<button value="${k}" aria-pressed="${[].concat(an).includes(k)}"><b>${Math.floor(K.werte[k])}</b>${n}</button>`)}</div>`;
const fokusKlick=nimm=>{ $('fW').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; Ton.klick(); const an=[].concat(nimm(b.value)||b.value); sichern(); for(const x of b.parentNode.children) x.setAttribute('aria-pressed',an.includes(x.value)); }; };
/* Bericht nach dem Spiel: Bewertung, höchstens ein Lob und eine Kritik, welche Werte eine Stufe gestiegen sind */
const urteil=b=>`<div class="note"><b>${R.NOTE(b.note)}</b><div>${[].concat(b.gut).slice(0,1).map(t=>'<div class="gut">'+t+'</div>').join('')}${[].concat(b.schlecht).slice(0,1).map(t=>'<div class="schlecht">'+t+'</div>').join('')}${!b.gut.length&&!b.schlecht.length?'Ein ruhiges Spiel von dir.':''}</div></div>`;
const zahlen6=x=>`<div class="zahl" style="margin-bottom:16px">${[[x.pkt,'Punkte'],[x.t+'/'+x.w,'Würfe'],[x.t3+'/'+x.w3,'Dreier'],[x.a,'Assists'],[x.r,'Rebounds'],[x.s+'/'+x.b,'Steals/Blocks']].map(z=>`<div><b>${z[0]}</b><span>${z[1]}</span></div>`).join('')}</div>`;
const wertN=k=>R.WERTE.find(q=>q[0]===k)[1], hoch=L=>{ const H=L.filter(([k,a,n])=>Math.floor(n)>Math.floor(a)); return H.length?`<div class="folgen">${H.map(([k,a,n])=>`<span>${wertN(k)} jetzt ${Math.floor(n)}</span>`).join('')}</div>`:''; };
const besser=L=>L.length?`<h3>Du wirst besser</h3><div class="werte">${L.map(([k,a,n])=>`<div><b>${Math.floor(n)}</b>${wertN(k)}<small>+${(n-a).toFixed(1).replace('.',',')}</small></div>`).join('')}</div>`:'';
const vertrauen=([c0,c1])=>`<div class="balken"><div><b>Vertrauen vom Coach</b><span>${c1>c0?'steigt':c1<c0?'sinkt':'bleibt gleich'}</span></div><div class="bahn"><u style="width:${Math.max(c0,c1)}%${c1<c0?';background:#ff5a4a':''}"></u><i style="width:${Math.min(c0,c1)}%"></i></div></div>`;
function saison(){
 const p=R.plan(K),c=col(p.g),pr=R.prognose(K),mp=R.miloPick(K),wo=v=>v?100-(v-1)/59*100:0;
 zeige(`<p class="unter" style="margin-bottom:6px">Spiel ${K.nr+1} von ${R.SPIELE}</p><div class="karte" style="border-color:${hex(c.jersey)}"><b>${c.name}</b><span>${p.g==='dook'?'Dein Mann: '+N.RIVALE.name+'.':c.text}</span></div>`
  +fokusWahl('Dein Fokus heute',K.training)+G('Tip-Off','kW')
  +mehr(`<div class="kopf"><div><h2>${esc(K.spieler.name)}</h2><p>${N.TEAM.name} · ${bilanz()}</p></div><b>${Math.floor(R.gesamt(K.werte))}<small>Gesamt</small></b></div>`
  +`<p class="unter">Der Fokuswert steigt nach dem Spiel etwas mehr als die anderen.</p>`
  +`<div class="balken"><div><b>Vertrauen vom Coach</b><span>${R.rolle(K)}, etwa ${R.minuten(K)} Min.</span></div><div class="bahn"><i style="width:${K.coach}%"></i></div></div>`
  +(K.nr?`<div class="balken"><div><b>Draft</b><span>Du: ${pickT(pr)} · ${N.RIVALE.kurz}: Pick ${mp}</span></div><div class="bahn"><em class="milo" style="left:${3+wo(mp)*.94}%"></em><em style="left:${3+wo(pr)*.94}%"></em></div></div><h3>Bisherige Spiele</h3><div class="liste">${K.spiele.map(q=>`<div><i style="background:${hex(col(q.g).jersey)}"></i><span>${col(q.g).name} <small>${R.NOTE(q.note)} · ${q.box.pkt} Punkte</small></span><b>${stand(q)}</b></div>`).join('')}</div>`:'')+G('Hauptmenü','kZu','leise')));
 fokusKlick(k=>{ K.training=k; }); klick('kW',()=>{ R.start(K); sichern(); weiter(); }); klick('kZu',heim);
}

/* ---------- Im Spiel ---------- */
function spiel(){ const S=K.spiel; if(S.phase==='abEnde'){ SPIEL.pauseFeld(); R.abschnitt(K); sichern(); return weiter(); } if(S.phase==='feld'){ hausZu(); kar.hidden=true; $('heim').hidden=true; SPIEL.karriere(); return; }
 if(!SPIEL.pausiert) SPIEL.pauseFeld(); const c=S.karte,q=geg(),auf=R.um.aufStand(S),t=[c.text,!S.aus&&S.box.f>3?'Du hast vier Fouls. Beim nächsten bist du raus.':''].filter(Boolean).join(' ');
 zeige((S.top?`<span class="chip">${K.liga.po?S.top+', Spiel '+(K.liga.po.ich.s+K.liga.po.ich.n+1):'Topspiel: '+S.top}</span>`:'')+`<h2>${c.titel}</h2><div class="stand"><span>${R.ich(K).name}</span><b>${S.m}:${S.g}</b><span>${q.name}</span></div>`
  +(S.aus?'':`<p class="unter mitte">${R.uhr(S)}</p>`)+(t?`<p class="mitte">${t}</p>`:'')+(auf&&!S.aus&&S.ab?`<p class="unter mitte">Auftrag: ${auf.text}</p>`:'')+(c.spruch?zeile([K.liga?R.nba.team(K.liga.team).coach:N.COACH,c.spruch.replace(/[„“]/g,'')]):'')+G(S.aus?'Zum Spielbericht':'Aufs Feld','kW'),1);
 klick('kW',()=>{ R.los(K); sichern(); weiter(); }); }
const KARUI={ params(){ const o=K.spiel&&K.spiel.ob,p=R.params(K); if(K.spiel&&K.spiel.ob!==o) sichern(); return p; }, team:gegTrikot, get S(){ return K&&K.spiel; }, get K(){ return K; }, held:()=>K&&K.spieler, koepfe:()=>!K||K.phase!=='spiel'?{A:{},B:{}}:K.liga?R.nba.koepfe(K):{A:{},B:R.plan(K).g==='dook'?{0:N.RIVALE.look}:{}}, trikot:()=>K&&K.liga?R.nba.team(K.liga.team):null,
 live(s){ if(R.live(K,s)) sichern(); }, ereignis(e,s){ if(R.ereignis(K,e,s)){ sichern(); SPIEL.tafel(); } }, weiter(){ if(K.spiel.phase==='feld') SPIEL.angriff(); else weiter(); },
 tafel(){ const S=K.spiel; return {pkt:S.m+':'+S.g,name:'Du : '+geg().kurz,ang:R.uhrKurz(S)}; },
 weg(){ hinweis=R.verloren(K); sichern(); heim(); }, heim, weiterMenue:weiter, get offen(){ return !!(K&&K.spiel&&K.spiel.offen); } };
window.KAR=KARUI;

/* ---------- Spielbericht ---------- */
function bericht(){
 const b=K.bericht,w=b.m>b.gg;
 zeige(`<h2>${w?'Sieg':'Niederlage'} ${b.m}:${b.gg}</h2><p class="unter">gegen ${col(b.g).name}${b.ot?' nach Overtime':''}</p>`+urteil(b)+zahlen6(b.box)+hoch(b.plus)+G('Weiter','kW')
  +mehr(`<p class="unter">${b.min} Minuten gespielt.${b.duell!=null?' '+N.RIVALE.kurz+' hatte '+b.duell+' Punkte.':''} 6,0 heißt: so gut wie erwartet.</p>`+vertrauen(b.coach)+besser(b.plus)));
 klick('kW',()=>{ R.weiter(K); sichern(); weiter(); });
}

/* ---------- Draft Night ---------- */
function draft(){
 const d=K.draft,L=d.liste; let i=0; zeige('<h2>Draft Night</h2><p class="unter" id="dT">Runde 1</p><div class="picks" id="dL"></div>'+G('Schneller','kW','leise')); let schnell=0;
 const zeile=q=>`<div class="${q.ich?'ich':q.milo?'milo':''}"><b>${q.n}</b><i style="background:${hex(q.f)}"></i><span>${q.ich?esc(K.spieler.name):q.wer}<small>${q.t}, ${q.ich?'Millbrook':q.von}</small></span></div>`;
 const naechster=()=>{ if(i>=L.length){ fertig(); return; } const q=L[i++]; $('dL').insertAdjacentHTML('beforeend',zeile(q)); while($('dL').children.length>14) $('dL').firstChild.remove(); $('dT').textContent=(q.n>30?'Runde 2':'Runde 1');
  let t=schnell?90:q.n<4?800:420; if(q.ich||q.milo){ Ton.jubel(q.ich?1.4:.6); if(q.ich){ Ton.perfekt(); SPIEL.rufe('Pick '+q.n+'!',q.t,'#ffd23f'); } t=2400; } else Ton.klick(); const v=L[i]; if(v&&(v.ich||v.milo)&&!(q.ich||q.milo)) t=Math.max(t,1500); uhrId=setTimeout(naechster,t); };
 const fertig=()=>{ const n=K.nba,T={Starter:'Ein schwaches Team. Dafür darfst du sofort viel spielen.',Rotation:'Ein ordentliches Team. Du kommst erst mal von der Bank.',Bank:'Ein starkes Team. Spielzeit musst du dir hier verdienen.'}[n.rolle];
  const p=n.pick?'Pick '+n.pick+': '+n.team:'Dein Name fällt nicht.'; $('dT').textContent=p; const b=$('kW'); b.className='gross'; b.textContent='Weiter'; $('dL').insertAdjacentHTML('beforeend',`<p style="margin:12px 0 0;font-size:18px">${n.pick?T:'Spät in der Nacht ruft doch noch jemand an: '+n.team+'. Sie haben einen letzten Platz auf der Bank. Du sagst sofort ja.'}</p>`); klick('kW',()=>{ R.weiter(K); sichern(); weiter(); }); };
 klick('kW',()=>{ schnell=1; }); uhrId=setTimeout(naechster,900);
}
function ende(){
 const n=K.nba,s=K.spiele,d=k=>(s.reduce((a,q)=>a+q.box[k],0)/s.length).toFixed(1).replace('.',',');
 zeige(`<h2>${esc(K.spieler.name)}</h2><p class="unter">College-Saison abgeschlossen</p><div class="karte" style="border-color:${hex(n.farbe)}"><b>${n.team}<i>${n.pick?'Pick '+n.pick:'ungedraftet'}</i></b><span>Rolle: ${n.rolle}. ${N.RIVALE.name} spielt bei den ${n.milo}.</span></div>`
  +`<div class="zahl">${[[bilanz(),'Bilanz'],[R.NOTE(R.schnitt(K)),'Bewertung'],[Math.floor(R.gesamt(K.werte)),'Gesamt'],[d('pkt'),'Punkte'],[d('a'),'Assists'],[d('r'),'Rebounds']].map(z=>`<div><b>${z[0]}</b><span>${z[1]}</span></div>`).join('')}</div>`
  +`<h3>Deine Werte</h3><div class="werte">${kacheln('',(k,t)=>`<div><b>${Math.floor(K.werte[k])}</b>${t}</div>`)}</div>`+G('In die NBA','kW')+G('Hauptmenü','kZu','leise'));
 klick('kW',()=>{ R.nba.antritt(K); sichern(); weiter(); }); klick('kZu',heim);
}
window.KARH={mehr,fokusWahl,fokusKlick,urteil,zahlen6,hoch,besser,vertrauen,zeige,G,klick,esc,hex,kar,kacheln,weiter,sichern,heim};
// Das Haus endet dort, wo das Blatt beginnt
const hausMass=()=>{ $('haus').style.bottom=Math.max(0,innerHeight-kar.getBoundingClientRect().top-28)+'px'; }; new ResizeObserver(hausMass).observe(kar); addEventListener('resize',hausMass);
$('hausK').onclick=()=>{ if(!K||!K.liga||K.kasse||K.sommer) return; Ton.init(); Ton.klick(); NBAUI.seiteZuhause(K); };
$('kLos').onclick=()=>{ Ton.init(); Ton.klick(); weiter(); };
}
