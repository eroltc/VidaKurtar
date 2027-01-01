# Build the portrait Sıralama assets from ref7/dikey_siralama.png (no baked names/numbers).
import numpy as np, cv2
from PIL import Image, ImageFilter
REF='/workspace/vida-kurtar/ref7/dikey_siralama.png'; OUT='/workspace/vida-kurtar/www/media/rank3/'
A=np.array(Image.open(REF).convert('RGB')).astype(np.float32)
S=1080/1376
X0,X1=190,1190            # list area (full-res ref px)
Y0=689; PITCH=188; BAND=188
def rowfill(img,mask):
    """fill masked pixels by linear interpolation along each row between the nearest unmasked pixels (keeps horizontal wood grain)"""
    out=img.copy();H,W=mask.shape
    for y in range(H):
        m=mask[y]
        if not m.any():continue
        xs=np.where(~m)[0]
        if len(xs)<2:continue
        for c in range(3):out[y,m,c]=np.interp(np.where(m)[0],xs,img[y,xs,c])
    return out
def dil(m,r):
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));return cv2.dilate(m.astype(np.uint8),k)>0
def navy_mask(reg):
    r,g,b=reg[...,0],reg[...,1],reg[...,2]
    return (b>r+8)&(r<55)&(g<60)&(b<95)
def clean_plate(reg):
    """reg = plate interior; replace everything that is not plate-navy by the per-row navy median"""
    nm=navy_mask(reg);out=reg.copy()
    for y in range(reg.shape[0]):
        px=reg[y][nm[y]]
        med=np.median(px,axis=0) if len(px)>10 else np.array([16,24,48])
        out[y]=med
    return out
def save(arr,name,size=None,alpha=None,q=92):
    im=Image.fromarray(np.clip(arr,0,255).astype(np.uint8))
    if alpha is not None:im.putalpha(Image.fromarray(np.clip(alpha,0,255).astype(np.uint8)))
    if size:im=im.resize(size,Image.LANCZOS)
    im.save(OUT+name,quality=q,method=6);return im
def band(k):return Y0+PITCH*k
# ---------- row strips ----------
def strip(k,with_tile):
    """rebuild the plate (and tile) from a clean vertical profile: the plate looks the same in every column except at its ends"""
    y0=band(k);reg=A[y0:y0+BAND,X0:X1].copy()
    b1=band(1);prof=np.median(A[b1:b1+BAND,1149:1154],axis=1)   # right end of row 2's plate: no text there (row 1's score reaches it)
    for x in range(343-X0,1158-X0):reg[3:BAND-3,x]=prof[3:BAND-3]
    if with_tile:
        tp=np.median(A[y0:y0+BAND,213:217],axis=1)
        for x in range(219-X0,316-X0):reg[3:BAND-3,x]=tp[3:BAND-3]
    return reg
r1=strip(0,False);r2=strip(1,True)
W=round((X1-X0)*S);Hh=round(BAND*S)
save(r1,'row1.webp',(W,Hh));save(r2,'row.webp',(W,Hh))
# ---------- plain wood for the empty list area: a row strip with tile+plate replaced by horizontally interpolated wood ----------
def plain(k):
    y0=band(k);reg=A[y0:y0+BAND,X0:X1].copy();m=np.zeros(reg.shape[:2],bool);m[4:BAND-4,200-X0:1172-X0]=True;return rowfill(reg,m)
pl=np.concatenate([plain(k) for k in range(1,9)],0)
wood=np.concatenate([pl]*3,0)[:2470-Y0]
save(plain(1),'wood.webp',(W,Hh))
BG=A.copy();BG[Y0:2470,X0:X1]=wood
# ---------- tabs: remove the labels ----------
def clean_tab(x0,y0,x1,y1,dark=True,ix=14,iy=20,thr=118):
    reg=BG[y0:y1,x0:x1].copy();inner=reg[iy:-iy,ix:-ix]
    lum=inner.mean(2);m=lum<thr if dark else lum>200
    m=dil(m,5);inner2=rowfill(inner,m);reg[iy:-iy,ix:-ix]=inner2;BG[y0:y1,x0:x1]=reg;return reg
to=clean_tab(190,504,686,658,ix=24,iy=26);tb=clean_tab(706,498,1172,652,thr=62,ix=24,iy=26)
save(to,'tab_o.webp',(round(496*S),round(154*S)));save(tb,'tab_b.webp',(round(466*S),round(154*S)))
# ---------- bottom bar: erase '#1 Eroltc / Senin sıran' and the score ----------
def erase(x0,y0,x1,y1,cond,r=5):
    reg=BG[y0:y1,x0:x1];m=dil(cond(reg),r);BG[y0:y1,x0:x1]=rowfill(reg,m)
yellow=lambda R:(R[...,0]>170)&(R[...,1]>110)&(R[...,2]<120)&(R[...,0]-R[...,2]>90)
cream=lambda R:(R.min(2)>150)
blue=lambda R:(R[...,2]>R[...,0]+25)
textish=lambda R:yellow(R)|cream(R)|(R.mean(2)<45)
woodc=lambda R:(R[...,0]<150)&(R[...,1]<105)&(R[...,0]>=R[...,1]-4)&(R[...,1]>=R[...,2]-12)
erase(160,2535,322,2652,lambda R:~woodc(R),6)        # '#1'
erase(318,2526,545,2604,lambda R:~woodc(R),5)        # name
erase(300,2598,545,2623,lambda R:~woodc(R),4)
erase(350,2620,545,2662,lambda R:~woodc(R),4)
erase(300,2620,350,2634,lambda R:~woodc(R),3)
erase(300,2634,350,2662,lambda R:~woodc(R)&~(R[...,2]>R[...,0]+40),3)
erase(905,2546,1200,2646,lambda R:~woodc(R)&~(R[...,2]>R[...,0]+40),6)   # score (keep the blue crayons)
save(BG,'rank3_bg.webp',(1080,2411),q=88)
# ---------- avatars / hammers: alpha = not plate-navy ----------
def cut(k,x0,x1,name,pad=6):
    y0=band(k)+11+5;y1=band(k)+177-5;reg=A[y0:y1,x0:x1].copy()
    a=(~navy_mask(reg)).astype(np.uint8)*255
    a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));a=cv2.GaussianBlur(a,(5,5),0)
    save(reg,name,(round((x1-x0)*S),round((y1-y0)*S)),alpha=a);return (x0,y0-band(k),x1-x0,y1-y0)
AV={}
for i,(k,x1) in enumerate([(0,505),(1,530),(2,530),(3,530),(4,535)]):AV[i]=cut(k,346,x1,f'av{i}.webp')
HM={}
for i,k in enumerate([0,1,2]):HM[i]=cut(k,705,822,f'h{i}.webp')
# ---------- bomb (for press feedback), circle-ish alpha ----------
bx0,by0,bx1,by1=520,2470,960,2850;reg=A[by0:by1,bx0:bx1].copy()
a=np.zeros(reg.shape[:2],np.uint8);cv2.circle(a,(708-bx0,2690-by0),165,255,-1)
cv2.ellipse(a,(683-bx0,2540-by0),(48,40),0,0,360,255,-1)
a=cv2.GaussianBlur(a,(9,9),0)
save(reg,'bomb.webp',(round((bx1-bx0)*S),round((by1-by0)*S)),alpha=a)
print('S',S,'AV',AV,'HM',HM)
