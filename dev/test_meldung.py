# Meldungen zum Geld, Haus am Meer als Zuhause, WG-Zimmer und Rostlaube verkaufen, alte Stände vor 1.1.7 (im Browser).
# Aufruf: test_meldung.py [Ordner für Bilder]. BREITE=360 davor für kleine Handys.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1] if len(sys.argv)>1 else None; BR=int(os.environ.get('BREITE','412'))
ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','6','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte,block','PLATZ':'0'},capture_output=True,text=True).stdout)
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,892,1); pg.set_default_timeout(8000); nr=0; ev=pg.evaluate; h2=lambda: pg.inner_text('#kar h2'); weiter=lambda: pg.click('#kW'); geld=lambda: ev('KAR.K.geld'); tab=lambda n: (pg.click('[data-s=haus]'),pg.click('#kTabs button:nth-child(%d)'%n))
    def bild(n,grenze=20):
        global nr
        nr+=1; worte(pg,n,grenze); t=pg.inner_text('body'); assert 'undefined' not in t and 'NaN' not in t,(n,t)
        if D: pg.wait_for_timeout(350); pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n))
    def neu(): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos')
    def lade(w,alt=0,extra=[],wohnen=['wg','wohnung'],auto=['rost'],**o):
        K=json.loads(json.dumps(ST[w])); K.update(geld=30000,anteil=None,er=None,szenen=[],sparziel=None,angebot=None,meld=[]); K['besitz'].update(wohnen=wohnen,auto=auto,extra=extra,leih=[]); K['besitz']['an'].update(wohnen=wohnen[-1],auto=auto[-1]); K['liga'].update(o.pop('liga',{})); K.update(o); K['besitz'].pop('voll',None); K['chronik']['momente']=[m for m in K['chronik']['momente'] if m['art']!='besitz']+o.get('mom',[])
        if alt: del K['meld']
        ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); neu()
    # Lukas' Fall: Haus am Meer als Extra und Anteil am Burgerladen, gekauft vor 1.1.7
    lade('nba:mitte',1,['hund','meer'],anteil={'geld':2000,'neu':1}); assert 'Haus am Meer' in h2(); bild('alt_da'); neu(); assert 'Haus am Meer' in h2(); pg.click('#kJ'); assert ev("KAR.K.besitz.an.wohnen")=='meer'; assert 'Burgerladen' in h2(); bild('alt_anlage'); weiter(); bild('wohnt_am_meer'); pg.click('[data-s=haus]'); bild('zuhause_meer')
    g=geld(); v=pg.locator('.vk[value=meer]'); assert '20' in v.inner_text(); v.click(); v.click(); assert geld()==g+20000 and ev("KAR.K.besitz.an.wohnen")=='wohnung'
    lade('nba:mitte',1,['hund','meer']); g=geld(); pg.click('#kV'); bild('alt_wirklich'); pg.click('#kV'); assert geld()==g+20000 and not ev("KAR.K.besitz.wohnen.includes('meer')") and pg.query_selector('.leben')
    # doppelt bezahlt, schon in dieser Saison zum halben Preis verkauft, Ausgang verpasst
    lade('nba:mitte',1,['hund','meer','meer']); assert geld()==44000 and h2()=='Geld zurück'; bild('alt_doppelt'); weiter(); pg.click('#kJ'); assert ev("KAR.K.besitz.wohnen")==['wg','wohnung','meer']
    j=ST['nba:mitte']['liga']['jahr']; lade('nba:mitte',1,mom=[{'j':j,'sp':3,'po':0,'art':'besitz','text':'Gekauft: Haus am Meer','team':'x'}]); assert geld()==40000; bild('alt_voll'); weiter()
    lade('nba:mitte',1,liga={'zahl':[['Burgerladen',4400]]}); assert 'läuft' in h2(); bild('gewinn'); weiter(); assert geld()==30000
    lade('nba:mitte',1); assert pg.query_selector('.leben')
    # Neu kaufen: Rabatt und Burgerladen, Meldung überlebt den Neustart, nichts lässt sich doppelt kaufen
    lade('block',liga={'ang':[{'id':'rabatt','preis':14000,'sache':['wohnen','meer']},{'id':'burger','preis':2000}]}); pg.query_selector('#kE') or weiter(); pg.click('#kE'); bild('laden',99); pg.click('[data-o="0"]'); pg.click('[data-o="1"]'); pg.click('.fach[data-f=wohnen] summary'); pg.wait_for_timeout(80); bild('laden_wohnen',99); weiter(); assert h2()=='Gehört dir!' and geld()==14000; bild('gekauft'); neu(); assert h2()=='Gehört dir!'; weiter(); bild('angelegt'); weiter(); assert ev('KAR.K.phase')=='block' and ev("KAR.K.besitz.an.wohnen")=='meer'
    if pg.query_selector('#kE') is None: weiter()
    pg.click('#kE'); bild('laden_angelegt',99); assert 'Burgerladen' in pg.inner_text('#kar .unter >> nth=0'); weiter()
    for z,n in ((.1,'ausgang_gut'),(.9,'ausgang_schlecht')):
        ev("""z=>{ const K=KAR.K,r=Math.random; K.liga.zt=K.liga.block; K.anteil={geld:2000}; Math.random=()=>z; KARRIERE.gd.zahltag(K); Math.random=r; localStorage.setItem('rookie2_karriere',JSON.stringify(K)); }""",z); neu(); bild(n); weiter()
    # Normal gekauft, das Rabatt-Angebot dafür verschwindet. Mehrere Sachen auf einmal
    lade('block',geld=90000,liga={'ang':[{'id':'rabatt','preis':14000,'sache':['wohnen','meer']}]}); pg.query_selector('#kE') or weiter(); pg.click('#kE'); ev("()=>{ KARRIERE.gd.waehle(KAR.K,q=>{ q.kauf.push(['wohnen','meer'],['auto','super'],['extra','yacht']); q.extra.push('uhren'); }); }"); ev("NBAUI.geld(KAR.K)"); weiter(); bild('viel',30); assert ev('KAR.K.liga.ang')==[]; weiter()
    # Zwangsverkauf
    lade('block',wohnen=['wg','meer'],geld=0); ev("()=>{ const K=KAR.K; K.liga.zt=K.liga.block; K.liga.raten=1; K.vertrag.gehalt=0; K.geld=0; K.spons=[]; K.schuh=null; KARRIERE.gd.zahltag(K); localStorage.setItem('rookie2_karriere',JSON.stringify(K)); }"); neu(); assert 'verkauft' in h2(); bild('zwang'); weiter()
    # WG-Zimmer und Rostlaube verkaufen, danach das Letzte: beide kommen zurück
    lade('nba:mitte',auto=['rost','flitzer']); pg.click('[data-s=haus]'); bild('verkaufen'); K0=geld()
    for t,(erst,dann) in ((1,('wg','wohnung')),(2,('rost','flitzer'))):
        pg.click('#kTabs button:nth-child(%d)'%t); art=('wohnen','auto')[t-1]
        for q in (erst,dann): v=pg.locator('.vk[value=%s]'%q); v.click(); v.click(); assert not ev("q=>KAR.K.besitz[q[0]].includes(q[1])",[art,q])
        assert ev("a=>[KAR.K.besitz[a],KAR.K.besitz.an[a]]",art)==[[erst],erst] and not pg.query_selector('.vk'); bild('wieder_'+erst)
    assert geld()==K0+2+1000+1+500,geld()
    lade('nba:mitte',wohnen=['wohnung'],auto=['flitzer']); pg.click('[data-s=haus]'); pg.click('#kE'); assert 'WG-Zimmer' not in pg.inner_text('#kar') and 'Rostlaube' not in pg.inner_text('#kar')
    # Das Haus am Meer zu jeder Zeit, mit allem drin
    for i,d in enumerate(('2026-07-01T12:00','2026-12-27T23:00','2026-04-01T08:00','2026-10-01T19:00')):
        lade('nba:mitte',0,['hund','spiel','uhren','yacht','jet'],['wg','meer'],['rost','super']); ev("d=>{ window.__datum=d; NBAUI.seiteZuhause(KAR.K); }",d); bild('meer_%d'%i)
    pg.click('#kTabs button:nth-child(4)'); bild('extras')
    assert not errs,errs; print('ok',nr,'Bilder'); b.close()
