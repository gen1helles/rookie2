# Testdaten (daten.js): spielt im Browser echte Angriffe mit einem einfachen Bot und zeigt den Text, der in die Zwischenablage kommt. Aufruf: test_daten.py [Ordner für Bilder] [Spiele]
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/daten'; SP=int(sys.argv[2]) if len(sys.argv)>2 else 3; os.makedirs(OUT,exist_ok=True)
ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','1','frueh','schnell'],env={**os.environ,'STAND':'vorsaison'},stdout=subprocess.PIPE,text=True).stdout)
# Zählung aus 1.0.2, wie sie auf dem Handy liegt: darf beim Wechsel der Version nicht verschwinden
ALT=json.dumps({'reihe':'1.0.2','seit':1798000000000,'v':['1.0.2'],'S':{'abc Jahr 3':{'r':{'Star':7},'x':[7,6,56,210,63,40,12]}},'G':{'gleich':[4,3,18],'schwächer':[3,3,40]},'w':{'Dreier':[12,5,5,5,1,1,7]},'def':[40,20,4],'va':{'eng':[9,10,6,2,1]},'fb':{},'mv':{'euro':[3,2]},'pass':[8,5],'bz':{},'po':{},'raf':[9,2,3],'er':[1,2],'z':{'nba':[7,30]},'bild':[100,1700,2],'lahm':0,'F':[['Alter Fehler',1]],'nix':{},'lauf':{'sig':'','pg':0,'gut':0,'schl':0}})
BOT="""()=>{ let t=0; window.__stick=()=>window.__k||{x:0,z:0,m:0}; const st=()=>{ const s=__G.sim,h=s.hero; if(!s||s.over||s.phase!=='live'&&s.phase!=='ready'){ window.__k=null; return; } const d=Math.hypot(h.x,h.z); if(s.ft||s.mine){ if(h.shot){ if(!h.shot.done&&h.shot.mp>=.8+Math.random()*.1) s.release(); } else if(s.ft||d<2.4||Math.random()<.004) s.press(); else if(Math.random()<.003&&s.O[1]) s.pass&&s.pass(s.O[1]); } window.__k={x:-h.x*.1,z:s.def?0:-1,m:s.def?0:1}; };
 for(let i=0;i<500&&KAR.K.phase==='spiel'&&__G.state==='play';i++){ st(); __G.schritt(1/60); const r=document.getElementById('raf'); if(r) r.click(); } }"""
KLICK="()=>{ const k=document.getElementById('kar'); if(k.hidden) return 0; const L=[...k.querySelectorAll('#wK button,[data-i],.ziele button,.angeb button,#kW')].filter(e=>!e.disabled&&e.checkVisibility()); if(L[0]) L[0].click(); return L.length; }"
with sync_playwright() as p:
    b,pg,errs=open_page(p,390,800,1); b.contexts[0].grant_permissions(['clipboard-read','clipboard-write'])
    pg.evaluate("k=>localStorage.setItem('rookie2_karriere',k)",json.dumps(list(ST.values())[0])); pg.evaluate("t=>localStorage.setItem('rookie2_testdaten',t)",ALT); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.evaluate("()=>{ __G.B.r.render=()=>{}; }"); pg.click('#kLos')
    for i in range(4000):
        if pg.evaluate("KAR.K.liga?KAR.K.liga.spiele.length:0")>=SP and pg.evaluate("KAR.K.phase")!='bericht': break
        if pg.evaluate("KAR.K.phase==='spiel'&&__G.state==='play'"): pg.evaluate(BOT)
        pg.evaluate(KLICK); pg.wait_for_timeout(15)
        if os.environ.get('LAUT') and i%40==0: print(i,pg.evaluate("[KAR.K.phase,KAR.K.spiel&&[KAR.K.spiel.phase,KAR.K.spiel.m,KAR.K.spiel.g,KAR.K.spiel.ab],__G.state,document.getElementById('kar').innerText.slice(0,60),__G.sim.phase]"),flush=True)
    pg.wait_for_timeout(1700); pg.evaluate("()=>{ window.dispatchEvent(new ErrorEvent('error',{message:'Probe',filename:location.origin+'/x.js',lineno:3})); KAR.heim(); }"); pg.click('#zuEinH'); pg.wait_for_timeout(200); pg.click('#datB'); pg.wait_for_timeout(300); pg.screenshot(path=OUT+'/einstellungen.png'); t=pg.evaluate('navigator.clipboard.readText()'); print(t,'\n',len(t),'Zeichen, Speicher',pg.evaluate("localStorage.getItem('rookie2_testdaten').length")); assert len(t)<=6000 and 'daten:' not in t and '## Version 1.0.2' in t and 'gut 5 früh' in t; pg.reload(); pg.wait_for_function('window.__G',timeout=60000); assert '## Version 1.0.2' in pg.evaluate('DATEN.text()'),'nach Neustart weg'; print('Fehler',errs); b.close()
