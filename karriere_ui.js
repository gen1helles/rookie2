'use strict';
/* Bildschirme der Karriere. Die Regeln stehen in karriere.js, das Spielfeld in spiel.js (SPIEL).
   KAR.* wird von spiel.js aufgerufen, solange ein Karrierespiel läuft. Die Bildschirme der NBA stehen in nba_ui.js (NBAUI) und bekommen ihre Bausteine über KARH. */
{
const $=i=>document.getElementById(i), R=KARRIERE, N=NAMEN, KEY='rookie2_karriere', ALT='rookie2_karriere_alt', esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), hex=c=>'#'+c.toString(16).padStart(6,'0'), kar=$('kar');
let K=null, sperre='', hinweis='', bearb=null, uhrId=0;
/* ---------- Speicher ---------- */
let roh=null; try{ roh=localStorage.getItem(KEY); }catch(e){}
{ const d=R.lade(roh); K=d.K; if(d.zuNeu) sperre='Dein Spielstand ist neuer als diese Version. Öffne die App noch einmal mit Internet, dann lädt sie sich neu.'; else if(d.kaputt){ try{ localStorage.setItem(KEY+'_defekt',roh); }catch(e){} } }
const sichern=()=>{ if(sperre||!K) return; try{ localStorage.setItem(KEY,JSON.stringify(K)); }catch(e){} };
// App mitten im Angriff geschlossen: Der Angriff ist weg
if(K&&K.spiel&&K.spiel.offen){ hinweis=R.verloren(K); sichern(); }
// Läuft die Karriere in einem zweiten Fenster weiter, darf dieses den Stand nicht überschreiben
addEventListener('storage',e=>{ if(e.key===KEY||e.key===null){ sperre='Die Karriere läuft in einem anderen Fenster.'; location.reload(); } });

/* ---------- Bausteine ---------- */
const HAUT=[0xf0c19a,0xe0aa7d,0xc98658,0x8a5638,0x7d4c31], HAAR=[0x241a1a,0x7a3b20,0xb5532a,0xd9a441], SCHUH=[0xff5a36,0xffffff,0x1cbcab,0xffd23f], FRISUR=[['band','Stirnband'],['zopf','Zopf'],['afro','Afro'],['iro','Iro'],['dutt','Dutt'],['glatze','Glatze']];
const G=(t,id,k='gross')=>`<button class="${k}" id="${id}">${t}</button>`, klick=(id,f)=>{ $(id).onclick=()=>{ Ton.init(); Ton.klick(); f(); }; };
const zeige=(html,klein)=>{ clearTimeout(uhrId); for(const i of['heim','start','ein','stats','fazit']) $(i).hidden=true; kar.innerHTML=html; kar.classList.toggle('klein',!!klein); kar.hidden=false; kar.scrollTop=0; };
const stand=q=>(q.m>q.gg?'S ':'N ')+q.m+':'+q.gg+(q.ot?' OT':''), pickT=p=>p?'Pick '+p:'nicht gelistet', bilanz=()=>{ const s=R.siege(K); return s+'–'+(K.spiele.length-s); };
const col=c=>N.COLLEGES[c]||R.nba.team(c), geg=()=>R.gegner(R.plan(K));
/* Trikot des Gegners: Sind sich die Farben zu ähnlich, spielt er in Weiß oder Dunkel */
const fern=(a,b)=>Math.hypot((a>>16)-(b>>16),(a>>8&255)-(b>>8&255),(a&255)-(b&255));
function gegTrikot(){ const t=geg(); if(!K.liga) return t; const m=R.ich(K); if(fern(t.jersey,m.jersey)>120) return t; const hell=fern(0xf2f4ff,m.jersey)>150; return {...t,jersey:hell?0xf2f4ff:0x26242e,shorts:hell?t.jersey:t.shorts,num:hell?'#26242e':'#ffffff'}; }

