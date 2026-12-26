import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
import http.server,threading,functools
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT); H.log_message=lambda *a:None
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',int(os.environ.get('PORT','8123'))),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
def open_page(p,w=390,h=800,dpr=1.5,sw='block',init=''):
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True,service_workers=sw)
    pg=c.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)+' @ '+' < '.join(x.strip().split('/')[-1].rstrip(')') for x in (e.stack or '').split('\n')[1:5]))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    if os.environ.get('DATUM'): init="window.__datum='%s';"%os.environ['DATUM']+init # z. B. DATUM=2026-12-24T18:30 für Weihnachten
    if os.environ.get('HEIM'): init='window.__heim=1;'+init # HEIM=1: Zuhause und große Momente in 3D statt gezeichnet
    pg.add_init_script('window.__test=true;'+init)
    pg.goto('http://127.0.0.1:%d/index.html'%srv.server_port); pg.wait_for_function('window.__G',timeout=60000)
    return b,pg,errs
# Klappt auf den Karriere-Bildschirmen „Mehr“ auf
AUF="document.querySelectorAll('#kar details').forEach(d=>{d.open=true})"

# Grenze aus ENTWICKLUNG.md: höchstens 20 sichtbare Wörter je Bildschirm. Dialoge, Tabellen und Listen, die drei Statistik-Knöpfe, Zahlen und Einheiten zählen nicht.
WORTE="""()=>{ const b=[...document.querySelectorAll('.blatt')].find(e=>!e.hidden); if(!b) return []; const w=document.createTreeWalker(b,4),R=[]; for(let t;t=w.nextNode();){ const e=t.parentElement; if(!e.checkVisibility()||e.closest('.blase,.dreier,.wahlk.ich,.rede,.tab,.liste,.picks,.steu,.wer,.v')) continue; R.push(...(t.data.match(/[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß.’-]+/g)||[]).filter(x=>!/^(Mio|Tsd|Min)\\.?$/.test(x))); } return R; }"""
# Was rechts oder links aus dem Bild ragt (ohne Bilder und bewusst abgeschnittene Teile)
BREIT="""()=>{ const R=[],W=innerWidth; for(const b of document.querySelectorAll('.blatt')) if(!b.hidden){ if(b.scrollWidth>b.clientWidth+1) R.push('Blatt '+b.scrollWidth+'>'+b.clientWidth); for(const e of b.querySelectorAll('*')){ if(e.closest('svg')||!e.checkVisibility()) continue; const r=e.getBoundingClientRect(); if(r.width&&(r.right>W-6||r.left<6)) R.push(e.tagName+' '+(e.textContent||'').trim().slice(0,30)); else if(!e.children.length&&e.scrollWidth>e.clientWidth+2&&e.clientWidth&&getComputedStyle(e).display!=='inline') R.push('eng '+e.tagName+' '+e.textContent.trim().slice(0,30)); } } return R.slice(0,4); }"""
def breit(pg,name):
    w=pg.evaluate(BREIT)
    if w: print('ZU BREIT',name,' | '.join(w))
    return w
def worte(pg,name,grenze=20):
    breit(pg,name)
    w=pg.evaluate(WORTE)
    if len(w)>grenze: print('ZU VIEL TEXT',name,len(w),' '.join(w))
    return len(w)
def halle(pg,art,id): # im Showroom bis zu einem Ding blättern, vorher bei Bedarf hineingehen
    if not pg.query_selector('.sr'): pg.click('#kSr')
    art!='auto' and pg.click(f'#kTabs button[value={art}]'); n=pg.evaluate("a=>KARRIERE.gd.sache(...a)[1]",[art,id])
    for _ in range(16):
        if pg.inner_text('.srZ h2')==n: return
        pg.click('#srR')
    raise AssertionError('nicht im Showroom: '+n)
def kaufe(pg,art,id,frage=None): # frage(): Bild der Rückfrage
    halle(pg,art,id); pg.click('#kW')
    if pg.query_selector('#kN'): frage and frage(); pg.click('#kW')
    pg.wait_for_selector('.sr',state='detached')
def verkaufe(pg,art,id): halle(pg,art,id); pg.click('#kV'); pg.click('#kV')
