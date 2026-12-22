# Prüft die drei Spielstände: Ein Stand aus 0.7 bleibt Platz 1 und kommt in die NBA, Platz 2 beginnt am College, Abbruch, Wechsel, Löschen, zweites Fenster.
# Aufruf: test_plaetze.py [Ordner für Bilder]
import os,sys,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from test_karriere import SPIELEN
D=sys.argv[1] if len(sys.argv)>1 else None; K1,K2,K3='rookie2_karriere','rookie2_karriere_2','rookie2_karriere_3'
BOX=dict(pkt=14,w=10,t=6,w3=3,t3=2,fw=0,ft=0,a=4,r=3,s=1,b=0,to=2,f=1,k=0,d=0)
ALT={'v':1,'id':'x','spieler':{'name':'Maximilian Berg','num':'25','skin':0xc98658,'hair':'afro','hairCol':0x241a1a,'shoe':0xff5a36},'werte':{'nah':52,'mid':48,'drei':50,'ball':51,'pass':50,'def':47,'reb':42,'ath':52},'start':{},'coach':60,'team':55,'milo':12,'hype':3,'nr':8,'spiele':[{'g':'dook','m':60,'gg':50,'ot':0,'note':3,'min':25,'box':BOX,'milo':20}]*8,'training':'drei','merk':{'pike':'privat'},'phase':'ende','szenen':[],'echo':None,'spiel':None,'bericht':None,'miloP':5,'nba':{'team':'Portland Trail Mix','pick':18,'rang':18,'rolle':'Rotation','milo':'Utah Jazzhands','farbe':0xff5a36}}
with sync_playwright() as p:
    b,pg,errs=open_page(p,360,740,2); nr=0
    roh=lambda k: pg.evaluate("k=>localStorage.getItem(k)",k)
    neu=lambda: (pg.goto(pg.url),pg.wait_for_function('window.__G',timeout=60000))
    txt=lambda: pg.inner_text('#kKarte').replace('\n',' ')
    def bild(n):
        global nr
        nr+=1
        if D: pg.evaluate("()=>{ for(let i=0;i<3;i++) __G.schritt(1/60); }"); pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n))
    def anfang(name):
        pg.click('#kLos'); pg.fill('#kName',name); pg.fill('#kNum','5'); pg.click('#kOk')
    def bis_feld():
        for i in range(80):
            if pg.evaluate('__G.state')=='play': return
            q=pg.query_selector('#kar [data-i]'); (q or pg.query_selector('#kar #kW') or pg.query_selector('#kar .wahlk button')).click(); pg.wait_for_timeout(20)
        raise SystemExit('kein Feld')
    # Ohne Karriere: keine Spielstände, nur der Knopf
    assert not pg.query_selector('.platz') and pg.inner_text('#kLos')=='Karriere starten'; bild('leer')
    # Stand aus 0.7
    ENDE=pg.evaluate("n=>NAMEN.NBA.map(t=>t[0]).includes(n)",ALT['nba']['team'])
    if not ENDE: ALT['nba']['team'],ALT['nba']['milo']=pg.evaluate("[NAMEN.NBA[17][0],NAMEN.NBA[4][0]]")
    pg.evaluate("([k,v])=>localStorage.setItem(k,v)",[K1,json.dumps(ALT)]); neu(); assert roh(K1)==json.dumps(ALT); assert 'Maximilian Berg' in txt() and txt().count('Frei')==2; assert pg.inner_text('#kLos')=='Weiter in die NBA'; bild('alt'); print('0.7-Stand:',txt())
    # Platz 2: neue Karriere, Platz 1 bleibt Zeichen für Zeichen gleich
    pg.click('[data-p="1"]'); assert pg.inner_text('#kLos')=='Karriere starten'; bild('wahl2'); anfang('Zwei'); assert roh(K1)==json.dumps(ALT) and json.loads(roh(K2))['spieler']['name']=='Zwei'
    bis_feld(); pg.evaluate(SPIELEN,40); assert json.loads(roh(K2))['spiel']['offen']; neu(); assert pg.query_selector('.hinweis') and json.loads(roh(K2))['spiel']['offen'] is None; bild('abbruch'); print('Abbruch Platz 2:',txt()); assert roh(K1)==json.dumps(ALT)
    # Platz 1 in die NBA, Platz 2 bleibt gleich
    s2=roh(K2); pg.click('[data-p="0"]'); assert not pg.query_selector('.hinweis'); pg.click('#kLos'); pg.click('#kW'); pg.wait_for_timeout(100); assert json.loads(roh(K1))['liga'] and roh(K2)==s2; bis_feld(); assert pg.evaluate("KAR.K.spieler.num")=='25' and roh(K2)==s2
    # im Angriff ins Menü
    pg.evaluate(SPIELEN,40); pg.click('#menuB'); pg.click('#ende'); print('Platz 1 NBA:',txt()); bild('nba')
    # Platz 3, alle voll
    pg.click('[data-p="2"]'); anfang('Drei'); neu(); assert pg.get_attribute('[data-p="2"]','aria-pressed')=='true' and 'Frei' not in txt(); bild('voll')
    s1=roh(K1); s3=roh(K3)
    # Löschen: Rückfrage, behalten, wechseln bricht ab, löschen trifft nur Platz 2
    pg.click('[data-p="1"]'); pg.click('#kWeg'); assert not pg.is_visible('#kLos'); bild('loeschen'); pg.click('#kNein'); assert pg.is_visible('#kLos') and roh(K2)==s2
    pg.click('#kWeg'); pg.click('[data-p="0"]'); assert pg.is_visible('#kLos') and not pg.query_selector('#kJa')
    pg.click('[data-p="1"]'); pg.click('#kWeg'); pg.click('#kJa'); assert roh(K2) is None and roh(K1)==s1 and roh(K3)==s3 and len(json.loads(roh('rookie2_karriere_alt')))==1; assert pg.inner_text('#kLos')=='Karriere starten'
    # zweites Fenster ändert einen anderen Platz: kein Neuladen, Karte stimmt
    pg.click('[data-p="2"]'); pg.evaluate("window.gleich=1"); g=pg.context.new_page(); g.goto(pg.url); g.evaluate("([k,v])=>localStorage.setItem(k,v)",[K2,s2]); pg.wait_for_timeout(300); assert pg.evaluate("window.gleich")==1; print('Zweites Fenster:',txt())
    g.evaluate("()=>localStorage.setItem('rookie2_karriere',JSON.stringify({v:99}))"); pg.wait_for_timeout(300); assert 'neuer als diese Version' in txt(); pg.click('[data-p="0"]'); assert not pg.is_visible('#kLos') and not pg.query_selector('#kWeg'); bild('zuneu'); g.close()
    pg.set_viewport_size({'width':320,'height':560}); pg.evaluate("v=>localStorage.setItem('rookie2_karriere',v)",s1); neu(); bild('klein')
    print('Fehler',errs); b.close(); assert not errs
print('Spielstände in Ordnung')
