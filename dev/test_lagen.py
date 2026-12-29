# Bilder zu Fastbreak, Defense-Varianten, Markenzeichen, Aktionen und Einwurf: python3 dev/test_lagen.py Ordner [fb|fbpass|vari|mz|moves|licht|zone|szenen]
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
        q=pg.evaluate("a=>{const s=__G.sim,p=a==='d'?(s.dp?s.dp.d:s.onBall):a==='b'?s.ball.holder||s.ball.to||s.hero:s.hero;return __G.B.proj(p.x,1,p.z)}",um); r=im.width/390; w=95*r; x=min(max(q['x']*r,w),im.width-w); y=min(max(q['y']*r,w),im.height-w); im=im.crop((int(x-w),int(y-w),int(x+w),int(y+w)))
    return im
LAUF="n=>{for(let i=0;i<n;i++){ window.__ctl&&__ctl(__G.sim); __G.schritt(1/60); }}"
def warte(pg,was): # laufen lassen, bis der nächste Angriff da ist
    for i in range(30):
        if pg.evaluate('!!('+was+')'): return
        pg.evaluate(LAUF,12); pg.wait_for_timeout(60)
    raise Exception('nie: '+was)
def los(pg,ort='h5'): pg.evaluate("o=>{ __G.SV.ort=o; __G.SV.tipps=9; __G.SV.tippsD=9; window.__stick=()=>__k||{x:0,z:0,m:0}; window.__k=null; document.getElementById('heim').hidden=true; __G.serie('partie'); }",ort)
# Zone, jede Art als Bildfolge über „Szene testen“: Der Ball läuft mit Pässen herum, alle 0,3 s ein Bild
def zone(pg):
    pg.evaluate("()=>{ if(!GNUI.testAn) for(let i=0;i<5;i++) document.getElementById('einT').click(); window.__stick=()=>({x:0,z:0,m:0}); __G.SV.tipps=9; }")
    for i,art in enumerate(['rein','spaet','breit','turm','falle']):
        pg.evaluate("()=>{ SPIEL.menue(); SPIEL.probenL(); }"); pg.evaluate("i=>document.querySelectorAll('#proben button')[i].click()",i)
        assert pg.evaluate('__G.sim.zn&&__G.sim.zn.art')==art,art
        pg.evaluate("()=>{ window.__ctl=s=>{ if(s.over||s.def) return; s.phase='live'; if(s.mine&&s.lz>.8&&s.catchT>.35){ let w=0,b=-1; for(let i=1;i<s.n;i++){ const o=s.openness(s.A[i]); if(i!==2&&o>b){ b=o; w=i; } } if(w) s.pass(w); } }; }")
        B=[bild(pg)]
        for k in range(11): pg.evaluate(LAUF,18); pg.wait_for_timeout(40); B.append(bild(pg))
        folge(pg,'zone_'+art,B); pg.evaluate('()=>{ window.__ctl=null; }'); print(art,'ok')
# Seltene Szenen der Defense (konter.js) über „Szene testen“, Lukas spielt sie gut: szenen [jagd,brems,zwei]
def szenen(pg,wer):
    pg.evaluate("()=>{ if(!GNUI.testAn) for(let i=0;i<5;i++) document.getElementById('einT').click(); window.__stick=()=>__k||{x:0,z:0,m:0}; __G.SV.tippsD=9; __G.SV.tipps=9; }")
    for name,titel,art in [('jagd','Hinterher',''),('brems','Er bremst',''),('zwei','Allein gegen zwei','')]:
        if wer and name not in wer: continue
        pg.evaluate("()=>{ SPIEL.menue(); SPIEL.probenL(); }"); pg.evaluate("t=>[...document.querySelectorAll('#proben button')].find(b=>b.textContent===t).click()",titel)
        assert pg.evaluate('__G.sim.def&&!!__G.sim.szDef'),name
        pg.evaluate("""a=>{ const z=__G.sim.hf; if(z&&a){ z.art=a; z.um=0; } window.__ctl=s=>{ const h=s.hero,p=s.ball.holder&&s.O.includes(s.ball.holder)?s.ball.holder:s.H,rd=Math.hypot(p.x,p.z)||1; window.__k=null; if(s.phase!=='live'||s.over) return; let t=null; if(s.kon&&!s.kon.aus) t=s.kon.lage==='jagd'?[p.x+p.vx*.2,p.z+p.vz*.2]:rd<5.6?[p.x/rd*2,p.z/rd*2]:null; else if(s.hf&&!s.hf.aus&&s.hf.weg&&(window.__w=(window.__w||0)+1/120)>.6){ window.__o=__o&&__o.s===s?__o:{s,p:[p.x/rd*2.2,p.z/rd*2.2]}; t=__o.p; } if(t){ const x=t[0]-h.x,q=t[1]-h.z,l=Math.hypot(x,q); if(l>.3) __k={x:x/l,z:q/l,m:1}; } const w=s.shooter(); if(w&&w.shot&&w.shot.lay&&w.y>.05&&s.knopf==='block') s.press(); }; window.__o=null; window.__w=0; }""",art)
        B=[bild(pg)]
        for k in range(17): pg.evaluate(LAUF,30 if titel=='Helfen' else 18); pg.wait_for_timeout(40); B.append(bild(pg))
        folge(pg,'szene_'+name,B); print(name,pg.evaluate('[__G.sim.over&&__G.sim.over.why,__G.sim.t.toFixed(1)]')); pg.evaluate('()=>{ window.__ctl=null; }')
