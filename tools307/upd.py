from batch import *
im=Image.open(M+'update_scroll.webp').convert('RGBA');a=np.array(im)
# 1) erase black headline text (+white outline) on the yellow burst
rgb=a[:,:,:3].astype(int)
red=((rgb[:,:,0]>150)&(rgb[:,:,1]<110)&(rgb[:,:,2]<90)).astype(np.uint8)
n_,lb_,st_,_=cv2.connectedComponentsWithStats(red,8);rk=np.zeros_like(red)
for i in range(1,n_):
    if st_[i,cv2.CC_STAT_AREA]>3000:rk[lb_==i]=1
red=cv2.dilate(rk,np.ones((3,3),np.uint8))
yel=((rgb[:,:,0]>200)&(rgb[:,:,1]>140)&(rgb[:,:,2]<120)).astype(np.uint8)
ffm=np.zeros((a.shape[0]+2,a.shape[1]+2),np.uint8);ffm[1:-1,1:-1]=red;ffm[:,:]=ffm  # walls
img=(red*255).astype(np.uint8).copy();cv2.floodFill(img,ffm,(330,262),128)
inter=(img==128).astype(np.uint8);print('interior px',inter.sum(),cv2.boundingRect(inter))
inner=cv2.erode(inter,np.ones((3,3),np.uint8))
ff=((1-yel)*inner).astype(np.uint8)
m=cv2.dilate(ff,np.ones((11,11),np.uint8))*inner
cs=comps(ff);print('comps',len(cs),mask_bbox(ff))
er=a.copy()
ys,xs=np.where((yel*inner)>0);sel=np.random.default_rng(0).choice(len(ys),min(20000,len(ys)),replace=False);ys,xs=ys[sel],xs[sel]
def feats(y,x):
    y=y/500.0;x=x/500.0;return np.stack([np.ones_like(x),x,y,x*x,y*y,x*y,x**3,y**3,x*x*y,x*y*y],1)
A=feats(ys,xs)
my,mx=np.where(m>0);F=feats(my,mx)
for c in range(3):
    coef,_,_,_=np.linalg.lstsq(A,a[ys,xs,c].astype(float),rcond=None)
    er[my,mx,c]=np.clip(F@coef+np.random.default_rng(c).normal(0,1.5,len(my)),0,255)
# speck cleanup: small dark blobs inside the (closed) burst interior
cl=cv2.morphologyEx(inter,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));cl=cv2.erode(cl,np.ones((3,3),np.uint8))
dk=((er[:,:,:3].astype(int).mean(2)<150)&(cl>0)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(dk,8);sp=np.zeros_like(dk)
for i in range(1,n):
    if st[i,cv2.CC_STAT_AREA]<60:sp[lab==i]=1
sp=cv2.dilate(sp,np.ones((5,5),np.uint8))*cl
my,mx=np.where(sp>0);F=feats(my,mx)
for c in range(3):
    coef,_,_,_=np.linalg.lstsq(A,a[ys,xs,c].astype(float),rcond=None);er[my,mx,c]=np.clip(F@coef,0,255)
print('specks',int(sp.sum()))
# 2) erase button text
m2,ff2=face_mask(a,(400,790,960,960),kind='white',grow=9,ret_face=True,min_h=14,lum_min=200)
print('btn',mask_bbox(ff2))
er=smear_fill(er,m2,noise=2)
o=Image.fromarray(er);o.putalpha(im.getchannel('A'))
BLK=dict(face=((22,20,20),(8,8,8)),extrude=(8,8,8),ext=0,outline=(255,255,255),ow=7,shadow=(90,40,0,110),sh=(3,6),blur=4,bold=1)
def put(txt,cx,cy,cap,st,rot=0,maxw=None,fnt=LUCK,cd=1.0):
    f0=font(fnt,100);hb=f0.getbbox('H',anchor='ls');S=int(100*cap/(hb[3]-hb[1]));f=font(fnt,S)
    lay,info=render_text(o.size,txt,cx,cy,f,rot=rot,maxw=maxw,condense=cd,**st);o.alpha_composite(lay);return info
bx0,by0,bx1,by1=mask_bbox(ff)
print(put('NEW',600,178,72,BLK,rot=7))
print(put('UPDATE!',612,300,118,BLK,rot=7,maxw=640))
b0=mask_bbox(ff2);print(put('UPDATE',(b0[0]+b0[2])/2,(b0[1]+b0[3])/2+4,70,dict(face=((255,255,255),(238,236,236)),extrude=(120,20,20),ext=3,outline=(70,12,12),ow=4,shadow=(0,0,0,80),sh=(0,4),blur=3,bold=1),maxw=420,fnt=BALOO,cd=0.92))
os.makedirs(OUT,exist_ok=True);o.putalpha(im.getchannel('A'));o.save(OUT+'update_scroll.webp',quality=92,method=6)
sheet([(im,o)],sys.argv[1])
