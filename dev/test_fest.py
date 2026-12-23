# Weihnachten auf dem Freiplatz (enthält die Überraschungen): python3 dev/test_fest.py Ordner [ort|besuch|platz|karte|aus]
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from seite import *
from PIL import Image
import io,base64,json,subprocess
OUT=sys.argv[1]; T=sys.argv[2:] or ['ort','besuch','platz','karte','aus']; os.makedirs(OUT,exist_ok=True); BR,HO=int(os.environ.get('BREITE','390')),int(os.environ.get('HOEHE','800'))
SV="localStorage.setItem('rookie2_v1',JSON.stringify({tipps:9,tippsD:9,ort:'frei'}));"
LAUF="n=>{const R=__G.B.r,z=R.render; for(let i=0;i<n;i++){ R.render=i<n-1?()=>{}:z; __G.schritt(1/60); } R.render=z; }"
def bild(pg): return Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=90))).convert('RGB')
def folge(name,B,cols):
    W,H=B[0].size; o=Image.new('RGB',(W*cols,H*((len(B)+cols-1)//cols)))
    for i,m in enumerate(B): o.paste(m,((i%cols)*W,(i//cols)*H))
    if o.width>2000: o=o.resize((2000,int(o.height*2000/o.width)))
    o.save(os.path.join(OUT,name+'.jpg'),quality=88)
def auf(p,d,sv=SV): b,pg,e=open_page(p,BR,HO,1.5,init="window.__datum='%s';"%d+sv); pg.wait_for_timeout(400); return b,pg,e
KORB="d=>{ const G=__G,e={type:'score',by:G.sim.hero,pts:2,dunk:d||'',clean:true}; G.sim.last={}; G.sim.ev.push(e); }"
with sync_playwright() as p:
    if 'ort' in T:
        B=[]
        for d,sv in [('2026-12-24T18:30',SV),('2026-12-24T18:30',''),('2026-12-25T12:00',SV),('2026-12-26T08:30',SV),('2026-12-26T16:00',SV)]:
            b,pg,e=auf(p,d,sv); pg.evaluate(LAUF,30); B.append(bild(pg))
            if sv: pg.evaluate("__G.serie('partie')"); pg.evaluate(LAUF,50); B.append(bild(pg))
            print(d,e,pg.evaluate("[__G.B.fe.n,__G.B.r.info.render.calls,__G.B.r.info.render.triangles]")); b.close()
        folge('ort',B,5)
    if 'besuch' in T:
        for d in (24,25,26):
            b,pg,e=auf(p,'2026-12-%dT18:30'%d); pg.evaluate("__G.serie('partie')"); pg.evaluate(LAUF,50); B=[]
            pg.evaluate(KORB); pg.evaluate(LAUF,2); assert not pg.evaluate("__G.B.fe.paket"); pg.evaluate(KORB)
            for n in (70,40,30,30,30,90,60,20,20,20): pg.evaluate(LAUF,n); B.append(bild(pg))
            pg.evaluate(KORB); 
            for n in (12,20,20,20): pg.evaluate(LAUF,n); B.append(bild(pg))
            print(d,e,pg.evaluate("[__G.B.fe.paket,__G.B.fe.tag,!!__G.B.fe.zug,__G.B.ball.material.map===__G.B.fe.bt]"))
            pg.evaluate("__G.serie('partie')"); pg.evaluate(LAUF,5); print(' neue Partie',pg.evaluate("[__G.B.fe.paket,__G.B.fe.kiste.visible,__G.B.ball.material.map===__G.B.fe.bt]")); folge('besuch_%d'%d,B,7); b.close()
    if 'platz' in T:
        b,pg,e=auf(p,'2026-12-24T18:30'); B=[]
        for s,o,x in [(0,'frei',{}),(2,'regen',{'bau':3}),(3,'flut',{}),(4,'flut',{}),(4,'frei',{'bau':4}),(5,'frei',{}),(6,'frei',{'denkmal':1}),(6,'flut',{})]:
            pg.evaluate("""([s,o,x])=>{ const P={stufe:s,boden:s>1?{f:1,m:0,nr:7}:null,kette:s<1,bau:x.bau||0,name:'Lukas',kind:{alter:10,look:{skin:0xc98658,hair:'iro',hairCol:0x2a1c1c,num:'7',shoe:0xffffff}},gast:s>3?['LAL','BOS','MIA']:[],denkmal:x.denkmal?{art:'statue',name:'Lukas',look:{skin:0xe0aa7d,hair:'dutt',num:'1',shoe:0xffffff},jersey:0xffd23f,shorts:0xffffff,numCol:'#000'}:null}; $k=document.getElementById('heim'); $k.hidden=true; SPIEL.platz({ort:o,zeit:{jahr:'sommer',tag:'abend'},k:{A:{},B:{}},hof:P,hofO:{nacht:o==='flut'?1:0,regen:o==='regen'?1:0}}); }""",[s,o,x]); pg.evaluate("()=>{for(const i of ['heim','ecke']) document.getElementById(i).hidden=true}"); pg.evaluate(LAUF,30); B.append(bild(pg))
        print('platz',e); folge('platz',B,4); b.close()
    if 'karte' in T:
        q=subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','gut','7','spaet','schnell'],env={**os.environ,'STAND':'rueckblick:meister,nba:mitte','ZEIT':'60'},stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True).stdout
        b,pg,e=auf(p,'2026-12-24T18:30')
        for n,K in json.loads(q).items():
            pg.evaluate("k=>{ KAR.heim(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.reload(); pg.wait_for_function('window.__G'); pg.wait_for_timeout(300); pg.evaluate("()=>Promise.all(['italic 800 60px Kanit','700 40px Kanit','500 34px Kanit'].map(f=>document.fonts.load(f)))"); pg.evaluate(LAUF,20); bild(pg).save(OUT+'/titel_'+n.replace(':','_')+'.jpg')
            for a,j in (('karte','0'),('meister','(KAR.K.chronik.saisons.find(s=>s.titel)||{}).j||0')): open(OUT+'/'+a+'_'+n.replace(':','_')+'.jpg','wb').write(base64.b64decode(pg.evaluate("()=>KARTE.male(KAR.K,%s).toDataURL('image/jpeg',.9)"%j).split(',')[1]))
        print('karte',e); b.close()
    if 'aus' in T: # nach dem 26. ist alles weg, ohne Neustart. In der Halle war nie etwas
        b,pg,e=auf(p,'2026-12-26T23:58'); pg.evaluate("__G.serie('partie')"); pg.evaluate(LAUF,5); q="[!!__G.B.fe&&__G.B.fe.g.visible,!!__G.B.sn&&__G.B.sn.visible,__G.figs.some(f=>f.hut&&f.hut.visible)]"; print('26.',pg.evaluate(q))
        pg.evaluate("window.__datum='2026-12-27T00:01'; __G.serie('partie')"); pg.evaluate(LAUF,5); print('27.',pg.evaluate(q)); pg.evaluate("window.__datum='2026-12-24T12:00'; __G.SV.ort='h5'; __G.serie('partie')"); pg.evaluate(LAUF,5); print('Halle',pg.evaluate(q),e)
        pg.evaluate("window.__datum='2026-12-23T23:59'; __G.SV.ort='frei'; __G.serie('partie')"); pg.evaluate(LAUF,5); print('23.',pg.evaluate(q)); b.close()