/* ---------- Hauptmenü ---------- */
function heim(){ SPIEL.menue(); kar.hidden=true; $('start').hidden=true; $('heim').hidden=false; const b=$('kLos'), k=$('kKarte');
 if(sperre){ k.innerHTML='<p>'+sperre+'</p>'; b.hidden=true; return; }
 b.disabled=false; if(!K){ k.innerHTML='<p>Vom Freiplatz ans College, vom College in die NBA. Jeder Angriff zählt, und keiner kommt zurück.</p>'; b.textContent='Karriere starten'; return; }
 const i=K.liga?NBAUI.kurz(K):K.phase==='ende'?'Draft: '+(K.nba.pick?'Pick '+K.nba.pick:'ungedraftet')+', '+K.nba.team:K.phase==='spiel'?'Mitten in Spiel '+(K.nr+1)+' gegen '+geg().name:'College, Spiel '+Math.min(K.nr+1,R.SPIELE)+' von '+R.SPIELE;
 k.innerHTML=(hinweis?'<div class="hinweis">'+hinweis+'</div>':'')+`<div class="karte" style="border-color:var(--gelb)"><b>${esc(K.spieler.name)} #${esc(K.spieler.num)}<i>${K.liga?NBAUI.bilanz(K):bilanz()}</i></b><span>${i}</span></div>`; b.textContent=K.phase==='ende'?'Weiter in die NBA':'Karriere fortsetzen'; }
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
  K=R.neu({name:n,num,skin:s.skin,hair:s.hair,hairCol:s.hairCol,shoe:s.shoe}); bearb=null; sichern(); try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{}); }catch(e){} SPIEL.menue(); weiter(); });
}

/* ---------- Szenen und Interviews ---------- */
function szene(){
 if(K.echo){ const e=K.echo; zeige(`<div class="rede"><div class="wer">${e.wer}</div><p>${e.text}</p><div class="folgen">${e.folgen.map(f=>`<span class="${f[1]<0?'minus':''}">${f[0]} ${f[1]>0?'+':'−'}${Math.abs(f[1])}</span>`).join('')}</div></div>`+G('Weiter','kW')); klick('kW',()=>{ R.weiter(K); sichern(); weiter(); }); return; }
 const s=R.szene(K); zeige(`<div class="rede"><div class="wer">${s.wer}</div>${s.text.map(t=>'<p>'+t+'</p>').join('')}</div>`+(s.wahl?'<div class="wahlk">'+s.wahl.map((t,i)=>`<button data-i="${i}">${t}</button>`).join('')+'</div>':G('Weiter','kW')));
 const nimm=i=>{ R.antwort(K,i); sichern(); weiter(); }; if(s.wahl) for(const b of kar.querySelectorAll('[data-i]')) b.onclick=()=>{ Ton.init(); Ton.klick(); nimm(+b.dataset.i); }; else klick('kW',()=>nimm(0));
}

