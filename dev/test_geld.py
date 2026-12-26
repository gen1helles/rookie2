# Geld zwischen den Spielen im Browser: von Zuhause aus einkaufen, Betreuer, Sparziel, Freiplatz anzahlen, App mittendrin neu laden, Stand aus 0.13.0.
# Aufruf: test_geld.py [Ordner für Bilder]. BREITE=360 davor für kleine Handys.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1] if len(sys.argv)>1 else None; BR=int(os.environ.get('BREITE','412'))
ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','6','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte,vorsaison,block,po,geld:spaeter','PLATZ':'0'},capture_output=True,text=True).stdout)
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,860,1); pg.set_default_timeout(8000); nr=0; ev=pg.evaluate; ph=lambda: ev('KAR.K.phase')
    def bild(n,grenze=20):
        global nr
        nr+=1; worte(pg,n,grenze); t=pg.inner_text('body'); assert 'undefined' not in t and 'NaN' not in t,(n,t)
        if not D: return
        pg.evaluate("()=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<50;i++) __G.schritt(1/60); __G.B.r.render=r; __G.schritt(1/60); }"); pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n))
    def kw(): # „Weiter“ oder „Fertig“, dazu die Meldungen zum Kauf (dev/test_meldung.py) wegtippen
        pg.click('#kW')
        while ev('KAR.K&&KAR.K.meld?KAR.K.meld.length:0') and ev("KAR.K.phase!=='spiel'"): pg.click('#kW')
    def neu(): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos')
    def lade(w,geld=30000,**o):
        K=json.loads(json.dumps(ST[w])); K['geld']=geld; K['besitz'].update(wohnen=['wg'] if 'wg' in str(K['besitz']['wohnen']) else K['besitz']['wohnen'][:1]); K['besitz']['an']['wohnen']=K['besitz']['wohnen'][0]; K['stab']={k:0 for k in K['stab']}; K['liga'].pop('stabZ',0); K['sparziel']=None; K.pop('kach',None); K.update(o)
        ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); neu()
    auf=lambda f: (ev("f=>document.querySelector('.fach[data-f='+f+']').open",f) or pg.click('.fach[data-f=%s] summary'%f),pg.wait_for_timeout(60))
    haus=lambda: pg.click('[data-s=haus]')
    # Vor dem Spiel: Sparziel, einkaufen, Rückweg
    lade('nba:mitte'); nr0=ev('KAR.K.liga.nr'); haus(); bild('zuhause'); halle(pg,'wohnen','anwesen'); bild('laden_wohnen')
    pg.click('.stern'); assert ev('KAR.K.sparziel')==['wohnen','anwesen']; bild('sparziel'); g=ev('KAR.K.geld')
    pg.click('#kTabs button[value=auto]'); kaufe(pg,'auto','limo',lambda: bild('rueckfrage')); assert ev('KAR.K.geld')==g-6000 and ev('KAR.K.besitz.an.auto')=='limo'; bild('gekauft')
    neu(); assert 'Gehört dir' in pg.inner_text('#kar h2'); kw(); assert ph()=='nba' and ev('KAR.K.geld')==g-6000 and ev('KAR.K.liga.nr')==nr0; bild('danach'); haus(); bild('zuhause_ziel'); pg.click('#kW')
    # Verwerfen und Fertig ohne Auswahl ändern nichts, auch nicht nach einem Blick in den Showroom
    g=ev('KAR.K.geld'); haus(); pg.click('#kB'); pg.click('[data-a=stab][value="physio:2"]'); pg.click('#kSr'); pg.click('#srZ'); assert ph()=='geld' and ev('KAR.K.kasse.stab.physio')==2; pg.click('#kN'); assert ph()=='nba' and ev('KAR.K.geld')==g; haus(); pg.click('#kB'); kw(); assert ph()=='nba' and ev('KAR.K.geld')==g
    # Betreuer: anteilig bezahlt, entlassen ohne Geld zurück, im selben Block umsonst wieder da
    haus(); pg.click('#kB'); pg.wait_for_timeout(60); pg.click('[data-a=stab][value="physio:2"]'); bild('betreuer',99); kw(); r=5-nr0%5; assert g-ev('KAR.K.geld')==round(8000/4*r/5),(g,ev('KAR.K.geld'),r); g=ev('KAR.K.geld')
    haus(); pg.click('#kB'); pg.wait_for_timeout(60); pg.click('[data-a=stab][value="physio:0"]'); bild('entlassen',99); kw(); assert ev('KAR.K.stab.physio')==0 and ev('KAR.K.geld')==g
    pg.click('[data-s=vertrag]'); pg.click('#kTabs button:nth-child(2)'); bild('vertrag'); pg.click('#kB'); pg.wait_for_timeout(60); pg.click('[data-a=stab][value="physio:2"]'); kw(); assert ev('KAR.K.stab.physio')==2 and ev('KAR.K.geld')==g
    # Freiplatz: anzahlen bis voll
    pg.click('[data-s=platz]'); bild('platz'); st=ev('KAR.K.platz.stufe'); pg.click('#kE'); bild('platz_teil'); assert ev('KAR.K.platz.topf')>0
    for i in range(20):
        if not pg.query_selector('#kE'): break
        ev('KAR.K.geld=60000'); pg.click('.teile button >> nth=-1'); pg.click('#kE')
    bild('platz_voll'); assert ev('KARRIERE.platz.fehlt(KAR.K)')==0 and ev('KAR.K.platz.stufe')==st; kw(); assert pg.query_selector('.leben'); assert not errs,errs
    # Alle Größen der Baustelle, bei jeder Ausbaustufe
    for s in range(6):
        for t in ((.2,.3,.6,.95) if s==0 else (.95,)):
            lade('nba:mitte',9000,platz={**ST['nba:mitte']['platz'],'stufe':s,'boden':{'f':s%5,'m':1} if s>1 else None,'neu':0,'topf':int([2000,5000,10000,20000,20000,20000][s]*t)}); pg.click('[data-s=platz]'); bild('baustelle%d_%d'%(s,t*100))
    # Andere Bildschirme: Vorsaison, nach dem Block, Playoffs. Zurück geht es immer dorthin
    for w in ('vorsaison','block','po'):
        lade(w); assert ph()==w; w!='block' and bild('vor_'+w,40)
        if pg.query_selector('[data-s=haus]'): haus(); bild('haus_'+w)
        else: pg.query_selector('#kE') or kw(); bild('vor_'+w); pg.click('#kE'); bild('laden_'+w,30)
        g=ev('KAR.K.geld'); kaufe(pg,'wohnen','wohnung' if not ev("KAR.K.besitz.wohnen.includes('wohnung')") else 'loft'); bild('da_'+w); kw(); ph()=='geld' and kw(); assert ph()==w and ev('KAR.K.geld')<g,(w,ph())
    # Stand von vor 1.3.0: Einkauf war offen, noch nicht bezahlt. Er verfällt, das Geld ist noch da
    lade('geld:spaeter',50000); K=ST['geld:spaeter']; q={**K['kasse'],'kauf':[['wohnen','anwesen']],'klein':['s1'],'extra':['hund']}; K['kasse']=q; lade('geld:spaeter',70000); assert ev('KARRIERE.gd.frei(KAR.K)')==70000-ev('KARRIERE.gd.kosten(KAR.K.kasse)'),ev('[KARRIERE.gd.frei(KAR.K),JSON.stringify(KAR.K.kasse)]'); bild('sommer',99); auf('platz'); bild('sommer_platz',99); h=ev("KAR.K.besitz.extra.includes('hund')"); kaufe(pg,'wohnen','anwesen'); kw(); assert ph()=='geld'; kw(); assert ev("KAR.K.besitz.wohnen.includes('anwesen')") and ev("KAR.K.besitz.extra.includes('hund')")==h
    assert not errs,errs; print('ok',nr,'Bilder'); b.close()
