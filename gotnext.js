'use strict';
/* Platzhirsch (intern gotnext): Regeln und Ablauf ohne Grafik, Bildschirme in gotnext_ui.js, die Mannschaften denken in klug.js, klugdef.js, gedaechtnis.js.
   Stand (Vorschau): drei Spiele, dazwischen der Tausch eines Mitspielers.
   G = {v, typ, nr, st (typ, crew, spiel, sieg, aus, ende), w (Werte von Lukas 0..100), team [2 Mitspieler], erg, m, g, side, ft, foul, lauf {a,b}, anks, mem {a,b}}
   Spieler = {name, eig, w (Werte 0..100), look}. Reihenfolge einer Crew: Star, zweiter Mann, Schwachpunkt. */
(S=>{
const {leerMem,STILE,clamp}=S;
const KEYS=['lay','mid','drei','drib','pas','def','reb','ath'];
const GW={ziel:15,letztes:21,matchball:3, // Game Point ab ziel - matchball
 rolle:[7,2,-9], stark:7, mates:3, // Abstand zum Schnitt der Crew; ab so viel Vorsprung kommt der Star mit; Denkstufe der eigenen Mitspieler
 spiele:[{id:'beton',st:1,schnitt:48},{id:'gleis',st:3,schnitt:58},{id:'deuce',st:5,schnitt:66}]};
const TYP={shooter:{name:'Shooter',w:[56,68,72,62,56,60,48,58]},slasher:{name:'Slasher',w:[72,56,48,68,56,58,52,70]},playmaker:{name:'Playmaker',w:[58,60,56,70,74,60,48,54]}};
const EIG={ecke:'Corner Shooter',screener:'Screener',turm:'Rim Protector',brett:'Board Man',dieb:'Ballhawk'};
const L=(skin,hair,hairCol,shoe,num,m={})=>({skin,hair,hairCol,shoe,num,...m}), P=(name,eig,form,look)=>({name,eig,form,look});
/* form = Abweichung vom Schnitt je Wert, wird auf Summe 0 gebracht. Reihenfolge KEYS */
const START=[{name:'Benny',eig:'ecke',w:[42,46,60,42,44,40,42,44],look:L(0xf0c19a,'dutt',0xb5532a,0xffffff,'12')},{name:'Otis',eig:'brett',w:[48,40,38,40,42,48,60,44],look:L(0x7d4c31,'glatze',0x241a1a,0x1cbcab,'44')}];
const CREWS={
 beton:{name:'Concrete Kings',kurz:'Kings',stil:'wall',wort:'The Wall',farbe:{jersey:0x8b93a3,shorts:0x3a3f4d,num:'#1f1c4d'},leute:[P('Big Slab','turm',[6,-6,-10,-6,-4,10,10,0],L(0x7d4c31,'glatze',0x241a1a,0xffffff,'50')),P('Mason','brett',[2,2,-4,-2,2,4,4,-2],L(0xc98658,'band',0x241a1a,0xffd23f,'31')),P('Pebble','ecke',[-4,4,10,0,2,-4,-6,-2],L(0xf0c19a,'zopf',0x7a3b20,0x1cbcab,'5'))]},
 gleis:{name:'Track 9',kurz:'Track 9',stil:'trappers',wort:'Trappers',farbe:{jersey:0x7a3fc0,shorts:0x2a1650,num:'#ffffff'},leute:[P('Jinx','dieb',[2,2,2,8,4,6,-12,8],L(0xe0aa7d,'iro',0xd9a441,0xffffff,'9')),P('Dex','screener',[4,0,-4,-2,0,4,4,2],L(0x8a5638,'afro',0x241a1a,0xff5a36,'19')),P('Shorty','ecke',[-4,2,8,6,4,-4,-10,2],L(0xf0c19a,'dutt',0x241a1a,0xffd23f,'99'))]},
 deuce:{name:'Deuce & Friends',kurz:'Deuce',stil:'oneman',wort:'One-Man Show',farbe:{jersey:0x26242e,shorts:0xd8263a,num:'#ffd23f',rand:0xd8263a},leute:[P('Deuce','dieb',[6,6,4,10,-6,-4,-10,4],L(0xc98658,'zopf',0x241a1a,0xd8263a,'2',{sleeve:0xd8263a})),P('Rico','screener',[2,-2,-2,-4,2,2,4,0],L(0xe0aa7d,'band',0x7a3b20,0xffffff,'14')),P('Lou','brett',[2,-6,-6,-4,2,4,10,-2],L(0x7d4c31,'afro',0x241a1a,0x1cbcab,'33'))]}};
const W=L=>Object.fromEntries(KEYS.map((k,i)=>[k,Math.round(clamp(L[i],20,99))])), bar=w=>({wurf:Math.round((w.mid+w.drei)/2),angriff:Math.round((w.lay+w.drib+w.pas+w.ath)/4),abwehr:Math.round((w.def+w.reb+w.ath)/3)}), gesamt=w=>{ const b=bar(w); return Math.round((b.wurf+b.angriff+b.abwehr)/3); }, schnitt=w=>KEYS.reduce((a,k)=>a+w[k],0)/KEYS.length;
/* Crew in der Stärke eines Spiels */
function crew(nr){ const s=GW.spiele[nr],c=CREWS[s.id]; return {...c,id:s.id,st:s.st,schnitt:s.schnitt,leute:c.leute.map((p,i)=>{ const f=p.form.reduce((a,b)=>a+b,0)/8; return {name:p.name,eig:p.eig,star:i===0?1:0,look:p.look,w:W(p.form.map(x=>s.schnitt+GW.rolle[i]+x-f))}; })}; }
const neu=()=>({v:1,st:'typ',nr:0,typ:'',w:null,team:START.map(p=>({name:p.name,eig:p.eig,look:p.look,w:W(p.w)})),erg:[],m:0,g:0,side:'off',ft:0,foul:{off:0,def:0}});
const lade=t=>{ try{ const G=JSON.parse(t); return G&&G.v===1&&GW.spiele[G.nr]?G:null; }catch(e){ return null; } };
function waehle(G,typ){ G.typ=typ; G.w=W(TYP[typ].w); G.st='crew'; }
const ziel=G=>G.nr===GW.spiele.length-1?GW.letztes:GW.ziel;
/* Jede Crew sieht Lukas zum ersten Mal: Das Gedächtnis beginnt mit jedem Spiel neu */
function los(G){ Object.assign(G,{st:'spiel',m:0,g:0,side:'off',ft:0,foul:{off:0,def:0},lauf:{a:0,b:0},anks:0,mem:{a:leerMem(),b:leerMem()},z:{t:0,a:0,b:0,ruf:0,w:{},x:[0,0,0,0,0]}}); } // z = Zählung für die Testdaten
const z100=w=>Object.fromEntries(KEYS.map(k=>[k,w[k]/100])), wer=p=>({...z100(p.w),eig:p.eig});
/* Alles für new Sim (gn siehe klug.js) */
function params(G,zeig){ const c=crew(G.nr),w=z100(G.w); return {ort:'frei',n:3,fluss:!G.ft,lvl:c.schnitt/100,anks:G.anks,knick:1,gn:{A:[w,...G.team.map(wer)],B:c.leute.map(wer),st:{a:GW.mates,b:c.st},stil:{a:'mann',b:c.stil},mem:G.mem,auto:0,lage:{m:G.m,g:G.g,ziel:ziel(G),lauf:{...G.lauf}},...(zeig?{zeig:1}:{})},st:{lay:w.lay,mid:w.mid,drei:w.drei,drib:w.drib,speed:w.ath,pas:w.pas,def:w.def,reb:w.reb}}; }
function korb(G,wir,pts){ G[wir?'m':'g']+=pts; G.lauf[wir?'a':'b']+=pts; G.lauf[wir?'b':'a']=0; return pts; }
const vorbei=G=>G.m>=ziel(G)||G.g>=ziel(G), matchball=G=>Math.max(G.m,G.g)>=ziel(G)-GW.matchball;
/* Nach einem Angriff: o = sim.over, side = wer zuletzt angegriffen hat (off = wir). Foul beim Wurf und jedes Reach-In ab dem 4. gibt einen Freiwurf */
function weiter(G,o,side,foul,bonus,mem){ const reach=o.why==='foul'&&!o.ft; if(mem) G.mem=mem; G.foul={...foul}; G.ft=o.ft||reach&&foul[side]>=bonus?1:0; G.side=G.ft||reach?side:side==='off'?'def':'off'; if(vorbei(G)){ const sieg=G.m>G.g; G.erg.push([G.nr,G.m,G.g]); G.ft=0; G.st=!sieg?'aus':G.nr===GW.spiele.length-1?'ende':'sieg'; } return G.st!=='spiel'; }
/* Wer sich nach einem Sieg anschließt: der zweite Mann, bei klarem Sieg der Star. Ein neuer Star ersetzt den alten */
function neuer(G){ const c=crew(G.nr); return {...c.leute[G.m-G.g>=GW.stark?0:1]}; }
const tauschbar=(G,i)=>{ const n=neuer(G),s=G.team.findIndex(p=>p.star); return !n.star||s<0||s===i; };
function tausche(G,i){ if(i>=0&&tauschbar(G,i)) G.team[i]=neuer(G); G.nr++; G.st='crew'; }
const nochmal=G=>{ G.st='crew'; };
const NAME='Platzhirsch'; // steht nur hier, intern heißt der Modus weiter gotnext / gn
const X={GOTNEXT:{NAME,GW,TYP,EIG,CREWS,START,KEYS,bar,gesamt,schnitt,crew,neu,lade,waehle,ziel,los,params,korb,vorbei,matchball,weiter,neuer,tauschbar,tausche,nochmal}};
if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})(typeof module!=='undefined'?require('./gegner.js'):{leerMem,STILE,clamp});
