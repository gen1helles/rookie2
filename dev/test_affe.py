# Affentest: tippt sich mit echten Berührungen wahllos durch ganze Karrieren, auch schnell und doppelt, mit Zurück-Geste, App-Wechsel, Neuladen und Absturz an beliebiger Stelle. Angriffe sind teils gespielt, teils gewürfelt.
# Prüft nach jedem Schritt: keine Fehler, kein undefined oder NaN, jeder Knopf erreichbar, nichts verloren, Punkte = Treffer, es geht voran.
# WECHSEL=.05 davor: geht die Datei der Reihe nach durch und wechselt nach etwa 20 Schritten (für alte Spielstände, siehe dev/alte_staende.sh).
# HEIM=1 davor: baut auch das Zuhause in 3D auf und zeigt die Ankunft vor großen Spielen.
# RAFFER=1 davor: mit echtem Zeitraffer und Blitzszenen, sonst wird er übersprungen.
# Aufruf: test_affe.py [Sekunden] [Zufallszahl] [Datei mit Spielständen aus nba_test.js STAND=...]. Ohne Datei beginnt er mit leerem Speicher. Mehrere gleichzeitig: je eigener PORT.
import os,sys,json,time,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from test_karriere import SPIELEN
from test_klick import SPIEL
DAUER=float(sys.argv[1]) if len(sys.argv)>1 else 100; SEED=int(sys.argv[2]) if len(sys.argv)>2 else 1; random.seed(SEED)
W=float(os.environ.get('WECHSEL') or 0); ST=list(json.load(open(sys.argv[3])).items()) if len(sys.argv)>3 else [('neu',None)]
WEG="v=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>v}); document.dispatchEvent(new Event('visibilitychange')); }"
WURF="n=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<n&&__G.state==='play';i++){ const s=__G.sim,h=s.hero; if(s.wett&&!s.over){ if(!h.shot) s.press(); else if(!h.shot.done&&h.shot.mp>.8) s.release(); } __G.schritt(1/60); } __G.B.r.render=r; }"
# Was gerade zu sehen und zu tippen ist, dazu alles, was nicht stimmt
LAGE="""()=>{ const K=KAR.K,E=[],da=e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true}); for(const t of document.body.innerText.split('\\n')) if(/undefined|NaN|\\[object|Infinity|\\bnull\\b(?! )/.test(t)) E.push('Text: '+t.slice(0,90));
 const auf=['heim','auf','start','ein','stats','fazit','kar','inst'].filter(i=>!document.getElementById(i).hidden); if(__G.state!=='play'&&!auf.length&&!AUFTRITT.da) E.push('leerer Bildschirm, Zustand '+__G.state); if(auf.length>1&&!auf.includes('inst')&&!auf.includes('ein')) E.push('zwei Bildschirme: '+auf);
 if(K){ const such=(o,w,t)=>{ for(const k in o){ const v=o[k]; if(typeof v==='number'&&!isFinite(v)) E.push('Zahl: '+w+'.'+k+' = '+v); else if(v&&typeof v==='object'&&t<9) such(v,w+'.'+k,t+1); } }; such(K,'K',0); const b=q=>{ if(q&&q.pkt!=null&&q.t!=null&&q.pkt!==2*q.t+q.t3+q.ft) E.push('Punkte: '+JSON.stringify(q)); }; if(K.spiel){ b(K.spiel.box); if(K.spiel.box.pkt>K.spiel.m) E.push('mehr Punkte als das Team'); } (K.spiele||[]).forEach(s=>b(s.box)); if(K.geld<0) E.push('Geld '+K.geld); }
 for(const e of document.querySelectorAll('[data-affe]')) delete e.dataset.affe; const L=[]; for(const e of document.querySelectorAll('button,summary,[data-i]')) if(!e.disabled&&da(e)&&!['kJa','spS','spL','spD','instL'].includes(e.id)&&!/^(Laden|Speichern|Teilen|Datei|Sichern)/.test(e.innerText)){ const f=e.classList.contains('gross')||e.closest('.wahlk,#wK,.ziele,.angeb')||e.dataset.i!=null; e.dataset.affe=L.length; L.push([f?1:0,(e.id||e.value||'')+' '+e.innerText.replace(/\\n/g,' ').slice(0,30)]); }
 if(AUFTRITT.da&&!auf.includes('ein')){ L.length=0; for(const e of document.querySelectorAll('[data-affe]')) delete e.dataset.affe; document.getElementById('auftritt').dataset.affe=0; L.push([1,'auftritt']); } if(HINWEIS.da){ if(HINWEIS.da!=='hirsch'&&(!K||kar.hidden)||!HINWEIS.LISTE.find(h=>h.id===HINWEIS.da)) E.push('Hinweis ohne Karriere'); L.length=0; for(const e of document.querySelectorAll('[data-affe]')) if(e.closest('#info')) e.dataset.affe='i'+L.length,L.push([1,'hinweis '+HINWEIS.da+' '+e.innerText]); else delete e.dataset.affe; for(const e of document.querySelectorAll('[data-affe]')) e.dataset.affe=e.dataset.affe.slice(1); } const S=K&&K.spiel,Q=K&&K.liga; return {E,L,auf,play:__G.state==='play',ph:K&&K.phase,was:K?[K.phase,Q&&Q.jahr,Q&&Q.nr,K.nr,Q&&Q.po&&Q.po.runde,K.spiele&&K.spiele.length,K.szenen&&K.szenen.length,!!K.echo,S&&[S.phase,S.k,S.ab,S.m,S.g],Q&&Q.tu&&[Q.tu.st,Q.tu.nr,Q.tu.m,Q.tu.g],document.getElementById('kar').innerText.length,__G.pts,__G.geg,Math.round(__G.sim.t)].join():'-'+[__G.pts,__G.geg,Math.round(__G.sim.t)]}; }"""
