import cv2,numpy as np
W=cv2.imread('refstage.png');K=1.5
X0,X1,Y0,Y1=[int(v*K) for v in (669,1643,216,896)]
crop=W[Y0:Y1,X0:X1].copy()
hsv=cv2.cvtColor(crop,cv2.COLOR_BGR2HSV);lab=cv2.cvtColor(crop,cv2.COLOR_BGR2LAB)
L=lab[...,0].astype(int)
m=((L>92)|(hsv[...,1]>150)&(hsv[...,2]>90)).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,l,s,_=cv2.connectedComponentsWithStats(m)
mm=np.zeros_like(m)
for i in range(1,n):
    if s[i,4]>400:mm[l==i]=1
# fill holes inside plates (dark crosses), then dilate for outline+shadow
ff=mm.copy();h,w=ff.shape;f2=np.zeros((h+2,w+2),np.uint8);cv2.floodFill(ff,f2,(0,0),1);mm|=(1-ff)
mm=cv2.dilate(mm,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
print('mask frac',mm.mean())
cv2.imwrite('/tmp/bm.jpg',np.dstack([crop[...,0]//2,crop[...,1]//2,np.maximum(crop[...,2]//2,mm*255)])[::2,::2])
np.save('/tmp/bmask.npy',mm)
