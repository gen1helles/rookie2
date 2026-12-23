# Unterbrechungen mitten in einer Blitzszene: Antippen, Einstellungen, App-Wechsel, Hauptmenü, Neustart, dazu das Aufräumen danach. Aufruf: test_blitz_halt.py [Ordner für Bilder]
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1] if len(sys.argv)>1 else None
ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','3','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte'},capture_output=True,text=True).stdout)
WEG="v=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>v}); document.dispatchEvent(new Event('visibilitychange')); }"
# Ein echtes Spiel bis zu einem Zeitraffer mit mindestens 4 Einträgen (Form f) vorrechnen, dann zeigen
LOS="""f=>{ const K=KAR.K,R=KARRIERE; window.__K0=window.__K0||JSON.stringify(K); let S; for(let v=0;v<60;v++){ for(const k in K) delete K[k]; Object.assign(K,JSON.parse(window.__K0)); K.liga.wahl=K.liga.wahl||0; R.start(K); S=K.spiel; let n=0; while(n++<200&&K.phase==='spiel'&&!(S.phase==='karte'&&S.ab&&S.raffer&&S.raffer.ev.length>3)){ S.form=f; if(S.phase==='karte') R.los(K); else { S.k=99; S.phase='abEnde'; R.abschnitt(K); } } if(K.phase==='spiel'&&S.raffer) break; } S.form=f; window.__t=5000; window.__uhr=()=>window.__t; window.__raffer=1; KAR.zurueck(); return S.raffer.ev.length; }"""
with sync_playwright() as p:
    b,pg,errs=open_page(p,390,844,1); pg.set_default_timeout(8000); ev=pg.evaluate
    ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(ST['nba:mitte'])); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos')
    kinder=lambda: ev('__G.B.scene.children.length'); sicht=lambda: ev('__G.figs.map(f=>f.g.visible)'); film=lambda: ev('__G.film?[__G.film.F.k,__G.film.F.F.map(q=>q.id)]:null'); stand=lambda: ev("[...document.querySelectorAll('#rS i')].map(e=>+e.textContent)")
    def bis(s):
        while ev('__t')<5000+s*1000-1: ev('()=>{ __t+=33; }'); ev('()=>__G.schritt(1/30)')
    def bild(n):
        if D: ev('()=>__G.schritt(1/60)'); pg.screenshot(path='%s/%s.png'%(D,n))
    n0=kinder(); v0=sicht(); assert ev(LOS,0)>=4; a=film(); assert a and len(a[1])==3,a; bis(1.6); f=film(); assert f[0]==1,f; ids=f[1]; bild('mitte')
    # App-Wechsel: Uhr und Stand stehen, danach geht es an derselben Stelle weiter
    s=stand(); u=ev('__G.film.F.t'); ev(WEG,True); ev('()=>{ __t+=9000; }'); pg.wait_for_timeout(200); ev('()=>__G.schritt(1/30)'); assert stand()==s and ev('__G.film.F.k')==1 and abs(ev('__G.film.F.t')-u)<.2,(stand(),s,ev('__G.film.F.t'),u); ev(WEG,False); print('App-Wechsel ok')
    # Einstellungen auf und zu
    pg.click('#eEin'); pg.wait_for_timeout(80); k1=kinder(); auf=pg.is_visible('#ein'); assert auf; bild('einstellungen'); pg.click('#einZu'); pg.wait_for_timeout(80); f=film(); assert f and f[1]==ids,(f,ids); bis(.1); print('Einstellungen ok, Szene',film()[0],'Kinder',n0,k1,kinder())
    ende=ev('__t')
    # Zurück-Geste und Hauptmenü
    ev('()=>{ window.__t=5000; KAR.zurueck(); }'); bis(1.5); pg.click('#eHeim'); pg.wait_for_timeout(80); assert pg.is_visible('#heim') and film() is None,film(); bild('heim'); assert all(sicht()) or sicht()==v0,sicht(); pg.click('#kLos'); f=film(); assert f and f[1]==ids,(f,ids); print('Hauptmenü ok')
    # Neustart mitten drin: dieselben Szenen
    bis(1.4); ev(WEG,True); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); ev('()=>{ window.__raffer=1; window.__t=5000; window.__uhr=()=>window.__t; }'); pg.click('#kLos'); f=film(); assert f and f[1]==ids,(f,ids); print('Neustart ok')
    # Antippen: Ende sofort, Stand stimmt, nichts bleibt übrig
    soll=ev('[KAR.S.m,KAR.S.g]'); bis(1.5); pg.click('#raf'); pg.wait_for_timeout(50); assert film() is None and not pg.is_visible('#raf'); ev('()=>__G.schritt(1/30)'); bild('danach'); assert ev('[KAR.S.m,KAR.S.g]')==soll and not ev('KAR.S.raffer') and all(sicht()),(sicht(),); print('Überspringen ok')
    # Bis zum Ende laufen lassen, auch auf der Bank, kalt und heiß: Anzeige = Berechnung
    for fo in(-2,2,0):
        ev(LOS,fo); f=film(); assert f,fo; soll=ev('[KAR.S.m,KAR.S.g]'); d=0
        while pg.is_visible('#raf') and d<140: s=stand() or s; ev('()=>{ __t+=33; }'); ev('()=>__G.schritt(1/30)'); d+=1; (d>100) and pg.wait_for_timeout(8)
        assert s==soll and d<140,(s,soll,d); ev('()=>__G.schritt(1/30)'); assert all(sicht()) and film() is None; print('Form',fo,'ok',f[1],'%.2f s'%(d*.033)); bild('nach%d'%fo)
    print('Kinder',n0,kinder()); assert not errs,errs; b.close()
