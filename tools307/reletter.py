# Re-letter baked text on game art: erase old text (row-wise smear of the surrounding material) + draw new 3D-cartoon text
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
BALOO='/usr/share/fonts/truetype/sand-box/google/Baloo 2/Baloo2-VariableFont_wght.ttf'
LUCK='/usr/share/fonts/truetype/sand-box/google/Luckiest Guy/LuckiestGuy-Regular.ttf'
LILITA='/usr/share/fonts/truetype/sand-box/google/Lilita One/LilitaOne-Regular.ttf'
def font(path,size,wght=800):
    f=ImageFont.truetype(path,size)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f
def text_mask(arr,rect,thr=38,dil=4,mode='diff',bright=None):
    x0,y0,x1,y1=rect;reg=arr[y0:y1,x0:x1,:3].astype(np.float32)
    h,w=reg.shape[:2]
    L=np.median(arr[y0:y1,max(0,x0-8):x0+2,:3].astype(np.float32),axis=1);R=np.median(arr[y0:y1,x1-2:x1+8,:3].astype(np.float32),axis=1)
    t=np.linspace(0,1,w)[None,:,None];bg=L[:,None,:]*(1-t)+R[:,None,:]*t
    d=np.sqrt(((reg-bg)**2).sum(2));m=(d>thr).astype(np.uint8)
    if bright is not None:
        lum=reg.mean(2);m=((lum>bright[0])|(lum<bright[1])|(d>thr)).astype(np.uint8)
    m=cv2.dilate(m,np.ones((3,3),np.uint8),iterations=dil)
    full=np.zeros(arr.shape[:2],np.uint8);full[y0:y1,x0:x1]=m;return full
def smear_fill(arr,mask,noise=4.0,seed=1,vertical_blend=True):
    out=arr.copy().astype(np.float32);H,W=mask.shape;rng=np.random.default_rng(seed)
    ys,xs=np.where(mask>0)
    for y in np.unique(ys):
        row=mask[y];xsr=np.where(row>0)[0]
        # runs
        runs=[];s=xsr[0];p=xsr[0]
        for x in xsr[1:]:
            if x!=p+1:runs.append((s,p));s=x
            p=x
        runs.append((s,p))
        for a,b in runs:
            l=max(0,a-1);r=min(W-1,b+1)
            # average a few pixels outside for stability
            cl=out[y,max(0,l-3):l+1,:].mean(0);cr=out[y,r:min(W,r+4),:].mean(0)
            n=b-a+1;t=np.linspace(0,1,n+2)[1:-1][:,None]
            out[y,a:b+1,:]=cl*(1-t)+cr*t
    if vertical_blend:
        # light vertical smoothing inside the hole only (kills row streak artefacts), then grain noise
        bl=cv2.GaussianBlur(out,(1,7),0)
        m3=(mask>0)[:,:,None]
        out=np.where(m3,bl,out)
    if noise>0:
        nz=rng.normal(0,noise,(H,W,1)).astype(np.float32)
        nz=cv2.GaussianBlur(nz,(9,1),0)[:,:,None]*2.2
        m3=(mask>0)[:,:,None];out[:,:,:3]=np.where(m3,out[:,:,:3]+nz,out[:,:,:3])
    return np.clip(out,0,255).astype(np.uint8)
