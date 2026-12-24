# Spielen am Computer (pc.js) mit echter Maus und Tastatur: python3 dev/test_pc.py Ordner. Bilder in 1440 x 810, dazu: Auf dem Handy ändert sich nichts.
import os,sys,random,time
from seite import *
Z=sys.argv[1] if len(sys.argv)>1 else '/tmp/pc'; Z=='affe' or os.makedirs(Z,exist_ok=True)
LAUF="n=>{ const R=__G.B.r,z=R.render; for(let i=0;i<n;i++){ R.render=i<n-1?()=>{}:z; __G.schritt(1/60); } R.render=z; }"
def ok(b,t):
    print('ok  ' if b else 'FEHLER',t)
    if not b: ok.f+=1
ok.f=0
def affe(sek,saat): # wild auf Tasten und Maus: python3 dev/test_pc.py affe 40 1 (Sekunden, Zufallszahl)
    random.seed(saat); K=['w','a','s','d','ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','q','e','1','2','p','Escape','Enter','Tab']; unten=set(); n=0
    with sync_playwright() as p:
        b,pg,errs=open_page(p,1280,720,1,init="window.__pc=1;"+("window.__neu=1;" if saat%2 else '')); pg.evaluate("()=>{ __G.B.r.render=()=>{}; }"); ende=time.time()+sek; Z={}
        while time.time()<ende and not errs:
            for _ in range(random.randint(1,4)):
                k=random.choice(K if random.random()<.25 else K[:13]); n+=1
                if k in unten: pg.keyboard.up(k); unten.discard(k)
                elif len(k)>5 or k=='p': pg.keyboard.press(k)
                else: pg.keyboard.down(k); unten.add(k)
            x,y=random.randint(0,1279),random.randint(0,719); pg.mouse.move(x,y); r=random.choice(['left','left','right'])
            if random.random()<.5: pg.mouse.down(button=r)
            pg.evaluate(LAUF,random.randint(1,40))
            if random.random()<.8: pg.mouse.up(button=r)
            s=pg.evaluate("[__G.state,__G.art,[...document.querySelectorAll('.blatt')].filter(q=>!q.hidden).map(q=>q.id).join('+')].join(' ')"); Z[s]=Z.get(s,0)+1
        for k in unten: pg.keyboard.up(k)
        pg.mouse.up(); pg.mouse.up(button='right'); pg.evaluate(LAUF,3); ok(pg.evaluate("PC.stick().m")==0 and not pg.evaluate("document.getElementById('wurf').classList.contains('an')"),'nichts hängt'); ok(not errs,f'Affe {saat}: {n} Tasten, {Z} {errs[:3]}'); b.close()
    sys.exit(bool(ok.f))
