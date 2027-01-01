import cv2,numpy as np,json
im=cv2.imread('bg_stage.png');K=1.5
R={'sq':(40,480,350,918),'gh':(338,540,482,908),'gi':(428,405,652,885),'li':(1688,450,2002,905),'do':(1948,570,2152,918)}
masks={}
for n,r in R.items():
    x0,y0,x1,y1=[int(v*K) for v in r]
    m=np.zeros(im.shape[:2],np.uint8);bg=np.zeros((1,65),np.float64);fg=np.zeros((1,65),np.float64)
    cv2.grabCut(im,m,(x0,y0,x1-x0,y1-y0),bg,fg,6,cv2.GC_INIT_WITH_RECT)
    mm=((m==1)|(m==3)).astype(np.uint8)
    n2,l,s,_=cv2.connectedComponentsWithStats(mm);
    if n2>1:mm=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
    masks[n]=mm;np.save(f'm_{n}.npy',mm)
vis=im.copy()
cols={'sq':(255,0,0),'gh':(0,255,0),'gi':(0,0,255),'li':(255,0,255),'do':(0,255,255)}
for n,mm in masks.items():vis[mm>0]=(vis[mm>0]*0.4+np.array(cols[n])*0.6).astype(np.uint8)
cv2.imwrite('/tmp/am.jpg',np.hstack([vis[int(380*K):int(930*K),int(30*K):int(680*K)],vis[int(380*K):int(930*K),int(1600*K):int(2250*K)]])[::2,::2])
