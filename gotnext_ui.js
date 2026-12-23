'use strict';
/* Bildschirme von Got Next (Vorschau, geöffnet über die Einstellungen im Hauptmenü). Regeln in gotnext.js. Eigener Speicherplatz, die Karriere bleibt unberührt.
   GNUI: auf() öffnet, an() ist die Testansicht (fünfmal auf „Einstellungen“ tippen): zeigt über jedem Gegner, was er vorhat, und was seine Mannschaft sich gemerkt hat. */
{
const $=i=>document.getElementById(i), N=GOTNEXT, {G:knopf,klick,esc,hex}=KARH, KEY='rookie2_gotnext', SZ='rookie2_szene_gn', TEST='rookie2_gn_test';
const lies=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, setze=(k,t)=>{ try{ localStorage.setItem(k,t); }catch(e){} };
let G=null, zeig=lies(TEST)==='1';
const sichern=()=>setze(KEY,JSON.stringify(G)), kenn=()=>SCHNAPP.kenn(lies(KEY)||'');
const ZEIT=['tag','abend','nacht'], zeit=()=>({jahr:'sommer',tag:ZEIT[G.nr]});
const farben=()=>{ const c=N.crew(G.nr); return {...c.farbe,name:c.name,kurz:c.kurz}; }, koepfe=()=>({A:{1:G.team[0].look,2:G.team[1].look},B:Object.fromEntries(N.crew(G.nr).leute.map((p,i)=>[i,p.look]))});
const zeige=html=>{ KARH.zeige(html,1); $('ecke').hidden=false; $('eEin').hidden=true; };
const hinten=()=>SPIEL.platz({ort:'frei',k:koepfe(),geg:farben(),zeit:zeit()});
const BAR=[['wurf','Wurf'],['angriff','Angriff'],['abwehr','Abwehr']];
const balken=w=>{ const b=N.bar(w); return '<span class="gnb">'+BAR.map(([k,t])=>`<span>${t}</span><i><u style="width:${b[k]}%"></u></i><b>${b[k]}</b>`).join('')+'</span>'; };
/* Der Neue und meine zwei in drei Spalten untereinander, die Namen der Werte stehen nur einmal da */
const spalten=(w,gegen)=>{ const b=N.bar(w),n=gegen&&N.bar(gegen); return '<span class="gnb quer">'+BAR.map(([k,t])=>{ const d=n?n[k]-b[k]:0; return `<span>${n?'':`<small>${t}</small>`}<i><u style="width:${b[k]}%"></u></i>`+(n?`<em class="${d<0?'minus':d?'plus':''}">${d?(d>0?'▲ ':'▼ ')+Math.abs(d):'='}</em>`:'')+'</span>'; }).join('')+'</span>'; };
const mann=(p,gegen)=>`<b>${esc(p.name)}${p.star?' ★':''}<i>${N.EIG[p.eig]}</i></b>`+spalten(p.w,gegen);
const punkte=n=>`<div class="pkte">${N.GW.spiele.map((_,i)=>`<i class="${i<n?'s':''}"></i>`).join('')}</div>`;

function typ(){ zeige('<h2>'+N.NAME+'</h2><div class="gnt">'+Object.entries(N.TYP).map(([k,t])=>`<button data-t="${k}"><b>${t.name}</b>${balken(Object.fromEntries(N.KEYS.map((q,i)=>[q,t.w[i]])))}</button>`).join('')+'</div>');
 for(const b of document.querySelectorAll('#kar [data-t]')) b.onclick=()=>{ Ton.init(); Ton.klick(); N.waehle(G,b.dataset.t); sichern(); weiter(); }; }
function crew(){ hinten(); const c=N.crew(G.nr),w=Object.fromEntries(N.KEYS.map(k=>[k,c.leute.reduce((a,p)=>a+p.w[k],0)/3]));
 zeige(punkte(G.nr)+`<div class="karte" style="border-color:${hex(c.farbe.rand||c.farbe.jersey)}"><b>${esc(c.name)}<i>${c.wort}</i></b>${balken(w)}</div>`+knopf('Check Ball','kW')); klick('kW',()=>{ N.los(G); sichern(); weiter(); }); }
const stand=()=>`<p class="gns">${G.m}<span>:</span>${G.g}</p>`;
function sieg(){ hinten(); const n=N.neuer(G); zeige(`<h2>Sieg ${G.m}:${G.g}</h2><div class="karte gnn">${mann(n)}</div><p class="gnf">Wer geht?</p><div class="gnt">`+G.team.map((p,i)=>`<button data-i="${i}" ${N.tauschbar(G,i)?'':'disabled'}>${mann(p,n.w)}</button>`).join('')+'</div>'+knopf('Niemand','kN','leise'));
 const nimm=i=>{ N.tausche(G,i); sichern(); weiter(); }; for(const b of document.querySelectorAll('#kar [data-i]')) b.onclick=()=>{ Ton.init(); Ton.klick(); nimm(+b.dataset.i); }; klick('kN',()=>nimm(-1)); }
function aus(){ hinten(); zeige('<h2>Verloren</h2>'+stand()+punkte(G.nr)+knopf('Noch mal','kW')+knopf('Neue Serie','kN','leise')); klick('kW',()=>{ N.nochmal(G); N.los(G); sichern(); weiter(); }); klick('kN',frisch); }
function ende(){ hinten(); zeige('<h2>Alle geschlagen!</h2>'+stand()+punkte(3)+knopf('Noch mal','kW')); klick('kW',frisch); }
function frisch(){ G=N.neu(); sichern(); weiter(); }

/* ---------- Spiel ---------- */
const tur={get S(){ return G; },get ziel(){ return N.ziel(G); },ort:'frei',get zeit(){ return zeit(); },gn:1,params:()=>N.params(G,zeig),koepfe,team:farben,live(){},korb:(wir,pts)=>N.korb(G,wir,pts),matchball:()=>N.matchball(G),
 weiter(o,side,foul,bonus){ const s=SPIEL.sim,e=N.weiter(G,o,side,foul,bonus,s&&s.gn&&s.gn.mem); sichern(); return e; },
 ereignis(e){ if(e.type==='cross'&&e.res==='ankle') G.anks++; },
 halte(z){ sichern(); setze(SZ,JSON.stringify({...z,k:kenn()})); },
 szene(){ let z; try{ z=JSON.parse(lies(SZ)); }catch(e){} return z&&z.v===VERSION&&z.k===kenn()?z:null; },
 fertig:()=>weiter()};
function spiel(){ $('kar').hidden=$('ecke').hidden=true; SPIEL.turnier(tur); }
function weiter(){ ({typ,crew,spiel,sieg,aus,ende}[G.st])(); }

/* Testansicht: je Gegner die gewählte Aktion mit Wert, oben links das Gedächtnis (Stärke der Reaktion 0 bis 1) */
function test(g,sim,proj){ if(!zeig||!sim.gn) return; g.save(); g.font='600 13px Kanit,sans-serif'; g.textAlign='center'; g.lineWidth=4; g.strokeStyle='#1f1c4d'; const T=(t,x,y,f)=>{ g.strokeText(t,x,y); g.fillStyle=f; g.fillText(t,x,y); };
 for(const p of sim.B){ const q=proj(p.x,2.3,p.z),k=p.k||{}; T(sim.def?(p===sim.H&&k.sagt||k.art||'steht'):sim.kh.d===p?'hilft '+sim.kh.art:p.man===sim.H?'am Ball'+(p.hal?' '+p.hal:''):p.hal||'deckt '+(p.man?p.man.i:''),q.x,q.y-8,'#fff4dc'); }
 g.textAlign='left'; const m=sim.gn.mem.b,L=Object.entries(m.r).map(([k,v])=>k+' '+v); ['Stufe '+sim.gn.st.b+', '+m.n+' Angriffe'+(m.plan?', '+m.plan:''),...L].forEach((t,i)=>T(t,12,100+i*17,i?'#ffd23f':'#8df0ff')); g.restore(); }
let zahl=0; $('einT').addEventListener('click',()=>{ if(++zahl<5) return; zahl=0; zeig=!zeig; setze(TEST,zeig?'1':'0'); Ton.init(); Ton.klick(); $('einT').textContent=zeig?'Testansicht an':'Testansicht aus'; });
$('gnB').textContent=N.NAME+' (Vorschau)'; $('gnB').onclick=()=>{ Ton.init(); Ton.klick(); $('ein').hidden=true; GNUI.auf(); };
window.GNUI={auf(){ G=N.lade(lies(KEY))||N.neu(); if(G.st==='typ') SPIEL.menue(); weiter(); },test,get G(){ return G; }};
}
