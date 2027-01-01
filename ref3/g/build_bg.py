import cv2,numpy as np,math
from PIL import Image,ImageDraw,ImageFilter
K=1.5
src=Image.open('../game_ref.jpg').convert('RGB').resize((2880,1620),Image.LANCZOS)
im=np.asarray(src).astype(np.float32)
def k(v):return int(round(v*K))
H,W=im.shape[:2]
# ---------- 1. iron wall panel built from the cage beam texture ----------
X0,X1,Y0,Y1=490,1480,425,850
tex=im[k(717):k(752),k(1505):k(1745)];tex=cv2.resize(tex,(tex.shape[1],int(tex.shape[0]*1.45)),interpolation=cv2.INTER_CUBIC)
th,tw=tex.shape[:2]
pw,ph=k(X1)-k(X0),k(Y1)-k(Y0)
panel=np.zeros((ph,pw,3),np.float32)
rng=np.random.default_rng(3)
y=0;row=0
while y<ph:
    off=int(rng.integers(0,tw))
    x=-off;flip=row%2
    while x<pw:
        t=tex[:,::-1] if flip else tex
        a,b=max(0,x),min(pw,x+tw);ya,yb=y,min(ph,y+th)
        panel[ya:yb,a:b]=t[:yb-ya,a-x:b-x]*(0.92+0.1*rng.random())
        x+=tw;flip^=1
    # seam line
    panel[min(ph-1,y):min(ph,y+3)]*=0.35
    y+=th;row+=1
