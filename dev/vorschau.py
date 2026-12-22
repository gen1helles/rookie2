# Baut icon/vorschau.jpg (1200 x 630), das Bild, das WhatsApp beim Teilen des Links zeigt: python3 dev/vorschau.py
import sys,os,base64,io; sys.path.insert(0,os.path.dirname(__file__)); from seite import *
from PIL import Image
b64=lambda d:base64.b64encode(d).decode()
with sync_playwright() as p:
    b,pg,errs=open_page(p,w=390,h=760,dpr=2,init='window.__neu=1;')
    # Der Dunk aus der ersten Lernszene, eingefroren kurz vor dem Ring
    pg.evaluate("""()=>{ const G=__G,W=document.getElementById('wurf'),R=G.B.r,z=R.render; R.render=()=>{}; let an=0; for(let i=0;i<900;i++){ const s=G.sim,h=s.hero,d=Math.hypot(.2-h.x,1-h.z)||1; window.__stick=()=>({x:(.2-h.x)/d,z:(1-h.z)/d,m:1}); if(!an&&rimD(h)<2.4){ s.press(); an=1; } else if(an&&h.shot&&h.shot.mp>=h.shot.pt) s.release(); if(an&&h.y>.75) break; G.schritt(1/60); } R.render=z; G.schritt(1/240); for(const e of document.body.children) if(e.id!=='buehne'&&e.tagName!=='SCRIPT') e.style.display='none'; }""")
    spiel=pg.screenshot(clip=dict(x=0,y=60,width=390,height=560)); pg.set_viewport_size(dict(width=1200,height=630)); icon=open(os.path.join(ROOT,'icon/icon-512.png'),'rb').read(); font=open(os.path.join(ROOT,'lib/kanit-800i.woff2'),'rb').read()
    c=b.new_context(viewport=dict(width=1200,height=630)); q=c.new_page()
    q.set_content(f"""<style>@font-face{{font-family:K;src:url(data:font/woff2;base64,{b64(font)})}}body{{margin:0;width:1200px;height:630px;overflow:hidden;background:#2a1650;font-family:K;position:relative}}
.s{{position:absolute;right:-30px;top:-60px;width:600px;height:760px;transform:rotate(5deg);border-left:16px solid #ffd23f;overflow:hidden;background:url(data:image/png;base64,{b64(spiel)}) center 42%/cover}}img{{position:absolute;left:70px;top:64px;width:190px}}h1{{position:absolute;left:66px;top:276px;margin:0;font-size:112px;line-height:.98;color:#ffd23f}}p{{position:absolute;left:70px;top:510px;margin:0;font-size:39px;color:#fff4dc}}</style><div class=s></div><img src="data:image/png;base64,{b64(icon)}"><h1>Rookie:<br>Legacy</h1><p>Vom Freiplatz in die NBA</p>""")
    q.evaluate("document.fonts.ready"); q.wait_for_timeout(300); d=q.screenshot(); Z=os.path.join(ROOT,'icon/vorschau.jpg'); Image.open(io.BytesIO(d)).convert('RGB').save(Z,quality=86,optimize=True); print(os.path.getsize(Z)//1024,'KB',errs); b.close()
