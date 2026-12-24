# Dunks, Korbleger, Kontakt, Gesichter und Gesten als Bildfolge: python3 dev/test_bewegung.py Ordner [dunk|lay|kontakt|gesicht|geste|bank|fehl] [frei|h5]
# NAH=1.9 rückt die Kamera dichter heran (sonst nah von der Seite, mit SPIEL=1 davor wie im Spiel).
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from seite import *
from PIL import Image,ImageDraw
import io
OUT=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else 'dunk'; ORT=sys.argv[3] if len(sys.argv)>3 else 'h5'; SPIEL=bool(os.environ.get('SPIEL')); os.makedirs(OUT,exist_ok=True)
# n Bilder rechnen, nur das letzte zeichnen. Kamera: nah und tief auf den Spieler w oder wie im Spiel
LAUF="([n,nah,w])=>{ const B=__G.B,R=B.r,z=R.render; const P=w<0?null:__G.sim.all[w]; for(let i=0;i<n;i++){ R.render=i<n-1||nah?()=>{}:z; window.__ctl&&__ctl(__G.sim); __G.schritt(1/60); } R.render=z; if(nah){ const c=B.cam,p=P||{x:-3.3,y:0,z:-3.3},s=window.__seite||[4.4,2.6,4.6]; c.clearViewOffset(); c.fov=nah; c.updateProjectionMatrix(); c.position.set(p.x+s[0],p.y*.5+s[1],p.z+s[2]); c.lookAt(p.x,1.45+p.y*.75,p.z); z.call(R,B.scene,c); } }"
def bild(pg,t,ab=(0,140,390,560),k=1):
    im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88,clip={'x':ab[0],'y':ab[1],'width':ab[2]-ab[0],'height':ab[3]-ab[1]}))); im=im.resize((210*k,int(210*k*im.height/im.width))); ImageDraw.Draw(im).text((4,4),t,fill='white'); return im
def blatt(name,R):
    w,h=R[0][0].size; o=Image.new('RGB',(w*max(map(len,R)),h*len(R)))
    for j,r in enumerate(R):
        for i,m in enumerate(r): o.paste(m,(i*w,j*h))
    o.save(os.path.join(OUT,name+'.jpg'),quality=86)
