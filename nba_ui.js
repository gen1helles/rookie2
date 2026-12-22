'use strict';
/* Bildschirme der NBA. Regeln in nba.js, Bausteine aus karriere_ui.js (KARH). Jede Funktion heißt wie ihre Phase und bekommt den Spielstand K. */
{
const $=i=>document.getElementById(i), {tip,pfeil,punkt:k1,zahlen,tabs,tabKlick,fokusWahl,fokusKlick,wertN,werteTafel,seite,hintergrund,ergebnis,zeige,G,klick,esc,hex,kar,weiter,sichern}=KARH, R=KARRIERE, A=R.nba, LG=R.lg, LW=A.LW, N=NAMEN, T=A.team, sign=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);
const weg=(id,f)=>klick(id,()=>{ f(); sichern(); weiter(); });
const U=R.um; let echo=null, ruf=0, gesehen=''; // echo: was die letzte Entscheidung gebracht hat, gesehen: erste Hälfte eines zweiteiligen Bildschirms ist weg (beides nur Anzeige)
const bil=(L,id=L.team)=>L.st[id][0]+'–'+L.st[id][1], ROLLE={Bank:'Bankspieler',Starter:'Starter',Star:'Star'};

/* ---------- Bausteine ---------- */
const BLITZ='<svg class="blitz" viewBox="0 0 12 17" role="img" aria-label="Energie"><path d="M7.5 0 0 9.6h4.6L3.4 17 12 6.6H7z" fill="currentColor"/></svg>', POKAL='<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h4v3c0 2.6-1.8 4.6-4.3 5-.8 1.4-2 2.4-3.4 2.8V18H17v3H7v-3h3.700v-2.200C9.300 15.400 8.100 14.400 7.300 13 4.800 12.600 3 10.600 3 8V5h4zm0 4H5v1c0 1.200.7 2.200 1.700 2.700C6.600 10 7 8.500 7 7zm10 0c0 1.500.1 3 .3 3.700C18.300 10.200 19 9.200 19 8V7z"/></svg>', HAUS='<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/></svg>';
const ZTEXT={gruen:'Ausgeruht',gelb:'Müde: grünes Feld 10 % kleiner',rot:'Erschöpft: grünes Feld 25 % kleiner'}, nochSp=n=>n+(n>1?' Spiele':' Spiel');
function energie(K){ const L=K.liga,z=A.zone(K),v=L.verl&&L.verl.hurt?L.verl:null; return tip(`<div class="en">${BLITZ}<div class="bahn"><i class="${z.name}" style="width:${L.en}%"></i></div><b>${Math.round(L.en)}</b></div>`+(v?`<span class="chip rot">${v.was}: noch ${nochSp(v.rest)}</span>`:''),ZTEXT[z.name]+(v?'. Angeschlagen: grünes Feld kleiner, und es kann schlimmer werden':'')+'.'); }
const folge=(t,d)=>`<em class="${d<0?'minus':''}">${t}</em>`, blitz=d=>folge(BLITZ+sign(d),d), hoch=t=>folge(t+' '+pfeil(1),1);
const folgen=F=>F.length?'<div class="folgen">'+F.map(f=>`<span class="${f[1]<0?'minus':''}">${f[0]==='Energie'?BLITZ:f[0]} ${sign(f[1])}</span>`).join('')+'</div>':'';
/* Was sich warum geändert hat: eine Zeile je Wert */
const warum=W=>W&&W.length?'<div class="warum">'+W.map(([k,d,G])=>`<b class="${d<0?'minus':d?'':'null'}">${U.NAME[k]} ${d?sign(d):'±0'}</b><span>${G.map(([n,t])=>t+(G.length>1?' '+(n?sign(n):'±0'):'')).join(', ')}</span>`).join('')+'</div>':'';
const balken=(name,was,v)=>tip(`<div class="en"><span>${name}</span><div class="bahn"><i style="width:${v}%"></i></div><b>${Math.round(v)}</b></div>`,was);
const vertragK=(K,s)=>`<div class="karte" style="border-color:${U.bedOk(K,s)?'#5dff9b':'var(--gelb)'}"><b>${s.id}<i>${U.dollar(s.geld)}</i></b><span>${U.bedText(s)} (${U.bedStand(K,s)})</span></div>`;
/* Entscheidungen: Training, Erholung, Team. In den Playoffs Erholen oder Gegner studieren. Die Folgen stehen als Zeichen daneben. */
function wahl(K){ const L=K.liga,E=LW.energie,po=!!L.po; let h=echo?`<div class="echo">${echo}</div>`:''; if(L.wahl<=0) return h;
 const B=po?[['erholung','Erholen',blitz(A.erholung(K))],...(L.po.stud?[]:[['studieren','Gegner studieren',hoch('Offense')]])]:[['training','Training','<span class="unterein">'+A.fokusse(K).map(k=>hoch(wertN(k))).join('')+'</span>'+(R.gd.gratis(K)?'':blitz(E.training))],['erholung','Erholung',blitz(A.erholung(K))],['team','Team-Abend',hoch('Coach')+(E.team?blitz(E.team):'')]];
 return h+`<div class="wahlk kurz" id="wK">${B.map(b=>`<button value="${b[0]}"><span>${b[1]}</span>${b[2]}</button>`).join('')}</div>`; }
