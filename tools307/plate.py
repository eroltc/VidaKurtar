import sys;sys.path.insert(0,'.')
from lama import inpaint
import numpy as np,cv2,glob
from PIL import Image,ImageDraw,ImageFont
FP=glob.glob('/usr/share/fonts/truetype/sand-box/google/Fredoka/*.ttf')[0]
def fnt(S):
    f=ImageFont.truetype(FP,int(round(S)))
    try:f.set_variation_by_axes([600,100])
    except Exception:pass
    return f
def plate(a,rect,txt='Save the Animals',thr=140,grow=7,glowcol=(40,190,255),face=((225,252,255),(165,232,252)),gs=(7,2.5),ga=0.55,cap=None,base=None,soft=0):
    H,W=a.shape[:2];x0,y0,x1,y1=rect
    r=a[y0:y1,x0:x1].astype(int);lum=r.mean(2);t=(lum>thr).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(t,8);k=np.zeros_like(t)
    for i in range(1,n):
        if st[i,cv2.CC_STAT_AREA]>6:k[lab==i]=1
    ys,xs=np.where(k);bx0,by0,bx1,by1=xs.min()+x0,ys.min()+y0,xs.max()+x0,ys.max()+y0
    bots=[st[i,1]+st[i,3] for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>6];base=base or int(np.median(bots))+y0
    m=np.zeros((H,W),np.uint8);m[y0:y1,x0:x1]=cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*grow+1,2*grow+1)))
    er=inpaint(a,m,scale=1.0)
    cap=cap or base-by0;f=fnt(60);hb=f.getbbox('H',anchor='ls');f=fnt(60*cap/(hb[3]-hb[1]))
    L=Image.new('L',(W,H),0);d=ImageDraw.Draw(L);tw=d.textlength(txt,font=f)
    d.text(((bx0+bx1)/2-tw/2,base),txt,font=f,fill=255,anchor='ls')
    Lm=np.array(L,np.float32)/255
    if soft:Lm=cv2.GaussianBlur(Lm,(0,0),soft)
    glow=cv2.GaussianBlur(Lm,(0,0),gs[0])*1.4+cv2.GaussianBlur(Lm,(0,0),gs[1])*0.8
    o=er.astype(np.float32);g=np.clip(glow,0,1)[...,None];o=o*(1-g*ga)+np.array(glowcol,np.float32)*g*ga
    yy=np.arange(H)[:,None];tt=np.clip((yy-(base-cap))/cap,0,1)[...,None]
    fc=np.array(face[0],np.float32)*(1-tt)+np.array(face[1],np.float32)*tt
    o=o*(1-Lm[...,None])+fc*Lm[...,None]
    plate.er=er;plate.m=m
    return np.clip(o,0,255).astype(np.uint8),(bx0,by0,bx1,by1,base,cap),k
if __name__=='__main__':
    src='/workspace/vida-kurtar/www/media/win3/first.jpg'
    a=np.array(Image.open(src).convert('RGB'))
    o,info,_=plate(a,(255,84,468,117),thr=112,grow=4,gs=(3,1.2),ga=0.3,glowcol=(90,140,230),face=((190,204,240),(165,182,230)),cap=19,soft=0.75)
    print(info)
    Image.fromarray(np.vstack([a[50:200,150:570],o[50:200,150:570]])).resize((840,600),Image.NEAREST).save(sys.argv[1])
    import os;os.makedirs('/workspace/vida-kurtar/www/media/en/win3',exist_ok=True)
    Image.fromarray(o).save('/workspace/vida-kurtar/www/media/en/win3/first.jpg',quality=92)
