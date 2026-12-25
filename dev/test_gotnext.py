# Platzhirsch im Browser (BREITE, HOEHE). Aufruf: test_gotnext.py Ordner [bilder|lang|ende|atmo|spiel|serie|halt] [Spiel 0..6]. lang: Street Levels, Wochen-Serie, Aussehen, Weiterspielen. serie: tippt sich durch ganze Serien (dritter Wert = Zufallszahl), der Testspieler spielt. halt: 50-mal mitten im Spiel und auf den Karten neu starten, alles muss gleich bleiben. ende: Serie in der Pause und vor dem Spiel beenden, eigene Serie und Wochen-Serie nebeneinander (dritter Wert 1 oder 2: Teile gleichzeitig). bilder: jeder Bildschirm als Bild mit Wortzahl. spiel: eine ganze Partie mit dem Testspieler (Klug), alle paar Sekunden ein Bild (TAKT=Sekunden, STUFE=1..5 statt der vorgesehenen), dazu bei jedem Zuruf
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
O=sys.argv[1]; T=sys.argv[2] if len(sys.argv)>2 else 'bilder'; NR=int(sys.argv[3]) if len(sys.argv)>3 and sys.argv[3].isdigit() else 0; os.makedirs(O,exist_ok=True)
with sync_playwright() as p:
    b,pg,errs=open_page(p,int(os.environ.get('BREITE','390')),int(os.environ.get('HOEHE','800')),1.5)
    def bild(n):
        pg.evaluate("__G.schritt(1/60)"); pg.wait_for_timeout(250); w=worte(pg,n); pg.screenshot(path=f'{O}/{n}.png'); print(n,w,'Wörter')
    def tipp(s): pg.evaluate("s=>document.querySelector(s).click()",s)
    lade="localStorage.setItem('rookie2_gotnext',JSON.stringify(G)); KARH.heim(); GNUI.auf();"
    def lauf(n): pg.evaluate("n=>{ for(let i=0;i<n;i++) __G.schritt(1/60); }",n)
    if os.environ.get('TEST'): tipp('#zuEinH'); pg.evaluate("()=>{ for(let i=0;i<5;i++) document.getElementById('einT').click(); }"); tipp('#einZu')
    if T=='bilder':
        bild('0_menue'); tipp('#zuHirsch'); bild('1_typ'); tipp('[data-t=slasher]'); bild('2_wahl'); tipp('.gnc [data-i="1"]'); bild('2_wahl_andere'); tipp('#kW'); lauf(100); bild('3_spiel')
        pg.evaluate("()=>{ const G=GNUI.G; G.m=15; G.g=8; G.erg=[[G.wer.id,15,8,1,0]]; G.nr=1; G.nimm=2; G.zug=0; G.karten=[{art:'mit'},{art:'auf',id:'attack'},{art:'vor',id:'heat'}]; G.st='sieg'; "+lade+" }")
        bild('4_sieg')
        for i,n in ((2,'vorteil'),(1,'aufwertung'),(0,'mitspieler')): tipp(f'[data-i="{i}"]'); bild('4_sieg_'+n)
        tipp('#kW'); bild('5_tausch'); tipp('[data-i][aria-pressed=false]:not([disabled])'); bild('5_tausch_anderer'); tipp('#kT'); bild('4_zweite')
        pg.evaluate("()=>{ const G=GNUI.G; G.vor=['heat','quick','givego','corner','scout','spot','poker']; G.nr=3; G.nimm=0; GOTNEXT.dran(G,{}); "+lade+" }"); bild('2_wahl_scout'); tipp('#kM'); bild('6_team'); tipp('[data-v="2"]'); bild('6_team_vorteil'); tipp('[data-i="0"]'); bild('6_team_werte'); tipp('#kZ'); tipp('#kE'); bild('6_beenden'); tipp('#kN'); tipp('#kW'); lauf(200); bild('3_spiel_vorteile')
        pg.evaluate("()=>{ const G=GNUI.G; G.m=9; G.g=15; G.erg.push([G.wer.id,9,15,2,0]); G.st='aus'; "+lade+" }"); bild('7_verloren'); tipp('#kN'); bild('8_ende')
        pg.evaluate("()=>{ const G=GNUI.G; G.gebucht=0; G.nr=7; G.wer={id:'alte'}; "+lade+" }"); bild('9_alles'); tipp('#kW'); bild('1_typ_danach'); tipp('[data-t=shooter]')
        pg.evaluate("()=>{ const G=GNUI.G; G.nr=6; GOTNEXT.dran(G,{}); "+lade+" }"); bild('2_wahl7'); tipp('#kW'); lauf(200); bild('3_spiel7')
    if T=='lang':
        rek=lambda js: pg.evaluate("s=>{ KARH.heim(); const R=GOTNEXT.leerR(); Object.assign(R,new Function('return '+s)()); localStorage.setItem('rookie2_gn_rekord',JSON.stringify(R)); localStorage.removeItem('rookie2_gotnext'); GNUI.auf(); }",js)
        rek("{n:2,best:4}"); bild('l1_eine_serie'); rek("{n:3,best:7,typ:{shooter:1}}"); bild('l2_level1'); tipp('[data-l="-1"]'); bild('l3_level_aus')
        rek("{n:9,best:7,typ:{shooter:2,slasher:1},stufe:2,neuL:1}"); bild('l4_level3'); tipp('#kAu'); bild('l5_aussehen'); tipp('[data-a=hemd][data-i="1"]'); tipp('[data-a=ball][data-i="1"]'); tipp('[data-a=platz][data-i="1"]'); bild('l6_gewaehlt'); tipp('[data-a=ball][data-i="2"]'); bild('l7_gesperrt'); tipp('#kZ')
        tipp('[data-t=playmaker]'); bild('l8_wahl'); tipp('#kM'); bild('l9_team'); tipp('#kZ'); tipp('#kW'); lauf(120); bild('m1_spiel')
        pg.evaluate("()=>{ const G=GNUI.G; G.nr=2; G.wer.hart=0; G.erg=[[G.wer.id,15,8,1,0],[G.wer.id,15,8,1,0]]; G.st='sieg'; G.nimm=1; G.zug=0; G.karten=[{art:'mit'},{art:'vor',id:'heat'}]; "+lade+" }"); bild('m2_zwei_karten')
        pg.evaluate("()=>{ const G=GNUI.G; G.nr=7; G.wer={id:'alte'}; G.erg=['dock','fern','gleis','dach','mond','funk'].map(k=>[k,15,9,3,0]).concat([['alte',21,18,5,0]]); G.vor=['heat','quick']; G.m=21; G.g=18; G.st='ende'; "+lade+" }"); bild('m3_ende_level'); tipp('#kS'); pg.wait_for_selector('#kBild:not([hidden])'); bild('m4_karte'); tipp('#kW'); tipp('#kX'); bild('m5_beute'); tipp('[data-i="0"]'); tipp('#kW'); pg.query_selector('#kT') and tipp('#kT'); bild('m6_achtes'); tipp('#kW'); lauf(90); bild('m7_spiel8')
        pg.evaluate("()=>{ const G=GNUI.G; G.m=8; G.g=15; G.rib=0; G.erg.push([G.wer.id,8,15,5,0]); G.st='ende'; "+lade+" }"); bild('m8_ende7'); print(pg.evaluate("()=>{ const R=GNUI.R; return [R.n,R.best,R.stufe,R.profile.length,JSON.stringify(R.crews)]; }")); tipp('#kW')
        tipp('#kWo'); bild('n1_woche_start'); tipp('#kW'); pg.evaluate("()=>{ const G=GNUI.G; G.erg=[[G.wer.id,15,8,1,0],['dock',9,15,1,0]]; G.nr=1; G.m=9; G.g=15; G.st='aus'; "+lade+" }"); bild('n2_verloren'); tipp('#kN'); bild('n3_ende'); tipp('#kW'); bild('n4_typ'); tipp('#kWo'); bild('n5_woche'); tipp('#kS'); pg.wait_for_selector('#kBild:not([hidden])'); bild('n6_karte'); tipp('#kW'); tipp('#kU'); bild('n7_ueben'); print('zählt nicht:',pg.evaluate("[GNUI.G.erst,GNUI.R.woche.nr]"))
    if T=='ende':
        ev=pg.evaluate; G=lambda: ev("()=>{ const g=GNUI.G; return [g.st,g.nr,g.wo||0,g.typ,g.seed]; }"); park=lambda: ev("()=>{ const g=GOTNEXT.lade(localStorage.getItem('rookie2_gn_park')); return g&&[g.st,g.nr,g.wo||0,g.typ,g.seed]; }"); sicht=lambda s: ev("s=>{ const e=document.querySelector(s); return !!e&&e.getClientRects().length>0&&!e.closest('[hidden]'); }",s); auf=lambda: (ev("()=>KARH.heim()"),tipp('#zuHirsch'))
        ev("()=>{ const R=GOTNEXT.leerR(); R.n=2; R.best=4; localStorage.setItem('rookie2_gn_rekord',JSON.stringify(R)); }")
        zwei="()=>{ const G=GNUI.G; G.nr=2; G.erg=[['dock',15,8,1,0],['fern',15,9,1,0]]; GOTNEXT.dran(G,GNUI.R); "+lade+" }"
        if NR!=2:
            # Pause: erst nachfragen, weiterspielen ändert nichts, ohne beendetes Spiel zurück zur Typwahl
            auf(); tipp('[data-t=slasher]'); tipp('#kW'); lauf(150); tipp('#menuB'); a=ev("()=>JSON.stringify(SCHNAPP.packe(__G.sim))"); pg.wait_for_timeout(350); bild('e1_pause'); assert sicht('#serB'); tipp('#serB'); bild('e2_frage'); assert not sicht('#tonB') and not sicht('#ende'); assert a==ev("()=>JSON.stringify(SCHNAPP.packe(__G.sim))"); tipp('#einZu'); assert not sicht('#serB') and G()[0]=='spiel'
            tipp('#menuB'); assert sicht('#tonB'); tipp('#serB'); ev('()=>ZURUECK()'); assert G()[0]=='spiel' and ev('__G.state')=='play'; tipp('#menuB'); tipp('#serB'); tipp('#serB'); lauf(30); pg.wait_for_timeout(350); assert G()[0]=='typ' and not sicht('#ein') and sicht('[data-t]') and ev('GNUI.R.n')==2; bild('e3_typ')
            tipp('#eEin') if sicht('#eEin') else None; ev("()=>KARH.heim()"); tipp('#zuEinH'); assert not sicht('#serB') and sicht('#tonB') and ev("document.getElementById('einT').textContent")=='Einstellungen'; tipp('#einZu')
            # mit zwei Siegen: Pause, dann Ende mit zwei Siegen, einmal verbucht. Ist das Spiel entschieden, gibt es den Knopf nicht
            auf(); tipp('[data-t=slasher]'); ev(zwei); bild('e4_wahl'); tipp('#kE'); bild('e5_frage'); tipp('#kN'); assert G()[0]=='wahl'; tipp('#kE'); ev('()=>ZURUECK()'); assert G()[0]=='wahl' and sicht('#kE'); tipp('#kW'); lauf(150)
            ev("()=>{ GNUI.G.m=15; }"); tipp('#menuB'); assert not sicht('#serB'); tipp('#einZu'); ev("()=>{ GNUI.G.m=4; }"); tipp('#menuB'); tipp('#serB'); bild('e6_frage_siege'); tipp('#serB'); lauf(60); bild('e7_ende'); assert G()[:2]==['ende',2] and ev('[GNUI.R.n,GNUI.R.best]')==[3,4]; auf(); assert ev('GNUI.R.n')==3; tipp('#kW'); assert G()[0]=='typ'
            # freies Spiel: kein Knopf
            ev("()=>KARH.heim()"); tipp('#zuFrei'); tipp('#los'); lauf(60); tipp('#menuB'); assert not sicht('#serB') and sicht('#ende')
        if NR!=1:
            # nebeneinander: Wochen-Serie starten, hin und her, neu laden
            auf(); tipp('[data-t=shooter]'); ev(zwei); e=G(); tipp('#kWo'); w=G(); assert w[2]>0 and w[0]=='wahl' and park()==e; bild('e8_woche'); tipp('#kEi'); assert G()==e and park()==w; bild('e9_zurueck'); tipp('#kWo'); assert G()==w; tipp('#kW'); lauf(100); ev("()=>KARH.heim()"); pg.reload(); pg.wait_for_function('window.__G',timeout=60000); tipp('#zuHirsch'); lauf(20); assert G()[1:]==w[1:] and G()[0]=='spiel' and park()==e
            assert not sicht('#heim'); ev("()=>SPIEL.pause()"); tipp('#serB'); pg.wait_for_timeout(900); bild('f1_frage_woche'); tipp('#serB'); lauf(60); bild('f2_ende_woche'); assert G()[0]=='ende' and ev('!!GNUI.R.woche.karte'); tipp('#kW'); assert G()==e and not park()
            tipp('#kWo'); bild('f3_woche'); tipp('#kZ'); assert G()==e and sicht('#kE'); tipp('#kWo'); tipp('#kU'); u=G(); assert not ev('GNUI.G.erst') and park()==e; tipp('#kEi'); assert G()==e; tipp('#kWo'); bild('f4_weiter_ueben'); tipp('#kU'); assert G()==u
            # eigene Serie zu Ende, die Wochen-Serie liegt daneben; danach eine neue Woche: die alte wird verbucht
            tipp('#kEi'); tipp('#kE'); tipp('#kJ'); tipp('#kW'); assert G()[0]=='typ' and park()==u; tipp('#kWo'); tipp('#kU'); assert G()==u and not park(); tipp('#kEi'); assert G()[0]=='typ' and park()==u; bild('f5_typ'); n=ev('GNUI.R.n'); ev("()=>{ window.__datum=new Date(Date.now()+8*864e5).toISOString(); }"); tipp('[data-t=slasher]'); e=G(); tipp('#kWo'); assert G()[2]!=u[2] and G()[2]>0 and ev('GNUI.G.erst')==1 and park()==e and ev('GNUI.R.n')==n+1
        print('ende: alles gut')
    # atmo: Tag und Publikum je Spiel, dazu die Bilder hinter den Blättern (dritter Wert a, b oder c, gleichzeitig startbar). a: Spiel 1 bis 7 auf dem Platz, b: Einlauf aller Crews, c: Sieg, Niederlage, Ende, Teilen-Karte
    if T=='atmo':
        teil=sys.argv[3] if len(sys.argv)>3 else 'abc'; NR=0; ev=pg.evaluate; ev("()=>{ const B=__G.B,re=B.r.render; window.__aus=()=>{ B.r.render=()=>{}; }; window.__an=()=>{ B.r.render=re; }; __G.SV.tipps=__G.SV.tippsD=9; }")
        def lauf(n): ev("n=>{ __aus(); for(let i=0;i<n;i++) __G.schritt(1/60); __an(); __G.schritt(1/60); }",n)
        def shot(n): pg.wait_for_timeout(60); worte(pg,n); pg.screenshot(path=f'{O}/{n}.png')
        start="const N=GOTNEXT,C=Object.keys(N.CREWS); window.__neu=(nr,st,m)=>{ const G=N.neu(7); N.waehle(G,'slasher',GNUI.R); G.nr=nr; for(let i=0;i<nr;i++) G.erg.push([C[(i*5+2)%16],15,[8,11,13,9,12,13,17][i],1,0]); G.vor=Object.keys(N.VOR).slice(0,nr); const t=N.crew(G,{id:'karten'},2).leute[0]; if(nr>2) G.team[0]={...t}; Object.assign(G,{st:'wahl'},m||{}); localStorage.setItem('rookie2_gotnext',JSON.stringify(G)); KARH.heim(); GNUI.auf(); };"
        ev("()=>{ "+start+" }"); tipp('#zuHirsch'); T='fertig'
        if 'a' in teil:
            for i in range(7): ev("i=>{ __neu(i,'wahl',{ang:i===6?[{id:'alte'}]:[{id:'dock'},{id:'regen'}]}); }",i); tipp('#kW'); lauf(90); shot(f'a_spiel{i+1}')
            ev("()=>{ __G.sim.phase='live'; GNUI.G.m=20; GNUI.G.g=17; }"); lauf(30); shot('a_punkt')
        if 'b' in teil:
            for i,k in enumerate(ev("Object.keys(GOTNEXT.CREWS)")+['alte']): ev("([k,i])=>{ __neu(k==='alte'?6:i%6,'wahl',{ang:k==='alte'?[{id:k}]:[{id:k},{id:k==='dock'?'regen':'dock'}]}); }",[k,i]); lauf(35 if k!='alte' else 150); shot(f'b_{k}_1'); lauf(100 if k!='alte' else 330); shot(f'b_{k}_2')
        if 'c' in teil:
            karten="{st:'sieg',wer:{id:'dock'},nimm:1,zug:0,karten:[{art:'mit'},{art:'auf',id:'attack'},{art:'vor',id:'heat'}]}"
            ev("()=>__neu(1,'sieg',"+karten+")"); lauf(100); shot('c_sieg1'); ev("()=>__neu(5,'sieg',"+karten+")"); lauf(60); shot('c_sieg5'); tipp('[data-i="0"]'); lauf(5); tipp('#kW'); lauf(20); shot('c_tausch')
            ev("()=>__neu(3,'aus',{st:'aus',wer:{id:'pharao'},m:9,g:15})"); lauf(110); shot('c_aus'); tipp('#kN'); lauf(110); shot('c_ende3'); tipp('#kS'); pg.wait_for_selector('#kBild:not([hidden])'); pg.wait_for_timeout(200); shot('c_blatt'); ev("async()=>{ window.__k=await new Promise(r=>{ const i=document.getElementById('kBild'),c=document.createElement('canvas'); c.width=1080; c.height=1440; c.getContext('2d').drawImage(i,0,0); r(c.toDataURL('image/jpeg',.9)); }); }")
            import base64; sichern=lambda n:open(f'{O}/{n}.jpg','wb').write(base64.b64decode(ev('__k').split(',')[1])); sichern('c_karte3'); tipp('#kW')
            for w in('alte','champ'): ev("w=>__neu(7,'ende',{st:'ende',gebucht:0,wer:w==='alte'?{id:w}:{id:w,leute:GOTNEXT.crew(GOTNEXT.neu(3),{id:'gleis'},3).leute.map(p=>({...p,form:[0,0,0,0,0,0,0,0]})),stil:'mann'},m:21,g:17})",w); lauf(100); shot(f'c_ende7_{w}'); lauf(260); shot(f'c_ende7_{w}2')
            tipp('#kS'); pg.wait_for_selector('#kBild:not([hidden])'); ev("async()=>{ window.__k=await new Promise(r=>{ const i=document.getElementById('kBild'),c=document.createElement('canvas'); c.width=1080; c.height=1440; c.getContext('2d').drawImage(i,0,0); r(c.toDataURL('image/jpeg',.9)); }); }"); sichern('c_karte7')
    if T=='halt': # S6: App beenden zu zufälligen Zeitpunkten. Vor dem ersten Schritt (ready) beginnt der Angriff neu, da ist noch nichts passiert. Szene, Spielstand, Auswahl und Karten müssen danach gleich sein, die Zeit läuft nie zurück
        import random; random.seed(NR+1); ev=pg.evaluate; still="()=>{ __G.B.r.render=()=>{}; __G.SV.tipps=__G.SV.tippsD=9; }"
        def neu(): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); ev(still); return ev("()=>{ document.querySelector('#zuHirsch').click(); return [("+stand+")(),("+szene+")()]; }") # in einem Zug, sonst läuft die Szene auf einem langsamen Rechner schon weiter
        ev(still); tipp('#zuHirsch'); tipp('[data-t=slasher]'); stand="()=>{ const {gez,...g}=GNUI.G; return JSON.stringify(g); }"; szene="()=>JSON.stringify(SCHNAPP.packe(__G.sim))"; ende="v=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>v}); document.dispatchEvent(new Event('visibilitychange')); }"; zahl={}
        for i in range(50):
            st=ev('GNUI.G.st')
            if st=='wahl': tipp('.gnc [data-i="%d"]'%(random.randrange(len(pg.query_selector_all('.gnc [data-i]'))))); tipp('#kW') if i%4 else 0
            if ev('GNUI.G.st')=='spiel':
                for _ in range(random.randrange(20,900)):
                    if ev("()=>{ const s=__G.sim; if(__G.state!=='play') return 1; if(!s.hero.shot&&Math.random()<.05) s.press(); else if(s.hero.shot&&s.hero.shot.mp>.75) s.release(); __G.schritt(1/60); return 0; }"): break
            if i%9==8: ev("()=>{ const G=GNUI.G; G.erg.push([(G.wer||G.ang[0]).id,15,9,1,0]); G.nr=Math.min(5,G.nr+1); G.st='sieg'; G.nimm=1; G.zug=1; G.karten=[{art:'mit'},{art:'auf',id:'attack'},{art:'vor',id:'heat'}].slice(G.wer?0:1); KARH.heim(); localStorage.setItem('rookie2_gotnext',JSON.stringify(G)); GNUI.auf(); }")
            ev(ende,True); st=ev('GNUI.G.st'); lebt=st=='spiel' and ev("['play','pause'].includes(__G.state)&&__G.sim.phase!=='ready'"); a=(ev(stand),ev(szene) if lebt else ''); gebucht=ev("!!__G.sim.gebucht"); lage=ev("()=>{ const s=__G.sim,z=JSON.parse(localStorage.getItem('rookie2_szene_gn')); return [__G.state,s.phase,s.over&&(s.over.why||'?'),z&&z.k===SCHNAPP.kenn(localStorage.getItem('rookie2_gotnext'))]; }") if lebt else ''; b2=neu(); b2=(b2[0],b2[1] if lebt else ''); zahl[st]=zahl.get(st,0)+1
            if '"phase":"ready"' in a[1] or gebucht: a=(a[0],''); b2=(b2[0],'') # genau zwischen zwei Angriffen: der neue beginnt noch einmal
            if a!=b2: print('ANDERS',i,st,lage,[k for k in json.loads(a[0]) if json.loads(a[0])[k]!=json.loads(b2[0]).get(k)],'Szene',a[1]==b2[1]); j=next((j for j,(x,y) in enumerate(zip(a[1],b2[1])) if x!=y),0); print(a[1][max(0,j-160):j+60],'\n=>',b2[1][max(0,j-160):j+60]); break
            if lebt: ev("()=>{ const z=document.getElementById('einZu'); if(document.getElementById('ein').offsetParent) z.click(); }"); lauf(200)
            if st=='aus': tipp('#kN'); tipp('#kW'); tipp('[data-t=shooter]')
            if st=='sieg' and i%9!=8: tipp('[data-i="1"]'); tipp('#kW')
        print('Neu gestartet',zahl)
    if T in('spiel','serie'): # ART=klug|rechts|... Gewohnheit des Testspielers, TEST=1 schaltet die Testansicht ein
        pg.evaluate('s=>{ window.__stufe=s; }',int(os.environ.get('STUFE','0')))
        pg.evaluate('''async nr=>{ const q=async f=>await (await fetch('dev/'+f)).text(), lad=(t,r)=>{ const m={exports:{}}; new Function('module','require','process',t)(m,r,{env:{}}); return m.exports; }, W=x=>({Sim,DT,rimD,dist,hyp,clamp,rand,TEAMS});
          const D=lad((await q('bots_def.js')).replace(/if\\(require\\.main[\\s\\S]*/,''),W), B=lad(await q('labor_bots.js'),x=>x.includes('bots_def')?D:W()); __G.SV.tipps=__G.SV.tippsD=9;
          window.__log=[]; let b=null,s0=null,d0=null; window.__n=0; const alt=Sim.prototype.step; Sim.prototype.step=function(){ if(this.gn&&__G.state==='play'){ if(this.ft){ const h=this.hero; if(this.mine&&this.phase==='live'&&!h.shot&&!this.over&&this.ft.t>.5) this.press(); if(h.shot&&!h.shot.done&&h.shot.mp>=h.shot.pt) this.release(0); } else { if(s0!==this||d0!==this.def){ s0=this; d0=this.def; if(!d0) window.__n++; b=B.bot(window.__art)(!d0,{ang:{a:[]}}); } b(this); if(this.phase!=='live'&&!this.def&&!this.inp.m) this.inp={x:0,z:-1,m:.6}; } } alt.call(this); }; window.__stick=()=>__G.sim.inp;
          const r=__G.B.r,re=r.render; window.__echt=()=>{ r.render=re; }; window.__male=()=>{ r.render=re; __G.schritt(1/60); r.render=()=>{}; }; r.render=()=>{};
          const G=GOTNEXT.neu(); GOTNEXT.waehle(G,window.__typ||'slasher',GNUI.R||{}); G.nr=nr; for(const q of G.team) for(const k in q.w) q.w[k]=Math.min(90,q.w[k]+nr*5); for(const k in G.w) G.w[k]=Math.min(95,G.w[k]+nr*4); G.vor=Object.keys(GOTNEXT.VOR).slice(0,nr); if(window.__stufe) GOTNEXT.GW.stufe[nr]=window.__stufe; GOTNEXT.dran(G,{}); localStorage.setItem('rookie2_gotnext',JSON.stringify(G)); GNUI.auf(); document.getElementById('kW').click(); }''',0 if T=='serie' else NR)
        pg.evaluate("a=>{ window.__art=a; }",os.environ.get('ART','klug'))
        os.environ.get('STUFE') and print('Stufe',os.environ['STUFE'])
        if T=='serie':
            import random; random.seed(NR); pg.evaluate("()=>{ GOTNEXT.GW.schnitt=[30,32,34,36,38,40,44]; KARH.heim(); localStorage.removeItem('rookie2_gotnext'); GNUI.auf(); }"); weg=[]
            for i in range(120):
                st=pg.evaluate('GNUI.G.st'); weg.append(st)
                if st=='spiel':
                    for k in range(400):
                        r=pg.evaluate("()=>{ for(let k=0;k<240&&GNUI.G.st==='spiel';k++) __G.schritt(1/60); return [GNUI.G.st,GNUI.G.m,GNUI.G.g,GNUI.G.erg[GNUI.G.erg.length-1],__G.state]; }"); pg.wait_for_timeout(5)
                        if r[0]!='spiel': break
                    print(k,r); assert r[0]!='spiel','hängt'
                    pg.wait_for_timeout(50); continue
                worte(pg,st); K=pg.query_selector_all('#kar [data-i],#kar [data-t]')
                if K: K[random.randrange(len(K))].evaluate('b=>b.click()')
                if random.random()<.15 and pg.query_selector('#kM'): tipp('#kM'); tipp('#kZ')
                q=pg.query_selector('#kT') or pg.query_selector('#kW')
                if q: q.evaluate('b=>b.click()')
                if st=='ende': break
            print(' '.join(weg)); T='fertig'
        takt=float(os.environ.get('TAKT','3')); i=0; T0=0
        while T=='spiel' and i<int(os.environ.get('MAX','60')):
            r=pg.evaluate('''takt=>{ for(let k=0;k<takt*60;k++){ if(__G.state!=='play') return {ende:1}; const s=__G.sim; let z=null; const st=s.emit; __G.schritt(1/60); const m=s.gn&&s.gn.mem.b; if(m&&m.ruf!==window.__ruf&&m.ruf>=0&&!s.def){ window.__ruf=m.ruf; for(let j=0;j<16;j++) __G.schritt(1/60); __male(); return {ruf:1,n:window.__n,p:__G.pts+':'+__G.geg}; } window.__ruf=m?m.ruf:null; } __male(); return {n:window.__n,p:__G.pts+':'+__G.geg}; }''',takt)
            if r.get('ende'): break
            pg.wait_for_timeout(30); pg.screenshot(path=f'{O}/s{i:03}{"_ruf" if r.get("ruf") else ""}.png'); i+=1
        lauf(200); pg.evaluate('()=>{ __echt(); __G.schritt(1/60); }'); pg.wait_for_timeout(100); pg.screenshot(path=f'{O}/zende.png')
        if T=='spiel': # danach das Ende der Serie mit der besten Szene
            print('Beste Szene',pg.evaluate("()=>{ const G=GNUI.G; G.st='ende'; localStorage.setItem('rookie2_gotnext',JSON.stringify(G)); KARH.heim(); GNUI.auf(); return !!GNUI.film; }"))
            for k in range(10): pg.evaluate('()=>{ __male(); for(let i=0;i<30;i++) __G.schritt(1/60); __male(); }'); pg.screenshot(path=f'{O}/zfilm{k}.png')
        print('Ende',pg.evaluate("()=>[GNUI.G.st,GNUI.G.m,GNUI.G.g,document.getElementById('kar').innerText.slice(0,40),JSON.stringify(GNUI.G.mem&&GNUI.G.mem.b.r)]"),i,'Bilder')
    pg.wait_for_timeout(1700); print(pg.evaluate("()=>DATEN.text().split('\\n').filter(z=>/^Platzhirsch|^Fehler/.test(z)).join('\\n')"))
    if errs: print('FEHLER',errs[:5])
    b.close()