function wahlKlick(K,neu){ const w=$('wK'); if(w) w.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; Ton.init(); Ton.klick(); const q=A.entscheide(K,b.value); echo=q&&(b.value==='training'?'<div class="folgen">'+q.text.split(', ').map(t=>`<span>${t}</span>`).join('')+'</div>':folgen(q.folgen)); sichern(); neu(K); }; }
/* Tabelle, nah: nur dein Platz und je zwei Teams darüber und darunter */
function tabelle(K,conf,nah){ const L=K.liga,A0=A.tabelle(L,conf),ich=A0.findIndex(t=>t.id===L.team); return `<div class="tab${nah?' nah':''}">`+A0.map((t,i)=>nah&&Math.abs(i-ich)>2?'':`<div class="${t.id===L.team?'ich':t.id===L.milo.team?'milo':''}${i===7?' grenze':''}"><span>${i+1}</span><i style="background:${hex(T(t.id).jersey)}"></i><span>${T(t.id).name}</span><b>${t.s}–${t.n}</b>${nah?'':`<u>${sign(t.d)}</u>`}</div>`).join('')+'</div>'; }
const schnitt3=s=>{ const d=k=>s.sp?k1(s.box[k]/s.sp):'–'; return zahlen([[d('pkt'),'Punkte'],[d('a'),'Assists'],[d('r'),'Rebounds']]); };
const schnitt=s=>{ const q=(a,b)=>s.box[b]?Math.round(s.box[a]/s.box[b]*100)+' %':'–'; return schnitt3(s)+zahlen([[k1(s.sp?(s.box.s+s.box.b)/s.sp:0),'Steals/Blocks'],[q('t','w'),'Wurfquote'],[q('t3','w3'),'Dreierquote']]); };
/* Unter dem Hauptknopf: Tabelle, Meine Stats, Ranglisten, jeweils mit dem wichtigsten Wert. Der Pfeil zeigt, was das letzte Spiel verändert hat (L.vorher). */
const STATN=Object.fromEntries(LG.STATS);
function drei(K){ const L=K.liga,v=L.vorher,pf=d=>d?pfeil(d):'',pl=L.nr?A.platz(L):0,s=L.sum,p=s.sp?s.box.pkt/s.sp:0,b=L.nr?LG.beste(K):null, dp=v&&v.sp&&Math.round((p-v.pkt)*10);
 const mp=R.ruhm.mvpPlatz(K),mv=L.mvpVor?L.mvpVor.indexOf('ich')+1||11:mp, B=[['tab','Tabelle',pl?'Platz '+pl+pf(v&&v.sp!==undefined&&L.nr>1?v.platz-pl:0):'–'],['stat','Meine Stats',s.sp?k1(p)+' Punkte'+pf(dp):'–'],['rang','Ranglisten',mp?'MVP: Platz&nbsp;'+mp+pf(mv-mp):b?b.name+': Platz&nbsp;'+b.platz+pf(v&&v.rang[b.k]?v.rang[b.k]-b.platz:0):'–']];
 return '<div class="dreier">'+B.map(q=>`<button data-s="${q[0]}"><small>${q[1]}</small><b>${q[2]}</b></button>`).join('')+'</div>'; }
const SEITEN={tab:K=>seiteTabelle(K),stat:K=>seiteStats(K),rang:K=>seiteRang(K,R.ruhm.mvpPlatz(K)?'mvp':(LG.beste(K)||{k:'pkt'}).k)}, kacheln=(K,S)=>{ for(const b of kar.querySelectorAll('[data-s]')) b.onclick=()=>{ Ton.init(); Ton.klick(); S[b.dataset.s](K); }; }, dreiKlick=K=>kacheln(K,SEITEN);

