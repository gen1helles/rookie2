# Letzter Angriff eines Viertels in der Karriere (angriffe.js, karriere.js): python3 dev/test_letzter.py Ordner. Karte, Uhr, Treffer mit viel Restzeit, dann der Angriff des Gegners, und Abschluss erst kurz vor Schluss
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1]; ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','6','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte'},capture_output=True,text=True).stdout)['nba:mitte']
with sync_playwright() as p:
    b,pg,errs=open_page(p,int(os.environ.get('BREITE',412)),860,1); pg.set_default_timeout(8000); ev=pg.evaluate
    lauf=lambda n: ev("n=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<n;i++) __G.schritt(1/60); __G.B.r.render=r; }",n)
    def bild(n): ev("()=>__G.schritt(1/60)"); pg.screenshot(path='%s/letzter_%s.png'%(D,n))
    for rest in (6.3,.8):
        k=json.loads(json.dumps(ST)); ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(k)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000)
        pg.click('#kLos'); pg.wait_for_timeout(200)
        for i in range(60): # bis ins Spiel, dann kurz vor das Ende des ersten Viertels springen
            if ev('!!KAR.S&&KAR.S.le===1'): break
            if ev('__G.state')=='play' and ev('!!KAR.S&&!KAR.S.leAb'):
                ev("()=>{ const S=KAR.S; Object.assign(S,{ab:0,k:9,zeiten:[0,12-9.4/60,14,26,37],plan:[3,1,2,2,2],n:3,leAb:1,einAb:null,crunch:0,ft:0,raus:0,fb:null,ein:0,min:.9,side:'def',phase:'abEnde',offen:null}); KAR.weiter(); }"); pg.wait_for_timeout(200); continue
            q=pg.query_selector('#kar [data-i]') or pg.query_selector('#wK button') or pg.query_selector('#kW'); q and q.click(); pg.wait_for_timeout(60)
        assert ev('KAR.S.le')==1 and ev('KAR.S.side')=='off',ev('[KAR.S.ab,KAR.S.phase,KAR.S.side]'); bild('karte_%s'%rest)
        while ev('__G.state')!='play': (pg.query_selector('#kW') or pg.query_selector('#kar button')).click(); pg.wait_for_timeout(60)
        lauf(75); assert ev("__G.sim.anArt")=='letzter'; bild('uhr_%s'%rest); print('Uhr',pg.inner_text('#ang'),pg.inner_text('#uhr'))
        ev("r=>{ const s=__G.sim; s.zeit=r; s.clock=r; s.launch(s.hero,true,2,0,true); s.last={made:true,lay:true,c:0,gr:'perfekt'}; }",rest); lauf(40); assert ev('__G.sim.over&&__G.sim.over.why')=='score'; m=ev('[KAR.S.m,KAR.S.g,KAR.S.rest]')
        for i in range(40): # Jubel und Schleier abwarten
            lauf(12); pg.wait_for_timeout(60)
            if ev('!__G.sim.over||__G.state!=="play"'): break
        if rest>2.2:
            assert ev('__G.state')=='play' and ev('__G.sim.def') and 4<ev('__G.sim.zeit')<=6.3,ev('[__G.state,KAR.S.phase,__G.sim.zeit]'); bild('rest'); print('Rest für den Gegner',m,pg.inner_text('#ang')); lauf(60*9)
        for i in range(60):
            if ev('!KAR.S||KAR.S.ab>1'): break
            if ev('__G.state')=='play': lauf(12)
            pg.wait_for_timeout(50)
        s=ev('KAR.S?[KAR.S.ab,KAR.S.phase,KAR.S.le||0,KAR.S.min,KAR.S.side]:null'); print('danach',s); assert s[0]==2 and s[2]==0 and s[3]>=13.9,s; bild('danach_%s'%rest)
    print('Fehler',errs); b.close()
