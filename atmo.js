'use strict';
/* Stimmung ohne Grafik: In welcher Halle wird gespielt, wie voll ist sie, wer trägt das Trikot, was steht auf den Schildern, wie groß ist das Spiel. Dazu Tages- und Jahreszeit für Freiplatz und Zuhause.
   Ändert nichts an Regeln oder Schwierigkeit. Gezeichnet wird in halle.js, buehne.js und zuhause.js. Die Schilder enthalten Überraschungen, nicht verraten. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, A=X.nba, T=A.team;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
/* ---------- Stellwerte ---------- */
const AT={
 ruhm:{ab:45,image:.55,rolle:{Bank:0,Starter:.14,Star:.3},titel:.06,mehr:.24}, // Bekanntheit 0..1: Image über ab, Rolle, je Titel und MVP
 voll:{grund:.5,ruhm:.32,team:.26,top:.14,po:.95,college:[.36,.4]},           // besetzte Plätze: Grundwert, dazu Bekanntheit, starker Gastgeber, Topspiel; mindestens in den Playoffs; College von, dazu
 mein:{heim:[.01,.02,.42],fern:[0,0,.13]},                                    // Anteil der Fans in Lukas' Trikot: Grundwert, dazu je Beliebtheit im Verein (K.klub.v, wechsel.js), davon ein Teil je Bekanntheit
 schild:{heim:7,fern:3,po:2,max:8}
};
/* Je Halle: Holz (0 Honig, 1 Ahorn, 2 Nussbaum, 3 Asche, 4 Kirsche), Muster (0 dunkle Dreierzone, 1 schlicht, 2 Dreierzone getönt, 3 Strahlen, 4 Schachbrett, 5 Schrägen), Licht (0 warm, 1 kühl, 2 dunkle Ränge, 3 hell, 4 Vereinsfarbe) */
const HALLEN={WAS:'121',UTA:'054',CHA:'142',BKN:'342',POR:'003',NOP:'430',TOR:'124',SAS:'310',SAC:'024',PHI:'103',PHX:'430',CHI:'021',DAL:'151',MEM:'311',ATL:'133',IND:'050',MIA:'224',MIL:'103',LAC:'341',DET:'012',GSW:'120',ORL:'254',MIN:'321',NYK:'002',LAL:'102',BOS:'043',CLE:'422',HOU:'154',DEN:'230',OKC:'151'};
const COL={BUTT:'000',GONZ:'011',DOOK:'122',KNZ:'053',VILL:'111',KENT:'104',NKAR:'023',MILL:'000'};
/* ---------- Spielort ---------- */
/* Heimspiel? Im Wechsel, die großen Tage daheim. Das Pokalfinale ist auf neutralem Boden, beim alten Verein wird immer auswärts gespielt. In den Playoffs hat das bessere Team ein Heimspiel mehr. */
function heim(K){ if(X.oly.an(K)) return true; if(!K.liga) return K.nr%2===0; const L=K.liga; if(L.po&&L.po.ich){ const I=L.po.ich,n=I.s+I.n,s=t=>L.st[t]?L.st[t][0]:0,erst=s(L.team)>=s(I.g); return (L.po.runde===4?[1,1,0,0,1]:[1,0,1])[n]?erst:!erst; }
 const p=L.plan[L.nr]; if(!p) return true; if(p.top==='Pokalfinale') return true; if(X.trade.istEx(K,p.g)) return false; if(/^(Auftakt|Weihnachten|Pokal)/.test(p.top||'')) return true; return (L.nr+L.jahr)%2===0; }