/* ---------- Saison ---------- */
const kacheln=(tag,f)=>R.WERTE.map(([k,n])=>f(k,n)).join('');
function saison(){
 const p=R.plan(K),c=col(p.g),pr=R.prognose(K),wo=v=>v?100-(v-1)/59*100:0, frueher=K.spiele.filter(q=>q.g===p.g)[0];
 zeige(`<div class="kopf"><div><h2>${esc(K.spieler.name)}</h2><p>${N.TEAM.name} · ${bilanz()}</p></div><b>${Math.floor(R.gesamt(K.werte))}<small>Gesamt</small></b></div>`+(K.neues?`<div class="neues">${K.neues}</div>`:'')
  +`<div class="karte" style="border-color:${hex(c.jersey)}"><b>${c.name}<i>Spiel ${K.nr+1}/${R.SPIELE}</i></b><span>${c.text}${p.g==='dook'?' Dein Mann: '+N.RIVALE.name+'.':''}${frueher?' Hinspiel '+frueher.m+':'+frueher.gg+'.':''}</span></div>`
  +`<div class="balken"><div><b>Vertrauen vom Coach</b><span>${R.rolle(K)}, etwa ${R.minuten(K)} Min.</span></div><div class="bahn"><i style="width:${K.coach}%"></i></div></div>`
  +(K.nr?`<div class="balken"><div><b>Draft</b><span>Du: ${pickT(pr)} · ${N.RIVALE.kurz}: Pick ${K.miloP}</span></div><div class="bahn"><em class="milo" style="left:${3+wo(K.miloP)*.94}%"></em><em style="left:${3+wo(pr)*.94}%"></em></div></div>`:'')
  +`<h3>Training: Worauf legst du den Schwerpunkt?</h3><div class="werte" role="group" aria-label="Schwerpunkt">${kacheln('',(k,n)=>`<button value="${k}" aria-pressed="${K.training===k}"><b>${Math.floor(K.werte[k])}</b>${n}</button>`)}</div>`
  +G('Tip-Off','kW')+(K.nr?`<details><summary>Bisherige Spiele</summary><div class="liste">${K.spiele.map(q=>`<div><i style="background:${hex(col(q.g).jersey)}"></i><span>${col(q.g).name} <small>Note ${R.NOTE(q.note)}, ${q.box.pkt} P</small></span><b>${stand(q)}</b></div>`).join('')}</div></details>`:'')+G('Hauptmenü','kZu','leise'));
 kar.querySelector('.werte').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; Ton.klick(); K.training=b.value; sichern(); for(const x of b.parentNode.children) x.setAttribute('aria-pressed',x===b); };
 klick('kW',()=>{ R.start(K); sichern(); weiter(); }); klick('kZu',heim);
}

/* ---------- Im Spiel ---------- */
function spiel(){ const S=K.spiel; if(S.phase==='abEnde'){ SPIEL.pauseFeld(); R.abschnitt(K); sichern(); return weiter(); } if(S.phase==='feld'){ kar.hidden=true; $('heim').hidden=true; SPIEL.karriere(); return; }
 if(!SPIEL.pausiert) SPIEL.pauseFeld(); const c=S.karte,q=geg(); zeige((S.top?`<span class="chip">${K.liga.po?S.top+', Spiel '+(K.liga.po.ich.s+K.liga.po.ich.n+1):'Topspiel: '+S.top}</span>`:'')+`<p class="unter" style="margin-bottom:2px">${S.aus?'':R.uhr(S)}</p><h2>${c.titel}</h2><div class="stand"><span>${R.ich(K).name}</span><b>${S.m}:${S.g}</b><span>${q.name}</span></div>`
  +(c.lauf?`<p>Seit deinem letzten Einsatz: <b>${c.lauf}</b>${c.du?'<br>Du: '+c.du:''}</p>`:c.du?`<p>${c.du}</p>`:'')+(c.spruch?`<div class="neues">${c.spruch}</div>`:'')+(S.aus?'':`<p class="unter">${S.n} Angriffe, los geht es mit ${S.side==='off'?'der Offense':'der Defense'}. ${S.box.f>2?S.box.f+' Fouls, beim fünften bist du raus.':''}</p>`)+G(S.aus?'Zum Spielbericht':'Aufs Feld','kW'),1);
 klick('kW',()=>{ R.los(K); sichern(); weiter(); }); }
