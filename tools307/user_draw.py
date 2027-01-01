import sys;sys.path.insert(0,'.')
from logo import *
LUCK='/usr/share/fonts/truetype/sand-box/google/Luckiest Guy/LuckiestGuy-Regular.ttf'
src='/workspace/vida-kurtar/www/media/user/user_bg.jpg'
arr=np.array(Image.open(src).convert('RGB'))
er=np.load('/tmp/user_er.npy');H,W=er.shape[:2]
def flat(img,text,cx,base,cap,fp,col,maxw=None,rot=0,stroke=0):
    f0=ImageFont.truetype(fp,200);hb=f0.getbbox('H',anchor='ls');S=200*cap/(hb[1]*-1+hb[3]) if False else 200*cap/(hb[3]-hb[1])
    f=ImageFont.truetype(fp,int(round(S)))
    tw=f.getlength(text);pad=int(cap)
    g=Image.new('L',(int(tw)+2*pad,int(cap*3)),0);ImageDraw.Draw(g).text((pad,int(cap*2)),text,font=f,fill=255,anchor='ls',stroke_width=stroke,stroke_fill=255)
    sx=1.0
    if maxw and tw>maxw:sx=maxw/tw
    if sx!=1:g=g.resize((int(g.width*sx),g.height),Image.LANCZOS)
    if rot:g=g.rotate(rot,resample=Image.BICUBIC,center=(g.width/2,cap*2))
    L=Image.new('L',(W,H),0);L.paste(g,(int(cx-g.width/2),int(base-cap*2)))
    lay=Image.new('RGBA',(W,H),col+(0,));lay.putalpha(L);img.alpha_composite(lay);return sx
im=Image.fromarray(er).convert('RGBA')
lg,_=draw_logo(W,H,'SAVE THE ANIMALS',636,1660,130,206,86,fnt_path=LUCK,ow=7,ext=13,face_cols=[((250,118,26),(224,60,0))]*16,ocol=(34,12,10),ecol=((140,34,8),(80,18,6)),scol=(60,20,0),gloss=0.22,bevel=0.5,tilt=1.2,track=0.03)
im.alpha_composite(lg)
print('sub',flat(im,'CHOOSE A USERNAME',1124,205,33,LILITA,(12,8,0),maxw=340))
print('head',flat(im,'ENTER YOUR USERNAME',1126,315,62,LILITA,(22,13,40),maxw=700))
print('sign',flat(im,'ANIMAL VILLAGE',216,204,28,LILITA,(14,25,10),maxw=200))
print('f1',flat(im,'SAVE',2026,150,62,LILITA,(246,186,38),maxw=150,rot=-3))
print('f2',flat(im,'THEM!',2018,252,64,LILITA,(246,186,38),maxw=160,rot=-3))
out=np.array(im.convert('RGB'))
Image.fromarray(np.vstack([arr[0:360],out[0:360]])).resize((1104,360)).save(sys.argv[1])
Image.fromarray(out).save('/workspace/vida-kurtar/www/media/en/user/user_bg.jpg',quality=93)
Image.fromarray(np.vstack([arr[20:340,560:1760],out[20:340,560:1760]])).save(sys.argv[1].replace('.png','_z.png'))
