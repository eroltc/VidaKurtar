import cv2,numpy as np
G=cv2.imread('../menu_buttons_green.jpg');h,w=G.shape[:2]
hsv=cv2.cvtColor(G,cv2.COLOR_BGR2HSV).astype(np.float32)
b,g,r=[G[...,i].astype(np.float32) for i in range(3)]
# greenness: how much green exceeds max(r,b)
gx=g-np.maximum(r,b)
alpha=np.clip(1-(gx-18)/(60-18),0,1)   # gx<=18 -> opaque, gx>=60 -> transparent
# despill: clamp green to max(r,b) where spill exists
g2=np.where(gx>0,np.maximum(r,b)+np.minimum(gx,0)*0,g); g2=np.minimum(g,np.maximum(r,b)*1.0+4)
out=np.dstack([b,g2,r,alpha*255]).astype(np.uint8)
# components
m=(alpha>0.5).astype(np.uint8);n,lab,st,cen=cv2.connectedComponentsWithStats(m,8)
comps=[(st[i,cv2.CC_STAT_AREA],i) for i in range(1,n)];comps.sort(reverse=True)
for area,i in comps[:6]:
  x,y,ww,hh=st[i,:4];print(i,area,x,y,ww,hh)
np.save('alpha.npy',alpha);cv2.imwrite('keyed.png',out)
