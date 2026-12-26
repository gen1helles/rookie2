# Showroom (showroom.js, schauraum.js, heim.js). Aufruf: test_showroom.py Ordner [autos|autos0..3|dinge|dinge0..3|klamotten|groesse|kauf|kauf2|bewegt1|bewegt2|schwach|probe|wild1..9]. Teile gleichzeitig starten, je eigener PORT.
# BREITE, HOEHE davor. ZUSTAND=Datei merkt sich die Spielstände. Die Zahlen am Ende: ms bis fertig, längstes Stück am Aufbau, Zeichenaufrufe, Tsd. Dreiecke, Texturen, Geometrien.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else 'dinge'; os.makedirs(D,exist_ok=True); BR,HO=int(os.environ.get('BREITE','412')),int(os.environ.get('HOEHE','860')); Z0=os.environ.get('ZUSTAND')
if Z0 and os.path.exists(Z0): ST=json.load(open(Z0))
else:
    ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','6','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte,geld:spaeter,geld:jahr1,vorsaison','PLATZ':'0'},capture_output=True,text=True).stdout)
    if Z0: json.dump(ST,open(Z0,'w'))
FERTIG="""async([t,alt])=>{ const t0=performance.now(); while(!(HEIM.fertig&&document.getElementById('haus').classList.contains('d3')&&(alt==null||HEIM.S&&HEIM.teile.ding&&HEIM.teile.ding.s!==alt))){ __G.schritt(.03); if(performance.now()-t0>30000) return null; await new Promise(f=>setTimeout(f,0)); } const ms=Math.round(performance.now()-t0),la=Math.round(HEIM.lang); HEIM.lang=0; if(t!=null){ HEIM.setz(3.2); if(HEIM.teile.raum) SCHAU.winkel=t; } for(let i=0;i<8;i++) __G.schritt(.0001); const I=__G.B.r.info; return [ms,la,I.render.calls,Math.round(I.render.triangles/1000),I.memory.textures,I.memory.geometries]; }"""
with sync_playwright() as p:
    WEICH=TEIL.startswith('bewegt'); b,pg,errs=open_page(p,BR,HO,1.5,init='window.__heim=1;'+('window.__weich=1;' if WEICH else '')); pg.set_default_timeout(8000); ev=pg.evaluate; Z={}
    def bild(n): pg.screenshot(path=f'{D}/{n}.jpg',type='jpeg',quality=85)
    def lade(ph='nba:mitte',geld=30000,besitz={},**o):
        K=json.loads(json.dumps(ST[ph])); K['geld']=geld; K['meld']=[]; K['sparziel']=None; K['blick']=None; B=K['besitz']; B.update(wohnen=['wg'],auto=['rost'],extra=[],klein=[],karton=[],war=['wg','rost'],lack={}); B['an'].update(wohnen='wg',auto='rost'); [B['an'].pop(k,0) for k in('outfit','kopf','kette')]; B.update({k:v for k,v in besitz.items() if k!='an'}); B['an'].update(besitz.get('an',{})); K['liga']['ang']=o.pop('ang',[]); K.update(o)
        ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); ev("window.__datum='2026-07-10T15:30'"); pg.click('#kLos')
    def steht(n,w=-.55,foto=1):
        r=ev(FERTIG,[w,None]); assert r,('nicht fertig',n,errs); Z[n]=r
        if foto: pg.wait_for_timeout(60); bild(n)
        x=ev("()=>{ const k=document.getElementById('kar'),R=[]; if(k.querySelector('.sr')&&k.scrollHeight>k.clientHeight+1) R.push('Blatt '+k.scrollHeight+'>'+k.clientHeight); for(const b of k.querySelectorAll('.sr button:not(#srI),.srZ h2,.srZ b')) if(b.scrollWidth>b.clientWidth+1&&b.clientWidth) R.push(b.textContent+' '+b.scrollWidth+'>'+b.clientWidth); return R; }")
        if x: print('PASST NICHT',n,x)
        worte(pg,n)
        return r
    reiter=lambda t: pg.click(f'#kTabs button[value={t}]'); auf=lambda: (pg.click('[data-s=haus]'),pg.click('#kSr')); G=lambda: ev('KAR.K.geld')
    def hin(n): # blättern bis zu diesem Namen
        for _ in range(16):
            if pg.inner_text('.srZ h2')==n: return
            pg.click('#srR')
        raise AssertionError('nicht gefunden: '+n)
    if TEIL.startswith('autos'): # jedes Auto auf der Drehscheibe und zu Hause, Wunschfarben
        for i,a in enumerate(ev('KARRIERE.gd.AUTO.slice(1).map(s=>s[0])')):
            if TEIL not in('autos','autos'+str(i%4)): continue
            i=i%4
            lade(geld=90000,besitz={'auto':['rost',a],'an':{'auto':a}}); auf(); hin(ev(f"KARRIERE.gd.sache('auto','{a}')[1]"))
            steht(f'{a}_scheibe'); steht(f'{a}_scheibe_hinten',2.4); pg.click(f'.srC button:nth-child({i*2+2})'); steht(f'{a}_farbe'); pg.click('#kW'); assert ev(f"KAR.K.besitz.lack.{a}")==ev(f"KARRIERE.gd.LACK.{a}[{i*2+1}]"); pg.click('#srZ'); steht(f'{a}_zuhause',None)
        if TEIL in('autos','autos0'): lade(); auf(); pg.click('#srL'); steht('rost_scheibe')
    if TEIL.startswith('dinge'): # jeder Reiter, jedes Ding (dinge0 Autos, 1 Wohnungen, 2 Style, 3 Extras)
        lade(geld=26500,besitz={'extra':['hund'],'klein':['s1'],'karton':['k12'],'auto':['rost','flitzer'],'an':{'auto':'flitzer'}}); auf()
        for j,(r,nr) in enumerate((('auto',12),('wohnen',6),('style',6),('extra',9))):
            if TEIL not in('dinge','dinge%d'%j): continue
            reiter(r)
            for i in range(nr): steht(f'{r}_{i}'); pg.click('#srR')
            if r=='style':
                pg.click('.srS button[value=arm]')
                for i in range(5): steht(f'arm_{i}',.2); pg.click('#srR')
    if TEIL=='klamotten': # Outfit, Kopf, Kette: ansehen, kaufen, wieder ausziehen, zu Hause zu sehen, nie auf dem Feld
        lade(geld=9000); auf(); reiter('style'); sp=ev('JSON.stringify(KAR.K.spieler)')
        for a,nr in(('outfit',7),('kopf',6),('kette',4)):
            pg.click(f'.srS button[value={a}]')
            for i in range(nr): steht(f'{a}_{i}',.2); pg.click('#srR')
        for a,n in(('outfit','Hawaiihemd'),('kopf','Krone'),('kette','Goldkette')):
            pg.click(f'.srS button[value={a}]'); hin(n); g=G(); pg.click('#kW'); pg.query_selector('#kN') and pg.click('#kW'); assert G()<g; steht('kl_'+a,.2)
        assert ev('JSON.stringify(KAR.K.spieler)')==sp,'Aussehen auf dem Feld verändert'; assert ev('KLEIDUNG.von(KAR.K)')=={'outfit':'out3','kopf':'kopf5','kette':'ket2'}; pg.click('#srZ'); steht('kl_zuhause',None); pg.click('#kSr'); reiter('style'); pg.click('.srS button[value=kopf]'); hin('Kopf frei'); pg.click('#kW'); assert not ev('KLEIDUNG.von(KAR.K).kopf'); steht('kl_ohne',.2)
    if TEIL=='groesse': # hohes Auto, flaches Auto, Schuh, Ärmel, Haus: nichts verschwindet hinter Blatt oder Knöpfen
        lade(geld=98765); auf()
        for n in('Geländewagen','Luxuslimousine','Teambus','Kleiner Parkschaden'): hin(n); steht('g_'+n[:3])
        reiter('style'); steht('g_schuh'); pg.click('.srS button[value=arm]'); steht('g_arm',.2); pg.click('.srS button[value=kopf]'); hin('Krone'); steht('g_krone',.2); pg.click('.srS button[value=outfit]'); steht('g_outfit',.2); reiter('extra'); hin('Dinoskelett'); steht('g_dino'); reiter('wohnen'); steht('g_haus')
    if TEIL=='kauf': # Regeln am Bildschirm: Preise, Rückfrage, Sparziel, Benutzen, Verkaufen, Rabatt, Entwurf im Sommer, Zurück-Geste
        lade(geld=30000,ang=[{'id':'rabatt','preis':8400,'sache':['auto','super']}]); steht('k0_uebersicht',None); pg.click('[data-s=haus]'); steht('k1_zuhause',None); pg.click('#kSr'); steht('k2_erstes'); g=G(); pg.click('#kW'); steht('k3_frage'); assert G()==g; pg.click('#kN'); assert G()==g; pg.click('#kW'); pg.click('#kW'); assert G()==g-1000 and ev('KAR.K.besitz.an.auto')=='flitzer'; steht('k4_gehoert_dir',None); pg.click('#kW'); assert pg.query_selector('.leben'); steht('k5_wieder_da',None)
        auf(); steht('k6_naechstes'); hin('Supersportwagen'); assert '8,4' in pg.inner_text('.srZ'),'Rabatt'; steht('k7_rabatt'); pg.click('#srI'); steht('k7b_folgen'); pg.click('.srC button:nth-child(6)'); pg.click('#kW'); pg.click('#kW'); assert ev('KAR.K.besitz.lack.super')==0x1f6ff0 and G()==g-9400; pg.click('#kW'); auf(); reiter('wohnen'); pg.click('#srR'); pg.click('#srR'); assert pg.is_disabled('#kW') or pg.inner_text('.srZ b'); steht('k8_villa')
        while not pg.query_selector('.stern'): pg.click('#srR')
        pg.click('.stern'); steht('k9_sparziel'); z=ev('KAR.K.sparziel'); assert z; pg.click('#srZ'); steht('k10_zuhause_ziel',None); pg.click('#kSr'); reiter('wohnen'); assert ev("KARRIERE.gd.sache('wohnen',KAR.K.sparziel[1])[1]")==pg.inner_text('.srZ h2')
        reiter('auto'); hin('Gebrauchter Sportflitzer'); steht('k11_benutzen'); pg.click('#kW'); assert ev('KAR.K.besitz.an.auto')=='flitzer'; steht('k12_in_gebrauch'); g=G(); pg.click('#kV'); assert G()==g; steht('k13_wirklich'); pg.click('#kV'); assert G()==g+500 and ev('KAR.K.besitz.an.auto')=='super'; pg.go_back(); pg.wait_for_timeout(50); assert pg.query_selector('#kSr'),'Zurück-Geste'; pg.click('#kW')
    if TEIL=='kauf2': # Hund: Szene danach. Schuhe: gleich angezogen
        lade(geld=20000); auf(); reiter('extra'); pg.click('#kW'); pg.click('#kW'); assert 'hund' in ev('KAR.K.besitz.extra'); steht('k14_hund'); reiter('style'); pg.click('#kW'); assert ev('KAR.K.besitz.klein.length')==1; steht('k15_schuhe'); pg.click('#srZ'); assert ev('KAR.K.phase')=='szene' and ev('KAR.K.szenen[0]')=='x_hund'
        # Sommer: Entwurf bleibt, wie er ist
        lade('geld:spaeter',geld=40000); steht('k16_sommer',None); pg.click('.fach[data-f=stab] summary'); pg.click('[data-a=stab][value="physio:1"]'); q=ev('KAR.K.kasse.stab'); fr=ev('KARRIERE.gd.frei(KAR.K)'); pg.click('#kSr'); assert ev("document.getElementById('srG').textContent")==ev('KARRIERE.gd.dollar(%s)'%fr); steht('k17_im_sommer'); pg.click('#kW'); pg.click('#kW'); assert ev('KAR.K.kasse.stab')==q and ev('KARRIERE.gd.frei(KAR.K)')==fr-1000; pg.click('#kW'); assert ev('KAR.K.phase')=='geld' and pg.inner_text('#kW')=='Fertig'; steht('k18_nach_kauf',None); pg.click('#kW')
        lade('geld:jahr1',geld=5000); pg.query_selector('#kSr') or print('erster Sommer: Phase',ev('KAR.K.phase')); pg.click('#kSr'); assert not pg.query_selector('#kTabs button[value=extra]')
        # Tasten
        lade(geld=3000); auf(); n=pg.inner_text('.srZ h2'); pg.keyboard.press('ArrowRight'); m=pg.inner_text('.srZ h2'); assert n!=m; pg.keyboard.press('ArrowLeft'); assert pg.inner_text('.srZ h2')==n; box=pg.query_selector('.srP').bounding_box(); pg.mouse.move(250,box['y']); pg.mouse.down(); pg.mouse.move(120,box['y']+4,steps=4); pg.mouse.up(); assert pg.inner_text('.srZ h2')==m,'Wischen'; pg.keyboard.press('Escape'); assert pg.query_selector('#kSr')
    if WEICH: # Bildfolgen: Blättern mit Vorrat, Farbwechsel, Ziehen, Auto rollt hinaus, Speicher bleibt gleich
        lade(geld=60000); auf(); steht('b0',None); s=ev('HEIM.teile.ding.s')
        def vorrat(): ev("async()=>{ const t=performance.now(); while(!HEIM.vorrat&&performance.now()-t<9000){ __G.schritt(.03); await new Promise(f=>setTimeout(f,0)); } }"); assert ev('HEIM.vorrat'),'kein Vorrat'
        if TEIL!='bewegt2':
            vorrat(); r=ev(FERTIG.replace('const t0',"document.getElementById('srR').click(); const t0"),[None,s]); Z['blaettern_mit_vorrat']=r
            for i in range(4): bild(f'b1_blaettern_{i}'); ev('__G.schritt(.09)')
            ev('for(let i=0;i<9;i++)__G.schritt(.05)'); pg.click('.srC button:nth-child(3)'); ev('__G.schritt(.1)'); bild('b2_farbe_a'); ev('for(let i=0;i<6;i++)__G.schritt(.05)'); bild('b2_farbe_b'); w=ev('SCHAU.winkel'); pg.mouse.move(120,220); pg.mouse.down(); pg.mouse.move(280,220,steps=6); pg.mouse.up(); assert ev('SCHAU.winkel')>w+1,'Ziehen dreht'; ev('for(let i=0;i<30;i++)__G.schritt(.05)')
        if TEIL=='bewegt1': print(*Z.items()); print('Fehler:',errs or 'keine'); sys.exit()
        m0=None
        for i in range(8):
            s=ev('HEIM.teile.ding.s'); pg.click('#srR'); assert ev(FERTIG,[None,s]); ev('for(let i=0;i<14;i++)__G.schritt(.05)'); i==4 and (m0:=ev('__G.B.r.info.memory.geometries'))
        m1=ev('__G.B.r.info.memory.geometries'); assert abs(m1-m0)<60,('Speicher wächst',m0,m1); hin('Supersportwagen'); steht('b3',None); vorrat(); g=G(); pg.click('#kW'); pg.click('#kW'); assert G()<g
        for i in range(5): ev('__G.schritt(.17)'); bild(f'b3_hinaus_{i}')
        pg.wait_for_selector('#kar h2:has-text("Gehört dir")'); steht('b4_zuhause',None)
    if TEIL=='schwach': # Standbild statt Bewegung, Feld bleibt scharf
        lade(geld=60000); s0=ev('[__G.grafik.s,__G.B.dpr]'); auf(); steht('s0'); ev("()=>{ for(const d of[.06,.05,.045,.042]) for(let k=0;k<130;k++) HEIM.bild(d); }"); assert ev('HEIM.still'),('kein Standbild',ev('HEIM.stufe')); steht('s1_standbild'); f0=ev('__G.B.r.info.render.frame'); ev('for(let i=0;i<20;i++)__G.schritt(.03)'); assert ev('__G.B.r.info.render.frame')==f0,'Standbild wird weiter gezeichnet'; pg.click('#srR'); steht('s2_naechstes'); assert ev('__G.B.r.info.render.frame')>f0; pg.click('#srZ'); pg.click('#kW'); assert ev('__G.grafik.s')==s0[0]; ev('KAR.heim()'); ev('__G.schritt(.03)'); assert ev('[__G.grafik.s,__G.B.dpr]')==s0,('Feld unscharf',ev('[__G.grafik.s,__G.B.dpr]'),s0); assert ev('__G.SV.heim.s')<3 and ev('__G.SV.heim.r.s')>=3; print('Feld',s0,'gemerkt',ev('JSON.stringify(__G.SV.heim)'))
    if TEIL.startswith('wild'): # wild1, wild2 ...: durcheinander tippen, auch mitten im Aufbau. Konto, Besitz und Speicher bleiben in Ordnung
        import random; random.seed(int(TEIL[4:] or 1)); t1=__import__('time').time()+60; wahl={}
        while __import__('time').time()<t1:
            lade(random.choice(('nba:mitte','geld:spaeter','vorsaison')),random.choice([500,9000,120000]))
            for i in range(45):
                if pg.query_selector('.sr'):
                    t=ev("z=>{ const L=[...document.querySelectorAll('.sr button:not([disabled]),#srZ')].filter(e=>e.checkVisibility({visibilityProperty:true})),g=L.filter(e=>e.id==='kW'||e.id==='kV'),e=z[0]<.3&&g.length?g[0]:L[0|z[1]*L.length]; e.click(); return e.id||e.parentElement.className; }",[random.random(),random.random()]); wahl[t]=wahl.get(t,0)+1
                else: ev("()=>{ const e=document.querySelector('#kSr')||document.querySelector('[data-s=haus]')||[...document.querySelectorAll('#kW,#kar [data-i],#wK button')].find(x=>!x.disabled&&x.offsetParent); if(e) e.click(); }")
                if ev("__G.state")=='play': break
                ev('n=>{ for(let i=0;i<n;i++) __G.schritt(.05); }',random.choice([0,1,1,3,12]))
                if random.random()<.02: pg.go_back(); pg.wait_for_timeout(100); pg.wait_for_function('window.__G',timeout=60000); pg.is_visible('#kLos') and pg.click('#kLos')
                B=ev("()=>{ const K=KAR.K; if(!K) return [0,true]; const B=K.besitz,e=a=>new Set(B[a]).size===B[a].length; return [K.geld,B.auto.includes(B.an.auto)&&B.wohnen.includes(B.an.wohnen)&&e('auto')&&e('wohnen')&&e('extra')&&e('klein')]; }"); assert B[0]>=0 and B[1],(i,B,ev('KAR.K.besitz')); assert not errs,errs
        print('getippt',wahl)
    if TEIL=='probe': # Testansicht: nichts davon landet im Spielstand
        lade(geld=1234); ev('KAR.heim()'); t=ev("localStorage.getItem('rookie2_karriere')"); assert ev('KAR.probe()'); steht('p0'); pg.click('#kW'); pg.click('#kW'); pg.click('#kW'); assert pg.query_selector('.sr'),'zurück im Showroom'; reiter('extra'); pg.click('#kW'); pg.click('#kW'); steht('p1'); pg.click('#srZ'); assert pg.is_visible('#heim'); assert ev("localStorage.getItem('rookie2_karriere')")==t,'gespeichert'; assert ev('KAR.K.geld')==1234 and not ev('KAR.test'); ev('KAR.probe()'); ev('KAR.heim()'); assert ev('KAR.K.geld')==1234; pg.click('#kLos'); assert ev("JSON.parse(localStorage.getItem('rookie2_karriere')).geld")==1234
    for n,r in Z.items(): print(n,*r)
    print('Fehler:',errs or 'keine'); b.close()
