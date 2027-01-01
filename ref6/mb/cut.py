import cv2,numpy as np
K=cv2.imread('keyed.png',cv2.IMREAD_UNCHANGED);a=K[...,3].astype(np.float32)/255
m=(a>0.5).astype(np.uint8);n,lab,st,cen=cv2.connectedComponentsWithStats(m,8)
boxes={'sonsuz':(2115,412,3546,1276),'macera':(2098,1755,3629,1206),'music':(198,91,663,709)}
for name,(x,y,w,h) in boxes.items():
  idx=lab[y+h//2,x+w//2] if name!='sonsuz' else None
  # take all components whose bbox lies inside this box
  keep=np.zeros_like(m)
  for i in range(1,n):
    bx,by,bw,bh,ar=st[i]
    if ar>200 and bx>=x-5 and by>=y-5 and bx+bw<=x+w+5 and by+bh<=y+h+5: keep|=(lab==i).astype(np.uint8)
  keep=cv2.dilate(keep,np.ones((5,5),np.uint8))
  P=40;x0,y0,x1,y1=max(0,x-P),max(0,y-P),x+w+P,y+h+P
  c=K[y0:y1,x0:x1].copy();al=(c[...,3].astype(np.float32)/255)*keep[y0:y1,x0:x1]
  # tighten edge by 1px & feather
  al=cv2.erode(al,np.ones((3,3),np.uint8));al=cv2.GaussianBlur(al,(0,0),1.0)
  c[...,3]=(np.clip(al,0,1)*255).astype(np.uint8)
  # edge despill: on semi-transparent pixels pull green to rb-average
  e=(al>0.02)&(al<0.98);bb,gg,rr=[c[...,i].astype(np.float32) for i in range(3)];gg=np.where(e,np.minimum(gg,(bb+rr)/2+6),gg);c[...,1]=gg.astype(np.uint8)
  cv2.imwrite(f'{name}_full.png',c);print(name,c.shape)
