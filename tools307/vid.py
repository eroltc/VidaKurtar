import sys;sys.path.insert(0,'.')
from plate import *
from lama import lama512
import glob,os
T=np.array(Image.open('/workspace/vida-kurtar/www/media/win3/first.jpg').convert('RGB'))
EN,info,_=plate(T,(255,84,468,117),thr=112,grow=4,gs=(3,1.2),ga=0.3,glowcol=(90,140,230),face=((190,204,240),(165,182,230)),cap=19,soft=0.75)
ER0=plate.er.astype(float);M=plate.m
M2=cv2.dilate(M,np.ones((5,5),np.uint8))
Dt=(EN.astype(float)-ER0);Dt[M2==0]=0
Tf=T.astype(float);R=Tf[75:125,240:480];tl=R.mean(2);m=tl>125;bgm=tl<90
os.makedirs('/tmp/vfo2',exist_ok=True)
fs=sorted(glob.glob('/tmp/vf/g*.png'))
for i,p in enumerate(fs):
    f=i+1;a=np.array(Image.open(p).convert('RGB'))
    if f<=16:
        r=a[75:125,240:480].astype(float).mean(2);c=r[m].mean()-r[bgm].mean();al=float(np.clip((c-5)/(77.5-5),0,1))
        if f==1:al=1.0
        if f>=15:al=0.0
        # erase whatever is left of the Turkish text in this frame (tile around plate)
        ty,tx=0,104;tile=a[ty:ty+512,tx:tx+512].copy();mm=M2[ty:ty+512,tx:tx+512]
        out=lama512(tile,mm);t2=tile.astype(float);t2[mm>0]=out[mm>0]
        b=a.astype(float);b[ty:ty+512,tx:tx+512]=t2
        b=b+al*Dt
        a=np.clip(b,0,255).astype(np.uint8);print(f,round(al,2),flush=True)
    Image.fromarray(a).save('/tmp/vfo2/g%03d.png'%f)