function ruhm(K){ if(!K.liga) return clamp((K.coach-40)/55,0,1)*.45; const R=AT.ruhm,C=K.chronik,Z=C.saisons.filter(s=>s.titel).length+C.saisons.filter(s=>s.ehren&&s.ehren.mvp).length; return clamp(Math.max(0,K.image-R.ab)/(100-R.ab)*R.image+(R.rolle[K.liga.rolle]||0)+Math.min(R.mehr,Z*R.titel),0,1); }
const teile=n=>{ const w=n.split(' '); return w.length>1?[w.slice(0,-1).join(' '),w[w.length-1]]:[n,n]; };
/* Schilder: [Text, Farbe, 1 = gehört zu Lukas] */
function schilder(K,h,n,po){ const s=K.spieler,L=K.liga,w=K.werte,nr='#'+s.num,name=s.name.toUpperCase(),ich=[[name,0],[nr,1],['♥ '+nr,2],['WOW!',3]],gast=[['DEFENSE!',4],['LAUT!',5]],R=[]; const vorn=[];
 const best=['nah','drei','ball','pass','def'].sort((a,b)=>w[b]-w[a])[0]; ich.push([{nah:'DUNK!',drei:'DREI!',ball:'TANZ!',pass:'PASS!',def:'BLOCK!'}[best],1]);
 if(L){ const v=L.spiele[L.spiele.length-1],m=X.ruhm.mvpPlatz(K),I=L.po&&L.po.ich,ex=X.trade.stimmung(K);
  if(L.tour){ vorn.push(['DANKE '+nr,2],['DANKE!',0]); } if(ex===1) return [['BUH!',4],['WARUM?',5],['BUH!',4],['PFUI!',5]].slice(0,n); if(ex===2) return [['DANKE #'+K.ex.num,2],['♥',2],['DEFENSE!',4],['DANKE!',0],['WEISST DU NOCH?',1],['LAUT!',5]].slice(0,n);
  if(h&&K.klub.v<.25&&L.jahr>1&&!po) return [['HI '+nr,1],gast[0],[K.image>=65?'ENDLICH!':'WER IST '+nr+'?',0],gast[1]].slice(0,Math.max(2,n)); // neu im Verein
  if(v&&v[5]>=30) vorn.push([v[5]+'!!!',3]); else if(v&&v[6]>=12) vorn.push([v[6]+' ASSISTS',3]);
  if(m&&m<=3) vorn.push(['MVP',0],['MVP!',1]); if(I&&I.s===A.LW.siege[L.po.runde-1]-1) vorn.push(['NOCH 1!',3]); if(I&&L.po.runde===4) vorn.push(['TITEL!',0]); }
 else if(!K.nr) vorn.push(['1. SPIEL!',3]);
 const P=[...vorn,...ich,...gast]; for(let i=0;i<n;i++) R.push(P[i%P.length]); return h?R:R.map((q,i)=>i%3===2?gast[i%2]:q); }
