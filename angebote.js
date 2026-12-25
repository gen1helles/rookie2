'use strict';
/* Angebote und Schuhkarton (NBA), ohne Grafik. Erweitert geld.js.
   L.ang: die zwei Angebote dieser Pause [{id, preis, sache?, wert?, schuh?}], sie gelten nur bis zum nächsten Spiel. L.angWar: in dieser Saison schon gezeigt. Gekauft wird über K.kasse (q.ang), gewirkt wird in wirke().
   K.besitz.karton: gezogene Schuhe (N.KARTON). L.karton: Pause, in der schon einer geöffnet wurde. L.koch: Block mit Privatkoch. K.anteil: Geld im Burgerladen. Beträge in Tausend Dollar. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, A=X.nba, M=X.gd;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)], misch=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
/* ---------- Stellwerte ---------- */
const AW={
 n:2, faktor:[8000,.6,5], rund:50,                 // Angebote je Pause; Preise gelten bei diesem Jahresgehalt, darunter und darüber höchstens so viel weniger / mehr
 koch:3, anteil:[.55,2.2], rabatt:.7, wert:.8,     // Energie je Spiel; Chance und Auszahlung des Burgerladens; Preis im Ausverkauf; Zuwachs beim Wurftrainer
 karton:{preis:250,stufe:[.58,.28,.11,.03],zettel:5}}; // Preis; Chance je Stufe; nach so vielen Kartons
const KSTUFE=['Normal','Selten','Episch','Legendär'];
/* [Kennung, Name, Grundpreis (negativ = du bekommst Geld), Folgen {en,coach,team,image}, wann (sonst immer)] */
const LISTE=[
 ['kaelte','Tag in der Kältekammer',300,{en:25},(K,L)=>L.los&&L.en<75],
 ['berge','Drei Tage in den Bergen',600,{en:40,image:-2},(K,L)=>L.los&&L.en<60],
 ['camp','Basketball-Camp für Kinder',400,{image:3},K=>K.image<90],
 ['kart','Kartbahn mit dem Team',300,{team:6},K=>K.team<90],
 ['taktik','Essen mit dem Coach',300,{coach:5},K=>K.coach<90],
 ['wurf','Stunde beim Wurftrainer',600,{},(K,L)=>!X.ruhm.erfahren(L)],
 ['koch','Privatkoch für einen Block',500,{},(K,L)=>L.los],
 ['burger','Anteil am Burgerladen',800,{},(K,L)=>!K.anteil&&(L.los?L.nr<15:1)],
 ['dreh','Werbedreh bis Mitternacht',-700,{en:-15},(K,L)=>L.los&&L.en>=45],
 ['paris','Showspiel in Paris',-1100,{image:2,en:-25},(K,L)=>L.los&&L.en>=60],
 ['podcast','Ehrlicher Podcast',0,{image:4,coach:-3},K=>K.image<90&&K.coach>20],
 ['court','Neuer Court für deine Schule',1500,{image:4,team:3},K=>K.image<88],
 ['party','Party für die Fans',700,{image:3,en:-10},(K,L)=>K.image<90&&L.en>=40],
 ['rabatt','',0,{},K=>!!rabatt(K)],
 ['paar','',900,{},K=>!!paar(K)]];
const eintrag=id=>LISTE.find(q=>q[0]===id);
const faktor=K=>clamp(K.vertrag.gehalt/AW.faktor[0],AW.faktor[1],AW.faktor[2]), preis=(K,b)=>Math.sign(b)*Math.max(b?AW.rund:0,Math.round(Math.abs(b)*faktor(K)/AW.rund)*AW.rund);
/* Ausverkauf: etwas Großes, das man noch nicht hat und sich leisten kann. */
function rabatt(K){ const Q=['wohnen','auto','extra'].flatMap(art=>(art==='extra'&&K.liga.jahr<2?[]:M.GROSS[art]).filter(s=>s[2]&&!M.hat(K,art,s[0])&&!(art==='extra'&&M.nebenbei(s[0]))&&s[2]*AW.rabatt<=K.geld).map(s=>[art,s[0]])); return Q.length?pick(Q):null; }
const uebrig=(K,st)=>N.KARTON.filter(k=>!K.besitz.karton.includes(k[0])&&(st==null?k[1]<4:k[1]===st)), paar=K=>{ const Q=uebrig(K,2); return Q.length?pick(Q)[0]:null; };
/* Zwei neue Angebote. Mindestens eins davon ist bezahlbar, wenn es eins gibt. */
function neu(K){ const L=K.liga,war=L.angWar=L.angWar||[],geht=LISTE.filter(q=>!q[4]||q[4](K,L)),frisch=geht.filter(q=>!war.includes(q[0])),Q=misch(frisch.length<AW.n?geht:frisch).map(q=>{ const o={id:q[0],preis:preis(K,q[2])}; if(q[0]==='rabatt'){ o.sache=rabatt(K); o.preis=Math.round(M.sache(...o.sache)[2]*AW.rabatt); } if(q[0]==='paar') o.schuh=paar(K); if(q[0]==='wurf') o.wert=A.fokusse(K)[0]; return o; });
 Q.sort((a,b)=>(a.preis>K.geld)-(b.preis>K.geld)); L.ang=Q.slice(0,AW.n); war.push(...L.ang.map(o=>o.id)); }