const KARUI={ params(){ const o=K.spiel&&K.spiel.ob,p=R.params(K); if(K.spiel&&K.spiel.ob!==o) sichern(); return p; }, team:gegTrikot, get S(){ return K&&K.spiel; }, get K(){ return K; }, held:()=>K&&K.spieler, koepfe:()=>!K||K.phase!=='spiel'?{A:{},B:{}}:K.liga?R.nba.koepfe(K):{A:{},B:R.plan(K).g==='dook'?{0:N.RIVALE.look}:{}}, trikot:()=>K&&K.liga?R.nba.team(K.liga.team):null,
 live(s){ if(R.live(K,s)) sichern(); }, ereignis(e,s){ if(R.ereignis(K,e,s)){ sichern(); SPIEL.tafel(); } }, weiter(){ if(K.spiel.phase==='feld') SPIEL.angriff(); else weiter(); },
 tafel(){ const S=K.spiel; return {pkt:S.m+':'+S.g,name:'Du : '+geg().kurz,ang:S.crunch?(S.ot?'OT':R.rest(S)):Math.min(S.k+1,S.n)+'/'+S.n}; },
 weg(){ hinweis=R.verloren(K); sichern(); heim(); }, heim, weiterMenue:weiter, get offen(){ return !!(K&&K.spiel&&K.spiel.offen); } };
window.KAR=KARUI;

/* ---------- Spielbericht ---------- */
function bericht(){
 const b=K.bericht,x=b.box,w=b.m>b.gg,Z=[[x.pkt,'Punkte'],[x.t+'/'+x.w,'Würfe'],[x.t3+'/'+x.w3,'Dreier'],[x.a,'Assists'],[x.r,'Rebounds'],[x.s+'/'+x.b,'Steals/Blocks']], [c0,c1]=b.coach, L=b.plus;
 zeige(`<h2>${w?'Sieg':'Niederlage'} ${b.m}:${b.gg}</h2><p class="unter">${col(b.g).name}${b.ot?', Overtime':''} · ${b.min} Minuten gespielt${b.duell!=null?' · '+N.RIVALE.kurz+': '+b.duell+' Punkte':''}</p>`
  +`<div class="note"><b>${R.NOTE(b.note)}</b><div>${b.gut.length?'<div class="gut">'+b.gut.join(', ')+'</div>':''}${b.schlecht.length?'<div class="schlecht">'+b.schlecht.join(', ')+'</div>':''}${!b.gut.length&&!b.schlecht.length?'Kaum aufgefallen.':''}</div></div>`
  +`<div class="zahl" style="margin-bottom:16px">${Z.map(z=>`<div><b>${z[0]}</b><span>${z[1]}</span></div>`).join('')}</div>`
  +`<div class="balken"><div><b>Vertrauen vom Coach</b><span>${c1>c0?'steigt':c1<c0?'sinkt':'bleibt gleich'}</span></div><div class="bahn"><u style="width:${Math.max(c0,c1)}%${c1<c0?';background:#ff5a4a':''}"></u><i style="width:${Math.min(c0,c1)}%"></i></div></div>`
  +(L.length?`<h3>Du wirst besser</h3><div class="werte">${L.map(([k,a,n])=>`<div><b>${Math.floor(n)}</b>${R.WERTE.find(q=>q[0]===k)[1]}<small>+${(n-a).toFixed(1).replace('.',',')}</small></div>`).join('')}</div>`:'')+G('Weiter','kW'));
 klick('kW',()=>{ R.weiter(K); sichern(); weiter(); });
}

