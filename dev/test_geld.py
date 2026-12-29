# Geld zwischen den Spielen im Browser: von Zuhause aus einkaufen, Betreuer, Sparziel, Freiplatz anzahlen, App mittendrin neu laden, Stand aus 0.13.0.
# Aufruf: test_geld.py [Ordner für Bilder] [trainer|rest] (zwei Teile gleichzeitig, je eigener PORT; ohne = beide). BREITE=360 davor für kleine Handys.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1] if len(sys.argv)>1 else None; TEIL=sys.argv[2] if len(sys.argv)>2 else ''; BR=int(os.environ.get('BREITE','412'))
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
        K=json.loads(json.dumps(ST[w])); K['geld']=geld; K['besitz'].update(wohnen=['wg'] if 'wg' in str(K['besitz']['wohnen']) else K['besitz']['wohnen'][:1]); K['besitz']['an']['wohnen']=K['besitz']['wohnen'][0]; K['stab']={k:0 for k in K['stab']}; K['liga'].pop('stabZ',0); K['sparziel']=None; K.pop('kach',None); K.pop('zwei',None); K.update(o)
        ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); neu()
    auf=lambda f: (ev("f=>document.querySelector('.fach[data-f='+f+']').open",f) or pg.click('.fach[data-f=%s] summary'%f),pg.wait_for_timeout(60))
    haus=lambda: pg.click('[data-s=haus]')
    def trainer():
        # Trainer mitten in der Saison: zweiter Schwerpunkt sofort wählbar, zu teure Stufe sagt, was fehlt, zu knappes Geld wird angesagt und gemeldet
        st=lambda t,**o: {**ST['nba:mitte']['liga'],'stabZ':None,'fokus':'drei','fokus2':None,**o}; h2=lambda: pg.inner_text('#kar h2'); tr=lambda n: pg.click('[data-a=stab][value="trainer:%d"]'%n,force=True)
        lade('nba:mitte',700,liga=st(0)); haus(); pg.click('#kB'); pg.wait_for_timeout(60); tr(2); assert 'fehlen' in pg.inner_text('.stab:nth-of-type(2) small') and ev('KAR.K.kasse.stab.trainer')==0; bild('zu_teuer',99)
        tr(1); assert ev('KAR.K.kasse.stab.trainer')==1; pg.click('#kW'); assert 'zweiter' in h2(); neu(); assert 'zweiter' in h2(); pg.click('#fW button[value=drei]'); pg.click('#fW button[value=mid]'); pg.click('#fW button[value=pass]'); assert ev('KARRIERE.nba.fokusse(KAR.K)')==['drei','pass']; bild('zweiter',99); pg.click('#kW'); assert ph()=='nba' and pg.query_selector('.leben')
        lade('nba:mitte',9000,liga=st(0)); ev('KAR.K.vertrag.gehalt=2000'); haus(); pg.click('#kB'); pg.wait_for_timeout(60); ev('KAR.K.geld=1300; KAR.K.liga.zahl=[]'); tr(2); assert 'Blockende' in pg.inner_text('#kar'); bild('knapp',99); pg.click('#kW'); bild('zweiter_2',99); pg.click('#kW'); assert ev('KAR.K.stab.trainer')==2
        ev("()=>{ const K=KAR.K,L=K.liga; L.zt=L.block; L.raten=1; K.geld=300; K.spons=[]; K.schuh=null; KARRIERE.gd.zahltag(K); localStorage.setItem('rookie2_karriere',JSON.stringify(K)); }"); neu(); assert h2()=='Geld reicht nicht' and ev('KAR.K.stab.trainer')==1; bild('stufe_runter'); pg.click('#kW'); assert pg.query_selector('.leben')
        # Stand bis 1.4.0: Trainer da, nur ein Schwerpunkt. Einmal wird gefragt, überspringen geht, danach in „Meine Stats“
        lade('nba:mitte',9000,stab={'physio':0,'trainer':1,'berater':0,'analyst':0},liga=st(1)); assert 'zweiter' in h2(); pg.click('#kW'); neu(); assert pg.query_selector('.leben'); pg.click('[data-s=stat]'); bild('stats_zwei',99); pg.click('#kF'); pg.click('#fW button[value=mid]'); pg.click('#kW'); assert not pg.query_selector('#kF') and len(ev('KARRIERE.nba.fokusse(KAR.K)'))==2
        # Sommer: Reicht das Geld nicht für alle, geht der Trainer eine Stufe herunter statt ganz weg
        lade('nba:mitte',9000); ev("()=>{ const K=KAR.K; K.stab.trainer=2; K.geld=0; K.vertrag.gehalt=5000; K.bonus=null; K.spons=[]; K.besitz.extra=[]; KARRIERE.gd.oeffne(K); K.phase='geld'; localStorage.setItem('rookie2_karriere',JSON.stringify(K)); }"); neu()
        while ev('KAR.K.meld.length'): pg.click('#kW')
        assert ev('KAR.K.kasse.stab.trainer')==1 and 'nur noch' in pg.inner_text('#kar'); bild('sommer_runter',99)
        lade('vorsaison',9000,stab={'physio':0,'trainer':1,'berater':0,'analyst':0}); pg.click('#kW'); assert 'zwei' in h2(); bild('vorsaison_zwei',99)
    if TEIL!='rest': trainer()
    if TEIL=='trainer': assert not errs,errs; print('ok',nr,'Bilder'); b.close(); sys.exit()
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
