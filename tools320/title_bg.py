import sys;sys.path.insert(0,'/workspace/vida-kurtar/tools307');import os;os.chdir('/workspace/vida-kurtar/tools307')
from logo import *
LUCK='/usr/share/fonts/truetype/sand-box/google/Luckiest Guy/LuckiestGuy-Regular.ttf'
src='/workspace/vida-kurtar/www/media/rank3/rank3_bg.webp'
arr=np.array(Image.open(src).convert('RGB'));H,W=arr.shape[:2]
keep=np.zeros((H,W),np.uint8);keep[350:,:]=1
er,mm=erase_logo(arr,(50,120,1040,350),keep=keep,grow=7,lama_scale=0.7)
Y=((255,214,60),(252,180,6));Rd=((240,80,30),(214,40,2))
for txt,ny,out_rel in [('PROFİL',3,'rank3/profile3_bg.webp'),('PROFILE',3,'en/rank3/profile3_bg.webp')]:
    fc=[Y]*ny+[Rd]*(len(txt)-ny)
    lg,_=draw_logo(W,H,txt,175,905,262,300,134 if len(txt)<7 else 120,fnt_path=LUCK,ow=6,ext=16,face_cols=fc,ocol=(55,14,6),ecol=((170,70,20),(110,40,12)),scol=(20,5,0),gloss=0.25,bevel=0.5,tilt=1.5,track=0.03)
    im=Image.fromarray(er).convert('RGBA');im.alpha_composite(lg);o=np.array(im.convert('RGB'))
    p='/workspace/vida-kurtar/www/media/'+out_rel;os.makedirs(os.path.dirname(p),exist_ok=True);Image.fromarray(o).save(p,quality=92,method=6)
    Image.fromarray(o[60:420]).save('/tmp/title_'+txt.encode('ascii','ignore').decode()+'.png')
