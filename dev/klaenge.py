# Baut die Klangdateien in klang/. Aufruf: python3 dev/klaenge.py Quellen [Name ...]   (braucht numpy, scipy, ffmpeg)
# Quellen (Ordner): applaus_gross.flac und applaus_klein.flac aus dem npm-Paket @fastmotion/sfx (sounds/celebration, CC0),
#   jubel.wav aus dem Ubuntu-Paket tuxmath-data (cheer.wav, gemeinfrei; vorn trötet bis 1,4 s eine echte Fan-Tröte, nur über quellen() benutzen), dazu Stimmen aus pico2wave und flite:
#   b_*.wav = je 20 bis 30 s Geplauder je Sprecher, w1_ bis w10_*.wav = M, V, P, Dee, fence, Yeah, Woo, Let's go, Come on, Oh.
# Alles andere ist gerechnet. Schleifen laufen nahtlos: vorn und hinten hängt je RAND Sekunden Überhang, kulisse.js spielt nur die Mitte.
import sys,os,glob,subprocess,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import butter,sosfilt,sosfiltfilt,stft,istft
from scipy.ndimage import median_filter
SR=32000; RAND=.15; Q=sys.argv[1]; ZIEL=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'klang')
def lies(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).astype(np.float64)
def rms(x): return np.sqrt(np.mean(x**2))+1e-9
def band(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x)
    return x
def tempo(x,r): # schneller und höher (r>1) oder langsamer und tiefer
    n=int(len(x)/r); return np.interp(np.arange(n)*r,np.arange(len(x)),x)
def hall(rng,rt,hi=4500,vor=.012): # Nachhall als Rauschen, Höhen klingen schneller ab
    n=int(rt*1.2*SR); t=np.arange(n)/SR; a=rng.standard_normal(n); d=.55*band(a,250,1200)*10**(-3*t/rt)+band(a,1200,hi)*10**(-3*t/(rt*.6)); v=int(vor*SR)
    d=np.concatenate([np.zeros(v),d]); return d/np.sqrt(np.sum(d**2))
def falte(x,h,rund=False):
    if rund:
        N=len(x); k=np.zeros(N); 
        for i in range(0,len(h),N): s=h[i:i+N]; k[:len(s)]+=s
        return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(k),N)
    N=len(x)+len(h); return np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N),N)
def raum(x,rng,rt,nass,rund=False,hi=4500): # x: (2,n). Trocken + Hall, links und rechts verschieden
    out=[]
    for c in x:
        w=falte(c,hall(rng,rt,hi),rund); e=c if rund else np.concatenate([c,np.zeros(len(w)-len(c))]); out.append(e*(1-nass)+w*nass)
    return np.array(out)
def dazu(B,x,t,g=1,pan=0,rund=False):
    n=B.shape[1]; i=int(t*SR); L=g*np.cos((pan+1)*np.pi/4)*1.41; R=g*np.sin((pan+1)*np.pi/4)*1.41
    if rund: 
        k=(i+np.arange(len(x)))%n
        if len(x)<=n: B[0,k]+=x*L; B[1,k]+=x*R
        else: np.add.at(B[0],k,x*L); np.add.at(B[1],k,x*R)
    else: x=x[:max(0,n-i)]; B[0,i:i+len(x)]+=x*L; B[1,i:i+len(x)]+=x*R
def huell(n,an,halt,ab): t=np.arange(n)/SR; return np.clip(t/an,0,1)*np.where(t<an+halt,1,np.exp(-(t-an-halt)/ab))
def schreib(name,x,pegel,kbit=64,schleife=False,mono=False):
    x=np.atleast_2d(x); 
    if schleife: r=int(RAND*SR); x=np.concatenate([x[:,-r:],x,x[:,:r]],1)
    x=x*(10**(pegel/20)/rms(x)); s=np.max(np.abs(x)); 
    if s>.9: x=np.tanh(x/ .9)*.9
    p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(len(x)),'-i','-','-ac','1' if mono else str(len(x)),'-c:a','libmp3lame','-b:a',str(kbit)+'k','-map_metadata','-1',os.path.join(ZIEL,name+'.mp3')],input=x.T.astype(np.float32).tobytes(),check=True)
    print(name,round(x.shape[1]/SR,1),'s Spitze',round(float(np.max(np.abs(x))),2),flush=True)
