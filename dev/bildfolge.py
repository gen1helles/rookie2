import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from seite import *
from PIL import Image
import io
def sheet(pg,name,setup,every,count,crop=(230,230),follow='hero',cols=6,sc=1):
    pg.evaluate(setup); ims=[]
    for i in range(count):
        q=pg.evaluate("([n,f])=>{for(let i=0;i<n;i++){window.__ctl&&__ctl();__G.schritt(1/60)} const s=__G.sim,t=f==='hero'?s.hero:f==='ball'?s.ball:f==='rim'?{x:0,z:.8}:s.B[0];return [__G.B.proj(t.x,1.1,t.z),s.over&&s.over.why]}",[every,follow])
        im=Image.open(io.BytesIO(pg.screenshot())); r=im.width/390; x=q[0]['x']*r; y=q[0]['y']*r; w,h=crop[0]*r/2,crop[1]*r/2
        x=min(max(x,w),im.width-w); y=min(max(y,h),im.height-h); ims.append(im.crop((int(x-w),int(y-h),int(x+w),int(y+h))))
    W,H=ims[0].size; rows=(count+cols-1)//cols; o=Image.new('RGB',(W*cols,H*rows))
    for i,m in enumerate(ims): o.paste(m,((i%cols)*W,(i//cols)*H))
    if o.width>1700: o=o.resize((1700,int(o.height*1700/o.width)))
    o.save('/tmp/'+name)
