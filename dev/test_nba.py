# Prüft die Bildschirme der NBA im Browser: Schritt vom alten 0.7-Stand in die NBA, zwei echte Spiele mit Abbruch mittendrin, danach jeder Bildschirm mit einem erzeugten Spielstand.
# Aufruf: test_nba.py [Ordner für Bilder] [ablauf|a|b|r|einzelne Bildschirme wie vertrag,verlaengern]. Mit dem zweiten Wort läuft nur ein Teil, dann lassen sich vier Teile gleichzeitig starten (jeder mit eigenem PORT und Ordner). Achtung: Die Bilder zeigen die Story.
import os,sys,re,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from test_karriere import SPIELEN
D=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else None; TEIL=sys.argv[2] if len(sys.argv)>2 else ''; W='vertrag,verlaengern,geld:jahr1,geld:spaeter,nba:analyst,nba:reich,angebot,szene:interview,nba:vers,nba:sponsoren,nba:mitte,block,verletzt:leicht,verletzt:schwer,pause,po,po:anp,serie,serie:titel,rueckblick,rueckblick:meister'
RUHM='allstar:drin,allstar:knapp,dreier:vor,ehrung:mvp,ehrung:fmvp,vitrine:jung,vitrine:ruhm,vitrine:alt,vorsaison:alt,nba:tour,nba:rennen,bericht:gabe,szene:s_tour,szene:s_ende,szene:s_rede,keins,schluss,legende' # Teil r: Auszeichnungen und Karriereende. Die fünf Enden entstehen aus demselben Stand
if TEIL: W='' if TEIL=='ablauf' else RUHM if TEIL=='r' else TEIL if ':' in TEIL or TEIL in RUHM.split(',') or TEIL[0]=='v' else ','.join(W.split(',')[TEIL=='b'::2])
SCHWACH='allstar:knapp,vitrine:jung,szene:s_ende,szene:s_rede,schluss,legende'.split(',')
def start(w,art,jahre,wo='spaet',alter='36'): return subprocess.Popen(['node',os.path.join(ROOT,'dev/nba_test.js'),'1',art,jahre,wo,'schnell'],env={**os.environ,'STAND':','.join(w),'ALTER':alter},stdout=subprocess.PIPE,text=True) if w else None
L=[w for w in W.split(',') if w]; r=[w for w in L if w in RUHM.split(',')]; ST={} # welche Karriere welchen Zustand schnell liefert
for p in [start([w for w in L if w not in r],'gut','7'),start([w for w in r if w not in SCHWACH+['keins']],'gut','25','frueh'),start([w for w in r if w in SCHWACH],'schwach','25'),start([w for w in r if w=='keins'],'schwach','25','spaet','99')]:
    if p: ST.update(json.loads(p.communicate()[0]))
if 'legende' in ST:
    for a in ('unsterblich','hof','verein','liebling','platz'):
        for q in ('legende','szene:s_rede'): ST[q+' '+a]=json.loads(json.dumps(ST[q])); ST[q+' '+a]['ende'].update(art=a,redner={'hof':'coach','verein':'gus','liebling':'schuetzling'}.get(a,'milo'))
    del ST['legende'],ST['szene:s_rede']
