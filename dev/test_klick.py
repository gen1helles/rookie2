# Tippt sich im Browser durch ganze NBA-Saisons, nur über die Knöpfe, die auch Lukas sieht. Die Angriffe selbst sind gewürfelt. Findet Knöpfe, die nichts tun, und Sackgassen zwischen zwei Bildschirmen (so entstand der Fehler vor den Playoffs in 0.10.5).
# Aufruf: test_klick.py [gut|mittel|schwach] [Jahre] [Datei mit Spielständen aus nba_test.js STAND=...]. Mehrere gleichzeitig: je eigener PORT.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
ART=sys.argv[1] if len(sys.argv)>1 else 'mittel'; JAHRE=int(sys.argv[2]) if len(sys.argv)>2 and __name__=='__main__' else 3
if __name__!='__main__': ST={}
elif len(sys.argv)>3: ST=json.load(open(sys.argv[3]))
else: ST=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1',ART,'1','frueh','schnell'],env={**os.environ,'STAND':'vorsaison'},stdout=subprocess.PIPE,text=True).stdout)
SPIEL="""quote=>{ const R=KARRIERE,K=KAR.K; let n=0; while(K.phase==='spiel'){ if(n++>400) throw 'Spiel endet nicht'; const S=K.spiel; if(S.phase==='karte'){ R.los(K); continue; } if(S.phase==='abEnde'){ R.abschnitt(K); continue; }
 const D=S.side==='def',h={},o={},s={hero:h,def:D,O:[o,{},{},{},{}],ball:{holder:null},mine:!D},e=x=>R.ereignis(K,x,s); h.man=o; if(S.ft){ s.ft={n:S.ft}; for(let i=S.ft;i>0;i--) Math.random()<.7?e({type:'score',pts:1,by:D?o:h}):e({type:'rim'}); e({type:'end',why:'ft'}); continue; }
 if(D){ if(Math.random()<.4){ e({type:'score',pts:2,by:s.O[Math.floor(Math.random()*5)]}); e({type:'end',why:'score'}); } else e({type:'end',why:'rebound',by:null}); continue; }
 const made=Math.random()<quote,drei=Math.random()<.35; s.last={three:drei}; e({type:'shot',lay:!drei,three:drei,made,c:.3}); if(made) e({type:'score',pts:drei?3:2,by:h}); e({type:'end',why:made?'score':'rebound'}); } KAR.weiterMenue(); }"""
# Ein Schritt: tippen wie ein Mensch. Zurück kommt [vorher, nachher, was]
TIPP="""()=>{ const K=KAR.K,k=document.getElementById('kar'),bild=()=>JSON.stringify([K.phase,K.echo&&1,k.innerHTML.length,k.innerHTML,document.getElementById('haus').hidden]),da=e=>!e.disabled&&e.checkVisibility(); const v=bild();
 let L=[...k.querySelectorAll('#wK button,.laender button:not(:disabled),[data-i],.ziele button,.angeb button')].filter(da); if(!L.length||Math.random()<.02) L=['kW','kJ','vP','vS','kN'].map(i=>document.getElementById(i)).filter(e=>e&&da(e)).slice(0,2); const extra=['kE','kS'].map(i=>document.getElementById(i)).filter(e=>e&&da(e)); if(extra.length&&Math.random()<.3) L=extra; if(!L.length) L=[...k.querySelectorAll('button')].filter(da);
 const vh=[...k.querySelectorAll('#kV,#kZ,#kH,#kN,.wuensch button[aria-pressed=false],.nummern button[aria-pressed=false],#kTabs button[aria-pressed=false],.ford #kW')].filter(da); if(k.querySelector('#kV,.ford')&&vh.length&&Math.random()<.8) L=vh; // verhandeln
 if(!L.length) return [v,'','kein Knopf']; const b=L[Math.floor(Math.random()*L.length)],was=(b.id||b.value||'')+' '+b.innerText.replace(/\\n/g,' '); b.click(); return [v,bild(),was]; }"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,errs=open_page(p,412,860,1); schritte=0
    for name,K in ST.items():
        pg.evaluate("k=>{ KAR.heim(); localStorage.setItem('rookie2_karriere',k); }",json.dumps(K)); pg.goto(pg.url); pg.wait_for_function('window.__G',timeout=60000); pg.evaluate("()=>{ __G.B.r.render=()=>{}; }"); pg.click('#kLos'); ende=pg.evaluate('KAR.K.liga.jahr')+JAHRE; tot=0; weg=[]
        for i in range(700*JAHRE):
            f,j,n,po=pg.evaluate("[KAR.K.phase,KAR.K.liga.jahr,KAR.K.liga.nr,KAR.K.liga.po&&KAR.K.liga.po.runde||0]"); schritte+=1
            if j>=ende and f=='nba' or f in ('legende','keins','schluss'): break
            if f=='spiel': pg.evaluate(SPIEL,{'gut':.72,'mittel':.55,'schwach':.35}[ART]); weg.append('po%d'%po if po else 's'); tot=0; continue
            if f in ('turnier','dreier'): # spielen auf dem Feld, hier überspringen
                pg.evaluate("()=>{ const K=KAR.K,R=KARRIERE; if(K.phase==='dreier') R.nba.geehrt(K); else if(K.liga.tu.st==='frage'){ R.platz.mitmachen(K,false); R.weiter(K); } KAR.weiterMenue(); }"); continue
            if pg.evaluate("__G.state==='play'&&!document.getElementById('skip').hidden"): pg.click('#skip'); tot=0; continue # Übungsszene
            v,h,was=pg.evaluate(TIPP); tot=tot+1 if v==h else 0
            if not weg or weg[-1]!=f: weg.append(f)
            if f in ('vertrag','schuh','mz','ausbau') or 'wort' in was: pg.wait_for_timeout(20)
            if tot>=4 or errs: pg.screenshot(path='/tmp/haengt.png'); raise SystemExit('HÄNGT bei %s: Phase %s, Jahr %d, Spiel %d, Knopf „%s“, Fehler %s, Weg %s'%(name,f,j,n,was,errs,weg[-12:]))
        else: raise SystemExit('kommt nicht voran: '+name+' '+' '.join(weg[-30:]))
        print(name,'bis Jahr',j,'| Playoff-Runden',sorted({w for w in weg if w[:2]=='po' and w[2:].isdigit()}),'| Bildschirme',' '.join(sorted({w for w in weg if w!='s' and not w[-1].isdigit()})))
    print('Schritte',schritte,'alles gut',errs); b.close()
