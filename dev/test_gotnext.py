# Platzhirsch im Browser (BREITE, HOEHE). Aufruf: test_gotnext.py Ordner [bilder|spiel] [Spiel 0..2]. bilder: jeder Bildschirm als Bild mit Wortzahl. spiel: eine ganze Partie mit dem Testspieler (Klug), alle paar Sekunden ein Bild (TAKT=Sekunden, STUFE=1..5 statt der vorgesehenen), dazu bei jedem Zuruf
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
O=sys.argv[1]; T=sys.argv[2] if len(sys.argv)>2 else 'bilder'; NR=int(sys.argv[3]) if len(sys.argv)>3 else 0; os.makedirs(O,exist_ok=True)
with sync_playwright() as p:
    b,pg,errs=open_page(p,int(os.environ.get('BREITE','390')),int(os.environ.get('HOEHE','800')),1.5)
    def bild(n):
        pg.evaluate("__G.schritt(1/60)"); pg.wait_for_timeout(250); w=worte(pg,n); pg.screenshot(path=f'{O}/{n}.png'); print(n,w,'Wörter')
    def tipp(s): pg.evaluate("s=>document.querySelector(s).click()",s)
    tipp('#zuEinH'); bild('0_einstellungen')
    if os.environ.get('TEST'): pg.evaluate("()=>{ for(let i=0;i<5;i++) document.getElementById('einT').click(); }")
    tipp('#gnB')
    if T=='bilder':
        bild('1_typ'); tipp('[data-t=slasher]'); 
        for nr in range(3):
            bild(f'2_crew{nr+1}'); tipp('#kW'); pg.evaluate("()=>{ for(let i=0;i<40;i++) __G.schritt(1/60); }"); bild(f'3_spiel{nr+1}')
            if nr==0:
                pg.evaluate("()=>{ GNUI.G.m=9; GNUI.G.g=15; GNUI.G.st='aus'; localStorage.setItem('rookie2_gotnext',JSON.stringify(GNUI.G)); KARH.heim(); GNUI.auf(); }"); bild('4_verloren'); tipp('#kW')
            pg.evaluate("m=>{ GNUI.G.m=15; GNUI.G.g=m; GNUI.G.st=GNUI.G.nr==2?'ende':'sieg'; localStorage.setItem('rookie2_gotnext',JSON.stringify(GNUI.G)); KARH.heim(); GNUI.auf(); }",[9,3,14][nr]); bild(f'5_nach{nr+1}')
            if nr<2:
                tipp('[data-i][aria-pressed=false]:not([disabled])') if nr==0 else None; bild(f'5b_anderer{nr+1}'); tipp('#kT')
        tipp('#kW'); bild('6_neu')
    if T=='spiel': # ART=klug|rechts|... Gewohnheit des Testspielers, TEST=1 schaltet die Testansicht ein
        pg.evaluate('s=>{ window.__stufe=s; }',int(os.environ.get('STUFE','0')))
        pg.evaluate('''async nr=>{ const q=async f=>await (await fetch('dev/'+f)).text(), lad=(t,r)=>{ const m={exports:{}}; new Function('module','require','process',t)(m,r,{env:{}}); return m.exports; }, W=x=>({Sim,DT,rimD,dist,hyp,clamp,rand,TEAMS});
          const D=lad((await q('bots_def.js')).replace(/if\\(require\\.main[\\s\\S]*/,''),W), B=lad(await q('labor_bots.js'),x=>x.includes('bots_def')?D:W()); __G.SV.tipps=__G.SV.tippsD=9;
          window.__log=[]; let b=null,s0=null,d0=null; window.__n=0; const alt=Sim.prototype.step; Sim.prototype.step=function(){ if(this.gn&&__G.state==='play'){ if(this.ft){ const h=this.hero; if(this.mine&&this.phase==='live'&&!h.shot&&!this.over&&this.ft.t>.5) this.press(); if(h.shot&&!h.shot.done&&h.shot.mp>=h.shot.pt) this.release(0); } else { if(s0!==this||d0!==this.def){ s0=this; d0=this.def; if(!d0) window.__n++; b=B.bot(window.__art)(!d0,{ang:{a:[]}}); } b(this); if(this.phase!=='live'&&!this.def&&!this.inp.m) this.inp={x:0,z:-1,m:.6}; } } alt.call(this); }; window.__stick=()=>__G.sim.inp;
          const r=__G.B.r,re=r.render; window.__male=()=>{ r.render=re; __G.schritt(1/60); r.render=()=>{}; }; r.render=()=>{};
          const G=GOTNEXT.neu(); GOTNEXT.waehle(G,'slasher'); G.nr=nr; if(window.__stufe) GOTNEXT.GW.spiele[nr].st=window.__stufe; localStorage.setItem('rookie2_gotnext',JSON.stringify(G)); GNUI.auf(); document.getElementById('kW').click(); }''',NR)
        pg.evaluate("a=>{ window.__art=a; }",os.environ.get('ART','klug'))
        os.environ.get('STUFE') and print('Stufe',os.environ['STUFE'])
        takt=float(os.environ.get('TAKT','3')); i=0; T0=0
        while i<int(os.environ.get('MAX','60')):
            r=pg.evaluate('''takt=>{ for(let k=0;k<takt*60;k++){ if(__G.state!=='play') return {ende:1}; const s=__G.sim; let z=null; const st=s.emit; __G.schritt(1/60); const m=s.gn&&s.gn.mem.b; if(m&&m.ruf!==window.__ruf&&m.ruf>=0&&!s.def){ window.__ruf=m.ruf; for(let j=0;j<16;j++) __G.schritt(1/60); __male(); return {ruf:1,n:window.__n,p:__G.pts+':'+__G.geg}; } window.__ruf=m?m.ruf:null; } __male(); return {n:window.__n,p:__G.pts+':'+__G.geg}; }''',takt)
            if r.get('ende'): break
            pg.wait_for_timeout(30); pg.screenshot(path=f'{O}/s{i:03}{"_ruf" if r.get("ruf") else ""}.png'); i+=1
        pg.wait_for_timeout(400); print('Ende',pg.evaluate("()=>[GNUI.G.st,GNUI.G.m,GNUI.G.g,document.getElementById('kar').innerText.slice(0,40),JSON.stringify(GNUI.G.mem.b.r)]"),i,'Bilder')
    pg.wait_for_timeout(1700); print(pg.evaluate("()=>DATEN.text().split('\\n').filter(z=>/^Platzhirsch|^Fehler/.test(z)).join('\\n')"))
    if errs: print('FEHLER',errs[:5])
    b.close()