ALT={'v':1,'id':'x','spieler':{'name':'Test','num':'5','skin':0xc98658,'hair':'afro','hairCol':0x241a1a,'shoe':0xff5a36},'werte':dict(nah=52,mid=48,drei=50,ball=51,**{'pass':50},**{'def':47},reb=42,ath=52),'start':{},'coach':60,'team':55,'milo':12,'hype':3,'nr':8,'spiele':[{'g':'dook','m':60,'gg':50,'ot':0,'note':3,'min':25,'box':dict(pkt=14,w=10,t=6,w3=3,t3=2,fw=0,ft=0,a=4,r=3,s=1,b=0,to=2,f=1,k=0,d=0),'milo':20}]*8,'training':'drei','merk':{'pike':'privat'},'phase':'ende','szenen':[],'echo':None,'spiel':None,'bericht':None,'miloP':8,'neues':'','draft':{'mein':9,'milo':8,'liste':[],'gesehen':0},'nba':{'team':'Sacramento Kinglets','farbe':0x6b3fb0,'rang':9,'pick':9,'rolle':'Starter','milo':'San Antonio Spurts'}}
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,860,1); nr=0
    def bild(n,ganz=False,grenze=20):
        global nr
        nr+=1; worte(pg,n,99 if '_mehr' in n else grenze)
        if not D: return
        pg.evaluate("()=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<50;i++) __G.schritt(1/60); __G.B.r.render=r; __G.schritt(1/60); }")
        if ganz: pg.add_style_tag(content='#kar{max-height:none!important;height:auto!important;position:absolute!important;inset:0 0 auto 0!important}html,body{height:auto!important;overflow:visible!important}'); pg.set_viewport_size({'width':412,'height':min(3000,pg.evaluate("document.getElementById('kar').scrollHeight+10"))})
        pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n.replace(':','_')))
    def lade(K): pg.set_viewport_size({'width':412,'height':860}); pg.evaluate("k=>{ KAR.S; localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos')
    ph=lambda: pg.evaluate("()=>[KAR.K.phase,!!KAR.K.echo,KAR.K.liga&&KAR.K.liga.nr,KAR.S&&KAR.S.phase]")
    if TEIL in ('','ablauf'):
        lade(ALT); bild('ende07'); pg.click('#kW'); gesehen=set(); brach=0
        for i in range(300):
            f,e,n,s=ph()
            if n and n>=2 and f=='nba': break
            if pg.evaluate('__G.state')=='play':
                if not brach:
                    pg.evaluate(SPIELEN,40)
                    if pg.evaluate("!!(KAR.S&&KAR.S.offen)"): brach=1; bild('feld'); v=pg.evaluate("[KAR.S.m,KAR.S.g]"); pg.goto(pg.url); pg.wait_for_function('window.__G'); print('Abbruch',v,'->',pg.evaluate("[KAR.S.m,KAR.S.g,KAR.S.offen]"),pg.inner_text('.hinweis')); pg.click('#kLos'); continue
                pg.evaluate(SPIELEN,60000); pg.wait_for_timeout(200); continue
            t=f+str(e)+str(s)
            if t not in gesehen or f=='szene': bild(t); gesehen.add(t)
            if pg.query_selector('#kar [data-i]'): pg.click('#kar [data-i="0"]')
            elif pg.query_selector('#wK'): pg.click('#wK button:first-child')
            elif f=='geld':
                for d in ['stab','team','wohnen','auto','klein']: pg.click('.fach[data-f=%s] summary'%d); pg.wait_for_timeout(60); d=='stab' and pg.click('[data-a=stab][value="physio:1"]'); d=='wohnen' and pg.click('[data-a=kauf]:not([disabled])'); bild('geld_'+d,grenze=99)
                assert pg.evaluate('KAR.K.kasse.kauf&&KAR.K.kasse.stab.physio===1'); pg.click('#kW')
            else: pg.click('#kW')
            pg.wait_for_timeout(30)
        print('nach zwei Spielen',ph(),pg.evaluate("[KAR.K.liga.spiele,KAR.K.liga.en,KAR.K.coach]"))
        for k in ['tab','rang','stat','bez','spons','vertrag','chronik','haus']:
            pg.click('[data-s=%s]'%k); bild(k,grenze=99 if k=='stat' else 20)
            for i in range(1,pg.evaluate("document.querySelectorAll('#kTabs button').length")): pg.click('#kTabs button:nth-child(%d)'%(i+1)); bild(k+str(i))
            if k=='rang': pg.click('.rang button:not(.ich)'); bild('vergleich'); pg.click('#kW'); assert pg.query_selector('.rang')
            if k!='stat': pg.click('#kW'); assert pg.query_selector('.dreier' if k in('tab','rang') else '.felder'),k
        pg.click('#kW'); assert pg.query_selector('.dreier')
        # Symbole oben rechts: Einstellungen und zurück, Hauptmenü und zurück
        pg.click('#eEin'); bild('einstellungen'); assert pg.query_selector('#ecke[hidden]'); pg.click('#einZu'); assert pg.query_selector('.dreier'); pg.click('#eHeim'); assert not pg.query_selector('#heim[hidden]'); pg.click('#kLos'); assert pg.query_selector('.dreier')
        # Stand von vor 0.9.4: Werte steigen, Saison darf einmal neu beginnen
        K=pg.evaluate('KAR.K'); alt=json.loads(json.dumps(K)); alt.pop('schub'); alt['liga'].pop('lg'); alt['liga']['sc']={k:v[:2] for k,v in alt['liga']['sc'].items() if len(k)==3}; g=K['werte']['mid']
        for w in (0,1):
            lade(alt); bild('neustart'); assert pg.evaluate('KAR.K.werte.mid')==g+K['schub']; pg.click('#kN' if w else '#kW'); L=pg.evaluate('KAR.K.liga'); assert L['nr']==(0 if w else K['liga']['nr']) and not pg.evaluate('KAR.K.neustart||0'),L['nr']; pg.goto(pg.url); pg.wait_for_function('window.__G'); pg.click('#kLos'); assert not pg.query_selector('#kN'); bild('danach%d'%w)
        assert len(json.loads(pg.evaluate("localStorage.rookie2_karriere_alt")))==1
    assert not [w for w in W.split(',') if w and w not in ST and w not in ('legende','szene:s_rede')],('Stand fehlt',W,list(ST))
    for w,K in ST.items():
        lade(K); assert ph()[0]==re.split('[: ]',w)[0],(w,ph()); bild(w); pg.evaluate(AUF); bild(w+'_mehr',True); t=pg.inner_text('#kar'); assert 'undefined' not in t and 'NaN' not in t,(w,t)
        if w=='nba:sponsoren': pg.set_viewport_size({'width':412,'height':860}); pg.click('[data-s=stat]'); pg.click('[data-s=spons]'); bild('sponsoren'); pg.click('#kW'); pg.click('[data-s=bez]'); bild('beziehungen'); pg.click('#kW'); pg.click('#kW')
        if w=='block': pg.set_viewport_size({'width':412,'height':860}); pg.click('#kW'); bild('block_tage'); pg.click('#wK button:first-child'); bild('block_tage2')
        if w=='nba:mitte': pg.set_viewport_size({'width':412,'height':860}); pg.click('#wK button:first-child'); bild('nba_entschieden')
        if w=='szene:interview':
            while not pg.query_selector('#kar [data-i]'): pg.click('#kW')
            pg.wait_for_timeout(50); bild('interview_frage'); pg.click('#kar [data-i="0"]')
            while not pg.query_selector('.folgen'): pg.click('#kW')
            bild('interview_folgen')
        pg.set_viewport_size({'width':412,'height':860})
        if w=='vertrag':
            pg.click('.angeb button'); bild('angebot_vertrag'); pg.click('#kV'); bild('verhandeln'); pg.click('.wunsch button'); bild('wunsch'); pg.click('#kW'); bild('antwort'); pg.query_selector('.angeb') and pg.click('.angeb button'); pg.click('#kW'); assert ph()[0]=='geld',ph(); continue
        if w=='geld:spaeter':
            for d in ['stab','team','wohnen','auto','klein']: pg.evaluate("d=>{ const e=document.querySelector('.fach[data-f='+d+']'); e.open=true; }",d); pg.wait_for_timeout(40); bild('geld_'+d,True,99)
            pg.set_viewport_size({'width':412,'height':860})
        if w=='nba:reich': pg.evaluate("document.getElementById('hausK').click()"); bild('zuhause'); v=pg.evaluate('KAR.K.geld'); pg.click('.vk'); pg.click('.vk'); assert pg.evaluate('KAR.K.geld')>v; pg.click('#kW')
        if w=='verletzt:leicht': pg.click('#vS'); bild('angeschlagen'); continue
        k=pg.query_selector('#kW,#vP'); 
        if k: k.click(); assert not errs,errs
    print('Bildschirme',nr,'Fehler',errs); b.close()
