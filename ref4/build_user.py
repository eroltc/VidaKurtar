import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
im=cv2.imread('kullanici_adi_ref.jpg')
H,W=im.shape[:2]
hsv=lambda:cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(int)
def inp(x0,y0,x1,y1,cond,dil=3,r=5):
    h=hsv()[y0:y1,x0:x1];m=np.zeros(im.shape[:2],np.uint8)
    m[y0:y1,x0:x1]=cond(h[...,0],h[...,1],h[...,2]).astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((3,3),np.uint8),iterations=dil)
    im[:]=cv2.inpaint(im,m,r,cv2.INPAINT_TELEA)
dark=lambda H_,S,V:V<110
# sign letters, placeholder, chip texts
inp(82,138,286,194,lambda H_,S,V:V<70,3)
def rowfill(x0,x1,y0,y1,bands):
    cols=np.concatenate([im[y0:y1,a:b] for a,b in bands],1).astype(np.float32)
    med=np.median(cols,1);im[y0:y1,x0:x1]=np.repeat(med[:,None],x1-x0,1).astype(np.uint8)
rowfill(652,1306,346,434,[(1160,1300)])
for x0,x1,bl,br in ((672,892,(656,668),(894,904)),(978,1136,(950,970),(1140,1160)),(1226,1428,(1206,1222),(1430,1440))):rowfill(x0,x1,557,610,[bl,br])
# flag text (yellow on red)
inp(1895,80,2065,252,lambda H_,S,V:(H_>12)&(H_<35)&(S>110)&(V>150),4,7)
# status line: row-wise interpolation over wood
rng=np.random.default_rng(5)
def interp(x0,x1,y0,y1,bl,br,grain=5):
    l=np.median(im[y0:y1,bl[0]:bl[1]].astype(np.float32),1);r=np.median(im[y0:y1,br[0]:br[1]].astype(np.float32),1)
    w=x1-x0;t=np.linspace(0,1,w)[None,:,None];f=l[:,None]*(1-t)+r[:,None]*t
    n=cv2.GaussianBlur(rng.normal(0,1,(y1-y0,w)).astype(np.float32),(0,0),sigmaX=20,sigmaY=.6);n=(n/(n.std()+1e-6)*grain)[...,None]
    m=np.ones((y1-y0,w),np.float32);e=6
    m[:,:e]*=np.linspace(0,1,e);m[:,-e:]*=np.linspace(1,0,e);m[:e]*=np.linspace(0,1,e)[:,None];m[-e:]*=np.linspace(1,0,e)[:,None];m=m[...,None]
    im[y0:y1,x0:x1]=np.clip((f+n)*m+im[y0:y1,x0:x1]*(1-m),0,255).astype(np.uint8)
interp(642,1122,464,540,(634,642),(1122,1134))
cv2.imwrite('kout/core_pre.png',im)
# ---- new decorative texts (not values): sign + flag ----
P=Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)).convert('RGBA')
def osw(sz,w='Bold'):
    f=ImageFont.truetype('/usr/share/fonts/truetype/sand-box/google/Oswald/Oswald-VariableFont_wght.ttf',sz)
    try:f.set_variation_by_name(w)
    except Exception:pass
    return f
def fit(text,font_fn,maxw,maxh):
    s=200
    while s>8:
        f=font_fn(s);b=f.getbbox(text)
        if b[2]-b[0]<=maxw and b[3]-b[1]<=maxh:return f,b
        s-=1
lay=Image.new('RGBA',P.size,(0,0,0,0));d=ImageDraw.Draw(lay)
f,b=fit('HAYVAN KÖYÜ',osw,200,46);tx=84+(200-(b[2]-b[0]))//2-b[0];ty=143+(46-(b[3]-b[1]))//2-b[1]
d.text((tx,ty),'HAYVAN KÖYÜ',font=f,fill=(16,22,14,255))
P=Image.alpha_composite(P,lay)
# flag: two lines, slightly rotated like the waving cloth
fl=Image.new('RGBA',(260,240),(0,0,0,0));d=ImageDraw.Draw(fl)
fy=(244,183,32,255)
for i,t in enumerate(['KUR','TAR!']):
    f,b=fit(t,osw,150 if i else 120,72)
    cx=130;w_=b[2]-b[0];d.text((cx-w_//2-b[0]+(0 if i else -8),30+i*88-b[1]),t,font=f,fill=fy,stroke_width=0)
fl=fl.rotate(-6,resample=Image.BICUBIC,center=(130,120))
P.alpha_composite(fl,(1850,48))
out=cv2.cvtColor(np.array(P.convert('RGB')),cv2.COLOR_RGB2BGR)
cv2.imwrite('kout/user_core.png',out)
