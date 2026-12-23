'use strict';
/* Bildschirme zum Freiplatz: neue Ausbaustufe, Sommerturnier, Übersicht. Regeln in platz.js, Aussehen des Platzes in hof.js, Bausteine aus karriere_ui.js (KARH), hängt sich an NBAUI. Hinter dem Blatt steht der echte Platz. */
{
const {tip,zahlen,zeige,G,klick,esc,hex,kar,weiter,sichern}=KARH, R=KARRIERE, H=R.platz, PW=H.PW, $=i=>document.getElementById(i);
const weg=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); }), punkte=(n,von)=>`<div class="pkte">${Array.from({length:Math.max(n,von)},(_,i)=>`<i class="${i<n?'s':''}"></i>`).join('')}</div>`;
/* So sieht der Platz gerade aus. nacht: Flutlicht an. ohneKind: Es spielt selbst mit */
const sicht=(K,o={})=>({ort:o.nacht?'flut':o.regen?'regen':'frei',k:o.k||{A:{},B:{}},geg:o.geg,hof:H.bild(K),hofO:{nacht:o.nacht?1:0,regen:o.regen?1:0,ohneKind:o.ohneKind?1:0}});
const lage=(K,o={})=>{ const T=K.liga.tu; return {nacht:T.nr===2&&H.von(K).stufe>=3,regen:T.regel==='regen',ohneKind:!!(T.wahl&&T.wahl.includes('kind')),...o}; };
let gerufen=''; const feiern=(k,t)=>{ if(gerufen===k) return; gerufen=k; Ton.jubel(1.3); Ton.perfekt(); SPIEL.rufe(t,'','#ffd23f'); };
const legende=K=>{ const P=H.von(K); if(P.legende!==1) return false; P.legende=2; sichern(); return true; };

/* ---------- Eine Stufe ist fertig ---------- */
const NEU=['Kein Rost mehr','Stärkere Gegner','Finale bei Nacht','NBA-Stars schauen zu','Bald ist es fertig',''];
function ausbau(K,halt){ const P=H.von(K),s=P.stufe,B=P.boden,wahl=s===2, FA=(k,n,L)=>`<div class="zeile"><span>${n}</span><div class="farben" data-b="${k}" role="group" aria-label="${n}">${L}</div></div>`;
 if(!halt) SPIEL.platz(sicht(K,{nacht:s===3}));
 const y=halt?kar.scrollTop:0; zeige(`<h2>${s===6?'Jugendzentrum '+esc(P.name):PW.stufen[s-1][0]}</h2>`+(wahl?FA('f','Farben',BODEN.map((b,i)=>`<button value="${i}" aria-label="${b[0]}" aria-pressed="${B.f===i}" style="background:linear-gradient(135deg,${b[2]} 50%,${b[4]} 50%)"></button>`).join(''))+FA('m','Motiv',BMOTIV.map((m,i)=>`<button value="${i}" class="motiv" aria-label="${m[0]}" aria-pressed="${B.m===i}">${m[1]?`<svg viewBox="-1.1 -1.1 2.2 2.2" width="26" height="26" aria-hidden="true"><path d="${m[1]}" fill="currentColor"/></svg>`:esc(K.spieler.num)}</button>`).join('')):punkte(s,6)+(NEU[s-1]?`<p class="mitte">${NEU[s-1]}</p>`:''))+G(wahl?'So bleibt er':'Weiter','kW'),1,'');
 kar.scrollTop=y; if(wahl) for(const g of kar.querySelectorAll('[data-b]')) g.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; Ton.klick(); B[g.dataset.b]=+b.value; sichern(); SPIEL.hof(sicht(K)); ausbau(K,1); };
 if(!halt) feiern('bau'+K.id+s,legende(K)?'Freiplatz-Legende!':s===6?'Eröffnet!':'Fertig!'); weg('kW',()=>{ H.angesehen(K); R.weiter(K); }); }

