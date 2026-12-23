# Spielt eine ganze Karriere im Browser, ohne Bild bis auf Einzelbilder: Knöpfe, Szenen, Spiele, Draft. Dazu Neuladen mitten im Angriff: Es geht genau dort weiter.
# Aufruf: test_karriere.py [Ordner für Bilder]. Achtung: Die Bilder zeigen die Story.
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1] if len(sys.argv)>1 else None
SPIELEN="""async(max)=>{ const G=__G,ren=G.B.r.render; G.B.r.render=()=>{}; G.SV.tipps=G.SV.tippsD=9; let ziel=.8,cd=0,alt=null,tot=0,T=0; const zu=(h,x,z)=>{ const dx=x-h.x,dz=z-h.z,l=Math.hypot(dx,dz); return l<.12?{x:0,z:0,m:0}:{x:dx/l,z:dz/l,m:1}; };
 window.__stick=()=>{ const s=G.sim,h=s.hero,l=s.ball.st==='loose'?(s.land||s.ball):null; if(l) return zu(h,l.x,l.z); if(!s.def) return s.mine?zu(h,Math.sin(T*2)*1.5,.6):zu(h,0,5); const m=h.man,r=Math.hypot(m.x,m.z)||1; return zu(h,m.x*(1-1.1/r),m.z*(1-1.1/r)); };
 let k=0; for(;k<max&&G.state==='play';k++){ const s=G.sim,h=s.hero; T+=1/60; cd-=1/60; if(s!==alt){ alt=s; tot=0; }
  if(s.ft&&s.mine&&!h.shot&&s.ft.t>.5){ s.press(); ziel=.8+(Math.random()-.5)*.12; } else if(!s.def&&s.mine&&!h.shot&&!h.reb&&!h.air&&(Math.hypot(h.x,h.z)<2.6||s.clock<1.5)){ s.press(); ziel=.8+(Math.random()-.5)*.14; } if(h.shot&&!h.shot.mate&&!h.shot.done&&h.shot.mp>ziel) s.release();
  if(!s.def&&!s.ft&&!s.over&&s.t>.4&&cd<0&&s.mine&&!h.shot&&!h.reb&&Math.random()<.02){ s.pass(1+Math.floor(Math.random()*4)); cd=.1; }
  if(s.def&&!s.ft&&!s.over&&cd<0){ const kn=s.knopf; if((kn==='block'&&s.shooter().y>.1)||(kn==='reb'&&s.ball.vy<0)){ s.press(); s.release(); cd=.5; } }
  G.schritt(1/60); if(s.over){ tot++; if(tot>125) await new Promise(r=>setTimeout(r,25)); if(tot>500) throw 'haengt nach '+s.over.why; } }
 G.B.r.render=ren; return k; }"""
