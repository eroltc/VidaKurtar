import numpy as np,cv2
from PIL import Image
a=np.array(Image.open('/workspace/vida-kurtar/lion_pin_ref.png').convert('RGB'))
X0,Y0=420,1240;c=a[Y0:Y0+680,X0:X0+540].astype(int);R,G,B=c[...,0],c[...,1],c[...,2]
warm=((R-B)>70)&(R>=G)&(G>B)
w=warm.astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(w,8);lab=l[340,270];m=(l==lab).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cnt=max(cs,key=cv2.contourArea)[:,0,:]
cx,cy=270,320
ang=np.degrees(np.arctan2(cnt[:,1]-cy,cnt[:,0]-cx))
# keep right side + lower-left; drop top-left (sign) and bottom tail
sel=~((ang<-90)&(ang>-180))&~((ang>65)&(ang<115))
e=cv2.fitEllipse(cnt[sel].astype(np.float32));print('ellipse',e)
np.save('/tmp/pin_e.npy',np.array([e[0][0],e[0][1],e[1][0],e[1][1],e[2]]))
ov=c.astype(np.uint8).copy();cv2.ellipse(ov,e,(0,255,0),2)
for p in cnt[sel][::5]:cv2.circle(ov,tuple(int(v) for v in p),2,(255,0,255),-1)
Image.fromarray(ov).save('/tmp/pin_fit.png')
H,W=m.shape;S=4
big=np.zeros((H*S,W*S),np.uint8)
(ex,ey),(ea,eb),eang=e
cv2.ellipse(big,((ex*S,ey*S),((ea+2)*S,(eb+2)*S),eang),255,-1,lineType=cv2.LINE_AA)
small=cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
tail=np.zeros_like(m);tail[540:670,200:340]=m[540:670,200:340]
ys_,xs_=np.where(tail);ty=ys_.max();tx=int(np.median(xs_[ys_>ty-6]))
# geometric pointer: concave sides from the ellipse down to a slightly rounded tip
yb=ey+eb/2*0.93
def bez(p0,p1,p2,n=40):
    t=np.linspace(0,1,n)[:,None];return (1-t)**2*p0+2*(1-t)*t*p1+t*t*p2
hw=74
L=bez(np.array([tx-hw,yb-30.]),np.array([tx-30,yb+28.]),np.array([tx-3.,ty-4.]))
Rr=bez(np.array([tx+3.,ty-4.]),np.array([tx+30,yb+28.]),np.array([tx+hw,yb-30.]))
poly=np.vstack([L,[[tx,ty]],Rr])
tb=np.zeros((H*S,W*S),np.uint8);cv2.fillPoly(tb,[np.round(poly*S).astype(np.int32)],255,lineType=cv2.LINE_AA)
tf=cv2.resize(tb,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
# fill the pointer with the frame gold (outside the ellipse only)
gold=np.array([235,161,33],np.float32)
inner_e=np.zeros((H*S,W*S),np.uint8);cv2.ellipse(inner_e,((ex*S,ey*S),((ea-34)*S,(eb-34)*S),eang),255,-1,lineType=cv2.LINE_AA)
inner_e=cv2.resize(inner_e,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
tonly=np.clip(tf-inner_e,0,1)[...,None]
c=c*(1-tonly)+gold*tonly
al=np.clip(np.maximum(small,tf),0,1)
# clean outline: repaint the outer ~9px ring in the frame's own brown so no background bleeds in
hard=(al>0.5).astype(np.uint8);inner=cv2.erode(hard,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))
ring=cv2.GaussianBlur((hard-inner).astype(np.float32),(0,0),0.7)*(1-cv2.GaussianBlur(inner.astype(np.float32),(0,0),0.7))
ring=np.clip(ring*1.0,0,1)[...,None];c=(c*(1-ring)+np.array([122,68,14])*ring)
ys,xs=np.where(al>0.02);x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
rgba=np.dstack([c.astype(np.uint8),(al*255).astype(np.uint8)])[y0:y1,x0:x1]
im=Image.fromarray(rgba,'RGBA');print('pin size',im.size,'tip y',y1-y0)
im.save('/workspace/vida-kurtar/www/media/map/lion_pin.webp',quality=95,method=6,lossless=False)
im.save('/tmp/lion_pin_full.png')
for bg in [(40,40,40),(230,240,255),(220,90,60)]:
    o=Image.new('RGBA',im.size,bg+(255,));o.alpha_composite(im);o.convert('RGB').save('/tmp/pin_bg%d.png'%bg[0])
