import sys;sys.path.insert(0,'.');from reletter import *
src='../www/media/mb_ayar.webp';im=Image.open(src).convert('RGBA');a=np.array(im)
rect=(222,34,605,196)
m=text_mask(a,rect,thr=45,dil=3)
print('text bbox',mask_bbox(m))
er=smear_fill(a,m,noise=3)
Image.fromarray(er).save('/tmp/ayar_erased.png')