SZENE="()=>{ const s=__G.sim; return [s.def,!!s.ohne,s.all.map(p=>[p.team,+p.x.toFixed(2),+p.z.toFixed(2)]),s.all.indexOf(s.ball.holder)]; }"; szenen={}
def lies(pg): return pg.evaluate("()=>{const K=JSON.parse(localStorage.getItem('rookie2_karriere')||'null'); return K&&{phase:K.phase,nr:K.nr,m:K.spiel&&K.spiel.m,g:K.spiel&&K.spiel.g,sp:K.spiel&&K.spiel.phase,offen:K.spiel&&K.spiel.offen,side:K.spiel&&K.spiel.side,k:K.spiel&&K.spiel.k,ab:K.spiel&&K.spiel.ab,echo:!!K.echo}}")
def laeuft(pg): return pg.evaluate("()=>__G.state")=='play'
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,errs=open_page(p,412,860,1); nr=0
    def bild(n):
        global nr
        if n!='neu': worte(pg,n)
        if not D: return
        pg.evaluate("()=>{ const r=__G.B.r.render; __G.B.r.render=()=>{}; for(let i=0;i<90;i++) __G.schritt(1/60); __G.B.r.render=r; __G.schritt(1/60); }"); nr+=1; pg.screenshot(path='%s/%02d_%s.png'%(D,nr,n))
    bild('heim'); pg.click('#kLos'); bild('neu'); pg.fill('#kName','Test'); pg.click('#kOk'); gesehen=set(); abbr=0
    for i in range(400):
        k=lies(pg)
        if k['phase']=='ende': break
        if laeuft(pg):
            if abbr<4 and k['nr']==abbr//2 and k['ab']==1: # mitten im Angriff neu laden
                pg.evaluate(SPIELEN,40); v=lies(pg)
                if v['offen']:
                    a=pg.evaluate(SZENE)
                    pg.goto(pg.url); pg.wait_for_function('window.__G'); n=lies(pg); assert n==v and not pg.query_selector('.hinweis'),(v,n); pg.click('#kLos'); assert laeuft(pg) and pg.evaluate(SZENE)==a,(a,pg.evaluate(SZENE)); print('Unterbrochen',v['side'],(v['m'],v['g'],v['k']),'geht weiter'); abbr+=1; continue
            try: pg.evaluate(SPIELEN,60000)
            except Exception as x: print('Stand',lies(pg),'Fehler',errs); raise SystemExit(str(x)[:200])
            pg.wait_for_timeout(200); continue
        t=k['phase']+('echo' if k['echo'] else '')+(k['sp'] or '')
        if t not in gesehen or k['phase']=='szene': bild(t)
        if k['sp']=='karte' and pg.evaluate("!KAR.S.aus&&!!KAR.S.karte"): # Das Bild hinter der Karte ist genau die Szene, mit der es losgeht
            gesehen.add(t); pg.evaluate("window.__vor=__G.sim"); a=pg.evaluate(SZENE); pg.click('#kW'); assert a==pg.evaluate(SZENE) and pg.evaluate("__G.sim===__vor&&__G.sim.def===(KAR.S.side==='def')"),(a,pg.evaluate(SZENE)); szenen[('ohne' if a[1] else 'Defense' if a[0] else 'Ball')]=szenen.get('ohne' if a[1] else 'Defense' if a[0] else 'Ball',0)+1; continue
        if t=='saison' and (t not in gesehen or k['nr']==3):
            pg.click('#kSp'); bild('spieler')
            for s in ['werte','coach','draft','spiele']: pg.click('[data-s=%s]'%s); bild(s); pg.click('#kW')
            pg.click('#kW'); pg.click('.wahlT summary'); bild('fokus'); pg.click('#fW button:nth-child(2)'); assert pg.evaluate("KAR.K.training")=='mid'
        gesehen.add(t)
        if k['phase']=='draft':
            pg.click('#kW'); pg.wait_for_selector('#kW.gross',timeout=60000); bild('draftende'); pg.click('#kW')
        elif pg.query_selector('#kar [data-i]'): pg.click('#kar [data-i="%d"]'%(i%len(pg.query_selector_all('#kar [data-i]'))))
        else: pg.click('#kW')
        pg.wait_for_timeout(30)
    bild('ende'); pg.click('#kar .mehr summary'); e=pg.evaluate("()=>{const K=KAR.K;return [K.spiele.map(s=>s.m+':'+s.gg+' N'+s.note+' '+s.box.pkt+'P'),K.nba,K.coach,K.team,K.milo,KARRIERE.gesamt(K.werte)]}"); print(e)
    pg.click('#eHeim'); bild('heimende'); pg.click('#zuFrei'); bild('frei'); pg.click('#zuEin'); bild('einstellungen'); pg.click('#einZu'); pg.click('#zuUb'); bild('ueben'); pg.click('#ubZu'); pg.click('#los'); print('frei',pg.evaluate("()=>[__G.state,__G.art,__G.figs.length]")); print('Szenen vor dem Abschnitt',szenen,'Schritte',i,'Fehler',errs); b.close()
