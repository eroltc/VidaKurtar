import cv2,numpy as np
im0=cv2.imread('bg_stage.png')   # fresh from comp.py
im=im0.astype(np.float32)
cx,cy,r=230,390,94
hard=np.zeros(im.shape[:2],np.uint8);cv2.circle(hard,(cx,cy),r,1,-1)
post=np.zeros_like(hard);post[:,214:]=1
src=np.roll(im,-(2*r+10),axis=0)
tmp=np.where((hard&post)[...,None]>0,src,im).astype(np.uint8)
inp=tmp.astype(np.float32).copy()
for x in range(cx-r-2,214):
    ys=np.where(hard[:,x])[0]
    if not len(ys):continue
    a,b=ys.min()-4,ys.max()+4;ca=inp[a-3:a,x].mean(0);cb=inp[b:b+3,x].mean(0)
    t=np.linspace(0,1,b-a)[:,None];inp[a:b,x]=ca*(1-t)+cb*t
fill=np.where(post[...,None]>0,src,inp)
m=cv2.GaussianBlur(hard.astype(np.float32),(0,0),3)[...,None]
im=im*(1-m)+fill*m
cv2.imwrite('bg_stage.png',im.astype(np.uint8))
cv2.imwrite('/tmp/pz7.jpg',im[260:520,100:380].astype(np.uint8))
