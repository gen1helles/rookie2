# Teilen-Karte und große Momente: python3 dev/test_momente.py Ordner [karte|meister|draft|sieg|titel|hof|ton]. Bilder je Moment und je Karrierestand, prüft Überspringen, Zurück-Geste, Neustart, einmaliges Erscheinen, Teilen und Speichern.
import os,sys,json,subprocess,io,base64,struct; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from PIL import Image
OUT=sys.argv[1]; T=sys.argv[2:] or ['karte','meister','draft','sieg','titel','hof']; os.makedirs(OUT,exist_ok=True); BR=int(os.environ.get('BREITE','390')); HO=int(os.environ.get('HOEHE','800'))
def stand(was,art,jahre,wo): return json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1',art,jahre,wo,'schnell'],env={**os.environ,'STAND':was,'ALTER':'36','ZEIT':'60'},stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True).stdout)
MERK=os.environ.get('ZUSTAND')
if MERK and os.path.exists(MERK): ST=json.load(open(MERK))
else:
    ST=stand('serie:titel,rueckblick:meister,nba:mitte','gut','7','spaet'); ST.update({k+' jung':v for k,v in stand('nba:mitte,vorsaison,rueckblick','schwach','1','frueh').items()}); ST.update(stand('legende','gut','25','spaet'))
    if MERK: json.dump(ST,open(MERK,'w'))
