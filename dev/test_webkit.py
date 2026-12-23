# Läuft das Spiel in WebKit (Technik von Safari)? Braucht die Pakete webkit2gtk-driver und xvfb. python3 dev/test_webkit.py Ordner
# Spielt den Einstieg mit dem Spieler aus test_einstieg.py an und macht Bilder in iPhone-Größen (nur Größe und Technik, kein echtes iPhone).
import sys,os,json,time,base64,subprocess,urllib.request,http.server,threading,re
O=sys.argv[1]; os.makedirs(O,exist_ok=True); R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P=int(os.environ.get('PORT','8190')); fehler=[]
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=R,**k)
    def log_message(s,*a): pass
    def do_GET(s):
        f=s.path.split('?')[0]
        if f=='/wirt': t=b'<body style="margin:0"><iframe id="f" style="border:0;display:block"></iframe>'
        elif 'test' in s.path and f=='/index.html': t=open(R+'/index.html','rb').read().replace(b'<head>',b'<head><script>window.__test=true;window.__neu=1;</script>',1)
        elif f=='/sw.js': s.send_error(404); return # sonst kommt die Seite ab dem zweiten Mal aus dem Vorrat, ohne die Schalter für den Test
        else: return super().do_GET()
        s.send_response(200); s.send_header('Content-Type','text/html; charset=utf-8'); s.end_headers(); s.wfile.write(t)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
env={**os.environ,'DISPLAY':':97','LIBGL_ALWAYS_SOFTWARE':'1','WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS':'1','NO_AT_BRIDGE':'1'}
xv=subprocess.Popen(['Xvfb',':97','-screen','0','1400x1400x24'],stderr=subprocess.DEVNULL); time.sleep(1); wd=subprocess.Popen(['WebKitWebDriver','--port=%d'%(P+1)],env=env,stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL); time.sleep(1)
auf=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def ruf(m,w,d=None):
    q=urllib.request.Request('http://127.0.0.1:%d%s'%(P+1,w),method=m,data=None if d is None else json.dumps(d).encode(),headers={'Content-Type':'application/json'})
    try: return json.loads(auf.open(q,timeout=100).read())['value']
    except urllib.error.HTTPError as e: raise SystemExit('WebDriver: '+e.read().decode()[:600]+' bei '+str((d or {}).get('script'))[:200])
try:
    s=ruf('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation']}}}}); S='/session/'+s['sessionId']; print('WebKit',s['capabilities'].get('browserVersion'))
    ruf('POST',S+'/timeouts',{'script':90000})
    ev=lambda t,*a: ruf('POST',S+'/execute/sync',{'script':t,'args':list(a)})
    def bild(n): open('%s/%s.png'%(O,n),'wb').write(base64.b64decode(ruf('GET',S+'/screenshot')))
    ruf('POST',S+'/url',{'url':'http://127.0.0.1:%d/wirt'%P}); ruf('POST',S+'/window/rect',{'width':1000,'height':1200}); ALTE=json.load(open(sys.argv[2])) if len(sys.argv)>2 else {}
    q=re.search(r'SPIELER="""(.*?)"""',open(R+'/dev/test_einstieg.py').read(),re.S).group(1)
    ev("window.W=()=>document.getElementById('f').contentWindow; window.F=[]; window.E=t=>{ const d=W().document,s=d.createElement('script'); s.textContent='window.__e='+t; d.head.appendChild(s); return W().__e; }")
    def laden(w,h):
        ev("document.getElementById('f').src='about:blank'"); time.sleep(.3)
        ev("const f=document.getElementById('f'); f.style.width=arguments[0]+'px'; f.style.height=arguments[1]+'px'; f.src='/index.html?test'+Math.random();",w,h)
        for _ in range(100):
            if ev("return !!(W()&&W().__G)"): break
            time.sleep(.2)
        else: fehler.append('startet nicht'); return
        ev("W().addEventListener('error',e=>F.push(e.message)); W().addEventListener('unhandledrejection',e=>F.push('P '+e.reason)); for(let i=0;i<4;i++) W().__G.schritt(1/60)")
    BREIT=open(R+'/dev/seite.py').read().split('BREIT="""')[1].split('"""')[0]
    for w,h in [(320,568),(375,550),(375,667),(393,740),(430,932)]:
        ev("localStorage.clear()"); laden(w,h); print(w,h,flush=True); time.sleep(.3); bild('%d_titel'%w)
        ev("W().document.getElementById('jetzt').click()"); ev("for(let i=0;i<90;i++) W().__G.schritt(1/60)"); bild('%d_%d_spiel'%(w,h))
    laden(393,740); ev("W().document.getElementById('jetzt').click()"); ev("const r=W().__G.B.r; r.R0=r.render; r.render=()=>{}")
    for i in range(14):
        ev("E(arguments[0])({sek:arguments[1]})",q,15); z=ev("const G=W().__G; return [G.state,G.pts,G.geg,(G.sim.lehre||{}).art||null]"); print('Stand',z,flush=True)
        if z[0]!='play': break
    ev("const r=W().__G.B.r; r.render=r.R0; W().__G.schritt(1/60)"); bild('ende')
    for n,k in list(ALTE.items())[:int(os.environ.get('N','12'))]:
        ev("localStorage.clear(); localStorage.setItem('rookie2_karriere',arguments[0])",json.dumps(k)); laden(375,667); ev("const b=W().document.getElementById('kLos'); b.click(); for(let i=0;i<4;i++) W().__G.schritt(1/60)"); time.sleep(.1); bild('k_'+n.replace(' ','_')); b=ev("return E(arguments[0])()",BREIT); print(n,ev("return [W().__G.state,W().KAR.K&&W().KAR.K.phase]"),b or '')
    print('Fehler in der Seite:',ev('return F') or 'keine',fehler or '')
finally: wd.terminate(); xv.terminate()
