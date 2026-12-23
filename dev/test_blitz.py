# Blitzszenen im Zeitraffer als Bildfolge: jede Szene aus blitz.js in mehreren Bildern nebeneinander.
# Aufruf: test_blitz.py Ordner [Anfang der Namen, z. B. z_ oder b_] [Bilder je Szene, sonst 6]. FORM=2 davor: heiß. EINFACH=1: wie auf schwachen Handys.
import os,sys,json,subprocess,io; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from PIL import Image,ImageDraw
D=sys.argv[1]; TEIL=(sys.argv[2] if len(sys.argv)>2 else '').split(','); N=int(sys.argv[3]) if len(sys.argv)>3 else 6; FORM=int(os.environ.get('FORM','0'))
ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','3','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte'},capture_output=True,text=True).stdout)
# Ein Spiel beginnen und genau eine Szene vorführen
ZEIG="""([id,p,form])=>{ const K=KAR.K,R=KARRIERE,q=blitz.SZ[id],g=!!q.sie||q.k==='geg'; if(!K.spiel||K.phase!=='spiel'){ K.liga.wahl=K.liga.wahl||0; R.start(K); } const S=K.spiel; S.phase='karte'; S.form=form; S.m=20; S.g=20; const ev=q.k==='fehl'||q.k==='geblockt'||q.k==='weg'||q.k==='steal'||q.k==='block'?[]:[[6,g?1:0,q.k==='reb'?0:p,q.k==='zwei'||q.k==='drei'?1:q.k==='ass'?2:q.k==='reb'?3:0,1]];
 S.raffer={von:[20,20,3,4,1,2],bis:9,ev:[...ev,[8,1,2,0,1]],mehr:[],film:[{id,m:q.m||1,i:ev.length?0:-1,pos:0,min:6,p,k:q.k}]}; S.crunch=0; window.__t=1000; window.__uhr=()=>window.__t; window.__raffer=1; KAR.zurueck(); return blitz.moment(q,p); }"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,errs=open_page(p,390,844,1); ev=pg.evaluate; ev("k=>{ localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(ST['nba:mitte'])); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos')
    if os.environ.get('EINFACH'): ev('()=>{ __G.SV.film=1; }')
    ids=[i for i in ev('Object.keys(blitz.SZ)') if any(i.startswith(t) for t in TEIL)]; reihen=[]
    for i in ids:
        for pk in ([2,3] if i.startswith('b_') and N>6 else [ev('i=>blitz.SZ[i].p||(blitz.SZ[i].k==="drei"?3:2)',i)]):
            mo=ev(ZEIG,[i,pk,FORM]); T=[0.02]+[mo*j/(N-3) for j in range(1,N-3)]+[mo+.02,min(1.18,mo+.14)]; T=sorted(T)[:N]; t=0; bs=[]
            for z in T:
                while t<z-1e-6:
                    d=min(1/30,z-t); t+=d; ev('t=>{ __t=1000+t*1000; }',t); 
                    if t<z-1e-6: ev('()=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; __G.schritt(1/30); __G.B.r.render=r; }')
                    else: ev('()=>__G.schritt(1/30)')
                im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=80))); im=im.crop((0,0,390,640)).resize((195,320)); ImageDraw.Draw(im).text((4,4),'%s %.2f'%(i,t),fill='white'); bs.append(im)
            r=Image.new('RGB',(195*len(bs),320)); [r.paste(x,(195*k,0)) for k,x in enumerate(bs)]; reihen.append(r)
    for n in range(0,len(reihen),4):
        q=reihen[n:n+4]; o=Image.new('RGB',(q[0].width,320*len(q))); [o.paste(x,(0,320*k)) for k,x in enumerate(q)]; o.save('%s/blitz_%s_%02d.png'%(D,TEIL[0] or 'alle',n//4))
    print(len(ids),'Szenen','Fehler',errs); b.close()
