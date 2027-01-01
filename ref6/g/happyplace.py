import cv2,numpy as np,json
bg=cv2.imread('bg_stage.png').astype(np.float32);K=1.5
P={'sq':(194,915,440),'gh':(410,905,380),'gi':(545,885,480),'li':(1845,900,470),'do':(2052,905,300)}
out=bg.copy();meta={}
for n,(cx,by,h) in P.items():
    s=cv2.imread(f'../../ref5/full/{n}.png',cv2.IMREAD_UNCHANGED)
    # crop to alpha bbox
    ys,xs=np.where(s[...,3]>8);s=s[ys.min():ys.max()+1,xs.min():xs.max()+1]
    H=int(h*K);Wd=int(s.shape[1]*H/s.shape[0]);s=cv2.resize(s,(Wd,H),interpolation=cv2.INTER_AREA).astype(np.float32)
    x0=int(cx*K-Wd/2);y0=int(by*K-H)
    a=s[...,3:]/255;out[y0:y0+H,x0:x0+Wd]=s[...,:3]*a+out[y0:y0+H,x0:x0+Wd]*(1-a)
    meta[n]=dict(x=round(x0/K,1),y=round(y0/K,1),w=round(Wd/K,1),h=round(H/K,1))
print(json.dumps(meta));json.dump(meta,open('happy_pos.json','w'))
cv2.imwrite('/tmp/hp1.jpg',np.hstack([out[int(380*K):int(930*K),int(30*K):int(680*K)],out[int(380*K):int(930*K),int(1600*K):int(2250*K)]])[::2,::2].astype(np.uint8))