# ---------- Stimmen ----------
def plauderer(): return [ (lambda x:band(x,140)/rms(x))(lies(f)) for f in sorted(glob.glob(Q+'/b_*.wav'))]
def wort(i):
    R=[]
    for f in sorted(glob.glob(Q+'/w%d_*.wav'%i)):
        x=lies(f); a=np.where(np.abs(x)>.04*np.max(np.abs(x)))[0]; x=x[max(0,a[0]-60):a[-1]+200]; R.append(band(x,160)/rms(x))
    return R
def gerede(n,sek,anz,rng,P,ferne=(.15,1)): # viele Gespräche gleichzeitig, läuft rund
    B=np.zeros((2,n))
    for i in range(anz):
        x=tempo(P[i%len(P)],rng.uniform(.8,1.22)); a=rng.integers(0,max(1,len(x)-n)); x=x[a:a+n].copy(); r=int(.2*SR); x[:r]*=np.linspace(0,1,r); x[-r:]*=np.linspace(1,0,r); d=rng.uniform(*ferne); x=band(x,None,1500+4500*d,1); dazu(B,x,rng.uniform(0,sek),d,rng.uniform(-.9,.9),True)
    return B
# Gesungene oder gerufene Vokale aus Obertönen: F = Formanten je Zeitpunkt, ton = Tonhöhe relativ, je Stimme eigene Lage und eigener Einsatz
def chor(dauer,anz,F,ton,laut,rng,streu=.07,hauch=.12,lage=((105,190),(190,330))):
    n=int(dauer*SR); B=np.zeros((2,n+int(.5*SR))); m=80; u=np.linspace(0,1,m); t=np.arange(n)/n; Fz=np.array([[np.interp(u,np.linspace(0,1,len(k)),k) for k in F]])[0]
    for i in range(anz):
        fr=i%2; f0=rng.uniform(*lage[fr])*np.interp(u,np.linspace(0,1,len(ton)),ton)*(1+.012*np.interp(u,np.linspace(0,1,12),rng.standard_normal(12))); sk=(1.14 if fr else 1)*rng.uniform(.94,1.07)
        ph=2*np.pi*np.cumsum(np.interp(t,u,f0))/SR; K=min(48,int(6000/f0.min())); y=np.zeros(n)
        for k in range(1,K+1):
            fk=k*f0; a=sum(g/(1+((fk-Fz[j]*sk)/bw)**2) for j,(g,bw) in enumerate(((1,75),(.75,95),(.32,140),(.16,220))))*k**-.55; y+=np.interp(t,u,a)*np.sin(k*ph+rng.uniform(0,6.28))
        y+=hauch*band(rng.standard_normal(n),700,3800)*rms(y)*2; y*=np.interp(t,np.linspace(0,1,len(laut)),laut); y=np.tanh(1.4*y/(np.max(np.abs(y))+1e-9)); dazu(B,y,abs(rng.normal(0,streu)),rng.uniform(.35,1),rng.uniform(-.9,.9))
    return B
WEIT=((95,260),(170,440))
OO=((480,430,390),(900,780,700),(2300,2250,2200),(3200,3200,3200)); AA=((620,680,560),(1050,1020,900),(2400,2400,2350),(3300,3300,3300)); UU=((310,330,320),(720,680,660),(2200,2200,2200),(3100,3100,3100)); JE=((330,560,760,720),(2100,1850,1500,1400),(2800,2600,2450,2450),(3500,3500,3500,3500)); EI=((300,300),(2250,2300),(2950,3000),(3600,3600)); EE=((560,600),(1800,1750),(2550,2550),(3500,3500))
def klatscher(rng,hart=1): n=int(.05*SR); t=np.arange(n)/SR; f=rng.uniform(900,2100); return hart*(band(rng.standard_normal(n),f*.6,f*1.9)*np.exp(-t/rng.uniform(.006,.012)))
def koerner(quelle,n,rng,dichte,lang,rate): # aus kurzen Stücken einer Aufnahme wird ein endloses Rauschen der Menge
    B=np.zeros((2,n)); 
    for i in range(int(n/SR*dichte)):
        l=int(rng.uniform(*lang)*SR); r=rng.uniform(*rate); a=rng.integers(0,len(quelle)-int(l*r)-2); x=tempo(quelle[a:a+int(l*r)],r); x=x*np.hanning(len(x)); dazu(B,x,rng.uniform(0,n/SR),1,rng.uniform(-.8,.8),True)
    return B
