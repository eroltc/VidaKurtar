import sys;sys.path.insert(0,'.')
from reletter import *
from lama import inpaint
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter
FRED='/usr/share/fonts/truetype/sand-box/google/Fredoka/'
import glob;FP=glob.glob(FRED+'*.ttf')[0]
src='/workspace/vida-kurtar/www/media/game/space_bg.webp'
im=Image.open(src).convert('RGB');a=np.array(im);H,W=a.shape[:2]
x0,y0,x1,y1=500,178,945,248
r=a[y0:y1,x0:x1].astype(int);lum=r.mean(2)
t=(lum>140).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(t,8);k=np.zeros_like(t)
for i in range(1,n):
    if st[i,cv2.CC_STAT_AREA]>15:k[lab==i]=1
ys,xs=np.where(k);bx0,by0,bx1,by1=xs.min()+x0,ys.min()+y0,xs.max()+x0,ys.max()+y0;print('bbox',bx0,by0,bx1,by1)
bots=[st[i,1]+st[i,3] for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>15];base=int(np.median(bots))+y0
m=np.zeros((H,W),np.uint8);m[y0:y1,x0:x1]=cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
er=inpaint(a,m,scale=1.0)
# text
f=ImageFont.truetype(FP,60);
try:f.set_variation_by_axes([600,100])
except Exception as e:print(e)
cap=base-by0;hb=f.getbbox('H',anchor='ls');S=60*cap/(hb[3]-hb[1]);f=ImageFont.truetype(FP,int(round(S)))
try:f.set_variation_by_axes([600,100])
except Exception:pass
txt=sys.argv[2] if len(sys.argv)>2 else 'Save the Animals'
L=Image.new('L',(W,H),0);d=ImageDraw.Draw(L);tw=d.textlength(txt,font=f)
d.text(((bx0+bx1)/2-tw/2,base),txt,font=f,fill=255,anchor='ls')
Lm=np.array(L,np.float32)/255
glow=cv2.GaussianBlur(Lm,(0,0),7)*1.4+cv2.GaussianBlur(Lm,(0,0),2.5)*0.8
o=er.astype(np.float32)
g=np.clip(glow,0,1)[...,None];o=o*(1-g*0.55)+np.array([40,190,255],np.float32)*g*0.55
yy=np.arange(H)[:,None];tt=np.clip((yy-(base-cap))/cap,0,1)[...,None]
face=np.array([225,252,255],np.float32)*(1-tt)+np.array([165,232,252],np.float32)*tt
o=o*(1-Lm[...,None])+face*Lm[...,None]
o=np.clip(o,0,255).astype(np.uint8)
Image.fromarray(np.vstack([a[140:300,400:1040],o[140:300,400:1040]])).save(sys.argv[1])
import os;os.makedirs('/workspace/vida-kurtar/www/media/en/game',exist_ok=True)
Image.fromarray(o).save('/workspace/vida-kurtar/www/media/en/game/space_bg.webp',quality=92,method=6)
