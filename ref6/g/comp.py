import cv2,numpy as np
R=cv2.imread('refstage_clean.png').astype(np.float32);R0=cv2.imread('refstage.png');O=cv2.imread('old_bg.jpg').astype(np.float32);K=1.5
H,Wd=O.shape[:2]
a=np.zeros((H,1),np.float32)
t0,t1=int(186*K),int(1204*K);f=int(30*K)
for y in range(H):
    if t0<=y<=t1:a[y]=min(1,(y-t0)/f,(t1-y)/f)
a=np.clip(a,0,1)[...,None]*np.ones((1,Wd,1),np.float32)
def rect(x0,y0,x1,y1,feather=4):
    m=np.zeros((H,Wd),np.float32);m[int(y0*K):int(y1*K),int(x0*K):int(x1*K)]=1;return cv2.GaussianBlur(m,(0,0),feather)[...,None]
# restore old bg (already cleaned for live UI) inside the tube slot
for m in [rect(1092,905,1180,1170,2)]:a=a*(1-m)
# sign: keep ref's sign silhouette but take its (text-free) content from the old background
K=1.5;sx0,sy0,sx1,sy1=[int(v*K) for v in (900,186,1375,300)]
reg=R0[sy0:sy1,sx0:sx1];hsv=cv2.cvtColor(reg,cv2.COLOR_BGR2HSV)
sm=((hsv[...,2]>75)&((hsv[...,1]>90)|(hsv[...,2]>200))).astype(np.uint8)
sm=cv2.morphologyEx(sm,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(sm);big=1+np.argmax(st[1:,4]);sm=(l==big).astype(np.uint8)
ff=sm.copy();hh,ww=ff.shape;f2=np.zeros((hh+2,ww+2),np.uint8);cv2.floodFill(ff,f2,(0,0),1);sm|=(1-ff)
sm=cv2.dilate(sm,np.ones((5,5),np.uint8))
smf=np.zeros(a.shape[:2],np.float32);smf[sy0:sy1,sx0:sx1]=sm;smf=cv2.GaussianBlur(smf,(0,0),1.5)[...,None]
# soft drop shadow of the sign onto the board
sh=np.roll(cv2.GaussianBlur(smf[...,0],(0,0),9),int(9*K),axis=0)[...,None];R=R*(1-0.55*sh*(1-smf))
a=a*(1-smf)
out=R*a+O*(1-a)
cv2.imwrite('bg_stage.png',out.astype(np.uint8))
cv2.imwrite('/tmp/full.jpg',cv2.resize(out,(1136,640)).astype(np.uint8))
