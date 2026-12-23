'use strict';
/* Kulisse: Halle, Publikum, Freiplatz und Musik im Hintergrund. spiel.js ruft takt() in jedem Bild mit der Lage auf und meldet Körbe, Ballgewinne und neue Angriffe. Die Klänge selbst liegen in ton.js.
   Das Publikum hat einen Pegel aus drei Dingen: Spannung (knapp und spät), Lauf (Punkte am Stück) und Welle (was gerade passiert ist, klingt in Sekunden ab). */
const KL={ menge:[.5,.3,.2], laut:[.0,.3,.34,.6], lauf:5, knapp:6, still:.16, luft:.05, ruf:[.12,.6,.25], orgel:.16, pause:.3, menue:{frei:.4,halle:.14}, welle:.45, ablauf:.42, gruss:[.85,.45,2.2] };
/* menge, laut: Grundpegel, dazu je Spannung, je Lauf (laut zuletzt: je Welle). lauf: ab so vielen Punkten am Stück. still/luft: vor dem letzten Wurf / Ball in der Luft. ruf: Chance auf Sprechchor je Angriff (Grund, Spannung, Lauf). ablauf: so schnell klingt die Welle ab. gruss: Rückkehr in die alte Halle, Lautstärke beim ersten Mal, danach, Abstand in s */
const Kulisse=(()=>{ let L={},lauf=0,welle=0,uhr=0,ruf=null,rufBis=0,seitRuf=9,hush=false,alt=new Map(),qt=0,fuss=0,schluss='',eigen=0,letzte=''; const kl=(v,a,b)=>Math.max(a,Math.min(b,v)), zufall=p=>Math.random()<p;
 const spannung=()=>L.halle&&L.wertung?kl(1.15-Math.abs(L.m-L.g)/(KL.knapp*1.6),0,1)*kl((L.spaet-.45)/.5,0,1):0, imLauf=()=>kl((Math.abs(lauf)-KL.lauf+1)/5,0,1), fans=()=>L.buh?-1:1; // buh: Halle ist gegen Lukas
 /* Letzter Angriff, der das Spiel noch dreht oder rettet: Alle halten die Luft an */
 const letzter=()=>L.halle&&L.spiel&&L.letzter&&(d=>d>=0&&d<=3)(L.def?L.m-L.g:L.g-L.m);
 const schweig=(s=.3)=>{ if(ruf){ Ton.stop(ruf,s); ruf=null; } };
 const chor=(n,v)=>{ schweig(); const h=Ton.leute(n,{v,streu:.02}); if(h&&h.g){ ruf=h; rufBis=performance.now()+7000; } };
 /* Eigene Melodie der Hallenorgel: Fünf Töne, für jede Karriere andere, die ganze Karriere über dieselben */
 const melodie=id=>{ let h=7; for(const c of String(id)) h=(h*31+c.charCodeAt(0))>>>0; const z=n=>{ h=(h*1103515245+12345)>>>0; return (h>>>8)%n; }, S=[0,2,4,7,9,12],R=[[0,.16,.32,.56,.72],[0,.24,.36,.48,.72],[0,.12,.24,.48,.84],[0,.24,.48,.6,.72]][z(4)],g=62+z(6); return R.map((b,i)=>[g+(i===4?12:S[z(5)]),b,i===4?.5:.11]); };
 function angriff(l){ L=l; hush=false; seitRuf++; schweig(); alt.clear(); if(!L.spiel||!L.halle||!L.wertung) return; const s=spannung(),wir=(L.def?1:-1)*(L.fern!=null?-1:fans())>0,p=KL.ruf[0]+KL.ruf[1]*s+KL.ruf[2]*(lauf*fans()>=KL.lauf?1:0);
  if(L.ft){ if(L.fern!=null&&!L.buh){ if(!L.def&&zufall(.5)) Ton.raunen(.3); return; } if(wir){ Ton.pfiffe(.45); welle=Math.max(welle,.7); } else if(L.mvp&&zufall(.6)) chor('mvp',.6); return; } // Fremde Freiwürfe stören, eigene in Ruhe lassen
  if(letzter()&&!L.def) return; if(L.brk){ welle=Math.max(welle,.8); return; }
  if(wir){ if((seitRuf>1||s>.6)&&zufall(p)){ seitRuf=0; chor(letzte==='defense'?(letzte='rhythmus'):(letzte='defense'),.34+.26*s); } } else if(!L.buh&&seitRuf>1&&zufall(KL.orgel+.2*s)){ seitRuf=0; chor('rhythmus',.36); } }
 /* Korb. wir: Lukas' Team. w: {pts, dunk, ich, ft, top (Poster, Logo-Dreier)} */
 function korb(wir,w){ const froh=(wir?1:-1)*fans()>0,s=spannung(),ende=L.spiel&&L.letzter; schweig(); if(!w.ft) lauf=wir?Math.max(0,lauf)+w.pts:Math.min(0,lauf)-w.pts; const n=lauf*fans()>=KL.lauf?.2:0;
  if(w.ft){ froh?Ton.jubel(.35+.4*s):Ton.raunen(.3+.3*s); return; }
  // Auswärts jubelt der Gastgeber für seine Körbe, für Lukas die mitgereisten Fans: je bekannter, desto lauter
  if(L.fern!=null&&!L.buh){ const v=(wir?L.fern:.7)*(.6+(w.pts>=3?.25:0)+(w.dunk?.35:0)+.35*s+(ende&&s>.2?.6:0)); if((w.dunk||w.top)&&L.halle) Ton.ohh(); Ton.jubel(kl(v,.25,1.5)); if(wir&&w.pts>=3) Ton.raunen(.2); return; }
  if(!froh){ Ton.raunen(.3+.4*s+(w.dunk?.15:0)+(ende?.3:0)); return; }
  const v=kl(.6+(w.pts>=3?.25:0)+(w.dunk?.35:0)+(wir&&!w.ich?-.05:0)+n+.35*s+(ende&&s>.2?.8:0),0,1.7); if((w.dunk||w.top)&&L.halle) Ton.ohh(); Ton.jubel(v);
  if(L.halle&&w.ich&&w.sieg&&L.star&&!L.buh) setTimeout(()=>Ton.orgel(melodie(L.id),.05),1500); }
 /* Alles andere, was die Halle bewegt: v>0 gut für Lukas, v<0 schlecht */
 function regung(v){ v*=fans(); v>0?Ton.jubel(v*(1+.5*spannung())):Ton.raunen(-v*(1+.6*spannung())); }
 const neu=()=>{ lauf=0; welle=0; seitRuf=9; schluss=''; }, ende=(sieg,id='')=>{ if(schluss===id&&id) return; schluss=id; schweig(); lauf=0; if((sieg?1:-1)*fans()>0){ Ton.jubel(1.5); if(L.halle) Ton.applaus(.7); welle=1.6; } else Ton.raunen(.7); };
 /* Schritte. Auf Asphalt knirscht es, wenn jemand hart die Richtung wechselt. In der Halle quietscht nichts (Wunsch von Lukas). */
 function schuhe(dt,sim,figs){ qt-=dt; const f=figs[0],h=sim.hero; if(f){ const n=Math.floor(f.ph/Math.PI+.5),sp=Math.hypot(h.vx,h.vz); if(n!==fuss){ fuss=n; if(sp>1.4&&!(h.y>.02)) Ton.tritt(Math.min(.26,.05+.03*sp),h.x*.05); } }
  if(L.halle) return; for(const p of sim.all){ let a=alt.get(p); if(!a){ alt.set(p,a={x:p.vx,z:p.vz,t:0}); continue; } a.t+=dt; if(a.t<.1) continue; const d=Math.hypot(p.vx-a.x,p.vz-a.z)*.1/a.t,vor=Math.hypot(a.x,a.z); a.x=p.vx; a.z=p.vz; a.t=0; if(qt<=0&&d>(p===h?2.1:2.4)&&vor>1.8&&!(p.y>.02)&&!(p.fall>0)&&zufall(p===h?.6:.35)){ qt=.28+Math.random()*.5; Ton.kies(p===h?.42:.2); } } }
 /* Rückkehr in die alte Halle (L.gruss: 1 Pfiffe, 2 Applaus): Das Publikum reagiert auf jede Ballberührung, beim ersten Mal am lautesten. Gepfiffen wird, solange Lukas den Ball hat. true = Die Ränge bewegen sich mit. */
 let griff=false,gruss=null,grussT=0,gruesse=0;
 function beruehrt(dt,sim){ if(!L.gruss){ gruesse=0; griff=false; return false; } grussT-=dt; const hat=L.spiel&&!L.pause&&!L.def&&!sim.over&&!sim.ft&&sim.ball.holder===sim.hero,buh=L.gruss===1; if(!hat){ if(griff&&gruss){ Ton.stop(gruss,buh?.5:1.2); gruss=null; } griff=false; return false; }
  if(hush||griff&&!(buh&&grussT<=0)||!griff&&grussT>0&&!buh){ griff=true; return false; } griff=true; grussT=KL.gruss[2]; if(gruss) Ton.stop(gruss,.6); const n=gruesse++; gruss=Ton.leute(buh?'buh':'applaus',{v:KL.gruss[n?1:0],streu:.08}); if(!buh&&n%3===0) Ton.jubel(n?.3:.9); return true; }
 function takt(dt,l,sim,figs){ L=l; const los=beruehrt(dt,sim); if(!Ton.ac) return los; hoer(dt,sim,figs); return los; }
 function hoer(dt,sim,figs){ Ton.klein=!L.halle&&!L.rang; Ton.frei=!L.halle; welle=Math.max(0,welle-dt*KL.ablauf*(.5+welle)); if(L.spiel&&!L.pause) schuhe(dt,sim,figs); if(ruf&&performance.now()>rufBis) ruf=null;
  if((uhr-=dt)>0) return; uhr=.12; const b=sim.ball,s=spannung(),a=imLauf()*(lauf*fans()>0?1:-.6),im=L.spiel||L.zwischen; let menge=0,laut=0,t=.9;
  if(L.halle){ menge=im?KL.menge[0]+KL.menge[1]*s+KL.menge[2]*a:KL.menue.halle; laut=im&&L.wertung?kl(KL.laut[1]*s+KL.laut[2]*Math.max(0,a)+KL.laut[3]*Math.min(1,welle),0,1):0; if(L.spiel&&L.ft&&L.def) laut=Math.max(laut,.4); if(!L.wertung&&im) menge*=.75;
   const h=L.spiel&&!sim.over&&!sim.brk&&letzter()&&(!L.def||b.st==='shot'); // hinten wird es erst still, wenn der Ball in der Luft ist
    if(h!==hush){ hush=h; if(h) schweig(1.2); } if(hush){ const fl=b.st==='shot'; menge=fl?KL.luft:KL.still; laut=0; t=fl?.2:.7; } else if(L.spiel&&L.ft&&!L.def&&!L.buh&&!sim.over){ menge*=.5; laut=0; } }
  else if(L.rang&&im) menge=.2+.25*Math.min(1,welle);
  if(L.pause){ menge*=KL.pause; laut=0; } const f=L.halle?0:(im?1:KL.menue.frei)*(L.pause?KL.pause:1), nacht=L.ort==='nacht'||L.ort==='flut';
  Ton.dauer('menge',menge,t); Ton.dauer('laut',laut,laut>0&&welle>.5?.25:t); Ton.dauer('frei',nacht||L.ort==='regen'?0:f*.9,1.2); Ton.dauer('nacht',nacht?f*.9:0,1.2); Ton.dauer('regen',L.ort==='regen'?f*.7:0,1.2); Ton.dauer('musik',L.musik&&!im?1:0,im?.9:2); }
 return { takt,angriff,korb,regung,neu,ende,melodie,welle:v=>{ if(!L.halle&&!L.rang) return; welle=Math.max(welle,Math.min(1.7,v*KL.welle+(v>1?v-.9:0))); }, get stand(){ return {lauf,welle,spannung:spannung(),hush,laeuft:Ton.laeuft}; } }; })();
