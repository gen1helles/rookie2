# Andere Karrierestarts und Familie im Browser (zeigt Szenen, Spoiler): python3 dev/test_starts.py Ordner [strasse|comeback|szenen|familie]. ZUSTAND=Datei hebt die Spielstände auf, BREITE, HOEHE, HEIM=1 zeigt 3D, eigener PORT je Teil
import json,os,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from test_karriere import *
D=sys.argv[1]; TEIL=sys.argv[2] if len(sys.argv)>2 else ''; BR=int(os.environ.get('BREITE','412')); HO=int(os.environ.get('HOEHE','860')); os.makedirs(D,exist_ok=True); MERK=os.environ.get('ZUSTAND')
WURF="n=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<n&&__G.state==='play';i++){ const s=__G.sim,h=s.hero; if(s.wett&&!s.over){ if(!h.shot) s.press(); else if(!h.shot.done&&h.shot.mp>.8) s.release(); } __G.schritt(1/60); } __G.B.r.render=r; }"
if MERK and os.path.exists(MERK): ST=json.load(open(MERK))
else:
    ST={}; Q=[('legende','25','frueh',{'ENDE':'.3'}),('nba:mitte','2','strasse',{}),('nba:mitte','2','comeback',{})]
    P=[(w,j,subprocess.Popen(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','gut',a,w,'schnell'],env={**os.environ,'STAND':j,**e},stdout=subprocess.PIPE,text=True)) for j,a,w,e in Q]
    for w,j,p in P: ST[j if j=='legende' else w]=json.loads(p.communicate()[0])[j]
    if MERK: json.dump(ST,open(MERK,'w'))
kopie=lambda k:json.loads(json.dumps(ST[k]))
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1); pg.set_default_timeout(8000); nr=0; ev=pg.evaluate; ph=lambda: ev('KAR.K.phase'); Q=lambda: ev('KAR.K.probe')
    def bild(n,grenze=20):
        global nr
        nr+=1; worte(pg,n,grenze); ev("()=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<50;i++) __G.schritt(1/60); __G.B.r.render=r; __G.schritt(1/60); }")
        if os.environ.get('HEIM'): pg.wait_for_timeout(2500)
        pg.screenshot(path='%s/%s%02d_%s.png'%(D,TEIL[:2],nr,n)); t=pg.inner_text('body'); assert 'undefined' not in t and 'NaN' not in t,(n,t)
        q=ev("()=>{ const k=document.getElementById('kar'); return [k.scrollWidth-k.clientWidth,k.scrollHeight-k.clientHeight]; }"); assert q[0]<=1,('zu breit',n,q); q[1]>2 and print('rollt',n,q[1]); assert not errs,(n,errs)
    def neu(): pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000)
    def lade(*K): ev("k=>{ KAR.heim(); localStorage.clear(); k.forEach((q,i)=>q&&localStorage.setItem('rookie2_karriere'+(i?'_'+(i+1):''),JSON.stringify(q))); }",list(K)); neu()
    def szenen(n): # eine ganze Szene durchklicken, letzte Zeile als Bild
        i=0
        while ph()=='szene':
            s=ev('KAR.K.szenen[0]||(KAR.K.echo&&KAR.K.echo.id)'); e=ev('!!KAR.K.echo')
            while ph()=='szene' and pg.query_selector('#rS #kW') and ev("KAR.K.echo?KAR.K.echo.text.length>document.querySelectorAll('#rL>*').length:KARRIERE.szene(KAR.K).text.length>document.querySelectorAll('#rL>*').length"): pg.click('#kW')
            bild('%s_%s%s'%(n,s,'_echo' if e else ''),99); w=pg.query_selector_all('#kar [data-i]'); (w[i%len(w)].click() if w else pg.click('#kW')); i+=1
    def anfang(art): # aus dem Menü mit einer alten Karriere auf Platz 1 eine neue auf Platz 2
        lade(kopie('legende')); pg.click('[data-p="1"]'); pg.click('#kLos'); pg.fill('#kName','Test'); pg.click('#kOk'); assert pg.query_selector('#sW')
        for a in ('','strasse','comeback'): pg.click('#sW button[value="%s"]'%a); bild('wahl_'+(a or 'college'))
        pg.click('#kZ'); assert pg.input_value('#kName')=='Test'; pg.click('#kOk'); assert pg.get_attribute('#sW button[aria-pressed=true]','value')=='strasse'; pg.click('#sW button[value="%s"]'%art); pg.click('#kW'); assert ev('KAR.K.her||""')==art,ev('KAR.K.her')
    if TEIL in ('','strasse'):
        lade(); ev("localStorage.setItem('rookie2_v1',localStorage.getItem('rookie2_v1')||'{}')"); pg.click('#kLos'); pg.fill('#kName','Test'); pg.click('#kOk'); assert not pg.query_selector('#sW') and ev('!KAR.K.her&&KAR.K.phase')=='szene' # allererste Karriere: keine Auswahl
        anfang(''); assert ph()=='szene' and ev('!KAR.K.probe')
        anfang('strasse'); szenen('a'); assert ph()=='probe'
        for r in range(3):
            assert Q()['nr']==r and Q()['st']=='karte'; bild('karte%d'%r); pg.click('#kW'); assert ev('__G.state')=='play'; ev(SPIELEN,150); bild('spiel%d'%r,99); v=Q()
            if r==0: # mitten im Angriff schließen
                a=ev(SZENE); neu(); assert Q()==v; bild('menue',40); pg.click('#kLos'); assert ev('__G.state')=='play'; v['offen'] and (lambda n: n==a or sys.exit('andere Szene %s %s'%(a,n)))(ev(SZENE))
            ev(SPIELEN,60000); pg.wait_for_timeout(300); assert Q()['st']=='ergebnis',Q(); print('Spiel',r+1,Q()['erg'][-1]); bild('ergebnis%d'%r); neu(); pg.click('#kLos'); assert Q()['st']=='ergebnis'; pg.click('#kW'); szenen('n%d'%r)
        assert ph()=='ende'; bild('ende'); neu(); bild('menue_ende',40); pg.click('#kLos'); pg.click('#kW'); assert ev('KAR.K.liga.jahr')==1; szenen('nba'); bild('vorsaison',40)
    if TEIL in ('','comeback'):
        anfang('comeback'); szenen('a'); assert ph()=='probe'; bild('karte'); neu(); bild('menue',40); pg.click('#kLos'); pg.click('#kW'); assert ev('__G.state')=='play'; ev(WURF,600); bild('wurf',99); v=Q(); neu(); assert Q()==v; pg.click('#kLos'); assert ev('__G.state')=='play' and ev('__G.pts')==v['stand']
        ev(WURF,8000); pg.wait_for_timeout(300); print('Punkte',Q()['n'],'Vertrauen',ev('KAR.K.nba.coach')); szenen('e'); assert ph()=='ende'; bild('ende'); pg.click('#kW'); assert ev('KAR.K.liga.alter')==27; szenen('nba'); bild('vorsaison',40)
        # Schließen und eine andere Version: Es zählt, was drin war
        K=ev('KAR.K'); K.update(liga=None,phase='probe',szenen=[],probe={'art':'wurf','st':'an','stand':9}); K.pop('liga'); K.pop('chronik'); lade(K); pg.click('#kLos'); assert Q()['n']==9 and ph()=='szene'
    if TEIL in ('','szenen'): # jede Fassung einmal, als Freund, Feind und mit Vorgänger
        for h,I in (('strasse',['s_brief','s_ruf','s_netz','n_ankunft','n_coach','n_brief']),('comeback',['c_vertrag','n_ankunft','n_coach','n_milo1','n_vorDuell','n_jahr2','n_brief','a_weg'])):
            for m in (20,-20):
                K=kopie(h); K['milo']=m; K['szenen']=I[:]; K['phase']='szene'; K['echo']=None
                if m<0: K['erbe']={'id':'x','name':'Opa','look':{'num':'9','skin':0xc98658,'hair':'afro','hairCol':0,'shoe':0},'art':'hof','punkte':120,'jersey':1,'shorts':1,'numCol':'#fff'}
                lade(K); pg.click('#kLos')
                for s in I: # nur bis zur letzten eigenen Szene
                    if ph()!='szene' or ev('KAR.K.szenen[0]')!=s: break
                    while pg.query_selector('#rS #kW') and ev("KARRIERE.szene(KAR.K).text.length>document.querySelectorAll('#rL>*').length"): pg.click('#kW')
                    bild('%s_%s_%d'%(h[:1],s,m),99); w=pg.query_selector_all('#kar [data-i]'); (w[(m>0)%len(w)].click() if w else pg.click('#kW'))
                    if ev('!!KAR.K.echo'):
                        while pg.query_selector('#rS #kW') and ev("KAR.K.echo.text.length>document.querySelectorAll('#rL>*').length"): pg.click('#kW')
                        pg.click('#kW')
                else: continue
                assert s==I[-1] or ph()=='szene',(h,s,ph())
    if TEIL in ('','familie'):
        K=kopie('legende'); lade(K); pg.click('#kLos'); bild('legende',30); pg.click('[data-s=f]'); bild('familie1'); pg.click('#kW'); pg.click('#kW'); pg.click('#kOk'); assert pg.get_attribute('#sW button[aria-pressed=true]','value')=='strasse'; bild('wahl'); pg.click('#kW'); f=ev('KAR.K.fam'); assert len(f)==1 and f[0]['punkte']==K['ende']['punkte'] and ev('KAR.K.erbe.name')==K['spieler']['name'] and ev('KAR.K.platz.stufe')==K['platz']['stufe'],f
        N=kopie('strasse'); N['fam']=[{**f[0],'id':str(i),'name':n,'her':h,'punkte':q} for i,(n,h,q) in enumerate((('Alexandria-Marie','',402),('Bo','comeback',88),('Chris','strasse',140)))]; N['erbe']=ev('KAR.K.erbe'); lade(N); ev("()=>{}"); pg.click('#kLos')
        ev("NBAUI.seiteVitrine(KAR.K,()=>{})"); bild('vitrine',30); pg.click('#kTabs button[value=fam]'); bild('familie4'); pg.click('#kTabs button[value=ich]'); assert pg.query_selector('#kTabs button[value=ich][aria-pressed=true]')
        # Stände bis 1.6.0: nur K.erbe, der Vorgänger liegt auf Platz 1, dessen Vorgänger im Archiv
        U=kopie('legende'); U['id']='uralt'; U['spieler']['name']='Ur'; K['erbe']={**N['erbe'],'id':'uralt','name':'Ur'}; K.pop('fam',None); A=kopie('strasse'); A['erbe']={**N['erbe'],'id':K['id']}; A.pop('fam',None); lade(K,A); ev("u=>localStorage.setItem('rookie2_karriere_alt',JSON.stringify([u]))",U); neu(); pg.click('[data-p="1"]'); pg.click('#kLos'); assert ev('KAR.K.fam.map(q=>q.name)')==['Ur',K['spieler']['name']],ev('KAR.K.fam')
        lade(A); pg.click('#kLos'); assert ev('KAR.K.fam.length')==1 and ev('KARRIERE.starts.familie(KAR.K).summe')>=K['ende']['punkte'] # Vorgänger gelöscht
    print(TEIL,'Bildschirme',nr,'Fehler',errs); b.close()