/* ---------- Tabelle, Meine Stats, Ranglisten: hier darf mehr stehen, aber keine Sätze ---------- */
function seiteTabelle(K,c){ const L=K.liga; c=c||T(L.team).conf; seite('<h2>Tabelle</h2>'+tabs([['O','Osten'],['W','Westen']],c)+tabelle(K,c),weiter); tabKlick(v=>seiteTabelle(K,v)); }
function seiteStats(K){ const L=K.liga,C=A.chronik(K),s=L.sum,x=s.box,d=v=>s.sp?k1(v/s.sp):'–',q=(a,b)=>b?Math.round(a/b*100)+' %':'–',zu=()=>seiteStats(K),f=K.stab.trainer>1&&!L.fertig,R5=L.spiele.slice(-5).reverse(),vier=Z=>zahlen(Z).replace('"zahl"','"zahl vier"'),rek=[['pkt','Punkte'],['a','Assists'],['r','Rebounds'],['s','Steals'],['b','Blocks'],['t3','Dreier']];
 seite('<h2>Meine Stats</h2>'+vier([[d(x.pkt),'Punkte'],[d(x.a),'Assists'],[d(x.r),'Rebounds'],[d(x.s),'Steals'],[d(x.b),'Blocks'],[q(x.t,x.w),'Würfe'],[q(x.t3,x.w3),'Dreier'],[s.sp?Math.round(s.min/s.sp):'–','Minuten']])
  +`<h3>Werte<span>${Math.floor(R.gesamt(K.werte))}</span></h3>`+werteTafel()+(f?G('Schwerpunkte ändern','kF','leise'):'')+(L.posum.sp?'<h3>Playoffs</h3>'+schnitt3(L.posum):'')+(R5.length?`<h3>Letzte ${R5.length>1?R5.length+' Spiele':'Partie'}<span>Pkt</span><span>Ast</span><span>Reb</span></h3><div class="liste fuenf">`+R5.map(g=>`<div><i style="background:${hex(T(g[0]).jersey)}"></i><span>${T(g[0]).name} <small>${g[1]>g[2]?'S':'N'} ${g[1]}:${g[2]}</small></span><b>${g[5]}</b><b>${g[6]}</b><b>${g[7]}</b></div>`).join('')+'</div>':'')
  +'<h3>Karrierebestwerte</h3>'+zahlen(rek.map(r=>[C.rekorde[r[0]]?C.rekorde[r[0]].v:'–',r[1]]))
  +`<div class="felder">${[['bez',`<span class="dreiB">${[K.coach,K.team,K.image].map(v=>`<i style="height:${Math.max(8,v)}%"></i>`).join('')}</span>`,'Beziehungen'],['spons',K.spons.length,'Sponsoren'],['vertrag',U.dollar(K.vertrag.gehalt).replace(/\s\$/,''),'Vertrag'],['chronik',POKAL+C.saisons.filter(q=>q.titel).length,'Chronik'],['vitrine',R.ruhm.vermaechtnis(K).punkte,'Vermächtnis'],['haus',HAUS,'Zuhause'],['platz',R.platz.von(K).stufe+'/6','Freiplatz']].map(z=>`<button data-s="${z[0]}"><b>${z[1]}</b>${z[2]}</button>`).join('')}</div>`,weiter);
 if(f) klick('kF',()=>NBAUI.seiteFokus(K,zu)); kacheln(K,{bez:()=>seiteUmfeld(K,zu),spons:()=>seite('<h2>Sponsoren</h2>'+(K.spons.map(q=>vertragK(K,q)).join('')||'<p>Noch keine.</p>')+NBAUI.schuhKarte(K),zu),vertrag:()=>NBAUI.seiteVertrag(K,zu),chronik:()=>seiteChronik(K,'sum',zu),vitrine:()=>NBAUI.seiteVitrine(K,zu),haus:()=>NBAUI.seiteZuhause(K,0,0,zu),platz:()=>NBAUI.seitePlatz(K,zu)}); }
