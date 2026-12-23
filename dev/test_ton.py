# Schneidet den Ton des laufenden Spiels mit und misst ihn: Pegel je Lage, Übersteuern, fehlende Klänge, Skriptfehler. Echtzeit, rund 45 s. Aufruf: test_ton.py [Ordner für ton.wav]
import os,sys,struct,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seite import *
import base64
JS="""async ()=>{ const G=__G,W=ms=>new Promise(r=>setTimeout(r,ms)),M=[],F=[]; G.B.r.render=()=>{}; Ton.init(); await Ton.ac.resume(); for(let i=0;i<200&&!(Ton.da('fx_')||Ton.da('ball1')&&Ton.da('musik')&&Ton.da('mvp')&&Ton.da('menge'));i++) await W(50);
 const fehlt=['menge','laut','jubel1','jubel2','ohh','raunen','buh','rhythmus','defense','mvp','applaus','frei','nacht','regen','musik','ball1','ballh','ring1','ring5','brett','netz','fang','klatsch','pfiff'].filter(k=>!Ton.da(k)); const ac=Ton.ac,p=ac.createScriptProcessor(4096,1,1),D=[]; Ton.weg.connect(p); p.connect(ac.destination); p.onaudioprocess=e=>D.push(e.inputBuffer.getChannelData(0).slice());
 let l=performance.now(); const lauf=setInterval(()=>{ const n=performance.now(); G.schritt(Math.min(.05,(n-l)/1000)); l=n; },16); const lage=async(name,ms,vor)=>{ vor&&vor(); await W(700); const a=D.length; await W(ms); const x=D.slice(a),n=x.reduce((s,q)=>s+q.length,0); let q=0,m=0; for(const b of x) for(const v of b){ q+=v*v; m=Math.max(m,Math.abs(v)); } M.push([name,Math.round(10*Math.log10(q/n+1e-12)),+m.toFixed(2),JSON.stringify(Kulisse.stand.laeuft)]); };
 G.SV.tipps=G.SV.tippsD=9; G.SV.dauer=4; const zeig=()=>G.sim; const ziel=(m,g,gt,def)=>{ G.serie('partie'); G.gt=gt; window.__stand(m,g,def); };
 await lage('Menü mit Musik',3500); G.SV.ort='frei'; await lage('Freiplatz',4000,()=>G.serie('partie')); G.SV.ort='h5'; await lage('Halle, Beginn',4500,()=>G.serie('partie'));
 await lage('Halle, knapp und spät',4000,()=>{ G.gt=40; }); await lage('Lauf',3000,()=>{ for(let i=0;i<4;i++) Kulisse.korb(true,{pts:2,ich:1}); }); await lage('Jubel Dreier',2500,()=>Kulisse.korb(true,{pts:3,ich:1})); await W(2500);
 await lage('Letzter Wurf, Halle still',2600,()=>{ G.serie('partie'); G.gt=5; }); await lage('Siegwurf',2500,()=>{ Kulisse.korb(true,{pts:3,ich:1,dunk:1}); G.sim.over={why:'score'}; }); await lage('Sprechchor',4000,()=>Ton.leute('defense',{v:.6})); await lage('Sprechchor 2',4000,()=>Ton.leute('mvp',{v:.6})); await lage('Pfiffe',2500,()=>Ton.pfiffe()); await lage('Pause',2500,()=>document.getElementById('menuB').click());
 Ton.an=false; await lage('Ton aus',1200); clearInterval(lauf); const n=D.reduce((s,q)=>s+q.length,0),o=new Int16Array(n); let i=0; for(const b of D) for(const v of b) o[i++]=Math.max(-1,Math.min(1,v))*32767; let s=''; const u=new Uint8Array(o.buffer); for(let k=0;k<u.length;k+=32768) s+=String.fromCharCode.apply(null,u.subarray(k,k+32768)); return {M,fehlt,sr:ac.sampleRate,pcm:btoa(s)}; }"""
with sync_playwright() as p:
    b,pg,errs=open_page(p,412,780,1); r=pg.evaluate(JS); pcm=base64.b64decode(r['pcm'])
    for m in r['M']: print(f'{m[0]:28}{m[1]:5} dB  Spitze {m[2]:.2f}  {m[3]}')
    M={m[0]:m for m in r['M']}; F=[]
    if r['fehlt']: F.append('fehlt: '+' '.join(r['fehlt']))
    if max(m[2] for m in r['M'])>.99: F.append('übersteuert')
    if M['Letzter Wurf, Halle still'][1]>M['Halle, knapp und spät'][1]-4: F.append('vor dem letzten Wurf nicht still')
    if M['Jubel Dreier'][1]<M['Halle, Beginn'][1]+3: F.append('Jubel hebt sich nicht ab')
    if M['Ton aus'][1]>-70: F.append('Ton aus ist nicht still')
    print('Fehler' if F or errs else 'alles gut',F,errs)
    if len(sys.argv)>1: open(sys.argv[1]+'/ton.wav','wb').write(b'RIFF'+struct.pack('<I',36+len(pcm))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,int(r['sr']),int(r['sr'])*2,2,16)+b'data'+struct.pack('<I',len(pcm))+pcm)
    b.close()