const name=o=>o.sache?M.sache(...o.sache)[1]:o.schuh?N.KARTON.find(k=>k[0]===o.schuh)[2]:eintrag(o.id)[1];
/* Was es bringt: [Kennung, Betrag] für die Anzeige, sonst ein kurzer Text */
const folgen=o=>Object.entries(eintrag(o.id)[3]), text=(K,o)=>o.sache?'−'+Math.round((1-AW.rabatt)*100)+' %':o.schuh?'Einzelpaar':o.wert?X.WERTE.find(q=>q[0]===o.wert)[1]+' +'+String(AW.wert).replace('.',','):o.id==='koch'?'+'+AW.koch+' Energie je Spiel':o.id==='burger'?'Doppelt zurück oder weg':'';
/* Beim Bezahlen (kasseFertig): plus(k, Betrag, Name) ändert Coach, Team und Image und merkt es für die Anzeige */
function wirke(K,o,plus,F){ const L=K.liga; for(const [k,d] of folgen(o)) if(k==='en'){ const a=L.en; L.en=clamp(a+d,0,100); if(L.en!==a) F.push('Energie '+(d>0?'+':'−')+Math.abs(Math.round(L.en-a))); } else plus(k,d,{coach:'Coach',team:'Team',image:'Image'}[k]);
 if(o.wert){ const [,a,b]=X.plusWert(K,o.wert,Math.min(AW.wert,A.luft(K,o.wert))); if(b>a) F.push(text(K,{...o}).replace(/\+.*/,'+'+(b-a).toFixed(1).replace('.',','))); } if(o.id==='koch'){ L.koch=L.block+1; F.push('Energie +'+AW.koch+' je Spiel'); } if(o.id==='burger') K.anteil={geld:o.preis}; if(o.schuh){ K.besitz.karton.push(o.schuh); M.trage(K,o.schuh); } L.ang=(L.ang||[]).filter(q=>q.id!==o.id); }
/* Der Burgerladen rechnet nach dem nächsten Block ab */
function zahltag(K,E){ const a=K.anteil; if(!a) return; K.anteil=null; const ok=Math.random()<AW.anteil[0],g=ok?Math.round(a.geld*AW.anteil[1]/AW.rund)*AW.rund:0; K.geld+=g; E.push([ok?'Burgerladen':'Burgerladen ist pleite',g]); M.melde(K,{a:'ausgang',ok:ok?1:0,geld:g,ein:a.geld}); }
const kochEn=K=>K.liga.koch===K.liga.block&&K.liga.koch!=null?AW.koch:0;

/* ---------- Schuhkarton ---------- nur Aussehen, nur Spielgeld, nie doppelt, höchstens einer je Block */
const pause=L=>L.los&&Math.floor(L.nr/A.LW.block)*A.LW.block||'s', kartonDa=K=>K.liga.karton!==pause(K.liga)&&uebrig(K).length>0;
function karton(K){ const B=K.besitz,L=K.liga; if(!kartonDa(K)||M.frei(K)<AW.karton.preis) return null; K.geld-=AW.karton.preis; L.karton=pause(L); let z;
 if(B.karton.length>=AW.karton.zettel&&!B.karton.includes('kz')) z=N.KARTON.find(k=>k[0]==='kz');
 else { let u=Math.random(),st=AW.karton.stufe.findIndex(p=>(u-=p)<0); if(st<0) st=0; for(const s of [st,st-1,st-2,st-3,st+1,st+2,st+3]){ const Q=uebrig(K,s); if(Q.length){ z=pick(Q); break; } } }
 B.karton.push(z[0]); if(z[1]===3) A.moment(K,'schuh','Legendärer Schuh: '+z[2]); return {id:z[0],stufe:Math.min(3,z[1]),name:z[2],farbe:z[3]??B.shoe0,sohle:z[4],zettel:z[0]==='kz'?1:0}; }

X.an={AW,LISTE,KSTUFE,neu,name,folgen,text,wirke,zahltag,kochEn,kartonDa,karton,uebrig};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