/* Top 5, darunter dein Platz mit dem Abstand zum nächsten Spieler. Antippen vergleicht. */
const RTABS=[['mvp','MVP'],...LG.STATS];
/* MVP-Rennen: Top 10, neu nach jedem Block. Der Pfeil zeigt die Bewegung seit dem Block davor. */
function seiteMvp(K){ const L=K.liga,V=L.mvpVor; seite('<h2>Ranglisten</h2>'+tabs(RTABS,'mvp').replace('reiter','reiter fuenfer')+(L.mvp?'<div class="tab nah rang">'+L.mvp.map(([id,w],i)=>{ const p=id==='ich'?{name:K.spieler.name,team:L.team}:LG.person(K,id),v=V?V.indexOf(id):i; return `<button data-p="${id}" class="${id==='ich'?'ich':id==='milo'?'milo':''}"><span>${i+1}</span><i style="background:${hex(T(p.team).jersey)}"></i><span>${esc(p.name)} ${v===i?'':pfeil(v<0?1:v-i)}</span><b>${Math.round(w)}</b></button>`; }).join('')+'</div>':`<p class="mitte">Ab Spiel ${LW.block}</p>`),weiter); rangKlick(K,'mvp'); }
const rangKlick=(K,k)=>{ tabKlick(v=>seiteRang(K,v)); for(const b of kar.querySelectorAll('[data-p]')) b.onclick=()=>{ Ton.init(); Ton.klick(); const id=b.dataset.p; id==='ich'?seiteStats(K):vergleich(K,id,k); }; };
function seiteRang(K,k){ if(k==='mvp') return seiteMvp(K); const S=LG.rangliste(K,k),i=S.findIndex(q=>q.ich),m=S.findIndex(q=>q.milo),Z=S.slice(0,5).map((_,n)=>n); if(m>4) Z.push(m); if(i>4) Z.push(i); Z.sort((a,b)=>a-b);
 const zeile=n=>{ const q=S[n]; return `<button data-p="${q.id}" class="${q.ich?'ich':q.milo?'milo':''}${n>4&&Z[Z.indexOf(n)-1]!==n-1?' luecke':''}"><span>${n+1}</span><i style="background:${hex(T(q.team).jersey)}"></i><span>${esc(q.name)}</span><b>${k1(q.s)}</b></button>`+(q.ich&&n?`<p class="abstand">${pfeil(1)} ${k1(Math.max(.1,S[n-1].s-q.s))} bis Platz ${n}</p>`:q.ich&&S[1]?`<p class="abstand">+${k1(q.s-S[1].s)} vor Platz 2</p>`:''); };
 seite('<h2>Ranglisten</h2>'+tabs(RTABS,k).replace('reiter','reiter fuenfer')+(S.length?'<div class="tab nah rang">'+Z.map(zeile).join('')+'</div>':'<p class="mitte">–</p>'),weiter); rangKlick(K,k); }
function vergleich(K,id,k){ const p=LG.person(K,id),A1=LG.werte(K,'ich'),B1=LG.werte(K,id),L=K.liga, kopf=(n,t)=>`<div><i style="background:${hex(T(t).jersey)}"></i><b>${esc(n)}</b><span>${T(t).name}</span></div>`;
 seite(`<div class="gegen">${kopf(K.spieler.name,L.team)}${kopf(p.name,p.team)}</div><div class="duell">`+LG.STATS.map(([,n],i)=>{ const [a,b]=[A1[i],B1[i]],g=a+b||1; return `<b class="${a>=b?'vorn':''}">${k1(a)}</b><span>${n}<i><u style="width:${a/g*100}%"></u></i></span><b class="${b>=a?'vorn':''}">${k1(b)}</b>`; }).join('')+'</div>',()=>seiteRang(K,k)); }
const poText=s=>s.titel?'Meister':!s.po?'keine Playoffs':s.finale?'Finale verloren':'raus: '+A.RUNDEN[s.po.runde-1];
function seiteChronik(K,r,zu){ const C=A.chronik(K),B=C.summe.liga.box,c=C.college;
 const H={sum:()=>zahlen([[C.summe.liga.sp,'Spiele'],[B.pkt,'Punkte'],[B.a,'Assists'],[B.r,'Rebounds'],[B.s,'Steals'],[C.saisons.filter(s=>s.titel).length,'Titel']]),
  jahre:()=>'<div class="liste">'+[...C.saisons].reverse().map(s=>`<div><i style="background:${hex(T(s.team).jersey)}"></i><span>${T(s.team).name} <small>${s.von?'bis Spiel '+s.von[0][1]+' '+T(s.von[0][0]).name:''}<br>${s.sum.sp?k1(s.sum.box.pkt/s.sum.sp):'0'} P · ${poText(s)}</small></span><b>${s.s}–${s.n}</b></div>`).join('')+(c?`<div><i style="background:#ffd23f"></i><span>${N.TEAM.name} <small><br>${k1(c.box.pkt/c.sp)} P</small></span><b>${c.siege}–${c.sp-c.siege}</b></div>`:'')+'</div>',
  best:()=>zahlen([...[['pkt','Punkte'],['a','Assists'],['r','Rebounds'],['s','Steals'],['b','Blocks'],['t3','Dreier']].map(q=>[C.rekorde[q[0]]?C.rekorde[q[0]].v:'–',q[1]]),...C.wurf3?[[C.wurf3.v,'Wettbewerb']]:[]]),
  mom:()=>C.momente.length?'<div class="liste">'+[...C.momente].reverse().slice(0,40).map(m=>`<div style="grid-template-columns:14px 1fr"><i style="background:${hex(T(m.art==='titel'?m.team:m.g||m.team).jersey)}"></i><span>${m.text} <small>${m.j}. Saison</small></span></div>`).join('')+'</div>':'<p>Noch keine.</p>'};
 seite('<h2>Chronik</h2>'+tabs([['sum','Gesamt'],['jahre','Saisons'],['best','Rekorde'],['mom','Momente']],r)+H[r](),zu); tabKlick(v=>seiteChronik(K,v,zu)); }