# Kluge Gegner (klugnba.js): Lukas zieht gegen das Doppeln und spielt dann ab, der Ballführer täuscht den Handwechsel an
def klug(pg):
    pg.evaluate("()=>{ if(!GNUI.testAn) for(let i=0;i<5;i++) document.getElementById('einT').click(); __G.SV.tippsD=__G.SV.tipps=9; window.__stick=()=>__k||{x:0,z:0,m:0}; }")
    for name,titel in [('doppel','Klug gedoppelt'),('finte','Er täuscht an')]:
        pg.evaluate("()=>{ SPIEL.menue(); SPIEL.probenL(); }"); pg.evaluate("t=>[...document.querySelectorAll('#proben button')].find(b=>b.textContent===t).click()",titel); assert pg.evaluate('!!__G.sim.klug')
        pg.evaluate("()=>{ window.__ctl=s=>{ s.phase='live'; const h=s.hero; window.__k=null; if(s.over) return; if(s.def){ const m=h.man,x=m.x*.8-h.x,z=m.z*.8-h.z,l=Math.hypot(x,z)||1; window.__k=l>.2?{x:x/l,z:z/l,m:1}:null; } else if(s.mine){ if(s.frei&&s.dp.z>.9){ s.pass(s.A.indexOf(s.frei)); return; } window.__k={x:Math.sin(s.t*3)*.9,z:-.15,m:.7}; } }; }")
        B=[bild(pg)]
        for k in range(17): pg.evaluate(LAUF,20); pg.wait_for_timeout(40); B.append(bild(pg))
        folge(pg,'klug_'+name,B); print(name,pg.evaluate('[__G.sim.over&&__G.sim.over.why,__G.sim.t.toFixed(1)]')); pg.evaluate('()=>{ window.__ctl=null; }')
