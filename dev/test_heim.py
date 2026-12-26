# Zuhause in 3D (heim.js, fahrzeuge.js). Aufruf: test_heim.py Ordner [orte|autos|gross|ablauf|langsam] [Tageszeiten, z. B. 12:30,23:30]. Teile gleichzeitig starten, je eigener PORT.
# BREITE, HOEHE, BLATT (Höhe des Blatts in px) davor. In allen anderen Browser-Tests bleiben die gezeichneten Bilder (außer mit window.__heim=1).
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else 'orte'; ZEITEN=(sys.argv[3] if len(sys.argv)>3 else '15:30').split(','); os.makedirs(D,exist_ok=True)
BR,HO,BL=(int(os.environ.get(k,v)) for k,v in(('BREITE','412'),('HOEHE','860'),('BLATT','150')))
ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','6','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte,vorsaison','PLATZ':'0'},capture_output=True,text=True).stdout); K0=ST['nba:mitte']
# Bilder rechnen, bis die Szene steht (im Test läuft der Takt nicht von selbst)
FERTIG="""async t=>{ const t0=performance.now(); while(!(HEIM.fertig&&document.getElementById('haus').classList.contains('d3'))){ __G.schritt(.03); if(performance.now()-t0>30000) return null; await new Promise(f=>setTimeout(f,0)); } const ms=Math.round(performance.now()-t0),la=Math.round(HEIM.lang); HEIM.lang=0; HEIM.setz(t); for(let i=0;i<8;i++) __G.schritt(.04); const I=__G.B.r.info; return [ms,la,I.render.calls,Math.round(I.render.triangles/1000),I.memory.textures,I.memory.geometries]; }"""
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1.5,init='window.__heim=1;'); pg.set_default_timeout(8000); ev=pg.evaluate; pg.add_style_tag(content='#hausB{transition:none!important}'); Z={}
    def bild(n): pg.screenshot(path=f'{D}/{n}.jpg',type='jpeg',quality=85,timeout=40000)
    def stand(w='wg',a='rost',nr=12,extra=(),titel=0,**o):
        K=json.loads(json.dumps(K0)); K['liga']['nr']=nr; B=K['besitz']; B.update(wohnen=['wg',w],auto=['rost',a],extra=list(extra)); B['an'].update(wohnen=w,auto=a); K.update(o)
        S=K['chronik']['saisons']; S+=[{} for _ in range(titel-len(S))]
        for q in S[:titel]: q['titel']=1
        return K
    def zeig(n,K,gross=None,t=3.2):
        ev("([K,g,h])=>KARH.zeige(`<h2>Zuhause</h2><div style=\"height:${h}px\"></div>`,0,g?ZUHAUSE.meer(K,null,g):ZUHAUSE.bild(K))",[K,gross,BL]); r=ev(FERTIG,t); assert r,('nicht fertig',n,errs); Z[n]=r; pg.wait_for_timeout(60); bild(n)
    for z in ZEITEN if TEIL not in('ablauf','langsam') else []:
        ev("d=>{window.__datum=d}",'2026-07-10T'+z); h=z.replace(':','')
        if TEIL=='orte':
            for i,(w,a) in enumerate([('wg','rost'),('wohnung','flitzer'),('loft','gelaende'),('villa','limo'),('meer','super'),('anwesen','super')]): zeig(f'{w}_{h}',stand(w,a,[2,7,12,17,12,12][i],['hund'] if i>1 else [],0 if i<3 else i))
        if TEIL=='autos':
            for a in('rost','flitzer','gelaende','limo','super'): zeig(f'auto_{a}_{h}',stand('wohnung',a,2,['hund','spiel','games'],2))
        if TEIL=='gross':
            for g in('yacht','jet'): zeig(f'{g}_{h}',stand('villa','limo',12,['hund','yacht','jet']),g)
            zeig(f'meer_yacht_{h}',stand('meer','limo',12,['yacht','jet'],3))
    if TEIL=='ablauf': # echte Bildschirme: Übersicht mit Kachel, Zuhause, Auto und Wohnung wechseln, Meldung nach dem Kauf, ab ins Spiel
        ev("d=>{window.__datum=d}",'2026-07-10T15:30'); K=stand('wohnung','flitzer',2,['hund']); K['geld']=90000; K['meld']=[]; K.pop('kach',None); K['blick']=None; K['besitz']['wohnen']=['wg','wohnung','villa']; K['besitz']['auto']=['rost','flitzer','super']
        ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); ev("window.__datum='2026-07-10T15:30'"); pg.add_style_tag(content='#hausB{transition:none!important}'); pg.click('#kLos')
        def steht(n): r=ev(FERTIG,3.2); assert r,('nicht fertig',n,errs); Z[n]=r; pg.wait_for_timeout(350); ev("__G.schritt(.02)"); bild(n)
        steht('a_uebersicht'); assert ev('!!HEIM.foto.u'),'kein Foto für die Kachel'; assert not pg.query_selector('.heimB svg'),'Kachel noch gezeichnet'; print('Kacheln',ev('document.querySelectorAll(".heimB img").length')); m=ev("()=>[__G.B.dpr,__G.B.r.info.memory.geometries]"); pg.click('#hausK',position={'x':200,'y':200}); assert pg.query_selector('#kSr'),'Tippen auf das Bild öffnet Zuhause'; steht('b_zuhause')
        # Ziehen dreht nur, öffnet nichts
        box=pg.query_selector('#hausK').bounding_box(); pg.mouse.move(150,200); pg.mouse.down(); pg.mouse.move(280,200,steps=4); ev("()=>{for(let i=0;i<20;i++)__G.schritt(.03)}"); bild('c_gedreht'); pg.mouse.up(); assert pg.query_selector('#kSr')
        nimm=lambda art,id: (halle(pg,art,id),pg.query_selector('#kW:not([disabled])') and pg.click('#kW'))
        nimm('auto','super'); pg.click('#srZ'); ev("()=>{const t=performance.now();while(!HEIM.fertig&&performance.now()-t<20000)__G.schritt(.03);for(let i=0;i<4;i++)__G.schritt(.05)}"); bild('d_auto_faehrt_vor'); ev("()=>{for(let i=0;i<30;i++)__G.schritt(.05)}"); bild('e_auto_da')
        nimm('wohnen','villa'); assert ev("document.getElementById('haus').classList.contains('d3')&&HEIM.da"),'bis die Villa steht, bleibt das alte Bild'; steht('f_villa'); g0=ev("__G.B.r.info.memory.geometries")
        for w in('wg','wohnung','villa'): nimm('wohnen',w); steht('g_'+w)
        g1=ev("__G.B.r.info.memory.geometries"); assert abs(g1-g0)<25,('Speicher wächst',g0,g1)
        pg.click('#srZ'); pg.click('#kW'); steht('h_zurueck')
        for _ in range(6):
            if not pg.query_selector('#wK button'): break
            pg.click('#wK button >> nth=1')
        pg.click('#kW'); ev("()=>{for(let i=0;i<20;i++)__G.schritt(.03)}"); assert not ev("HEIM.da"),'im Spiel keine Szene'; bild('i_spiel'); assert ev("()=>__G.B.dpr")==m[0]
    if TEIL=='langsam': # zu langsames Handy: Stufe für Stufe leichter, dann das gezeichnete Bild. Gleich langsam trotz leichterer Grafik (Stromsparen): 3D bleibt
        for name,f,soll in(('ruckelt',[.06,.05,.045,.042],True),('stromsparen',[.0334]*4,False)):
            zeig('l_'+name,stand('villa','limo',2)); ev("f=>{ let i=0; for(const d of f) for(let k=0;k<130;k++) HEIM.bild(d); __G.schritt(.02); }",f); weg=not ev("HEIM.da"); assert weg==soll,(name,weg,ev("JSON.stringify(__G.SV.heim)")); assert ev("document.getElementById('haus').classList.contains('d3')")!=weg; ev("__G.schritt(.02)"); bild('l_'+name+'_danach'); print(name,'gezeichnet' if weg else '3D',ev("JSON.stringify(__G.SV.heim)"))
            if weg: b.close(); b,pg,errs=open_page(p,BR,HO,1.5,init='window.__heim=1;'); ev=pg.evaluate
    for n,r in Z.items(): print(n,*r)
    print('Spalten: ms bis fertig, längstes Stück am Aufbau, Zeichenaufrufe, Tsd. Dreiecke, Texturen, Geometrien'); print('Fehler:',errs or 'keine'); b.close()
