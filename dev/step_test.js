// Stepback von Lukas: Abstand zum Verteidiger und Wurf danach. node dev/step_test.js [Züge, sonst 3000] [Gegner 0..1, sonst .5] ORDNER=Pfad davor: ein anderer Stand des Spiels, WERT=.7: alle eigenen Werte, ORT=frei, U=.26: Sekunden bis zum Druck auf den Wurf
// Er läuft auf seinen Verteidiger zu, zieht zurück und wirft sofort. Gezählt wird nur, wenn der Stepback klappt
const pfad=require('path'),{Sim,rimD,dist,rand}=require(pfad.join(process.env.ORDNER?pfad.resolve(process.env.ORDNER):pfad.join(__dirname,'..'),'gegner.js'));
const N=+process.argv[2]||3000,lvl=+(process.argv[3]||.5),W=+process.env.WERT||.7,frei=process.env.ORT==='frei',A=[0,0,0,0,0]; let n=0,vers=0,tr=0,pt=0,w=0,c=0,wd=0;
const g=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return (u-3)/.707};
while(vers<N){ vers++; const s=new Sim({ort:frei?'frei':'halle',n:frei?3:5,lvl,st:{lay:W,mid:W,drei:W,drib:W,speed:W,pas:W}}),h=s.hero; s.phase='live'; let t=0,ab=null,ziel=0; const um=rand(.3,.75),x=rand(-.35,.35);
 for(let i=0;i<120*4&&!s.over;i++){ t+=1/120; const r=rimD(h)||1; if(!h.shot) s.inp=ab==null?t<um?{x:-h.x/r+x,z:-h.z/r,m:1}:t<um+.2?{x:h.x/r,z:h.z/r,m:1}:null:{x:0,z:0,m:0}; if(!s.inp) break;
  if(ab!=null){ const u=t-ab; [0,.2,.4,.6].forEach((q,j)=>{ if(u>=q&&u<q+1/120) A[j]+=Math.min(...s.D.map(d=>dist(d,h))); }); if(u>=(+process.env.U||.26)&&s.mine&&!h.shot){ s.press(); if(h.shot) ziel=.8+g()*.02/h.shot.fill; } }
  if(h.shot&&!h.shot.done&&ziel&&h.shot.mp>=ziel) s.release(); s.step();
  for(const e of s.ev){ if(e.type==='cross'&&e.mv==='step'){ ab=t; n++; } if(e.type==='shot'){ w++; c+=e.c; wd+=e.c<.35?1:0; if(e.made){ tr++; pt+=e.three?3:2; } A[4]+=Math.min(...s.D.map(d=>dist(d,h))); } } s.ev.length=0; if(w&&h.shot&&h.shot.done||s.ball.st==='shot') break; } }
const f=(v,k=2)=>v.toFixed(k); console.log(`Stepback ${n} von ${vers}: Abstand beim Zug ${f(A[0]/n)}, nach 0,2 s ${f(A[1]/n)}, 0,4 s ${f(A[2]/n)}, 0,6 s ${f(A[3]/n)}, beim Abwurf ${f(A[4]/w)} m | Würfe ${w}, Bedrängung ${f(c/w)}, frei ${Math.round(100*wd/w)} %, Treffer ${Math.round(100*tr/w)} %, Punkte je Wurf ${f(pt/w)}`);
