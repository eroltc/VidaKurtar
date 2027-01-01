import cv2,numpy as np,json
A=cv2.imread('ref5/happy_cage.jpg');B1=cv2.resize(cv2.imread('ref3/g/core_clean2.png'),(1920,1080),interpolation=cv2.INTER_AREA)
M=np.load('/tmp/M.npy');W=cv2.warpAffine(A,M,(1920,1080),flags=cv2.INTER_CUBIC)
d=cv2.absdiff(cv2.GaussianBlur(W,(0,0),2),cv2.GaussianBlur(B1,(0,0),2)).max(2)
m=(d>34).astype(np.uint8)
reg=np.zeros_like(m);reg[150:740,240:1800]=1;reg[536:,488:1476]=0;reg[:197,370:1250]=0
m&=reg
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8))
n,l,s,_=cv2.connectedComponentsWithStats(m);keep=np.zeros_like(m)
for i in range(1,n):
  if s[i,4]>1500:keep[l==i]=1
keep=cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)))&reg
# fill holes
ff=keep.copy();h,w=ff.shape;mm=np.zeros((h+2,w+2),np.uint8);cv2.floodFill(ff,mm,(0,0),1);keep=keep|(1-ff)
keep&=reg
K=1.5;OX,OY=176,160
a=cv2.GaussianBlur(keep.astype(np.float32),(0,0),6)
a[reg==0]=0  # hard edge against panel/sign (they sit in front)
a=cv2.GaussianBlur(a,(0,0),1.2)
# to stage @1.5
SW,SH=int(2272*K),int(1280*K)
Ms=M.copy()*K;Ms[:,2]=(M[:,2]+[OX,OY])*K
Ws=cv2.warpAffine(A,Ms,(SW,SH),flags=cv2.INTER_LANCZOS4)
T=np.float32([[K,0,OX*K],[0,K,OY*K]])
As=cv2.warpAffine(a,T,(SW,SH),flags=cv2.INTER_LINEAR)
ys,xs=np.where(As>0.004);x0,y0,x1,y1=xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3
out=np.dstack([Ws,(np.clip(As,0,1)*255).astype(np.uint8)])[y0:y1,x0:x1]
cv2.imwrite('www/media/game/happy_cage.webp',out,[cv2.IMWRITE_WEBP_QUALITY,90])
meta=dict(x=round(x0/K,2),y=round(y0/K,2),w=round((x1-x0)/K,2),h=round((y1-y0)/K,2));print(json.dumps(meta))
json.dump(meta,open('ref5/happy_cage.json','w'))
# preview: composite onto game_bg
bg=cv2.imread('www/media/game/game_bg.jpg').astype(np.float32);al=out[...,3:4]/255.
bg[y0:y1,x0:x1]=out[...,:3]*al+bg[y0:y1,x0:x1]*(1-al)
cv2.imwrite('/tmp/cageprev.jpg',cv2.resize(bg.astype(np.uint8),(1420,800)))
