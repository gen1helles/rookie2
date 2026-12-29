# Freiplatz und Sommer im Browser: jede Ausbaustufe kaufen, Turnier spielen (mit Abbruch mitten im Angriff), Szenen, Übersicht, Karriereende und nächste Karriere.
# Aufruf: test_platz.py [Ordner für Bilder] [bau|turnier|szene|ende]. Achtung: Die Bilder zeigen Szenen (Spoiler). ZUSTAND=Datei hebt die erzeugten Spielstände auf.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from test_karriere import SPIELEN,SZENE
D=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else None; TEIL=sys.argv[2] if len(sys.argv)>2 else ''; M=os.environ.get('ZUSTAND')
if M and os.path.exists(M): ST=json.load(open(M))
else:
    ST={}
    for w,j in (('geld:spaeter,turnier:frage,nba:mitte','6'),('schluss,legende','25')): ST.update(json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel',j,'spaet' if j=='6' else 'frueh','schnell'],env={**os.environ,'STAND':w,'ALTER':'36'},capture_output=True,text=True).stdout))
    if M: json.dump(ST,open(M,'w'))
kopie=lambda w:json.loads(json.dumps(ST[w]))
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,860,1); nr=0
    def bild(n,grenze=20):
        global nr
        nr+=1; worte(pg,n,grenze); t=pg.inner_text('body'); assert 'undefined' not in t and 'NaN' not in t,(n,t)
        if not D: return
        pg.evaluate("()=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<50;i++) __G.schritt(1/60); __G.B.r.render=r; __G.schritt(1/60); }"); pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n))
    def neu(): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000)
    def lade(K,los=1):
        pg.evaluate("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); neu(); los and pg.click('#kLos')
    ev=pg.evaluate; ph=lambda: ev('KAR.K.phase'); T=lambda: ev('KAR.K.liga.tu')
    if TEIL in ('','bau'):
        for s in range(6):
            K=kopie('geld:spaeter'); K['geld']=90000; K['platz'].update(stufe=s,boden={'f':s%5,'m':s%4} if s>=2 else None,neu=0); lade(K)
            pg.click('.fach[data-f=platz] summary'); pg.wait_for_timeout(50); pg.click('[data-a=platz] >> nth=-1'); g=ev('KARRIERE.gd.frei(KAR.K)'); s in (0,5) and bild('geld%d'%s,99)
            pg.click('#kW'); assert ph()=='ausbau' and ev('KAR.K.platz.stufe')==s+1 and ev('KAR.K.geld')<=g,(ph(),g); bild('bau%d'%(s+1))
            if s==1: pg.click('[data-b=f] button:nth-child(4)'); pg.click('[data-b=m] button:nth-child(4)'); bild('boden'); assert ev('KAR.K.platz.boden')=={'f':3,'m':3,'nr':str(ev('KAR.K.spieler.num'))}
            neu(); assert ph()=='ausbau'; pg.click('#kLos'); pg.click('#kW'); assert ph()!='ausbau' and not ev('KAR.K.platz.neu'),ph(); assert not errs,errs
        K=kopie('nba:mitte'); K.pop('kach',None); K['platz'].update(stufe=3,boden={'f':1,'m':1},siege=2,typen=['opa','tina','dj']); lade(K); pg.click('[data-s=platz]'); bild('platz'); pg.click('.tip summary'); bild('platz_mehr',99); pg.click('#kW'); assert pg.query_selector('.leben')
    if TEIL in ('','turnier'):
        for i,(regel,stufe,sieg) in enumerate([('regen',0,0),('dunk',3,1),('bleibt',4,1),('dunk',6,1)]):
            K=kopie('turnier:frage'); K['platz'].update(stufe=stufe,boden={'f':i,'m':i} if stufe>1 else None,name='Test',typen=['opa','tina','schrank','krake','dj','kalle'][:i*2],siege=4 if i==2 else i,teil=0); K['liga']['tu']['regel']=regel
            if stufe>=4: K['liga']['tu']['gast']=['LAL','BOS']
            for w in K['werte']: K['werte'][w]=70+i*8
            lade(K); bild('frage%d'%i); pg.click('#kW'); bild('wahl%d'%i)
            if i: pg.click('#wer button:first-child'); pg.click('#wer button:nth-child(2)'); pg.click('#kW:not([disabled])') if i==1 else bild('gewaehlt%d'%i); pg.query_selector('#wer') and pg.click('#kW')
            else: pg.click('#kW')
            assert T()['st']=='karte',T(); r=0; ab=0
            while ph()=='turnier' and T()['st']!='fertig':
                assert T()['nr']==r; bild('karte%d%d'%(i,r)); pg.click('#kW'); assert ev('__G.state')=='play'
                pg.evaluate(SPIELEN,150); bild('spiel%d%d'%(i,r),99); v=T()
                if v['offen'] and not ab: # App mitten im Angriff schließen, dann über das Menü verlassen: Es geht beide Male genau dort weiter
                    ab=1; a=ev(SZENE); neu(); n=T(); assert n==v,(v,n); bild('zurueck%d'%i,40); pg.click('#kLos'); assert ev(SZENE)==a; pg.evaluate(SPIELEN,130); v=T()
                    if v['offen']: pg.click('#menuB'); bild('pause%d'%i,40); a=ev(SZENE); pg.click('#ende'); n=T(); assert n==v,(v,n); pg.click('#kLos'); assert ev(SZENE)==a
                    assert ev('__G.state')=='play' and ev('[__G.pts,__G.geg]')==[T()['m'],T()['g']]
                pg.evaluate(SPIELEN,60000); pg.wait_for_timeout(300); e=T(); print(regel,'Stufe',stufe,ev('KARRIERE.platz.gegner(KAR.K).name'),e['erg'][-1],pg.inner_text('#kar h2')); assert e['st']=='ergebnis' and max(e['erg'][-1])>=7,e
                if sieg and not e['gew']: # Gewinnen erzwingen, damit alle Runden drankommen
                    ev("()=>{ const T=KAR.K.liga.tu; Object.assign(T,{st:'spiel',m:6,g:2}); T.erg.pop(); KARRIERE.platz.korb(KAR.K,1,2); KARRIERE.platz.weiter(KAR.K,{why:'score'},'off',{off:0,def:0},4); localStorage.setItem('rookie2_karriere',JSON.stringify(KAR.K)); }"); neu(); pg.click('#kLos'); e=T()
                bild('ergebnis%d%d'%(i,r)); assert not errs,errs; pg.click('#kW'); r+=1
            print('danach',ph(),'Siege',ev('KAR.K.platz.siege'),'Energie',ev('KAR.K.liga.en'))
        K=kopie('turnier:frage'); lade(K); pg.click('#kN'); assert ph()!='turnier' and ev('KAR.K.liga.en')==K['liga']['en']
    if TEIL in ('','szene'):
        for i in ['k_erst','k_spaet']+['k_%d'%n for n in range(9,27)]:
            K=kopie('turnier:frage'); K['liga'].update(so=1); K['liga'].pop('tu'); K['kind'].update(team='BOS'); K['liga']['alter']=12+(8 if i=='k_erst' else 16 if i=='k_spaet' else int(i[2:])); K['szenen']=[i]; K['phase']='szene'; lade(K)
            while pg.query_selector('#rS #kW') and ph()=='szene' and not ev('!!KAR.K.echo') and ev('KAR.K.szenen[0]')==i:
                if ev("document.querySelectorAll('#rL>*').length")>=2: break
                pg.click('#kW')
            bild(i,200)
            assert not errs,(i,errs)
    if TEIL in ('','ende'):
        K=kopie('schluss'); K['platz'].update(stufe=4,boden={'f':0,'m':0}); lade(K); bild('schluss',99)
        for a in ('unsterblich','hof','verein','liebling','platz','profi'):
            K=kopie('legende'); K['ende'].update(art=a,gesehen=1); K['platz'].update(stufe=6 if a in('unsterblich','platz') else 3,boden={'f':2,'m':3},name='Test'); lade(K); bild('ende_'+a); neu(); bild('titel_'+a,99)
        K['platz']['stufe']=5; lade(K); pg.click('#kW'); bild('kind',60); pg.click('#kZu'); assert ev('KAR.K.ende.art')=='profi' and pg.query_selector('.felder'); pg.click('#kW'); pg.click('#kOk'); pg.click('#sW button[value=""]'); pg.click('#kW')
        assert ev('KAR.K.platz.boden.nr')==str(K['spieler']['num'])
        assert ev("[KAR.K.platz.stufe,KAR.K.platz.siege,KAR.K.erbe.name,KAR.K.phase,localStorage.rookie2_karriere_platz]")==[5,0,K['spieler']['name'],'szene','1'] and ev('JSON.parse(localStorage.rookie2_karriere).ende.art')=='profi'
        while pg.query_selector('#rS #kW') and ev('KAR.K.szenen[0]')=='prolog1' and not pg.query_selector('[data-i]') and ev("document.querySelectorAll('#rL>*').length")<5: pg.click('#kW')
        bild('prolog',200); w=ev('KARRIERE.gesamt(KAR.K.werte)'); neu(); bild('titel_erbe',99); print('Gesamt zu Beginn',w,'neu',ev("KARRIERE.gesamt(KARRIERE.neu({name:'x',num:'5'}).werte)"))
        # Alle Plätze voll: erst fragen, dann ersetzen
        k=json.dumps(K); ev("k=>{ KAR.heim(); localStorage.clear(); for(const i of['','_2','_3']) localStorage.setItem('rookie2_karriere'+i,k); }",k); neu(); pg.click('#kLos'); pg.click('#kW'); bild('voll'); pg.click('#kZ'); assert ev('!!KAR.K.ende'); pg.click('#kW'); pg.click('#kJ'); pg.click('#kOk'); pg.click('#sW button[value=""]'); pg.click('#kW'); assert ev("!!KAR.K.erbe&&JSON.parse(localStorage.rookie2_karriere_alt).length===1&&!!JSON.parse(localStorage.rookie2_karriere_2).ende")
        # Stand aus 0.10.1: kennt weder Platz noch Kind
        for w in ('legende','nba:mitte','geld:spaeter'):
            K=kopie(w); [K.pop(q,None) for q in ('platz','kind')]; [K['liga'].pop(q,None) for q in ('so','tu','szRest')]; lade(K); assert ph()==w.split(':')[0]; bild('alt_'+w.replace(':','_'),99)
    print('Bildschirme',nr,'Fehler',errs); b.close()
