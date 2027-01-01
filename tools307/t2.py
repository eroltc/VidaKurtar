import sys;sys.path.insert(0,'.');from reletter import *
im=Image.open('../www/media/mb_ayar.webp').convert('RGBA');a=np.array(im)
er=Image.fromarray(np.array(Image.open('/tmp/ayar_erased.png')))
S=int(sys.argv[1]) if len(sys.argv)>1 else 150
outs=[]
for txt in ['Ayarlar','Settings']:
    f=font(BALOO,S,800)
    lay,info=render_text(im.size,txt,413,112,f,face=((252,244,236),(232,218,208)),extrude=(150,98,84),ext=6,outline=(38,32,46),ow=4,shadow=(10,5,20,120),sh=(0,5),blur=3,maxw=520)
    o=er.copy();o.alpha_composite(lay);outs.append(o);print(txt,info)
c=Image.new('RGBA',(im.width,im.height*3+20),(80,80,80,255));c.paste(im,(0,0),im);c.paste(outs[0],(0,im.height+10),outs[0]);c.paste(outs[1],(0,2*im.height+20),outs[1]);c.save(sys.argv[2])