def los(pg): pg.evaluate("o=>{ window.variWahl=()=>''; for(const k of ['lay','mid','drei','drib','speed']) __G.SV[k]=95; __G.SV.ort=o; __G.SV.tipps=__G.SV.tippsD=9; window.__ctl=null; window.__stick=()=>({x:0,z:0,m:0}); document.getElementById('heim').hidden=true; __G.serie('partie'); __G.sim.phase='live'; }",ORT)
# Anlauf von (x,z), Dunk der Simulation d (oder '' = Korbleger), k: gezeigte Art. mann: ein Verteidiger springt mit, so nah
SPRUNG="([x,z,d,k,mann,mp])=>{ const s=__G.sim,h=s.hero; h.x=x; h.z=z; const r=Math.hypot(x,z); h.vx=-x/r*4.5; h.vz=-z/r*4.5; h.a=Math.atan2(-x,-z); s.D.forEach((q,i)=>{ q.x=(i%2?-1:1)*6; q.z=9; }); s.press(); const w=h.shot; w.dunk=d||null; w.lay=true; w.euro=0; w.poster=null; h.mv=null; if(d){ w.fill=.8; w.tx=x/r*.55; w.tz=Math.max(.15,z/r)*.55; } else { w.fill=.76; w.tx=x/r*.72; w.tz=Math.max(.15,z/r)*.72; } window.LUW=LUFT.waehle; LUFT.waehle=(...a)=>{ const l=LUW(...a); if(a[0]===w) l.k=k; return l; }; let t=0; const m=s.D[1]; if(mann){ m.x=w.tx*1.0-z/r*mann; m.z=w.tz+.25+x/r*mann; } window.__ctl=s=>{ if(mann){ m.x=w.tx-z/r*mann; m.z=w.tz+.25+x/r*mann; m.vx=m.vz=0; if(!m.air&&h.shot&&h.shot.mp>.3&&!t){ m.air=true; m.vy=3.6; m.y=.001; t=1; } } if(h.shot===w&&!w.done&&!w.pend&&w.mp>=mp-.01){ if(!mann) s.D.forEach((q,i)=>{ q.x=(i%2?-1:1)*6; q.z=9; }); if(window.__foul) s.shootFoul(m,false); s.release(); LUFT.waehle=LUW; } }; }"
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,errs=open_page(p,dpr=1.5); ev=pg.evaluate; nah=0 if SPIEL else 34; ev("()=>{ const s=document.createElement('style'); s.textContent='#oben,#knopf,button,#tipp,#rufe{visibility:hidden!important}'; __G.overlayAus=1; document.head.append(s); }")
    if TEIL in('dunk','lay'):
        A=[('eins','eins',.6,3.2),('zwei','zwei',.6,3.2),('eins','wiege',.8,3.2),('zwei','pumpe',-.6,3.2),('tomahawk','tomahawk',.8,3),('windmuehle','windmuehle',.6,3.2),('windmuehle','dreh',-.4,3.2),('eins','ruecken',2.9,.7),('zwei','ruecken',-2.9,.7)] if TEIL=='dunk' else [('','heber',.6,2.6),('','roller',.6,2.6),('','ruecken',2.5,.6),('','ruecken',-2.5,.6),('','schutz',.8,2.4)]
        R=[]
        for d,k,x,z in A:
            los(pg); ev(SPRUNG,[x,z,d,k,0,.8]); r=[]
            for i in range(9): ev(LAUF,[6 if i else 8,nah,0]); r.append(bild(pg,'%s %d'%(k,i)))
            R.append(r)
        blatt(TEIL+'_'+ORT,R[:5]); len(R)>5 and blatt(TEIL+'2_'+ORT,R[5:])
    if TEIL=='kontakt':
        R=[]
        for d,k,x,z,m,f in [('','heber',.6,2.6,.6,0),('','schutz',.6,2.6,.55,1),('eins','eins',.6,3,-.6,0),('zwei','zwei',.6,3,.6,1)]:
            los(pg); ev("f=>{window.__foul=f}",f); ev(SPRUNG,[x,z,d,k,m,.8]); r=[]
            for i in range(9): ev(LAUF,[7 if i else 14,nah,0]); r.append(bild(pg,'%s %s %d'%(k,'Foul' if f else '',i)))
            R.append(r)
        blatt('kontakt_'+ORT,R)
    if TEIL=='gesicht':
        R=[]; los(pg); ev("window.__seite=[0,3.6,7]")
        for w in (0,6):
            r=[]
            for m in ['','froh','schrei','stolz','biss','trau','wut','oh','schmerz']: ev("([w,m])=>{ const p=__G.sim.all[w]; __G.sim.D.forEach(d=>{d.x=8;}); __G.sim.all.forEach(q=>{ if(q!==p) q.x=8; }); p.x=0; p.z=5; p.a=0; const f=__G.figs[w]; f.still(); f.cheer=0; if(m){ f.miene(m,3); f.geste='karte'; f.cheer=1; } }",[w,m]); ev("w=>{ window.__ctl=s=>{ const p=s.all[w]; s.all.forEach(q=>{ if(q!==p) q.x=8; }); p.x=0; p.z=5; p.a=0; p.vx=p.vz=0; }; }",w); ev(LAUF,[20,13,w]); r.append(bild(pg,m or 'neutral',(60,260,330,460)))
            R.append(r)
        blatt('gesicht',R)
    if TEIL=='geste':
        R=[]; r=[]
        for g in ['kopfH','huefte','knie','aerger','unschuld','meld','finger','brust','himmel','arm']:
            los(pg); ev("g=>{ const s=__G.sim,p=s.all[0]; window.__ctl=s=>{ s.all.forEach((q,i)=>{ if(i) q.x=8; }); p.x=0; p.z=4.5; p.a=.5; p.vx=p.vz=0; s.over=s.over||{why:'x'}; s.ball.holder=null; s.ball.st='dead'; s.ball.x=6; s.ball.y=.2; s.ball.z=5; s.ball.vx=s.ball.vy=s.ball.vz=0; }; __G.figs[0].miene(/kopfH|huefte|knie|aerger/.test(g)?'trau':/unsch|meld/.test(g)?'oh':'stolz',3); __G.jubel(__G.figs[0],g,3); }",g)
            for n in (12,30): ev(LAUF,[n,26,0]); r.append(bild(pg,g))
            if len(r)>=10: R.append(r); r=[]
        blatt('geste',R)
    if TEIL=='bank':
        los(pg); r=[]
        for a,c in [('',''),('jubel','kopf'),('klatsch','protest'),('kopf','jubel')]: ev("([a,c])=>{ const L=__G.B.hl.lt; L.ruhe(); if(a){ L.regt(true,a,9); L.regt(false,c,9); } }",[a,c]); ev(LAUF,[30,0,0]); r.append(bild(pg,a+' '+c,(0,120,390,330),3))
        blatt('bank',[r[:2],r[2:]])
    if TEIL=='fehl': # wie im Spiel: nach Treffer, Fehlwurf, Foul, Block, Siegkorb
        R=[]
        for name,x,z,mp,wo in [('Treffer',1.5,6,.8,0),('daneben',-2,5.5,.88,0),('zu kurz',1,6.6,.72,0),('Abpraller',2.4,4.6,.84,0),('Ende verloren',1,6,.9,-1)]:
            los(pg); ev("([x,z,mp,wo])=>{ const s=__G.sim,h=s.hero; window.__foul=0; if(wo){ __G.gt=1; } h.x=x; h.z=z; s.D.forEach((q,i)=>{ q.x=(i%2?-1:1)*(1+i*.5); q.z=1.5+i*.3; }); let t=0; window.__ctl=s=>{ const h=s.hero; if(++t===2) s.press(); if(h.shot&&!h.shot.done&&h.shot.mp>=mp-.005) s.release(); }; }",[x,z,mp,wo]); r=[]
            ev(LAUF,[80,0,0])
            for i in range(8): r.append(bild(pg,name,(0,110,390,640))); ev(LAUF,[5 if i<3 else 16,0,0])
            R.append(r); print(name,ev("[__G.sim.over&&__G.sim.over.why,__G.sim.last&&__G.sim.last.made]"))
        blatt('fehl_'+ORT,R)
    print('Fehler',errs); b.close()
