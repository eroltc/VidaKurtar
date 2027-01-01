import cv2,numpy as np,json
im=cv2.imread('harita.jpg');g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
det=json.load(open('discs_raw.json'))
K=2128/1024
est=[(118,190),(163,187),(203,205),(210,243),(225,278),(265,297),(313,297),(360,280),(395,253),(415,220),(440,190),(480,173),(522,168),(567,181),(592,210),(612,243),(642,270),(686,291),(738,297),(788,281),(810,241),(842,210),(890,204),(938,220),(995,240)]
est=[(x*K,y*K) for x,y in est]
# template = mean of detected clean discs (crop 110x84 around center)
TW,TH=104,80
good=det
ts=[]
for d in good:
    x,y=int(d['x']),int(d['y']);c=g[y-TH//2:y+TH//2,x-TW//2:x+TW//2]
    if c.shape==(TH,TW):ts.append(c)
T=np.mean(ts,0).astype(np.float32);print('templates',len(ts),'det sizes',sorted(d['w'] for d in det))
out=[]
for ex,ey in est:
    R=40;x0,y0=int(ex-TW/2-R),int(ey-TH/2-R)
    win=g[y0:y0+TH+2*R,x0:x0+TW+2*R]
    res=cv2.matchTemplate(win,T,cv2.TM_CCOEFF_NORMED);_,mv,_,ml=cv2.minMaxLoc(res)
    cx,cy=x0+ml[0]+TW/2,y0+ml[1]+TH/2
    # snap to detected ellipse if close
    near=[d for d in det if abs(d['x']-cx)<20 and abs(d['y']-cy)<20]
    if near:cx,cy=near[0]['x'],near[0]['y']
    out.append([round(float(cx)),round(float(cy)),round(float(mv),2),bool(near)])
print(out)
vis=im.copy()
for i,(x,y,s,n) in enumerate(out):
    cv2.ellipse(vis,((x,y),(96,70),0),(255,0,255) if n else (0,255,255),3);cv2.putText(vis,str(i+1),(x-14,y+12),cv2.FONT_HERSHEY_SIMPLEX,1.1,(255,255,255),3)
cv2.imwrite('/tmp/discvis3.jpg',cv2.resize(vis,(1024,439)))
json.dump([[x,y] for x,y,_,_ in out],open('discs.json','w'))
