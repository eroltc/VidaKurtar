import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFilter
# coords in 2x space of src crops
A={
 'li':dict(eyes=[(240,450,60,64),(430,452,64,74)],tears=[(155,478,218,562),(448,498,522,588)],mouth=(292,676,52,24)),
 'sq':dict(eyes=[(236,545,56,62),(404,540,47,64)],tears=[(158,566,212,642),(428,556,482,624)],mouth=None),
 'gh':dict(eyes=[(226,452,64,74),(394,456,52,70)],tears=[(142,486,202,558),(398,492,442,558)],mouth=(285,622,66,34)),
 'gi':dict(eyes=[(236,446,64,78),(400,442,56,82)],tears=[(146,462,208,532),(422,486,472,562)],mouth=(302,672,80,40)),
 'do':dict(eyes=[(99,285,27,37),(226,290,32,46)],tears=[(32,302,92,362),(266,312,318,392)],mouth=None),
}
def ringmed(a,cx,cy,rx,ry,k0=1.18,k1=1.45):
    h,w=a.shape[:2];yy,xx=np.mgrid[:h,:w];e=((xx-cx)/rx)**2+((yy-cy)/ry)**2
    m=(e>k0*k0)&(e<k1*k1);px=a[m]
    # ignore dark outline/brow pixels
    px=px[px.sum(1)>px.sum(1).mean()*0.85] if len(px) else px
    return tuple(int(v) for v in np.median(px,0))
for n,c in A.items():
    src=Image.open(f'src_{n}.png').convert('RGB');W,H=src.size
    a=np.asarray(src.resize((W*2,H*2),Image.LANCZOS)).copy()
    # 1) tears out
    m=np.zeros(a.shape[:2],np.uint8);ai=a.astype(int)
    for x0,y0,x1,y1 in c['tears']:
        r=ai[y0:y1,x0:x1];t=((r[...,2]>r[...,0]+18)&(r[...,2]>110))|((r.sum(2)>640)&(r[...,2]>=r[...,0]))
        mm=np.zeros_like(m[y0:y1,x0:x1]);mm[t]=255;m[y0:y1,x0:x1]=mm
    m=cv2.dilate(m,np.ones((7,7),np.uint8),iterations=2)
    a=cv2.inpaint(a,m,9,cv2.INPAINT_TELEA)
    im=Image.fromarray(a);S=2  # supersample factor for drawing
    big=im.resize((im.width*S,im.height*S),Image.LANCZOS);d=ImageDraw.Draw(big)
    cover=Image.new('L',big.size,0);dc=ImageDraw.Draw(cover);layer=big.copy()
    dl=ImageDraw.Draw(layer)
    for (cx,cy,rx,ry) in c['eyes']:
        col=ringmed(a,cx,cy,rx,ry,1.4,1.7);box=[(cx-rx*1.28)*S,(cy-ry*1.22)*S,(cx+rx*1.28)*S,(cy+ry*1.28)*S]
        dl.ellipse(box,fill=col);dc.ellipse(box,fill=255)
    for mo in [c['mouth']] if c['mouth'] else []:
        cx,cy,rx,ry=mo;col=ringmed(a,cx,cy,rx,ry,1.15,1.5);box=[(cx-rx*1.15)*S,(cy-ry*1.25)*S,(cx+rx*1.15)*S,(cy+ry*1.3)*S]
        dl.ellipse(box,fill=col);dc.ellipse(box,fill=255)
    cover=cover.filter(ImageFilter.GaussianBlur(3.5*S))
    # subtle fur noise so the patch is not flat
    nz=(np.random.default_rng(1).normal(0,5,(big.height,big.width,1))).astype(np.float32)
    lay=np.clip(np.asarray(layer,np.float32)+cv2.GaussianBlur(nz,(0,0),2)[...,None] if nz.ndim==2 else np.asarray(layer,np.float32)+cv2.GaussianBlur(nz[...,0],(0,0),2)[...,None],0,255).astype(np.uint8)
    big=Image.composite(Image.fromarray(lay),big,cover);d=ImageDraw.Draw(big)
    ink=(38,20,8)
    for (cx,cy,rx,ry) in c['eyes']:
        lw=max(5,int(rx*0.30))*S
        # happy closed eye: upward arch
        import math
        pts=[((cx+math.cos(math.radians(a_))*rx*0.82)*S,(cy+0.1*ry+math.sin(math.radians(a_))*ry*0.65)*S) for a_ in range(200,341,4)]
        d.line(pts,fill=ink,width=lw,joint='curve')
        for ex,ey in (pts[0],pts[-1]):d.ellipse([ex-lw/2,ey-lw/2,ex+lw/2,ey+lw/2],fill=ink)
        # blush
        bl=Image.new('L',big.size,0);ImageDraw.Draw(bl).ellipse([(cx-rx*0.75)*S,(cy+ry*0.75)*S,(cx+rx*0.75)*S,(cy+ry*1.2)*S],fill=120)
        bl=bl.filter(ImageFilter.GaussianBlur(6*S));big=Image.composite(Image.new('RGB',big.size,(255,110,120)),big,bl);d=ImageDraw.Draw(big)
    if c['mouth']:
        cx,cy,rx,ry=c['mouth'];lw=max(4,int(ry*0.18))*S
        # open smile: flat-ish top, round bottom
        poly=[];import math
        for i in range(0,181,6):t=math.radians(i);poly.append(((cx+math.cos(t)*rx)*S,(cy-ry*0.25+math.sin(t)*ry*1.25)*S))
        top=[((cx+rx*(1-2*i/20))*S,(cy-ry*0.25-math.sin(math.pi*i/20)*ry*0.18)*S) for i in range(21)]
        shape=poly+top[::-1][1:] if False else poly+[((cx-rx)*S,(cy-ry*0.25)*S)]+[((cx-rx+2*rx*i/20)*S,(cy-ry*0.25+math.sin(math.pi*i/20)*ry*0.12)*S) for i in range(21)]
        d.polygon(shape,fill=(92,18,18))
        d.ellipse([(cx-rx*0.55)*S,(cy+ry*0.35)*S,(cx+rx*0.55)*S,(cy+ry*1.05)*S],fill=(232,96,110))
        d.line(shape+[shape[0]],fill=ink,width=lw,joint='curve')
    out=big.resize((W,H),Image.LANCZOS)
    spr=Image.open(f'../head_{n}.png');assert spr.size==out.size,(n,spr.size,out.size)
    out.putalpha(spr.getchannel('A'));out.save(f'../../../www/media/game/happy_{n}.png',optimize=True)
    out.convert('RGB').save(f'/tmp/happy_{n}.jpg')
print('ok')
