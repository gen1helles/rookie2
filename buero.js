'use strict';
/* Gespräch mit dem eigenen Manager (NBA), ohne Grafik: einen besseren Co-Star verlangen, selbst weg wollen oder zusammenhalten. Erweitert trade.js. Was die Manager sagen, steht in manager.js (Spoiler), auch die Ausgänge nicht verraten. Bildschirme: trade_ui.js, Phase buero.
   L.bu = {n: Gespräche, nr, sp: Spiel und Zahl der eigenen Spiele beim letzten Gespräch oder Vereinswechsel, an: Der Manager wartet auf eine Antwort, ja: Ab diesem Spiel versteht er deinen Ärger}.
   L.hilfe = {ab: Spiel der Forderung, chance, stand: offen, star, rolle, sporn oder nein, neu: Antwort noch nicht gezeigt, alt, name}: höchstens eine je Saison. L.sporn = 1: Der Co-Star spielt bis zum Saisonende stärker. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, N=node?require('./namen.js'):G.NAMEN, MA=node?require('./manager.js'):G.MANAGER, A=X.nba, H=X.trade;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- Stellwerte ---------- */
const BU={
 frust:{sp:5,note:7,nieder:3,max:2,bis:17,versteht:3},                // So viele eigene Spiele seit dem letzten Gespräch, Schnitt der Bewertung, Niederlagen; Gespräche je Saison; bis zu diesem Spiel; so viele Spiele lang versteht er deinen Ärger
 hilfe:{ab:3,bis:18,antwort:2,team:-3,satt:9},                         // Co-Star fordern: von diesem Spiel bis zu diesem, Antwort nach so vielen; Team; ab dieser Klasse gibt es keinen besseren
 chance:{basis:.42,form:.08,frust:.15,image:.002,Starter:-.1,Star:.05,stark:[8,-.12],min:.1,max:.8},
 typ:{titel:.15,fan:.1,traum:.05,poker:0,alt:-.05,rechner:-.1},
 besser:[1,3],                                                        // So viele Klassen besser ist der neue Co-Star
 nein:{rolle:.45,sporn:.35}, rolle:2, sporn:{kraft:4,quote:.04}, halten:{coach:3,team:4}};

/* ---------- Lage ---------- */
const eigene=L=>L.spiele.slice(L.bu?L.bu.sp:0).filter(q=>!q[10]).slice(-BU.frust.sp);
/* Du spielst gut, und ihr verliert trotzdem */
function frust(K){ const L=K.liga,Q=eigene(L),F=BU.frust; return Q.length>=F.sp&&L.rolle!=='Bank'&&Q.reduce((s,q)=>s+q[4],0)/Q.length>=F.note&&Q.filter(q=>q[1]<q[2]).length>=F.nieder; }
const lage=K=>{ const Q=eigene(K.liga); return {note:Q.reduce((s,q)=>s+q[4],0)/(Q.length||1),s:Q.filter(q=>q[1]>q[2]).length,n:Q.filter(q=>q[1]<q[2]).length}; };
const verstanden=K=>{ const B=K.liga.bu; return !!B&&(!!B.an||B.ja!=null&&K.liga.nr-B.ja<=BU.frust.versteht); };
const zeit=K=>{ const L=K.liga; return !K.ende&&!K.sommer&&!K.spiel&&!!L.los&&!L.po&&!L.fertig&&!H.schwer(L); };
const besser=K=>{ const L=K.liga,s=A.team(L.team).star.s,[a,b]=BU.besser; return A.IDS.filter(t=>{ const d=A.team(t).star.s-s; return t!==L.team&&t!==L.milo.team&&d>=a&&d<=b&&!X.st.neuBei(K,t)&&!X.er.fehlt(K,t); }); };
/* Darf man jetzt einen besseren Co-Star verlangen? */
const darf=K=>{ const L=K.liga,Q=BU.hilfe; return zeit(K)&&L.nr>=Q.ab&&L.nr<Q.bis&&L.rolle!=='Bank'&&!L.hilfe&&!H.offen(K)&&!X.er.fehlt(K,L.team)&&A.team(L.team).star.s<Q.satt&&besser(K).length>0; };
const offen=K=>{ const h=K.liga.hilfe; return !!h&&h.stand==='offen'; };
function chance(K){ const L=K.liga,Q=BU.chance; return clamp(Q.basis+(L.erw.n?A.leistung(L):0)*Q.form+(verstanden(K)||frust(K)?Q.frust:0)+(K.image-50)*Q.image+(Q[L.rolle]||0)+(A.team(L.team).star.s>=Q.stark[0]?Q.stark[1]:0)+BU.typ[X.hd.mgr(K,L.team).typ],Q.min,Q.max); }

