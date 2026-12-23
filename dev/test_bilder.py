# Deckt das Bild über dem Blatt immer den ganzen Platz zu? python3 dev/test_bilder.py Ordner. Mit echten Übergängen, vielen Bildschirmhöhen und wechselnder Leiste des Browsers (die Höhe ändert sich mitten in der Szene).
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from seite import *
O=sys.argv[1]; os.makedirs(O,exist_ok=True); fehler=[]; GR=((320,480),(360,560),(390,640),(390,700),(412,760),(390,844),(430,932),(800,1000),(740,360)); T=sys.argv[2].split('/') if len(sys.argv)>2 else ['0','1']; GR=GR[int(T[0])::int(T[1])] # dahinter z. B. 0/3, 1/3, 2/3: in drei Teilen gleichzeitig
# Lage in einem Bild: haus deckt alles, Unterkante der Zeichnung liegt 28 unter der Oberkante des Blatts (in Ruhe)
LAGE="""()=>{ const h=document.getElementById('haus'),k=document.getElementById('kar'),s=h.querySelector('#hausB svg'); if(h.hidden||!s) return null; const a=h.getBoundingClientRect(),b=k.getBoundingClientRect(),c=s.getBoundingClientRect(); return {voll:a.top<=0&&a.bottom>=innerHeight-1&&a.left<=0&&a.right>=innerWidth-1,spalt:Math.round(b.top-c.bottom),deckt:getComputedStyle(h).opacity==1}; }"""
# In jedem gezeichneten Bild eines Wechsels: Ist zwischen Zeichnung und Blatt jemals der Platz zu sehen?
WACHE="""()=>{ window.__loch=0; const f=()=>{ const h=document.getElementById('haus'),k=document.getElementById('kar'); if(!h.hidden&&!k.hidden){ const y=k.getBoundingClientRect().top-3; for(const x of [30,innerWidth/2,innerWidth-30]){ if(y>4){ const e=document.elementsFromPoint(x,y).find(e=>e.id==='haus'||e.id==='buehne'||e.id==='hud'); if(e&&e.id!=='haus') window.__loch++; } } } requestAnimationFrame(f); }; f(); }"""
SETZ="""(id)=>{ const R=KARRIERE,K=R.neu({name:'Test',num:'5',skin:0xc98658,hair:'afro',hairCol:0x241a1a,shoe:0xff5a36}); K.merk={}; K.phase='szene'; K.szenen=[id]; localStorage.setItem('rookie2_karriere',JSON.stringify(K)); }"""
def ruhe(pg,n):
    pg.wait_for_timeout(420); l=pg.evaluate(LAGE)
    for _ in range(12): # auf einem ausgelasteten Rechner dauert der Übergang länger
        if not l or l['voll'] and l['deckt'] and -30<=l['spalt']<=-20: break
        pg.wait_for_timeout(150); l=pg.evaluate(LAGE)
    if l and (not l['voll'] or not -30<=l['spalt']<=-20): fehler.append(f'{n} {l}'); print('FEHLER',n,l)
    return l
with sync_playwright() as p:
    for w,h in GR:
        b,pg,errs=open_page(p,w=w,h=h,dpr=1,init='window.__weich=1;'); z=0
        for id in ('prolog1','deal','pike','umschlag'):
            pg.evaluate(SETZ,id); pg.reload(); pg.wait_for_function('window.__G'); pg.evaluate(WACHE); pg.click('#eHeim') if pg.locator('#eHeim').is_visible() else None; pg.click('#kLos'); i=0
            while True:
                ruhe(pg,f'{w}x{h} {id} {i}'); z+=1
                if i==1: # die Leiste blendet sich aus und wieder ein
                    pg.set_viewport_size(dict(width=w,height=h-56)); ruhe(pg,f'{w}x{h} {id} Leiste an'); pg.set_viewport_size(dict(width=w,height=h)); ruhe(pg,f'{w}x{h} {id} Leiste aus')
                if id=='prolog1' and i==2: pg.screenshot(path=f'{O}/bild_{w}x{h}.png')
                if pg.evaluate("document.getElementById('haus').hidden") or i>7: break
                k=pg.locator('#rS #kW'); a=pg.locator('[data-i]')
                if k.count(): k.click()
                elif a.count(): pg.wait_for_timeout(300); a.first.click()
                else: break
                i+=1
                if not pg.locator('.rede').count(): ruhe(pg,f'{w}x{h} {id} danach'); break
        # Hohes Blatt, dann kurze Szene: der Fall, in dem früher die untere Hälfte fehlte
        pg.evaluate("KARH.zeige('<h2>Hoch</h2>'+'<p>Zeile</p>'.repeat(14)+KARH.G('Weiter','kW'),0,BILDER.bild('campus',KAR.K))"); ruhe(pg,f'{w}x{h} hoch'); pg.evaluate("KARH.rede('Probe',['Kurz.'],KARH.G('Weiter','kW'),()=>{},'deal')"); ruhe(pg,f'{w}x{h} kurz')
        pg.evaluate("KARH.zeige('<h2>Wieder hoch</h2>'+'<p>Zeile</p>'.repeat(14)+KARH.G('Weiter','kW'),0,BILDER.bild('campus',KAR.K))"); ruhe(pg,f'{w}x{h} wieder hoch')
        l=pg.evaluate('window.__loch'); print(f'{w}x{h}',z,'Bilder, Platz zu sehen:',l,errs)
        if l: fehler.append(f'{w}x{h} Platz {l}-mal zu sehen')
        fehler+=errs; b.close()
print('FEHLER:' if fehler else 'alles gut',fehler or ''); sys.exit(1 if fehler else 0)
