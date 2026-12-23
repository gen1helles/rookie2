# Vereinswechsel: python3 dev/test_wechsel.py Ordner [szenen|spiel|halle|vertrag]. Abschied, Ankunft, Rückkehr, Trikot unterm Dach, Angebote mit Superteam und Heimkehr. ZUSTAND=Datei merkt sich die Spielstände. BREITE, HOEHE wie sonst.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
OUT=sys.argv[1]; T=sys.argv[2:] or ['szenen','spiel','halle','vertrag']; os.makedirs(OUT,exist_ok=True); BR=int(os.environ.get('BREITE','390')); HO=int(os.environ.get('HOEHE','800')); MERK=os.environ.get('ZUSTAND')
SZ=['w_ab1','w_ab2','w_an1','w_an2','w_fan1','w_fan2','w_heim','w_vor','w_buh','n_ex','n_exLieb']
def stand(was,art): return json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1',art,'16','frueh','schnell'],env={**os.environ,'STAND':was,'ZEIT':'50','FORDERT':'.05'},stdout=subprocess.PIPE,text=True).stdout)
if MERK and os.path.exists(MERK): ST=json.load(open(MERK))
else:
    ST=stand(','.join('szene:'+s for s in SZ)+',spiel:pfeif,spiel:applaus,trikot,vertrag:sup,vertrag:heimk,nba:neu,nba:beliebt,nba:dach','gut')
    if MERK: json.dump(ST,open(MERK,'w'))
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,1.5,init="window.__auftritt=1;window.__datum='2026-10-10T15:00';"); pg.set_default_timeout(15000); ev=pg.evaluate
    def lade(K): ev("k=>{ KAR.heim(); localStorage.clear(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.click('#kLos')
    def bilder(n,dt=1/60): ev("([n,d])=>{ const r=__G.B.r,z=r.render; r.render=()=>{}; for(let i=0;i<n;i++) __G.schritt(d); r.render=z; __G.schritt(1/240); }",[n,dt])
    def foto(n): pg.screenshot(path=OUT+'/'+n+'.png')
    if 'szenen' in T:
        for s in SZ:
            K=ST.get('szene:'+s)
            if not K: print('fehlt',s); continue
            for bez in ((20,50,80) if s.startswith('w_ab') else (50,)):
                K['ex'] and K['ex'].update(bez=bez); lade(K); i=0
                while pg.locator('#rS #kW').count() and not pg.locator('[data-i]').count() and i<6 and ev('KAR.K.szenen[0]')==s: foto('%s_%d'%(s,bez)); pg.click('#kW'); i+=1
                if pg.locator('[data-i]').count():
                    breit(pg,s); foto('%s_%d'%(s,bez)); n=pg.locator('[data-i]').count()
                    if bez==50 or s.startswith('w_ab'): pg.locator('[data-i]').nth(bez//30%n).click(); [pg.click('#kW') for _ in range(2) if pg.locator('.folgen').count()==0 and ev('!!KAR.K.echo')]; foto('%s_%d_echo'%(s,bez))
    if 'spiel' in T:
        for n in ('pfeif','applaus'):
            K=ST['spiel:'+n]; K['spiel'].update(side='off',seite='off',ob=None,plan=None); lade(K); foto('spiel_'+n+'_karte'); print(n,pg.inner_text('#kar').replace('\n',' | '),json.dumps(ev('(h=>({mein:h.mein,voll:h.voll,schild:h.schild,nr:h.nr,dach:h.dach,titel:h.titel}))(KAR.halle())'),ensure_ascii=False)); ev("()=>{ window.__laut=[]; const l=Ton.leute; Ton.leute=(n,o)=>{ __laut.push([n,o.v]); return l(n,o); }; }"); pg.click('#kar button'); 
            for i in range(6): bilder(45); foto('spiel_%s_%d'%(n,i))
            print(' Klänge',ev('JSON.stringify(__laut)'),'Verteidiger',ev('JSON.stringify([KAR.K.ex.mit,__G.sim.B.map(q=>q.plus)])'))
    if 'halle' in T:
        for n in ('neu','beliebt','dach'): lade(ST['nba:'+n]); foto('nba_'+n); ev('KARRIERE.nba.start(KAR.K);KARH.weiter()'); pg.click('#kar button') if pg.locator('#kar button').first.is_visible() else None; bilder(60); foto('halle_'+n); print(n,json.dumps(ev('(h=>({mein:h.mein,schild:h.schild,dach:h.dach}))(KAR.halle())'),ensure_ascii=False))
        lade(ST['trikot'])
        for i,t in enumerate((.3,1.6,3,4.5)): bilder(int((t-(0,.3,1.6,3)[i])*60)); foto('trikot_%d'%i)
        assert not ev("document.getElementById('auftritt').hidden"); pg.wait_for_timeout(400); pg.mouse.click(200,300); bilder(10); worte(pg,'trikot'); foto('trikot_danach'); pg.click('#kW'); assert ev('KAR.K.phase')=='vitrine' and ev('!!KAR.K.trikots[KAR.K.liga.team]'); foto('trikot_vitrine')
    if 'vertrag' in T:
        for n in ('sup','heimk'):
            K=ST.get('vertrag:'+n)
            if not K: print('fehlt',n); continue
            lade(K); worte(pg,n); foto('vertrag_'+n); i=ev("w=>KAR.K.sommer.angebote.findIndex(o=>KARRIERE.we.wert(KAR.K,o.t)===w)",'heim' if n=='heimk' else 'sup'); pg.click('.angeb button[value="%d"]'%i); worte(pg,n+' angebot'); foto('angebot_'+n); pg.locator('.tip',has_text='Titel zählt').locator('summary').click(); foto('angebot_%s_info'%n)
        lade(ST['nba:beliebt']); W=ev("KARRIERE.trade.teams(KAR.K).sort((a,b)=>!!KARRIERE.we.wert(KAR.K,b)-!!KARRIERE.we.wert(KAR.K,a)).slice(0,2)"); ev("()=>{ NBAUI.tradeFordern(KAR.K,()=>{}); }"); print(W,[ev("t=>KARRIERE.we.wert(KAR.K,t)",w) for w in W])
        for w in W:
            pg.click('#kar [role=tab] >> nth=%d'%(0 if ev("t=>KARRIERE.nba.team(t).conf",w)=='O' else 1)) if not pg.locator('[data-t=%s]'%w).count() else None; pg.click('[data-t=%s]'%w)
        breit(pg,'fordern'); foto('fordern')
    print('Fehler:',errs or 'keine'); sys.exit(1 if errs else 0)
