import cv2,numpy as np
W=cv2.imread('refstage.png');K=1.5
X0,X1,Y0,Y1=[int(v*K) for v in (669,1643,216,896)]
crop=W[Y0:Y1,X0:X1].astype(np.float32);mm=np.load('/tmp/bmask.npy').astype(bool)
h,w=mm.shape;vis=~mm
# exclude the sign area from statistics/donors
sign=np.zeros_like(mm);sign[:int(70*K),int((1000-669)*K):int((1440-669)*K)]=True
vis&=~sign
rng=np.random.default_rng(7)
# low-frequency base: per-row median (horizontal planks) * column profile
base=np.zeros_like(crop)
for y in range(h):
    yy=slice(max(0,y-2),y+3);v=vis[yy];px=crop[yy][v]
    base[y]=np.median(px,0) if len(px)>20 else np.nan
# fill rows lacking samples
for c in range(3):
    col=base[:,0,c];idx=np.where(~np.isnan(col))[0];base[:,:,c]=np.interp(np.arange(h),idx,col[idx])[:,None]
# column brightness profile (vignette)
lum=crop.mean(2);bl=base.mean(2);ratio=np.where(vis,lum/np.maximum(bl,1),np.nan)
colp=np.array([np.nanmedian(ratio[:,x]) if np.isfinite(ratio[:,x]).sum()>10 else np.nan for x in range(w)])
idx=np.where(np.isfinite(colp))[0];colp=np.interp(np.arange(w),idx,colp[idx]);colp=cv2.GaussianBlur(colp[None].astype(np.float32),(0,0),40)[0]
base=base*colp[None,:,None]
res=crop-base   # residual grain
# quilt residual: bands of 24 rows, masked spans copied from random visible spans of a band at similar y
out=res.copy();B=24
vmask=vis.astype(np.float32)
for y0 in range(0,h,B//2):
    y1=min(h,y0+B)
    need=mm[y0:y1].any(0)
    if not need.any():continue
    # candidate donor bands: rows near y with high visibility along a window
    xs=np.where(need)[0]
    # process runs
    runs=[];s=xs[0];p=xs[0]
    for x in xs[1:]:
        if x!=p+1:runs.append((s,p+1));s=x
        p=x
    runs.append((s,p+1))
    for a,b in runs:
        L=b-a;done=False
        for seg in range(a,b,160):
            e=min(b,seg+160);Ls=e-seg
            best=None
            for t in range(60):
                dy=int(rng.integers(-60,61));yy0=min(max(0,y0+dy),h-(y1-y0));xx=int(rng.integers(0,w-Ls))
                sc=vmask[yy0:yy0+(y1-y0),xx:xx+Ls].mean()
                if best is None or sc>best[0]:best=(sc,yy0,xx)
                if sc>0.97:break
            _,yy0,xx=best
            patch=res[yy0:yy0+(y1-y0),xx:xx+Ls]
            wy=np.ones((y1-y0,1,1),np.float32)
            if y0>0:wy[:B//2]=np.linspace(0,1,B//2)[:,None,None]
            m=mm[y0:y1,seg:e,None].astype(np.float32)*wy
            out[y0:y1,seg:e]=out[y0:y1,seg:e]*(1-m)+patch*m
fill=base+out*0.9
msoft=cv2.GaussianBlur(mm.astype(np.float32),(0,0),3)[...,None]
fin=crop*(1-msoft)+fill*msoft
fin[sign]=crop[sign]
W2=W.copy();W2[Y0:Y1,X0:X1]=np.clip(fin,0,255).astype(np.uint8)
cv2.imwrite('refstage_clean.png',W2)
cv2.imwrite('/tmp/bf.jpg',W2[int(200*K):int(910*K),int(640*K):int(1670*K)][::2,::2])
