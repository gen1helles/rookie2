# Prüft die Bildschirme der NBA im Browser: Schritt vom alten 0.7-Stand in die NBA, zwei echte Spiele, eins davon unterbrochen, danach jeder Bildschirm mit einem erzeugten Spielstand.
# Aufruf: test_nba.py [Ordner für Bilder] [ablauf|a|b|r|t|x|k|m|einzelne Bildschirme wie vertrag,verlaengern]. Mit dem zweiten Wort läuft nur ein Teil, dann lassen sich fünf Teile gleichzeitig starten (jeder mit eigenem PORT und Ordner). Achtung: Die Bilder zeigen die Story.
import os,sys,re,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from test_karriere import SPIELEN,SZENE
BR=int(os.environ.get('BREITE','412')); D=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else None; TEIL=sys.argv[2] if len(sys.argv)>2 else ''; W='vertrag,verlaengern,geld:jahr1,geld:spaeter,nba:analyst,nba:reich,angebot,szene:interview,nba:vers,nba:sponsoren,nba:mitte,block,verletzt:leicht,verletzt:schwer,pause,po,po:anp,serie,serie:titel,rueckblick,rueckblick:meister'
RUHM='allstar:drin,allstar:knapp,dreier:vor,ehrung:mvp,ehrung:fmvp,vitrine:jung,vitrine:ruhm,vitrine:alt,vorsaison:alt,nba:tour,nba:rennen,bericht:gabe,szene:s_tour,szene:s_ende,szene:s_rede,keins,schluss,legende' # Teil r: Auszeichnungen und Karriereende. Die fünf Enden entstehen aus demselben Stand
TRADE='trade:weg,trade:bleibt,trade:ja,trade:nein,geruecht:siege,geruecht:vertr,nba:droht,nba:mitte,nba:ex,szene:t_weg,szene:t_weg2,szene:t_wunsch,szene:t_neu,szene:t_neu2,szene:n_ex,rueckblick:meister' # Teil t: Trades und das Startbild
NEU='schuh,nba:extra,szene:hund1,szene:hund2,szene:hund3,geld:spaeter' # Teil x: Markenzeichen, eigener Schuh, Extras
BLOCK='ziel:b1,ziel:b3,nba:schonbar,pokal:hfg,pokal:fg,nba:hf,nba:f,nba:wartet,bericht:einzug,bericht:verloren,ehrung:pokal,pause:geschont,block:geschafft,block:vorPo,geld:saison' # Teil k: Blockziel, Pokal, Schonen, Einkaufen nach dem Block, Schuhkarton
MGR='buero:ruft,buero:co_star,buero:co_rolle,buero:co_sporn,buero:co_nein,nba:frisch,nba:sucht,nba:spaetM' # Teil m: Manager und Co-Star
if TEIL: W='' if TEIL=='ablauf' else MGR if TEIL=='m' else NEU if TEIL=='x' else BLOCK if TEIL=='k' else RUHM if TEIL=='r' else TRADE if TEIL=='t' else TEIL if ':' in TEIL or TEIL in RUHM.split(',') or TEIL[0]=='v' else ','.join(W.split(',')[TEIL=='b'::2])
SCHWACH='allstar:knapp,vitrine:jung,szene:s_ende,szene:s_rede,schluss,legende'.split(',')
def start(w,art,jahre,wo='spaet',alter='36',**env): return subprocess.Popen(['node',os.path.join(ROOT,'dev/nba_test.js'),'1',art,jahre,wo,'schnell'],env={**os.environ,'STAND':','.join(w),'ALTER':alter,**env},stdout=subprocess.PIPE,text=True) if w else None
L=[w for w in W.split(',') if w]; r=[w for w in L if w in RUHM.split(',')]; ST={} # welche Karriere welchen Zustand schnell liefert
TR=[['trade:ja','trade:nein','nba:mitte','szene:t_wunsch','szene:n_ex','szene:t_neu','szene:t_neu2'],['geruecht:siege','geruecht:vertr','trade:weg','trade:bleibt','nba:droht'],['nba:ex','szene:t_weg','szene:t_weg2'],['rueckblick:meister']] if TEIL=='t' else []
if TR: L=[]
MERK=os.environ.get('ZUSTAND') # Datei: erzeugte Spielstände aufheben und beim nächsten Lauf wiederverwenden
if MERK and os.path.exists(MERK): ST=json.load(open(MERK))
else:
  for p in [start(w,a,'25',ZEIT='45',FORDERT=f) for w,a,f in zip(TR,('mittel','schwach','schwach','gut'),('.1','0','.02','0'))]+[start([w for w in L if w not in r],'gut','14' if TEIL=='x' else '7',**({'wo':'frueh','ZEIT':'45'} if TEIL=='m' else {})),start([w for w in r if w not in SCHWACH+['keins']],'gut','25','frueh'),start([w for w in r if w in SCHWACH],'schwach','25'),start([w for w in r if w=='keins'],'schwach','25','spaet','99')]:
    if p: ST.update(json.loads(p.communicate()[0]))
  if MERK: json.dump(ST,open(MERK,'w'))