def ohne_ton(x,ab=5): # Einzelne Töne (Tröten, Pfiffe) auf den Pegel des Rauschens daneben drücken
    f,t,Z=stft(x,SR,nperseg=2048,noverlap=1536); A=np.abs(Z)+1e-9; M=median_filter(A,(41,1)); return istft(Z*np.minimum(1,M*10**(ab/20)/A),SR,nperseg=2048,noverlap=1536)[1][:len(x)]
JAB=1.45 # Lukas fand die Tröte nach Körben nervig (1.0.2): Der Jubel beginnt erst hinter ihr
def quellen(): return (lambda j,g,k:(j/rms(j),g/rms(g[:int(3*SR)]),k/rms(k)))(ohne_ton(lies(Q+'/jubel.wav')[int(JAB*SR):]),lies(Q+'/applaus_gross.flac'),lies(Q+'/applaus_klein.flac'))
# ---------- Kulisse ----------
def menge():
    r=np.random.default_rng(1); s=18; n=s*SR; B=gerede(n,s,110,r,plauderer()); B/=rms(B); W=wort(7)+wort(6)
    for i in range(9): dazu(B,tempo(W[i%len(W)],r.uniform(.9,1.2)),r.uniform(0,s),.5,r.uniform(-.8,.8),True)
    for i in range(26): dazu(B,klatscher(r),r.uniform(0,s),1.1,r.uniform(-.8,.8),True)
    B=raum(B,r,1.7,.55,True,3800); t=np.arange(n)/SR; B+=.16*np.array([falte(r.standard_normal(n),hall(r,.05,900),True) for _ in 'lr']) # Lüftung
    
    S=np.array([sosfiltfilt(butter(1,900,'high',fs=SR,output='sos'),np.r_[c[-SR:],c,c[:SR]])[SR:-SR] for c in B]); B=np.array([sosfiltfilt(butter(1,170,'high',fs=SR,output='sos'),np.r_[c[-SR:],c,c[:SR]])[SR:-SR] for c in B])+1.6*S; schreib('menge',B,-21,64,True) # Handylautsprecher geben unter 300 Hz fast nichts wieder
def laut():
    r=np.random.default_rng(2); s=12; n=s*SR; j,g,_=quellen(); B=koerner(j[int(.05*SR):int(2.25*SR)],n,r,16,(.5,1.1),(.84,1.12)); B/=rms(B); C=koerner(g[int(.3*SR):int(3.6*SR)],n,r,9,(.4,1),(.9,1.1)); B+=.55*C/rms(C); G=gerede(n,s,40,r,plauderer(),(.5,1)); B+=.35*G/rms(G)
    schreib('laut',raum(B,r,1.5,.35,True),-19,64,True)
# Chor im Jubel: viele Stimmen auf eigener Höhe, die kaum gleitet. Steigt der Ton gemeinsam an, klingt es wie eine Sirene.
def _jubel(name,seed,rate,ton):
    r=np.random.default_rng(seed); n=int(4.6*SR); B=np.zeros((2,n)); j,g,_=quellen(); x=tempo(j,rate); y=tempo(j[int(.05*SR):int(2.45*SR)],rate*1.07)
    for q,t,p in ((x,0,-.35),(y,.05,.4),(tempo(y,.93),1.2,.1)): q=q.copy(); m=int(.03*SR); q[:m]*=np.linspace(0,1,m); q*=np.linspace(1,.5,len(q)); dazu(B,q,t,1,p)
    dazu(B,g,.35,.7,-.5); dazu(B,tempo(g,1.05),.5,.7,.5); C=chor(1.5,60,JE,ton,(.3,1,.95,.6,0),r,.2,.3,WEIT); C=C/rms(C[:,:SR])*.7; B[:,:C.shape[1]]+=C
    W=wort(7)+wort(6)+wort(8)
    for i in range(16): w=np.tanh(1.5*tempo(W[r.integers(len(W))],r.uniform(.85,1.25))); dazu(B,w,.1+r.exponential(.6),r.uniform(.3,.7),r.uniform(-.9,.9))
    B=raum(B,r,1.6,.34)[:,:int(5.2*SR)]; schreib(name,B*huell(B.shape[1],.05,1.3,1.15),-19,72)
