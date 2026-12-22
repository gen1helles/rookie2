// Spielt ganze College-Saisons ohne Bild: node dev/karriere_test.js Anzahl [gut|mittel|schwach]. Mit abbruch als 3. Wort wird bei jedem 5. Angriff mittendrin „die App geschlossen“ und neu geladen.
const {Sim,DT,dist,hyp}=require('../gegner.js'),KR=require('../karriere.js'),{mk}=require('./bots.js'),D=require('./bots_def.js'),{ohne}=require('./bots_ohne.js');
const N=+process.argv[2]||10,A=process.argv[3]?[process.argv[3]]:['gut','mittel','schwach'],AB=process.argv[4]==='abbruch';
const ART={gut:{ohne:['liest'],off:['klug+','klug+','pick','dish'],def:['klug'],j:.015,druck:0},mittel:{ohne:['liest','raus','cut','sofort'],off:['klug','dish','roll','gerade+'],def:['folgt','klaut','klug'],j:.025,druck:.1},schwach:{ohne:['sofort','cut','wartet'],off:['gerade','sofort','cross'],def:['ball','wild','steht'],j:.045,druck:.3}};
const ANG={}, GESP={nah:[0,0,0],mid:[0,0,0],drei:[0,0,0],cross:[0,0]}, gespielt=()=>'Gespielt: '+['nah','mid','drei'].map(k=>k+' '+Math.round(GESP[k][0]/Math.max(1,GESP[k][1])*100)+' % von '+GESP[k][1]+' (bedrängt '+Math.round(GESP[k][2]/Math.max(1,GESP[k][1])*100)+' %)').join(', ')+', Ankle Breaker '+GESP.cross.join('/')+'\nPunkte je Angriff: '+Object.keys(ANG).sort().map(k=>k+' '+(ANG[k][1]/ANG[k][0]).toFixed(2)+' ('+ANG[k][0]+')').join(', ');
const pick=a=>a[Math.floor(Math.random()*a.length)], g=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return (u-3)/.707};
function angriff(K,art){ const S=K.spiel,s=new Sim({...KR.params(K),def:S.side==='def',ft:S.ft,takt:ART[art].j/.015}),a=ART[art],b=s.ft?null:s.brk?mk(pick(['lauf','laufpass']),a.j):s.ob?ohne(pick(a.ohne),a.j,pick(a.off)):s.def?D.mk(pick(a.def)):mk(pick(a.off),a.j); let ziel=0,k=0; const zu=AB&&Math.random()<.2?Math.floor(Math.random()*500):-1;
 if(!s.ft) s.phase='live'; KR.live(K,s); if(!s.def&&!s.ft){ const q=s.brk?'fb '+s.brk.art:s.vari||'ohne'; s.kenn=q; } const m0=S.m;
 while(k++<120*40){ if(k===zu&&S.offen){ K=KR.lade(JSON.stringify(K)).K; const v=[K.spiel.m,K.spiel.g],o=K.spiel.offen; if(!KR.verloren(K)&&o.ft) throw 'kein Hinweis'; if(K.spiel.offen) throw 'offen'; if(K.spiel.m>v[0]) throw 'Vorteil durch Abbruch'; return K; }
  if(s.ft){ const h=s.hero; if(!s.def){ if(s.mine&&!h.shot&&s.ft.t>.5){ s.press(); ziel=.8+g()*a.j; } if(h.shot&&!h.shot.done&&h.shot.mp>=ziel) s.release(); } } else b(s);
  s.step(); let ende=false; for(const e of s.ev){ if(e.type==='shot'&&!s.ft){ const q=GESP[e.lay?'nah':e.three?'drei':'mid']; q[0]+=e.made?1:0; q[1]++; q[2]+=e.c>.6?1:0; } else if(e.type==='cross'){ GESP.cross[1]++; if(e.res==='ankle') GESP.cross[0]++; } KR.ereignis(K,e,s); if(e.type==='end'){ ende=true; if(s.kenn){ const v=ANG[s.kenn]||(ANG[s.kenn]=[0,0]); v[0]++; v[1]+=S.m-m0; } } } s.ev.length=0; if(ende) return K; }
 throw 'haengt'; }
function saison(art){ let K=KR.neu({name:'Test',num:'5'}),x=0; const st={att:0,crunch:0,ot:0,raus:0,noten:[],diffs:[],pkt:[],min:[]};
 while(K.phase!=='ende'){ if(x++>3000) throw 'Endlos in '+K.phase; JSON.stringify(K);
  if(K.phase==='szene'){ if(K.echo) KR.weiter(K); else { const s=KR.szene(K); KR.antwort(K,s.wahl?Math.floor(Math.random()*s.wahl.length):0); } }
  else if(K.phase==='saison'){ K.training=pick(KR.WERTE)[0]; KR.start(K); } else if(K.phase==='draft') KR.weiter(K);
  else if(K.phase==='bericht'){ const b=K.bericht; st.noten.push(b.note); st.diffs.push(b.m-b.gg); st.pkt.push([b.m,b.gg,b.box.pkt,b.box.a,b.box.r,b.box.t+'/'+b.box.w]); st.min.push(b.min); st.ot+=b.ot; if(b.box.pkt>b.m) throw 'mehr Punkte als das Team'; if(b.box.t>b.box.w) throw 'Quote'; KR.weiter(K); }
  else if(K.phase==='spiel'){ const S=K.spiel; if(S.phase==='karte'){ if(S.karte.titel==='Schlussphase') st.crunch++; if(S.raus&&S.aus) st.raus++; KR.los(K); } else if(S.phase==='abEnde') KR.abschnitt(K); else { K=angriff(K,art); st.att++; } } }
 return {K,st}; }
if(require.main===module) for(const art of A){ const R=[]; for(let i=0;i<N;i++) R.push(saison(art)); const m=f=>(R.reduce((s,r)=>s+f(r),0)/N), al=k=>R.flatMap(r=>r.st[k]), mi=a=>a.reduce((x,y)=>x+y,0)/a.length;
 console.log(art.padEnd(8),'Siege',m(r=>KR.siege(r.K)).toFixed(1),'Note',mi(al('noten')).toFixed(2),'Coach',m(r=>r.K.coach).toFixed(0),'Min',mi(al('min')).toFixed(0),'Gesamt',KR.gesamt(KR.START).toFixed(1)+'->'+m(r=>KR.gesamt(r.K.werte)).toFixed(1),'Crunch',m(r=>r.st.crunch).toFixed(1),'OT',m(r=>r.st.ot).toFixed(1),'raus',m(r=>r.st.raus).toFixed(1),'Angriffe',(m(r=>r.st.att)/8).toFixed(1));
 console.log('  Siege je Spiel',[...Array(8)].map((_,i)=>(R.filter(r=>r.st.diffs[i]>0).length/N).toFixed(2)).join(' '),' Picks',R.map(r=>r.K.draft.mein).sort((a,b)=>(a||99)-(b||99)).join(' '),' Milo',R.map(r=>r.K.draft.milo).join(' '));
 const P=al('pkt'); console.log('  Schnitt',['wir','gegner','Pkt','Ast','Reb'].map((n,i)=>n+' '+mi(P.map(p=>p[i])).toFixed(1)).join(', '),' Beispiel',R[0].st.pkt.map(p=>p[0]+':'+p[1]+' ('+p[2]+' P, '+p[5]+')').join(' ')); }

if(require.main===module) console.log(gespielt());
module.exports={angriff,ART,pick,gespielt};