/* Alles für halle.js. o: {heim:1} zeigt immer die eigene Halle (Hauptmenü), {feier:1} die Meisterfeier */
function halle(K,o={}){ if(X.oly.an(K)) return X.oly.halle(K); if(o.feier){ const H=halle(K,{heim:1}),j=K.liga.jahr; return {...H,stufe:3,voll:1,gold:1,worte:['MEISTER'],titel:H.titel.includes(j)?H.titel:[...H.titel,j]}; } const r=ruhm(K),L=K.liga,ich=L?T(L.team):{...N.TEAM,id:'MILL',jersey:0xffc93c,shorts:0x2a1650,num:'#2a1650'};
 if(!L&&K.her) return {...leer(X.starts.team(K)),voll:0};
 if(!L){ const p=X.plan(K),h=o.heim||!p||heim(K),g=p&&{...N.COLLEGES[p.g],id:N.COLLEGES[p.g].kurz},t=h?ich:g,n=Math.round((h?3:1)+r*5); return {t,form:COL[t.id]||'000',college:1,heim:h?1:0,stufe:0,voll:clamp(AT.voll.college[0]+AT.voll.college[1]*r*1.6+(p&&p.g==='dook'?.3:0),0,1),mein:h?.05+r*.3:r*.1,mt:{jersey:ich.jersey,num:ich.num},nr:K.spieler.num,schild:schilder(K,h,n),worte:teile(t.name)}; }
 const da=!o.heim&&(L.po?L.po.ich&&!L.po.vorbei:L.nr<L.plan.length),p=da?X.plan(K):null,h=!da||heim(K),t=h?ich:T(p.g),top=p&&p.top||'',po=da&&L.po?L.po.runde:0,pok=/^Pokal/.test(top), stufe=po===4||top==='Pokalfinale'?3:po||pok?2:top?1:0;
 const V=AT.voll,st=clamp((L.r[t.id]-35)/40,0,1),voll=o.voll||clamp(Math.max(V.grund+V.ruhm*r+V.team*st+(top?V.top:0),stufe===3?1:stufe===2?V.po:0),0,1),M=AT.mein[h?'heim':'fern'],b=o.heim?0:X.trade.stimmung(K),v=K.klub.v,x=K.ex,G=X.we.WE.gast,dach=K.trikots[t.id];
 return {t,form:HALLEN[t.id]||'000',heim:h?1:0,stufe,voll,mein:b===1?0:b?G.mein:M[0]+v*(M[1]+M[2]*r),mt:b===2?{jersey:t.jersey,num:t.num}:{jersey:ich.jersey,num:ich.num},nr:b===2?x.num:K.spieler.num,schild:da||o.heim?schilder(K,h,b?b===2?6:4:Math.min(AT.schild.max,Math.round((h?1+AT.schild.heim*r*(.3+.7*v):AT.schild.fern*r)+(stufe>1?AT.schild.po:0))),po):[],
  worte:stufe>1?[top==='Pokalfinale'?'POKALFINALE':pok?'POKAL':po===4?'FINALE':'PLAYOFFS']:teile(t.name),gold:stufe===3?1:0,titel:K.chronik.saisons.filter(s=>s.titel&&s.team===t.id).map(s=>s.j),dach:dach?dach.num:null,name:K.spieler.name}; } // titel und dach hängen auch noch, wenn man längst woanders spielt
/* Gleiche Halle ohne Karrierezustand, für t aus namen.js */
const leer=t=>({t,form:HALLEN[t.id]||'000',heim:1,stufe:0,voll:.8,mein:0,schild:[],worte:teile(t.name)});
/* Auswärts: Die Halle hält zum Gegner, 0..1 so viele jubeln trotzdem für Lukas. null = daheim */
const fern=K=>{ if(!K) return null; if(X.oly.an(K)) return .5; const s=X.trade.stimmung(K); return s===1||heim(K)?null:s?X.we.WE.gast.jubel+.15*ruhm(K):clamp(.35+.5*ruhm(K),0,1); };
/* ---------- Tages- und Jahreszeit ---------- Uhrzeit vom Handy. Jahreszeit in der Karriere nach dem Spielplan, sonst nach dem Kalender. */
const SONNE={winter:[8,17],fruehling:[7,20],sommer:[6,21],herbst:[7,19]}; // Aufgang, Untergang
function jahr(K,d){ if(!K||K.ende) return ['winter','winter','fruehling','fruehling','fruehling','sommer','sommer','sommer','herbst','herbst','herbst','winter'][d.getMonth()]; const L=K.liga;
 if(!L) return K.nba?'sommer':K.nr<3?'herbst':K.nr<6?'winter':'fruehling'; if(K.sommer||K.kasse&&!L.los||['turnier','ausbau','rueckblick'].includes(K.phase)||L.fertig) return 'sommer'; if(L.po) return L.po.runde>2?'sommer':'fruehling'; return L.nr<5?'herbst':L.nr<13?'winter':'fruehling'; }
function zeit(K,d=new Date()){ const j=jahr(K,d),[a,u]=SONNE[j],h=d.getHours()+d.getMinutes()/60; return {jahr:j,tag:h<a||h>=u?'nacht':h<a+3?'morgen':h<u-3?'tag':'abend'}; }
X.atmo={AT,HALLEN,halle,leer,heim,ruhm,fern,zeit,jahr};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
