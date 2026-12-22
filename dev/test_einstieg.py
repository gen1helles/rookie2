# Neuer Spieler mit leerem Speicher, vom ersten Bild bis zur ersten Szene der Karriere: python3 dev/test_einstieg.py Ordner [ablauf|geraet|moves|kacheln]
# ablauf: spielt den Einstieg wie ein Anfänger (echte Berührungen auf dem Knopf, Joystick über __stick), lädt mitten im Spiel neu, Sieg und Niederlage, Überspringen, Zurück. geraet: Anleitung auf iPhone, Android und in WhatsApp. moves: Übungen und Seite. kacheln: erste Saison
import sys,os,json; sys.path.insert(0,os.path.dirname(__file__)); from seite import *
O=sys.argv[1]; os.makedirs(O,exist_ok=True); TEIL=sys.argv[2] if len(sys.argv)>2 else 'alles'; fehler=[]
NEU='window.__neu=1;'
def ok(b,t):
    if not b: fehler.append(t); print('FEHLER',t)
# Ein Spieler, der tut, was die Hand zeigt. Läuft in der Seite, Bild für Bild (60 je Sekunde), gibt die gespielte Zeit zurück
SPIELER="""(o)=>{ const G=__G,W=document.getElementById('wurf'),P=(t)=>{ const r=W.getBoundingClientRect(); W.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:r.left+50,clientY:r.top+50,bubbles:true})); }; let t=0,an=0,warte=0; window.__log=window.__log||[];
 const zu=(h,x,z)=>{ const a=x-h.x,c=z-h.z,q=Math.hypot(a,c)||1; return q<.2?{x:0,z:0,m:0}:{x:a/q,z:c/q,m:1}; };
 while(t<o.sek){ const s=G.sim; if(G.state!=='play'){ o.fertig=1; break; } if(o.bis&&o.bis(G,t)){ o.fertig=1; break; } if(s.over&&(warte+=1/60)>4.5) break; const h=s.hero,l=s.lehre,k=l&&l.art; let I={x:0,z:0,m:0}; const korb=zu(h,.2,1);
  if(!s.over){ if(k==='laufen'||k==='cross'&&l.ok) I=korb; else if(k==='cross') I={x:Math.floor(s.t/.5)%2?1:-1,z:0,m:1}; else if(s.def) I=l&&l.ziel?zu(h,...l.ziel):zu(h,h.man.x*.7,h.man.z*.7); else if(!l&&s.mine) I=s.raus?zu(h,h.x*3,20):korb;
   const nah=rimD(h)<2.3,w=h.shot; if(!an){ if(s.ft?!s.def&&!w&&s.t>.8:s.def?s.knopf==='block'&&s.shooter()&&s.shooter().y>.1:s.mine&&!w&&!W.hidden&&(k==='werfen'?s.t>1.2:k==='pass'?0:!s.raus&&(nah||!l&&s.t>2&&(s.openness(h)>.75&&rimD(h)<7||s.clock<4)))){ P('pointerdown'); an=1; } else if(k==='pass'&&s.mine&&s.t>1.5) s.pass(1); } else if(s.def||!w||w.done||w.mp>=(o.ziel||w.pt)){ P('pointerup'); an=0; } }
  window.__stick=()=>I; G.schritt(1/60); t+=1/60; const e=G.pts+':'+G.geg+(l?' '+k:''); if(e!==__log[__log.length-1]?.[1]) __log.push([+t.toFixed(1),e]); }
 if(an) P('pointerup'); window.__stick=null; return [+t.toFixed(1),!!o.fertig]; }"""
# Ohne Bild rechnen, sonst dauert es ewig
def still(pg,js,*a):
    pg.evaluate("window.__R=__G.B.r.render;__G.B.r.render=()=>{};0")
    try: return pg.evaluate(js,*a)
    finally: pg.evaluate("__G.B.r.render=window.__R;0")
def spiele(pg,sek=30,bis='null',ziel=0):
    # Der Wechsel zur nächsten Szene braucht echte Zeit (Schleier), deshalb in Stücken
    ges=0
    while ges<sek:
        t,zu=still(pg,'(a)=>(%s)({sek:a.sek,ziel:a.ziel,bis:%s})'%(SPIELER,bis),dict(sek=sek-ges,ziel=ziel)); ges+=t
        if zu: break
        pg.wait_for_timeout(230); ges+=.2
    return round(ges,1)
