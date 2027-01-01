import sys,json,os;sys.path.insert(0,'/workspace/vida-kurtar/tools307');from reletter import *
M='/workspace/vida-kurtar/www/media/';OUT='/workspace/vida-kurtar/www/media/en/'
WHITE=dict(face=((253,246,238),(234,220,210)),extrude=(150,98,84),outline=(40,30,40),ow=5,ext=6,shadow=(10,5,20,130),sh=(0,6),blur=3,bold=2)
def auto(src,rect,tr,en,style,fnt=BALOO,wght=800,condense=0.80,thr=45,dil=3,noise=3,dy=0,maxw=None,scale=1.0,out=None,size=None,save=True,kind='white',grow=13,lum_min=185,dx=0,min_h=22,protect=None,erase_extra=None,lama=None):
    im=(Image.open(M+src) if isinstance(src,str) else Image.fromarray(src)).convert('RGBA');a=np.array(im)
    if kind:
        m,ff=face_mask(a,rect,kind=kind,grow=grow,lum_min=lum_min,ret_face=True,min_h=min_h);bx0,by0,bx1,by1=mask_bbox(ff);dil=0
        if protect is not None:
            pr=cv2.dilate(protect(a[:,:,:3].astype(np.int32)).astype(np.uint8),np.ones((5,5),np.uint8));m=m*(1-pr)
        if erase_extra:
            for r in erase_extra:
                sub=np.ones((r[3]-r[1],r[2]-r[0]),np.uint8)
                if protect is not None:sub=sub*(1-pr[r[1]:r[3],r[0]:r[2]])
                m[r[1]:r[3],r[0]:r[2]]=np.maximum(m[r[1]:r[3],r[0]:r[2]],sub)
    else:
        m=text_mask(a,rect,thr=thr,dil=dil);bx0,by0,bx1,by1=mask_bbox(m)
    if lama:
        from lama import inpaint
        er=Image.fromarray(inpaint(a[...,:3],m,scale=lama)).convert('RGBA')
    else:er=Image.fromarray(smear_fill(a,m,noise=noise))
    er.putalpha(im.getchannel('A'))
    pad=dil+(0 if kind else style.get('ow',4))
    tw=(bx1-bx0)-2*pad
    S0=100;f0=font(fnt,S0,wght);g=ImageDraw.Draw(Image.new('L',(10,10)));bb=g.textbbox((0,0),tr,font=f0,anchor='lt');w0=(bb[2]-bb[0])*condense
    S=size or int(S0*tw/w0*scale)
    f=font(fnt,S,wght)
    cx=(bx0+bx1)/2+dx;bbT=g.textbbox((0,0),tr,font=f,anchor='lt')
    # vertical centre of the Turkish glyph box -> align English glyph box the same way using baseline: draw both at same baseline
    lay_tr,inf_tr=render_text(im.size,tr,cx,0,f,condense=condense,**style)
    # baseline alignment: compute English offset so that its baseline matches Turkish baseline
    asc_tr=bbT[1];bbE=g.textbbox((0,0),en,font=f,anchor='lt')
    cyT=(by0+by1)/2+dy
    hT=bbT[3]-bbT[1];hE=bbE[3]-bbE[1]
    # anchor 'lt' top = ascender top of ink; shift English by difference of ink tops relative to baseline
    fb=f.getbbox(tr,anchor='ls');eb=f.getbbox(en,anchor='ls')  # y relative to baseline
    base=cyT-(fb[1]+fb[3])/2   # baseline y that centres the Turkish ink
    cyE=base+(eb[1]+eb[3])/2
    lay,info=render_text(im.size,en,cx,cyE,f,condense=condense,maxw=maxw,**style)
    o=er.copy();o.alpha_composite(lay)
    # keep original alpha (shape) but allow text shadow inside only
    o.putalpha(Image.fromarray(np.maximum(np.array(im.getchannel('A')),0)))
    if save:
        os.makedirs(OUT+os.path.dirname(src),exist_ok=True);p=OUT+(out or src)
        if p.endswith('.webp'):o.save(p,quality=92,method=6)
        elif p.endswith('.jpg'):o.convert('RGB').save(p,quality=92)
        else:o.save(p)
    return im,o,dict(S=S,info=info,bbox=(int(bx0),int(by0),int(bx1),int(by1)))
def sheet(pairs,path,bg=(80,80,80)):
    W=max(a.width+b.width+30 for a,b in pairs);H=sum(max(a.height,b.height)+10 for a,b in pairs)
    c=Image.new('RGBA',(W,H),bg+(255,));y=0
    for a,b in pairs:c.paste(a,(0,y),a);c.paste(b,(a.width+20,y),b);y+=max(a.height,b.height)+10
    c.save(path)
def comps(ff):
    n,lab,st,cen=cv2.connectedComponentsWithStats(ff.astype(np.uint8),8)
    return [(st[i],cen[i]) for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>60]
def caps(src,rect,en,style,kind='white',fnt=LUCK,condense=1.0,grow=12,lum_min=185,min_h=22,cap=None,cx=None,cy=None,maxw=None,noise=3,out=None,save=True,capscale=1.0,base=None,erase_extra=None,keep_alpha=True,rot=0):
    im=Image.open(M+src).convert('RGBA');a=np.array(im)
    m,ff=face_mask(a,rect,kind=kind,grow=grow,lum_min=lum_min,ret_face=True,min_h=min_h)
    if erase_extra is not None:
        for r in erase_extra:m[r[1]:r[3],r[0]:r[2]]=1
    cs=comps(ff);hs=sorted(c[0][cv2.CC_STAT_HEIGHT] for c in cs)
    medh=hs[len(hs)//2] if hs else 50
    cys=sorted(c[1][1] for c in cs);mcy=cys[len(cys)//2] if cys else (rect[1]+rect[3])/2
    bx0,by0,bx1,by1=mask_bbox(ff)
    cap=cap or medh*capscale;cx=cx if cx is not None else (bx0+bx1)/2;cy=cy if cy is not None else mcy
    er=Image.fromarray(smear_fill(a,m,noise=noise));er.putalpha(im.getchannel('A'))
    # font size from cap height of 'H'
    f0=font(fnt,100);hb=f0.getbbox('H',anchor='ls');S=int(100*cap/(hb[3]-hb[1]))
    f=font(fnt,S);eb=f.getbbox(en,anchor='ls');hb=f.getbbox('H',anchor='ls')
    # place so that the cap box (baseline..cap top) is centred at cy
    basey=cy+(hb[3]-hb[1])/2;cyE=basey+(eb[1]+eb[3])/2
    lay,info=render_text(im.size,en,cx,cyE,f,condense=condense,maxw=maxw,rot=rot,**style)
    o=er.copy();o.alpha_composite(lay)
    if keep_alpha:o.putalpha(im.getchannel('A'))
    if save:
        p=OUT+(out or src);os.makedirs(os.path.dirname(p),exist_ok=True)
        if p.endswith('.webp'):o.save(p,quality=92,method=6)
        elif p.endswith('.jpg'):o.convert('RGB').save(p,quality=92)
        else:o.save(p)
    return im,o,dict(S=S,cap=cap,cx=cx,cy=cy,bbox=(int(bx0),int(by0),int(bx1),int(by1)),info=info)
