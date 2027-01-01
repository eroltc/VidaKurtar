import numpy as np,cv2,sys
from PIL import Image
a=np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int);y0,y1=[int(v) for v in sys.argv[2:4]]
R,G,B=a[...,0],a[...,1],a[...,2]
yel=(R>200)&(G>120)&(B<110)
sky=(B>R+70)&(B>170)
m=np.zeros(R.shape,np.uint8);m[y0:y1]=yel[y0:y1]
ys,xs=np.where(m);print('yellow bbox',xs.min(),ys.min(),xs.max(),ys.max())
# per column top/bottom of yellow
for x in range(xs.min(),xs.max(),40):
    c=np.where(m[:,x])[0]
    if len(c):print(x,c.min(),c.max())
