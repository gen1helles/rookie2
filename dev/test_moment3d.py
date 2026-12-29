# Große Momente der Story in 3D (momente.js). Aufruf: test_moment3d.py Ordner [Anfang der Namen, mit Komma | wechsel | langsam]. Achtung: Die Bilder zeigen Szenen (Spoiler).
# Alle Motive in allen Varianten: ein Bild vom Anfang der Kamerafahrt (mit FAHRT=1), eins vom Ende, dazu Bauzeit und Zeichenaufrufe. BREITE, HOEHE, BLATT (Höhe des Blatts in px), ZUSTAND=Datei hebt die Spielstände auf.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1]; NUR=sys.argv[2] if len(sys.argv)>2 else ''; os.makedirs(D,exist_ok=True); M=os.environ.get('ZUSTAND')
BR,HO,BL=(int(os.environ.get(k,v)) for k,v in(('BREITE','412'),('HOEHE','860'),('BLATT','300')))
if M and os.path.exists(M): ST=json.load(open(M))
else:
    ST={}
    for w,j,s in(('nba:mitte','6','spaet'),('legende','25','frueh')): ST.update(json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel',j,s,'schnell'],env={**os.environ,'STAND':w,'ALTER':'36'},capture_output=True,text=True).stdout))
    if M: json.dump(ST,open(M,'w'))
def kopie(k): return json.loads(json.dumps(ST[k]))
def college(): K=kopie('nba:mitte'); K['liga']=None; del K['besitz']; return K
def ende(art,redner='milo',**w): K=kopie('legende'); K['ende'].update(art=art,redner=redner,**w); return K
# Name: (Motiv, Zusatz, Spielstand)
F={'abend':('abend',None,college),'platz_leiter':('freiplatz','leiter',college),'platz_allein':('freiplatz','allein',college),'platz_ohne':('freiplatz',None,lambda:kopie('nba:mitte')),'draft':('draft',None,college),'draft_neu':('draft','neu',college),'hand':('handschlag',None,college),'hand_nba':('handschlag',None,lambda:kopie('nba:mitte')),'duell':('duell',None,lambda:kopie('nba:mitte')),
 'feier_sieg':('feier','sieg',lambda:kopie('nba:mitte')),'feier_pokal':('feier',None,college),'aus':('aus',None,lambda:kopie('nba:mitte')),'halle':('halle','',lambda:kopie('nba:mitte')),'halle_finale':('halle','finale',lambda:kopie('nba:mitte')),'koffer':('koffer','team',lambda:kopie('nba:mitte')),'heimkehr':('heimkehr',None,lambda:kopie('nba:mitte')),'heimkehr_dach':('heimkehr',None,'dach')}
for o in('titel','mvp','fmvp','as','roy','top','dpoy','drei','pokal'): F['tr_'+o]=('trophaee',o,lambda:kopie('nba:mitte'))
for o in('gips','spaet',''): F['kind_'+(o or 'tag')]=('platzkind',o,lambda:kopie('legende'))
def an(j=0,po=0,top=None,**w):
    K=kopie('nba:mitte'); L=K['liga']; L['jahr']=j; K['besitz']['an'].update(w)
    if po: L['po']={**(L.get('po') or {}),'runde':po}
    else: L['po']=None; L['nr']=3; L['plan'][3]['top']=top
    return K
for n,q in {'pokal':dict(j=0,top='Pokalfinale'),'tag':dict(j=2,top='Pokalfinale',auto='monster',outfit='out4',kopf='kopf3'),'fest':dict(top='Weihnachten',auto='opa',outfit='out5'),'po':dict(j=2,po=1,auto='hyper',outfit='out2',kette='ket3'),'finale':dict(po=4,auto='bus',outfit='out6',kopf='kopf5')}.items(): F['ankunft_'+n]=('ankunft','team',functools.partial(an,**q))
for i,a in enumerate(('unsterblich','hof','verein','liebling','platz','profi')):
    F['rede_'+a]=('rede',None,functools.partial(ende,a,('milo','coach','gus','schuetzling')[i%4])); F['legende_'+a]=('legende',None,functools.partial(ende,a)); F['g_rede_'+a]=('rede',None,functools.partial(ende,a,gipfel=1)); F['g_legende_'+a]=('legende',None,functools.partial(ende,a,gipfel=1))
FERTIG="""async()=>{ const t0=performance.now(); HEIM.lang=0; while(!(HEIM.fertig&&document.getElementById('haus').classList.contains('d3'))){ __G.schritt(.001); if(performance.now()-t0>(HEIM.da||document.getElementById('haus').classList.contains('wart')?25000:1500)) return null; await new Promise(f=>setTimeout(f,0)); } const ms=Math.round(performance.now()-t0),i=__G.B.r.info; return [ms,Math.round(HEIM.lang),i.render.calls,Math.round(i.render.triangles/1000),i.memory.textures,i.memory.geometries]; }"""
LAUF="t=>{ const R=__G.B.r,f=R.render; R.render=()=>{}; for(let i=0;i<t*20;i++) __G.schritt(.05); R.render=f; __G.schritt(.01); }" # nur das letzte Bild wird gezeichnet
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1.5,init='window.__heim=1;'); pg.set_default_timeout(8000); ev=pg.evaluate; pg.add_style_tag(content='#hausB{transition:none!important}#haus canvas.alt{display:none}')
    def bild(n): pg.wait_for_timeout(450); pg.screenshot(path=f'{D}/{n}.jpg',type='jpeg',quality=85)
    def lade(n):
        m,o,k=F[n]; K=k() if callable(k) else kopie('nba:mitte')
        if k=='dach': K['trikots']={**(K.get('trikots') or {}),K['liga']['team']:{'num':K['spieler']['num'],'j':3}}
        if o=='team': o=K['liga']['milo']['team']
        ev("([K,m,o,h])=>KARH.zeige(`<h2>Titel</h2><div style=\"height:${h}px\"></div>`,0,BILDER.bild(m,K,o==null?undefined:o))",[K,m,o,BL-60])
    if NUR=='wechsel': # Zuhause -> Moment -> Zuhause -> Moment: nie die Zeichnung, der Speicher wächst nicht
        K=kopie('nba:mitte'); S=[]
        for r in range(3):
            for n in('haus','duell','feier_pokal','rede_hof','koffer'):
                if n=='haus': ev("K=>KARH.zeige('<h2>Zuhause</h2>',0,ZUHAUSE.bild(K))",K)
                else: lade(n)
                assert not ev("(()=>{ const e=document.getElementById('hausB'); return e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!document.getElementById('haus').matches('.wart,.d3'); })()"),('Zeichnung sichtbar',n); q=ev(FERTIG); assert q,('nicht fertig',n,errs); ev(LAUF,.5)
            S.append(q[4:]); print('Texturen, Geometrien',q[4:])
        assert S[2][1]-S[1][1]<30 and S[2][0]-S[1][0]<8,('Speicher wächst',S)
    elif NUR=='langsam': # nicht flüssig: Stufe für Stufe leichter, dann die Zeichnung. Zuhause bleibt davon unberührt
        lade('duell'); assert ev(FERTIG); ev("()=>{ for(const d of[.06,.05,.045,.042]) for(let k=0;k<130;k++) HEIM.bild(d); __G.schritt(.02); }"); assert not ev("HEIM.da"),'3D läuft weiter'; bild('l_zeichnung'); lade('feier_sieg'); ev("__G.schritt(.02)"); assert not ev("HEIM.da"); ev("K=>KARH.zeige('<h2>Zuhause</h2>',0,ZUHAUSE.bild(K))",kopie('nba:mitte')); assert ev(FERTIG),'Zuhause geht nicht mehr'; bild('l_zuhause'); print(ev("JSON.stringify(__G.SV.heim)"))
    else:
        for n in F:
            if NUR and not n.startswith(tuple(NUR.split(','))): continue
            z=len(errs); lade(n); q=ev(FERTIG); print(n,*(q or ['NICHT FERTIG']),errs[z:] or '',flush=True)
            if not q: continue
            if os.environ.get('FAHRT'): ev(LAUF,.4); bild(n+'_0')
            ev(LAUF,float(os.environ.get('T','6'))); bild(n)
        print('Spalten: ms bis fertig, längstes Stück am Aufbau, Zeichenaufrufe, Tsd. Dreiecke, Texturen, Geometrien')
    print('Fehler:',errs or 'keine'); b.close()
