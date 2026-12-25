# Wer wirft, wer wird gezeigt: python3 dev/test_werfer.py Ordner [frei|pass|sieg|luft]. luft: Siegwurf per Tip-in und Alley-oop, die Wiederholung zeigt ihn. frei: Der gefoulte Mitspieler wirft seine Freiwürfe selbst. pass: Der Gegner holt vor dem riskanten Pass sichtbar aus. sieg: Nach einem Korb zur Führung und einem späteren Assist zeigt die Wiederholung den Assist
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from seite import *
from PIL import Image
import io
OUT=sys.argv[1]; TEIL=sys.argv[2:] or ['frei','pass','sieg']; os.makedirs(OUT,exist_ok=True)
bild=lambda pg:Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=90)))
def folge(name,B,cols):
    W,H=B[0].size; o=Image.new('RGB',(W*cols,H*((len(B)+cols-1)//cols)))
    for i,m in enumerate(B): o.paste(m,((i%cols)*W,(i//cols)*H))
    o.save(os.path.join(OUT,name+'.jpg'),quality=88)
# Gezeichnet wird nur das letzte Bild
LAUF="([n,was])=>{ const R=__G.B.r,z=R.render; R.render=()=>{}; let i=0; for(;i<n&&!(was&&eval(was));i++){ window.__ctl&&__ctl(__G.sim); __G.schritt(1/60); } R.render=z; __G.B.r.render(__G.B.scene,__G.B.cam); return was?!!eval(was):true; }"
lauf=lambda pg,n:pg.evaluate(LAUF,[n,''])
def bis(pg,was,n=300):
    for i in range(12): # der Wechsel zur nächsten Szene läuft in echter Zeit
        if pg.evaluate(LAUF,[n//12,was]): return
        pg.wait_for_timeout(120)
    raise Exception('nie: '+was)
START="o=>{ window.variWahl=()=>''; for(const k of ['lay','mid','drei','drib','speed']) __G.SV[k]=95; __G.SV.ort=o; __G.SV.tipps=__G.SV.tippsD=9; window.__ctl=null; window.__stick=()=>({x:0,z:0,m:0}); document.getElementById('heim').hidden=true; __G.serie('partie'); }"
# wer (0 Lukas, sonst Mitspieler nach einem Pass) trifft allein aus der Mitte
KORB="wer=>{ const s=__G.sim,h=s.hero; s.phase='live'; h.x=-2; h.z=6.2; s.D.forEach((d,i)=>{ d.x=(i%2?-1:1)*6.5; d.z=9; d.stun=9; }); s.O.forEach((o,i)=>{ if(i&&i!==wer){ o.x=o.spot[0]=(i%2?-6.8:6.8); o.z=o.spot[1]=9; } }); if(wer){ const m=s.A[wer]; m.x=m.spot[0]=2.5; m.z=m.spot[1]=4; s.lern=1; } let t=0; window.__ctl=q=>{ if(q!==s) return; t++; if(s.ball.st==='shot'&&window.__knapp) __G.gt=Math.min(__G.gt,.5); if(wer){ if(t===30) s.pass(wer); if(s.ball.holder===s.A[wer]&&!s.A[wer].shot&&!s.over) s.mateWurf(s.A[wer],4.7,0); return; } if(t===5) s.press(); if(h.shot&&!h.shot.done&&h.shot.mp>=.795) s.release(); }; }"
with sync_playwright() as p:
    b,pg,errs=open_page(p,dpr=1)
    if 'frei' in TEIL:
        for ort,n in [('h5',5),('frei',3)]:
            for wer in ([0,2,4] if n==5 else [1]):
                pg.evaluate(START,ort); pg.evaluate("w=>{ const s=__G.sim; s.phase='live'; s.ball.holder=s.A[w]; s.shootFoul(s.D[0],false,s.A[w]); s.end('foul',{art:'shooting',by:s.D[0],ft:2,an:s.sf.an}); }",wer); bis(pg,'__G.sim.ft'); lauf(pg,40)
                q=pg.evaluate("[__G.sim.A.indexOf(__G.sim.H),__G.sim.ftFremd,document.getElementById('wurf').hidden]"); assert q==[wer,wer>0,wer>0],q
                pg.screenshot(path=os.path.join(OUT,'frei_%s_%d.png'%(ort,wer)))
                if wer: bis(pg,"!__G.sim.ft",900); print('Freiwürfe',ort,wer,'Punkte',pg.evaluate('__G.pts'),'danach verteidigen',pg.evaluate('__G.sim.def'))
    if 'pass' in TEIL:
        pg.evaluate(START,'h5'); pg.evaluate("()=>{const s=__G.sim; s.phase='live'; s.end('miss');}"); bis(pg,'__G.sim.def')
        pg.evaluate("()=>{ const s=__G.sim,h=s.hero; s.sz=null; s.star={i:3,f:0,m:0}; s.phase='live'; const p=s.H,w=s.O[1]; p.x=-1.5; p.z=8; w.x=w.spot[0]=5; w.z=w.spot[1]=5; h.x=.9; h.z=5.4; s.rk={ab:.05,t:0}; }"); B=[]
        bis(pg,'__G.sim.rz')
        for i in range(12): B.append(bild(pg)); lauf(pg,5)
        folge('pass',B,6); print('Pass',pg.evaluate("[__G.sim.ball.st,!!__G.sim.rz]"))
    if 'sieg' in TEIL:
        for erst,dann in [(0,3),(3,0)]:
            pg.evaluate(START,'h5'); pg.evaluate("__G.gt=28; window.__knapp=0"); pg.evaluate(KORB,erst); bis(pg,'__G.sim.over'); assert pg.evaluate("__G.auf.tor&&__G.auf.tor.wer")==erst,'erster Korb nicht aufgenommen'
            bis(pg,'__G.sim.def'); pg.evaluate("()=>{ window.__ctl=null; const s=__G.sim; s.phase='live'; s.end('miss'); }"); bis(pg,'!__G.sim.def'); pg.evaluate(KORB,dann); pg.evaluate("__G.gt=6; window.__knapp=1"); bis(pg,'__G.sim.over'); bis(pg,'__G.wh',600); B=[]
            print('Wiederholung nach',erst,'dann',dann,pg.evaluate("[__G.pts,__G.sim.over.why,__G.sim.kontaktH,__G.gt]"),'zeigt',pg.evaluate("[__G.auf.tor.wer,__G.auf.tor.von>0]")); assert pg.evaluate("__G.auf.tor.wer")==dann,'falsche Szene'
            while pg.evaluate("!!__G.wh&&!__G.wh.aus") and len(B)<30: B.append(bild(pg)); lauf(pg,18)
            folge('sieg_%d_%d'%(erst,dann),B,8); pg.wait_for_timeout(300); lauf(pg,5)
    if 'luft' in TEIL:
        src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bots_szenen.js')).read(); bot=src[src.index('const g=()=>{let u=0'):src.index('module.exports={mk,chance}')]
        pg.evaluate("b=>{ window.__mach=new Function('rand','clamp','hyp','rimD','dist','DT','mkOff','D','go',b+';return chance')(rand,clamp,hyp,rimD,dist,DT,()=>s=>{s.inp={x:0,z:0,m:0}},{mk:()=>s=>{}},(s,x,z)=>{ const h=s.hero,dx=x-h.x,dz=z-h.z,l=hyp(dx,dz); s.inp=l<.12?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m:Math.min(1,l*2.5)}; }); }",bot)
        for art,k in [('nachsetzen','tip'),('alleyoop','lob')]:
            pg.evaluate("a=>{ REGIE.wahl=(P,B,o)=>o.seite==='off'?a:''; }",art)
            for v in range(30):
                pg.evaluate(START,'h5'); pg.evaluate("()=>{ __G.gt=20; __G.SV.lay=95; const s=__G.sim,b=__mach('gut'); if(s.ns) s.ns.rein=0; window.__stick=()=>s.inp; window.__ctl=q=>{ if(q!==s||s.over) return; if(s.ob) s.phase='live'; b(s); if(s.last&&s.last.still&&s.ball.st==='shot') __G.gt=Math.min(__G.gt,.5); }; }")
                bis(pg,'__G.sim.over',1500)
                if pg.evaluate("k=>__G.pts===2&&__G.sim.last[k]===1&&__G.sim.over.why==='score'",k): break
            else: raise Exception('kein Treffer '+art)
            r=pg.inner_text('#ruf'); bis(pg,'__G.wh',600); B=[]; print(art,'Ruf',r,'zeigt',pg.evaluate("[__G.auf.tor.wer,__G.auf.tor.dunk,__G.auf.wurf&&__G.auf.wurf.t.toFixed(2),__G.auf.tor.t.toFixed(2),!!__G.auf.tor.von]")); assert pg.evaluate("__G.auf.tor.wer")==0
            while pg.evaluate("!!__G.wh&&!__G.wh.aus") and len(B)<30: B.append(bild(pg)); lauf(pg,14)
            folge('luft_'+k,B,8); pg.wait_for_timeout(300); lauf(pg,5)
    print('Fehler',errs); b.close()
