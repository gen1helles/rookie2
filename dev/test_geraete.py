# Start auf langsamen Geräten: Zeit bis zum ersten Bild und bis man tippen kann, erster und zweiter Start, ohne Netz. Echte Bildschleife, Rechenleistung und Netz gedrosselt.
# Aufruf: python3 dev/test_geraete.py [CPU-Faktor, Standard 4]
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from seite import *
F=float(sys.argv[1]) if len(sys.argv)>1 else 4; URL='http://127.0.0.1:%d/index.html'%srv.server_port; fehler=[]
NETZE={'WLAN':(30e6,20),'4G':(9e6,80),'langsam':(1.6e6,150)}
with sync_playwright() as p:
    for netz,(bit,ms) in NETZE.items():
        b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=b.new_context(viewport={'width':360,'height':740},device_scale_factor=1,has_touch=True,is_mobile=True); pg=c.new_page(); pg.on('pageerror',lambda e:fehler.append(str(e)))
        s=c.new_cdp_session(pg); s.send('Network.enable'); s.send('Emulation.setCPUThrottlingRate',{'rate':F}); N={'offline':False,'latency':ms,'downloadThroughput':bit/8,'uploadThroughput':bit/16}; s.send('Network.emulateNetworkConditions',N)
        def start(name):
            t=time.time(); pg.goto(URL,wait_until='commit'); pg.wait_for_function("document.getElementById('lade')&&getComputedStyle(document.getElementById('lade')).display!=='none'||window.__G",timeout=60000); a=time.time()-t
            pg.wait_for_function('window.__G',timeout=90000); print('%-8s %-14s erstes Bild %.1f s, bereit %.1f s'%(netz,name,a,time.time()-t),flush=True)
        start('erster Start'); pg.evaluate("navigator.serviceWorker.ready.then(()=>1)")
        for i in range(120):
            if pg.evaluate("caches.keys().then(async k=>k.length&&(await (await caches.open(k[0])).keys()).length)")>80 and pg.evaluate("!!navigator.serviceWorker.controller"): break
            pg.wait_for_timeout(500)
        else: fehler.append(netz+': Vorrat nicht voll')
        start('zweiter Start')
        if netz=='WLAN':
            c.set_offline(True); s.send('Network.emulateNetworkConditions',{**N,'offline':True}); start('ohne Netz'); assert pg.is_visible('#aLos') if pg.query_selector('#aLos') else True; print('offline sichtbar:',pg.inner_text('body')[:60].replace('\n',' '))
        b.close()
print('Fehler:',fehler or 'keine')