/* ---------- Sommerturnier ---------- */
const regelT=T=>{ const r=H.regel(T.regel); return tip(`<div class="regel"><span class="chip">${r[1]}</span></div>`,r[2],'mitte'); };
let W=[];
function turnier(K){ const T=K.liga.tu; ({frage,wahl,karte,spiel,ergebnis}[T.st])(K,T); }
function frage(K,T){ SPIEL.platz(sicht(K,lage(K))); zeige('<h2>Sommerturnier</h2><p class="unter">3 gegen 3, drei Spiele</p>'+regelT(T)+`<div class="folgen mittig"><span class="minus">Saisonstart: Energie −${PW.energie}</span></div>`+G('Mitmachen','kW')+G('Auslassen','kN','leise'),1,'');
 weg('kW',()=>{ H.mitmachen(K,1); W=[]; }); weg('kN',()=>{ H.mitmachen(K,0); R.weiter(K); }); }
/* Die zwei stehen gleich neben dir auf dem Platz. Vorgewählt sind die vom letzten Mal. */
function wahl(K,T,halt){ const L=H.waehlbar(K).reverse(),P=H.von(K); if(!halt){ W=(P.mit||[]).filter(i=>L.some(t=>t.id===i)); if(W.length<2) W=[...W,...['sunny','ben'].filter(i=>!W.includes(i))].slice(0,2); }
 const s=sicht(K,lage(K,{ohneKind:W.includes('kind'),k:{A:Object.fromEntries(W.map((id,i)=>[i+1,H.typ(K,id).look])),B:{}}})); halt?SPIEL.hof(s):SPIEL.platz(s); const y=halt?$('wer').scrollTop:0;
 zeige('<h2>Wähle 2 Mitspieler</h2><div class="wer" id="wer">'+L.map(t=>`<button value="${t.id}" aria-pressed="${W.includes(t.id)}"><b>${esc(t.name)}</b><small>${t.kann}</small></button>`).join('')+'</div>'+G(W.length<2?`Noch ${2-W.length}`:'Anmelden','kW'),1,'');
 $('wer').scrollTop=y; $('kW').disabled=W.length<2; for(const b of $('wer').children) b.onclick=()=>{ Ton.klick(); const id=b.value; W=W.includes(id)?W.filter(i=>i!==id):[...W,id].slice(-2); wahl(K,T,1); };
 weg('kW',()=>H.nimm(K,W)); }
function karte(K,T){ const g=H.gegner(K); SPIEL.platz(sicht(K,lage(K,{k:H.koepfe(K),geg:H.farben(K)})));
 zeige(`<h2>${H.RUNDE[T.nr]}</h2><div class="karte" style="border-color:${hex(H.farben(K).jersey)}"><b>${esc(g.name)}<i>${g.kann}</i></b></div>`+regelT(T)+G('Check Ball','kW'),1,''); klick('kW',()=>{ H.los(K); sichern(); weiter(); }); }
/* Ab hier zählt jeder Korb sofort im Spielstand */
function spiel(K,T){ const l=lage(K),s=sicht(K,l); kar.hidden=true; KARH.hausZu(); $('heim').hidden=true;
 SPIEL.turnier({S:T,ziel:PW.ziel,ort:s.ort,hof:s.hof,hofO:s.hofO,params:()=>H.params(K),koepfe:()=>H.koepfe(K),team:()=>H.farben(K),live(){ if(H.live(K)) sichern(); },korb(wir,pts,dunk){ const n=H.korb(K,wir,pts,dunk); sichern(); return n; },weiter(o,side,foul,bonus){ H.weiter(K,o,side,foul,bonus); sichern(); return T.st!=='spiel'; },fertig:weiter}); }