function seiteUmfeld(K,zu){ const m=K.milo, v=m<=U.UM.rivale.feind?'Feindschaft: Er spielt härter gegen dich.':m>=U.UM.rivale.freund?'Respekt: Ihr versteht euch.':'Ihr geht euch aus dem Weg.',c=K.liga.check;
 seite('<h2>Beziehungen</h2>'+balken('Coach','Bestimmt Rolle, Minuten und Crunch Time. Zurzeit etwa '+A.minuten(K)+' Minuten.'+(c&&c.von===c.nach?' '+c.text:''),K.coach)+balken('Team','Mehr Pässe zu dir, bessere Blöcke.',K.team)+balken('Image','Lockt Sponsoren an.',K.image)
  +tip(`<div class="en"><span>${N.RIVALE.kurz}</span><div class="bahn"><em class="milo" style="left:${3+(m+50)*.94}%"></em></div></div>`,v),zu); }

/* ---------- Angebot eines Sponsors ---------- */
function angebot(K){ const o=K.angebot,m=U.marke(o.id); zeige(`<h2>${o.id}</h2><div class="blase">${m[3]}</div>`+tip(`<div class="karte" style="border-color:var(--gelb)"><b>${U.dollar(o.geld)}</b><span>${U.bedText(o)}</span></div>`,[o.ref?(K.liga.los&&K.liga.nr?'Dein Schnitt: ':'Dein Schnitt letzte Saison: ')+o.ref+'.':'','Verfehlst du das, ist der Vertrag nach der Saison weg.'].join(' '))+(o.alt?`<p class="mitte"><span class="chip rot">ersetzt ${o.alt}</span></p>`:'')+G('Unterschreiben','kW')+G('Ablehnen','kN','leise'),0,BILDER.bild('sponsor',K,o.id)); weg('kW',()=>{ U.antwortSponsor(K,1); R.weiter(K); }); weg('kN',()=>{ U.antwortSponsor(K,0); R.weiter(K); }); }

/* ---------- Vor der Saison: erst Team und Ziel, dann der Fokus ---------- */
function vorsaison(K){ const L=K.liga,t=T(L.team),V=K.vertrag,M=L.notiz||[],teil='v'+L.jahr; echo=null;
 if(gesehen===teil){ zeige(`<h2>Dein Fokus</h2>`+fokusWahl(A.fokusse(K))+G('In die Saison','kW'),0,ZUHAUSE.bild(K)); fokusKlick(k=>{ A.fokus(K,k); return A.fokusse(K); }); weg('kW',()=>A.losGehts(K)); return; }
 const satz=M.length?M[0].split('. ')[0].replace(/\.$/,''):''; // nur die wichtigste Neuigkeit, der Rest beim Antippen
 zeige(`<h2>${L.tour?'Letzte Saison':L.jahr+'. Saison'}</h2>`+tip(`<div class="karte" style="border-color:${hex(t.jersey)}"><b>${t.name}<i>${L.rolle}</i></b><span>Ziel: ${L.ziel.text}</span></div>`,`${A.CONF[t.conf]}. Coach: ${t.coach}. Star: ${t.star.name}. Vertrag bis zur ${V.bis}. Saison.`)
  +(satz?tip(`<div class="neues">${satz}</div>`,M.join(' ')!==satz+'.'?M.join('<br>'):''):'')+G('Weiter','kW')+(R.ruhm.darf(K)&&!L.tour?G('Abschiedstour','kT','leise'):'')+drei(K),0,ZUHAUSE.bild(K)); klick('kW',()=>{ gesehen=teil; vorsaison(K); }); if($('kT')) klick('kT',()=>NBAUI.tourFrage(K,()=>vorsaison(K))); dreiKlick(K); }

