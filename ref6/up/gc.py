import cv2,numpy as np
from scipy.ndimage import binary_fill_holes
im=cv2.imread('scroll_raw.png');s=0.5;v=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);h,w=v.shape[:2]
hsv=cv2.cvtColor(v,cv2.COLOR_BGR2HSV);H,S,V=[hsv[...,i].astype(int) for i in range(3)]
m=((H>=8)&(H<=28)&(S>=25)&(S<=120)&(V>=150)).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(m);i=1+np.argmax(st[1:,4]);S0=binary_fill_holes(l==i).astype(np.uint8)
S0=cv2.morphologyEx(S0,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
cnt,_=cv2.findContours(S0,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);hull=cv2.convexHull(max(cnt,key=cv2.contourArea))
HM=np.zeros((h,w),np.uint8);cv2.fillPoly(HM,[hull],1);HM=cv2.dilate(HM,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(81,81)))
gm=np.full((h,w),cv2.GC_BGD,np.uint8);gm[HM>0]=cv2.GC_PR_BGD;gm[cv2.dilate(S0,np.ones((15,15),np.uint8))>0]=cv2.GC_PR_FGD;gm[cv2.erode(S0,np.ones((41,41),np.uint8))>0]=cv2.GC_FGD
# sky / characters as definite bg
blue=(H>=95)&(H<=130)&(S>60);gm[blue&(gm!=cv2.GC_FGD)]=cv2.GC_BGD
bg=np.zeros((1,65),np.float64);fg=np.zeros((1,65),np.float64)
cv2.grabCut(v,gm,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
F=((gm==cv2.GC_FGD)|(gm==cv2.GC_PR_FGD)).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(F);i=1+np.argmax(st[1:,4]);F=binary_fill_holes(l==i).astype(np.uint8)
np.save('F.npy',F)
chk=v.copy();chk[F==0]=(0,200,0);cv2.imwrite('/tmp/vk26/gc1.jpg',chk)