function ergebnis(K,T){ const e=T.erg[T.erg.length-1],P=H.von(K),aus=!T.gew||T.nr===2,L=T.sieg&&T.nr===2; SPIEL.platz({...sicht(K,lage(K,{k:H.koepfe(K),geg:H.farben(K)})),feier:!!L});
 zeige(`<h2>${L?'Turnier gewonnen!':T.gew?'Turnier: Sieg':'Turnier vorbei'}</h2><div class="stand eins"><b>${e[0]}:${e[1]}</b></div>`+(T.frisch?`<p class="mitte"><span class="chip">${esc(H.typ(K,T.frisch).name)} spielt jetzt mit dir</span></p>`:'')+(L?punkte(P.siege,PW.legende.siege):'')+G(aus?'Weiter':H.RUNDE[T.nr+1],'kW'),1,'');
 if(L) feiern('tu'+K.id+K.liga.jahr,legende(K)?'Freiplatz-Legende!':'Turniersieg!'); weg('kW',()=>{ H.naechstes(K); if(T.st==='fertig') R.weiter(K); }); }

/* ---------- Übersicht: Stand des Platzes und Einzahlen in die nächste Stufe ----------
   teile: drei Beträge zur Auswahl, der letzte ist der Rest oder alles, was man hat. nr: gewählter Betrag */
const M=R.gd, D=v=>M.dollar(v), teile=K=>{ const f=H.fehlt(K),h=Math.min(f,Math.floor(K.geld/100)*100),p=(H.naechste(K)||[0,0])[1]; return [...new Set([p/10,p/4,h])].filter(b=>b>0&&b<=h).sort((a,b)=>a-b); };
const topfBalken=(K,plus=0)=>{ const n=H.naechste(K),t=H.topf(K); return n?`<div class="spar topf"><div><b>${n[0]}</b><span>${NBAUI.mio(t+plus,n[1])}</span></div><div class="bahn"><i class="neu" style="width:${(t+plus)/n[1]*100}%"></i><i class="gelb" style="width:${t/n[1]*100}%"></i></div></div>`:''; };
let nr=0;
function seite(K,zu,halt){ const P=H.von(K),Q=PW.legende,voll=H.naechste(K)&&!H.fehlt(K),L=K.ende?[]:teile(K),b=L[nr=Math.min(nr,L.length-1)]||0; if(!halt){ nr=0; return SPIEL.platz(sicht(K)),seite(K,zu,1); } zeige('<h2 class="mitI">Freiplatz'+HINWEIS.knopf('platz')+'</h2>'+tip(zahlen([[P.stufe+'/6','Ausbau'],[P.siege,'Turniersiege'],[P.typen.length,'Geschlagen']]),`Freiplatz-Legende: ${Q.siege} Turniersiege und die Tribüne.`+(P.typen.length?'<br>'+P.typen.map(i=>esc(H.typ(K,i).name)).join(', '):''))+(K.ende?'':topfBalken(K,b)+(voll?'<p class="mitte"><span class="chip">Eröffnung im Sommer</span></p>':b?NBAUI.sparBalken(K,K.geld-b)+(L.length<2?'':`<div class="stufen teile" style="grid-template-columns:repeat(${L.length},1fr)">${L.map((v,i)=>`<button value="${i}" aria-pressed="${v===b}">${i===L.length-1&&v===H.fehlt(K)?'Rest':D(v)}</button>`).join('')}</div>`):''))+(b&&!voll?G(D(b)+' einzahlen','kE'):'')+G('Zurück','kW',b&&!voll?'leise':'gross'),1,'');
 for(const x of kar.querySelectorAll('.teile button')) x.onclick=()=>{ Ton.klick(); nr=+x.value; seite(K,zu,1); }; if($('kE')) klick('kE',()=>{ H.zahle(K,b); sichern(); Ton.perfekt(); SPIEL.hof(sicht(K)); nr=0; seite(K,zu,1); }); klick('kW',()=>{ SPIEL.menue(); zu(); }); }
Object.assign(NBAUI,{teile,topfBalken,ausbau,turnier,seitePlatz:seite});
}
