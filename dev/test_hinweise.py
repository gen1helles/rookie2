# Hinweise für neue Spieler (hinweise.js): jeder einmal, im richtigen Augenblick, nie zwei hintereinander, „Ansehen“ führt an die richtige Stelle, Zurück-Geste schließt.
# Aufruf: test_hinweise.py [Ordner für Bilder]. BREITE und HOEHE ändern die Größe, ZUSTAND=Datei hebt die erzeugten Spielstände auf.
import os,sys,re,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1] if len(sys.argv)>1 else None; BR=int(os.environ.get('BREITE','390')); HO=int(os.environ.get('HOEHE','800')); MERK=os.environ.get('ZUSTAND')
if MERK and os.path.exists(MERK): ST=json.load(open(MERK))
else:
    ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','7','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte,po:anp,geld:spaeter'},stdout=subprocess.PIPE,text=True).stdout)
    if MERK: json.dump(ST,open(MERK,'w'))
if D: os.makedirs(D,exist_ok=True)
ALLE=['platz','hof','legende','energie','gegner','bez','haus','moves']
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1.5,init='window.__info=1;'); pg.set_default_timeout(8000); ev=pg.evaluate
    def lade(K,handy=()): ev("([k,h])=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_info',JSON.stringify(h)); localStorage.setItem('rookie2_karriere',k); }",[json.dumps(K),list(handy)]); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); ev("()=>{ __G.B.r.render=()=>{}; }"); pg.click('#kLos')
    def bild(n):
        w=re.findall(r'[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß.’-]+',ev("[...document.querySelectorAll('.iF h2,.iF p')].map(e=>e.textContent).join(' ')")); breit(pg,n)
        if len(w)>20: print('ZU VIEL TEXT',n,len(w))
        r=ev("()=>{ const f=document.querySelector('.iF'); if(!f) return 0; const r=f.getBoundingClientRect(),B=f.querySelector('.iB'); return r.top<0||r.bottom>innerHeight||[...f.querySelectorAll('*')].some(e=>!e.closest('svg')&&(e.getBoundingClientRect().right>r.right||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.classList.contains('iB'))); }"); assert not r,('ragt hinaus',n)
        if D: pg.wait_for_timeout(300); pg.screenshot(path=f'{D}/{n}.png')
    da=lambda:ev('HINWEIS.da')
    def nba(k='nba:mitte',jahr=1,nr=0,schon=(),**o):
        K=json.loads(json.dumps(ST[k])); L=K['liga']; L['jahr']=jahr; L['wahl']=1
        if k=='nba:mitte': L['nr']=nr; L['en']=90
        K.update(info={'schon':list(schon),'um':-9},kach=[],besitz={**K['besitz'],'war':K['besitz']['war'][:2]},stab=dict(physio=0,trainer=0,berater=0,analyst=0)); K['chronik']['saisons']=K['chronik']['saisons'][:0] if jahr==1 else K['chronik']['saisons']; K['platz']=dict(stufe=0,boden=None,name='',siege=0,teil=0,typen=[],regel='',neu=0)
        for a,w in o.items():
            if a=='en': L['en']=w
            else: K[a]=w
        return K
    # Platzhirsch: i im Hauptmenü, ohne und mit Karriere, startet nichts und merkt sich nichts
    for n,K in (('leer',None),('karriere',nba(schon=ALLE))):
        if K: lade(K); ev('KAR.heim()')
        else: ev('KAR.heim()')
        assert not da(); bild('0_menue_'+n); pg.click('#heim .iK'); assert da()=='hirsch' and pg.is_visible('#heim'); bild('0_hirsch_'+n); pg.click('#iO'); assert not da() and pg.is_visible('#heim') and 'hirsch' not in (ev("localStorage.getItem('rookie2_info')") or '')
    pg.click('#heim .iK'); ev('history.state&&history.back()'); pg.wait_for_timeout(150); assert not da() and pg.is_visible('#heim'),'Zurück-Geste im Hauptmenü'
    # College
    neu=lambda nr:ev("n=>{ const K=KARRIERE.neu({name:'Test',num:'5',skin:0xc98658,hair:'afro',hairCol:0x241a1a,shoe:0xff5a36}); K.merk={}; K.phase='saison'; K.szenen=[]; K.nr=n; return K; }",nr)
    lade(neu(0)); assert not da(); lade(neu(1)); assert da()=='weg'; bild('1_weg'); pg.click('#iO'); assert not da(); ev('KAR.weiterMenue()'); assert not da(); ev('KAR.K.nr=2; KAR.weiterMenue()'); assert not da()
    ev('KAR.K.nr=3; KARH.sichern(); KAR.weiterMenue()'); assert da()=='wachsen'; bild('2_wachsen'); pg.goto(pg.url); pg.wait_for_function('window.__G'); pg.click('#kLos'); assert da()=='wachsen','nach dem Neuladen noch da'; pg.click('#iO'); assert ev("localStorage.getItem('rookie2_info')")=='["weg","wachsen"]'
    lade(neu(1),['weg']); assert not da(),'zweite Karriere'
    # NBA, erstes Jahr: der Reihe nach mit Abstand, die Kachel kommt mit dem Hinweis
    lade(nba()); assert da()=='hof'; bild('3_hof'); pg.click('#iO'); assert pg.query_selector('[data-s=vitrine].glanz') and not da(); bild('3_hof_danach')
    folge=[]
    for n in range(1,9):
        ev('n=>{ KAR.K.liga.nr=n; KAR.K.liga.en=n>3?50:90; KAR.weiterMenue(); }',n)
        if da(): folge.append((n,da())); bild('4_'+da()); pg.click('#iO'); assert not da()
    print('Spiel, Hinweis:',folge); assert folge==[(2,'bez'),(4,'energie'),(6,'haus')],folge
    for id,h in (('hof','Vermächtnis'),('bez','Beziehungen'),('haus',None)):
        lade(nba(nr=6,schon=[i for i in ALLE if i!=id])); assert da()==id,da(); pg.click('#iA'); assert not da() and (not h or h in pg.inner_text('#kar h2')); bild('5_seite_'+id)
        if h: # das kleine i öffnet ihn wieder
            pg.click('#kar .iK'); assert da()==id and not pg.query_selector('#iA'); pg.click('#iO'); assert h in pg.inner_text('#kar h2')
        pg.click('#kW'); assert ev('KAR.K.phase')=='nba' and not da()
    # Moves nur nach „Später“
    lade(nba(nr=9,schon=ALLE[:-1])); assert not da(); K=nba(nr=9,schon=ALLE[:-1]); K['info']['will']=['moves']; lade(K); assert da()=='moves'; bild('6_moves'); pg.click('#iA'); assert 'Moves' in pg.inner_text('#kar h2')
    # Playoffs
    lade(nba('po:anp',schon=['hof'])); assert da()=='legende',da(); bild('7_legende'); pg.click('#iA'); assert 'Vermächtnis' in pg.inner_text('#kar h2') and pg.query_selector('#kModus')
    lade(nba('po:anp',schon=['hof','legende'])); assert da()=='gegner',da(); bild('7_gegner'); pg.click('#iO')
    # Freiplatz: im Sommer beim Geld, in alten Ständen vor dem nächsten Spiel, nie, wenn schon gebaut wird
    K=nba('geld:spaeter',2); K['geld']=9000; lade(K); assert da()=='platz',da(); bild('8_platz'); pg.click('#iA'); assert ev("document.querySelector('[data-f=platz]').open"); bild('8_platz_geld')
    K=nba(jahr=4,nr=7); del K['info']; del K['kach']; lade(K); assert da()=='platz',da(); ev("history.state&&history.back()"); pg.wait_for_timeout(150); assert not da(),'Zurück-Geste'; pg.wait_for_timeout(50); assert ev('KAR.K.phase')=='nba' and pg.query_selector('#kar:not([hidden])') and pg.query_selector('[data-s=platz].glanz')
    lade(K); pg.click('#iA'); assert 'Freiplatz' in pg.inner_text('#kar h2'); bild('9_platz_seite'); pg.click('#kar .iK'); assert da()=='platz'; pg.click('#iO'); pg.click('#kW'); assert not da()
    K['platz']['stufe']=2; K['platz']['boden']={'f':1,'m':1}; lade(K); assert da()=='hof',da()
    print('Fehler',errs); assert not errs; b.close()
