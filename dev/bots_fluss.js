// Ganze Partien auf dem Freiplatz mit laufendem Spiel (fluss.js), nur Entwicklung: node dev/bots_fluss.js Partien [Gegner 0..1] [Offense aus bots.js] [Defense aus bots_def.js]. Gegnerteam: TEAM=rain davor
const {Sim,DT,rimD,dist,hyp}=require('../gegner.js'),{TEAMS}=require('../gegner.js'),O=require('./bots.js').mk,D=require('./bots_def.js').mk,TM=(TEAMS.find(t=>t.id===process.env.TEAM)||TEAMS[0]).tm;
const N=+process.argv[2]||40, stufen=process.argv[3]?[+process.argv[3]]:[.3,.6,.9], off=process.argv[4]||'klug+', def=process.argv[5]||'klug';
/* bringt den Ball auf dem kürzesten Weg heraus, bietet sich sonst oben an */
const raus=s=>{ const h=s.hero; if(!s.mine){ const q=[[0,6.8],[4.2,5.2],[-4.2,5.2]].sort((a,b)=>hyp(a[0]-h.x,a[1]-h.z)-hyp(b[0]-h.x,b[1]-h.z))[0],l=hyp(q[0]-h.x,q[1]-h.z); s.inp=l<.15?{x:0,z:0,m:0}:{x:(q[0]-h.x)/l,z:(q[1]-h.z)/l,m:1}; return; } const q=s.rausZiel(h,DT),l=hyp(q[0]-h.x,q[1]-h.z)||1; s.inp={x:(q[0]-h.x)/l,z:(q[1]-h.z)/l,m:1}; };
for(const lvl of stufen){ const r={off:[0,0],def:[0,0],w:{},v:{},ende:{},raus:[],szenen:0,eng:0,m:0,verl:0,sieg:0,off2:0,dauer:[]};
 for(let g=0;g<N;g++){ let side='off',gt=240,ich=0,er=0;
  for(;;){ const s=new Sim({def:side==='def',lvl,tm:TM,fluss:true,st:{lay:.55,mid:.55,drei:.55,drib:.55,speed:.55}}); let b=side==='def'?D(def):O(off,.02),t0=0,tr=null,ang=1; s.phase='live'; r.szenen++;
   while(!s.over){ s.schluss=gt<=0&&ich!==er; if(s.raus&&!s.def) raus(s); else b(s); const war=s.def; s.step(); gt-=DT; if(s.t-t0>45) throw 'haengt '+JSON.stringify([s.def,s.raus,s.auf,s.ball.st,s.clock]);
    for(const p of s.all) if(!isFinite(p.x+p.y+p.z)) throw 'NaN'; if(new Set(s.D.map(d=>d.man)).size<3||s.D.some(d=>!s.O.includes(d.man))) throw 'Zuordnung';
    for(const e of s.ev){ if(e.type==='wechsel'){ r.v[(war?'ich ':'er ')+e.why]=(r.v[(war?'ich ':'er ')+e.why]||0)+1; r.dauer.push(s.t-t0); r[war?'def':'off'][1]++; ang++; t0=s.t; tr=s.t; if(s.def===war) throw 'Seite'; b=s.def?D(def):O(off,.02); } if(e.type==='draussen'&&tr!=null){ r.raus.push(s.t-tr); tr=null; let m=9; for(const p of s.O) for(const q of s.O) if(p.i<q.i) m=Math.min(m,dist(p,q)); r.eng+=m<2; r.m+=m; }
     if((e.type==='shot'||e.type==='mshot'||e.type==='oshot')&&s.raus) throw 'Wurf vor der Linie '+e.type; }
    s.ev.length=0; }
   const o=s.over,p=(o.pts||0)+(o.ft||0)*.7; r.ende[o.why+(o.aus?' aus':'')]=(r.ende[o.why+(o.aus?' aus':'')]||0)+1; r[s.def?'def':'off'][0]+=p; r[s.def?'def':'off'][1]++; if(s.def) er+=p; else ich+=p; side=o.why==='foul'&&!o.ft?(s.def?'def':'off'):s.def?'off':'def'; if(gt<=0&&ich!==er) break; }
  if(ich>er) r.sieg++; }
 const q=r.raus.sort((a,b)=>a-b),n=q.length; console.log(lvl,'Pkt/Angr ich',(r.off[0]/r.off[1]).toFixed(2),'er',(r.def[0]/r.def[1]).toFixed(2),'Siege',r.sieg+'/'+N,'| Angriffe je Partie',((r.off[1]+r.def[1])/N).toFixed(1),'Szenen',(r.szenen/N).toFixed(1),'| raus nach s 50/90/100 %',q[n>>1].toFixed(1),q[Math.floor(n*.9)].toFixed(1),q[n-1].toFixed(1),'Abstand',(r.m/n).toFixed(1),'eng',r.eng,'\n   Wechsel',JSON.stringify(r.v),'Ende',JSON.stringify(r.ende)); }
