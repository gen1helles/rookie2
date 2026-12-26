# Eigene Sachen zu Hause (Sammlungen, Extras, Outfits) in 3D: test_sachen.py Ordner [orte|autos|kleid|ankunft] [Kennungen, z. B. games,plueschi oder alle]. Regale voll, damit man sieht, ob etwas davor steht. ZUSTAND=Datei merkt sich den Stand.
# ankunft: Ablauf vor Pokal, Weihnachten und Playoffs (läuft, überspringen, Zurück, neu laden, ohne 3D). NUR=wg,loft grenzt die Wohnungen ein, AUTO=limo, BREITE, HOEHE, BLATT (Höhe des Blatts), DREH=.4 (Kamera gedreht), T=3.2 (Zeitpunkt), UHR=12:30. Alles zusammen auf blatt.jpg.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from PIL import Image
E=os.environ.get; D=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else 'orte'; WAS=sys.argv[3] if len(sys.argv)>3 else 'alle'; os.makedirs(D,exist_ok=True); BR,HO,BL=int(E('BREITE','412')),int(E('HOEHE','860')),int(E('BLATT','150')); Z0=E('ZUSTAND')
if Z0 and os.path.exists(Z0): K0=json.load(open(Z0))
else:
    K0=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','6','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte','PLATZ':'0'},capture_output=True,text=True).stdout)['nba:mitte']
    if Z0: json.dump(K0,open(Z0,'w'))
