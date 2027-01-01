import cv2,numpy as np
im=cv2.imread('../g1920.png')
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(int)
H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]
wood=(H>=8)&(H<=24)&(S>110)&(V>110)
scr=(S>120)&(V>90)&(((H>125)&(H<160))|(H<8)|(H>170)|((H>35)&(H<80))|((H>=8)&(H<=30)))
m=(wood|scr).astype(np.uint8)
roi=np.zeros_like(m);roi[380:880,450:1520]=1
roi[845:,480:720]=0;roi[845:,1190:1440]=0
m=m*roi
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(m)
keep=np.zeros_like(m)
for i in range(1,n):
    if st[i,4]>3000: keep[lab==i]=1
ys,xs=np.nonzero(keep);print('bbox',xs.min(),xs.max(),ys.min(),ys.max())
cv2.imwrite('pilemask.png',keep*255)
vis=im.copy();vis[keep>0]=(vis[keep>0]*0.3+np.array([255,0,255])*0.7).astype(np.uint8)
cv2.rectangle(vis,(490,425),(1480,840),(0,255,0),2)
cv2.imwrite('pilevis.jpg',cv2.resize(vis[300:950,350:1650],(1040,520)))
