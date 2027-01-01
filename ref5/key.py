import cv2,numpy as np,json
im=cv2.imread('happy_green.jpg').astype(np.float32)
ycc=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2YCrCb).astype(np.float32)
BG=np.array([31,187,25],np.float32);bcr,bcb=60,78
d=np.hypot(ycc[...,1]-bcr,ycc[...,2]-bcb)
a=np.clip((d-16)/(38-16),0,1)
a=cv2.GaussianBlur(a,(0,0),0.6)
# matte cleanup: remove specks, fill holes inside bodies
solid=(a>0.5).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(solid,8)
order=np.argsort(-st[1:,4])[:6]+1
order=[o for o in order if st[o,4]>5000]
keep=np.isin(lab,order)
# holes: fill small background islands inside animals (e.g. between arm and body are true holes -> keep if large)
inv=(~keep).astype(np.uint8);n2,l2,s2,_=cv2.connectedComponentsWithStats(inv,4)
for i in range(1,n2):
    if s2[i,4]<60:keep[l2==i]=True
near=cv2.dilate(keep.astype(np.uint8),np.ones((5,5),np.uint8))>0
a=np.where(near,a,0);a[keep&(a<0.5)]=np.maximum(a[keep&(a<0.5)],0.5)
# unmix colour on soft edges, then despill green
A=a[...,None];fg=np.where(A>0.02,(im-(1-A)*BG)/np.maximum(A,0.02),im);fg=np.clip(fg,0,255)
b,g,r=fg[...,0],fg[...,1],fg[...,2]
edge=(a<0.995)
lim=np.maximum(r,b)*1.0+8
spill=edge&(g>lim);g[spill]=lim[spill]
# light 1px choke so no green halo remains
a=cv2.erode(a,np.ones((2,2),np.uint8))
out=np.dstack([b,g,r,a*255]).astype(np.uint8)
# split giraffe/lion: cut where they touch (tail tuft on overalls, hoof on foot), then re-label
K=1.75
merged=lab[int(250*K),int(470*K)];assert merged==lab[int(230*K),int(690*K)]
reg=(lab==merged).astype(np.uint8)
cut=reg.copy();cv2.line(cut,(1060,625),(1060,735),0,6);cv2.polylines(cut,[np.array([(1046,812),(1031,833),(1021,847),(1015,858),(1011,872)],np.int32)],False,0,3)
nn,ll,ss,_=cv2.connectedComponentsWithStats(cut,8)
big=np.argsort(-ss[1:,4])[:2]+1
gl=ll[int(250*K),int(470*K)];lio=ll[int(230*K),int(690*K)];assert gl!=lio,'still connected'
gm=(ll==gl);lm=(ll==lio)
# leftovers (cut pixels, tiny bits) -> nearest of the two
rest=reg.astype(bool)&~gm&~lm
dg=cv2.distanceTransform((~gm).astype(np.uint8),cv2.DIST_L2,3);dl=cv2.distanceTransform((~lm).astype(np.uint8),cv2.DIST_L2,3)
gm=gm|(rest&(dg<=dl));lm=lm|(rest&(dl<dg))
newid=lab.max()+1;lab[lm]=newid
st=list(st)+[None]
for o,mm in ((merged,gm),(len(st)-1,lm)):
    ys,xs=np.where(mm);st[o]=np.array([xs.min(),ys.min(),xs.max()-xs.min()+1,ys.max()-ys.min()+1,len(xs)])
st=np.array(st,dtype=object);order=list(order)+[len(st)-1]
lab[lab==newid]=len(st)-1
names=[]
boxes=sorted([list(st[i]) for i in order],key=lambda s:s[0])
ids=['sq','gh','gi','li','do'];meta={}
for k,(x,y,w,h,_) in enumerate(boxes):
    i=[j for j in order if list(st[j][:4])==[x,y,w,h]][0]
    m=(cv2.dilate((lab==i).astype(np.uint8),np.ones((7,7),np.uint8))>0)&~((lab>0)&(lab!=i))
    p=12;x0,y0,x1,y1=max(0,x-p),max(0,y-p),min(im.shape[1],x+w+p),min(im.shape[0],y+h+p)
    c=out[y0:y1,x0:x1].copy();c[...,3]=(c[...,3]*m[y0:y1,x0:x1]).astype(np.uint8)
    cv2.imwrite(f'/workspace/vida-kurtar/www/media/win/{ids[k]}.png',c,[cv2.IMWRITE_PNG_COMPRESSION,9])
    meta[ids[k]]=dict(x=int(x0),y=int(y0),w=int(x1-x0),h=int(y1-y0))
print(json.dumps(meta))
# preview on dark + on magenta to see fringe
pv=np.zeros_like(im);pv[:]=(60,20,90)
al=out[...,3:4].astype(np.float32)/255;cmp_=out[...,:3]*al+pv*(1-al)
cv2.imwrite('/tmp/keyprev.jpg',cv2.resize(cmp_.astype(np.uint8),(1024,576)))
cv2.imwrite('/tmp/keyzoom.jpg',cmp_[380:780,380:780].astype(np.uint8))
