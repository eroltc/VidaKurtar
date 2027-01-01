import cv2,numpy as np
im=cv2.imread('r2.png');H,W=im.shape[:2];k=4544/1024
x0,x1,y0,y1=int(198*k)+4,int(828*k)-4,int(16*k)+4,int(348*k)-4
lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
L=lab[...,0]
m=((L>66)|((hsv[...,1]>110)&(hsv[...,2]>110)&((hsv[...,0]<5)|(hsv[...,0]>25)))).astype(np.uint8)
roi=np.zeros_like(m);roi[y0:y1,x0:x1]=1
sx0,sx1,sy1=int(412*k),int(608*k),int(54*k);roi[:sy1,sx0:sx1]=0
m=cv2.morphologyEx(m*roi,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
mask=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(71,71)))
src=im.astype(np.float32);fr=((1-mask)*roi)[y0:y1,x0:x1].astype(np.float32);S=src[y0:y1,x0:x1]
num=cv2.GaussianBlur(S*fr[...,None],(0,0),150);den=cv2.GaussianBlur(fr,(0,0),150)[...,None]+1e-4
ill=num/den;R=S/np.maximum(ill,1);h,w=fr.shape;rng=np.random.default_rng(3)
cnt=fr.sum(1);good=np.where(cnt>=80)[0];print('good rows',len(good),h)
out=np.zeros_like(R)
for y in range(h):
  yy=y if cnt[y]>=80 else good[np.argmin(abs(good-y))]
  pool=R[yy][fr[yy]>0];n=len(pool);x=0
  while x<w:
    seg=int(rng.integers(150,400));o=int(rng.integers(0,n))
    idx=(o+np.arange(min(seg,w-x)))%n;out[y,x:x+len(idx)]=pool[idx];x+=len(idx)
out=cv2.GaussianBlur(out,(3,1),0)
res=out*ill
# keep sign region original
keep=1-roi[y0:y1,x0:x1].astype(np.float32);keep=cv2.GaussianBlur(keep,(0,0),2)[...,None]
fin=src.copy();fin[y0:y1,x0:x1]=S*keep+res*(1-keep)
fin=np.clip(fin,0,255).astype(np.uint8);cv2.imwrite('clean1.png',fin)
cv2.imwrite('/tmp/z.jpg',cv2.resize(fin[0:1100,700:2700],(1200,660)))
cv2.imwrite('/tmp/cl.jpg',cv2.resize(fin,(1400,630)))