STAND="()=>{ const K=KAR.K; if(!K) return null; const S=K.spiel,Q=K.liga; return [K.phase==='abEnde'?0:K.nr,Q&&Q.jahr,Q&&Q.nr,(K.spiele||[]).length,K.geld,S&&[S.m,S.g,S.k,S.box],Q&&Q.tu&&[Q.tu.st,Q.tu.m,Q.tu.g]]; }"
PUNKT="i=>{ const e=document.querySelector('[data-affe=\"'+i+'\"]'); if(!e||!e.isConnected) return null; for(const block of['nearest','center']){ e.scrollIntoView({block}); const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,o=document.elementFromPoint(x,y),da=!!o&&(e===o||e.contains(o)||o.contains(e)); if(da||block==='center') return [x,y,da,o&&o.outerHTML.slice(0,90)+' '+[x,y]]; } }"
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,errs=open_page(p,412,860,1,init='window.__finger=60;window.__neu=1;window.__auftritt=1;window.__info=1;'+('window.__raffer=1;' if os.environ.get('RAFFER') else '')+('window.__heim=1;window.__ankunft=1;setInterval(()=>{ if(window.__G&&__G.state!=="play") __G.schritt(.03); },60);' if os.environ.get('HEIM') else '')); pg.set_default_timeout(15000); ev=pg.evaluate; ende=time.time()+DAUER; Z=dict(tipp=0,doppelt=0,zurueck=0,weg=0,neu=0,absturz=0,spiele=0,karrieren=0); spur=[]; bildschirme=set(); knoepfe=set()
    def laden(): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); ev("()=>{ __G.B.r.render=()=>{}; }")
    def aus(warum): pg.screenshot(path='/tmp/affe_%d.png'%SEED); open('/tmp/affe_%d.json'%SEED,'w').write(ev("()=>JSON.stringify(KAR.K)") or ''); raise SystemExit('FEHLER (Zufallszahl %d): %s\n  Fehler %s\n  Weg %s'%(SEED,warum,errs,' > '.join(spur[-14:])))
    def beginn():
        n,K=ST[beginn.i%len(ST)] if W else random.choice(ST); beginn.i+=1; ev("k=>{ KAR.heim(); localStorage.clear(); if(k) localStorage.setItem('rookie2_karriere',k); }",json.dumps(K) if K else None); laden(); Z['karrieren']+=1; spur[:]=[n]
        if K and [ev('KAR.K.spieler.name'),ev('(KAR.K.spiele||[]).length')]!=[K['spieler']['name'],len(K.get('spiele') or [])]: aus('alter Stand nicht geladen')
    beginn.i=SEED*7919; beginn(); alt=None; tot=0; maxj=0
    while time.time()<ende:
        l=ev(LAGE); bildschirme.add(l['ph'] or '-')
        if l['E'] or errs: aus(l['E'])
        if l['was']!=alt: alt=l['was']; tot=0; pg.wait_for_timeout(62)
        else: tot+=1
        if tot>150: aus('kommt nicht voran: '+alt+str(l['L']))
        if l['ph'] in ('legende','keins','schluss') and random.random()<.05 or len(ST)>1 and random.random()<(W or .003): beginn(); alt=None; continue
        z=random.random()
        if z<.012: # Neuladen: nichts geht verloren
            v=ev(STAND); spur.append('NEU'); laden(); n=ev(STAND); Z['neu']+=1
            if v!=n: aus('Neuladen verliert etwas: %s / %s'%(v,n))
        elif z<.02: ev("()=>{ Storage.prototype.setItem=()=>{}; }"); spur.append('ABSTURZ'); laden(); Z['absturz']+=1
        elif z<.035: spur.append('ZURÜCK'); pg.go_back() if ev("!!(history.state&&history.state.rookie)") else None; pg.wait_for_timeout(15); Z['zurueck']+=1; assert 'index.html' in pg.url
        elif z<.045: ev(WEG,True); pg.wait_for_timeout(15); ev(WEG,False); spur.append('WEG'); Z['weg']+=1
        elif l['play'] and not l['auf'] and random.random()<.9:
            if l['ph']=='spiel' and random.random()<.6 and not ev("document.getElementById('kar').hidden===false"): ev('()=>SPIEL.pauseFeld()'); ev(SPIEL,random.choice((.4,.55,.7))); ev('()=>KARH.sichern()'); spur.append('gewürfelt'); Z['spiele']+=1
            elif l['ph']=='dreier': ev(WURF,random.randint(30,1500)); spur.append('dreier')
            else: ev(SPIELEN,random.choice((3,20,90,250,250,250,2500))); spur.append('gespielt')
            pg.wait_for_timeout(random.choice((0,0,230)))
        elif l['L']:
            L=[i for i,x in enumerate(l['L']) if x[0]] if random.random()<.62 else []
            i=random.choice(L or range(len(l['L']))); q=ev(PUNKT,i); name=l['L'][i][1].strip()
            if not q: continue
            if not q[2] and not l['play']: aus('Knopf verdeckt: %s von %s'%(name,q[3]))
            if name.startswith('kOk') and random.random()<.7: pg.fill('#kName','Affe')
            spur.append((l['ph'] or '-')+':'+name); knoepfe.add((l['ph'],name.split(' ')[0])); pg.mouse.click(q[0],q[1]); Z['tipp']+=1
            if random.random()<.3:
                for _ in range(random.choice((1,1,2,4))): pg.mouse.click(q[0],q[1])
                spur[-1]+=' ×2'; Z['doppelt']+=1
        maxj=max(maxj,ev("KAR.K&&KAR.K.liga?KAR.K.liga.jahr:0"))
    print('gut',Z,'bis Jahr',maxj,'Phasen',' '.join(sorted(bildschirme)),'Knöpfe',len(knoepfe),errs); b.close()