/* ---------- Draft Night ---------- */
function draft(){
 const d=K.draft,L=d.liste; let i=0; zeige('<h2>Draft Night</h2><p class="unter" id="dT">Runde 1</p><div class="picks" id="dL"></div>'+G('Schneller','kW','leise')); let schnell=0;
 const zeile=q=>`<div class="${q.ich?'ich':q.milo?'milo':''}"><b>${q.n}</b><i style="background:${hex(q.f)}"></i><span>${q.ich?esc(K.spieler.name):q.wer}<small>${q.t}, ${q.ich?'Millbrook':q.von}</small></span></div>`;
 const naechster=()=>{ if(i>=L.length){ fertig(); return; } const q=L[i++]; $('dL').insertAdjacentHTML('beforeend',zeile(q)); while($('dL').children.length>14) $('dL').firstChild.remove(); $('dT').textContent=(q.n>30?'Runde 2':'Runde 1');
  let t=schnell?90:q.n<4?800:420; if(q.ich||q.milo){ Ton.jubel(q.ich?1.4:.6); if(q.ich){ Ton.perfekt(); SPIEL.rufe('Pick '+q.n+'!',q.t,'#ffd23f'); } t=2400; } else Ton.klick(); const v=L[i]; if(v&&(v.ich||v.milo)&&!(q.ich||q.milo)) t=Math.max(t,1500); uhrId=setTimeout(naechster,t); };
 const fertig=()=>{ const n=K.nba,T={Starter:'Das Team ist schwach. Dafür spielst du sofort, und zwar viel.',Rotation:'Ein ordentliches Team. Du kommst von der Bank und bekommst deine Minuten.',Bank:'Ein starkes Team. Du fängst ganz hinten auf der Bank an.'}[n.rolle];
  const p=n.pick?'Pick '+n.pick+': '+n.team:'Dein Name fällt nicht.'; $('dT').textContent=p; const b=$('kW'); b.className='gross'; b.textContent='Weiter'; $('dL').insertAdjacentHTML('beforeend',`<p style="margin:12px 0 0;font-size:18px">${n.pick?T:'Um halb zwei klingelt das Telefon. '+n.team+', das stärkste Team der Liga. Kein Gehalt, von dem man reden müsste. Letzter Platz auf der Bank. Du sagst ja.'}</p>`); klick('kW',()=>{ R.weiter(K); sichern(); weiter(); }); };
 klick('kW',()=>{ schnell=1; }); uhrId=setTimeout(naechster,900);
}
function ende(){
 const n=K.nba,s=K.spiele,d=k=>(s.reduce((a,q)=>a+q.box[k],0)/s.length).toFixed(1).replace('.',',');
 zeige(`<h2>${esc(K.spieler.name)}</h2><p class="unter">College-Saison abgeschlossen</p><div class="karte" style="border-color:${hex(n.farbe)}"><b>${n.team}<i>${n.pick?'Pick '+n.pick:'ungedraftet'}</i></b><span>Rolle: ${n.rolle}. ${N.RIVALE.name} spielt für ${n.milo}.</span></div>`
  +`<div class="zahl">${[[bilanz(),'Bilanz'],[R.NOTE(R.schnitt(K)),'Notenschnitt'],[Math.floor(R.gesamt(K.werte)),'Gesamt'],[d('pkt'),'Punkte'],[d('a'),'Assists'],[d('r'),'Rebounds']].map(z=>`<div><b>${z[0]}</b><span>${z[1]}</span></div>`).join('')}</div>`
  +`<h3>Deine Werte</h3><div class="werte">${kacheln('',(k,t)=>`<div><b>${Math.floor(K.werte[k])}</b>${t}</div>`)}</div>`+G('In die NBA','kW')+G('Hauptmenü','kZu','leise')+G('Neue Karriere beginnen','kN','leise'));
 klick('kW',()=>{ R.nba.antritt(K); sichern(); weiter(); }); klick('kZu',heim); neuKnopf();
}
/* Karriere aufgeben, mit Rückfrage. Der alte Stand kommt ins Archiv. */
function neuKnopf(){ let sicher=0; klick('kN',()=>{ if(!sicher){ sicher=1; $('kN').textContent='Wirklich? Dann geht es mit einem neuen Spieler weiter'; return; }
  try{ const a=JSON.parse(localStorage.getItem(ALT)||'[]'); a.unshift(K); localStorage.setItem(ALT,JSON.stringify(a.slice(0,5))); localStorage.removeItem(KEY); }catch(e){} K=null; SPIEL.menue(); erstellen(); });
}
window.KARH={zeige,G,klick,esc,hex,kar,kacheln,weiter,sichern,heim,neuKnopf};
$('kLos').onclick=()=>{ Ton.init(); Ton.klick(); weiter(); };
}
