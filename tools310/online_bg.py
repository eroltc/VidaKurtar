import sys;sys.path.insert(0,'/workspace/vida-kurtar/tools307');import os;os.chdir('/workspace/vida-kurtar/tools307')
from logo import *
LUCK='/usr/share/fonts/truetype/sand-box/google/Luckiest Guy/LuckiestGuy-Regular.ttf'
src='/workspace/vida-kurtar/www/media/rank3/rank3_bg.webp'
arr=np.array(Image.open(src).convert('RGB'));H,W=arr.shape[:2]
keep=np.zeros((H,W),np.uint8);keep[350:,:]=1
er,mm=erase_logo(arr,(50,120,1040,350),keep=keep,grow=7,lama_scale=0.7)
txt='ONLINE';Y=((255,214,60),(252,180,6));Rd=((240,80,30),(214,40,2))
fc=[Y]*2+[Rd]*4
lg,_=draw_logo(W,H,txt,175,905,262,300,134,fnt_path=LUCK,ow=6,ext=16,face_cols=fc,ocol=(55,14,6),ecol=((170,70,20),(110,40,12)),scol=(20,5,0),gloss=0.25,bevel=0.5,tilt=1.5,track=0.03)
im=Image.fromarray(er).convert('RGBA');im.alpha_composite(lg);out=np.array(im.convert('RGB'))
Image.fromarray(np.vstack([arr[60:420],out[60:420]])).save(sys.argv[1])
Image.fromarray(out).save('/workspace/vida-kurtar/www/media/rank3/online3_bg.webp',quality=92,method=6)
os.makedirs('/workspace/vida-kurtar/www/media/en/rank3',exist_ok=True);Image.fromarray(out).save('/workspace/vida-kurtar/www/media/en/rank3/online3_bg.webp',quality=92,method=6)