def jubel1(): _jubel('jubel1',3,1.0,(1,1.03,1,.93))
def jubel2(): _jubel('jubel2',4,.93,(1.02,1.04,1,.92))
def jubelk(): # die paar Leute am Freiplatz
    r=np.random.default_rng(5); B=np.zeros((2,int(2.6*SR))); k=quellen()[2]; dazu(B,k,.12,.8,.2); W=wort(6)+wort(7)+wort(8); 
    for i in range(7): dazu(B,np.tanh(1.6*tempo(W[r.integers(len(W))],r.uniform(.88,1.2))),abs(r.normal(.05,.22)),r.uniform(.35,.7),r.uniform(-.8,.8))
    C=chor(.8,9,JE,(1,1.03,.93),(.3,1,.8,0),r,.12,.3,WEIT); C=C/rms(C)*.5; B[:,:C.shape[1]]+=C; B=raum(B,r,.35,.12); schreib('jubelk',B*huell(B.shape[1],.01,1.2,.5),-20,56)
def ohh():
    r=np.random.default_rng(6); C=chor(1.5,64,OO,(1.06,1.08,1,.86),(.15,1,1,.6,0),r,.12); C/=rms(C); j=quellen()[0]; dazu(C,j[int(.05*SR):int(1.75*SR)]*np.hanning(int(1.7*SR)),.25,.35); B=raum(C,r,1.7,.4); schreib('ohh',B[:,:int(3.4*SR)]*huell(int(3.4*SR),.02,1.4,.6)[:B.shape[1]],-20,64)
def raunen():
    r=np.random.default_rng(7); C=chor(1.15,56,AA,(1.12,1.05,.86,.72),(.2,1,.8,.4,0),r,.1); C/=rms(C); B=raum(C,r,1.6,.45); schreib('raunen',B[:,:int(2.8*SR)]*huell(int(2.8*SR),.02,1.1,.5)[:B.shape[1]],-22,56)
def buh():
    r=np.random.default_rng(8); C=chor(2.3,70,UU,(1,1,.95,.86),(.2,1,1,.9,.6,0),r,.22); C/=rms(C)
    for i in range(9): d=r.uniform(.35,.9); t=np.arange(int(d*SR))/SR; f=r.uniform(1900,3100)*(1+r.uniform(.04,.2)*np.sin(np.pi*t/d)); dazu(C,np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/d)**.6,r.uniform(0,1.6),r.uniform(.25,.6),r.uniform(-.9,.9))
    schreib('buh',raum(C,r,1.6,.42)[:,:int(4*SR)],-21,64)
def _schlag(B,t,r,anz=70,g=1):
    for i in range(anz): dazu(B,klatscher(r),max(0,t+r.normal(0,.016)),g*r.uniform(.3,1),r.uniform(-.9,.9))
def _stampf(B,t,g=1):
    n=int(.35*SR); u=np.arange(n)/SR; dazu(B,(np.sin(2*np.pi*np.cumsum(52+60*np.exp(-u/.03))/SR)*np.exp(-u/.1)+.9*band(np.random.default_rng(int(t*1000)).standard_normal(n),180,900)*np.exp(-u/.035)+.5*np.sin(2*np.pi*230*u)*np.exp(-u/.04)),t,g*7)
def rhythmus():
    r=np.random.default_rng(9); b=.37; B=np.zeros((2,int(b*16*SR)+SR))
    for i in range(4): g=.6+.13*i; _stampf(B,i*4*b,g); _stampf(B,(i*4+1)*b,g); _schlag(B,(i*4+2)*b,r,70,g*2.4)
    schreib('rhythmus',raum(B,r,1.4,.4)[:,:int((b*16+1)*SR)],-22,56)
def _ruf(name,seed,teile,takt,klatsch,vok):
    r=np.random.default_rng(seed); B=np.zeros((2,int(takt*3*SR)+int(1.2*SR)))
    for z in range(3):
        g=.7+.15*z
        for (i,t),(F,d,to) in zip(teile,vok):
            W=wort(i)
            for k in range(36): dazu(B,np.tanh(1.8*tempo(W[k%len(W)],r.uniform(.88,1.15))),max(0,z*takt+t+r.normal(0,.022)),g*r.uniform(.3,1)*.8,r.uniform(-.9,.9))
            C=chor(d,26,F,to,(0,1,1,.7,0),r,.035); C=C/rms(C)*.7*g; a=int((z*takt+t+.05)*SR); m=min(C.shape[1],B.shape[1]-a); B[:,a:a+m]+=C[:,:m]
        for t in klatsch: _schlag(B,z*takt+t,r,70,g*1.6)
    schreib(name,np.array([band(c,230) for c in raum(B,r,1.1,.2)[:,:B.shape[1]]]),-21,64)
