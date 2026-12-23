# Verhandlungen im Browser: jeder Zustand als Bild, dazu Gegenvorschlag, letztes Angebot, gegangen, Verlängerung, Ausstieg, gebrochenes Versprechen.
# Aufruf: test_handel.py Ordner (BREITE, HOEHE davor)
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1]; os.makedirs(D,exist_ok=True); BR=int(os.environ.get('BREITE','412')); HO=int(os.environ.get('HOEHE','860'))
ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'3','gut','7','frueh','schnell'],env={**os.environ,'STAND':'vertrag,verlaengern,nba:mitte'},stdout=subprocess.PIPE,text=True).stdout)
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1); ev=pg.evaluate
    def lade(K): ev("k=>{ KAR.heim(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); ev("()=>{ __G.B.r.render=()=>{}; }"); pg.click('#kLos'); pg.wait_for_timeout(60)
    def bild(n): pg.wait_for_timeout(450); breit(pg,n); pg.screenshot(path=f'{D}/{n}.png'); t=pg.inner_text('#kar'); assert 'undefined' not in t and 'NaN' not in t,(n,t)
    def zufall(*L): ev("L=>{ const alt=window.__zf||(window.__zf=Math.random); let i=0; Math.random=()=>i<L.length?L[i++]:alt(); }",list(L)) # die nächsten Würfe festlegen: 0 = Nein, .99 = Ja
    def wahl(a): pg.click('.wuensch button[value=%s]'%a)
    K=ST['vertrag']; S=K['sommer']; ausgang=json.loads(json.dumps(K))
    K['mgr'][S['angebote'][0]['t']]['typ']='rechner'; K['image']=60; K['geld']=5000
    for o in S['angebote']: o['gehalt']=20000; o['jahre']=2; o['rolle']='Starter'; o['mit']=0
    S['angebote'][-1]['gehalt']=24000
    lade(K); bild('1_liste'); pg.click('.angeb button'); bild('2_angebot'); pg.click('#kV'); bild('3_verhandeln'); wahl('gehalt'); bild('4_gewaehlt'); zufall(.99); pg.click('#kW'); bild('5_ja'); assert ev("KAR.K.sommer.angebote[0].gehalt")==22000
    pg.click('#kTabs button:nth-child(2)'); bild('6_boni'); wahl('nummer'); bild('7_nummer'); assert pg.is_disabled('#kW'); pg.click('.nummern .belegt'); bild('7b_nummer'); zufall(.99); pg.click('#kW'); wahl('wette'); bild('8_wette'); zufall(.99); pg.click('#kW'); bild('9_wette_ja')
    wahl('wurf'); zufall(0,.01,0); pg.click('#kW'); bild('10_gegen'); assert ev("!!KAR.K.sommer.angebote[0].gegen"); g=ev("JSON.stringify(KAR.K.sommer.angebote[0])")
    ev("()=>KAR.heim()"); pg.goto(pg.url); pg.wait_for_function('window.__G'); pg.click('#kLos'); assert ev("JSON.stringify(KAR.K.sommer.angebote[0])")==g,'nach Neustart anders'; pg.click('.angeb button'); pg.click('#kV'); pg.click('#kW'); bild('11_abgemacht')
    pg.click('#kTabs button:nth-child(1)'); wahl('druck'); bild('12_ausspielen'); ev('KAR.K.sommer.angebote[0].ged=90'); zufall(0); pg.click('#kW'); bild('13_nein'); pg.query_selector('.wuensch') and (wahl('rolle') if pg.query_selector('.wuensch button[value=rolle]') else wahl('mit')); bild('14_letzte_warnung'); zufall(0,.99,.99); pg.click('#kW'); bild('15_letztes'); zufall(0,.99); pg.click('#kH'); bild('16_nachgehakt')
    pg.click('#kW'); bild('17_angebot_danach'); pg.click('#kZ'); bild('18_liste_danach'); n=ev("KAR.K.sommer.angebote.length"); ev("()=>{ const K=KAR.K; K.mgr[K.sommer.angebote[1].t].typ='alt'; K.sommer.angebote[1].gehalt=40000; }"); pg.click('.angeb button >> nth=1'); pg.click('#kV'); wahl('druck'); bild('19_bluff'); zufall(0); pg.click('#kW'); bild('20_weg'); assert ev("KAR.K.sommer.angebote.length")==n-1
    pg.click('.angeb button'); pg.click('#kW'); assert ev("KAR.K.phase")!='vertrag' and ev("KAR.K.vertrag.boni.wette")==1 and ev("KAR.K.spieler.num===KAR.K.vertrag.boni.nummer"),ev("KAR.K.vertrag")
    # Verlängerung
    lade(ST['verlaengern']); bild('30_verlaengern'); pg.click('#kV'); wahl('gehalt'); zufall(.99); pg.click('#kW'); bild('31_verlaengern_ja'); ev("()=>{ const o=KAR.K.sommer.verl; o.ged=5; KAR.K.mgr[o.t].typ='titel'; }"); pg.query_selector('.wuensch button[value=druck]') and wahl('druck'); zufall(0,0,0); pg.click('#kW'); bild('32_geplatzt'); pg.click('#kW'); assert ev("KAR.K.phase")!='verlaengern'
    # Ausstiegsklausel und gebrochenes Versprechen
    ausgang['sommer']['aus']=1; lade(ausgang); bild('40_ausstieg'); pg.click('#kN'); assert ev("!KAR.K.sommer")
    K=ST['nba:mitte']; K['vertrag'].update(boni={'veto':1,'wurf':1,'auto':'limo'},bruch={'art':'veto','nr':1},von=K['liga']['jahr']); K['phase']='wort'; K['liga'].pop('tr',None); lade(K); bild('41_wort'); i=ev('KAR.K.image'); pg.click('#kF') if pg.query_selector('#kF') else pg.click('#kW'); bild('42_danach'); assert ev('KAR.K.image')==i and not ev('KAR.K.vertrag.boni.veto||0'); pg.click('#kZ') if pg.query_selector('#kZ') else None
    if pg.query_selector('[data-s=vertrag]'): pg.click('[data-s=vertrag]'); bild('43_vertrag')
    print('fertig',errs); b.close(); assert not errs
