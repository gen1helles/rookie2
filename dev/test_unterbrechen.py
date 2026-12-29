# Nichts geht verloren: Anruf, App-Wechsel, Zurück-Geste und Neustart in jeder Spielart (Karriere, freie Partie, Turnier, Dreierwettbewerb, Platzhirsch), dazu Finger auf dem Wurf-Knopf, Zeitraffer, Absturz und Update.
# Aufruf: test_unterbrechen.py [Ordner für Bilder]
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from test_karriere import SPIELEN,SZENE
D=sys.argv[1] if len(sys.argv)>1 else None
def staende(w,j='6',art='mittel'): return json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1',art,j,'spaet','schnell'],env={**os.environ,'STAND':w},capture_output=True,text=True).stdout)
ST=staende('nba:mitte,turnier:frage'); ST.update(staende('dreier','8','gut'))
WEG="v=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>v}); document.dispatchEvent(new Event('visibilitychange')); }"
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,860,1); pg.set_default_timeout(8000); ev=pg.evaluate; nr=0
    def bild(n):
        global nr
        nr+=1; worte(pg,n,40)
        if D: ev("()=>__G.schritt(1/60)"); pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n))
    def neu(): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000)
    def lade(K): ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); neu(); pg.click('#kLos')
    spielt=lambda: ev('__G.state')=='play'; szene=lambda: [ev(SZENE),ev('[__G.sim.t,__G.sim.wett&&__G.sim.wett.zeit]')]; lauf=lambda n: ev("n=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<n;i++) __G.schritt(1/60); __G.B.r.render=r; }",n)
    def feld():
        for i in range(60):
            if spielt(): return
            q=pg.query_selector('#kar [data-i]') or pg.query_selector('#z0') or pg.query_selector('#wK button') or pg.query_selector('#kW'); q.click(); pg.wait_for_timeout(15)
        raise SystemExit('kein Feld: '+ev('KAR.K.phase'))
    def mitten(offen='true',mal=40,takt=45): # bis mitten in eine Szene
        for i in range(mal):
            if not spielt(): feld()
            ev(SPIELEN,takt)
            if spielt() and ev('!__G.sim.over&&__G.sim.phase!=="ready"&&'+offen): return
        raise SystemExit('keine Szene')
    def pruefe(name,stand,weiter):
        # 1. App-Wechsel: Pause, dann weiter mit Herunterzählen
        a,s=szene(),ev(stand); ev(WEG,True); assert pg.is_visible('#ein') and pg.inner_text('#einT')=='Pause'; ev(WEG,False); lauf(60); assert szene()==a and pg.is_visible('#ein'),name; name=='Karriere' and bild('pause')
        pg.click('#einZu'); lauf(30); assert szene()==a,'zählt nicht herunter'; name=='Karriere' and bild('drei_zwei'); lauf(75); assert szene()!=a,name+' steht'
        # 2. Android beendet die App: Es geht genau dort weiter
        a,s=szene(),ev(stand); ev(WEG,True); neu(); weiter(); assert spielt() and szene()==a and ev(stand)==s,(name,s,ev(stand)); lauf(20); assert szene()==a; lauf(90); assert szene()!=a
        # 3. Zurück-Geste: Pause, noch einmal: weiter
        pg.mouse.click(5,300); lauf(1); a=szene(); pg.go_back(); pg.wait_for_timeout(60); assert spielt() and pg.is_visible('#ein'),name+': Zurück'; lauf(20); assert szene()==a; pg.go_back(); pg.wait_for_timeout(60); assert spielt() and not pg.is_visible('#ein')
        assert not errs,errs; print(name,'ok',s)
    # Karriere
    lade(ST['nba:mitte']); mitten('!!KAR.S.offen'); pruefe('Karriere','[KAR.S.m,KAR.S.g,KAR.S.k,KAR.S.side,KAR.S.box]',lambda: pg.click('#kLos'))
    # Seltene Szenen (regie.js), mitten darin
    for art,wo,ist in (('konter','def','s.szDef'),('nachsetzen','off','s.ns&&s.szNeu'),('alleyoop','off',"s.ohne&&s.ob.art==='lob'&&s.ob.t>.1"),('freierball','off','s.rb&&s.szNeu'),('freierball','def','s.rb&&s.szNeu'),('falle','off','s.za&&s.szNeu'),('ruecken','off','s.pu&&s.szNeu'),('doppelpass','off','s.gib&&s.szNeu')):
        lade(ST['nba:mitte']); ev("([k,w])=>{ REGIE.wahl=(P,B,o)=>o.seite===w&&!o.voll?k:''; }",[art,wo]); mitten('(s=>!!('+ist+'))(__G.sim)',1500,15); # kurze Szenen: feiner und länger suchen
        pruefe('Szene '+art+' '+wo,'[KAR.S.m,KAR.S.g,KAR.S.k,KAR.S.side,KAR.S.box,KAR.S.rg.id]',lambda: pg.click('#kLos'))
    if not ev('!!KAR.S.offen&&!__G.sim.over'): mitten('!!KAR.S.offen')
    a,s=szene(),ev('KAR.S.k'); pg.click('#menuB'); assert pg.inner_text('#ende')=='Hauptmenü'; pg.click('#ende'); assert not spielt(); bild('menue'); pg.click('#kLos'); assert szene()==a and ev('KAR.S.k')==s; print('Hauptmenü und zurück ok')
    # Absturz ohne Schnappschuss und Update: Die Szene beginnt neu, ohne Strafe
    for was in ("localStorage.removeItem('rookie2_szene_1')","(()=>{ const k='rookie2_szene_1',z=JSON.parse(localStorage.getItem(k)); z.v='0.0.1'; localStorage.setItem(k,JSON.stringify(z)); })()"):
        if not ev('!!KAR.S.offen&&!__G.sim.over'): mitten('!!KAR.S.offen')
        v=ev('[KAR.S.m,KAR.S.g,KAR.S.k,KAR.S.side,KAR.S.box.to]'); pg.click('#menuB'); pg.click('#ende'); ev(was); neu(); pg.click('#kLos'); assert spielt() and ev('[KAR.S.m,KAR.S.g,KAR.S.k,KAR.S.side,KAR.S.box.to]')==v,(v,ev('[KAR.S.m,KAR.S.g,KAR.S.k,KAR.S.side,KAR.S.box.to]'))
    print('Absturz und Update ok')
    # Anruf mit dem Finger auf dem Wurf-Knopf: Der Wurf geht nicht los
    for i in range(600):
        if not spielt(): feld()
        if ev("(()=>{ const s=__G.sim,h=s.hero; if(s.phase==='ready') s.phase='live'; const ok=!s.def&&!s.ft&&!s.over&&s.mine&&!h.shot&&!h.air&&!h.reb; if(ok){ h.x=0; h.z=6; h.vx=h.vz=0; } return ok; })()"):
            w=ev('KAR.S.box.w'); ev("(()=>{ const e=document.getElementById('wurf'),o={pointerId:7,bubbles:true,clientX:300,clientY:700}; e.dispatchEvent(new PointerEvent('pointerdown',o)); })()"); lauf(12)
            if not ev('!!__G.sim.hero.shot'): ev("document.getElementById('wurf').dispatchEvent(new PointerEvent('pointerup',{pointerId:7,bubbles:true}))"); ev(SPIELEN,25); continue
            ev("document.getElementById('wurf').dispatchEvent(new PointerEvent('pointercancel',{pointerId:7,bubbles:true}))"); ev(WEG,True); assert not ev('!!__G.sim.hero.shot') and ev('KAR.S.box.w')==w; ev(WEG,False); pg.click('#einZu'); lauf(120); assert ev('KAR.S?KAR.S.box.w:-1') in (w,-1); print('Finger auf dem Wurf ok'); break
        ev(SPIELEN,25)
    else: raise SystemExit('kein Wurf')
    # Zeitraffer: steht im Hintergrund, und aus dem Hauptmenü heraus läuft nichts weiter
    ev('window.__raffer=1')
    for i in range(400):
        if pg.query_selector('#raf') and pg.is_visible('#raf'): break
        if spielt(): ev(SPIELEN,60000); pg.wait_for_timeout(220)
        else: (pg.query_selector('#kar [data-i]') or pg.query_selector('#z0') or pg.query_selector('#wK button') or pg.query_selector('#kW')).click(); pg.wait_for_timeout(20)
    ev(WEG,True); pg.wait_for_timeout(80); z=pg.inner_text('#raf'); pg.wait_for_timeout(5000); assert pg.inner_text('#raf')==z; ev(WEG,False); pg.click('#eHeim'); pg.wait_for_timeout(5000); assert pg.is_visible('#heim') and not pg.is_visible('#kar'); ev('window.__raffer=0'); print('Zeitraffer ok')
    # Freie Partie
    ev("KAR.heim(),localStorage.clear()"); neu(); pg.click('#zuFrei'); assert pg.inner_text('#los')=='Tip-Off' and not pg.is_visible('#neuS'); pg.click('#stufen button:nth-child(3)'); pg.click('#tR'); g=ev('__G.SV.team'); pg.click('#los'); mitten()
    pruefe('Freie Partie','[__G.pts,__G.geg,__G.side,__G.SV.team]',lambda:(pg.click('#zuFrei'),bild('frei_weiter'),pg.click('#los'))); assert ev('__G.SV.team')==g
    ev(WEG,True); neu(); pg.click('#zuFrei'); pg.click('#neuS'); assert spielt() and ev('[__G.pts,__G.geg]')==[0,0]; pg.click('#menuB'); pg.click('#ende'); assert pg.inner_text('#los')=='Tip-Off'
    # Turnier und Dreierwettbewerb
    K=ST['turnier:frage']; lade(K); pg.click('#kW'); pg.query_selector('#wer') and [pg.click('#wer button >> nth=%d'%i) for i in range(2) if not ev("()=>{const b=document.getElementById('kW'); return !b.disabled}")]; pg.click('#kW'); pg.click('#kW') if not spielt() else 0; mitten(); pruefe('Turnier','[KAR.K.liga.tu.m,KAR.K.liga.tu.g,KAR.K.liga.tu.side]',lambda: pg.click('#kLos'))
    lade(ST['dreier']); pg.click('#kW'); WURF="()=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<700&&__G.pts<3&&!__G.sim.over;i++){ const s=__G.sim,h=s.hero; if(!h.shot) s.press(); else if(!h.shot.done&&h.shot.mp>.795) s.release(); __G.schritt(1/60); } __G.B.r.render=r; }"; ev(WURF); assert spielt()
    pruefe('Dreierwettbewerb','[__G.pts,__G.sim.wett.st,__G.sim.wett.zeit>5]',lambda: pg.click('#kLos'))
    # Platzhirsch
    ev("KAR.heim(),localStorage.clear()"); neu(); auf=lambda: pg.click('#zuHirsch'); auf(); pg.click('[data-t=slasher]'); pg.click('#kW'); mitten(); pruefe('Platzhirsch','[GNUI.G.m,GNUI.G.g,GNUI.G.side,GNUI.G.nr,JSON.stringify(__G.sim.gn.mem.b.profil)]',auf)
    # Einstieg: eine Lernszene und danach das freie Spiel bis 11, vom Titelbildschirm aus
    for nr,seite in((2,'off'),(7,'off')):
        ev("a=>{ KAR.heim(); localStorage.clear(); localStorage.rookie2_einstieg=JSON.stringify({v:2,teil:'spiel',nr:a[0],vers:0,kann:{},plan:['laufen','def','werfen','frei','pass','frei','cross'],frei:0,sieg:null,S:{st:'spiel',m:3,g:1,side:a[1],ft:0,foul:{off:0,def:0}}}); }",[nr,seite]); neu(); pg.click('#jetzt'); assert spielt(); ev('window.__stick=()=>({x:.7,z:-.3,m:1})'); lauf(40); ev('window.__stick=()=>({x:0,z:0,m:0})'); lauf(5); pruefe('Einstieg %d'%nr,"(({nr,S})=>[nr,S.m,S.g,S.side])(JSON.parse(localStorage.rookie2_einstieg))",lambda: pg.click('#jetzt'))
    # Zurück auf den Bildschirmen: eine Seite zurück, dann Hauptmenü, dann raus
    lade(ST['nba:mitte'])
    while ev('KAR.K.phase')!='nba': pg.click('#kW')
    pg.click('[data-s=haus]'); pg.click('#kSr'); g=ev('KAR.K.geld'); pg.go_back(); pg.wait_for_timeout(50); assert pg.query_selector('#kSr') and not pg.query_selector('.sr'),'Showroom'; pg.click('#kB'); pg.go_back(); pg.wait_for_timeout(50); assert ev('KAR.K.phase')=='nba' and pg.query_selector('.leben'),'Laden'; pg.click('[data-s=vertrag]'); pg.go_back(); pg.wait_for_timeout(50); assert pg.query_selector('.leben') and ev('KAR.K.geld')==g; pg.go_back(); pg.wait_for_timeout(50); assert pg.is_visible('#heim')
    pg.click('#zuEinH'); pg.go_back(); pg.wait_for_timeout(50); assert pg.is_visible('#heim') and not pg.is_visible('#ein'); pg.click('#zuFrei'); pg.click('#zuUb'); pg.go_back(); pg.wait_for_timeout(50); assert not pg.is_visible('#ueben'); pg.go_back(); pg.wait_for_timeout(50); assert pg.is_visible('#heim')
    assert not errs,errs; print('Zurück auf den Bildschirmen ok'); b.close()