# Nachsetzen, Alley-oop, freier Ball (chancen.js), gespielt vom Testspieler: chancen [nach,oop,frei,ihrer], dazu die Szenen aus angriffe.js [zange,post,geben,letzter]. HECHT=1: Lukas hechtet immer, NAH=1: Ausschnitt
def chancen(pg,wer):
    src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bots_szenen.js')).read(); bot=src[src.index('const g=()=>{let u=0'):src.index('module.exports={mk,chance')]
    pg.evaluate("()=>{ if(!GNUI.testAn) for(let i=0;i<5;i++) document.getElementById('einT').click(); __G.SV.tippsD=__G.SV.tipps=__G.SV.tippsB=9; }")
    pg.evaluate("b=>{ window.__mach=new Function('rand','clamp','hyp','rimD','dist','DT','mkOff','D','go',b+';return chance')(rand,clamp,hyp,rimD,dist,DT,()=>s=>{s.inp={x:0,z:0,m:0}},{mk:()=>s=>{s.inp={x:0,z:0,m:0}}},(s,x,z)=>{ const h=s.hero,dx=x-h.x,dz=z-h.z,l=hyp(dx,dz); s.inp=l<.12?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m:Math.min(1,l*2.5)}; }); }",bot)
    for name,titel in [('nach','Nachsetzen'),('oop','Alley-oop'),('frei','Freier Ball'),('ihrer','Ball erobern'),('zange','Falle'),('post','Rücken zum Korb'),('geben','Doppelpass'),('letzter','Letzter Angriff')]:
        if wer and name not in wer: continue
        pg.evaluate("()=>{ SPIEL.menue(); SPIEL.probenL(); }"); pg.evaluate("t=>[...document.querySelectorAll('#proben button')].find(b=>b.textContent===t).click()",titel)
        pg.evaluate("hecht=>{ const s=__G.sim,b=__mach('gut'); let w=0; if(s.ns) s.ns.rein=0; window.__stick=()=>s.inp; window.__ctl=s2=>{ if(s2!==s||s.over) return; if(s.ob) s.phase='live'; if(s.phase==='live') w+=1/120; b(s); if(hecht&&s.rollt&&!s.hero.hecht&&dist(s.hero,s.ball)<1.5&&w>.1) s.press(); }; }",os.environ.get('HECHT'))
        um='h' if os.environ.get('NAH') else None; pg.evaluate(LAUF,int(os.environ.get('AB',0))); B=[]
        for k in range(int(os.environ.get('BILDER',18))): pg.evaluate(LAUF,int(os.environ.get('SCHRITT',16))); pg.wait_for_timeout(40); B.append(bild(pg,um))
        folge(pg,'chance_'+name,B); print(name,pg.evaluate('[__G.sim.over&&__G.sim.over.why,__G.sim.t.toFixed(1)]')); pg.evaluate('()=>{ window.__ctl=null; }')
with sync_playwright() as p:
    b,pg,errs=open_page(p,dpr=1)
    if TEIL=='chancen': chancen(pg,sys.argv[3].split(',') if len(sys.argv)>3 else None)
    if TEIL=='klug': klug(pg)
    if TEIL=='zone':
        zone(pg)
    if TEIL=='szenen': szenen(pg,sys.argv[3].split(',') if len(sys.argv)>3 else None)
    if TEIL=='fb':
        for art in sys.argv[3:] or ['allein','jagd','eins','zwei','drei']:
            pg.evaluate("a=>{window.brkWahl=()=>a}",art); los(pg); pg.evaluate("()=>{const s=__G.sim; s.phase='live'; s.end('miss');}"); warte(pg,'__G.sim.def'); pg.evaluate("()=>{const s=__G.sim; s.phase='live'; s.steal(s.hero);}"); warte(pg,'__G.sim.brk')
            assert pg.evaluate("!!__G.sim.brk&&!__G.sim.def"),'kein Fastbreak'
            pg.evaluate("()=>{ window.__ctl=s=>{ const h=s.hero,d=Math.hypot(h.x,h.z); if(s.mine&&!s.over){ if(d<2.6&&!h.shot) s.press(); if(h.shot&&!h.shot.done&&h.shot.mp>=.79) s.release(); } window.__k=s.phase==='live'?{x:-h.x*.05,z:-1,m:1}:null; } }")
            B=[]
            for i in range(12): B.append(bild(pg)); pg.evaluate(LAUF,28)
            folge(pg,'fb_'+art,B); print(art,pg.evaluate("[__G.pts,__G.sim.over&&__G.sim.over.why]"))
            warte(pg,'!__G.sim.brk'); print(' danach',pg.evaluate("[!!__G.sim.brk,__G.side,__G.B.cz.toFixed(1)]")); pg.evaluate("window.__ctl=null")
    if TEIL=='fbpass': # Pass im Fastbreak: zum Mitläufer (vorn) und zu einem aus der zweiten Reihe (hinten), ab 9 m vor dem Korb. Wer läuft, muss dribbeln (nah dahinter: Ausschnitt um den Ball)
        for wer in [a for a in sys.argv[3:] if a!='nah'] or ['vorn','hinten']:
            pg.evaluate("window.brkWahl=()=>'zwei'"); los(pg); pg.evaluate("()=>{const s=__G.sim; s.phase='live'; s.end('miss');}"); warte(pg,'__G.sim.def'); pg.evaluate("()=>{const s=__G.sim; s.phase='live'; s.steal(s.hero);}"); warte(pg,'__G.sim.brk')
            pg.evaluate("v=>{ window.__p=0; window.__ctl=s=>{ const h=s.hero; if(!__p&&s.mine&&h.z<9){ const L=s.O.filter(q=>q!==h&&s.brk.M.includes(q)===(v==='vorn')).sort((a,b)=>a.z-b.z); s.pass(L[0].i); window.__p=1; } window.__k=s.phase==='live'&&h.z>5?{x:0,z:-1,m:__p?.5:1}:null; } }",wer)
            for i in range(400):
                pg.evaluate(LAUF,2)
                if pg.evaluate('__p'): break
            B=[]
            for i in range(24): B.append(bild(pg,'b' if 'nah' in sys.argv else None)); pg.evaluate(LAUF,4)
            folge(pg,'fbpass_'+wer,B); print(wer,pg.evaluate("[__G.sim.over&&__G.sim.over.why,__G.sim.ball.holder&&__G.sim.ball.holder.i]")); pg.evaluate("window.__ctl=null")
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
    if TEIL=='moves': # Stepback, Spin Move, Eurostep, Floater, Alley-oop (Pass und Fang), Block ohne Ball, Einwurf
        pg.evaluate("()=>{ window.variWahl=()=>''; for(const k of ['lay','mid','drei','drib','speed']) __G.SV[k]=82; }")
        FREI="s.phase='live'; s.zsNeu(); s.zs.t=99; s.mvKlappt=()=>true; s.D.forEach((d,i)=>{ if(i){ d.x=s.O[i].x; d.z=s.O[i].z+.6; } });"
        SCHUSS="if(h.shot&&!h.shot.done&&h.shot.mp>=.795) s.release();"
        ART={
         'step':("const h=s.hero,d=s.D[0]; h.x=1.5; h.z=7.6; h.vz=-4; d.x=1.3; d.z=6; let t=0; window.__ctl=s=>{ t+=1/60; window.__k=t<.42?{x:-.1,z:-1,m:1}:t<.6?{x:.2,z:1,m:1}:null; if(t>.86&&!h.shot&&s.mine) s.press(); "+SCHUSS+" }",4,'h'),
         'dreh':("const h=s.hero,d=s.D[0]; h.x=1.8; h.z=6.4; h.vz=-4; let t=0; window.__ctl=s=>{ t+=1/60; if(t<.36){ d.x=h.x*.8; d.z=h.z-1; d.stun=0; } window.__k=t<.36?{x:-.2,z:-1,m:1}:{x:-1,z:-.3,m:1}; if(t>.62) window.__k={x:-h.x*.3,z:-1,m:1}; }",3,'h'),
         'euro':("const h=s.hero,d=s.D[0]; h.x=1.4; h.z=4.6; h.vz=-5; let r=0; window.__ctl=s=>{ if(!r){ d.x=h.x*.55; d.z=1.7; d.stun=0; } window.__k={x:-h.x*.2,z:-1,m:1}; if(!r&&Math.hypot(h.x,h.z)<3){ s.press(); r=1; } "+SCHUSS+" }",4,'h'),
         'float':("const h=s.hero,d=s.D[0]; h.x=.8; h.z=6; h.vz=-5; let r=0; window.__ctl=s=>{ if(!r){ d.x=.2; d.z=1.3; d.stun=0; } window.__k={x:-h.x*.15,z:-1,m:1}; if(!r&&Math.hypot(h.x,h.z)<4){ s.press(); r=1; } "+SCHUSS+" }",5,'h'),
         'lob':("const h=s.hero,m=s.O[4]; h.x=-3; h.z=6.6; m.x=1.8; m.z=3.8; m.vx=-1.5; m.vz=-4; m.act='cut'; s.D[4].x=3.4; s.D[4].z=5.4; s.D[4].stun=1; for(const i of [0,1,2,3]){ s.D[i].z=6.5; s.D[i].stun=1; } window.__k=null; s.throwTo(h,m); window.__ctl=null;",5,''),
         'lobich':("const h=s.hero,m=s.O[2]; s.st.lay=.9; h.x=2.2; h.z=3.6; h.vz=-4; h.vx=-2; s.ball.holder=m; m.x=-3; m.z=7; for(const d of s.D){ d.z=6.5; d.stun=1; } s.O[1].x=4; s.O[1].z=7; s.O[3].x=-4.6; s.O[3].z=5; s.O[4].x=-5; s.O[4].z=2; s.wir.q=1; const M=Math.random; Math.random=()=>.01; s.throwTo(m,h); Math.random=M; let n=0; window.__ctl=s=>{ window.__k={x:-h.x*.3,z:-.8,m:1}; if(s.ball.st==='pass'&&s.ball.t/s.ball.T>.6&&!n){ n=1; s.press(); } }",5,''),
        }
        ART['einwurf']=("s.obOpt={art:'einwurf',blind:0}; s.ein=1; s.zeit=2.2; s.reset(); s.phase='live'; let t=0; window.__ctl=s=>{ const h=s.hero,S=s.ob?s.ob.s:1; t+=1/60; window.__k=s.ohne&&t>.5?{x:S*.85,z:.5,m:1}:null; if(!s.ohne&&s.mine&&!h.shot&&s.clock<1.4) s.press(); "+SCHUSS+" }",14,'')
        for art in sys.argv[3:] or list(ART):
            c,n,um=ART[art]; los(pg); pg.evaluate("()=>{ const s=__G.sim; "+FREI+c+" }"); B=[]
            for i in range(15): B.append(bild(pg,um)); pg.evaluate(LAUF,n)
            folge(pg,'mv_'+art,B,5); print(art,pg.evaluate("[__G.pts,__G.sim.over&&__G.sim.over.why,JSON.stringify(__G.sim.last)]")); pg.evaluate("window.__ctl=null")
    if TEIL=='licht': # kurzer Stromausfall
        los(pg); pg.evaluate(LAUF,30); pg.evaluate("__G.B.finster()"); B=[]
        for n in [6,30,60,60,60,60,60,20]: pg.evaluate(LAUF,n); B.append(bild(pg))
        folge(pg,'licht',B,4)
    print('Fehler',errs); b.close()
