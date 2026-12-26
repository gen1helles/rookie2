# Bleibt das Feld scharf, wenn nur ein Bild davor ruckelt, und wird es nach einem Hänger wieder scharf? Echte Bildschleife mit vorgegebener Zeit je Bild. python3 dev/test_schaerfe.py [Ordner]
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from seite import *
INIT="window.__test=false; window.__uhr=0; window.__q=[]; window.requestAnimationFrame=f=>window.__q.push(f); window.__lauf=(n,ms)=>{ for(let i=0;i<n;i++){ __uhr+=ms; const q=__q; __q=[]; for(const f of q) f(__uhr); } };"
STAND="(()=>{ const c=document.getElementById('buehne'); return [__G.grafik.s,+(c.width/innerWidth).toFixed(2)]; })()"
with sync_playwright() as p:
    b,pg,errs=open_page(p,462,1029,2.34,init=INIT); ok=True
    # Nur die Zeitmessung zählt hier: ohne Zeichnen geht es schnell
    pg.evaluate("()=>{ __G.B.r.render=()=>{}; __lauf(2,16); }")
    def pruef(name,soll):
        global ok; s=pg.evaluate(STAND); gut=s==soll; ok=ok and gut; print('%-46s Stufe %d, Schärfe %.2f %s'%(name,*s,'' if gut else 'FALSCH, erwartet %s'%soll),flush=True)
    pruef('Start',[0,2.0])
    pg.evaluate("()=>{ window.__v=document.getElementById('haus').hidden; document.getElementById('haus').hidden=false; __lauf(600,40); }"); pruef('Bild vor dem Feld ruckelt (40 ms)',[0,2.0])
    # Der Showroom ruckelt: Er wird zum Standbild, das Feld merkt nichts davon
    pg.evaluate("()=>{ for(let i=0;i<900;i++) HEIM.bild&&HEIM.stufe<4&&HEIM.bild(.05); __lauf(300,50); }"); pruef('Showroom ruckelt (50 ms)',[0,2.0])
    pg.evaluate("()=>{ document.getElementById('haus').hidden=true; for(const e of document.querySelectorAll('.blatt')) e.hidden=true; __G.serie('partie'); __lauf(60,16.7); }"); pruef('danach im Spiel',[0,2.0])
    # Nur messen und schneiden, die Partie läuft dabei nicht weiter
    if pg.evaluate("!!__G.messe"):
        pg.evaluate("()=>{ for(let i=0;i<400;i++) __G.messe(.03); __G.leichter(); }"); pruef('Spiel selbst ruckelt (30 ms)',[1,1.6])
        pg.evaluate("()=>{ for(let k=0;k<6;k++){ for(let i=0;i<400;i++) __G.messe(1/60); __G.leichter(); } }"); pruef('Spiel wieder flüssig',[0,2.0])
        print('gespeichert:',pg.evaluate("JSON.parse(localStorage.getItem('rookie2_v1')).grafik.s"))
    if errs: ok=False; print('Fehler:',errs)
    b.close()
print('in Ordnung' if ok else 'NICHT in Ordnung'); sys.exit(0 if ok else 1)
