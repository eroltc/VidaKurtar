import cv2,numpy as np
W=cv2.imread('refstage.png');K=1.5
X0,X1,Y0,Y1=[int(v*K) for v in (669,1643,216,896)]
h,w=Y1-Y0,X1-X0;rng=np.random.default_rng(11)
def nz(sy,sx,sig=1):
    a=rng.standard_normal((max(2,h//sy),max(2,w//sx))).astype(np.float32);return cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC)
img=np.zeros((h,w,3),np.float32)
base=np.array([30,47,72],np.float32)  # BGR dark walnut
PH=int(29*K);y=-int(rng.integers(0,PH))
lum=np.zeros((h,w),np.float32)
grain=0.6*nz(3,70)+0.5*nz(1,24)+0.35*nz(1,8)
streak=np.clip(nz(2,60),0,None)**2
seams=np.zeros((h,w),np.float32);hi=np.zeros((h,w),np.float32)
tone=np.ones((h,1),np.float32)
while y<h:
    ph=PH+int(rng.integers(-6,7));a=max(0,y);b=min(h,y+ph)
    tone[a:b]=1+rng.uniform(-.14,.14)
    # butt joints occasionally
    if b>a:
        for _ in range(rng.integers(0,2)):
            jx=int(rng.integers(40,w-40));seams[a:b,jx:jx+3]=1
    if 0<=y<h:seams[y:y+3]=1;hi[min(h-1,y+3):min(h,y+5)]=1
    y+=ph
seams=cv2.GaussianBlur(seams,(0,0),1.0);hi=cv2.GaussianBlur(hi,(0,0),1.0)
lum=tone*(1+0.24*grain+0.22*streak)
img=base*lum[...,None]
img*= (1-0.75*seams)[...,None]; img+= (hi*14)[...,None]
# fine dark grain lines
lines=(nz(1,110)>1.0).astype(np.float32);lines=cv2.GaussianBlur(lines,(0,0),.8);img*=(1-.42*lines)[...,None]
# inner shadow towards frame + top shadow below sign
yy,xx=np.mgrid[0:h,0:w].astype(np.float32);d=np.minimum.reduce([xx,w-1-xx,yy,h-1-yy])
img*=(0.55+0.45*np.clip(d/(26*K),0,1)**0.7)[...,None]
# match ref's local tone: blend low-freq of visible ref
crop=W[Y0:Y1,X0:X1].astype(np.float32);mm=np.load('/tmp/bmask.npy').astype(bool)
sign=np.zeros_like(mm);pass
f=cv2.GaussianBlur(mm.astype(np.float32),(0,0),3)[...,None]
f[sign]=0
# keep original ref in a thin band at the frame edges for a seamless join
edge=np.clip(1-d/(10*K),0,1)[...,None];f=f*(1-edge)
# board fully replaced (not just masked area) for uniform look, except edge band + sign
f2=np.maximum(f,(1-edge))*(~sign[...,None])
out=crop*(1-f2)+img*f2
W2=W.copy();W2[Y0:Y1,X0:X1]=np.clip(out,0,255).astype(np.uint8);cv2.imwrite('refstage_clean.png',W2)
cv2.imwrite('/tmp/bf.jpg',W2[int(200*K):int(910*K),int(640*K):int(1670*K)][::2,::2])
cv2.imwrite('/tmp/bfz.jpg',np.hstack([W2[Y0:Y0+400,X0:X0+500],W[Y0:Y0+400,X0:X0+500]]))
