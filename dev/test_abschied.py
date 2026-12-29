# Kürzere Saison und früherer Abschied (Spoiler): python3 dev/test_abschied.py Ordner [bilder|klick]. ZUSTAND=Datei hebt die Spielstände auf, BREITE, HOEHE, HEIM=1 zeigt 3D
import json,os,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from test_karriere import *
D=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else ''; BR=int(os.environ.get('BREITE','412')); HO=int(os.environ.get('HOEHE','860')); os.makedirs(D,exist_ok=True); MERK=os.environ.get('ZUSTAND')
if MERK and os.path.exists(MERK): ST=json.load(open(MERK))
else:
    ST={}; Q=[('gut','ziel:kurz,nba:raf,block:rafT,szene:aweg,szene:awegM,scheide:ende,scheide:tour1',{'KURZ':'1','ENDE':'0'}),('gut','vitrine:frei,vitrine:freiM,szene:gipfel,legende',{'ENDE':'.3'})]
    P=[subprocess.Popen(['node',os.path.join(ROOT,'dev/nba_test.js'),'1',a,'25','frueh','schnell'],env={**os.environ,'STAND':w,'ZEIT':'70',**e},stdout=subprocess.PIPE,text=True) for a,w,e in Q]
    for p in P: ST.update(json.loads(p.communicate()[0]))
    if MERK: json.dump(ST,open(MERK,'w'))
kopie=lambda k:json.loads(json.dumps(ST[k]))
NUR=os.environ.get('NUR')
if NUR: ST={k:v for k,v in ST.items() if k in NUR.split(',')}
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1); pg.set_default_timeout(8000); nr=0; ev=pg.evaluate
    def bild(n,grenze=20):
        global nr
        nr+=1; worte(pg,n,grenze); ev("()=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<50;i++) __G.schritt(1/60); __G.B.r.render=r; __G.schritt(1/60); }")
        if os.environ.get('HEIM'): pg.wait_for_timeout(2500)
        pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n)); t=pg.inner_text('#kar'); assert 'undefined' not in t and 'NaN' not in t,(n,t)
        q=ev("()=>{ const k=document.getElementById('kar'); return [k.scrollWidth-k.clientWidth,k.scrollHeight-k.clientHeight]; }"); assert q[0]<=1,('zu breit',n,q); q[1]>2 and print('rollt',n,q[1])
    def lade(K): ev("k=>{ KAR.heim(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos')
    ph=lambda: ev('KAR.K.phase')
    def hat(k):
        if k not in ST: print('fehlt',k)
        return k in ST
    if hat('ziel:kurz'):
        K=kopie('ziel:kurz'); K['kurz']=0; lade(K); bild('ziel_alle'); pg.click('#kSelbst button:nth-child(2)'); bild('ziel_kurz'); assert ev('KAR.K.kurz')==1; pg.click('#z0'); assert ev('KAR.K.liga.auto.length')==2 and ph()!='ziel'
        lade(K); pg.click('#z0'); assert ev('KAR.K.liga.auto.length')==0
        K['liga']['jahr']=7; K['kurz']=1; lade(K); assert not pg.query_selector('#kSelbst'); pg.click('#z0'); assert ev('KAR.K.liga.auto.length')==0
    for k in ('nba:raf','block:rafT'):
        if hat(k): lade(ST[k]); bild(k.replace(':','_')); pg.click('.tip:has(.raffer) summary'); bild(k.replace(':','_')+'_mehr',60)
    for k in ('szene:aweg','szene:awegM'):
        if not hat(k): continue
        for i,soll in ((0,None),(1,'tour'),(2,'ende')):
            lade(ST[k]); n=0
            while not pg.query_selector('#kar [data-i]'): i==0 and bild(k[6:]+str(n),60); n+=1; pg.click('#kW')
            i==0 and bild(k[6:]+'_wahl',60); pg.click('#kar [data-i="%d"]'%i); bild('%s_echo%d'%(k[6:],i),60)
            while ph()=='szene': pg.click('#kW')
            if soll: assert ph()=='scheide' and ev('KAR.K.merk.scheide')==soll; bild('%s_%s'%(k[6:],soll)); pg.goto(pg.url); pg.wait_for_function('window.__G'); pg.click('#kLos'); assert ph()=='scheide'
            else: assert ph()!='scheide' and ev('KAR.K.merk.scheide')=='da' and not ev('!!KAR.K.ende'); continue
            pg.click('#kZ'); assert ev('KAR.K.merk.scheide')=='da' and not ev('KAR.K.abtour||!!KAR.K.ende'); assert ph()!='vitrine'
            lade(ST[k]); 
            while not pg.query_selector('#kar [data-i]'): pg.click('#kW')
            pg.click('#kar [data-i="%d"]'%i)
            while ph()=='szene': pg.click('#kW')
            a=ev('KARRIERE.ruhm.aussicht(KAR.K)'); pg.click('#kJ'); assert ev('KAR.K.abtour===1||KAR.K.liga.tour===2') if soll=='tour' else ev('KAR.K.ende.punkte')==a['dann'],soll
            if soll=='ende': assert ev('KAR.K.szenen[0]')==('a_gipfel' if k=='szene:awegM' else 'a_ende'); print(k,'Punkte',a)
    for k in ('vitrine:frei','vitrine:freiM'):
        if hat(k): lade(ST[k]); bild(k[8:]+'_vitrine'); pg.click('#kF'); bild(k[8:]+'_frage'); pg.click('.tip summary'); bild(k[8:]+'_frage_mehr',99); pg.click('#kZ'); assert pg.query_selector('#kF')
    if hat('szene:gipfel'):
        lade(ST['szene:gipfel']); n=0
        while ph()=='szene': bild('gipfel%d'%n,60); n+=1; pg.click('#kW')
        assert ph()=='schluss'
    if hat('legende'):
        for a in ('unsterblich','hof','verein','liebling','platz','profi'):
            K=kopie('legende'); K['ende'].update(art=a,gipfel=1,gesehen=1); lade(K); bild('legende_'+a,24)
            K=kopie('legende'); K['ende'].update(art=a,gipfel=1,stufe=2); K.update(phase='szene',szenen=['a_rede'],echo=None); lade(K); bild('rede_'+a,60)
    print('Fehler',errs); assert not errs; b.close()
