# Prüft das Sichern und Laden der Spielstände: Datei speichern, auf leerem Gerät laden, ersetzen mit Rückfrage und Archiv, volle Plätze, falsche und zu neue Datei, beschädigter Stand mit Zweitkopie.
# Aufruf: test_sicherung.py [Ordner für Bilder]
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1] if len(sys.argv)>1 else None; KS=['rookie2_karriere','rookie2_karriere_2','rookie2_karriere_3']
A=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','gut','7','spaet','schnell'],env={**os.environ,'STAND':'nba,nba:mitte,rueckblick,vorsaison'},capture_output=True,text=True,check=True).stdout)
for i,(k,n) in enumerate([('nba','Eins'),('nba:mitte','Zwei'),('rueckblick','Drei'),('vorsaison','Vier')]): A[k]['id']='id%d'%i; A[k]['spieler']['name']=n
S1,S2,S3,S4=[A[k] for k in ('nba','nba:mitte','rueckblick','vorsaison')]
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,860,1); nr=0
    roh=lambda k: pg.evaluate("k=>localStorage.getItem(k)",k); txt=lambda: pg.inner_text('.blatt:not([hidden])').replace('\n',' ')
    neu=lambda: (pg.goto(pg.url),pg.wait_for_function('window.__G',timeout=15000))
    setz=lambda *L: (pg.evaluate("L=>{ localStorage.clear(); for(const [k,v] of L) localStorage.setItem(k,v); }",[[k,v if isinstance(v,str) else json.dumps(v)] for k,v in L]),neu())
    def bild(n):
        global nr
        nr+=1; worte(pg,n)
        if D: pg.evaluate("()=>{ for(let i=0;i<3;i++) __G.schritt(1/60); }"); pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n))
    auf=lambda: (pg.click('#zuEinH'),pg.click('#sichB'))
    def lade(t): pg.set_input_files('#sF',files=[{'name':'x.txt','mimeType':'text/plain','buffer':t.encode()}]); pg.wait_for_timeout(200)
    def ja():
        with pg.expect_navigation(): pg.click('#sJ')
        pg.wait_for_function('window.__G',timeout=15000)
    # Speichern
    setz((KS[0],S1),(KS[2],S2),('rookie2_v1',{'lay':77,'timing':{'ms':21,'e':[]},'ges':{'n':3,'w':2,'serie':1,'sum':{},'max':{}}})); pg.click('#zuEinH'); bild('einstellungen'); pg.click('#sichB'); bild('seite')
    with pg.expect_download() as d: pg.click('#sS')
    datei=open(d.value.path(),encoding='utf8').read(); name=d.value.suggested_filename; assert name.startswith('rookie-') and name.endswith('.txt') and len(json.loads(datei)['karrieren'])==2; bild('gespeichert'); print(name,len(datei)//1024,'KB')
    # Leeres Gerät
    setz(); auf(); bild('leer'); lade(datei); bild('vorschau'); assert 'Eins' in txt() and 'Zwei' in txt() and 'ersetzt' not in txt(); assert roh(KS[0]) is None; ja()
    assert json.loads(roh(KS[0]))['id']=='id0' and json.loads(roh(KS[1]))['id']=='id1' and 'Eins' in txt(); v=json.loads(roh('rookie2_v1')); assert v['timing']['ms']==21 and v['ges']['n']==3; bild('geladen')
    # Derselbe Spieler weiter fortgeschritten: wird ersetzt, der alte Stand kommt ins Archiv, eigenes Timing bleibt
    S1b=json.loads(json.dumps(S1)); S1b['coach']=1; setz((KS[1],S1b),(KS[0],S3),('rookie2_v1',{'timing':{'ms':33,'e':[]}})); auf(); lade(datei); bild('ersetzt'); assert 'ersetzt' in txt(); pg.click('#sN'); assert json.loads(roh(KS[1]))['coach']==1; lade(datei); ja()
    assert json.loads(roh(KS[1]))['coach']==S1['coach'] and json.loads(roh(KS[0]))['id']=='id2' and json.loads(roh(KS[2]))['id']=='id1' and json.loads(roh('rookie2_karriere_alt'))[0]['coach']==1 and json.loads(roh('rookie2_v1'))['timing']['ms']==33
    # Alle Plätze voll
    setz((KS[0],S2),(KS[1],S3),(KS[2],S4)); auf(); lade(datei); bild('voll'); assert 'Kein Platz frei' in txt(); ja(); assert json.loads(roh(KS[1]))['id']=='id2' and json.loads(roh(KS[2]))['id']=='id3'
    # Falsche, kaputte und zu neue Dateien ändern nichts
    vor=roh(KS[0])
    for t,w in [('hallo','keine Sicherung'),('{"a":1}','keine Sicherung'),(datei.replace('"v":3','"v":99'),'neuer als'),('{"rookie":1,"karrieren":[null,{}]}','keine Karriere')]:
        auf(); lade(t); assert w in txt(),(t[:30],txt()); w=='neuer als' and bild('zuneu'); pg.click('#sZ')
    assert roh(KS[0])==vor
    # Zweitkopie: entsteht vor der Saison, hilft bei einem beschädigten Stand
    setz((KS[0],S4)); pg.click('#kLos'); assert roh('rookie2_karriere_sicher_1') is None; pg.click('#kW'); pg.click('#fW button:nth-child(2)'); assert json.loads(roh('rookie2_karriere_sicher_1'))['id']=='id3'; pg.click('#kW'); pg.evaluate("k=>{ KAR.K; const t=localStorage.getItem(k); localStorage.setItem(k,t.slice(0,900)); }",KS[0]); neu(); assert 'ältere Kopie' in txt() and 'Vier' in txt(); bild('zweitkopie'); assert json.loads(roh(KS[0]))['id']=='id3' and len(roh(KS[0]+'_defekt'))==900
    pg.click('#kWeg'); pg.click('#kJa'); assert roh('rookie2_karriere_sicher_1') is None; neu(); assert not pg.query_selector('.platz')
    print('Fehler',errs); b.close(); assert not errs
print('Sicherung in Ordnung')
