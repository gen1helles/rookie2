# Keine überzählige Figur auf dem Feld: Nach einer Blitzszene von der Bank müssen die zwei Zusatzfiguren weg sein, auch wenn danach eine andere Szene kommt (Fehler bis 1.1.5). Aufruf: python3 dev/test_geist.py
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
sys.argv.append('.') # test_blitz erwartet einen Ordner
from test_blitz import ZEIG
ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','3','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte'},capture_output=True,text=True).stdout)
ZWEI=ZEIG.replace("p,k:q.k}]};","p,k:q.k},...dann.map(d=>({id:d,m:1,i:-1,pos:0,min:7,p:2,k:blitz.SZ[d].k}))]};").replace("([id,p,form])","([id,p,form,dann])")
with sync_playwright() as p:
    b,pg,errs=open_page(p,390,844,1); ev=pg.evaluate; ev("k=>{ localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(ST['nba:mitte'])); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos'); ev("()=>{ __G.B.r.render=()=>{}; }"); schlecht=0
    z=ev("Object.keys(blitz.SZ).filter(i=>blitz.SZ[i].k==='zwei')[0]")
    for folge in (['b_klatscht'],['b_klatscht',z],['b_wedelt',z,'b_kopf']):
        ev(ZWEI,[folge[0],2,0,folge[1:]]); t=0; war=[]
        while t<1.25*len(folge)+.4:
            t+=1/20; r=ev("t=>{ __t=1000+t*1000; __G.schritt(1/20); const F=__G.film&&__G.film.F; if(F&&F.extra.length) window.__ex=F.extra; return [F?F.k:-1,!!(F&&F.bank),(window.__ex||[]).filter(f=>f.g.visible).length]; }",t); war.append(r)
        ev("()=>{ __G.film&&__G.film.F.weg(); }"); ende=ev("(window.__ex||[]).filter(f=>f.g.visible).length")
        falsch=[r for r in war if r[0]>=0 and not r[1] and r[2]]; print(' + '.join(folge),'Szenen',sorted({r[0] for r in war}),'Zusatzfiguren in fremder Szene' if falsch else 'gut','| danach sichtbar:',ende); schlecht+=bool(falsch)+bool(ende)
    print('Fehler',errs); b.close(); sys.exit(1 if schlecht or errs else 0)
