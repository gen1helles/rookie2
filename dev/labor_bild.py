# Zeichnet die Lagen aus "node dev/labor.js oben 80 3" von oben: python3 dev/labor_bild.py aus.png [ab] [Anzahl]
import json,sys
from PIL import Image,ImageDraw
F=json.load(open('/tmp/oben.json')); ab=int(sys.argv[2]) if len(sys.argv)>2 else 0; n=int(sys.argv[3]) if len(sys.argv)>3 else 40; F=F[ab:ab+n]
S=16; W=int(14*S); H=int(11.5*S); C=8; R=(len(F)+C-1)//C; im=Image.new('RGB',(C*W,R*H),'#20242e')
for i,f in enumerate(F):
    ox=(i%C)*W; oy=(i//C)*H; d=ImageDraw.Draw(im); X=lambda x:ox+W/2+x*S; Y=lambda z:oy+(z+1.6)*S
    d.rectangle([ox+1,oy+1,ox+W-2,oy+H-2],outline='#444c5c'); d.arc([X(-6.1),Y(-6.1),X(6.1),Y(6.1)],0,180,fill='#667'); d.ellipse([X(-.3),Y(-.3),X(.3),Y(.3)],outline='#f80')
    for j,p in enumerate(f['p']):
        c='#ffd23f' if j<3 else '#ff5566'; x,y=X(p[0]),Y(p[1]); r=7
        if p[4]>=0 and not p[3]: q=f['p'][p[4]]; d.line([x,y,X(q[0]),Y(q[1])],fill='#3a4458')
        d.ellipse([x-r,y-r,x+r,y+r],fill=c if p[3] else None,outline=c,width=2)
        if p[2]: d.text((x+7,y-12),'WSBC'[p[2]-1],fill='#fff')
        d.text((x-3,y-6),str(j%3),fill='#000' if p[3] else '#fff')
    x,y=X(f['b'][0]),Y(f['b'][2]); d.ellipse([x-3,y-3,x+3,y+3],fill='#f90'); d.text((ox+4,oy+2),'%.1f %s%s'%(f['u'],f['k'],' RAUS' if f['r'] else ''),fill='#9fb'); d.text((ox+4,oy+H-13),f['e'][:36],fill='#fc9')
im.save(sys.argv[1])