if 'legende' in ST:
    for a in ('unsterblich','hof','verein','liebling','platz'):
        for q in ('legende','szene:s_rede'): ST[q+' '+a]=json.loads(json.dumps(ST[q])); ST[q+' '+a]['ende'].update(art=a,redner={'hof':'coach','verein':'gus','liebling':'schuetzling'}.get(a,'milo'))
    del ST['legende'],ST['szene:s_rede']
if TEIL=='x':
    for k in ('drei','ball','nah'): q=ST['mz:'+k]=json.loads(json.dumps(ST['nba:extra'])); q['mz']={a:1 for a in ('drei','ball','nah','euro','step','float','lob','dreh') if a!=k}; q['werte'][k]=93; q['phase']='mz'
    for n,wz in (('aktion',{'nah':60}),('aktionen',{'nah':64,'ball':64,'mid':68})): q=ST['mz:'+n]=json.loads(json.dumps(ST['nba:extra'])); q['mz']={}; q['werte'].update({'nah':50,'ball':50,'mid':50,'drei':50,'pass':50}); q['werte'].update(wz); q['phase']='mz'
if TR: # seltene Fälle aus häufigen ableiten
    kop=lambda w,neu:ST.__setitem__(neu,json.loads(json.dumps(ST[w]))) or ST[neu]
    k=kop('trade:weg','trade:veto'); v=dict(k['chronik']['saisons'][-1],team=k['liga']['team']); v.pop('von',None); k['chronik']['saisons']=[dict(v) for _ in range(5)]; k['liga']['jahr']=6
    kop('trade:bleibt','trade:frist')['liga']['tr'].update(stand='sommer'); k=kop('szene:n_ex','szene:n_exLieb'); k['szenen'][0]='n_exLieb'; k['ex']['lieb']=1
