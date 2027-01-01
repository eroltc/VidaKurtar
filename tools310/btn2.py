import sys;sys.path.insert(0,'/workspace/vida-kurtar/tools307')
from batch import *
M='/workspace/vida-kurtar/www/media/'
def make(src,band,text,size,cx=None,cy=None,style=WHITE,noise=2.5,out=None):
    im=Image.open(M+src).convert('RGBA');a=np.array(im)
    m=np.zeros(a.shape[:2],np.uint8);x0,y0,x1,y1=band;m[y0:y1,x0:x1]=1
    e=smear_fill(a,m,noise=noise).astype(np.float32);fm=cv2.GaussianBlur(m.astype(np.float32),(0,0),5);core=cv2.erode(m,np.ones((15,15),np.uint8)).astype(np.float32);fm=np.maximum(fm*m,core)[...,None]
    e=a.astype(np.float32)*(1-fm)+e*fm;er=Image.fromarray(np.clip(e,0,255).astype(np.uint8));er.putalpha(im.getchannel('A'))
    f=font(BALOO,size,800);cx=cx if cx is not None else (x0+x1)/2
    fb=f.getbbox(text,anchor='ls');cyv=cy if cy is not None else (y0+y1)/2
    lay,_=render_text(im.size,text,cx,cyv,f,condense=0.80,**style)
    o=er.copy();o.alpha_composite(lay);o.putalpha(im.getchannel('A'));return im,o
im,o=make('mb_galeri.webp',(100,40,818,184),'Online',116,cx=468,cy=104)
o.save(M+'mb_online.webp',quality=92,method=6);o.save(M+'en/mb_online.webp',quality=92,method=6)
c=Image.new('RGBA',(900,480),(60,60,60,255));c.paste(im,(0,0),im);c.paste(o,(0,240),o);c.save('/tmp/btn_online.png')