def defense(): _ruf('defense',10,((4,0),(5,.5)),2.0,(1.0,1.25),((EI,.38,(1,1.05,1)),(EE,.36,(.9,.85,.78))))
def mvp(): _ruf('mvp',11,((1,0),(2,.55),(3,1.1)),2.1,(),((EE,.3,(1,1,.95)),(EI,.4,(1.05,1.05,1)),(EI,.42,(1.05,1,.92))))
def applaus():
    r=np.random.default_rng(12); n=int(5*SR); B=np.zeros((2,n)); j,g,_=quellen()
    for t,p,q in ((0,-.5,1),(.2,.5,1.04),(1.1,-.2,.95),(1.4,.3,1.08)): dazu(B,tempo(g,q)*np.minimum(1,np.arange(int(len(g)/q))/(.4*SR)),t,1,p)
    dazu(B,j*np.hanning(len(j)),.6,.35); B=raum(B,r,1.5,.3)[:,:int(5.4*SR)]; schreib('applaus',B*huell(B.shape[1],.3,2.6,.9),-20,64)
# ---------- Freiplatz ----------
def _wind(n,r,hi,tiefe): x=np.fft.irfft(np.fft.rfft(r.standard_normal(n))*(lambda f:1/np.maximum(40,f)*(f<hi*4)/(1+(f/hi)**4))(np.fft.rfftfreq(n,1/SR)),n); t=np.arange(n)/n; return x/rms(x)*(1+tiefe*np.sin(2*np.pi*t*2+r.uniform(0,6))*np.sin(2*np.pi*t*3))
def frei():
    r=np.random.default_rng(13); s=20; n=s*SR; B=np.array([.45*_wind(n,r,260,.35)+.16*band(_wind(n,r,2600,.6),900) for _ in 'lr']); G=gerede(n,s,7,r,plauderer(),(.1,.35)); B+=.30*raum(G/rms(G),r,.5,.3,True)
    for v in range(5): # fünf Vögel mit eigener Strophe
        f=r.uniform(2300,4600); str_=[(r.uniform(.05,.13),r.uniform(.75,1.3),r.uniform(.8,1.35)) for _ in range(r.integers(3,7))]; p=r.uniform(-.9,.9); g=r.uniform(.4,1.1); t=r.uniform(0,4)
        while t<s-1:
            u=t
            for d,a,b in str_: m=np.arange(int(d*SR))/SR; dazu(B,np.sin(2*np.pi*np.cumsum(f*np.linspace(a,b,len(m)))/SR)*np.sin(np.pi*m/d)**1.5,u,g,p,True); u+=d+.03
            t+=r.uniform(3,7)
    schreib('frei',raum(B,r,.5,.08,True),-26,56,True)
def nacht():
    r=np.random.default_rng(14); s=16; n=s*SR; B=np.array([.4*_wind(n,r,180,.25)+.05*band(_wind(n,r,2600,.4),900) for _ in 'lr'])
    for v in range(6): # Grillen
        f=r.uniform(3900,4800); T=s/r.integers(16,26); p=r.uniform(-.9,.9); g=r.uniform(.15,.5); o=r.uniform(0,1)
        for k in range(int(round(s/T))):
            for q in range(3): m=np.arange(int(.024*SR))/SR; dazu(B,np.sin(2*np.pi*f*m)*np.sin(np.pi*m/.024),o+k*T+q*.042,g,p,True)
    schreib('nacht',B,-27,48,True)
def regen():
    r=np.random.default_rng(15); s=12; n=s*SR; B=np.array([falte(r.standard_normal(n),np.diff(np.r_[0,np.exp(-np.arange(40)/6)]),True) for _ in 'lr']); B/=rms(B); B=.5*B+.25*np.array([_wind(n,r,300,.2) for _ in 'lr'])
    for i in range(1100): m=np.arange(int(.03*SR))/SR; f=r.uniform(700,3200); dazu(B,np.sin(2*np.pi*f*(1+m*4)*m)*np.exp(-m/r.uniform(.002,.007)),r.uniform(0,s),r.uniform(.2,1.6),r.uniform(-1,1),True)
    schreib('regen',B,-24,56,True)