/* ---------- Gespräch ---------- */
/* Wer selbst geht, braucht keinen neuen Co-Star mehr */
const zu=K=>{ const h=K.liga.hilfe; if(h){ if(h.stand==='offen') h.stand='zu'; h.neu=0; } };
const neuDa=K=>{ const L=K.liga; L.bu={n:L.bu?L.bu.n:0,nr:L.nr,sp:L.spiele.length}; };
const rede=(K,k)=>{ const Q=MA.BUERO[X.hd.mgr(K,K.liga.team).typ][k]; return Q[(K.liga.jahr+K.liga.nr)%Q.length]; };
function fordere(K){ const L=K.liga; if(!darf(K)) return false; L.hilfe={ab:L.nr,chance:chance(K),stand:'offen',neu:0,alt:A.team(L.team).star.name}; K.team=clamp(K.team+BU.hilfe.team,0,100); if(L.bu&&L.bu.an) erledigt(K); A.moment(K,'hilfe','Besseren Co-Star gefordert'); A.weiter(K); return true; }
function halte(K){ K.coach=clamp(K.coach+BU.halten.coach,0,100); K.team=clamp(K.team+BU.halten.team,0,100); erledigt(K); A.weiter(K); }
const erledigt=K=>{ const n=K.liga.bu?K.liga.bu.n:0; neuDa(K); Object.assign(K.liga.bu,{n:n+1,ja:K.liga.nr}); };
/* Trade gefordert: Das Gespräch ist damit vorbei */
const gegangen=K=>{ zu(K); if(K.liga.bu&&K.liga.bu.an) erledigt(K); };
function antworte(K){ const L=K.liga,h=L.hilfe,Q=besser(K),u=Math.random(); h.neu=1; h.name=A.team(L.team).star.name;
 if(L.nr<A.LW.spiele&&Q.length&&Math.random()<h.chance){ const b=pick(Q); h.stand='star'; h.von=b; delete L.sporn; X.st.tausch(K,L.team,b); h.name=A.team(L.team).star.name; A.moment(K,'costar','Neuer Co-Star: '+h.name); }
 else if(L.nr<A.LW.spiele&&u<BU.nein.rolle&&!X.gd.talentVon(K,L.team,1)){ const da=new Set(['a','b','c','d'].flatMap(i=>A.IDS.map(t=>X.lg.person(K,t+i).name)).concat(K.talente.map(t=>t.name))); do h.name=pick(N.VOR)+' '+pick(N.NACH); while(da.has(h.name)); h.stand='rolle'; X.hd.hole(K,h.name,L.team); L.r[L.team]=Math.min(X.st.SW.grenze[1],L.r[L.team]+BU.rolle); }
 else if(u<BU.nein.rolle+BU.nein.sporn&&L.nr<A.LW.spiele){ h.stand='sporn'; L.sporn=1; } else h.stand='nein'; if(h.stand!=='star'&&h.stand!=='rolle'){ L.bu=L.bu||{n:0,nr:L.nr,sp:L.spiele.length}; L.bu.ja=L.nr; } }
/* Fragt weiter() in nba.js vor einem Spiel. true = es gibt einen Bildschirm */
function schritt(K,frei){ const L=K.liga,h=L.hilfe,F=BU.frust; if(!L.los||L.po||L.fertig) return false; if(offen(K)&&L.nr>=h.ab+BU.hilfe.antwort) antworte(K); if(h&&h.neu){ K.phase='buero'; return true; }
 if(!frei) return false;
 if(!(L.bu&&L.bu.an)&&zeit(K)&&L.nr<=F.bis&&(L.bu?L.bu.n:0)<F.max&&!offen(K)&&!H.offen(K)&&(darf(K)||H.darf(K))&&frust(K)){ L.bu={n:0,nr:L.nr,sp:0,...L.bu,an:1}; } if(L.bu&&L.bu.an){ if(L.nr<A.LW.spiele&&zeit(K)){ K.phase='buero'; return true; } L.bu.an=0; } return false; }
function gelesen(K){ K.liga.hilfe.neu=0; A.weiter(K); }

X.bu={BU,frust,lage,verstanden,darf,offen,chance,neuDa,rede,fordere,halte,gegangen,schritt,gelesen};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