SP={'name':'Lukas','num':'7','skin':0xc98658,'hair':'zopf','hairCol':0x241a1a,'shoe':0xff5a36}
ZEIG="document.getElementById('auftritt').hidden"
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1.5,init="window.__auftritt=1;"); pg.set_default_timeout(15000); ev=pg.evaluate
    def lade(K,los=1): ev("k=>{ KAR.heim(); localStorage.clear(); if(k) localStorage.setItem('rookie2_karriere',k); }",json.dumps(K) if K else None); neu(los)
    def neu(los=1): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); los and pg.click('#kLos')
    def bilder(n): ev("n=>{ const r=__G.B.r,z=r.render; r.render=()=>{}; for(let i=0;i<n;i++) __G.schritt(1/60); r.render=z; __G.schritt(1/240); }",n)
    def foto(n): pg.screenshot(path=OUT+'/'+n+'.png')
    def college(nr=0): return ev("([s,nr])=>{ const R=KARRIERE,K=R.neu(s); K.szenen=[]; K.phase='saison'; for(let i=0;i<nr;i++){ const m=60+i,g=55+i*2%9; K.spiele.push({g:R.PLAN[i].g,m,gg:g,ot:0,note:7+i%3,roh:7,min:28,box:{...R.box0(),pkt:12+i*3%14,t:6+i%7,w:14,a:4,r:5},milo:20}); K.nr++; } return JSON.parse(JSON.stringify(K)); }",[SP,nr])
    if 'karte' in T:
        F={'college0':college(0),'college5':college(5),**ST}; F.pop('serie:titel',None)
        L=json.loads(json.dumps(ST['nba:mitte'])); L['spieler'].update(name='Maximilian-Bernd',num='88'); F['lang']=L
        for n,K in F.items():
            lade(K,0); print(n,json.dumps(ev('KARRIERE.karte.daten(KAR.K)'),ensure_ascii=False)); d=ev("()=>KARTE.male(KAR.K).toDataURL('image/jpeg',.9)"); open(OUT+'/karte_'+n.replace(':','_').replace(' ','_')+'.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        n=ev("()=>{ const c=KARTE.figur(KAR.K,{w:300,h:366}),d=c.getContext('2d').getImageData(0,0,300,366).data; let n=0; for(let i=3;i<d.length;i+=4) n+=d[i]>0; return n/109800; }"); print('Figur füllt',round(n,2)); assert .1<n<.8,'Figur fehlt auf der Karte'
        lade(ST['rueckblick:meister']); bilder(3); foto('knopf_rueckblick'); pg.click('#kTeil'); pg.wait_for_selector('#kBild:not([hidden])'); worte(pg,'karte'); foto('bildschirm'); assert pg.query_selector('#kT[hidden]')
        with pg.expect_download() as d: pg.click('#kD')
        im=Image.open(d.value.path()); print('gespeichert',d.value.suggested_filename,im.size,os.path.getsize(d.value.path())//1024,'KB'); pg.click('#kW'); assert pg.query_selector('#kTeil')
        ev("()=>{ window.__sh=[]; navigator.canShare=()=>true; navigator.share=o=>{ __sh.push([o.text,o.files[0].type,o.files[0].size>50000]); return Promise.reject(new DOMException('','AbortError')); }; }"); pg.click('#kTeil'); pg.wait_for_selector('#kT:not([disabled])'); foto('bildschirm_teilen'); pg.click('#kT'); print('geteilt',ev('__sh')); pg.click('#kW')
        for n,K in (('nba',ST['nba:mitte']),('college',college(5)),('college0',college(0)),('serie',ST['serie:titel']),('rueckblick',ST['rueckblick:meister'])): # Zeichen oben links zwischen den Spielen
            lade(K); ev('AUFTRITT.weg()'); bilder(3); foto('ecke_'+n); assert pg.is_visible('#eTeil')==bool(pg.query_selector('.dreier,#kSp') and not pg.query_selector('#kTeil')),n
            if pg.is_visible('#eTeil'): h=pg.inner_text('#kar'); q=pg.locator('#eTeil').bounding_box(),pg.locator('#eHeim').bounding_box(); assert q[0]['y']==q[1]['y'] and q[0]['height']==q[1]['height']; pg.click('#eTeil'); pg.wait_for_selector('#kBild:not([hidden])'); assert not pg.is_visible('#eTeil'); pg.click('#kW'); assert pg.inner_text('#kar')==h and pg.is_visible('#eTeil'),n
        lade(ST['nba:mitte']); pg.click('[data-s=stat]'); foto('stats'); pg.click('#kTeil'); pg.wait_for_selector('#kBild:not([hidden])'); pg.click('#kW'); assert pg.query_selector('#kM'); lade(college(5)); pg.click('#kSp'); foto('college_spieler'); pg.click('#kTeil'); pg.wait_for_selector('#kBild:not([hidden])'); pg.click('#kW'); assert pg.query_selector('.felder')
    if 'meister' in T: # Meister-Karte: gleich nach dem Finale, im Rückblick, später in der Chronik, auch mit einem Titel aus der Zeit vor 1.0.4
        def karte(n,j): D=ev("j=>KARRIERE.karte.meister(KAR.K,j)",j); print(n,json.dumps(D,ensure_ascii=False)); d=ev("j=>KARTE.male(KAR.K,j).toDataURL('image/jpeg',.9)",j); open(OUT+'/meister_'+n+'.jpg','wb').write(base64.b64decode(d.split(',')[1])); return D
        def auf(knopf,n): pg.click(knopf); pg.wait_for_selector('#kBild:not([hidden])'); assert pg.inner_text('#kar h2')=='Meister-Karte'; worte(pg,'meister'); foto('meister_'+n); pg.click('#kW')
        lade(ST['serie:titel']); ev('AUFTRITT.weg()'); j=ev('KAR.K.liga.jahr'); neu(); pg.mouse.click(200,300) if not ev(ZEIG) else None; pg.wait_for_selector('#kTeil'); a=karte('frisch',j); assert 'Meister' in json.dumps(ev('KARRIERE.karte.erfolge(KAR.K)')),'Titel fehlt auf der normalen Karte'; auf('#kTeil','serie'); assert pg.inner_text('#kar h2')=='Meister!'
        ev('()=>{ KARRIERE.nba.serieFertig(KAR.K); KARH.sichern(); }'); b2=karte('danach',j); assert {**a,'fmvp':0}=={**b2,'fmvp':0},'Karte ändert sich mit Weiter'; assert len(a['weg'])==4 and a['best'] and a['weg'][3]['s']==3
        lade(ST['rueckblick:meister']); auf('#kTeil','rueckblick'); K=json.loads(json.dumps(ST['rueckblick:meister'])); ZUR="()=>NBAUI.seiteChronik(KAR.K,'jahre',KARH.weiter)"; ev(ZUR); foto('meister_chronik'); breit(pg,'chronik'); auf('[data-m]','aus_chronik'); assert pg.query_selector('[data-m]')
        S=[s for s in K['chronik']['saisons'] if s['titel']][-1]; S['po'].pop('weg',0); S['po'].pop('best',0); lade(K); D=karte('nachgetragen',S['j']); assert D['weg'][3]['s']==3 and D['best'],'Titel dieser Saison wird nicht nachgetragen'
        ev("j=>{ const e=KAR.K.chronik.saisons.find(s=>s.j===j); delete e.po.weg; delete e.po.best; }",S['j']); D=karte('alt',S['j']); assert len(D['weg'])==4 and D['weg'][3]['s'] is None and D['weg'][0]['s']==2 and not D['best']
    def ablauf(n,zeiten):
        t=0
        for z in zeiten: pg.wait_for_timeout(int(z*1000)-t); t=int(z*1000); bilder(2); foto('%s_%02d'%(n,z*10))
    if 'draft' in T:
        for n,pick in (('pick',4),('ohne',0)):
            K=college(8); lade(K,0); ev("p=>{ const K=KAR.K,R=KARRIERE; for(let i=0;i<400;i++){ K.draft=null; K.spiele.forEach(q=>{ q.roh=q.note=p?9:3; }); K.hype=p?20:-20; R.weiter(K); if(p?K.nba.pick&&K.nba.pick<9:!K.nba.pick) break; } }",pick); pg.click('#kLos'); pg.click('#kW'); pg.wait_for_function('!'+ZEIG,timeout=30000); ablauf('draft_'+n,(.6,1.3,2.4)); pg.wait_for_function(ZEIG,timeout=9000); pg.wait_for_function("document.getElementById('kW').className==='gross'"); foto('draft_%s_ende'%n); pg.click('#kW')
            for _ in range(20):
                if ev("KAR.K.phase")=='ende': break
                pg.click('#kar [data-i]') if pg.query_selector('#kar [data-i]') else pg.click('#kW')
            assert pg.query_selector('#kTeil'); foto('ende_'+n)
    if 'titel' in T:
        lade(ST['serie:titel']); ablauf('titel',(.5,1.4,3)); neu(); assert not ev(ZEIG),'Neustart verliert den Moment'; pg.wait_for_timeout(500); pg.mouse.click(200,300); assert ev(ZEIG) and pg.query_selector('#kTeil'); bilder(20); foto('titel_danach'); assert ev('KAR.K.gross.titel'); neu(); assert ev(ZEIG),'kommt doppelt'; pg.click('#kW'); assert not errs,errs
    if 'hof' in T:
        for a in ('hof','unsterblich','verein'):
            K=json.loads(json.dumps(ST['legende'])); K['ende']['art']=a; K['ende'].pop('gesehen',None); lade(K); assert ev(ZEIG)==(a=='verein'),a
            if a!='verein':
                ablauf(a,(.6,2.5)); pg.wait_for_timeout(200); ev("()=>dispatchEvent(new PopStateEvent('popstate'))"); assert ev(ZEIG) and ev('KAR.K.ende.gesehen'); neu(); assert ev(ZEIG)
            pg.wait_for_timeout(300); foto(a+'_danach')
    if 'sieg' in T:
        for n,skip in (('sieg',0),('sieg_weg',1)):
            K=json.loads(json.dumps(ST['nba:mitte'])); K['chronik']['momente']=[]; lade(K)
            ev("""()=>{ const K=KAR.K,R=KARRIERE; K.liga.wahl=0; R.start(K); const S=K.spiel; let n=0; while(!(S.crunch&&S.side==='off'&&S.phase==='karte')&&n++<200){ if(S.phase==='karte'){ if(!S.crunch&&S.ab>=S.zeiten.length-1||S.crunch){ S.crunch=1; S.side='off'; break; } R.los(K); } else if(S.phase==='abEnde') R.abschnitt(K); else { S.phase='abEnde'; } } S.raffer=null; S.crunch=1; S.m=100; S.g=101; S.uhr=3; S.side='off'; S.phase='feld'; S.offen=null; S.ft=0; KARH.hausZu(); KARH.kar.hidden=true; SPIEL.karriere(); }""")
            ev("()=>{ const s=__G.sim,h=s.hero; h.x=1; h.z=6; s.phase='live'; s.zeit=ZT; if(s.ball.holder!==h){ s.ball.holder=h; s.ball.st='held'; s.H=h; } s.ohne=0; s.D.forEach((d,i)=>{ d.x=(i%2?-1:1)*6; d.z=9; }); window.__k={x:0,z:0,m:0}; window.__stick=()=>__k; let r=0; window.__ctl=()=>{ if(__G.sim!==s) return; if(!r){ s.press(); r=1; } if(h.shot&&!h.shot.done&&h.shot.mp>=h.shot.pt-.005) s.release(); }; }".replace('ZT',os.environ.get('ZEITREST','.7')))
            print(n,ev("()=>{ const R=__G.B.r,z=R.render; R.render=()=>{}; let i=0,ab=0; for(;i<900&&!__G.wh;i++){ __ctl(); __G.schritt(1/60); if(!ab&&__G.sim.over) ab=i; } R.render=z; const S=KAR.S; return [ab,i,!!__G.wh,S&&[S.m,S.g,S.phase],__G.sim.over,!!(__G.wh&&__G.wh.gross)]; }")); assert not ev(ZEIG)
            t=0
            if skip: pg.wait_for_timeout(400); pg.mouse.click(200,300)
            while ev("!!__G.wh&&!__G.wh.aus") and t<900:
                if not skip and t%45==0: pg.wait_for_timeout(150); foto('sieg_%03d'%t)
                bilder(15); t+=15
            print(' Dauer',t/60); assert ev(ZEIG) and ev('KAR.K.gross.sieg'); pg.wait_for_timeout(400); bilder(5); print(' danach',ev('KAR.K.phase'),errs)
    if 'ton' in T: # misst Pegel und Übersteuern jeder Melodie, schreibt sie als Datei
        r=ev("""async()=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)),O=[]; __G.B.r.render=()=>{}; Ton.init(); await Ton.ac.resume(); await W(3500); const ac=Ton.ac,p=ac.createScriptProcessor(4096,1,1); let D=[]; Ton.weg.connect(p); p.connect(ac.destination); p.onaudioprocess=e=>D.push(e.inputBuffer.getChannelData(0).slice());
         for(const k of['draft','warten','sieg','titel','hof']){ D=[]; Ton.auftritt(k); await W(5600); const x=D; Ton.auftrittAus(); await W(900); let q=0,n=0,m=0; const o=[]; for(const b of x) for(const v of b){ q+=v*v; n++; m=Math.max(m,Math.abs(v)); o.push(Math.round(Math.max(-1,Math.min(1,v))*32767)); } O.push([k,Math.round(10*Math.log10(q/n)),+m.toFixed(2),o]); } return {O,sr:ac.sampleRate}; }""")
        for k,db,m,o in r['O']: print(k,db,'dB, Spitze',m); d=struct.pack('<%dh'%len(o),*map(int,o)); open(OUT+'/'+k+'.wav','wb').write(b'RIFF'+struct.pack('<I',36+len(d))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,int(r['sr']),int(r['sr'])*2,2,16)+b'data'+struct.pack('<I',len(d))+d); assert m<.99,k
    print('Fehler',errs); b.close(); assert not errs
