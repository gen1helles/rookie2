'use strict';
/* Jubelgesten, nur Bild. Jede setzt die Ziele der Hände (g[0] links, g[1] rechts; rechts, hoch, vor) zur Zeit t seit Beginn. by: wie hoch der Körper gerade ist.
   tief: in die Knie, blick: dreht sich zur Kamera, neig: seitlich kippen, beug: nach vorn beugen, kopf: nicken (- = nach oben), schuettel: Kopf drehen. „arme“ (Arme hoch, hüpfen) steht in figuren.js. */
const GESTEN={
 klatsch:{h(g,t,by){ const z=Math.abs(Math.sin(t*10))*.24; g[0].set(-.05-z,1.32+by,.42); g[1].set(.05+z,1.32+by,.42); }},
 faust:{blick:1,tief:t=>.05+.06*Math.abs(Math.sin(t*6)),h(g,t,by){ const q=Math.abs(Math.sin(t*6)); g[1].set(.34,1.12+.5*q+by,.36-.12*q); g[0].set(-.4,.92+by,.16); }},
 muskeln:{blick:1,tief:t=>.08+.03*Math.sin(t*8),h(g,t,by){ const p=.05*Math.sin(t*8); for(let i=0;i<2;i++) g[i].set((i?1:-1)*(.46-p),1.64+p+by,.1); }},
 bogen:{blick:1,tief:()=>.06,h(g,t,by){ const u=t%1.5,z=clamp((u-.1)/.55,0,1),los=u>.85; g[0].set(-.84,1.4+by,.14); g[1].set(los?.62:lerp(-.5,.3,z*z*(3-2*z)),(los?1.62:1.44)+by,los?-.06:.16); }},
 fluegel:{blick:1,tief:()=>.06,neig:t=>Math.sin(t*3.2)*.3,h(g,t,by){ g[0].set(-.86,1.36+by,-.04); g[1].set(.86,1.36+by,-.04); }},
 schulter:{blick:1,h(g,t,by){ g[1].set(-.24+.12*Math.sin(t*13),1.4+by,.26); g[0].set(-.36,.86+by,.1); }},
 ohr:{blick:1,tief:()=>.07,neig:()=>-.14,h(g,t,by){ g[1].set(.33,1.6+by,.1); g[0].set(-.6,1.05+.06*Math.sin(t*7)+by,.2); }},
 leise:{blick:1,h(g,t,by){ g[1].set(.03,1.5+by,.36); g[0].set(-.36,.86+by,.08); }},
 wink:{h(g,t,by){ g[1].set(.3+.16*Math.sin(t*15),1.78+by,.12); g[0].set(-.42,1.05+by,.2); }}, // Handtuch schwenken (film.js)
 ruf:{h(g,t,by){ g[1].set(.13,1.38+by,.36); g[0].set(-.13,1.36+by,.36); }}, // Hände als Trichter
 karte:{blick:1,h(g,t,by){ g[1].set(.4,.98+by,.14); g[0].set(-.33,.84+by,.1); }}, // nur für Bilder der eigenen Figur (karte_ui.js): Ball unter dem Arm
 /* Enttäuscht, wütend, unschuldig */
 kopfH:{blick:1,tief:()=>.05,kopf:-.12,h(g,t,by){ g[0].set(-.24,1.74+by,-.03); g[1].set(.24,1.74+by,-.03); }}, // Hände über dem Kopf zusammen
 huefte:{blick:1,kopf:.2,schuettel:t=>t<1.3?.4*Math.sin(t*7):0,h(g,t,by){ g[0].set(-.34,.86+by,-.02); g[1].set(.34,.86+by,-.02); }},
 knie:{tief:()=>.17,beug:.34,kopf:.1,h(g,t,by){ g[0].set(-.2,.6,.42); g[1].set(.2,.6,.42); }},
 aerger:{blick:1,tief:t=>t<.5?.14*Math.sin(clamp(t/.5,0,1)*Math.PI):.03,h(g,t,by){ const q=clamp(t/.16,0,1)-clamp((t-.2)/.14,0,1)*1.5; g[1].set(.34,1.05+.5*q+by,.36); g[0].set(-.34,1.02+.3*q+by,.3); }}, // schlägt durch die Luft nach unten
 unschuld:{blick:1,tief:()=>.04,neig:()=>.05,schuettel:t=>.32*Math.sin(t*6),h(g,t,by){ const z=.05*Math.sin(t*6); g[0].set(-.6,1.16+z+by,.3); g[1].set(.6,1.16+z+by,.3); }}, // „Ich hab nichts gemacht“
 meld:{blick:1,kopf:.1,h(g,t,by){ g[1].set(.24,1.95+by,.02); g[0].set(-.34,.86+by,.06); }}, // Hand hoch: Das war ich
 /* Stolz */
 finger:{blick:1,tief:()=>.04,schuettel:t=>.22*Math.sin(t*9),h(g,t,by){ g[1].set(.34+.13*Math.sin(t*10),1.62+by,.34); g[0].set(-.34,.88+by,0); }}, // „Nicht mit mir“
 brust:{blick:1,tief:t=>.05+.03*Math.abs(Math.sin(t*7)),h(g,t,by){ const z=Math.abs(Math.sin(t*7)); g[1].set(.06+.24*z,1.2+.06*z+by,.28+.14*z); g[0].set(-.4,1.02+by,.14); }}, // klopft sich auf die Brust
 himmel:{blick:1,kopf:-.2,h(g,t,by){ g[0].set(-.42,1.9+by,.04); g[1].set(.42,1.9+by,.04); }},
 arm:{blick:1,tief:()=>.07,h(g,t,by){ const z=.05*Math.sin(t*9); g[1].set(.48-z,1.6+z+by,.1); g[0].set(.28,1.2+by,.26); }}, // ein Arm angespannt, der andere zeigt darauf
 klein:{blick:1,tief:()=>.16,h(g,t,by){ g[1].set(.46,.5+.05*Math.sin(t*9),.38); g[0].set(-.36,.92+by,.1); }},
 /* Crews im Platzhirsch: So stellen sie sich vor (einlauf.js), manchmal auch nach einem Korb */
 regen:{blick:1,h(g,t,by){ for(let i=0;i<2;i++){ const u=(t*1.1+i*.5)%1; g[i].set((i?1:-1)*(.34+.05*Math.sin(t*22+i)),1.86-.72*u+by,.3); } }}, // Regen mit den Fingern
 telefon:{blick:1,neig:()=>-.1,h(g,t,by){ g[1].set(.31,1.52+by,.1); g[0].set(-.5,1.36+.05*Math.sin(t*5)+by,.4); }}, // telefoniert und zeigt in die Ferne
 ausguck:{blick:1,schuettel:t=>.55*Math.sin(t*2.2),h(g,t,by){ g[1].set(.12,1.68+by,.33); g[0].set(-.36,.88+by,-.02); }},
 seil:{blick:1,tief:()=>.12,beug:.08,h(g,t,by){ for(let i=0;i<2;i++){ const u=(t*1.25+i*.5)%1; g[i].set((i?1:-1)*.1,1.08+.1*u+by,.6-.5*u); } }}, // zieht ein Seil ein
 lenkrad:{blick:1,tief:()=>.1,neig:t=>.16*Math.sin(t*3.4),h(g,t,by){ const w=Math.sin(t*3.4)*.9; for(let i=0;i<2;i++){ const a=w+(i?0:Math.PI); g[i].set(Math.cos(a)*.24,1.16+Math.sin(a)*.24+by,.46); } }},
 sprint:{blick:1,tief:t=>.06+.05*Math.abs(Math.sin(t*15)),h(g,t,by){ const z=Math.sin(t*15)*.34; g[0].set(-.3,1.08+z*.3+by,.12+z); g[1].set(.3,1.08-z*.3+by,.12-z); }},
 kreuz:{blick:1,h(g,t,by){ g[0].set(.17,1.13+by,.27); g[1].set(-.17,1.2+by,.3); }}, // Arme verschränkt
 schranke:{blick:1,tief:()=>.04,h(g,t,by){ const u=clamp((t%1.6)/.4,0,1),q=u*u*(3-2*u); g[0].set(-.2+.14*q,1.86-.62*q+by,.12+.42*q); g[1].set(.2-.14*q,1.8-.44*q+by,.12+.42*q); }}, // Die Schranke geht zu
 halt:{blick:1,tief:()=>.06,schuettel:t=>.16*Math.sin(t*7),h(g,t,by){ const q=.05*Math.sin(t*9); g[1].set(.12,1.36+by,.58+q); g[0].set(-.36,.88+by,-.02); }},
 geben:{blick:1,tief:()=>.05,h(g,t,by){ const u=(t*3.4)%1; g[0].set(-.1,1.08+by,.32); g[1].set(-.04+.56*u,1.12+.12*u+by,.34+.18*u); }}, // teilt Karten aus
 zauber:{blick:1,neig:t=>.08*Math.sin(t*3),h(g,t,by){ for(let i=0;i<2;i++){ const a=t*5+i*Math.PI; g[i].set((i?1:-1)*(.34+.12*Math.cos(a)),1.3+.18*Math.sin(a)+by,.42); } }},
 uhr:{blick:1,kopf:.1,h(g,t,by){ const z=Math.max(0,Math.sin(t*11)); g[0].set(-.02,1.14+by,.34); g[1].set(.1,1.22+.1*z+by,.38+.03*z); }}, // tippt auf die Uhr
 salut:{blick:1,h(g,t,by){ const q=clamp(t/.14,0,1)*(1-clamp((t-1.7)/.18,0,1)); g[1].set(.36-.12*q,.86+.76*q+by,.06+.1*q); g[0].set(-.33,.84+by,0); }},
 krone:{blick:1,tief:()=>.02,h(g,t,by){ const q=clamp((t-.3)/.7,0,1),z=q*q*(3-2*q); for(let i=0;i<2;i++) g[i].set((i?1:-1)*(.2+.02*z),1.96-.28*z+by,.1); }}, // setzt sich die Krone auf
 diener:{beug:.62,kopf:.2,h(g,t,by){ g[1].set(-.02,1.02,.34); g[0].set(-.3,.9,-.26); }},
 schere:{blick:1,neig:()=>-.08,h(g,t,by){ const z=Math.max(0,Math.sin(t*16)); g[1].set(.3-.05*z,1.5+.05*Math.sin(t*3)+by,.3+.04*z); g[0].set(-.12,1.14+by,.34); }}, // schneidet Haare
 stoer:{blick:1,schuettel:t=>.12*Math.sin(t*21)*(Math.sin(t*3)>0?1:0),h(g,t,by){ g[0].set(-.3,1.62+by,.05); g[1].set(.3,1.62+by,.05); }}, // Hände an den Ohren, kein Empfang
 heul:{blick:1,tief:()=>.04,kopf:-.34,h(g,t,by){ const z=.02*Math.sin(t*12); g[1].set(.14+z,1.46+by,.34); g[0].set(-.14-z,1.44+by,.34); }}, // heult den Mond an
 nicken:{blick:1,h(g,t,by){ g[0].set(-.14,.92+by,-.2); g[1].set(.14,.94+by,-.2); }}, // Hände auf dem Rücken
 huefte0:{blick:1,h(g,t,by){ g[0].set(-.34,.9+by,-.02); g[1].set(.34,.9+by,-.02); }},
 hand:{h(g,t,by){ const z=.05*Math.sin(clamp(t-.5,0,2.2)*13); g[1].set(.1,1.1+z+by,.5); g[0].set(-.33,.86+by,.04); }}, // gibt die Hand
 fuenf:{h(g,t,by){ const q=clamp(t/.12,0,1); g[1].set(.12,1.3+.42*q+by,.2+.3*q); g[0].set(-.36,.9+by,.06); }} };
/* Was zu welcher Aktion passt. w: {dunk, pts, poster, sieg, ankle, foul (And-One), fremd (Halle ist gegen ihn)} */
const jubelArt=w=>w.sieg?pick(['fluegel','himmel','brust']):w.fremd?'leise':w.poster?'klein':w.foul?'arm':w.dunk?pick(['muskeln','brust']):w.pts>=3?'bogen':w.ankle?'schulter':pick(['faust','faust','brust','himmel']);
/* Joystick nach dem eigenen Korb: hoch, runter, links, rechts */
const jubelStick=s=>Math.abs(s.x)>Math.abs(s.z)?s.x<0?'ohr':'bogen':s.z<0?'fluegel':'muskeln';