/* ---------- Vor jedem Spiel: Gegner, Energie, eine Entscheidung, Tip-Off ---------- */
const versK=K=>K.vers?`<strong>${K.vers.art==='sieg'?'Sieg':K.vers.n+' Punkte'} versprochen</strong>`:'';
const TOPN={'Auftakt':'Auftakt','Weihnachten':'Weihnachtsspiel','Pokal-Halbfinale':'Pokal-Halbfinale','Pokalfinale':'Pokalfinale'}, B=R.bl;
function nba(K){ const ruhe=B.darfSchonen(K), L=K.liga,p=R.plan(K),t=T(p.g),tal=R.gd.talentVon(K,p.g,1),sw=K.stab.analyst&&R.gd.schwaeche(K), was=[p.milo?'Dein Mann: '+N.RIVALE.kurz:p.ex?'Dein altes Team':'',versK(K)||NBAUI.tradeKurz(K)].filter(Boolean).join(' · ');
 zeige(`<p class="unter lauf">${p.top?`<span class="chip">${TOPN[p.top]||'Topspiel'}</span>`:L.tour?'<span class="chip">Abschiedstour</span>':''}<span>Spiel ${L.nr+1}/${LW.spiele}</span>${NBAUI.zielStand(K)}</p>`+tip(`<div class="karte" style="border-color:${hex(t.jersey)}"><b>${t.name}<i>${bil(L,p.g)}</i></b>${was?`<span>${was}</span>`:''}${sw?`<span>${sw.text}</span>`:''}</div>`,`${p.top?'Topspiel: '+p.top+'. ':''}Star: ${t.star.name.replace(/\.$/,'')}. ${tal?tal.name+', dein alter Schützling. ':''}${t.text}`)
  +energie(K)+wahl(K)+(L.wahl>0?'':G('Tip-Off','kW'))+(ruhe?`<button class="leise schk" id="kS"><span>Schonen</span><i>${blitz(B.BW.schon.en)} ${folge('Coach −'+-B.schonCoach(K),-1)}</i></button>`:'')+drei(K),0,ZUHAUSE.bild(K));
 wahlKlick(K,nba); if(ruhe) weg('kS',()=>{ echo=null; B.schone(K); }); if($('kW')) weg('kW',()=>{ echo=null; R.start(K); }); dreiKlick(K); }

/* ---------- Nach jedem Spiel ---------- */
function bericht(K){ const b=K.bericht,[e0,e1]=b.en; echo=null;
 zeige(ergebnis(b,(b.warum||[]).map(w=>[U.NAME[w[0]],w[1]]),warum(b.warum)+`<p class="unter">${b.min} Minuten gespielt, ${b.wer}: ${b.duell} Punkte, Energie ${Math.round(e0)} → ${Math.round(e1)}</p>`)); weg('kW',()=>R.weiter(K)); }

/* ---------- Verletzung ---------- */
function verletzt(K){ const v=K.liga.verl,l=v.art==='leicht',n=(LW.verletzung[v.art==='mittel'?1:0]||{}).spiele,g=v.art==='schwer';
 zeige(`<h2>Verletzt</h2>`+tip(`<div class="karte"><b>${v.was}<i>${g?'Saison vorbei':nochSp(n)}</i></b></div>`,l?'Angeschlagen ist dein grünes Feld 15 % kleiner. In jedem Spiel kann es mit 20 % schlimmer werden.':g?'Du kommst zurück, aber nicht ganz so athletisch wie vorher.':'So lange spielt dein Team ohne dich.')+(g?`<div class="folgen"><span class="minus">Athletik ${pfeil(-1)}</span></div>`:'')
  +(l?`<div class="wahlk kurz"><button id="vP"><span>Pausieren</span>${hoch(BLITZ)}</button><button id="vS"><span>Trotzdem spielen</span>${folge('20 % Risiko',-1)}</button></div>`:G('Weiter','vP')),0,BILDER.bild('behandlung',K)); weg('vP',()=>A.verletzt(K,false)); if(l) weg('vS',()=>A.verletzt(K,true)); }
