# Der ganze Weg durch den Pokal im Browser: Ankündigung, Halbfinale (Spiel 7), Finale (Spiel 14), Sieg mit Feier und Niederlage. Bei jedem Pokalspiel wird die App einmal mittendrin neu geladen.
# Aufruf: test_pokal.py Ordner [Dateien mit Spielständen nba:p7 (vor Spiel 7), auch aus älteren Versionen]
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from test_karriere import SPIELEN,SZENE
from test_klick import SPIEL,TIPP
D=sys.argv[1]; F=sys.argv[2:]; ST=[(f.split('/')[-1],json.load(open(f))['nba:p7']) for f in F] or [('neu',json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','gut','2','spaet','schnell'],env={**os.environ,'STAND':'nba:p7'},capture_output=True,text=True).stdout)['nba:p7'])]
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,860,1); ev=pg.evaluate; ph=lambda: ev('KAR.K.phase')
    def neu(): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); ev("()=>{ __G.r=__G.B.r.render; __G.B.r.render=()=>{}; }")
    def bild(n): ev("()=>{ __G.B.r.render=__G.r; for(let i=0;i<40;i++) __G.schritt(1/60); }"); worte(pg,n); pg.screenshot(path='%s/%s.png'%(D,n)); ev("()=>{ __G.B.r.render=()=>{}; }")
    def bis(halt,n=500): # weitertippen, bis der Bildschirm da ist; Spiele würfeln
        weg=[]
        for i in range(n):
            f=ph(); weg.append(f)
            if halt(f): return weg
            if f=='spiel': ev('()=>SPIEL.pauseFeld()'); ev(SPIEL,.55); ev('()=>KARH.sichern()'); continue
            if f=='dreier': ev("()=>{ KARRIERE.nba.geehrt(KAR.K); KAR.weiterMenue(); }"); continue
            if f=='mz' and ev("()=>{ const k=document.getElementById('kS'); if(k&&k.checkVisibility()) k.click(); return !!k; }"): pg.wait_for_timeout(20); continue # „Später“, sonst wartet die Übung auf einen Spieler
            ev(TIPP)
            if f in ('vertrag','schuh','mz','ausbau'): pg.wait_for_timeout(20) # wie im Klicktest: Der Bildschirm wechselt erst nach dem Antippen
        raise SystemExit('nie da: '+' '.join(weg[-20:]))
    def pokalspiel(name,sieg): # vom goldenen Bildschirm bis zum Bericht
        assert ph()=='pokal',ph(); nr=ev('KAR.K.liga.nr'); bild(name+'_gold'); neu(); pg.click('#kLos'); assert ph()=='pokal','nach dem Neuladen weg'
        weg=bis(lambda f:f=='spiel'); assert set(weg)<={'pokal','nba','spiel'},weg
        for i in range(30):
            if ev("__G.state")=='play' and ev("!!KAR.S.offen&&__G.sim.phase!=='ready'&&!__G.sim.over"): break
            q=pg.query_selector('#kar #kW'); q.click() if q and q.is_visible() else ev(SPIELEN,30)
        a=ev(SZENE); neu(); pg.click('#kLos'); assert ev(SZENE)==a and ev("!document.getElementById('pokB').hidden"),'Pokal-Zeichen fehlt'; bild(name+'_spiel')
        ev('()=>SPIEL.pauseFeld()'); ev("([q,d])=>{ KAR.K.spiel.m+=d; }",[0,0 if not sieg else 60]) ; sieg or ev("()=>{ KAR.K.spiel.g+=60; }"); ev(SPIEL,.5); ev('()=>KARH.sichern()'); assert ph()=='bericht' and (ev('KAR.K.bericht.m>KAR.K.bericht.gg'))==sieg; bild(name+'_bericht'); assert ev('KAR.K.liga.nr')==nr+1
    for name,K in ST:
        K['liga'].pop('pokAn',None) # noch einmal ankündigen, auch wenn der Stand schon hinter dem goldenen Bildschirm liegt
        for hf,f in ((1,1),(1,0),(0,0)):
            n='%s_%d%d'%(name[:12],hf,f); ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); neu(); pg.click('#kLos'); geld=0
            bis(lambda x:x=='pokal'); assert ev('KAR.K.liga.nr')==6; pokalspiel(n+'_hf',bool(hf)); assert ev('KAR.K.liga.pokal.hf')==hf; mehr=bis(lambda x:x in('nba','block') )
            if not hf: w=bis(lambda x:ev('KAR.K.liga.nr')>=15); assert 'pokal' not in w and 'ehrung' not in w,'Finale trotz Niederlage'; print(n,'gut'); continue
            bis(lambda x:x=='pokal'); assert ev('KAR.K.liga.nr')==13; pokalspiel(n+'_f',bool(f)); w=bis(lambda x:x in('ehrung','nba','block')); 
            if f: assert ph()=='ehrung',w; bild(n+'_sieger'); neu(); pg.click('#kLos'); assert ph()=='ehrung'; assert ev("KARRIERE.ruhm.pokale(KAR.K).pokal")>=1; bis(lambda x:x in('nba','block')); print(n,'Feier nach',w)
            else: assert ph()!='ehrung',w; print(n,'verloren, dann',w)
            assert not errs,errs
    print('Pokal gut'); b.close()
