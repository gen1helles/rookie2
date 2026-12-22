# Bilder zu Fastbreak, Defense-Varianten und Markenzeichen: python3 dev/test_lagen.py Ordner [fb|vari|mz|licht]
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from seite import *
from PIL import Image
import io
OUT=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else 'fb'; os.makedirs(OUT,exist_ok=True)
def folge(pg,name,bilder,cols=6,crop=None):
    W,H=bilder[0].size; rows=(len(bilder)+cols-1)//cols; o=Image.new('RGB',(W*cols,H*rows))
    for i,m in enumerate(bilder): o.paste(m,((i%cols)*W,(i//cols)*H))
    if o.width>1500: o=o.resize((1500,int(o.height*1500/o.width)))
    o.save(os.path.join(OUT,name+'.jpg'),quality=88)
def bild(pg,um=None):
    im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=90)))
    if um: # Ausschnitt um einen Spieler
        q=pg.evaluate("a=>{const s=__G.sim,p=a==='d'?(s.dp?s.dp.d:s.onBall):s.hero;return __G.B.proj(p.x,1,p.z)}",um); r=im.width/390; w=95*r; x=min(max(q['x']*r,w),im.width-w); y=min(max(q['y']*r,w),im.height-w); im=im.crop((int(x-w),int(y-w),int(x+w),int(y+w)))
    return im
LAUF="n=>{for(let i=0;i<n;i++){ window.__ctl&&__ctl(__G.sim); __G.schritt(1/60); }}"
def warte(pg,was): # laufen lassen, bis der nächste Angriff da ist
    for i in range(30):
        if pg.evaluate('!!('+was+')'): return
        pg.evaluate(LAUF,12); pg.wait_for_timeout(60)
    raise Exception('nie: '+was)
def los(pg,ort='h5'): pg.evaluate("o=>{ __G.SV.ort=o; __G.SV.tipps=9; __G.SV.tippsD=9; window.__stick=()=>__k||{x:0,z:0,m:0}; window.__k=null; document.getElementById('heim').hidden=true; __G.serie('partie'); }",ort)
with sync_playwright() as p:
    b,pg,errs=open_page(p,dpr=1)
    if TEIL=='fb':
        for art in sys.argv[3:] or ['allein','jagd','eins','zwei','drei']:
            pg.evaluate("a=>{window.brkWahl=()=>a}",art); los(pg); pg.evaluate("()=>{const s=__G.sim; s.phase='live'; s.end('miss');}"); warte(pg,'__G.sim.def'); pg.evaluate("()=>{const s=__G.sim; s.phase='live'; s.steal(s.hero);}"); warte(pg,'__G.sim.brk')
            assert pg.evaluate("!!__G.sim.brk&&!__G.sim.def"),'kein Fastbreak'
            pg.evaluate("()=>{ window.__ctl=s=>{ const h=s.hero,d=Math.hypot(h.x,h.z); if(s.mine&&!s.over){ if(d<2.6&&!h.shot) s.press(); if(h.shot&&!h.shot.done&&h.shot.mp>=.79) s.release(); } window.__k=s.phase==='live'?{x:-h.x*.05,z:-1,m:1}:null; } }")
            B=[]
            for i in range(12): B.append(bild(pg)); pg.evaluate(LAUF,28)
            folge(pg,'fb_'+art,B); print(art,pg.evaluate("[__G.pts,__G.sim.over&&__G.sim.over.why]"))
            warte(pg,'!__G.sim.brk'); print(' danach',pg.evaluate("[!!__G.sim.brk,__G.side,__G.B.cz.toFixed(1)]")); pg.evaluate("window.__ctl=null")
    if TEIL=='vari':
        for art in ['eng','sink','doppel','finte']:
            pg.evaluate("a=>{window.variWahl=()=>a}",art); los(pg); pg.evaluate("()=>{ window.__ctl=s=>{ window.__k=s.hero.z>7.2?{x:0,z:-1,m:.7}:null; } }"); B=[]; pg.evaluate(LAUF,30)
            for i in range(10): pg.evaluate(LAUF,9); B.append(bild(pg,'d'))
            folge(pg,'vari_'+art,B,5); pg.screenshot(path=os.path.join(OUT,'vari_ganz_'+art+'.png')); pg.evaluate("window.__ctl=null")
    if TEIL=='mz':
        pg.evaluate("()=>{ window.variWahl=()=>''; for(const k of ['lay','mid','drei','drib','speed']) __G.SV[k]=95; }")
        los(pg); pg.evaluate("()=>{ const s=__G.sim,h=s.hero; h.x=2; h.z=6.6; s.phase='live'; let t=0; window.__ctl=s=>{ t+=1/60; window.__k=t<.55?{x:-.8,z:-.5,m:1}:t<.82?{x:.85,z:-.5,m:1}:t<1.3?{x:-.85,z:-.5,m:1}:{x:0,z:-1,m:1}; } }"); B=[]; pg.evaluate(LAUF,28)
        for i in range(15): pg.evaluate(LAUF,3); B.append(bild(pg,'h'))
        folge(pg,'mz_doppel',B,5)
        los(pg); pg.evaluate("()=>{ const s=__G.sim,h=s.hero; h.x=1.2; h.z=5.4; h.vz=-5; s.phase='live'; s.D.forEach((d,i)=>{ if(i) d.z=6; }); const d=s.D[0]; d.x=.4; d.z=1.9; let r=0; window.__ctl=s=>{ const h=s.hero; if(!s.over&&!r){ d.x=.45; d.z=1.75; d.stun=0; } window.__k={x:-h.x*.15,z:-1,m:1}; if(!r&&Math.hypot(h.x,h.z)<3.1){ s.press(); r=1; } if(h.shot&&!h.shot.done&&h.shot.mp>=.795) s.release(); } }"); B=[]
        for i in range(15): pg.evaluate(LAUF,6); B.append(bild(pg,'h'))
        folge(pg,'mz_poster',B,5); print('Poster',pg.evaluate("[__G.sim.last&&__G.sim.last.poster,__G.pts]"))
        los(pg); pg.evaluate("()=>{ const s=__G.sim,h=s.hero; h.x=.5; h.z=8.6; s.phase='live'; let r=0,t=0; window.__ctl=s=>{ t++; window.__k=null; const h=s.hero; if(!r&&t>20){ s.press(); r=1; } if(h.shot&&!h.shot.done&&h.shot.mp>=.795) s.release(); } }"); B=[]
        for i in range(12): pg.evaluate(LAUF,14); B.append(bild(pg))
        folge(pg,'mz_logo',B); print('Logo',pg.evaluate("[__G.sim.last&&__G.sim.last.logo,__G.pts]"))
    if TEIL=='licht': # kurzer Stromausfall
        los(pg); pg.evaluate(LAUF,30); pg.evaluate("__G.B.finster()"); B=[]
        for n in [6,30,60,60,60,60,60,20]: pg.evaluate(LAUF,n); B.append(bild(pg))
        folge(pg,'licht',B,4)
    print('Fehler',errs); b.close()
