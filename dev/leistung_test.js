// Zählt die eigene Leistung? Je Rolle 100 Spiele nur mit guten, nur mit gemischten und nur mit schlechten Szenen: node dev/leistung_test.js [Anzahl] [Topspiel 0|1]
// GEGNER=top davor: gegen das stärkste Team der Liga, GEGNER=gleich: gegen ein gleich starkes
const KR=require('../karriere.js'),A=KR.nba,N=+process.argv[2]||100; const GEG=process.env.GEGNER||''; const pick=a=>a[Math.floor(Math.random()*a.length)];
const WERT={Bank:52,Starter:60,Star:76},COACH={Bank:46,Starter:58,Star:72};
/* Eine Szene, dieselben Ereignisse wie aus der Simulation */
function szene(K,gut){ const S=K.spiel,D=S.side==='def',h={},o={},s={hero:h,def:D,O:[o,{},{},{},{}],ball:{holder:null},mine:!D,t:9,lz:9}; h.man=o; const e=x=>KR.ereignis(K,x,s),u=Math.random();
 if(S.ft){ s.ft={n:S.ft}; for(let i=S.ft;i>0;i--) gut?e({type:'score',pts:1,by:D?o:h}):e({type:'rim'}); e({type:'end',why:'ft'}); return; }
 if(D){ if(!gut){ e({type:'score',pts:u<.3?3:2,by:o}); e({type:'end',why:'score'}); } else if(u<.2){ s.ball.holder=h; e({type:'end',why:'steal'}); } else { e({type:'oshot',m:o,c:.7}); e({type:'end',why:'rebound',by:u<.45?h:null}); } return; }
 if(gut&&u<.33){ s.passer=h; e({type:'mshot',c:.2,made:1}); e({type:'score',pts:u<.12?3:2,by:{}}); e({type:'end',why:'score'}); return; }
 if(!gut&&u<.3){ e({type:'end',why:'steal'}); return; }
 const drei=Math.random()<.35; s.last={three:drei}; e({type:'shot',lay:!drei&&u<.7,three:drei,made:gut,c:gut?.2:.7}); if(gut) e({type:'score',pts:drei?3:2,by:h}); e({type:'end',why:gut?'score':'rebound'}); }
function spiel(rolle,art){ const K=KR.neu({name:'T',num:'5'}); for(let i=0;i<8;i++) K.spiele.push({g:'dook',m:60,gg:50,note:6.8,box:KR.box0()}); K.nr=8; K.draft={mein:15,milo:9}; const L0=require('../namen.js').NBA; K.nba={team:L0[14][0],farbe:0,rang:15,pick:15,rolle:'Bank',milo:L0[8][0]}; A.antritt(K); K.liga.rolle=rolle; K.liga.jahr=2; for(const [k] of KR.WERTE) K.werte[k]=WERT[rolle]; K.coach=COACH[rolle]; const L=K.liga;
 for(const i in L.r) L.r[i]=50+(L.r[i]-50); L.r[L.team]=50; L.nr=Math.floor(Math.random()*20); if(GEG) L.r[L.plan[L.nr].g]=GEG==='top'?59:50; const TOP=process.argv[3]; if(TOP!=null){ const q=L.plan[L.nr]; q.top=+TOP?'Topspiel':''; } K.phase='nba'; KR.start(K); let n=0,eig=0,sz=0,pg=0; const S=K.spiel; let i=0;
 while(K.phase==='spiel'){ if(n++>400) throw 'endlos'; if(S.phase==='karte') KR.los(K); else if(S.phase==='abEnde') KR.abschnitt(K); else { const ft=S.ft; sz+=ft?0:1; if(S.side==='off'&&!ft&&!S.fb) eig++; const v=S.box.pkt; szene(K,art==='gut'?1:art==='schlecht'?0:Math.random()<.5); pg+=S.box.pkt-v; } }
 const b=K.bericht; return {w:b.m>b.gg?1:0,d:b.m-b.gg,p:b.box.pkt,pg,a:b.box.a,r:b.box.r,n:b.note,eig,sz,cr:S.crunch?1:0}; }
if(require.main===module) for(const rolle of ['Bank','Starter','Star']) for(const art of ['schlecht','gemischt','gut']){ const R=[...Array(N)].map(()=>spiel(rolle,art)),m=k=>R.reduce((s,r)=>s+r[k],0)/N,q=(k,p)=>R.map(r=>r[k]).sort((a,b)=>a-b)[Math.floor((N-1)*p)];
 console.log(rolle.padEnd(8),art.padEnd(9),'Siege',(m('w')*100).toFixed(0).padStart(3)+' %','Abstand',m('d').toFixed(1).padStart(6),'Punkte',m('p').toFixed(1),'('+q('p',.1)+'–'+q('p',.9)+', gespielt '+m('pg').toFixed(1)+')','A',m('a').toFixed(1),'R',m('r').toFixed(1),'Note',m('n').toFixed(1),'('+q('n',.1)+'–'+q('n',.9)+')','Szenen',m('sz').toFixed(1),'eigene',m('eig').toFixed(1),'('+q('eig',0)+'–'+q('eig',1)+')','Schlussphase',(m('cr')*100).toFixed(0)+' %'); }
module.exports={szene,spiel};