# ---------- Spielgeräusche: alle in einer Datei, je RASTER Sekunden ein Klang (Reihenfolge = FX in ton.js) ----------
RASTER=1.2; FX=['boden_h1','boden_h2','boden_h3','boden_f1','boden_f2','boden_f3','netz1','netz2','netz3','ring1','ring2','ring3','brett1','brett2','dunk','schuh1','schuh2','schuh3','schuh4','schuh5','kies1','kies2','schritt1','schritt2','fang1','fang2','pfiff','hupe','block','klatsch','boden_h4','boden_h5','boden_h6','boden_f4','boden_f5','boden_f6']
def ton(f,d,n,f2=None,p=0): t=np.arange(n)/SR; w=np.linspace(f,f2,n) if f2 else f; return np.sin(2*np.pi*np.cumsum(np.full(n,w) if np.isscalar(w) else w)/SR+p)*np.exp(-t/d)
def aufschlag(i,halle):
    # Ein Basketball klingt dumpf und kurz: breiter Stoß (rund 12 ms Kontakt) mit viel Körper zwischen 150 und 700 Hz, dazu das leichte Klatschen der genoppten Haut.
    # Kein klarer Ton: Bis 1.0.6 klang bei 930 Hz die Luft im Ball als Sinus nach, auf Handylautsprechern (kaum Bass) blieb davon nur ein metallisches Pling.
    r=np.random.default_rng(100+i+(50 if halle else 0)); n=int(.9*SR); t=np.arange(n)/SR; q=1+r.uniform(-.06,.06); z=lambda lo,hi,d,a: band(r.standard_normal(n),lo,hi)*np.clip(t/a,0,1)*np.exp(-t/d)/.4
    x=(.95 if halle else .75)*ton(104*q,.03 if halle else .024,n,78*q)*np.clip(t/.002,0,1)
    for f,g,d in ((168,.5,.024),(236,.55,.021),(322,.62,.018),(437,.6,.015),(571,.5,.012),(742,.36,.009)): x+=g*ton(f*q*r.uniform(.96,1.04),d*(1.25 if halle else 1),n,f*q*.93,p=r.uniform(0,.9))*np.clip(t/.0015,0,1)
    x+=.4*z(200,800,.02,.002)+(.26 if halle else .36)*z(700,2200,.008,.001)+(.1 if halle else .2)*z(2000,5200,.004,.0006)
    for k in range(5): x+=.022*ton(r.uniform(820,1080),.012,n,p=r.uniform(0,6)) # die Luft im Ball, unscharf und leise
    x=np.tanh(1.3*x/np.max(np.abs(x)))
    if halle: return .9*x+.34*falte(x,hall(r,.9,3200,.016))[:n]
    e=band(x,120,1800); y=.95*x; m=int(.011*SR); y[m:]+=.12*e[:n-m]; return y+.07*falte(x,hall(r,.3,2600,.02))[:n]
