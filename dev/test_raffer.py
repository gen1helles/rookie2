# Zeitraffer im Spiel: Spielstand, Uhr und eigene Punkte, Assists, Rebounds stehen sichtbar untereinander, auf allen Handygrößen.
# Aufruf: test_raffer.py Ordner [462x1029 ...] (Größen, gleichzeitig mit eigenem PORT). Die anderen Browser-Tests überspringen den Zeitraffer (außer mit window.__raffer=1), darum fiel er in 1.6.0 nicht auf.
import sys,json,subprocess,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from PIL import Image
D=sys.argv[1]; os.makedirs(D,exist_ok=True)
def stand(name,*a,**e): return json.loads(subprocess.run(['node',os.path.join(ROOT,'dev',a[0]),*a[1:]],env={**os.environ,'STAND':name,**e},capture_output=True,text=True).stdout)[name]
ST=stand('nba:mitte','nba_test.js','1','mittel','3','spaet','schnell')
# Zustände: Verein, Pokal, Legende, kürzere Saison, hohe Zahlen mit dem längsten Teamnamen
LAGEN={'normal':'','pokal':"S.top='Pokal, Finale'",'legende':'K.legende=1','kurz':'K.legende=0; K.kurz=1','zahlen':'S.raffer.von=[128,131,3,48,17,19]'}
ZEIG="""(lage)=>{ const K=KAR.K,R=KARRIERE; if(!K.spiel||K.phase!=='spiel'){ K.liga.wahl=K.liga.wahl||0; R.start(K); } const S=K.spiel; S.phase='karte'; S.crunch=0; S.top='';
 S.raffer={von:[20,20,3,4,1,2],bis:9,ev:[[7,0,2,1],[7.5,0,0,2],[8,1,2,0]],mehr:[],film:[]}; new Function('S','K',lage)(S,K); const t=window.__t=1000; window.__uhr=()=>window.__t; window.__raffer=1; KAR.zurueck(); }"""
# Alles im Bild, nichts übereinander, die drei Teile untereinander
MISS="""()=>{ const r=document.getElementById('raf'); if(!r) return ['kein Zeitraffer']; const F=[],q=s=>[...r.querySelectorAll(s)].map(e=>[s,e.getBoundingClientRect(),e]),alle=[...q('.stand b'),...q('.stand span'),...q('.zeit'),...q('.bahn'),...q('.zahl>div')];
 for(const [s,b,e] of alle){ if(b.left<0||b.right>innerWidth||b.top<0||b.bottom>innerHeight) F.push(s+' ragt hinaus '+Math.round(b.left)+'..'+Math.round(b.right)); if(b.width<8||b.height<4) F.push(s+' ohne Platz'); if(e.scrollWidth>e.clientWidth+1&&e.clientWidth) F.push(s+' abgeschnitten'); const m=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2); if(!m||!r.contains(m)) F.push(s+' verdeckt'); }
 const k=[r.querySelector('.stand'),r.querySelector('.zeit'),r.querySelector('.bahn'),r.querySelector('.zahl')]; if(k.some(e=>!e)) F.push('Teil fehlt'); else for(let i=1;i<k.length;i++) if(k[i].getBoundingClientRect().top<k[i-1].getBoundingClientRect().bottom-1) F.push('nebeneinander statt untereinander: '+k[i].className); if(q('.zahl>div').length!==3) F.push('nicht drei Werte'); return F; }"""
if __name__=='__main__':
  schlecht=0
  with sync_playwright() as p:
    for w,h in [tuple(map(int,g.split('x'))) for g in sys.argv[2:]] or [(320,568),(360,640),(390,797),(462,1029),(844,390),(1280,800)]:
      b,pg,errs=open_page(p,w,h,1); ev=pg.evaluate; ev("k=>{ localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(ST)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos'); bs=[]
      for n,l in LAGEN.items():
        ev(ZEIG,l); ev('()=>{ __t+=100; }'); n=='zahlen' and ev("()=>{ document.querySelector('#raf .stand>span:last-child').textContent='Sacramento Kinglets'; document.querySelector('#raf .stand>span').textContent='Miami Heatwave'; }"); pg.wait_for_timeout(700); f=ev(MISS)
        if f: schlecht+=1; print('FEHLER',w,h,n,'; '.join(dict.fromkeys(f)))
        d='%s/%d_%s.png'%(D,w,n); pg.screenshot(path=d); bs.append(Image.open(d).convert('RGB'))
      o=Image.new('RGB',(w*len(bs),h)); [o.paste(x,(w*i,0)) for i,x in enumerate(bs)]; o.save('%s/blatt_%d.jpg'%(D,w)); [os.remove('%s/%d_%s.png'%(D,w,n)) for n in LAGEN]
      if errs: schlecht+=1; print('Fehler der Seite',errs[:3])
      b.close()
  print('alles sichtbar' if not schlecht else '%d schlecht'%schlecht); sys.exit(bool(schlecht))
