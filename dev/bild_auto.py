# Autos, Sammlungen und Klamotten auf der Drehscheibe von mehreren Seiten auf einem Blatt: bild_auto.py Ordner [Kennungen] (WINKEL=-.6,.6,2.5). Klamotten mit + zusammen, hinter : die Frisur (out1+kopf5:afro). Schneller als test_showroom.py, ohne Spielstand.
import os,sys,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
from PIL import Image
D=sys.argv[1]; os.makedirs(D,exist_ok=True); W=[float(x) for x in os.environ.get('WINKEL','-.6,.55,2.5').split(',')]
Z=json.load(open(os.environ['ZUSTAND']))
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,520,1.5,init='window.__heim=1;'); ev=pg.evaluate; pg.add_style_tag(content='#hausB{transition:none!important}'); IDS=sys.argv[2].split(',') if len(sys.argv)>2 else ev("KARRIERE.gd.AUTO.map(s=>s[0])"); B=[]
    for a in IDS:
        ev("([K,a])=>KARH.zeige('<h2>'+a+'</h2>',0,ZUHAUSE.halle(a.includes(':')?(a=a.split(':'),{...K,spieler:{...K.spieler,hair:a[1]}}):(a=[a],K),{art:ZUHAUSE.SAMM[a[0]]?'samm':(NAMEN.KLEIN.find(s=>s[0]===a[0].split('+')[0])||[])[1]||'auto',kl:NAMEN.KLEIN.some(s=>s[0]===a[0].split('+')[0])?Object.fromEntries(a[0].split('+').map(i=>[NAMEN.KLEIN.find(s=>s[0]===i)[1],i])):undefined,id:a[0],farbe:(KARRIERE.gd.LACK[a[0]]||[])[0]}))",[Z,a]); s=ev("""async()=>{ const t0=performance.now(); while(!(HEIM.fertig&&document.getElementById('haus').classList.contains('d3'))){ __G.schritt(.03); if(performance.now()-t0>30000) return 0; await new Promise(f=>setTimeout(f,0)); } for(let i=0;i<30;i++) __G.schritt(.05); const T=HEIM.teile.ding; return [T.auto?T.auto.laenge:0,Math.round(performance.now()-t0),__G.B.r.info.render.calls,Math.round(__G.B.r.info.render.triangles/1000)]; }"""); print(a,s,errs[-1:] )
        for w in W:
            ev("w=>{ SCHAU.dreh(0,0); SCHAU.winkel=w; for(let i=0;i<3;i++) __G.schritt(.001); }",w); pg.wait_for_timeout(50); f=f'{D}/{a}_{w}.jpg'; pg.screenshot(path=f,type='jpeg',quality=90); B.append(Image.open(f).crop((0,90,618,660)))
    n=len(W)*(2 if len(IDS)>4 else 1); w,h=B[0].size; S=Image.new('RGB',(n*w,-(-len(B)//n)*h)); [S.paste(q,(i%n*w,i//n*h)) for i,q in enumerate(B)]; S.thumbnail((2000,2600)); S.save(f'{D}/blatt.jpg',quality=88); print('Fehler:',errs or 'keine'); b.close()
