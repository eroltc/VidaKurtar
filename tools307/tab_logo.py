import sys;sys.path.insert(0,'.')
from logo import *
src='/workspace/vida-kurtar/www/media/menu_tablet.webp'
arr=np.array(Image.open(src).convert('RGB'));H,W=arr.shape[:2]
keep=np.zeros((H,W),np.uint8);keep[414:520,374:428]=1;keep[414:520,998:1048]=1;keep[495:,300:1130]=1;keep[560:,:]=1
er,mm=erase_logo(arr,(40,150,1410,560),keep=keep,grow=8,lama_scale=0.6)
Image.fromarray(er).crop((0,100,1429,700)).save(sys.argv[1]+'_erase.png')
lg,_=draw_logo(W,H,'Save the Animals',62,1375,350,482,160,ow=11,ext=27)
im=Image.fromarray(er).convert('RGBA');im.alpha_composite(lg)
out,info=sign_text(np.array(im.convert('RGB')),(355,525,1092,628),'Unscrew & save the little ones!',cap=56)
print(info)
Image.fromarray(np.vstack([arr[100:700],out[100:700]])).save(sys.argv[1]+'_sbs.png')
np.save('/tmp/tab_stage1.npy',out)