function pause(K){ const p=K.liga.pause,s=p.spiele.filter(q=>q[1]>q[2]).length; zeige(`<h2>${p.schon?'Geschont':'Ohne dich'}</h2>`+tip(`<div class="stand eins"><b>${p.schon?p.spiele[0][1]+':'+p.spiele[0][2]:s+'–'+(p.spiele.length-s)}</b></div>`,`<div class="liste">${p.spiele.map(q=>`<div><i style="background:${hex(T(q[0]).jersey)}"></i><span>${T(q[0]).name}</span><b>${q[1]>q[2]?'S':'N'} ${q[1]}:${q[2]}</b></div>`).join('')}</div>`+warum(p.warum),'mitte')+(p.schon?'':`<p class="mitte"><span class="chip${p.rest>0?' rot':''}">${p.rest<=0?'Wieder fit':p.art==='schwer'?'Reha':'Noch '+nochSp(p.rest)}</span></p>`)+energie(K)+G('Weiter','kW'),0,BILDER.bild('bank',K)); weg('kW',()=>R.weiter(K)); }

/* ---------- Nach jedem Block: erst die Tabelle, dann die freien Tage ---------- */
function block(K){ const L=K.liga,c=L.check,zu=L.nr>=LW.spiele,pl=A.platz(L),teil='b'+L.jahr+'.'+L.nr;
 if(gesehen===teil){ const not=(L.zahl||[]).find(e=>/zu teuer|pleite/.test(e[0])),neu=L.wirkt&&L.wirkt.length?'<div class="folgen echo">'+L.wirkt.map(t=>`<span class="${/−/.test(t)?'minus':''}">${t.replace('Energie',BLITZ)}</span>`).join('')+'</div>':'';
  zeige(`<h2>${L.wahl>0?L.wahl+(L.wahl>1?' freie Tage':' freier Tag'):'Bereit'}</h2>`+energie(K)+(neu||'')+wahl(K)+(not?`<p class="mitte"><span class="chip rot">${not[0].replace(', Unterhalt zu teuer','').replace(', zu teuer','')}</span></p>`:'')+(L.wahl>0?'':G('Weiter','kW'))+(zu?drei(K):`<button class="leise schk" id="kE"><span>Einkaufen</span><i>${U.dollar(K.geld)}</i></button>`),0,ZUHAUSE.bild(K));
  wahlKlick(K,k=>{ k.liga.wirkt=null; block(k); }); if($('kW')) weg('kW',()=>{ echo=null; A.blockFertig(K); }); if(zu) dreiKlick(K); else weg('kE',()=>{ echo=null; L.wirkt=null; R.gd.laden(K); }); return; }
 zeige(`<h2>${zu?pl<=8?'Playoffs!':'Saison vorbei':'Platz '+pl}</h2>`+tabelle(K,T(L.team).conf,1)
  +(c.von!==c.nach?tip(`<div class="karte" style="border-color:${LW.form[c.nach]>LW.form[c.von]?'#5dff9b':'#ff5a4a'}"><b><span>${c.nach} ${pfeil(LW.form[c.nach]-LW.form[c.von])}</span></b></div>`,c.text):'')+NBAUI.zielErgebnis(K)+G('Weiter','kW')+drei(K),0,BILDER.bild('ansprache',K));
 klick('kW',()=>{ if(!zu||L.wahl>0){ gesehen=teil; block(K); } else { echo=null; A.blockFertig(K); sichern(); weiter(); } }); dreiKlick(K); }

/* ---------- Playoffs ---------- */
const punkte=(I,z)=>'<div class="pkte">'+Array.from({length:z},(_,i)=>`<i class="${i<I.s?'s':''}"></i>`).join('')+'<span style="width:14px"></span>'+Array.from({length:z},(_,i)=>`<i class="${i<I.n?'n':''}"></i>`).join('')+'</div>';
const baum=L=>{ const z=(a,b,x,y,fertig)=>`<div class="${a===L.team||b===L.team?'ich':''}"><span class="${fertig&&x<y?'raus':''}">${T(a).name}</span><b>${x}:${y}</b><span class="${fertig&&y<x?'raus':''}">${T(b).name}</span></div>`; let h=L.po.meister?'':'<h3>'+A.RUNDEN[L.po.runde-1]+'</h3><div class="serien">'+L.po.serien.map(q=>z(q.a,q.b,q.sa,q.sb)).join('')+'</div>'; (L.po.alt||[]).map((S,i)=>'<h3>'+A.RUNDEN[i]+'</h3><div class="serien">'+S.map(q=>z(...q,1)).join('')+'</div>').reverse().forEach(t=>{ h+=t; }); return h; };
const serienStand=(L,I)=>`<div class="stand"><span>${T(L.team).name}</span><b>${I.s}:${I.n}</b><span>${T(I.g).name}</span></div>`;
function po(K){ const L=K.liga,P=L.po,I=P.ich,t=T(I.g),z=LW.siege[P.runde-1],a=A.anpassung(K),p=R.plan(K),was=[p.milo?'Dein Mann: '+N.RIVALE.kurz:p.ex?'Dein altes Team':'',versK(K)].filter(Boolean).join(' · ');
 zeige(`<h2>${A.RUNDEN[P.runde-1]}</h2>`+tip(serienStand(L,I)+punkte(I,z),`Star: ${t.star.name.replace(/\.$/,'')}. ${t.text}`+baum(L),'mitte')+(was?`<p class="unter mitte">${was}</p>`:'')
  +(a?tip(`<div class="karte" style="border-color:var(--rot)"><b>Sie erwarten ${a.name}<i>${'●'.repeat(a.stufe)+'○'.repeat(3-a.stufe)}</i></b></div>`,a.text+(a.stud?' Du hast sie studiert, es trifft dich nur halb so hart.':'')):'')
  +energie(K)+wahl(K)+(L.wahl>0?'':G('Tip-Off','kW'))+drei(K),0,BILDER.bild('halle',K,P.runde===4?'finale':'')); wahlKlick(K,po); if($('kW')) weg('kW',()=>{ echo=null; R.start(K); }); dreiKlick(K); }
