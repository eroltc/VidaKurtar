import sys;sys.path.insert(0,'.')
from logo import *
src='/workspace/vida-kurtar/www/media/menu3_bg.webp'
arr=np.array(Image.open(src).convert('RGB'));H,W=arr.shape[:2]
# chains keep: grey columns below letters
keep=np.zeros((H,W),np.uint8);keep[578:700,372:424]=1;keep[578:700,1010:1068]=1;keep[624:,290:1150]=1;keep[665:,:]=1
er,mm=erase_logo(arr,(40,300,1420,640),keep=keep,grow=8,lama_scale=0.6)
Image.fromarray(er).crop((0,250,1440,750)).save(sys.argv[1]+'_erase.png')
lg,_=draw_logo(W,H,'Save the Animals',70,1390,528,615,158,ow=11,ext=26)
im=Image.fromarray(er).convert('RGBA');im.alpha_composite(lg)
im.convert('RGB').crop((0,250,1440,750)).save(sys.argv[1]+'_new.png')
im.convert('RGB').save('/tmp/menu3_en_full.png')
out,info=sign_text(np.array(im.convert('RGB')),(352,652,1092,762),'Unscrew & save the little ones!',cap=55)
print(info)
Image.fromarray(out).save('/tmp/menu3_en_full.png')
Image.fromarray(np.vstack([arr[620:790,300:1140],out[620:790,300:1140]])).save(sys.argv[1]+'_sign.png')
Image.fromarray(out).save('/workspace/vida-kurtar/www/media/en/menu3_bg.webp',quality=92,method=6)
