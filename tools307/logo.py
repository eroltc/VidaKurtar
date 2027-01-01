import numpy as np,cv2,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
LILITA='/usr/share/fonts/truetype/sand-box/google/Lilita One/LilitaOne-Regular.ttf'
def draw_logo(W,H,text,x0,x1,yb_c,yb_e,cap,fnt_path=LILITA,ext=None,ow=None,track=0.0,seed=3,tilt=2.5,face_cols=None,ocol=(16,38,72),ecol=((58,78,112),(28,40,70)),scol=(5,20,45),gloss=0.35,bevel=1.0):
    """Arched 3D logo. baseline at centre yb_c, at the ends yb_e. cap = cap height px."""
    rng=np.random.default_rng(seed)
    # font size from cap height
    f0=ImageFont.truetype(fnt_path,200);bb=f0.getbbox('H');s=200*cap/(bb[3]-bb[1]);f=ImageFont.truetype(fnt_path,int(round(s)))
    adv=[f.getlength(c) for c in text];tot=sum(adv)+track*cap*(len(text)-1)
    ow=ow or max(3,int(cap*0.055));ext=ext or int(cap*0.15)
    sc=(x1-x0-2*ow)/tot  # horizontal scale to fit span
    xc=(x0+x1)/2;half=(x1-x0)/2;k=(yb_e-yb_c)/half**2
    F=np.zeros((H,W),np.float32);T=np.zeros((H,W),np.float32);CI=np.zeros((H,W),np.int16)
    ascent=f.getmetrics()[0];x=x0+ow
    for i,c in enumerate(text):
        w=adv[i]*sc
        if c!=' ':
            g=Image.new('L',(int(adv[i]+cap*2),int(cap*3)),0);d=ImageDraw.Draw(g)
            d.text((cap,cap*0.5),c,font=f,fill=255,anchor='ls' if False else 'la')
            # baseline in g: cap*0.5+ascent
            g=g.resize((max(1,int(g.width*sc)),g.height),Image.LANCZOS)
            gx=x+w/2;base=yb_c+k*(gx-xc)**2;slope=2*k*(gx-xc);ang=-math.degrees(math.atan(slope))+rng.uniform(-tilt,tilt)
            by=cap*0.5+ascent;bx=cap*sc+w/2  # pivot = baseline centre within g
            ga=np.array(g,np.float32)/255
            M=cv2.getRotationMatrix2D((bx,by),ang,1.0);M[0,2]+=gx-bx;M[1,2]+=base-by
            gr=cv2.warpAffine(ga,M,(W,H),flags=cv2.INTER_CUBIC)
            # gradient param: 0 at cap top, 1 at baseline (in rotated frame approx vertical)
            yy=np.arange(H,dtype=np.float32)[:,None]-0*np.arange(W)[None,:]
            t=np.clip((yy-(base-cap))/cap,0,1.2)
            sel=gr>F;T[sel]=np.broadcast_to(t,(H,W))[sel];CI[sel]=i;F=np.maximum(F,np.clip(gr,0,1))
        x+=w+track*cap*sc
    Fm=(F>0.5).astype(np.uint8)
    # extrusion straight down
    E=np.zeros_like(F)
    for d in range(1,ext+1):E[d:]=np.maximum(E[d:],F[:-d])
    E=np.maximum(E-F,0)
    U=np.maximum(F,E);kk=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*ow+1,2*ow+1))
    O=cv2.dilate(U,kk);O=cv2.GaussianBlur(O,(0,0),0.8)
    S=cv2.GaussianBlur(O,(0,0),cap*0.06);S=np.roll(S,int(cap*0.05),0)
    out=np.zeros((H,W,4),np.float32)
    def comp(rgb,a):
        a=np.clip(a,0,1)[...,None];c=np.zeros((H,W,3),np.float32)+np.array(rgb,np.float32) if not isinstance(rgb,np.ndarray) else rgb
        out[...,:3]=c*a+out[...,:3]*(1-a);out[...,3:]=a+out[...,3:]*(1-a)
    comp(scol,S*0.45)
    comp(ocol,O)
    # extrusion shading: lighter near face, darker down; plus horizontal banding
    dist=np.zeros_like(F)
    for d in range(1,ext+1):
        sh=np.zeros_like(F);sh[d:]=F[:-d];newp=(sh>0.5)&(dist==0)&(F<0.5);dist[newp]=d
    tt=np.clip(dist/ext,0,1)[...,None]
    ec=np.array(ecol[0],np.float32)*(1-tt)+np.array(ecol[1],np.float32)*tt
    comp(ec,E*0.98)
    # face
    t=np.clip(T,0,1)[...,None]
    if face_cols is None:face_cols=[((255,224,70),(248,150,14))]*len(text)
    fc=np.zeros((H,W,3),np.float32)
    for ci in set(range(len(text))):
        top=np.array(face_cols[ci][0],np.float32);bot=np.array(face_cols[ci][1],np.float32)
        selc=(CI==ci);fc[selc]=(top*(1-t)+bot*t)[selc]
    # bevel: light from top-left
    bl=cv2.GaussianBlur(F,(0,0),cap*0.035);gy=cv2.Sobel(bl,cv2.CV_32F,0,1,ksize=5);gx=cv2.Sobel(bl,cv2.CV_32F,1,0,ksize=5)
    n=np.sqrt(gx**2+gy**2)+1e-6;lit=(gx*0.45+gy*0.9)/n*np.clip(n/n.max()*4,0,1)  # +: inner top-left edge
    edge=np.clip(1-cv2.distanceTransform(Fm,cv2.DIST_L2,3)/(cap*0.07),0,1)
    fc=fc+np.clip(lit,0,1)[...,None]*edge[...,None]*np.array([0,40,90],np.float32)*0.9*bevel
    fc=fc-np.clip(-lit,0,1)[...,None]*edge[...,None]*np.array([40,70,40],np.float32)*bevel
    # glossy highlight band near top of letters
    hl=np.clip(1-np.abs(T-0.18)/0.12,0,1)*np.clip(1-edge*1.5,0,1)
    fc=fc+(255-fc)*hl[...,None]*gloss
    comp(np.clip(fc,0,255),F)
    out[...,3]*=255
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8),"RGBA"),(O>0.3)
def erase_logo(arr,rect,keep=None,extra=None,grow=6,lama_scale=None):
    """remove non-sky pixels in rect, refill sky via smooth fit + inpaint for clouds"""
    x0,y0,x1,y1=rect;a=arr.astype(np.float32);R,G,B=a[...,0],a[...,1],a[...,2]
    sky=(B>R+60)&(B>165)
    cloud=(R>175)&(G>185)&(B>195)&((B-R)<70)
    cu=cloud.astype(np.uint8);n2,l2,st2,_=cv2.connectedComponentsWithStats(cu,8)
    small=np.isin(l2,[i for i in range(1,n2) if st2[i,cv2.CC_STAT_AREA]<3000])
    m=np.zeros(R.shape,np.uint8);m[y0:y1,x0:x1]=1;m&=((~sky&~cloud)|small).astype(np.uint8)
    if keep is not None:m[keep>0]=0
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8);mm=np.zeros_like(m)
    for i in range(1,n):
        if st[i,cv2.CC_STAT_AREA]>12:mm[lab==i]=1
    if extra is not None:mm|=extra
    mm=cv2.morphologyEx(mm,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    mm=cv2.dilate(mm,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*grow+1,2*grow+1)))
    if keep is not None:mm[keep>0]=0
    if lama_scale:
        from lama import inpaint
        return inpaint(arr,mm,scale=lama_scale),mm
    # smooth sky fit on sky pixels in expanded rect
    X0,Y0,X1,Y1=max(0,x0-60),max(0,y0-80),min(arr.shape[1],x1+60),min(arr.shape[0],y1+80)
    ys,xs=np.where(sky[Y0:Y1,X0:X1]&(mm[Y0:Y1,X0:X1]==0));ys=ys+Y0;xs=xs+X0
    sel=np.random.default_rng(0).choice(len(xs),min(40000,len(xs)),replace=False);xs,ys=xs[sel],ys[sel]
    def feats(x,y):
        x=(x-X0)/(X1-X0);y=(y-Y0)/(Y1-Y0);return np.stack([np.ones_like(x),x,y,x*x,x*y,y*y,x**3,x*x*y,x*y*y,y**3],1)
    out=arr.copy();py,px=np.where(mm>0)
    for ch in range(3):
        coef,*_=np.linalg.lstsq(feats(xs.astype(float),ys.astype(float)),a[ys,xs,ch],rcond=None)
        out[py,px,ch]=np.clip(feats(px.astype(float),py.astype(float))@coef,0,255)
    # local tone correction: diffuse residual (orig - fit) from known pixels into the hole
    fitfull=np.zeros_like(a)
    Yg,Xg=np.mgrid[Y0:Y1,X0:X1]
    for ch in range(3):
        coef,*_=np.linalg.lstsq(feats(xs.astype(float),ys.astype(float)),a[ys,xs,ch],rcond=None)
        fitfull[Y0:Y1,X0:X1,ch]=(feats(Xg.ravel().astype(float),Yg.ravel().astype(float))@coef).reshape(Yg.shape)
    known=(mm==0).astype(np.float32);known[:Y0]=0;known[Y1:]=0;known[:,:X0]=0;known[:,X1:]=0
    res=(a-fitfull)*known[...,None]
    acc=np.zeros_like(a);wacc=np.zeros_like(known)
    for sg,wt in ((6,1.0),(18,1.0),(45,1.0)):
        num=cv2.GaussianBlur(res,(0,0),sg);den=cv2.GaussianBlur(known,(0,0),sg)
        ok=den>0.02
        acc[ok]+=(num[ok]/den[ok][:,None])*wt*den[ok][:,None];wacc[ok]+=wt*den[ok]
    corr=acc/np.maximum(wacc,1e-6)[...,None]
    out[py,px]=np.clip(fitfull[py,px]+corr[py,px],0,255)
    # grain
    noise=np.random.default_rng(1).normal(0,1.6,(len(py),3));out[py,px]=np.clip(out[py,px]+noise,0,255)
    return out.astype(np.uint8),mm
