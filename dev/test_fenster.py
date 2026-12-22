# Zwei Fenster mit derselben Karriere: kein Neuladen, das jüngere Fenster gewinnt, der Stand bleibt heil. Dazu: Der Server liefert abwechselnd zwei Versionen, die Seite darf nicht im Kreis laden.
import os,sys,json,time,shutil,tempfile,http.server,threading
from seite import *
K1='rookie2_karriere'
def zaehle(g,n): g.on('load',lambda f:n.__setitem__(0,n[0]+1))
with sync_playwright() as p:
    b,A,errs=open_page(p,390,800,1); c=A.context; A.click('#kLos'); A.fill('#kName','Test'); A.click('#kOk')
    B=c.new_page(); B.add_init_script('window.__test=true'); B.on('pageerror',lambda e:errs.append(str(e))); B.goto(A.url); B.wait_for_function('window.__G')
    nA=[0]; nB=[0]; zaehle(A,nA); zaehle(B,nB); roh=lambda g:g.evaluate("k=>localStorage.getItem(k)",K1); menue=lambda g:g.is_visible('#heim'); warte=lambda:(A.wait_for_timeout(250),B.wait_for_timeout(250))
    # Schreibt A mitten im Angriff, bleibt A im Spiel und B im Menü
    A.evaluate("k=>{ const K=JSON.parse(localStorage.getItem(k)); K.gleich=1; localStorage.setItem(k,JSON.stringify(K)); }",K1); warte()
    assert not menue(A) and menue(B) and nA==[0]==nB; assert 'anderen Fenster' in B.inner_text('#kKarte') and B.inner_text('#kLos')=='Hier weiterspielen'; s=roh(A)
    for i in range(8): A.evaluate("([k,i])=>{ const K=JSON.parse(localStorage.getItem(k)); K.gleich=i; localStorage.setItem(k,JSON.stringify(K)); }",[K1,i+2])
    warte(); assert not menue(A) and nA==[0]==nB and json.loads(roh(B))['gleich']==9; print('A spielt, B wartet: kein Neuladen')
    # B übernimmt, A geht einmal ins Menü und schreibt nichts zurück
    B.click('#kLos'); B.evaluate("k=>{ const K=JSON.parse(localStorage.getItem(k)); K.gleich='B'; localStorage.setItem(k,JSON.stringify(K)); }",K1); warte()
    assert menue(A) and not menue(B) and nA==[0]==nB and json.loads(roh(A))['gleich']=='B'; A.click('#kLos'); warte(); assert not menue(A) and json.loads(roh(A))['gleich']=='B'; print('B übernimmt, danach wieder A: Stand bleibt')
    # Freies Spiel läuft weiter, auch wenn nebenan die Karriere speichert
    A.evaluate("()=>KAR.heim()"); A.click('#zuFrei'); A.click('#los'); B.evaluate("k=>{ const K=JSON.parse(localStorage.getItem(k)); K.gleich='C'; localStorage.setItem(k,JSON.stringify(K)); }",K1); warte(); assert not menue(A) and A.evaluate("__G.state")=='play'; print('Freies Spiel läuft weiter')
    # B speichert, während A noch lädt
    import time as t
    def langsam(r): t.sleep(.5); r.continue_()
    A.route('**/nba_ui.js',langsam); A.goto(A.url,wait_until='commit')
    for i in range(12): B.evaluate("([k,i])=>{ const K=JSON.parse(localStorage.getItem(k)); K.gleich='L'+i; localStorage.setItem(k,JSON.stringify(K)); }",[K1,i]); B.wait_for_timeout(60)
    A.wait_for_function('window.__G'); warte(); assert menue(A) and A.evaluate('KAR.K.gleich')=='L11'; print('Speichern beim Laden ok')
    print('Fehler',errs); assert not errs; b.close()

    # Wechselnde Versionen vom Server
    T=tempfile.mkdtemp(); shutil.copytree(ROOT,os.path.join(T,'r'),ignore=shutil.ignore_patterns('.git','dev')); V=open(os.path.join(T,'r','version.js')).read(); z=[0]
    class W(http.server.SimpleHTTPRequestHandler):
        def __init__(s,*a,**k): super().__init__(*a,directory=T,**k)
        def log_message(s,*a): pass
        def do_GET(s):
            if s.path.endswith('/version.js'):
                t=V.replace("VERSION='","VERSION='%d."%(8+int((time.time()-z[0])/4)%2)).encode(); s.send_response(200); s.send_header('Content-Type','text/javascript'); s.send_header('Content-Length',str(len(t))); s.end_headers(); s.wfile.write(t)
            else: super().do_GET()
    z[0]=time.time(); w=http.server.ThreadingHTTPServer(('127.0.0.1',srv.server_port+500),W); threading.Thread(target=w.serve_forever,daemon=True).start()
    b,g,_=open_page(p,300,560,1,sw='allow'); n=[0]; g.goto('http://127.0.0.1:%d/r/'%w.server_port); zaehle(g,n); v=[]
    for i in range(12):
        g.wait_for_timeout(2000)
        try: g.evaluate("()=>navigator.serviceWorker.getRegistration().then(r=>r&&r.update().catch(()=>{}))"); v.append(g.inner_text('#best')[9:10])
        except Exception: v.append('…')
    print('Wechselnde Versionen:',' '.join(v),'| Neuladen',n[0]); assert n[0]<=1; b.close(); shutil.rmtree(T)
print('Fenster in Ordnung')
