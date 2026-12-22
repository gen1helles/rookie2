'use strict';
/* Markenzeichen und eigener Schuh (NBA), ohne Grafik.
   K.mz: schon gezeigte Markenzeichen {drei,ball,nah} und Aktionen {euro,step,float,lob,dreh}, Kennungen wie K.werte. Die Aktionen selbst stehen in sim.js (MZ).
   K.schuh = {marke,name,farbe,sohle,jahr,paare,verdient}: paare in Tausend, verdient in Tausend Dollar. Es gibt ihn einmal je Karriere, ab Image SH.image und einer All-Star-Wahl. Bildschirme: geld_ui.js. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, AB=(node?require('./sim.js').MZ:MZ).ab*100, {ab:MA}=node?require('./moves.js').MV:MV, A=X.nba;
/* ---------- Stellwerte ---------- */
const SH={image:80, paare:{basis:35,image:2.6,form:20,start:1.35,min:15}, jePaar:10, meilen:[500,1000,2500,5000], // Tausend Paare je Block: Grundwert, je Punkt Image über 50, je nach Form, im ersten Jahr; Dollar je Paar für dich; Marken für die Chronik
 trage:[150,500,1000,2000]};                                                                                    // ab so vielen verkauften Paaren trägt ihn noch einer im Spiel
const MARKEN={drei:['Logo-Dreier','Triff von weit hinter der Linie.'],ball:['Doppel-Crossover','Zweimal schnell die Richtung wechseln.'],nah:['Poster-Dunk','Zieh zum Korb, auch wenn einer im Weg steht.']};
/* Aktionen ab einem Wert (moves.js): Name, Anleitung, Wert aus K.werte, Bild (bilder.js mz) */
const AKTION={euro:['Eurostep','Zieh zum Korb und wirf, wenn einer im Weg steht.','nah','nah'],step:['Stepback','Zieh an, dann den Joystick weg vom Korb.','ball','ball'],float:['Floater','Wirf im Lauf aus der Zone.','mid','drei'],lob:['Alley-oop','Pass zu einem, der zum Korb läuft.','pass','nah'],dreh:['Spin Move','Wechsle die Richtung dicht vor dem Verteidiger.','ball','ball']};
const FARBEN=[0xff5a36,0xffd23f,0x3fc96a,0x2f62e0,0x8a4ad8,0xff8fc7,0x26242e,0xffffff], SOHLEN=[0xffffff,0x26242e,0xffd23f,0xff5a36,0x1cbcab];

/* ---------- Markenzeichen ---------- */
const kann=(K,k)=>k in MARKEN&&K.werte[k]>=AB, aktionen=K=>Object.keys(AKTION).filter(k=>K.werte[AKTION[k][2]]>=MA[k]*100), neue=K=>aktionen(K).filter(k=>!K.mz[k]), neu=K=>Object.keys(MARKEN).find(k=>kann(K,k)&&!K.mz[k])||neue(K)[0]||null;
function gezeigt(K){ const k=neu(K); if(k in AKTION) for(const q of neue(K)) K.mz[q]=K.liga.jahr; else if(k){ K.mz[k]=K.liga.jahr; A.moment(K,'marke','Markenzeichen: '+MARKEN[k][0]); } A.weiter(K); }

/* ---------- Eigener Schuh ---------- */
const stern=K=>X.ruhm.pokale(K).as>0, bereit=K=>!K.schuh&&K.image>=SH.image&&stern(K), marke=K=>K.spons.some(s=>s.id==='Abidas')?'Abidas':'Nikey', vor=K=>K.spieler.name.trim().split(/\s+/)[0]+' 1';
function baue(K,farbe,sohle){ if(!bereit(K)) return; K.schuh={marke:marke(K),name:vor(K),farbe,sohle,jahr:K.liga.jahr,paare:0,verdient:0}; A.moment(K,'schuh','Eigener Schuh bei '+K.schuh.marke+': '+K.schuh.name); X.gd.trage(K,'sig'); A.weiter(K); }
/* Nach jedem Block */
function zahltag(K){ const s=K.schuh,P=SH.paare; if(!s) return; const n=Math.max(P.min,Math.round((P.basis+(K.image-50)*P.image+A.leistung(K.liga)*P.form)*(s.jahr===K.liga.jahr?P.start:1)*(.85+Math.random()*.3))), v=s.paare; s.paare+=n; s.verdient+=n*SH.jePaar; K.geld+=n*SH.jePaar;
 const m=SH.meilen.filter(q=>v<q&&s.paare>=q).pop(); if(m) A.moment(K,'schuh',(m<1000?m+'.000':String(m/1000).replace('.',',')+(m===1000?' Million':' Millionen'))+' Paar '+s.name+' verkauft'); }
const paare=K=>{ const n=K.schuh.paare; return n>=1000?(n/1000).toFixed(1).replace('.',',')+' Mio.':n?n+'.000':'0'; };
function traeger(K){ const s=K.schuh,F={A:{},B:{}}; if(!s) return F; const n=SH.trage.filter(q=>s.paare>=q).length,L=K.liga,t=L.nr*3+L.jahr,look={shoe:s.farbe,sohle:s.sohle}; for(let i=0;i<n;i++) F[i%2?'B':'A'][1+(t+i*2)%4]=look; if(n>2&&K.milo>=10) F.B[0]=look; return F; }
/* Stände bis 0.14: Was schon freigeschaltet ist, wird nicht mehr geübt (K.ueb fehlt dort) */
function lade(K){ if(!K.mz) K.mz={}; else if(!K.ueb) for(const k of [...aktionen(K),...Object.keys(MARKEN).filter(k=>kann(K,k))]) K.mz[k]=K.mz[k]||1; K.ueb=1; if(K.schuh===undefined) K.schuh=null; }
X.sh={SH,ab:k=>k in AKTION?Math.round(MA[k]*100):Math.round(AB),MARKEN,AKTION,aktionen,neue,FARBEN,SOHLEN,kann,neu,gezeigt,bereit,stern,marke,vor,baue,zahltag,paare,traeger,lade};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
