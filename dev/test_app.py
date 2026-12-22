# Prüft die App-Seite: offline starten, Update auf eine neue Version, Spielstand überlebt. Arbeitet auf einer Kopie im Temp-Ordner.
import os,shutil,tempfile,http.server,threading
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T=tempfile.mkdtemp(); Z=os.path.join(T,'rookie2'); shutil.copytree(R,Z,ignore=shutil.ignore_patterns('.git','dev'))
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=T,**k)
    def end_headers(s): s.send_header('Cache-Control','max-age=600'); super().end_headers() # wie GitHub Pages
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',int(os.environ.get('PORT','8130'))),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); U='http://127.0.0.1:%d/rookie2/'%srv.server_port
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':300,'height':560}); errs=[]
    def neu():
        g=c.new_page(); g.add_init_script('window.__test=true'); g.on('pageerror',lambda e:errs.append(str(e))); g.goto(U); g.wait_for_function('window.__G',timeout=60000); return g
    g=neu(); g.evaluate("()=>navigator.serviceWorker.ready.then(()=>new Promise(r=>setTimeout(r,500)))"); v0=g.inner_text('#best'); g.click('#kLos'); g.fill('#kName','Offline'); g.click('#kOk'); s0=g.evaluate("localStorage.rookie2_karriere"); g.close()
    c.set_offline(True); g=neu(); print('offline:',g.inner_text('#best'),'|',g.inner_text('#kKarte').replace('\n',' ')); assert g.evaluate("document.fonts.check('700 20px Kanit')"); g.close(); c.set_offline(False)
    f=os.path.join(Z,'version.js'); t=open(f).read().replace("VERSION='","VERSION='9."); open(f,'w').write(t)
    g=c.new_page(); g.add_init_script('window.__test=true'); g.goto(U); g.wait_for_function("window.__G&&document.getElementById('best').textContent.includes('9.')",timeout=60000); print('Update:',v0,'->',g.inner_text('#best')); assert g.evaluate("localStorage.rookie2_karriere")==s0; print('Vorrat:',g.evaluate("caches.keys()"),'Spielstand unverändert'); g.close()
    # Update, während schon gespielt wird: kein Neuladen, nur der Knopf
    open(f,'w').write(t.replace("'9.","'99.")); g=neu(); g.mouse.click(150,20); g.evaluate("()=>navigator.serviceWorker.getRegistration().then(r=>r.update())"); 
    g.wait_for_timeout(2500); print('im Spiel:',g.inner_text('#best'),'Knopf sichtbar',g.is_visible('#neuB')); 
    if g.is_visible('#neuB'): g.click('#neuB'); g.wait_for_function("window.__G&&document.getElementById('best').textContent.includes('99.')",timeout=60000); print('nach Knopf:',g.inner_text('#best'))
    print('Fehler',errs); b.close()
shutil.rmtree(T)