def fx():
    r=np.random.default_rng(16); n=int(.9*SR); t=np.arange(n)/SR; Z=np.zeros(int(.1*SR)); R={}
    rau=lambda lo,hi,d,a=.0008: band(r.standard_normal(n),lo,hi)*np.exp(-t/d)*np.clip(t/a,0,1); mit=lambda x,rt,g: x+g*falte(x,hall(r,rt,5000,.018))[:n]/1.0
    nor=lambda x,s: x*s/np.max(np.abs(x))
    # Ball am Boden: sechs Aufschläge je Boden, damit beim Dribbeln nicht immer derselbe kommt
    for i in range(6): R['boden_h%d'%(i+1)]=nor(aufschlag(i,True),.8); R['boden_f%d'%(i+1)]=nor(aufschlag(i,False),.8)
    for i in range(3):
        q=1+.05*(i-1); an=np.clip(t/.0012,0,1)
        # Netz: Schnüre reiben kurz nacheinander am Ball, dann schlägt das Netz nach
        z=np.zeros(n); 
        for k in range(60): a=int(SR*(.012+.2*r.beta(1.6,2.6))); m=int(.02*SR); z[a:a+m]+=band(r.standard_normal(m),2200,8500)*np.exp(-np.arange(m)/SR/.0035)*r.uniform(.3,1)
        w=band(r.standard_normal(n),1500,6500)*np.exp(-((t-.07)/.05)**2)*1.1+band(r.standard_normal(n),900,3200)*np.exp(-((t-.21)/.035)**2)*.45; R['netz%d'%(i+1)]=nor(mit(z+w,.8,.2),.62)
        # Ring: Stahl mit leicht verstimmten Paaren (schwebt), dazu das Klappern der Halterung
        x=sum(g*(ton(f*q*(1+.03*(i-1)),d,n)+.7*ton(f*q*1.007*(1+.03*(i-1)),d*.9,n,p=1)) for f,g,d in ((318,.7,.16),(508,1,.2),(837,.75,.17),(1262,.5,.12),(1935,.34,.08),(2870,.2,.05),(4100,.1,.03))); x=x*an+.9*ton(142,.04,n)+.8*rau(700,3800,.008)
        for k in range(3): a=int(SR*(.05+.045*k+r.uniform(0,.02))); x[a:]+=.35/(k+1)*(rau(1200,5000,.006)+.4*ton(1262*q,.03,n))[:n-a]
        R['ring%d'%(i+1)]=nor(mit(x,.9,.28),.62)
    for i in range(2):
        q=1+.06*i; x=np.clip(t/.001,0,1)*(1.0*ton(124*q,.05,n)+.7*ton(214*q,.045,n)+.45*ton(377*q,.03,n)+.25*ton(980*q,.02,n))+.6*rau(400,2400,.009)
        for k in range(5): a=int(SR*(.03+.03*k)); x[a:]+=.18/(k+1)*rau(1500,4500,.005)[:n-a]
        R['brett%d'%(i+1)]=nor(mit(x,.9,.3),.72); R['schritt%d'%(i+1)]=nor(mit(.9*ton(88*q,.02,n)+.35*rau(300,1500,.008,.002),.7,.25),.4); R['fang%d'%(i+1)]=nor(mit(.6*ton(210*q,.018,n)+.3*ton(760*q,.02,n)+rau(600,3200,.009),.7,.16),.5)
        x=np.zeros(n)
        for k in range(26): a=int(SR*(.004+.11*r.beta(1.3,1.8))); m=int(.012*SR); x[a:a+m]+=band(r.standard_normal(m),900,5200)*np.exp(-np.arange(m)/SR/.003)*r.uniform(.2,1)
        R['kies%d'%(i+1)]=nor(x+.5*rau(500,2500,.035,.01),.34)
    x=R['ring2']*1.1+1.5*np.clip(t/.002,0,1)*ton(74,.16,n,46)+R['brett1']*.8
    for k in range(7): a=int(SR*(.07+.052*k)); x[a:]+=.42*.72**k*(rau(900,4200,.009)+.6*ton(508,.05,n)+.4*ton(1262,.04,n))[:n-a]
    R['dunk']=nor(np.tanh(1.2*mit(x,1.0,.3)),.92)
    # Quietschen: Gummi haftet und rutscht im schnellen Wechsel (Sägezahn, der Ton springt)
    for i,(f,a,b,d) in enumerate(((1250,.9,1.25,.09),(1480,1.1,.92,.07),(1120,.95,1.4,.13),(1650,1,1.12,.055),(1340,1.2,1.0,.11))):
        m=int(d*SR); u=np.arange(m)/m; fz=f*np.interp(u,(0,.3,1),(a,(a+b)/2*1.05,b))*(1+.02*np.interp(u,np.linspace(0,1,9),r.standard_normal(9))); ph=2*np.pi*np.cumsum(fz)/SR; y=sum(np.sin(k*ph)/k**.8 for k in range(1,8)); y=y*np.sin(np.pi*u)**.5*(1+.3*np.sin(2*np.pi*95*u*d)); x=np.zeros(n); x[:m]=band(y,900,7500)+.25*band(r.standard_normal(m),1500,6000)*np.sin(np.pi*u); R['schuh%d'%(i+1)]=nor(mit(x,.9,.35),.34)
    # Trillerpfeife: zwei Töne, die Kugel darin lässt sie flattern
    x=np.zeros(n)
    for a,d in ((0,.13),(.19,.38)): m=int(d*SR); u=np.arange(m)/SR; h=np.clip(u/.008,0,1)*np.clip((d-u)/.02,0,1)*(1+.45*np.sign(np.sin(2*np.pi*38*u))*.7); x[int(a*SR):int(a*SR)+m]+=h*(np.sin(2*np.pi*2380*u+1.4*np.sin(2*np.pi*38*u))+.7*np.sin(2*np.pi*2790*u)+.25*np.sin(2*np.pi*4760*u)+.18*band(r.standard_normal(m),2000,5000))
    R['pfiff']=nor(mit(x,1.2,.35),.45)
    x=sum(np.sign(np.sin(2*np.pi*f*t))*g for f,g in ((233,.5),(235.5,.5),(311,.4),(466,.2))); x=band(x,150,3000)*np.clip(t/.01,0,1)*np.clip((.7-t)/.03,0,1); R['hupe']=nor(mit(x,1.4,.5),.5)
    R['block']=nor(mit(1.0*ton(150,.05,n,80)+.7*ton(320,.03,n)+1.2*rau(500,3500,.012),.9,.3),.85); B=np.zeros((2,n)); _schlag(B,.03,r,50); R['klatsch']=nor(mit(B[0],1.2,.4),.6)
    aus=[]
    for k in FX: x=np.concatenate([Z,R[k]*np.clip((.9-t)/.05,0,1)]); aus.append(np.concatenate([x,np.zeros(int(RASTER*SR)-len(x))]))
    x=np.concatenate(aus); schreib('fx',x,20*np.log10(rms(x)),80)