ALT={'v':1,'id':'x','spieler':{'name':'Test','num':'5','skin':0xc98658,'hair':'afro','hairCol':0x241a1a,'shoe':0xff5a36},'werte':dict(nah=52,mid=48,drei=50,ball=51,**{'pass':50},**{'def':47},reb=42,ath=52),'start':{},'coach':60,'team':55,'milo':12,'hype':3,'nr':8,'spiele':[{'g':'dook','m':60,'gg':50,'ot':0,'note':3,'min':25,'box':dict(pkt=14,w=10,t=6,w3=3,t3=2,fw=0,ft=0,a=4,r=3,s=1,b=0,to=2,f=1,k=0,d=0),'milo':20}]*8,'training':'drei','merk':{'pike':'privat'},'phase':'ende','szenen':[],'echo':None,'spiel':None,'bericht':None,'miloP':8,'neues':'','draft':{'mein':9,'milo':8,'liste':[],'gesehen':0},'nba':{'team':'Sacramento Kinglets','farbe':0x6b3fb0,'rang':9,'pick':9,'rolle':'Starter','milo':'San Antonio Spurts'}}
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,860,1); pg.set_default_timeout(8000); nr=0
    def bild(n,ganz=False,grenze=20):
        global nr
        nr+=1; worte(pg,n,140 if '_mehr' in n else grenze)
        if not D: return
        pg.evaluate("()=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<50;i++) __G.schritt(1/60); __G.B.r.render=r; __G.schritt(1/60); }")
        if ganz: pg.add_style_tag(content='#kar{max-height:none!important;height:auto!important;position:absolute!important;inset:0 0 auto 0!important}html,body{height:auto!important;overflow:visible!important}'); pg.set_viewport_size({'width':BR,'height':min(3000,pg.evaluate("document.getElementById('kar').scrollHeight+10"))})
        pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n.replace(':','_')))
        if ganz: pg.evaluate("()=>{ for(const s of document.querySelectorAll('style')) if(s.textContent.includes('max-height:none!important')) s.remove(); }"); pg.set_viewport_size({'width':BR,'height':860})
    def lade(K): pg.set_viewport_size({'width':BR,'height':860}); pg.evaluate("k=>{ KAR.heim(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos')
    ph=lambda: pg.evaluate("()=>[KAR.K.phase,!!KAR.K.echo,KAR.K.liga&&KAR.K.liga.nr,KAR.S&&KAR.S.phase]")
    if TEIL in ('','ablauf'):
        lade(ALT); bild('ende07'); pg.click('#kW'); gesehen=set(); brach=0
        for i in range(300):
            f,e,n,s=ph()
            if n and n>=2 and f=='nba': break
            if pg.evaluate('__G.state')=='play':
                if not brach:
                    pg.evaluate(SPIELEN,40)
                    if pg.evaluate("!!(KAR.S&&KAR.S.offen)"): brach=1; bild('feld'); v=pg.evaluate("[KAR.S.m,KAR.S.g]"); pg.goto(pg.url); pg.wait_for_function('window.__G'); assert v==pg.evaluate("[KAR.S.m,KAR.S.g]") and pg.evaluate('!!KAR.S.offen'); pg.click('#kLos'); assert pg.evaluate('__G.state')=='play'; print('Unterbrochen',v,'geht weiter'); continue
                pg.evaluate(SPIELEN,60000); pg.wait_for_timeout(200); continue
            t=f+str(e)+str(s)
            if t not in gesehen or f=='szene': bild(t); gesehen.add(t)
            if pg.query_selector('#kar [data-i]'): pg.click('#kar [data-i="0"]')
            elif pg.query_selector('#wK'): pg.click('#wK button:first-child')
            elif f=='geld':
                for d in ['stab','team']: pg.click('.fach[data-f=%s] summary'%d); pg.wait_for_timeout(60); d=='stab' and pg.click('[data-a=stab][value="physio:1"]'); bild('geld_'+d,grenze=99)
                g=pg.evaluate('KARRIERE.gd.frei(KAR.K)'); kaufe(pg,'auto','flitzer',lambda: bild('showroom')); bild('gekauft'); pg.click('#kW'); assert pg.evaluate('KARRIERE.gd.frei(KAR.K)')==g-1000 and pg.evaluate('KAR.K.kasse.stab.physio===1'); pg.click('#kW')
            elif f=='ziel': pg.click('#z0')
            elif s=='karte' and pg.evaluate("!KAR.S.aus&&!!KAR.S.karte"): a=pg.evaluate(SZENE); pg.click('#kW'); assert a==pg.evaluate(SZENE) and a[0]==pg.evaluate("KAR.S.side==='def'"),'Szene hinter der Karte passt nicht'
            else: pg.click('#kW')
            pg.wait_for_timeout(30)
        print('nach zwei Spielen',ph(),pg.evaluate("[KAR.K.liga.spiele,KAR.K.liga.en,KAR.K.coach]"))
        for k in ['tab','rang','stat','bez','vertrag','platz','vitrine','chronik','haus']:
            pg.click('[data-s=%s]'%k); bild(k,grenze=99 if k=='stat' else 20)
            for i in range(1,pg.evaluate("document.querySelectorAll('#kTabs button').length")): pg.click('#kTabs button:nth-child(%d)'%(i+1)); bild(k+str(i))
            if k=='rang': pg.click('#kTabs button[value=pkt]'); pg.click('.rang button:not(.ich)'); bild('vergleich'); pg.click('#kW'); assert pg.query_selector('.rang')
            pg.click('#kW'); assert pg.query_selector('.leben') and not pg.query_selector('.k_%s.neu'%k),k
        # Symbole oben rechts: Einstellungen und zurück, Hauptmenü und zurück
        pg.click('#eEin'); bild('einstellungen'); assert pg.query_selector('#ecke[hidden]'); pg.click('#einZu'); assert pg.query_selector('.dreier'); pg.click('#eHeim'); assert not pg.query_selector('#heim[hidden]'); pg.click('#kLos'); assert pg.query_selector('.dreier')
        # Stand von vor 0.9.4: Werte steigen, Saison darf einmal neu beginnen
        K=pg.evaluate('KAR.K'); alt=json.loads(json.dumps(K)); alt.pop('schub'); alt['liga'].pop('lg'); alt['liga']['sc']={k:v[:2] for k,v in alt['liga']['sc'].items() if len(k)==3}; g=K['werte']['mid']
        for w in (0,1):
            lade(alt); bild('neustart'); assert pg.evaluate('KAR.K.werte.mid')==g+K['schub']; pg.click('#kN' if w else '#kW'); L=pg.evaluate('KAR.K.liga'); assert L['nr']==(0 if w else K['liga']['nr']) and not pg.evaluate('KAR.K.neustart||0'),L['nr']; pg.goto(pg.url); pg.wait_for_function('window.__G'); pg.click('#kLos'); assert not pg.query_selector('#kN'); bild('danach%d'%w)
        assert len(json.loads(pg.evaluate("localStorage.rookie2_karriere_alt")))==1
    assert not [w for w in W.split(',') if w and w not in ST and w not in ('legende','szene:s_rede')],('Stand fehlt',W,list(ST))
    if TR: # Trade fordern über Meine Stats, dann das Startbild je Karrierestand
        K=json.loads(json.dumps(ST['nba:droht'])); K['liga'].pop('tr'); lade(K); c=pg.evaluate('KAR.K.coach'); pg.click('[data-s=vertrag]'); bild('trade_vertrag'); pg.click('#kar button:has-text("Trade fordern")'); bild('trade_wunsch')
        for i in (0,1): pg.click('#kar .wuensche button:not(.an) >> nth=%d'%(3*i+1)); pg.wait_for_timeout(50)
        bild('trade_wunsch2'); pg.click('#kW'); assert pg.evaluate('KAR.K.liga.tr.art==="forderung"&&KAR.K.coach')==c-12; bild('trade_gefordert')
        K=json.loads(json.dumps(ST['nba:mitte'])); E=json.loads(json.dumps(K)); E['ende']={'art':'hof','team':K['liga']['team'],'redner':'milo','titel':2}; E['phase']='legende'; S=json.loads(json.dumps(K)); S['sommer']={}
        for n,k,soll in [('nichts',None,['frei',None,0]),('college',{k:v for k,v in ALT.items() if k not in('nba','draft')}|dict(nr=5,spiele=ALT['spiele'][:5],phase='saison'),['halle',None,0]),('draft',ALT,['halle','SAC',0]),('nba',K,['halle',K['liga']['team'],0]),('sommer',S,['frei',K['liga']['team'],0]),('meister',ST['rueckblick:meister'],['halle',ST['rueckblick:meister']['liga']['team'],1]),('ende',E,['nacht',K['liga']['team'],0])]:
            pg.set_viewport_size({'width':BR,'height':860}); pg.evaluate("k=>{ KAR.heim(); k?localStorage.setItem('rookie2_karriere',k):localStorage.clear(); }",json.dumps(k) if k else None); pg.goto(pg.url); pg.wait_for_function('window.__G'); t=pg.evaluate('(t=>[t.ort,t.ich&&t.ich.id||null,+!!t.feier])(KAR.titel())'); assert t==soll,(n,t,soll); bild('start_'+n)
    for w,K in ST.items():
        lade(K); assert ph()[0]==re.split('[: ]',w)[0],(w,ph()); bild(w); pg.evaluate(AUF); bild(w+'_mehr',True); t=pg.inner_text('#kar'); assert 'undefined' not in t and 'NaN' not in t,(w,t)
        if TEIL=='m': # Gespräch: jede der drei Antworten, dann selbst fordern
            pg.set_viewport_size({'width':BR,'height':860}); ev=pg.evaluate
            if w=='buero:ruft':
                for k in ('kH','kF','kB'):
                    lade(K); c,t=ev('[KAR.K.coach,KAR.K.team]')
                    if not pg.query_selector('#'+k): print('fehlt',k); continue
                    pg.click('#'+k); bild('ruft_'+k)
                    if k=='kF': pg.click('#kZ'); assert pg.query_selector('#kB'); pg.click('#kF'); [pg.click('#kar .wuensche button:not(.an) >> nth=%d'%i) for i in (2,5)]; i=ev('KAR.K.image'); bild('ruft_trade'); pg.click('#kW'); assert ev('KAR.K.image')==i and ev('KARRIERE.trade.offen(KAR.K)')
                    else: assert ev('[KAR.K.coach,KAR.K.team]')==([c,max(0,t-3)] if k=='kH' else [min(100,c+3),min(100,t+4)]); pg.click('#kW')
                    assert ph()[0]!='buero'; bild('danach_'+k)
            elif w=='nba:frisch':
                pg.click('[data-s=vertrag]'); bild('verein'); pg.click('.karte.co summary') if pg.query_selector('.karte.co summary') else pg.locator('.tip:has(.co) summary').first.click(); bild('verein_info',grenze=60); pg.click('#kTabs button:nth-child(2)'); bild('verein_vertrag'); pg.click('#kTabs button:nth-child(3)'); bild('verein_sponsoren'); pg.click('#kTabs button:nth-child(1)')
                pg.click('#kH'); bild('hilfe'); pg.click('#kZ'); assert pg.query_selector('#kTabs'); pg.click('#kH'); pg.click('#kW'); bild('hilfe_sucht'); assert ev('KARRIERE.bu.offen(KAR.K)'); pg.click('#kW'); pg.click('[data-s=vertrag]'); bild('verein_danach'); assert not pg.query_selector('#kH') and pg.query_selector('#kF'); pg.click('#kF'); bild('verein_trade'); pg.click('#kZ'); assert pg.query_selector('#kTabs')
            elif w[:3]=='nba': pg.click('[data-s=vertrag]'); bild(w+'_verein'); assert not pg.query_selector('#kH')
            else:
                if w=='buero:co_nein': pg.click('#kF'); pg.click('#kZ')
                pg.click('#kW'); assert ph()[0]!='buero' and not ev('KAR.K.liga.hilfe.neu'),w
            continue
        if w=='nba:sponsoren': pg.set_viewport_size({'width':BR,'height':860}); pg.click('[data-s=vertrag]'); pg.click('#kTabs button:nth-child(3)'); bild('sponsoren'); pg.click('#kW'); pg.click('[data-s=bez]'); bild('beziehungen'); pg.click('#kW')
        if w=='block': pg.set_viewport_size({'width':BR,'height':860}); pg.click('#kW'); bild('block_tage'); pg.click('#wK button:first-child'); bild('block_tage2')
        if w=='block:geschafft':
            pg.set_viewport_size({'width':BR,'height':860}); pg.click('#kW'); bild('tage'); pg.click('#kE'); bild('laden'); assert ph()[0]=='geld'; pg.click('#kW'); assert ph()[0]=='block'; v=pg.evaluate("()=>{ const K=KAR.K; K.geld+=20000; return K.stab.physio; }"); pg.click('#kE'); pg.click('[data-o]:not([disabled])'); bild('laden_gewaehlt')
            pg.click('.fach[data-f=stab] summary'); pg.click('[data-a=stab][value="physio:%d"]'%(0 if v else 1)); bild('laden_stab',grenze=99); halle(pg,'wohnen','villa'); bild('laden_wohnen'); pg.click('#srZ')
            pg.evaluate("KAR.K.liga.karton=null"); n=pg.evaluate('KAR.K.besitz.karton.length'); pg.click('#kK'); bild('karton_zu'); pg.click('#kW'); bild('karton_auf'); pg.click('#kW'); assert pg.evaluate('KAR.K.besitz.karton.length')==n+1 and not pg.query_selector('#kK'); pg.click('#kW'); assert ph()[0]=='block'; bild('tage_danach'); assert pg.evaluate('!!KAR.K.stab.physio')!=bool(v)
            for i in range(3): pg.click('#wK button:first-child')
            bild('bereit'); pg.click('#kW'); assert ph()[0]!='block'; continue
        if w=='block:vorPo': # auch vor den Playoffs drei freie Tage, danach geht es weiter
            pg.set_viewport_size({'width':BR,'height':860}); pg.click('#kW'); bild('vorPo_tage'); assert not pg.query_selector('#kE')
            for i in range(3): pg.click('#wK button:nth-child(2)')
            bild('vorPo_bereit'); pg.click('#kW'); assert ph()[0]!='block'; continue
        if w=='ziel:b1': pg.set_viewport_size({'width':BR,'height':860}); pg.click('#z1'); assert ph()[0]!='ziel'; bild('ziel_danach'); continue
        if w=='nba:schonbar': pg.set_viewport_size({'width':BR,'height':860}); n=pg.evaluate('KAR.K.liga.nr'); pg.click('#kS'); assert ph()[0]=='pause' and pg.evaluate('KAR.K.liga.nr')==n+1; bild('geschont'); pg.click('#kW'); continue
        if w=='ziel:b3': continue
        if w=='nba:mitte' and pg.query_selector('#wK'): pg.set_viewport_size({'width':BR,'height':860}); pg.click('#wK button:first-child'); bild('nba_entschieden')
        if w=='szene:interview':
            while not pg.query_selector('#kar [data-i]'): pg.click('#kW')
            pg.wait_for_timeout(50); bild('interview_frage'); pg.click('#kar [data-i="0"]')
            while not pg.query_selector('.folgen'): pg.click('#kW')
            bild('interview_folgen')
        pg.set_viewport_size({'width':BR,'height':860})
        if w=='vertrag':
            pg.click('.angeb button'); bild('angebot_vertrag'); pg.click('#kV'); bild('verhandeln'); pg.click('.wuensch button'); bild('wunsch'); pg.click('#kW'); bild('antwort'); pg.query_selector('.vorschlag') and pg.click('#kN'); pg.query_selector('.wuensch') and pg.click('#kZ') or pg.query_selector('#kH') and pg.click('#kW'); pg.query_selector('.angeb') and pg.click('.angeb button'); pg.click('#kW'); assert ph()[0]=='geld',ph(); continue
        if w=='geld:spaeter':
            for d in ['stab','team']: pg.evaluate("d=>{ const e=document.querySelector('.fach[data-f='+d+']'); e.open=true; }",d); pg.wait_for_timeout(40); bild('geld_'+d,True,99)
            pg.set_viewport_size({'width':BR,'height':860})
        if w=='nba:extra':
            pg.click('[data-s=stat]'); bild('extra_stats',grenze=99); pg.click('#kW'); pg.click('[data-s=vertrag]'); pg.click('#kTabs button:nth-child(3)'); bild('extra_sponsoren'); pg.click('#kW'); pg.click('[data-s=haus]'); bild('extra_haus')
            pg.click('#kSr')
            for i in range(1,5): pg.click('#kTabs button:nth-child(%d)'%i); bild('extra_haus%d'%i)
            for h in ('wg','wohnung','loft','villa','meer','anwesen'): pg.evaluate("h=>{ const B=KAR.K.besitz; if(!B.wohnen.includes(h)) B.wohnen.push(h); B.an.wohnen=h; B.extra=['hund','spiel','uhren','yacht','jet']; NBAUI.seiteZuhause(KAR.K); }",h); bild('extra_'+h,grenze=99)
            v=pg.evaluate('KAR.K.geld'); verkaufe(pg,'extra','yacht'); assert pg.evaluate('KAR.K.geld')>v; bild('extra_verkauft'); pg.click('#srZ'); pg.click('#kW'); continue
        if w=='schuh': pg.click('[data-w=farbe] button:nth-child(4)'); pg.click('[data-w=sohle] button:nth-child(3)'); bild('schuh_wahl'); pg.click('#kW'); assert pg.evaluate('KAR.K.schuh.farbe===0x2f62e0&&KAR.K.spieler.sohle===0xffd23f'); bild('schuh_danach'); continue
        if w=='nba:reich': pg.evaluate("document.getElementById('hausK').click()"); bild('zuhause'); v=pg.evaluate('KAR.K.geld'); art,id=pg.evaluate("['auto','wohnen','extra'].flatMap(a=>KAR.K.besitz[a].map(i=>[a,i])).find(q=>KARRIERE.gd.verkaeuflich(KAR.K,...q))"); verkaufe(pg,art,id); assert pg.evaluate('KAR.K.geld')>v; pg.click('#srZ'); pg.click('#kW')
        if w=='verletzt:leicht': pg.click('#vS'); bild('angeschlagen'); continue
        k=pg.query_selector('#kW,#vP'); 
        if k: k.click(); assert not errs,errs
    print('Bildschirme',nr,'Fehler',errs); b.close()
