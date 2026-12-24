'use strict';
/* Bilder hinter den Blättern im Platzhirsch: Die gewählte Crew kommt auf den Platz und zeigt ihre Geste, nach dem Spiel feiert der Sieger, am Ende das eigene Team und die beste Szene der Serie. Nur Bild, das Spiel steht dabei still.
   Enthält Überraschungen, nicht verraten. EINLAUF.start(o, Umgebung) nach SPIEL.platz, takt(dt) stellt die Spieler, nach(dt) legt die Aufnahme darüber, kam(Höhe) liefert die Kamera.
   o: {art: 'crew' | 'sieg' | 'aus' | 'ende', id: Crew, steht: ohne Einlauf, spruch, feier: Konfetti, hand: erst die Hand geben, film: beste Szene {A, k, geg}} */
const EINLAUF=(()=>{
 /* Geste je Spieler (Star, zweiter Mann, Schwachpunkt), Spruch des Stars, takt: alle genau gleichzeitig */
 const AUF={regen:{g:['regen'],t:'Forecast: rain.'},fern:{g:['telefon','ausguck','telefon'],t:'Range? Yes.'},dock:{g:['seil'],t:'Coming through.'},schwer:{g:['muskeln'],t:'Bring a helmet.'},nacht:{g:['lenkrad'],t:'Try to keep up.'},imbiss:{g:['sprint'],t:'Make it quick.'},beton:{g:['kreuz'],t:'Road closed.'},dach:{g:['ausguck'],t:'Nice view up here.'},
  gleis:{g:['schranke'],t:'Mind the gap.'},gasse:{g:['halt'],t:'No way out.'},karten:{g:['geben'],t:'Pick a card.'},rauch:{g:['zauber'],t:'Watch closely.'},schicht:{g:['uhr'],t:'Clocking in.'},kopie:{g:['salut'],t:'Same.',takt:1,alle:1},deuce:{g:['brust','klatsch','klatsch'],t:'Give me the ball.'},pharao:{g:['krone','diener','diener'],t:'You may kneel.'},salon:{g:['schere'],t:'Who’s next?'},funk:{g:['stoer'],t:'You’re breaking up.'},mond:{g:['heul'],t:'Stay inside.'},alte:{g:['nicken'],langsam:1},champ:{g:['himmel','brust','fluegel'],t:'Look familiar?'}};
 const REIHE=[[0,3.15],[-1.16,2.5],[1.16,2.5]], K={cam:V(0,1.62,10.4),ziel:V(0,1.17,2.6),fov:25,oben:0};
 let o=null,U=null,L=[],t=0,ruhe=0,R=null,teil='',oben=0,erst=0,war='';
 const figur=p=>U.figs()[U.sim().all.indexOf(p)], sicht=(a,b)=>{ const s=U.sim(); for(const p of s.all) figur(p).g.visible=p.team==='a'?a:b; };
 const stell=(p,x,z,a=0)=>{ Object.assign(p,{x,z,y:0,a,vx:0,vz:0,shot:null,reb:null,poke:null,fakeT:0,stun:0,fall:0,passT:0,hal:'',act:'spot',mv:null}); };
 const zeig=(p,g,d)=>{ const f=figur(p); f.geste=g; f.cheer=d; f.gz=0; };
 const ballWeg=()=>{ const b=U.sim().ball; b.holder=null; b.st='dead'; b.x=0; b.y=1.5; b.z=60; };
 /* Kamera: aus der Umgebung des Blatts, breit genug für drei. g: Bildwinkel für ein Quadrat über dem Blatt */
 const kamera=(cam,ziel,g,H,W)=>{ const frei=oben>H*.3?oben+18:H,q=Math.min(W,frei); K.cam.copy(cam); K.ziel.copy(ziel); K.fov=2*Math.atan(Math.tan(g*Math.PI/360)*H/q)*180/Math.PI; K.oben=frei; return K; }, CAM=V(0,1.62,10.4),ZIEL=V(0,1.3,2.6);
 function reihe(Z){ L=Z.map((p,i)=>({p,z:REIHE[i],g:null,da:1})); L.forEach(({p,z})=>stell(p,...z)); }
 function team(){ teil='team'; t=0; sicht(true,false); ballWeg(); const A=U.sim().A; reihe([A[0],A[1],A[2]]); const G=o.art==='sieg'||o.feier?[pick(['arme','himmel','fluegel']),pick(['faust','arme']),pick(['arme','brust','muskeln'])]:['huefte0','kreuz','klatsch']; L.forEach((l,i)=>{ l.g=G[i]; l.w=.1+i*.12; figur(l.p).miene(o.art==='sieg'||o.feier?'froh':'stolz',9); }); }
 function film(){ teil='film'; t=0; U.kopf(o.film.k,o.film.geg); sicht(true,true); R=new Wiederholung(o.film.A,U.figs(),U.B); }
 function hand(){ teil='hand'; t=0; sicht(true,true); ballWeg(); const {A,B}=U.sim(),q=Math.PI/2; stell(A[0],-.47,3.1,q-.25); stell(A[1],-1.55,2.5,q-.5); stell(A[2],-1.75,3.5,q); stell(B[0],.47,3.1,-q+.25); stell(B[1],1.55,2.5,-q+.5); stell(B[2],1.75,3.5,-q); L=[]; for(const p of[A[0],B[0]]) zeig(p,'hand',9); for(const p of[B[1],B[2]]) zeig(p,'nicken',9); figur(A[0]).miene('froh',9); }
 const weg=()=>{ if(R){ R.weg(); R=null; } };
 return {
 AUF, get an(){ return !!o; },
 start(q,umg){ weg(); o=q; U=umg; ruhe=0; oben=0; erst=0; const s=U.sim(); ballWeg(); t=0; const kenn=q.art+q.id;
  if(q.art==='crew'||q.art==='aus'){ teil='crew'; sicht(false,true); const c=AUF[q.id]||AUF.alte,steht=q.art==='aus'||q.steht||war===kenn||U.ruhig,v=c.langsam?1.35:4.7; reihe(s.B); const se=(q.id.length+(q.id.charCodeAt(1)||0))%2?-1:1; L.forEach((l,i)=>{ l.g=q.art==='aus'?i?pick(['arme','faust']):c.g[0]:c.g[i]||c.g[0]; l.w=c.takt?.3:.12+i*.14; l.v=v; if(!steht){ l.da=0; if(c.langsam){ const [x,z]=RAND.stuhl(i); stell(l.p,x,z+.35,.8); l.warte=.5+i*.45; } else { stell(l.p,se*(4.6+[0,1.05,.5][i]),1.3+i*.45,-se*1.4); l.warte=i*.1; } } }); t=steht?.4:0; war=kenn; }
  else { war=''; q.hand?hand():q.film&&!U.ruhig?film():team(); } },
 stop(){ weg(); o=null; },
 takt(dt){ if(!o) return; t+=dt; const B=U.B; if(teil==='film') return;
  let alle=true; for(const l of L){ const p=l.p; if(!l.da){ alle=false; if((l.warte-=dt)>0) continue; const dx=l.z[0]-p.x,dz=l.z[1]-p.z,d=hyp(dx,dz),v=Math.min(l.v,d*4+.5); if(d<.06){ l.da=1; p.vx=p.vz=0; l.w=.12+(p.i||0)*.1; continue; } p.vx=dx/d*v; p.vz=dz/d*v; p.x+=p.vx*dt; p.z+=p.vz*dt; const a=Math.atan2(dx,dz),q=clamp(d/1.1,0,1),zu=a*q; p.a+=Math.atan2(Math.sin(zu-p.a),Math.cos(zu-p.a))*(1-Math.exp(-dt*11)); } else p.a+=Math.atan2(Math.sin(-p.x*.1-p.a),Math.cos(-p.x*.1-p.a))*(1-Math.exp(-dt*9)); }
  if(teil==='crew'){ const c=AUF[o.id]||{}; if(L[0].da&&!erst){ erst=1; for(const l of L) figur(l.p).miene(o.art==='aus'?'froh':'stolz',99); if(o.art==='crew'&&c.t&&!o.still) for(const l of c.alle?L:[L[0]]) U.sagt(l.p,c.t); } }
  if(alle&&teil!=='hand'){ ruhe-=dt; if(ruhe<=0){ ruhe=teil==='team'?5.2:4.6; for(const l of L) if(l.g) l.an=l.w; } for(const l of L) if(l.an>0&&(l.an-=dt)<=0) zeig(l.p,l.g,teil==='team'?4.4:2.6); }
  if(o.feier||o.art==='sieg'&&t<3.5){ B.hype=Math.max(B.hype,.8); if(o.feier&&!U.ruhig&&(erst-=dt)<0){ erst=.26; B.burst(rand(-3,3),rand(2.6,4),rand(.5,3.5),18,['#ffd23f','#ff6f59','#1cbcab','#fff4dc'],1.5); } }
  if(teil==='hand'&&t>4.4){ U.blende(); o.film&&!U.ruhig?film():team(); } else if(teil==='team'&&o.film&&!U.ruhig&&t>7){ U.blende(); film(); } },
 /* Nach den Figuren: Die Aufnahme bestimmt, wie sie stehen */
 nach(dt){ if(teil!=='film'||!R) return; const fertig=R.takt(dt,(k,w)=>{ if(k!=='tor') return; U.B.korb.treffer(w.dunk,.3,w.clean); U.B.hype=1.6; if(!o.gehoert){ o.gehoert=1; Ton.swish(.6); } }); if(fertig){ weg(); U.kopf(o.k,o.geg); U.blende(); team(); } },
 kam(H,W,blatt,dt){ const z=H-blatt; oben=oben?oben+(z-oben)*(1-Math.exp(-dt*9)):z; return teil==='film'&&R?kamera(R.cam,R.ziel,R.fov,H,W):kamera(CAM,ZIEL,teil==='hand'?33:27,H,W); } }; })();