def bild(pg,n): pg.wait_for_timeout(120); pg.evaluate('__G.schritt(1/60)'); pg.screenshot(path=f'{O}/{n}.png'); worte(pg,n)
def wartet(pg): pg.wait_for_timeout(250)
def dialog(pg,n):
    i=0
    while pg.locator('#kar #kW').inner_text()=='Weiter': pg.click('#kW'); i+=1
    bild(pg,n)
with sync_playwright() as p:
  if TEIL in('ablauf','alles'):
    b,pg,errs=open_page(p,init=NEU)
    ok(pg.evaluate("__G.state")=='play' and pg.locator('#heim').is_hidden(),'beginnt nicht auf dem Feld'); pg.evaluate('__G.schritt(1/60)'); bild(pg,'01_laufen')
    ok(pg.locator('#wurf').is_hidden(),'Wurf-Knopf zu früh'); ok('Karriere' not in pg.inner_text('body'),'Karriere schon zu lesen')
    spiele(pg,9,"(G,t)=>rimD(G.sim.hero)<LEHRE.NAH-.05"); bild(pg,'02_druecken'); t=spiele(pg,20,"(G)=>G.pts>0"); print('erster Treffer',pg.evaluate("__log")); ok(pg.evaluate('__G.pts')>0,'kein erster Treffer')
    for art,n in (('werfen','03'),('cross','05'),('pass','07'),('def','09')):
        spiele(pg,30,f"(G)=>G.sim.lehre&&G.sim.lehre.art==='{art}'&&G.sim.t>.6"); bild(pg,f'{n}_{art}')
        if art=='werfen': spiele(pg,5,"(G)=>G.sim.hero.shot&&G.sim.hero.shot.mp>.6"); bild(pg,'04_halten'); pg.evaluate("document.getElementById('wurf').dispatchEvent(new PointerEvent('pointerup',{pointerId:7,bubbles:true}))")
        if art=='def':
            # mitten im Spiel neu laden: Stand und Szene bleiben
            s=pg.evaluate("({m:__G.pts,g:__G.geg,t:__G.sim.t})"); pg.evaluate("SPIEL.festhalten()"); pg.reload(); pg.wait_for_function('window.__G'); n2=pg.evaluate("({m:__G.pts,g:__G.geg,t:__G.sim.t,a:__G.sim.lehre&&__G.sim.lehre.art,s:__G.state})"); ok(n2['s']=='play' and n2['a']=='def' and n2['m']==s['m'] and abs(n2['t']-s['t'])<.2,f'Neuladen {s} {n2}')
    # Pause, Hauptmenü und zurück
    pg.evaluate("SPIEL.pause()"); bild(pg,'11_pause'); pg.click('#ende'); wartet(pg); bild(pg,'12_menue'); ok('Karriere' not in pg.inner_text('#heim'),'Menü zeigt Karriere zu früh'); print('Menü:',pg.inner_text('#kLos')); pg.click('#kLos'); ok(pg.evaluate("__G.state")=='play','Weiter im Menü')
    t=spiele(pg,1200); print('Ende',[x[1] for x in pg.evaluate('__log')],pg.evaluate("[__log[__log.length-1],JSON.parse(localStorage.rookie2_einstieg)]"),t); bild(pg,'13_szene'); dialog(pg,'14_name'); pg.click('#kW'); bild(pg,'15_erstellen'); ok(pg.locator('#kName').count()==1,'kein Erstellen')
    pg.reload(); pg.wait_for_function('window.__G'); ok(pg.locator('#kName').count()==1,'Erstellen nach Neuladen'); pg.fill('#kName','Test'); pg.click('#kOk'); bild(pg,'16_prolog'); print('Prolog:',pg.inner_text('#kar .wer')); ok(pg.inner_text('#kar .wer')=='Am selben Abend','falscher Prolog')
    pg.click('#eHeim'); bild(pg,'17_menue_danach'); ok(pg.inner_text('#kLos')=='Karriere fortsetzen','Menü danach'); pg.reload(); pg.wait_for_function('window.__G'); ok(pg.evaluate("__G.state")=='menu','Einstieg kommt noch einmal'); print('Fehler im Browser',errs); fehler+=errs; b.close()
    # Überspringen, Zurück aus dem Erstellen
    b,pg,errs=open_page(p,init=NEU); pg.click('#skip'); ok(pg.locator('#kName').count()==1,'Überspringen'); pg.click('#kZu'); ok(pg.inner_text('#kLos')=='Karriere starten' and pg.evaluate("__G.state")=='menu','Zurück ins Menü'); fehler+=errs; b.close()
    # Niederlage
    b,pg,errs=open_page(p,init=NEU); pg.evaluate("localStorage.rookie2_einstieg=JSON.stringify({v:1,teil:'spiel',nr:6,vers:0,sieg:0,S:{st:'spiel',m:3,g:6,side:'def',ft:0,foul:{off:0,def:0}}})"); pg.reload(); pg.wait_for_function('window.__G')
    [(still(pg,"()=>{ for(let i=0;i<900&&__G.state==='play';i++) __G.schritt(1/60); }"),pg.wait_for_timeout(230)) for i in range(30) if pg.evaluate("__G.state")=='play']; ok('Verloren' in pg.evaluate("STORY.EIN.aus[1][1]") and pg.evaluate("JSON.parse(localStorage.rookie2_einstieg).sieg")==0,'Niederlage'); dialog(pg,'18_niederlage'); fehler+=errs; b.close()
    # Kleine Bildschirme
    for w,h in((320,568),(360,640),(430,932)):
        b,pg,errs=open_page(p,w=w,h=h,init=NEU); pg.evaluate('__G.schritt(1/60)'); bild(pg,f'19_{w}'); fehler+=errs; b.close()
    # Alter Stand: kein Einstieg
    b,pg,errs=open_page(p,init=NEU+"localStorage.rookie2_v1='{\"tipps\":4}';"); ok(pg.evaluate("__G.state")=='menu' and not pg.evaluate("EINSTIEG.offen"),'Einstieg trotz altem Stand'); b.close()
  if TEIL in('geraet','alles'):
    UA=dict(iphone='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',android='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36',whatsapp='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 WhatsApp/24')
    for n,u in UA.items():
        init=NEU+f"Object.defineProperty(navigator,'userAgent',{{get:()=>{json.dumps(u)}}});"; b,pg,errs=open_page(p,init=init); ok(pg.locator('#inst').is_hidden() and pg.evaluate("__G.state")=='play',n+': Anleitung vor dem Spiel'); pg.click('#skip'); ok(pg.locator('#inst').is_visible(),n+': keine Anleitung'); bild(pg,'20_'+n); print(n,pg.inner_text('#inst').replace('\n',' | '))
        pg.click('#instZ'); ok(pg.locator('#kName').count()==1,n+': danach kein Erstellen'); fehler+=errs
        # Die App auf dem iPhone: leerer Speicher, Cookie da. Der kopierte Link: #weiter
        pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_function('window.__G'); ok(pg.locator('#kName').count()==1,n+': App beginnt von vorn'); b.close()
  if TEIL in('moves','alles'):
    import subprocess
    K=json.loads(subprocess.run(['node','-e',"const R=require('./platz.js')&&require('./karriere.js');"],cwd=ROOT,capture_output=True,text=True).stdout or 'null')
    b,pg,errs=open_page(p,init="window.__datum='2026-06-15T18:00:00';")
    # Neue Karriere bis in die NBA hochrechnen lassen
    ANF="""()=>{ const R=KARRIERE; for(const k in localStorage) if(/karriere/.test(k)) localStorage.removeItem(k); const K=R.neu({name:'Test',num:'5',skin:0xc98658,hair:'afro',hairCol:0x241a1a,shoe:0xff5a36}); K.szenen=[]; K.nr=R.SPIELE; K.spiele=[]; for(let i=0;i<R.SPIELE;i++) K.spiele.push({g:'dook',m:80,gg:70,note:7,min:30,box:{pkt:20,a:4,r:5,s:1,b:0,w:10,t:5,w3:4,t3:2}}); K.phase='saison'; R.weiter(K); R.weiter(K); R.nba.antritt(K); return K; }"""
    def lade(aend): pg.evaluate("(a)=>{ const K=(%s)(); (new Function('K',a))(K); localStorage.setItem('rookie2_karriere',JSON.stringify(K)); }"%ANF,aend); pg.reload(); pg.wait_for_function('window.__G'); pg.click('#kLos')
    lade("K.szenen=[];K.liga.los=1;K.phase='mz';Object.assign(K.werte,{nah:60,mid:50,drei:50,ball:50,pass:50});"); bild(pg,'30_neu_eine'); print(pg.inner_text('#kar').replace('\n',' | ')); pg.click('#kW'); pg.evaluate("__G.schritt(1/60)"); ok(pg.evaluate("__G.sim.lehre.zeig")==1,'keine Vorführung')
    for i in range(3): still(pg,"()=>{ for(let i=0;i<40;i++) __G.schritt(1/60); }"); bild(pg,f'31_zeigen{i}')
    still(pg,"()=>{ for(let i=0;i<900&&__G.sim.lehre.zeig;i++) __G.schritt(1/60); }"); pg.wait_for_timeout(250); ok(pg.evaluate("__G.sim.lehre.zeig")==0,'kein eigener Versuch'); still(pg,"()=>{ for(let i=0;i<30;i++) __G.schritt(1/60); }"); bild(pg,'32_selbst')
    still(pg,"()=>{ __G.sim.lehre.ok=1; __G.sim.end('miss'); for(let i=0;i<200;i++) __G.schritt(1/60); }"); pg.wait_for_timeout(300); ok(pg.locator('#kar').is_visible() and pg.evaluate("JSON.parse(localStorage.rookie2_karriere).mz.euro")>0,'Eurostep nicht gemerkt'); bild(pg,'33_danach')
    lade("K.szenen=[];K.liga.los=1;K.phase='mz';for(const k in K.werte)K.werte[k]=88;"); bild(pg,'34_neu_mehrere'); pg.click('#kW')
    for i in range(5): pg.evaluate('__G.schritt(1/60)'); print('Übung',pg.evaluate("__G.sim.lehre.art")); pg.click('#skip')
    ok(len(pg.evaluate("Object.keys(JSON.parse(localStorage.rookie2_karriere).mz)"))==5,'mehrere nicht gemerkt')
    lade("K.szenen=[];K.liga.los=1;K.phase='nba';K.mz={euro:1,step:1,float:1,lob:1,dreh:1};Object.assign(K.werte,{nah:92,mid:70,drei:70,ball:70,pass:60});"); 
    for i in range(12):
        if pg.locator('[data-s=stat]').count(): break
        pg.click('#kW')
    pg.click('[data-s=stat]'); bild(pg,'35_stats'); pg.click('#kM'); pg.wait_for_timeout(100); pg.screenshot(path=f'{O}/36_moves.png'); print(pg.inner_text('#kar').replace('\n',' | ')); pg.evaluate("document.getElementById('kar').scrollTop=9999"); pg.screenshot(path=f'{O}/36_moves_b.png'); breit(pg,'moves')
    for k in pg.evaluate("[...document.querySelectorAll('[data-m]')].map(b=>b.dataset.m)"):
        pg.click(f'[data-m={k}]'); still(pg,"()=>{ for(let i=0;i<1400&&__G.sim.lehre.zeig;i++) __G.schritt(1/60); }"); pg.wait_for_timeout(230); ok(pg.evaluate("__G.sim.lehre.zeig")==0,k+': kein eigener Versuch'); pg.click('#skip'); ok(pg.locator('[data-m]').count()>0,k+': nicht zurück bei Moves')
    pg.click('#kW'); ok(pg.locator('#kM').count()==1,'Zurück zu Meine Stats')
    # Stand aus 0.14: ohne ueb und kach
    lade("K.szenen=[];K.liga.los=1;K.phase='nba';delete K.ueb;delete K.kach;K.mz={};for(const k in K.werte)K.werte[k]=88;"); print('alter Stand',pg.evaluate("Object.keys(KAR.K.mz)")); ok(pg.evaluate("KARRIERE.sh.neu(KAR.K)")==None,'alter Stand muss üben')
    for i in range(12):
        if pg.locator('[data-s=stat]').count(): break
        pg.click('#kW')
    ok(pg.locator('.leben button').count()==6,'alter Stand: Kacheln fehlen'); bild(pg,'37_alt')
    # Kacheln in der ersten Saison
    for nr in(0,2,5,10,15,16):
        lade(f"K.szenen=[];K.liga.los=1;K.phase='nba';K.liga.nr={nr};K.kach={['[]','[]','[\"bez\"]','[\"bez\",\"haus\"]','[\"bez\",\"haus\",\"vertrag\"]','[\"bez\",\"haus\",\"vertrag\",\"chronik\"]'][[0,2,5,10,15,16].index(nr)]};K.liga.block=Math.floor({nr}/5);")
        for i in range(12):
            if pg.locator('.dreier').count(): break
            pg.click('#kW') if pg.locator('#kW').count() else None
        print('Spiel',nr,[x.split('\n')[-1] for x in pg.locator('.leben button').all_inner_texts()],pg.locator('.glanz').count()); bild(pg,f'40_kacheln{nr}')
    fehler+=errs; b.close()
print('FEHLER:' if fehler else 'alles gut',fehler or ''); sys.exit(1 if fehler else 0)
