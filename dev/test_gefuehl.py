# Bilder zum Spielgefühl: python3 dev/test_gefuehl.py Ordner [netz|jubel|sieg|brett] [frei|h5]. Meldet auch, ob Wiederholung, Aufnahme und Vibration tun, was sie sollen.
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from seite import *
from PIL import Image
import io
OUT=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else 'netz'; ORT=sys.argv[3] if len(sys.argv)>3 else 'h5'; os.makedirs(OUT,exist_ok=True)
def folge(name,B,cols):
    W,H=B[0].size; o=Image.new('RGB',(W*cols,H*((len(B)+cols-1)//cols)))
    for i,m in enumerate(B): o.paste(m,((i%cols)*W,(i//cols)*H))
    if o.width>1500: o=o.resize((1500,int(o.height*1500/o.width)))
    o.save(os.path.join(OUT,name+'.jpg'),quality=88)
def bild(pg,um=None,r=60):
    im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=90)))
    if um:
        q=pg.evaluate("a=>{const p=a==='h'?__G.sim.hero:{x:0,z:0};return __G.B.proj(p.x,a==='h'?1.2:3,p.z)}",um); k=im.width/390; w=r*k; x=min(max(q['x']*k,w),im.width-w); y=min(max(q['y']*k,w),im.height-w); im=im.crop((int(x-w),int(y-w),int(x+w),int(y+w)))
        if im.width<300: im=im.resize((300,300))
    return im
# Gezeichnet wird nur das letzte Bild, sonst dauert es ohne Grafikkarte zu lange
LAUF="n=>{const R=__G.B.r,z=R.render; for(let i=0;i<n;i++){ R.render=i<n-1?()=>{}:z; window.__ctl&&__ctl(__G.sim); __G.schritt(1/60); } R.render=z; }"
STILL="([was,n])=>{const R=__G.B.r,z=R.render; R.render=()=>{}; let i=0; for(;i<n&&!eval(was);i++){ window.__ctl&&__ctl(__G.sim); __G.schritt(1/60); } R.render=z; __G.B.r.render(__G.B.scene,__G.B.cam); return [!!eval(was),i]; }"
def los(pg): pg.wait_for_timeout(500); pg.evaluate("o=>{ window.__vib=[]; navigator.vibrate=v=>{__vib.push(v);return true}; window.variWahl=()=>''; for(const k of ['lay','mid','drei','drib','speed']) __G.SV[k]=95; __G.SV.ort=o; __G.SV.tipps=__G.SV.tippsD=9; window.__k=null; window.__stick=()=>__k||{x:0,z:0,m:0}; document.getElementById('heim').hidden=true; __G.serie('partie'); }",ORT)
# Wurf von (x,z), alle Verteidiger weit weg. mp: Zeitpunkt des Loslassens
def wurf(pg,x,z,mp=.8,vz=0): pg.evaluate("([x,z,mp,vz])=>{ const s=__G.sim,h=s.hero; h.x=x; h.z=z; h.vz=vz; s.phase='live'; s.D.forEach((d,i)=>{ d.x=(i%2?-1:1)*6; d.z=9; d.vx=d.vz=0; }); let r=0,t=0; window.__ctl=s=>{ if(s!==__s0) return; const h=s.hero; t++; if(vz&&!r) window.__k={x:-h.x*.1,z:-1,m:1}; if(!r&&(vz?Math.hypot(h.x,h.z)<3.1:t>2)){ s.press(); r=1; } if(h.shot&&!h.shot.done&&h.shot.mp>=mp-.005){ s.release(); if(vz) window.__k=null; } }; window.__s0=s; }",[x,z,mp,vz])
def bis(pg,was,n=400):
    ok,i=pg.evaluate(STILL,[was,n])
    if not ok: print('NIE',was)
    return ok and i+1
with sync_playwright() as p:
    b,pg,errs=open_page(p,dpr=3 if TEIL=='netz' else 1.5)
    if TEIL=='netz':
        for name,a in {'swish':(1,8.2 if ORT=='h5' else 7,.8,0),'dunk':(.8,5.2,.8,-5),'ring':(-2,6.6,.88,0)}.items():
            los(pg); wurf(pg,*a); bis(pg,"__G.sim.ball.st==='shot'&&__G.sim.ball.t>__G.sim.ball.T-.05"); B=[]
            for i in range(12): B.append(bild(pg,'r',26)); pg.evaluate(LAUF,2 if i<8 else 5)
            folge('netz_'+name+'_'+ORT,B,6); print(name,pg.evaluate("[__G.pts,__G.sim.ball.st,JSON.stringify(__vib)]"))
    if TEIL=='jubel':
        B=[]
        for g in ['klatsch','faust','muskeln','bogen','fluegel','schulter','ohr','leise','klein','kopfH','huefte','aerger','unschuld','finger','himmel']:
            los(pg); wurf(pg,1.5,6); bis(pg,"__G.sim.over"); pg.evaluate(LAUF,30); pg.evaluate("g=>{ __G.jubel(__G.figs[0],g,3); __G.figs[0].miene(/kopfH|huefte|aerger/.test(g)?'trau':g==='unschuld'?'oh':'schrei',3); __G.sim.D.forEach(d=>{ d.x+=5; }); }",g)
            for n in (22,14): pg.evaluate(LAUF,n); B.append(bild(pg,'h',55))
        folge('jubel_'+ORT,B,6)
        los(pg); wurf(pg,1.5,7.6); bis(pg,"__G.sim.over"); pg.evaluate(LAUF,20); print('von selbst',pg.evaluate("__G.figs[0].geste")); pg.evaluate("window.__k={x:0,z:1,m:1}"); pg.evaluate(LAUF,25); print('Joystick runter',pg.evaluate("[__G.figs[0].geste,__G.sim.hero.vz.toFixed(2)]"))
    if TEIL=='sieg':
        for name,a in {'mitte':(-3,4.5,.8,0),'dreier':(1.5,8.2 if ORT=='h5' else 7,.8,0),'ecke':(7 if ORT=='h5' else 6.2,.4,.8,0),'dunk':(.8,5.2,.8,-5),'daneben':(1.5,8,.9,0)}.items():
            if len(sys.argv)>4 and name not in sys.argv[4]: continue
            los(pg); wurf(pg,*a); pg.evaluate("__G.gt=%s"%(1.6 if name=='dunk' else .9)); bis(pg,"__G.sim.ball.st==='shot'"); n0=bis(pg,"__G.sim.ball.st!=='shot'")
            pg.evaluate(LAUF,40); B=[bild(pg)]; pg.evaluate(LAUF,60); B.append(bild(pg)); print(name,'Flug in Bildern',n0,pg.evaluate("[__G.pts,__G.gewonnen(),!!__G.sim.sieg,JSON.stringify(__vib)]"))
            if name=='daneben': folge('sieg_'+name+'_'+ORT,B,2); continue
            if not bis(pg,"__G.wh"): continue
            n=0
            while pg.evaluate("!!__G.wh&&!__G.wh.aus") and n<700:
                B.append(bild(pg)); pg.evaluate(LAUF,20); n+=20
            folge('sieg_'+name+'_'+ORT,B,8); pg.wait_for_timeout(300); pg.evaluate(LAUF,5); print(' Wiederholung',round(n/60,1),'s, danach',pg.evaluate("[__G.state,!!__G.wh,document.getElementById('fTitel').textContent,__G.figs.every(f=>f.g.visible)]"))
    if TEIL=='brett':
        los(pg); wurf(pg,.8,5.2,.8,-5); bis(pg,"__G.sim.over"); pg.evaluate("__G.scherben()"); B=[]
        for i in range(6): B.append(bild(pg,'r',110)); pg.evaluate(LAUF,6)
        folge('brett_'+ORT,B,6)
    print('Fehler',errs); b.close()
