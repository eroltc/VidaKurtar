import cv2,numpy as np
im=cv2.imread('clean1.png');g=cv2.imread('/workspace/vida-kurtar/www/media/game/game_bg.jpg')
T=g[895:1185,1060:1245].copy()  # tube template
tm=np.ones(T.shape[:2],np.uint8)*255
# interior channel in template (coords within T): approx x 40..148 , y 60..280
tm[55:285,38:150]=0
best=None
ref=im[1450:2046,2050:2500]
for s in np.arange(1.70,1.98,0.01):
  t=cv2.resize(T,None,fx=s,fy=s);mm=cv2.resize(tm,None,fx=s,fy=s,interpolation=cv2.INTER_NEAREST)
  r=cv2.matchTemplate(ref,t,cv2.TM_SQDIFF,mask=mm);mn,_,loc,_=cv2.minMaxLoc(r);mn/= (mm>0).sum()
  if best is None or mn<best[0]: best=(mn,s,loc)
print(best)
mn,s,(lx,ly)=best
t=cv2.resize(T,None,fx=s,fy=s)
a=np.zeros(t.shape[:2],np.float32);a[int(50*s):int(284*s),int(60*s):int(128*s)]=1;a=cv2.GaussianBlur(a,(0,0),2)[...,None]
X,Y=2050+lx,1450+ly
roi=im[Y:Y+t.shape[0],X:X+t.shape[1]].astype(np.float32)
im[Y:Y+t.shape[0],X:X+t.shape[1]]=(roi*(1-a)+t*a).astype(np.uint8)
print('tube r2 rect',X,Y,t.shape[1],t.shape[0],'scale',s)
cv2.imwrite('clean2.png',im);cv2.imwrite('/tmp/tube2.png',im[Y-20:Y+t.shape[0]+20,X-20:X+t.shape[1]+20])
