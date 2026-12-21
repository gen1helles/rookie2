# Kurzer Rauchtest: startet eine Serie, spielt über die Tastatur, meldet Skriptfehler
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,780,1); pg.click('#los')
    pg.evaluate("()=>{const r=__G.B.r;r.render=()=>{};const s=()=>__G.sim;window.__stick=()=>({x:.3,z:-.95,m:1});for(let i=0;i<3600;i++){const q=s();if(q.mine&&!q.hero.shot&&Math.hypot(q.hero.x,q.hero.z)<2.6)q.press();const h=q.hero.shot;if(h&&!h.done&&h.mp>.79)q.release();__G.schritt(1/60)}}")
    print('Zustand',pg.evaluate("()=>[__G.state,__G.pts,document.getElementById('ang').textContent]"),'Fehler',errs); b.close()