# ---------- Musik: ruhiger Beat für die Menüs, 16 Takte, läuft rund ----------
def musik():
    r=np.random.default_rng(17); bpm=82; b=60/bpm; s=64*b; n=int(s*SR); B=np.zeros((2,n)); mt=lambda m:440*2**((m-69)/12)
    def taste(m,d,v): k=int(min(d*1.8,4)*SR); u=np.arange(k)/SR; f=mt(m); return v*np.clip(u/.004,0,1)*np.exp(-u/(d*.7))*np.clip((k/SR-u)/.05,0,1)*(np.sin(2*np.pi*f*u+.9*np.exp(-u/.25)*np.sin(2*np.pi*f*u))+.22*np.sin(4*np.pi*f*u)*np.exp(-u/.4)+.06*np.sin(2*np.pi*f*7.01*u)*np.exp(-u/.06))
    A=((50,(65,69,72,76)),(43,(65,69,71,76)),(48,(64,67,71,74)),(45,(64,67,72,76)),(50,(65,69,72,77)),(43,(64,65,71,74)),(52,(62,67,71,74)),(45,(61,67,71,76)))
    for k in range(16):
        g,C=A[k%8]; t=k*4*b
        for (o,d,v) in ((0,2.4,1),(2.5,1.1,.6)):
            for i,m in enumerate(C): dazu(B,taste(m,d*b,.16*v*r.uniform(.8,1.05)),t+o*b+i*.012+r.uniform(0,.008),1,-.35+.23*i,True)
        for o,m,d,v in ((0,g,1.3,1),(1.75,g,.6,.6),(2.5,g+7 if k%2 else g,1,.8),(3.66,g+(12 if k%4==3 else 5),.3,.5)): z=int(d*b*SR); u=np.arange(z)/SR; f=mt(m-12); dazu(B,.42*v*np.tanh(1.5*np.sin(2*np.pi*f*u))*np.clip(u/.008,0,1)*np.clip((z/SR-u)/.06,0,1)*np.exp(-u/1.2),t+o*b,1,0,True)
        if k%8!=7 or 1:
            for o in ((0,2.33) if k%2 else (0,1.66,2.5)): u=np.arange(int(.28*SR))/SR; dazu(B,.62*np.sin(2*np.pi*np.cumsum(46+75*np.exp(-u/.025))/SR)*np.exp(-u/.09),t+o*b,1,0,True)
            for o in (1,3): u=np.arange(int(.2*SR))/SR; dazu(B,.26*band(r.standard_normal(len(u)),900,6500)*np.exp(-u/.05)+.2*np.sin(2*np.pi*185*u)*np.exp(-u/.04),t+o*b+.012,1,.05,True)
            for i in range(8): u=np.arange(int(.06*SR))/SR; dazu(B,band(r.standard_normal(len(u)),6500)*np.exp(-u/(.012 if i%2==0 else .02))*(.10 if i%2==0 else .06)*r.uniform(.7,1.1),t+(i//2+(.6 if i%2 else 0))*b,1,.3,True)
        if k in (4,6,9,11,12,14,15): # kleine Melodie, nicht in jedem Takt
            for o,j in zip(((.5,1,2.6),(1.6,2,3))[k%2],r.permutation(4)[:3]): dazu(B,taste(C[j]+12,.7*b,.1),t+o*b,1,.4,True)
    B=raum(B,r,1.1,.16,True,5000); schreib('musik',B,-20,64,True)
ALLE=[menge,laut,jubel1,jubel2,jubelk,ohh,raunen,buh,rhythmus,defense,mvp,applaus,frei,nacht,regen,fx,musik]
if __name__=='__main__':
    os.makedirs(ZIEL,exist_ok=True); W=[f for f in ALLE if f.__name__ in sys.argv[2:]] or ALLE
    with ProcessPoolExecutor(4) as ex: [q.result() for q in [ex.submit(f) for f in W]]
