import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
K=1.5
im=np.asarray(Image.open('core_clean.png').convert('RGB')).astype(np.float32)
def k(v):return int(round(v*K))
rng=np.random.default_rng(5)
def rowtile(x0,x1,y0,y1,sx0,sx1,feather=14):
    X0,X1,Y0,Y1,S0,S1=map(k,(x0,x1,y0,y1,sx0,sx1))
    src=im[Y0:Y1,S0:S1];sw=src.shape[1];w=X1-X0
    out=np.zeros((Y1-Y0,w,3),np.float32);x=0;f=0
    while x<w:
        t=src[:,::-1] if f else src;n=min(sw,w-x);out[:,x:x+n]=t[:,:n];x+=n;f^=1
    # match row-mean brightness of original edges (avoid seams)
    a=np.ones((Y1-Y0,w),np.float32);F=k(feather)
    ramp=np.clip(np.minimum(np.arange(w),w-1-np.arange(w))/F,0,1);a*=ramp[None,:]
    vr=np.clip(np.minimum(np.arange(Y1-Y0),Y1-Y0-1-np.arange(Y1-Y0))/(F*0.5),0,1);a*=vr[:,None]
    im[Y0:Y1,X0:X1]=im[Y0:Y1,X0:X1]*(1-a[...,None])+out*a[...,None]
# Lv sign center (wood grain is horizontal): tile from clean left part of the sign
rowtile(868,1080,48,122,800,866)
X0,X1,Y0,Y1=k(880),k(1068),k(52),k(118)
blk=im[Y0:Y1,X0-k(20):X1+k(20)].copy();bl=cv2.blur(blk,(k(55),1));bl=cv2.blur(bl,(k(25),1))
# keep fine horizontal grain: add back a little high-frequency vertical detail
hf=blk-cv2.blur(blk,(1,k(3)));bl=bl+hf*0.35
w=X1-X0+2*k(20);ramp=np.clip(np.minimum(np.arange(w),w-1-np.arange(w))/k(22),0,1)
vr=np.clip(np.minimum(np.arange(Y1-Y0),Y1-Y0-1-np.arange(Y1-Y0))/k(6),0,1)
a=(ramp[None,:]*vr[:,None])[...,None]
im[Y0:Y1,X0-k(20):X1+k(20)]=blk*(1-a)+bl*a
# banner text on the top beam
rowtile(770,1130,0,36,1135,1180,feather=18)
u8=np.clip(im,0,255).astype(np.uint8)
# booster labels: inpaint text box but keep the red wand
hsv=cv2.cvtColor(u8,cv2.COLOR_RGB2HSV)
mask=np.zeros(u8.shape[:2],np.uint8)
for (x0,y0,x1,y1) in ((514,972,654,1030),(1226,972,1398,1030)):
    mask[k(y0):k(y1),k(x0):k(x1)]=255
red=((hsv[...,0]<8)|(hsv[...,0]>170))&(hsv[...,1]>150)&(hsv[...,2]>60)
red=cv2.dilate(red.astype(np.uint8),np.ones((5,5),np.uint8))
mask[red>0]=0
u8=cv2.inpaint(u8,mask,k(5),cv2.INPAINT_TELEA)
# light grain noise on inpainted area
n=cv2.GaussianBlur(rng.normal(0,1,u8.shape[:2]).astype(np.float32),(0,0),1.2);n=cv2.resize(cv2.resize(n,None,fx=1,fy=0.25),(u8.shape[1],u8.shape[0]))
f=u8.astype(np.float32);f[mask>0]+=n[mask>0,None]*6;u8=np.clip(f,0,255).astype(np.uint8)
o=Image.fromarray(u8);d=ImageDraw.Draw(o)
F='/workspace/vida-kurtar/www/fonts/baloo2.ttf'
def label(t,cx,cy,maxw):
    size=k(62)
    while True:
        fnt=ImageFont.truetype(F,size);fnt.set_variation_by_axes([800])
        b=d.textbbox((0,0),t,font=fnt,stroke_width=k(3))
        if b[2]-b[0]<=k(maxw):break
        size-=2
    w,h=b[2]-b[0],b[3]-b[1];x,y=k(cx)-w/2-b[0],k(cy)-h/2-b[1]
    sh=Image.new('L',o.size,0);ImageDraw.Draw(sh).text((x+k(1),y+k(3)),t,font=fnt,fill=150,stroke_width=k(3),stroke_fill=150)
    sh=sh.filter(ImageFilter.GaussianBlur(k(2)));o.paste((90,45,8),(0,0),sh)
    d.text((x,y),t,font=fnt,fill=(92,47,12),stroke_width=k(3),stroke_fill=(250,214,140))
label('Temizle',592,1001,168)
label('Karıştır',1311,1001,180)
o.save('core_clean2.png')
o.crop((k(470),k(930),k(1440),k(1060))).convert('RGB').save('/tmp/lab.jpg')
o.crop((k(690),0,k(1250),k(190))).convert('RGB').save('/tmp/top3.jpg')
