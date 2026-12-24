# Bilder zu Ereignissen, Geschichten und besonderen Lagen: python3 dev/test_ereignis.py Ordner [karten|lagen]. Achtung: zeigt die Story. Je 12 Karten auf einem Bogen.
import sys,json,io,subprocess; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from seite import *
from PIL import Image
OUT=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else 'karten'; os.makedirs(OUT,exist_ok=True)
K=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','3','frueh','schnell'],env={**os.environ,'STAND':'nba:mitte'},stdout=subprocess.PIPE,text=True).stdout)['nba:mitte']
def bogen(name,B,cols=6):
    w,h=B[0].size; o=Image.new('RGB',(w*cols,h*((len(B)+cols-1)//cols)))
    for i,m in enumerate(B): o.paste(m,((i%cols)*w,(i//cols)*h))
    o.save(os.path.join(OUT,name+'.jpg'),quality=86)
with sync_playwright() as p:
    b,pg,errs=open_page(p,390,800,1); foto=lambda:Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))).resize((292,600))
    pg.evaluate("k=>{ KAR.heim(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G'); pg.evaluate("()=>{ __G.B.r.render=()=>{}; }"); pg.click('#kLos')
    if TEIL=='karten':
        L=pg.evaluate("()=>[...Object.keys(KARRIERE.er.TEXTE.LISTE).map(i=>[i,null]),...Object.keys(KARRIERE.er.TEXTE.GESCHICHTEN).flatMap(i=>[[i,0],[i,1],[i,2]])]"); B=[]; nr=0; q,n=map(int,(os.environ.get('STUECK') or '0/1').split('/')); L=L[len(L)*q//n:len(L)*(q+1)//n]; TEILN=str(q) if n>1 else ''
        for i,(id,t) in enumerate(L):
            pg.evaluate("([id,t])=>{ const K=KAR.K,L=K.liga; K.geld=9000; L.mods=[]; K.er={id,...(t==null?{}:{teil:t}),da:1,wahl:null}; if(t!=null) L.gs={id,w:[0,1].slice(0,t),teil:t,ziel:12,pkt:14,s:2,n:3,sp:0,p:0,nr:0}; K.phase='ereignis'; NBAUI.ereignis(K); }",[id,t]); worte(pg,id+str('' if t is None else t),26); B.append(foto())
            if i%9==0: pg.click('#kar [data-i="%d"]'%(i%2)); worte(pg,id+' Echo',22); B.append(foto()); pg.click('#kW')
            if len(B)>=12: bogen('karten'+TEILN+'%d'%nr,B[:12]); B=B[12:]; nr+=1
        if B: bogen('karten'+TEILN+'%d'%nr,B)
    else:
        B=[]
        for k in ['star','kalt','heiss','kader','start','b2b','tv','hinten']:
            pg.evaluate("k=>{ const K=KAR.K,L=K.liga; for(let q=L.nr;q<20;q++) if(!L.plan[q].top){ [L.nr]=[q]; break; } L.plan[L.nr].lage=k; L.rolle=k==='start'?'Bank':'Starter'; L.wahl=k==='b2b'?0:1; L.lauf={[L.plan[L.nr].g]:4}; L.mods=[{k:'wurf',v:1,n:2},{k:'geg',v:1,n:1}]; K.er=null; K.phase='nba'; NBAUI.nba(K); }",k); worte(pg,k); B.append(foto())
        bogen('lagen',B)
    print('Fehler',errs); b.close()