import sys as _s;_s.path.insert(0,'/workspace/vida-kurtar/tools307')
from reletter import smear_fill,render_text,font,BALOO
def sign_text(arr,rect,text,col=((98,38,14),(84,30,10)),lum_max=112,grow=4,fnt=BALOO,wght=800,cap=None,maxw=None,condense=0.9,dy=0,noise=3,shadow=(255,214,160,0),sh=(0,2),bold=1):
    x0,y0,x1,y1=rect;r=arr[y0:y1,x0:x1].astype(int);lum=r.mean(2)
    d=((lum<lum_max)&(r[...,0]>r[...,2]+25)).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(d,8);keep=np.zeros_like(d)
    hs=[]
    for i in range(1,n):
        if st[i,cv2.CC_STAT_AREA]>25:keep[lab==i]=1;hs.append(st[i,cv2.CC_STAT_HEIGHT])
    ys,xs=np.where(keep);bx0,by0,bx1,by1=xs.min()+x0,ys.min()+y0,xs.max()+x0,ys.max()+y0
    m=np.zeros(arr.shape[:2],np.uint8);m[y0:y1,x0:x1]=cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*grow+1,2*grow+1)))
    er=smear_fill(np.dstack([arr,np.full(arr.shape[:2],255,np.uint8)]),m,noise=noise)[...,:3]
    # cap height: tallest-letter tops ~ by0, baseline = mode of component bottoms
    bots=[st[i,cv2.CC_STAT_TOP]+st[i,cv2.CC_STAT_HEIGHT] for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>25]
    base=int(np.median(bots))+y0;cap=cap or (base-by0)
    f0=font(fnt,100,wght);hb=f0.getbbox('H',anchor='ls');S=int(100*cap/(hb[3]-hb[1]));f=font(fnt,S,wght)
    eb=f.getbbox(text,anchor='ls');cyE=base+dy+(eb[1]+eb[3])/2
    H,W=arr.shape[:2]
    lay,info=render_text((W,H),text,(bx0+bx1)/2,cyE,f,bold=bold,face=col,extrude=col[1],ext=0,outline=col[1],ow=0,shadow=shadow,sh=sh,blur=1,maxw=maxw or (bx1-bx0),condense=condense)
    o=Image.fromarray(er).convert('RGBA');o.alpha_composite(lay);return np.array(o.convert('RGB')),dict(bbox=(bx0,by0,bx1,by1),base=base,cap=cap,S=S,info=info)