function serie(K){ const L=K.liga,P=L.po,I=P.ich,s=P.vorbei==='sieg',titel=s&&P.runde===4;
 zeige(`<h2>${titel?'Meister!':s?'Serie gewonnen':'Ausgeschieden'}</h2>`+serienStand(L,I)+G('Weiter','kW'),0,BILDER.bild(s?'feier':'aus',K,titel?'':'sieg')); if(titel&&ruf!==L.jahr){ ruf=L.jahr; Ton.jubel(1.4); Ton.perfekt(); SPIEL.rufe('Meister!',T(L.team).name,'#ffd23f'); } weg('kW',()=>A.serieFertig(K)); }

/* ---------- Saisonende ---------- */
function rueckblick(K){ const L=K.liga,C=A.chronik(K),s=C.saisons[C.saisons.length-1],best=s.liga.scorer[0],raus=(s.spons||[]).filter(q=>!q.ok);
 zeige(`<h2>${s.titel?'Meister':L.jahr+'. Saison'}</h2><p class="unter">${s.s}–${s.n}${s.titel?'':' · '+poText(s)}</p>`+schnitt3(s.sum)
  +`<div class="folgen"><span class="${s.plus<0?'minus':''}">Gesamt ${Math.floor(s.ges)} ${pfeil(s.plus)}</span><span class="${s.ziel.ok?'':'minus'}">Ziel ${s.ziel.ok?'geschafft':'verpasst'}</span>${raus.map(q=>`<span class="minus">${q.id} weg</span>`).join('')}</div>`+G('Weiter','kW')+drei(K)
  +`<details class="mehr"><summary>Details</summary><div class="warum"><b class="null">Ziel</b><span>${s.ziel.text}</span>${(s.spons||[]).map(q=>`<b class="${q.ok?'':'minus'}">${q.id}</b><span>${q.text} (${q.stand})</span>`).join('')}<b class="null">Meister</b><span>${T(s.liga.meister).name}</span>${best?`<b class="null">Topscorer</b><span>${esc(best[0])}, ${k1(best[2])}</span>`:''}${s.milo.g?`<b class="null">${N.RIVALE.kurz}</b><span>${k1(s.milo.pkt/s.milo.g)} Punkte</span>`:''}</div>`+warum(L.ende.warum)+(s.po&&s.po.sum.sp?'<h3>Playoffs</h3>'+schnitt3(s.po.sum):'')+baum(L)+'</details>',0,BILDER.bild(s.titel?'feier':'sommer',K)); weg('kW',()=>A.rueck(K)); dreiKlick(K); }

window.NBAUI={BLITZ,leer(){ echo=null; ruf=0; gesehen=''; }, // beim Wechsel des Spielstands
 angebot,vorsaison,nba,bericht,verletzt,pause,block,po,serie,rueckblick,seiteChronik,bilanz:K=>K.ende?K.ende.titel+' Titel':bil(K.liga),
 kurz(K){ const L=K.liga; return K.ende?(K.ende.stufe>1?R.ruhm.ENDEN[K.ende.art]:'Karriereende'): T(L.team).name+' · '+(K.sommer?'Sommer':L.po&&L.po.ich&&!L.fertig?'Playoffs':L.fertig?'Saisonende':Math.min(L.nr+1,LW.spiele)+'/'+LW.spiele); }};
}