if Z=='affe': affe(int(sys.argv[2]),int(sys.argv[3]))
with sync_playwright() as p:
    init="localStorage.getItem('rookie2_v1')||localStorage.setItem('rookie2_v1',JSON.stringify({tipps:9,tippsD:9,ort:'%s'}));"
    for ort in ('frei','h5'):
        b,pg,errs=open_page(p,1440,810,1,init='window.__pc=1;'+init%ort); ev=pg.evaluate; lauf=lambda n:ev(LAUF,n); foto=lambda n:(lauf(1),pg.screenshot(path=f'{Z}/{ort}_{n}.png'))
        ok(ev("document.body.classList.contains('pc')"),ort+': erkennt den Computer'); lauf(2); foto('heim'); pg.click('#zuFrei'); lauf(2); pg.click('#zuEin'); pg.click('#hilfe summary'); foto('hilfe'); pg.keyboard.press('Escape'); ok(pg.is_hidden('#ein'),'Esc schließt die Einstellungen')
        pg.wait_for_timeout(350); pg.keyboard.press('Enter'); ok(ev("__G.state")=='play','Enter startet das Spiel'); lauf(20); foto('start')
        # frei stehen, kein Druck der Gegner
        FREI="()=>{ const s=__G.sim; s.phase='live'; s.clock=20; s.D.forEach((d,i)=>{ d.x=(i%2?-1:1)*7; d.z=10; d.vx=d.vz=0; d.stun=9; }); const h=s.hero; h.x=0; h.z=6; h.vx=h.vz=0; }"
        ev(FREI); pg.keyboard.down('a'); lauf(30); x=ev("__G.sim.hero.vx"); pg.keyboard.down('d'); ok(x<-3 and ev("(__G.schritt(1/60),__G.sim.inp.x)")==1,'A gehalten, dann D: die letzte Taste gewinnt'); lauf(3); ok(ev("__G.sim.cutT")<.5,'das ist ein Crossover'); foto('laufen')
        pg.keyboard.up('d'); ok(ev("(__G.schritt(1/60),__G.sim.inp.x)")==-1,'D los: A gilt wieder'); pg.keyboard.up('a'); lauf(10); ok(ev("__G.sim.inp.m")==0,'alles los: steht')
        # jeder Mitspieler lässt sich mit der Maus wählen
        ev(FREI); lauf(2); n=ev("__G.sim.n")
        for i in range(1,n):
            q=ev("i=>{ const m=__G.sim.A[i]; return __G.B.proj(m.x,1.1,m.z); }",i); q=(min(max(q['x'],3),1436),min(max(q['y'],3),806)); pg.mouse.move(*q); lauf(1); ok(ev("PC.ziel")==i,f'Maus auf Mitspieler {i}')
        foto('ziel'); i=ev("PC.ziel"); pg.mouse.click(*q,button='right'); ok(ev("__G.sim.ball.st==='pass'&&__G.sim.A.indexOf(__G.sim.ball.to)")==i,'Rechtsklick passt zu ihm')
        ev("__G.serie('off')"); lauf(5); ev(FREI); lauf(2); pg.keyboard.press('q'); ok(ev("__G.sim.ball.st")=='pass','Q passt')
        ev("__G.serie('off')"); lauf(5); W="t=>{ const s=__G.sim,h=s.hero,H=__G.B.proj(h.x,1,h.z); let b=0,bv=-9; for(let i=1;i<s.n;i++){ const m=s.A[i],q=__G.B.proj(m.x,1.1,m.z),v=t?(q.x-H.x)/Math.hypot(q.x-H.x,q.y-H.y)*t:s.openness(m); if(v>bv){ bv=v; b=i; } } return [b,PC.ziel,bv-(q=>(q.x-H.x)/Math.hypot(q.x-H.x,q.y-H.y)*t)(__G.B.proj(s.A[PC.ziel].x,1.1,s.A[PC.ziel].z))]; }"
        for k,r in (('ArrowLeft',-1),('ArrowRight',1)): ev(FREI); pg.keyboard.down(k); lauf(6); w=ev(W,r); pg.keyboard.up(k); ok(w[2]<.13,f'{k}: Pass in Laufrichtung {w}')
        # Wurf: halten und loslassen, Pump Fake, rechts beim Halten passt nicht aus Versehen doppelt
        ev("__G.serie('off')"); lauf(5); ev(FREI); lauf(2); pg.mouse.move(700,300); pg.mouse.down(); ok(ev("!!__G.sim.hero.shot"),'Klick beginnt den Wurf'); lauf(20); foto('wurf'); pg.mouse.up(); lauf(12); ok(ev("__G.sim.ball.st")!='held' and ev("__G.sim.ball.holder!==__G.sim.hero"),'Loslassen wirft')
        ev("__G.serie('off')"); lauf(5); ev(FREI); lauf(2); pg.mouse.down(); lauf(4); pg.mouse.up(); ok(ev("__G.sim.fakes")==1,'kurzer Klick: Pump Fake')
        ev("__G.serie('off')"); lauf(5); ev(FREI); lauf(2); pg.keyboard.down(' '); pg.mouse.down(); pg.mouse.up(); ok(ev("!!__G.sim.hero.shot"),'Maus stört die Leertaste nicht'); lauf(20); pg.keyboard.up(' '); lauf(12); ok(ev("__G.sim.ball.holder!==__G.sim.hero"),'Leertaste wirft')
        ev("__G.serie('off')"); lauf(5); ev(FREI); lauf(2); pg.keyboard.press('e'); ok(ev("!!__G.sim.scr"),'E ruft den Screen')
        # Pause: Knopf gedrückt halten und Esc
        ev(FREI); pg.keyboard.up('w'); pg.mouse.down(); lauf(5); pg.keyboard.press('Escape'); ok(pg.is_visible('#ein'),'Esc macht Pause'); foto('pause'); pg.mouse.up(); pg.keyboard.press('Escape'); ok(pg.is_hidden('#ein') and ev("__G.state")=='play','Esc spielt weiter')
        pg.mouse.click(1404,40); ok(pg.is_visible('#ein'),'Pause-Knopf mit der Maus'); pg.wait_for_timeout(350); pg.keyboard.press('Enter'); ok(pg.is_hidden('#ein'),'Enter spielt weiter')
        ev("__G.serie('def')"); lauf(40); pg.mouse.click(700,300); lauf(1); foto('def'); ok(ev("__G.sim.def&&__G.sim.phase")=='live','Klick in der Defense')
        # Finger auf dem Bildschirm: sofort wieder Joystick
        pg.touchscreen.tap(300,500); ok(not ev("document.body.classList.contains('pc')"),'Berührung schaltet zurück'); lauf(2); foto('finger'); ok(not errs,'keine Fehler '+str(errs[:2])); b.close()
    b,pg,errs=open_page(p,1440,810,1,init='window.__neu=1;window.__pc=1;'); ev=pg.evaluate; lauf=lambda n:ev(LAUF,n); lauf(2); pg.screenshot(path=f'{Z}/neu_titel.png'); pg.keyboard.press('Enter'); lauf(60); pg.screenshot(path=f'{Z}/neu_1.png'); ok(ev("__G.state")=='play','Neue Spieler: Enter beginnt das erste Spiel'); print(pg.inner_text('#tipp')); ok(pg.is_hidden('#hand'),'keine Hand')
    pg.keyboard.down('w'); lauf(30); pg.keyboard.up('w'); pg.screenshot(path=f'{Z}/neu_2.png')
    for art in ('werfen','cross','pass','def'): # jede Lernszene einmal ansehen
        ev("a=>{ __G.sim.lehre&&(__G.sim.lehre.art=a); }",art); lauf(8); print(art,'|',pg.inner_text('#tipp') if pg.is_visible('#tipp') else '-')
    ok(not errs,'keine Fehler '+str(errs[:2])); b.close()
    # Info beim ersten Öffnen am Computer: einmal, auf dem Titelbild und im Hauptmenü
    for name,i,w,h in (('neu','window.__neu=1;',1440,810),('alt',init%'frei',1440,810),('schmal',init%'frei',800,600)):
        b,pg,errs=open_page(p,w,h,1,init='window.__pc=1;window.__info=1;'+i); ev=pg.evaluate; ok(pg.is_visible('#info') and 'PC' in pg.inner_text('#info h2'),name+': Info beim ersten Öffnen'); ev(LAUF,2); pg.wait_for_timeout(300); pg.screenshot(path=f'{Z}/info_{name}.png')
        pg.keyboard.press('Enter'); ok(pg.is_hidden('#info') and ev("__G.state")=='menu','Enter schließt nur die Info'); pg.reload(); pg.wait_for_function('window.__G'); ok(pg.is_hidden('#info'),'danach nie wieder'); ok(not errs,'keine Fehler '+str(errs[:2])); b.close()
    b,pg,errs=open_page(p,init='window.__info=1;'+init%'frei'); ok(pg.is_hidden('#info'),'Handy: keine Info'); b.close()
    b,pg,errs=open_page(p,init=init%'frei'); ev=pg.evaluate; pg.mouse.move(100,100); ok(not ev("document.body.classList.contains('pc')"),'Handy: nichts davon'); b.close()
print('FEHLER: %d'%ok.f if ok.f else 'alles gut'); sys.exit(bool(ok.f))
