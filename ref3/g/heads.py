import cv2,numpy as np,json
K=1.5
im=cv2.imread('core_clean.png')
B={'sq':(425,205,605,440),'gh':(665,205,835,423),'gi':(878,180,1112,423),'li':(1168,190,1458,423),'do':(1448,340,1618,560)}
out={}
for n,(x0,y0,x1,y1) in B.items():
    X0,Y0,X1,Y1=[int(v*K) for v in (x0,y0,x1,y1)]
    c=im[Y0:Y1,X0:X1].copy();h,w=c.shape[:2]
    hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV)
    grey=((hsv[...,1]<70)&(hsv[...,2]<150)&(hsv[...,2]>15)).astype(np.float32)
    col=grey.mean(0)
    bars=np.zeros((h,w),np.uint8)
    cols=col>0.55
    bars[:,cols]=1
    bars=(bars&(grey>0)).astype(np.uint8)|np.repeat(cols[None,:],h,0).astype(np.uint8)*0
    bars=cv2.morphologyEx(bars,cv2.MORPH_CLOSE,np.ones((15,3),np.uint8))
    bars=cv2.dilate(bars,np.ones((3,5),np.uint8))
    yy,xx=np.mgrid[:h,:w]
    e=((xx-w/2)/(w/2))**2+((yy-h/2)/(h/2))**2
    a=np.clip((1.0-e)/0.25,0,1)
    a*=np.clip((h-yy)/(h*0.12),0,1)
    head=np.dstack([c,(a*255).astype(np.uint8)])
    cv2.imwrite(f'head_{n}.png',head,[cv2.IMWRITE_PNG_COMPRESSION,9])
    out[n]=dict(x=x0+176,y=y0+160,w=x1-x0,h=y1-y0,bars=int(cols.sum()))
print(json.dumps(out))
json.dump(out,open('heads.json','w'))
