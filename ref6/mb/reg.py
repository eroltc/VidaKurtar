import cv2,numpy as np,json
ref=cv2.imread('../menu_buttons_ref.jpg');S=0.25;r=cv2.resize(ref,None,fx=S,fy=S,interpolation=cv2.INTER_AREA)
pos=cv2.imread('/workspace/vida-kurtar/www/media/poster.jpg')
sift=cv2.SIFT_create(4000)
mask=np.full(r.shape[:2],255,np.uint8);H_,W_=mask.shape
mask[int(H_*.6):,:int(W_*.42)]=0; mask[:int(H_*.2),:int(W_*.12)]=0
k1,d1=sift.detectAndCompute(cv2.cvtColor(r,cv2.COLOR_BGR2GRAY),mask);k2,d2=sift.detectAndCompute(cv2.cvtColor(pos,cv2.COLOR_BGR2GRAY),None)
m=cv2.BFMatcher().knnMatch(d1,d2,k=2);good=[a for a,b in m if a.distance<.7*b.distance]
A=np.float32([k1[g.queryIdx].pt for g in good])/S;B=np.float32([k2[g.trainIdx].pt for g in good])
M,inl=cv2.estimateAffinePartial2D(A,B,method=cv2.RANSAC,ransacReprojThreshold=4)
print('ref->stage',M.tolist(),'inliers',int(inl.sum()),'/',len(good),'scale',np.hypot(M[0,0],M[1,0]))
res={'ref2stage':M.tolist()}
# sprites -> ref
for n in ['sonsuz','macera','music']:
  sp0=cv2.imread(f'{n}_full.png',cv2.IMREAD_UNCHANGED);sp=cv2.resize(sp0,None,fx=S,fy=S,interpolation=cv2.INTER_AREA);sm=(sp[...,3]>200).astype(np.uint8)*255
  ka,da=sift.detectAndCompute(cv2.cvtColor(sp[...,:3],cv2.COLOR_BGR2GRAY),sm)
  kr,dr=sift.detectAndCompute(cv2.cvtColor(r,cv2.COLOR_BGR2GRAY),None) if n=='sonsuz' else (kr,dr)
  mm=cv2.BFMatcher().knnMatch(da,dr,k=2);gd=[a for a,b in mm if a.distance<.7*b.distance]
  P=np.float32([ka[g.queryIdx].pt for g in gd]);Q=np.float32([kr[g.trainIdx].pt for g in gd])
  T,il=cv2.estimateAffinePartial2D(P,Q,method=cv2.RANSAC,ransacReprojThreshold=6)
  # compose sprite->stage
  T3=np.vstack([T,[0,0,1]]);M3=np.vstack([M,[0,0,1]]);Sd=np.diag([S,S,1]);Su=np.diag([1/S,1/S,1]);C=M3@Su@T3@Sd
  h,w=sp0.shape[:2];corners=np.array([[0,0,1],[w,0,1],[0,h,1],[w,h,1]]).T;st=(C@corners)[:2]
  sc=np.hypot(C[0,0],C[1,0]);ang=np.degrees(np.arctan2(C[1,0],C[0,0]))
  res[n]={'x':float(C[0,2]),'y':float(C[1,2]),'scale':float(sc),'angle':float(ang),'w':w*sc,'h':h*sc,'inl':int(il.sum())}
  print(n,res[n])
json.dump(res,open('place.json','w'),indent=1)