FERTIG="""async([t,d])=>{ const t0=performance.now(); while(!(HEIM.fertig&&document.getElementById('haus').classList.contains('d3'))){ __G.schritt(.03); if(performance.now()-t0>30000) return null; await new Promise(f=>setTimeout(f,0)); } const ms=Math.round(performance.now()-t0); HEIM.setz(t); for(let i=0;i<8;i++) __G.schritt(.04); const I=__G.B.r.info; return [ms,I.render.calls,Math.round(I.render.triangles/1000)]; }"""
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1.5,init='window.__heim=1;'); ev=pg.evaluate; pg.add_style_tag(content='#hausB{transition:none!important}'); ev("d=>{window.__datum=d}",'2026-07-10T'+E('UHR','15:30')); L=[]
    KL=ev("KARRIERE.gd.EXTRA.map(s=>s[0]).filter(i=>i!=='yacht'&&i!=='jet')"); ex=KL if WAS=='alle' else WAS.split(',')
    def stand(w,a,extra,kl={}):
        K=json.loads(json.dumps(K0)); B=K['besitz']; B.update(wohnen=['wg',w],auto=['rost',a],extra=list(extra)); B['an'].update(wohnen=w,auto=a,**kl); S=K['chronik']['saisons']; S+=[{} for _ in range(5-len(S))]
        for q in S[:5]: q['titel']=1
        return K
    def zeig(n,K):
        ev("()=>{ const f=KARRIERE.ruhm.pokale; if(!f.voll){ KARRIERE.ruhm.pokale=K=>({...f(K),mvp:1,fmvp:1,as:1,roy:1,top:1,dpoy:1,drei:1,pokal:1}); KARRIERE.ruhm.pokale.voll=1; } }")
        ev("([K,h])=>KARH.zeige(`<h2>Zuhause</h2><div style=\"height:${h}px\"></div>`,0,ZUHAUSE.bild(K))",[K,BL]); r=ev(FERTIG,[float(E('T','3.2')),0]); assert r,('nicht fertig',n,errs); print(n,*r)
        if E('DREH'): pg.mouse.move(200,200); pg.mouse.down(); pg.mouse.move(200-float(E('DREH'))/.006,200,steps=4); ev("()=>{for(let i=0;i<20;i++)__G.schritt(.03)}")
        pg.wait_for_timeout(60); pg.screenshot(path=f'{D}/{n}.jpg',type='jpeg',quality=88); pg.mouse.up(); L.append(f'{D}/{n}.jpg')
    W=E('NUR','wg,wohnung,loft,villa,meer,anwesen').split(',')
    if TEIL=='orte':
        for w in W: zeig('o_'+w,stand(w,E('AUTO','flitzer'),ex))
    if TEIL=='autos':
        for a in ev("KARRIERE.gd.AUTO.map(s=>s[0])") if WAS=='alle' else ex: zeig('a_'+a,stand(W[0] if E('NUR') else 'wohnung',a,['hund']))
    if TEIL=='kleid':
        for i in range(1,7): zeig(f'k_{i}',stand(W[(i-1)%len(W)],'flitzer',[],{'outfit':f'out{i}','kopf':f'kopf{min(i,5)}','kette':f'ket{(i-1)%3+1}'}))
    if TEIL=='ankunft':
        PO=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','3','spaet','schnell'],env={**os.environ,'STAND':'po'},capture_output=True,text=True).stdout)['po']; H=lambda: ev("[(document.querySelector('#kar h2')||{}).innerText||'',KAR.K&&KAR.K.phase,HEIM.da,document.querySelectorAll('.ank').length]")
        def auf(top=None,s=None,an=1): # Bildschirm vor dem Spiel, dann Tip-Off
            K=stand('wohnung','opa',['hund'],{'outfit':'out4','kopf':'kopf3'}); K['chronik']=json.loads(json.dumps(K0['chronik']))
            if s is not None: a=K['besitz']; K=json.loads(json.dumps(PO)); K['besitz'].update(a); K['liga']['po']['ich'].update(s=s,n=0)
            else: L_=K['liga']; L_['nr']=8; L_['plan'][8]['top']=top; K['phase']='nba'
            K['liga']['wahl']=0; K['szenen']=[]; K['meld']=[]; ev("K=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',K); }",json.dumps(K)); neu(an); return H()
        def neu(an=1): pg.reload(); pg.wait_for_function("!!(window.__G&&window.KAR)",timeout=60000); pg.add_style_tag(content='#hausB{transition:none!important}'); ev("a=>{ window.__ankunft=a; let v=performance.now(); setInterval(()=>{ const n=performance.now(); if(__G.state!=='play') __G.schritt(Math.min(.1,(n-v)/1000)); v=n; },30); }",an); pg.click('#kLos'); pg.wait_for_timeout(400)
        def los():
            if H()[1]=='pokal': pg.click('#kW'); pg.wait_for_timeout(400)
            pg.click('#kW'); pg.wait_for_timeout(150); return H()
        def bild(n): pg.screenshot(path=f'{D}/{n}.jpg',type='jpeg',quality=88); L.append(f'{D}/{n}.jpg')
        def warte(): pg.wait_for_function("!document.querySelector('.ank')",timeout=30000); return H()
        for n,a in(('fest',('Weihnachten',)),('pokal',('Pokalfinale',)),('po',(None,0))):
            v=auf(*a); w=los(); assert w[3]==1 and w[1]=='spiel',(n,v,w); print(n,v[0],'->',w,flush=True); pg.wait_for_timeout(1500); bild(n+'_1'); z=warte(); assert z[1]=='spiel' and ev("!!KAR.K.spiel"),z; bild(n+'_2')
        for n,a in(('Alltag',(None,)),('Topspiel',('Topspiel',)),('zweites Playoff-Spiel',(None,1))): auf(*a); w=los(); assert w[3]==0 and w[1]=='spiel',(n,w)
        auf('Weihnachten'); los(); pg.click('#kW'); pg.wait_for_timeout(100); assert H()[3]==0 and H()[1]=='spiel','Überspringen'; auf('Weihnachten'); los(); pg.wait_for_timeout(600); pg.mouse.click(200,300); pg.wait_for_timeout(100); assert H()[3]==0,'Antippen'
        auf('Weihnachten'); los(); neu(); assert H()[1]=='spiel' and H()[3]==0,('neu geladen',H()); auf('Weihnachten'); los(); ev("()=>KAR.heim()"); pg.wait_for_timeout(4500); assert not ev("document.getElementById('kar').checkVisibility()"),'läuft im Hauptmenü weiter'; auf('Weihnachten',None,0); assert los()[3]==0
    B=[Image.open(f) for f in L]; w,h=B[0].size; n=min(len(B),4 if len(B)>6 else 3); S=Image.new('RGB',(n*w,-(-len(B)//n)*h))
    for i,q in enumerate(B): S.paste(q,(i%n*w,i//n*h))
    S.thumbnail((2000,2600)); S.save(f'{D}/blatt.jpg',quality=88); print('Fehler:',errs or 'keine'); b.close()
