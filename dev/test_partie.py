# Spielt eine ganze Partie ohne Bild: Offense, Defense, Fouls, Free Throws, Seitenwechsel, Fazit. Meldet Skriptfehler. Aufruf: test_partie.py [Gegner 0..99] [Art partie|off|def] [Team hooks|rain|bull|pick|fast|wall] [Ort frei|h4|h5]
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
lvl=int(sys.argv[1]) if len(sys.argv)>1 else 30; art=sys.argv[2] if len(sys.argv)>2 else 'partie'; team=sys.argv[3] if len(sys.argv)>3 else 'hooks'; ort=sys.argv[4] if len(sys.argv)>4 else 'frei'
JS="""async ([lvl,art,team,ort])=>{ const G=__G; G.B.r.render=()=>{}; G.SV.lvl=lvl; G.SV.team=team; G.SV.ort=ort; G.SV.dauer=3; G.SV.tipps=G.SV.tippsD=9; G.serie(art); const z={}, log=[]; let alt=null,T=0,tot=0; const zu=(h,x,z)=>{ const dx=x-h.x,dz=z-h.z,l=Math.hypot(dx,dz); return l<.12?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m:1}; };
 let ziel=.8,cd=0; window.__stick=()=>{ const s=G.sim,h=s.hero,l=s.ball.st==='loose'?(s.land||s.ball):null; if(l) return zu(h,l.x,l.z); if(!s.def){ return s.mine?zu(h,Math.sin(T*2)*1.5,.6):zu(h,0,5); } const m=h.man,r=Math.hypot(m.x,m.z)||1; return zu(h,m.x*(1-1.1/r),m.z*(1-1.1/r)); };
 for(let k=0;k<90000&&G.state==='play';k++){ const s=G.sim,h=s.hero; T+=1/60; cd-=1/60; if(s!==alt){ alt=s; tot=0; log.push((s.ft?'FT':'')+(s.def?'D':'O')); }
  if(s.ft&&s.mine&&!h.shot&&s.ft.t>.5){ s.press(); ziel=.8+(Math.random()-.5)*.12; } else if(!s.def&&s.mine&&!h.shot&&!h.reb&&!h.air&&(Math.hypot(h.x,h.z)<2.6||s.clock<1.5)){ s.press(); ziel=.8+(Math.random()-.5)*.14; } if(h.shot&&!h.shot.mate&&!h.shot.done&&h.shot.mp>ziel) s.release();
  if(s.def&&!s.ft&&!s.over&&cd<0){ const kn=s.knopf; if((kn==='block'&&s.shooter().y>.1)||(kn==='steal'&&s.cutT<.05&&Math.random()<.5)||(kn==='reb'&&s.ball.vy<0)){ s.press(); s.release(); cd=.5; } }
  for(const e of s.ev) z[e.type]=(z[e.type]||0)+1; G.schritt(1/60); for(const p of s.all) if(!isFinite(p.x+p.y+p.z)) throw 'NaN'; const w=s.over; if(w){ tot++; if(tot===1){ const n='Ende '+w.why; z[n]=(z[n]||0)+1; } if(tot>125) await new Promise(r=>setTimeout(r,25)); if(tot>500) throw 'haengt nach '+w.why; } else if(s.t>40) throw 'haengt im Angriff'; }
 return {stand:G.pts+':'+G.geg,sekunden:Math.round(T),titel:document.getElementById('fTitel').textContent,zahlen:document.getElementById('fZahl').innerText.replace(/\\n/g,' '),folge:log.join(' '),z}; }"""
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,780,1); print(lvl,team,ort,pg.evaluate(JS,[lvl,art,team,ort]),'Fehler',errs); b.close()
