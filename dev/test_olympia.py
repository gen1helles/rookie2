# Olümpia im Browser. Aufruf: test_olympia.py Ordner [schirme|trikots|halle|ehrung|heim|ablauf|test|alt]. Teile gleichzeitig mit eigenem PORT starten. Achtung: Die Bilder zeigen Szenen (Spoiler).
# schirme: alle Bildschirme mit Wortzahl. trikots: alle zehn Länder gegeneinander. halle: die vier Gastgeber. ehrung: Siegerehrung in 3D und Teilen-Karte. heim: Medaillen zu Hause. ablauf: ganzes Turnier mit Abbruch mitten im Angriff. test: Testansicht, der echte Stand bleibt unberührt.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from test_karriere import SPIELEN,SZENE
D=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else 'schirme'; os.makedirs(D,exist_ok=True)
def stand(j=4,w=78): return json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/olympia_test.js'),'stand',str(j),str(w)],capture_output=True,text=True).stdout)
LAEUFT="t=>{ const R=__G.B.r,f=R.render; R.render=()=>{}; for(let i=0;i<t*20;i++) __G.schritt(.05); R.render=f; __G.schritt(.01); }"
FERTIG="""async()=>{ const t0=performance.now(); HEIM.lang=0; while(!(HEIM.fertig&&document.getElementById('haus').classList.contains('d3'))){ __G.schritt(.001); if(performance.now()-t0>25000) return 0; await new Promise(f=>setTimeout(f)); } return Math.round(performance.now()-t0); }"""
with sync_playwright() as p:
    d3=TEIL in('ehrung','heim'); b,pg,errs=open_page(p,int(os.environ.get('BREITE','412')),int(os.environ.get('HOEHE','860')),1,init='window.__heim=1;' if d3 else ''); pg.set_default_timeout(9000); ev=pg.evaluate; nr=0
    def bild(n,grenze=20,t=.6):
        global nr
        nr+=1; worte(pg,n,grenze); x=pg.inner_text('body'); assert 'undefined' not in x and 'NaN' not in x and 'null' not in x,(n,x); ev(LAEUFT,t); pg.wait_for_timeout(120); pg.screenshot(path=f'{D}/{TEIL}_{nr:02d}_{n}.jpg',type='jpeg',quality=85)
    def neu(): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000)
    def lade(K): ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); neu(); pg.click('#kLos')
    ph=lambda: ev('KAR.K.phase'); T=lambda: ev('KAR.K.liga.ol')
    def tu(js): ev("()=>{ const K=KAR.K,O=KARRIERE.oly,T=K.liga.ol; "+js+"; K.szenen=[]; KARH.sichern(); KARH.weiter(); }")
    def dran(l='o_GER',mehr=''): lade(stand()); tu(f"O.von(K); O.waehle(K,'{l}'); K.probe=1; O.antwort(K,1); delete K.probe; {mehr}; KARRIERE.nba.weiter(K)")
    if TEIL=='schirme':
        K=stand(4,72); lade(K); bild('wahl',30); pg.click('.laender button:not([disabled]) >> nth=0'); bild('frage'); pg.click('#kZ'); assert T()['st']=='wahl'; pg.click('.laender button[value=o_FIN]'); pg.click('#kN'); assert ph()=='turnier' and ev('KAR.K.image')==57,(ph(),ev('KAR.K.image'))
        for l,g,zo in(('o_GER','o_SRB',''),('o_FIN','o_FRA','turm'),('o_SRB','o_GRE','')): dran(l,f"T.g='{g}'; T.zo='{zo}'; T.erg=[['o_USA',88,80,0,20]]"); bild('karte_'+l[2:]); pg.click('.tip summary'); l=='o_GER' and bild('karte_mehr',40)
        for m,g,w in((91,84,1),(80,96,0)):
            dran('o_GER',"T.g='o_SLO'"); tu(f"O.start(K); const S=K.spiel; Object.assign(S,{{m:{m},g:{g},note:7.8,min:48,soll:36,milo:27,co:23,crunch:{w},sw:{w}}}); S.vl=[[6,3,1],[14,-4,-1],[24,5,1],[38,2,1]]; Object.assign(S.box,{{pkt:26,a:7,r:5,t:10,w:19}}); if({w}) S.g=89; O.abpfiff(K,S,{{sieg:!!{w},note:7.8,vl:[[0,0],...S.vl]}})"); bild('bericht%d'%w); pg.click('.mehr summary'); bild('bericht%d_mehr'%w,60); pg.click('#kW'); bild('danach%d'%w)
        for pl in(4,5): dran('o_GER',f"T.st='aus'; T.platz={pl}; T.sum={{sp:3,pkt:70,a:14,r:11}}"); bild('aus%d'%pl)
        K=stand(9); K['oly']={'land':'o_GER','teil':[{'j':4,'land':'o_GER','platz':2,'sp':3,'pkt':66,'a':12,'r':9,'gast':0,'weg':[['o_FIN',88,70,0],['o_SRB',90,88,1],['o_USA',80,91,2]]},{'j':8,'land':'o_GER','platz':1,'sp':3,'pkt':70,'a':12,'r':9,'gast':1,'weg':[['o_FIN',88,70,0],['o_SRB',90,88,1],['o_USA',95,91,2]]}]}; lade(K); ev("()=>{ const K=KAR.K; KARRIERE.nba.moment(K,'olympia','Olümpia: Gold, 23 Punkte je Spiel',1,'o_GER'); K.chronik.saisons[0]={...K.chronik.saisons[0],liga:{meister:'BOS',finale:[],scorer:[],beste:[]},po:null}; NBAUI.seiteChronik(K,'jahre',KARH.weiter); }"); bild('chronik',99); pg.click('.mk >> nth=0'); pg.wait_for_selector('#kBild:not([hidden])'); bild('chronik_karte',99); ev("()=>NBAUI.seiteChronik(KAR.K,'mom',KARH.weiter)"); bild('momente',99); ev("()=>NBAUI.seiteVitrine(KAR.K,KARH.weiter)"); bild('vitrine',40)
    if TEIL=='trikots': # jedes Land in seinen Farben gegen drei andere, groß genug, um Verwechslungen zu sehen
        L=ev('KARRIERE.oly.LAENDER.map(l=>l.id)'); P=[(L[i],L[(i+d)%10]) for d in(1,2,3) for i in range(10)]; P=P[::int(os.environ.get('JEDES','1'))]
        for a,g in P: dran(a,f"T.g='{g}'; T.zo=''"); ev("()=>{ document.getElementById('kar').hidden=true; }"); bild(f'{a[2:]}_{g[2:]}',99,.9)
    if TEIL=='halle':
        for i in range(4):
            dran(('o_GER','o_FRA','o_AUS','o_SLO')[i],f"T.gast={i}; T.nr={i%3}; T.g='o_USA'"); pg.query_selector('#kar #kW') and pg.is_visible('#kW') and pg.click('#kW'); ev(LAEUFT,1.0); bild('spiel%d'%i,99,.6); ev(LAEUFT,1.6); bild('spaeter%d'%i,99,.2)
    if TEIL=='ehrung':
        for pl,l in((1,'o_GER'),(2,'o_SLO'),(3,'o_AUS')):
            dran(l,f"T.nr={2 if pl<3 else 3}; T.hf=['o_SRB','o_CAN','o_FIN']; T.fin='o_USA'; T.bro='o_FRA'; T.g='o_USA'; T.erg=[['o_LTU',88,70,0,20],['o_SRB',90,88,1,24],['o_USA',95,91,2,26]]; T.sum={{sp:3,pkt:70,a:14,r:11}}; T.platz={pl}; T.st='ehrung'; O.von(K).teil=[{{j:4,land:T.land,platz:{pl},sp:3,pkt:70,a:14,r:11,gast:3,weg:T.erg}}]"); print('Platz',pl,'gebaut in ms',ev(FERTIG)); ev(LAEUFT,1.6); bild('p%d_anfang'%pl,20,.1); ev(LAEUFT,7); bild('p%d'%pl,20,.1); print(ev('[HEIM.werte&&0,__G.B.r.info.render.calls,__G.B.r.info.render.triangles]'))
            pg.click('#kTeil'); pg.wait_for_selector('#kBild:not([hidden])'); open(f'{D}/karte{pl}.jpg','wb').write(__import__('base64').b64decode(ev("async()=>{ const b=await (await fetch(document.getElementById('kBild').src)).blob(); return await new Promise(r=>{ const f=new FileReader(); f.onload=()=>r(f.result.split(',')[1]); f.readAsDataURL(b); }); }")))
        for i in(1,): ev("()=>{ const h=document.getElementById('hausB'); }")
    if TEIL=='heim':
        for w,t in(('wg',[1]),('wohnung',[2,1]),('loft',[3]),('villa',[1,2,3]),('meer',[2]),('anwesen',[1,1,2,3])):
            K=stand(4 if len(t)==1 else 9); K['oly']={'land':'o_GER','teil':[{'j':4*i+4,'land':'o_GER','platz':q,'sp':3,'pkt':66,'a':12,'r':9,'gast':0,'weg':[]} for i,q in enumerate(t)]}; K['liga']['ol']={'st':'fertig','an':0,'land':'o_GER','platz':t[-1],'gast':0}; K['liga']['so']=3; K['liga']['tu']={'st':'fertig'}; K['phase']='vorsaison'; lade(K); ev("w=>{ const K=KAR.K; K.besitz.an.wohnen=w; KARH.zeige('<h2>Zuhause</h2><div style=\"height:240px\"></div>',0,ZUHAUSE.bild(K)); }",w); print(w,ev(FERTIG)); ev(LAEUFT,2); bild(w,99,.1)
    if TEIL=='ablauf':
        for r in range(int(os.environ.get('RUNDEN','2'))):
            lade(stand(4,(88,64)[r%2])); pg.click('.laender button:not([disabled]) >> nth=%d'%(r%2)); pg.click('#kW'); n=0; ab=0; ges=set()
            while T()['st']!='fertig':
                n+=1; assert n<400,'endlos'; a=ph(); ges.add(a)
                if a=='szene': bild('szene_%s'%ev('KAR.K.szenen[0]'),200); q=pg.query_selector('#kar [data-i="0"]') or pg.query_selector('#kW'); q.click(); continue
                if a=='olympia': bild(T()['st']+str(T()['nr'])); pg.click('#kW'); continue
                if a=='bericht': bild('bericht'); print(ev('[KAR.K.bericht.runde,KAR.K.bericht.g,KAR.K.bericht.m,KAR.K.bericht.gg,KAR.K.bericht.note]')); pg.click('#kW'); continue
                assert a=='spiel',a
                if ev("!document.getElementById('kar').hidden"): pg.click('#kW') if pg.query_selector('#kar #kW') else pg.wait_for_timeout(50); continue
                if not ab:
                    pg.evaluate(SPIELEN,150)
                    if ev('KAR.S&&KAR.S.offen'): ab=1; s=ev(SZENE); v=ev('JSON.stringify(KAR.K.liga.ol)'); neu(); pg.click('#kLos'); assert ev(SZENE)==s and ev('JSON.stringify(KAR.K.liga.ol)')==v,'Szene verloren'
                pg.evaluate(SPIELEN,4000)
            print('Ende',T()['platz'],ev('JSON.stringify(KAR.K.oly)'),ph(),'Energie',ev('KAR.K.liga.en'),ges); assert ab and not errs,(ab,errs)
    if TEIL=='test':
        K=stand(6); lade(K); v=ev("localStorage.getItem('rookie2_karriere')"); ev('KAR.heim()'); ev("()=>{ KAR.probeOly(); }"); bild('stufe'); pg.click('[data-i="1"]'); assert ev('KAR.test'); n=0
        while ev('KAR.test'):
            n+=1; assert n<400; a=ph()
            if a=='spiel' and ev("document.getElementById('kar').hidden"): pg.evaluate(SPIELEN,20000); continue
            if a=='szene': raise SystemExit('Szene in der Testansicht: '+ev('KAR.K.szenen[0]'))
            pg.click('#kar #kW')
        assert ev("localStorage.getItem('rookie2_karriere')")==v,'Der echte Stand hat sich geändert'; bild('danach',99); print('Testansicht in Ordnung')
    if TEIL=='alt': # Karriere von vor 1.4 in Saison 6: Olümpia kommt einmal im nächsten Sommer
        for j,s,soll in((6,2,1),(6,0,1),(4,0,0),(8,3,1),(3,3,0)): K=stand(j); K.pop('oly',None); K['liga'].pop('ol',None); K['liga']['so']=s; K['szenen']=[]; K['phase']='vorsaison'; lade(K); x=ev('KAR.K.oly&&KAR.K.oly.nach||0'); print('Saison',j,'Sommer',s,'nachholen',x,'erwartet',soll); assert x==soll
    assert not errs,errs; print(TEIL,'ohne Fehler'); b.close()
