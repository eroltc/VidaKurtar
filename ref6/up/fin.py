import cv2,numpy as np
from scipy.ndimage import binary_fill_holes
im=cv2.imread('scroll_raw.png');v=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);h,w=v.shape[:2]
F=np.load('F.npy').astype(np.uint8)
E=np.zeros_like(F)
cv2.ellipse(E,(118,290),(68,108),0,0,360,1,-1);cv2.rectangle(E,(118,195),(230,400),1,-1)
cv2.ellipse(E,(340,1540),(58,92),0,0,360,1,-1);cv2.fillPoly(E,[np.array([[340,1450],[600,1440],[600,1610],[340,1632]])],1)
F=F|E
hsv=cv2.cvtColor(v,cv2.COLOR_BGR2HSV);H,S,V=[hsv[...,i].astype(int) for i in range(3)]
pink=((H<=8)|(H>=170))&(S>50)&(V>140)
xx=np.arange(w)[None,:].repeat(h,0);F[(pink)&(xx>1550)]=0
F=cv2.morphologyEx(F,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
n,l,st,_=cv2.connectedComponentsWithStats(F);i=1+np.argmax(st[1:,4]);F=binary_fill_holes(l==i).astype(np.uint8)
F=cv2.morphologyEx(F,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
# smooth the silhouette (blur+threshold) and add a cartoon outline
Fs=(cv2.GaussianBlur(F.astype(np.float32),(0,0),4)>.5).astype(np.uint8)
O=cv2.dilate(Fs,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
out=v.copy();ring=(O>0)&(Fs==0);out[ring]=(10,22,42)
a=cv2.GaussianBlur(O.astype(np.float32),(0,0),1.2)
rgba=np.dstack([out,np.clip(a*255,0,255).astype(np.uint8)])
ys,xs=np.where(O>0);x0,x1,y0,y1=xs.min()-4,xs.max()+5,ys.min()-4,ys.max()+5
rgba=rgba[y0:y1,x0:x1];print('bbox',x0,y0,x1,y1,rgba.shape)
cv2.imwrite('scroll.png',rgba)
chk=rgba[...,:3].astype(float)*(rgba[...,3:]/255)+np.array([60,140,60])*(1-rgba[...,3:]/255);cv2.imwrite('/tmp/vk26/fin.jpg',chk.astype(np.uint8))