def render_text(size,text,cx,cy,fnt,bold=0,face=((255,250,240),(236,222,205)),extrude=(150,110,90),ext=5,outline=(40,28,24),ow=4,shadow=(0,0,0,110),sh=(0,6),blur=4,maxw=None,condense=1.0,stroke_face=0,rot=0,highlight=0.0):
    """returns RGBA layer of canvas size with the 3D text centred at (cx,cy) (cy = visual centre of caps/x-height box)"""
    W,H=size
    # glyph mask at 1x scale with optional horizontal condense
    tmp=Image.new('L',(W*3,H*3),0);d=ImageDraw.Draw(tmp)
    bb=d.textbbox((0,0),text,font=fnt,anchor='lt');tw,th=bb[2]-bb[0],bb[3]-bb[1]
    g=Image.new('L',(tw+4+2*bold,th+4+2*bold),0);ImageDraw.Draw(g).text((2+bold-bb[0],2+bold-bb[1]),text,font=fnt,fill=255,anchor='lt',stroke_width=bold,stroke_fill=255)
    sx=condense
    if maxw and tw*sx>maxw:sx=maxw/tw
    if sx!=1.0:g=g.resize((max(1,int(g.width*sx)),g.height),Image.LANCZOS)
    if rot:g=g.rotate(rot,resample=Image.BICUBIC,expand=True)
    gw,gh=g.size;ox=int(round(cx-gw/2));oy=int(round(cy-gh/2))
    def place(img,dx=0,dy=0):
        c=Image.new('L',(W,H),0);c.paste(img,(ox+dx,oy+dy));return c
    face_m=place(g);ext_m=Image.new('L',(W,H),0)
    for k in range(0,ext+1):ext_m=Image.fromarray(np.maximum(np.array(ext_m),np.array(place(g,0,k))))
    union=ext_m
    ol=union.filter(ImageFilter.MaxFilter(2*ow+1)) if ow>0 else union
    ol=ol.filter(ImageFilter.GaussianBlur(0.6))
    sh_m=ol.filter(ImageFilter.GaussianBlur(blur));sh_m=ImageChops_offset(sh_m,*sh)
    out=Image.new('RGBA',(W,H),(0,0,0,0))
    out.alpha_composite(solid(size,shadow[:3],sh_m,shadow[3]/255))
    out.alpha_composite(solid(size,outline,ol,1))
    out.alpha_composite(solid(size,extrude,ext_m,1))
    # face gradient over the glyph's own vertical extent
    top,bot=face;grad=np.zeros((H,W,3),np.float32);y=np.arange(H)[:,None];t=np.clip((y-oy)/max(1,gh),0,1)
    for i in range(3):grad[:,:,i]=top[i]*(1-t)+bot[i]*t
    fa=np.array(face_m.filter(ImageFilter.GaussianBlur(0.5)),np.float32)/255
    if highlight>0:
        # soft top highlight: lighter band in the upper 35% of each glyph
        hl=np.clip(1-(y-oy)/(gh*0.4+1),0,1)*highlight;grad=grad+(255-grad)*hl[:,:,None] if hl.ndim==2 else grad
    lay=np.dstack([grad,fa*255]).astype(np.uint8);out.alpha_composite(Image.fromarray(lay,'RGBA'))
    if stroke_face:
        pass
    return out,(ox,oy,gw,gh,sx)
def ImageChops_offset(im,dx,dy):
    c=Image.new('L',im.size,0);c.paste(im,(dx,dy));return c
def solid(size,rgb,mask,alpha):
    a=np.array(mask,np.float32)*alpha;lay=np.zeros((size[1],size[0],4),np.uint8);lay[:,:,:3]=rgb;lay[:,:,3]=np.clip(a,0,255).astype(np.uint8);return Image.fromarray(lay,'RGBA')
def mask_bbox(mask):
    ys,xs=np.where(mask>0);return xs.min(),ys.min(),xs.max(),ys.max()
def face_mask(arr,rect,kind='white',grow=13,lum_min=185,sat_max=60,min_h=22,ret_face=False):
    x0,y0,x1,y1=rect;reg=arr[y0:y1,x0:x1,:3].astype(np.int32);R,G,B=reg[:,:,0],reg[:,:,1],reg[:,:,2]
    lum=(R+G+B)/3;sat=reg.max(2)-reg.min(2)
    if kind=='white':f=(lum>lum_min)&(sat<sat_max)
    elif kind=='yellow':f=(R>205)&(G>150)&(B<150)&((G-B)>70)
    else:f=kind(reg)
    f=f.astype(np.uint8)
    # drop specks (highlights/rivets): keep components with area > 40
    n,lab,st,_=cv2.connectedComponentsWithStats(f,8)
    keep=np.zeros_like(f)
    for i in range(1,n):
        w_,h_,ar_=st[i,cv2.CC_STAT_WIDTH],st[i,cv2.CC_STAT_HEIGHT],st[i,cv2.CC_STAT_AREA]
        if ar_>60 and h_>=min_h and not (w_>6*h_ and h_<min_h*1.5):keep[lab==i]=1
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*grow+1,2*grow+1))
    m=cv2.dilate(keep,k);full=np.zeros(arr.shape[:2],np.uint8);full[y0:y1,x0:x1]=m
    if ret_face:
        ff=np.zeros(arr.shape[:2],np.uint8);ff[y0:y1,x0:x1]=keep;return full,ff
    return full
