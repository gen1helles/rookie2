# Liga und ewige Bestenliste: python3 dev/test_liga.py Ordner [news|legenden|stern|spiel]. Neuigkeiten, Reiter „Legenden“, große Feier, Szenen der neuen Stars, Duell. ZUSTAND=Datei merkt sich die Spielstände. BREITE, HOEHE wie sonst.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
OUT=sys.argv[1]; T=sys.argv[2:] or ['news','legenden','stern','spiel']; os.makedirs(OUT,exist_ok=True); BR=int(os.environ.get('BREITE','412')); HO=int(os.environ.get('HOEHE','860')); MERK=os.environ.get('ZUSTAND')
SZ=[n+a for n in ('n1','n2','n3','n4','n5') for a in ('_ein','_nach','_alt')]
def stand(was,art): return json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1',art,'16','frueh','schnell'],env={**os.environ,'STAND':was,'ZEIT':'50'},stdout=subprocess.PIPE,text=True).stdout)
if MERK and os.path.exists(MERK): ST=json.load(open(MERK))
else:
    ST=stand(','.join('szene:'+s for s in SZ)+',neuigkeiten:jahr1,neuigkeiten:wechsel2,neuigkeiten:jahr10,ehrung:leg,nba:jahr1,nba:duell,nba:jahr10,vitrine:jahr10','gut')
    if MERK: json.dump(ST,open(MERK,'w'))
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1,init="window.__auftritt=1;window.__datum='2026-10-10T15:00';"); pg.set_default_timeout(15000); ev=pg.evaluate
    def lade(K): ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos')
    def foto(n): breit(pg,n); pg.wait_for_timeout(350); pg.screenshot(path=OUT+'/'+n+'.png')
    if 'news' in T:
        for n in ('jahr1','wechsel2','jahr10'): lade(ST['neuigkeiten:'+n]); worte(pg,n); foto('news_'+n)
        pg.click('#kW'); assert ev('KAR.K.phase')!='neuigkeiten'
    if 'legenden' in T:
        for n in ('jahr1','jahr10'):
            lade(ST['nba:'+n]); foto('nba_'+n); pg.click('[data-s=rang]'); pg.click('#kTabs button[value=leg]')
            for k in ('pkt','a','r','titel','mvp'): pg.click('#lTabs button[value=%s]'%k); foto('leg_%s_%s'%(n,k))
            pg.click('#lTabs button[value=pkt]'); pg.click('#kA'); foto('leg_%s_alle'%n); assert pg.locator('.legl div').count()==44; pg.click('#kW')
        ev("()=>NBAUI.seiteChronik(KAR.K,'liga',KARH.weiter)"); foto('chronik_liga')
        K=ST['ehrung:leg']; lade(K); worte(pg,'top10'); foto('top10')
        for q in ('pkt:3:Kobi Bryent','titel:1:Bill Russel'): K['liga']['ehrNeu']=['leg:'+q]; lade(K); foto('top10_'+q[:3])
        pg.click('#kW'); assert ev('KAR.K.phase')!='ehrung'
    if 'stern' in T:
        for s in SZ:
            K=ST.get('szene:'+s)
            if not K: print('fehlt',s); continue
            lade(K); i=0
            while pg.locator('#rS #kW').count() and not pg.locator('[data-i]').count() and i<6 and ev('KAR.K.szenen[0]')==s: foto(s+'_'+str(i)); pg.click('#kW'); i+=1
            foto(s); pg.locator('[data-i]').first.click(); foto(s+'_echo')
    if 'spiel' in T:
        lade(ST['nba:duell']); worte(pg,'duell'); foto('duell'); ev('KARRIERE.nba.start(KAR.K);KARH.weiter()'); i=0
        while pg.locator('#kar button').first.is_visible() and i<4: foto('duell_karte%d'%i); pg.locator('#kar button').last.click(); i+=1
        ev("()=>{ for(let i=0;i<50;i++) __G.schritt(1/60); }"); pg.screenshot(path=OUT+'/duell_feld.png'); print(ev("(k=>JSON.stringify([k.B[0]&&k.B[0].name,Object.values(k.B).map(q=>q.num)]))(KAR.koepfe())"))
    print('Fehler:',errs or 'keine'); sys.exit(1 if errs else 0)
