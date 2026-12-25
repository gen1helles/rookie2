# Reich gezeichnete Bilder (szenen.js). Aufruf: test_szenen.py Ordner [Anfang der Namen, mit Komma | tempo]. Achtung: Die Bilder zeigen Szenen (Spoiler).
# Jedes Motiv in jeder Variante als Bild, dazu Größe in KB, Anzahl Elemente und Bauzeit; „blatt.jpg“ zeigt alle zusammen. BREITE, HOEHE, BLATT (Höhe des Blatts in px), DPR, T Sekunden nach dem Öffnen, ZUSTAND=Datei hebt die Spielstände auf.
# BEWEGT=1: mit laufender Bewegung, dann T=1.5 oder mehr. tempo: mit laufender Bewegung, Bilder je Sekunde bei vierfach gebremstem Prozessor.
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
D=sys.argv[1]; NUR=sys.argv[2] if len(sys.argv)>2 else ''; os.makedirs(D,exist_ok=True); M=os.environ.get('ZUSTAND')
BR,HO,BL=(int(os.environ.get(k,v)) for k,v in(('BREITE','412'),('HOEHE','860'),('BLATT','300'))); DPR=float(os.environ.get('DPR','1.5'))
if M and os.path.exists(M): K=json.load(open(M))
else:
    K=json.loads(subprocess.run(['node',os.path.join(ROOT,'dev/nba_test.js'),'1','mittel','6','spaet','schnell'],env={**os.environ,'STAND':'nba:mitte'},capture_output=True,text=True).stdout)['nba:mitte']
    if M: json.dump(K,open(M,'w'))
# Motiv: Varianten
V={'kabine':['','latschen'],'training':['','hund','wette'],'handy':['','leer','unbekannt'],'restaurant':['','burger'],'tisch':['','schach'],'behandlung':['','gus'],'buero':['','umschlag'],'auto':['','rost','super'],'hund':['','schuh','medaille'],'campus':['','neu'],'sponsor':['Knusper'],'geruecht':['team'],'pokalspiel':['team'],'vertrag':['','st0','st2','st4']}
ZEIG="""([m,o,h])=>{ const K=KAR_T; let z=o||undefined; if(o==='team') z=K.liga.milo.team; if(/^st\\d/.test(o)) z={look:KARRIERE.hd.wer(K,K.liga.team).look,st:+o[2]}; const t=performance.now(),s=BILDER.bild(m,K,z); KARH.zeige(`<h2>Titel</h2><div style="height:${h}px"></div>`,0,s); document.getElementById('haus').offsetHeight; return [Math.round(s.length/1024),document.querySelectorAll('#hausB *').length,Math.round(performance.now()-t),/undefined|NaN/.test(s)?'UNDEFINED ODER NAN':'']; }"""
with sync_playwright() as p:
    b,pg,errs=open_page(p,BR,HO,DPR,init='window.__weich=1;' if NUR=='tempo' or os.environ.get('BEWEGT') else ''); ev=pg.evaluate; ev("K=>{ window.KAR_T=K; }",K); alle=ev("()=>BILDER.REICH"); B=[]
    if NUR=='tempo':
        c=pg.context.new_cdp_session(pg); c.send('Emulation.setCPUThrottlingRate',{'rate':4})
    for m in alle:
        for o in V.get(m,['']):
            n_=m+('_'+o if o else '')
            if NUR and NUR!='tempo' and not n_.startswith(tuple(NUR.split(','))): continue
            z=len(errs); q=ev(ZEIG,[m,o,BL-60])
            if NUR=='tempo': pg.wait_for_timeout(700); q.append(ev("()=>new Promise(f=>{ let z=0,t=performance.now(); const g=()=>{ z++; performance.now()-t<2000?requestAnimationFrame(g):f(Math.round(z/(performance.now()-t)*1000)+' Bilder/s'); }; g(); })"))
            else:
                pg.wait_for_timeout(int(float(os.environ.get('T','.25'))*1000)); f=f'{D}/{n_}.jpg'; pg.screenshot(path=f,type='jpeg',quality=88); B.append((n_,f))
            print(n_,*q,errs[z:] or '',flush=True)
    print('Spalten: KB, Elemente, ms bis fertig. Fehler:',errs or 'keine'); b.close()
if B:
    from PIL import Image,ImageDraw
    w,h=330,int(330*(HO-BL)/BR); S=min(6,len(B)); Z=(len(B)+S-1)//S; A=Image.new('RGB',(S*w,Z*h))
    for i,(n_,f) in enumerate(B): q=Image.open(f); q=q.crop((0,0,q.width,int(q.width*(HO-BL)/BR))).resize((w,h)); ImageDraw.Draw(q).text((6,6),n_,fill='white',stroke_width=2,stroke_fill='black'); A.paste(q,(i%S*w,i//S*h))
    A.save(f'{D}/blatt.jpg',quality=85)
sys.exit(1 if errs else 0)
