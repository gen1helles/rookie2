# Prüft die Anleitung „Als App installieren“ für neue Spieler: test_install.py [Ordner für Bilder]. Fälle: iPhone, Android mit und ohne Installationsdialog, eingebaute Browser, installierte App, vorhandener Spielstand.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1] if len(sys.argv)>1 else None; IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) '; AN='Mozilla/5.0 (Linux; Android 15; Pixel 9%s) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
FALL=[('iphone',IP+'Version/18.5 Mobile/15E148 Safari/604.1','',1),('iphone_insta',IP+'Mobile/15E148 Instagram 390.0','',1),('android',AN%'','',1),('android_wv',AN%'; wv','',1),('app',IP+'Version/18.5 Mobile/15E148 Safari/604.1',"Object.defineProperty(navigator,'standalone',{value:true});",0),
 ('stand',IP+'Version/18.5 Mobile/15E148 Safari/604.1',"localStorage.setItem('rookie2_v1','{}');",0),('desktop','Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36','',0)]
FR="()=>{ const e=new Event('beforeinstallprompt'); e.prompt=()=>{ window.__gefragt=1; }; e.userChoice=Promise.resolve({outcome:'accepted'}); dispatchEvent(e); }"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); U='http://127.0.0.1:%d/index.html'%srv.server_port
    for name,ua,init,da in FALL:
        c=b.new_context(viewport={'width':390,'height':780},user_agent=ua,has_touch=True,service_workers='block',device_scale_factor=1); g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.add_init_script('window.__test=true;window.__neu=1;'+init); g.goto(U); g.wait_for_function('window.__G',timeout=60000)
        # Neue Spieler sehen den Titelbildschirm (die App auf dem iPhone gleich die Wahl). Auf iPhone und in eingebauten Browsern kommt die Anleitung vor der Karriere, auf Android erst im Hauptmenü danach
        assert not g.is_visible('#inst'); neu=g.evaluate('EINSTIEG.offen'); assert neu==(name!='stand'),name; assert g.is_visible('#auf')==(neu and name!='app'),name
        if neu and name!='app': g.click('#jetzt'); g.click('#skip')
        if neu: g.click('#kW')
        if name=='android': assert not g.is_visible('#inst'); g.click('#kW'); g.click('#kW'); g.fill('#kName','A'); g.click('#kOk'); g.click('#eHeim')
        an=g.is_visible('#inst'); print(name,'sichtbar',an,'|',g.inner_text('#instI').replace('\n',' / ') if an else '','| breit',g.evaluate("document.querySelector('#instI').scrollWidth>innerWidth")); assert an==bool(da),name
        if an:
            assert len(g.inner_text('#instI').split())<=20
            if D: g.screenshot(path=f'{D}/inst_{name}.png')
        if name=='android':
            g.evaluate(FR); print('  mit Dialog:',g.inner_text('#instI').replace('\n',' / ')); D and g.screenshot(path=f'{D}/inst_android_dialog.png'); g.click('#instJ'); g.wait_for_function("document.getElementById('inst').hidden"); assert g.evaluate('window.__gefragt')==1
        elif an:
            if g.locator('#instL').count(): g.click('#instL'); g.wait_for_timeout(200); print('  Knopf:',g.inner_text('#instL'))
            g.click('#instZ')
        g.goto(U); g.wait_for_function('window.__G',timeout=60000); assert not g.is_visible('#inst'),name+' kommt wieder'
        if neu and name!='android': g.click('#kW'); g.click('#kW'); g.click('#kW'); assert g.is_visible('#kName'),name; g.click('#kZu')
        g.click('#zuEinH'); v=g.is_visible('#instB'); print('  Einstellungen:',v); assert v==(name not in('app','desktop'))
        if v:
            if D and name=='iphone': g.screenshot(path=f'{D}/inst_einstellungen.png')
            g.click('#instB'); assert g.is_visible('#inst'); 
            if D and name=='stand': g.screenshot(path=f'{D}/inst_stand.png')
            g.click('#instZ'); assert g.is_visible('#ein')
        assert not errs,errs; c.close()
    print('ok'); b.close()
