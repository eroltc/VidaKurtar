import sys;sys.path.insert(0,'.')
from logo import *
from lama import inpaint
LUCK='/usr/share/fonts/truetype/sand-box/google/Luckiest Guy/LuckiestGuy-Regular.ttf'
src='/workspace/vida-kurtar/www/media/user/user_bg.jpg'
arr=np.array(Image.open(src).convert('RGB'));H,W=arr.shape[:2];A=arr.astype(int)
R,G,B=A[...,0],A[...,1],A[...,2];lum=A.mean(2)
def rmask(rect,cond,grow=5,minarea=10):
    x0,y0,x1,y1=rect;c=cond[y0:y1,x0:x1].astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(c,8);k=np.zeros_like(c)
    for i in range(1,n):
        if st[i,cv2.CC_STAT_AREA]>minarea:k[lab==i]=1
    m=np.zeros((H,W),np.uint8);m[y0:y1,x0:x1]=cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*grow+1,2*grow+1)))
    ys,xs=np.where(k);return m,(xs.min()+x0,ys.min()+y0,xs.max()+x0,ys.max()+y0),k
sky=(R>225)&(G>150)&(B<200)&(G>R*0.62)
cloud=(lum>215)&((R-B)<60)
# 1 title + subtitle (keep arrows)
mt,bt,_=rmask((630,25,1665,236),~sky&~cloud,grow=6,minarea=30)
arrows=np.zeros((H,W),np.uint8);arrows[186:211,889:944]=1;arrows[187:211,1304:1358]=1
mt[arrows>0]=0
ced=mt[204:216,1262:1300].copy()
endz=np.zeros((H,W),np.uint8);endz[196:236,630:800]=1;endz[196:236,1480:1670]=1
ttl=(((R>180)&(G<125))|(lum<75)).astype(np.uint8)*endz
ttl=cv2.dilate(ttl,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))*endz
mt[204:,:]=0;mt[204:216,1262:1300]=ced;mt|=ttl
# 2 board heading navy
m2,b2,_=rmask((700,240,1500,330),(lum<80)&(B>=R-5),grow=5)
# 3 green sign
m3,b3,_=rmask((110,160,324,215),(lum<95)&(G<R+40),grow=5)
# 4 flag letters
redm=((R>110)&(G<75)).astype(np.uint8);flm=cv2.morphologyEx(redm,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))
m4,b4,_=rmask((1930,80,2120,262),(R>200)&(G>140)&(B<130)&(flm>0),grow=5)
M=mt|m2|m3|m4
print('boxes',bt,b2,b3,b4)
er=arr.copy() if len(sys.argv)>1 else inpaint(arr,M,scale=float(sys.argv[0:1] and 0.6))
np.save('/tmp/user_er.npy',er)
ov=arr.copy();ov[M>0]=(ov[M>0]*0.3+np.array([0,255,0])*0.7).astype(np.uint8)
Image.fromarray(ov[0:360]).resize((1104,180)).save('/tmp/u_mask.png')
