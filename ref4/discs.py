import cv2,numpy as np,json
im=cv2.imread('harita.jpg');hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
H,S,V=[hsv[...,i].astype(int) for i in range(3)]
m=((H>=9)&(H<=19)&(S>140)&(V>120)&(V<218)).astype(np.uint8)*255
dk=cv2.dilate(((V<125)).astype(np.uint8)*255,np.ones((3,3),np.uint8),iterations=2);m[dk>0]=0
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))
n,lab,st,cen=cv2.connectedComponentsWithStats(m)
vis=im.copy();out=[]
for i in range(1,n):
    x,y,w,h,a=st[i]
    if 1500<a<14000 and 45<w<160 and 30<h<120 and 1.05<w/h<2.0 and a/(w*h)>0.55:
        cs,_=cv2.findContours((lab[y:y+h,x:x+w]==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        c=max(cs,key=cv2.contourArea)
        if len(c)<5:continue
        (ex,ey),(ma,mi),ang=cv2.fitEllipse(c)
        out.append(dict(x=round(x+ex,1),y=round(y+ey,1),w=round(max(ma,mi)),h=round(min(ma,mi)),a=int(a)))
        cv2.ellipse(vis,((x+ex,y+ey),(ma,mi),ang),(255,0,255),3)
print(len(out));print(out)
cv2.imwrite('/tmp/discmask.jpg',cv2.resize(m,(1024,439)));cv2.imwrite('/tmp/discvis2.jpg',cv2.resize(vis,(1024,439)))
json.dump(out,open('discs_raw.json','w'))