# vertical shading: darker toward bottom, lip highlight at top
g=np.linspace(1.0,0.62,ph)[:,None,None];panel*=g
panel[:k(6)]=panel[:k(6)]*0.6+np.array([150,140,130])*0.4
panel[k(6):k(14)]*=0.55
# shadow at left/right inner edges
xs=np.arange(pw);edge=np.minimum(xs,pw-1-xs);panel*=np.clip(0.55+edge/k(40)*0.45,0.55,1)[None,:,None]
# rounded mask
m=Image.new('L',(pw,ph),0);ImageDraw.Draw(m).rounded_rectangle((0,0,pw-1,ph+40),radius=k(14),fill=255)
m=np.asarray(m,np.float32)/255
# keep the dove (bright, low-sat pixels on the right edge)
reg=im[k(Y0):k(Y1),k(X0):k(X1)]
hsv=cv2.cvtColor(reg.astype(np.uint8),cv2.COLOR_RGB2HSV)
dove=((hsv[...,1]<60)&(hsv[...,2]>150)).astype(np.uint8)
dove[:,:pw-k(48)]=0;dove[k(260):]=0
dove=cv2.morphologyEx(dove,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
m=m*(1-cv2.GaussianBlur(dove.astype(np.float32),(0,0),2))
# drop shadow of the top lip onto whatever is above (soft)
out=im.copy()
sh=np.zeros((H,W),np.float32);sh[k(Y0)-k(10):k(Y0),k(X0)+k(8):k(X1)-k(8)]=1;sh=cv2.GaussianBlur(sh,(0,0),k(5))
out*=(1-0.35*sh)[...,None]
out[k(Y0):k(Y1),k(X0):k(X1)]=out[k(Y0):k(Y1),k(X0):k(X1)]*(1-m[...,None])+panel*m[...,None]
# outline
ol=np.zeros((H,W),np.uint8);cv2.rectangle(ol,(k(X0),k(Y0)),(k(X1),k(Y1)+50),255,k(3))
ol=cv2.bitwise_and(ol,ol,mask=(np.pad(m,((k(Y0),H-k(Y1)),(k(X0),W-k(X1))))>0.5).astype(np.uint8))
out[ol>0]*=0.25
# ---------- 2. horizontal pipes into the central gap ----------
def pipe(xa,xb,px0,px1,py0,py1,band0,band1):
    p=im[k(py0):k(py1),k(px0):k(px1)];pw_=p.shape[1]
    seg=np.zeros((p.shape[0],k(xb-xa),3),np.float32);x=0;f=0
    while x<seg.shape[1]:
        t=p[:,::-1] if f else p;w=min(pw_,seg.shape[1]-x);seg[:,x:x+w]=t[:,:w];x+=w;f^=1
    prof=p.mean(1,keepdims=True);seg=np.repeat(prof,seg.shape[1],1)+ (cv2.GaussianBlur(seg,(k(31)|1,1),0)-np.repeat(prof,seg.shape[1],1))*0.35
    # slight darkening toward the inner end (into the gap)
    seg*=np.linspace(1.0,0.85,seg.shape[1])[None,:,None] if xa<900 else np.linspace(0.85,1.0,seg.shape[1])[None,:,None]
    hh=seg.shape[0];yy=np.arange(hh)[:,None,None];b0,b1=k(band0-py0),k(band1-py0);t=(yy-b0)/max(1,(b1-b0))
    seg=seg*1.25+70*np.exp(-((t-0.28)/0.07)**2)+25*np.exp(-((t-0.8)/0.05)**2)
    a=np.zeros(seg.shape[:2],np.float32);a[k(band0-py0):k(band1-py0)]=1;a=cv2.GaussianBlur(a,(1,5),1.2)
    tgt=out[k(py0):k(py1),k(xa):k(xb)];out[k(py0):k(py1),k(xa):k(xb)]=tgt*(1-a[...,None])+seg*a[...,None]
pipe(497,904,503,530,752,852,756,850)
pipe(1046,1442,1436,1456,764,872,768,868)
for (bx,by) in ((690,862),(1410,862)):
    yy,xx=np.ogrid[:H,:W];cm=((xx-k(bx))**2+(yy-k(by))**2)<k(25)**2;out[cm]=im[cm]
o=Image.fromarray(np.clip(out,0,255).astype(np.uint8));d=ImageDraw.Draw(o)
def flange(cx,y0,y1,w):
    d.ellipse((k(cx-w),k(y0),k(cx+w),k(y1)),fill=(52,50,50),outline=(18,16,16),width=k(3))
    d.ellipse((k(cx-w+5),k(y0+6),k(cx+w-5),k(y1-6)),outline=(120,118,116),width=k(2))
flange(902,748,858,12);flange(1046,760,876,12)
# ---------- 3. the holder tube in the central gap ----------
TX=975
# funnel / hopper between the pipe ends
d.polygon([(k(906),k(748)),(k(1044),k(748)),(k(1022),k(800)),(k(928),k(800))],fill=(58,56,55),outline=(16,14,14))
d.polygon([(k(918),k(756)),(k(1032),k(756)),(k(1004),k(800)),(k(946),k(800))],fill=(14,12,12))
d.line([(k(908),k(750)),(k(1042),k(750))],fill=(140,136,130),width=k(3))
# tube frame
d.rounded_rectangle((k(TX-62),k(792),k(TX+62),k(1004)),radius=k(10),fill=(60,58,57),outline=(16,14,14),width=k(3))
for yy in (812,868,924,980):
    for xx in (TX-50,TX+50):
        d.ellipse((k(xx-6),k(yy-6),k(xx+6),k(yy+6)),fill=(40,38,38),outline=(12,10,10));d.ellipse((k(xx-3),k(yy-4),k(xx),k(yy-1)),fill=(150,146,140))
# inner window
d.rounded_rectangle((k(TX-30),k(790),k(TX+30),k(994)),radius=k(10),fill=(16,15,16),outline=(8,6,6),width=k(3))
o=np.asarray(o).astype(np.float32)
# metal shading on frame (vertical highlight bands)
fr=o[k(792):k(1004),k(TX-62):k(TX+62)]
xs=np.linspace(-1,1,fr.shape[1]);sh=(0.75+0.45*np.exp(-((xs+0.55)/0.12)**2)+0.3*np.exp(-((xs-0.6)/0.1)**2))
win=np.abs(xs)<(30/62)
fr[:,~win]*=sh[~win][None,:,None]
# glass streak on window
gl=np.zeros(fr.shape[:2],np.float32);gl[:,(xs>-0.38)&(xs<-0.28)]=1;gl[:,(xs>0.25)&(xs<0.3)]=0.6;gl=cv2.GaussianBlur(gl,(0,0),2)
fr+=gl[...,None]*40
o[k(792):k(1004),k(TX-62):k(TX+62)]=fr
out=o
# ---------- 4. paint out reference text values ----------
u8=np.clip(out,0,255).astype(np.uint8)
mask=np.zeros(u8.shape[:2],np.uint8)
hsv=cv2.cvtColor(u8,cv2.COLOR_RGB2HSV)
def textmask(x0,y0,x1,y1,vmin,smax,dil):
    r=(hsv[k(y0):k(y1),k(x0):k(x1),2]>vmin)&(hsv[k(y0):k(y1),k(x0):k(x1),1]<smax)
    r=cv2.dilate(r.astype(np.uint8)*255,np.ones((3,3),np.uint8),iterations=dil)
    mask[k(y0):k(y1),k(x0):k(x1)]|=r
textmask(780,0,1115,34,110,110,4)    # banner text
textmask(860,40,1100,126,150,120,6)  # Lv. 2
textmask(726,140,790,178,150,90,4)   # 0 %
textmask(672,842,710,884,170,90,3)   # badge 1 (clear)
textmask(1392,842,1430,884,170,90,3) # badge 1 (shuffle)
u8=cv2.inpaint(u8,mask,k(6),cv2.INPAINT_TELEA)
Image.fromarray(u8).save('core_clean.png')
