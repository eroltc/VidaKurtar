import cv2,numpy as np
from scipy.ndimage import median_filter,binary_fill_holes
im=cv2.imread('scroll_raw.png');s=0.5;v=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);h,w=v.shape[:2]
hsv=cv2.cvtColor(v,cv2.COLOR_BGR2HSV);H,S,V=[hsv[...,i].astype(int) for i in range(3)]
m=((H>=8)&(H<=28)&(S>=25)&(S<=120)&(V>=150)).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(m);i=1+np.argmax(st[1:,4]);S0=binary_fill_holes(l==i).astype(np.uint8)
S0=cv2.morphologyEx(S0,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
# include dark outline: dilate a bit
S1=cv2.dilate(S0,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
ys=np.where(S1.any(1))[0];print('rows',ys.min(),ys.max(),w,h)
xl=np.array([np.argmax(S1[y]) if S1[y].any() else -1 for y in range(h)]);xr=np.array([w-1-np.argmax(S1[y][::-1]) if S1[y].any() else -1 for y in range(h)])
np.save('edges.npy',np.stack([xl,xr]))
cut=np.dstack([v,S1*255]);cv2.imwrite('cut0.png',cut)
chk=v.copy();chk[S1==0]=(0,200,0);cv2.imwrite('/tmp/vk26/cut0.jpg',chk)
for y in range(0,h,40):print(y,xl[y],xr[y])
