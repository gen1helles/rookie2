# Rauchtest: spielt eine ganze Serie mit Korblegern und Rebounds, meldet Skriptfehler
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,780,1); pg.click('#los')
    pg.evaluate("""()=>{ const r=__G.B.r; r.render=()=>{}; const s=()=>__G.sim; window.__z={reb:0,dunk:0};
      window.__stick=()=>{ const q=s(),l=q.ball.st==='loose'?(q.land||q.ball):{x:0,z:.6},h=q.hero,dx=l.x-h.x,dz=l.z-h.z,d=Math.hypot(dx,dz)||1; return {x:dx/d,z:dz/d,m:1}; };
      window.__takt=()=>{ const q=s(),h=q.hero; if(q.mine&&!h.shot&&!h.reb&&Math.hypot(h.x,h.z)<2.6) q.press(); if(h.shot&&!h.shot.done&&h.shot.mp>.77) q.release();
        if(q.ball.st==='loose'&&!h.air&&!h.shot&&q.ball.vy<0&&Math.hypot(q.ball.x-h.x,q.ball.z-h.z)<1){ q.press(); q.release(); }
        const e=q.ev; for(const t of e){ if(t.type==='rjump') __z.reb++; } if(q.last&&q.last.dunk&&!q.last.z){ q.last.z=1; __z.dunk++; } __G.schritt(1/60); if(!isFinite(h.x+h.y+h.z)) throw 'NaN'; }; }""")
    for i in range(150):
        if pg.evaluate("()=>{ for(let i=0;i<60&&__G.state==='play';i++) __takt(); return __G.state }")!='play': break
        pg.wait_for_timeout(190)
    print('Zustand',pg.evaluate("()=>[__G.state,document.getElementById('fTitel').textContent,__z]"),'Fehler',errs); b.close()
