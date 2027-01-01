import cv2,numpy as np,math
f=cv2.imread('user_core.png');f[:3]=f[3:4];f[-3:]=f[-4:-3];f[:,:3]=f[:,3:4];f[:,-3:]=f[:,-4:-3]
SH,SW=f.shape[:2];L,T=40,20;CW,CH=SW+2*L,SH+2*T
def solve_k(D,Q):
    lo,hi=1.0,1e6
    for _ in range(200):
        k=(lo+hi)/2
        if k*(1-math.exp(-Q/k))<D: lo=k
        else: hi=k
    return k
def h(q,D,Q):k=solve_k(D,Q);return D*(1-math.exp(-q/k))/(1-math.exp(-Q/k))
DL,DR,DT,DB=30,SW-30,10,SH-10
xs=np.array([(DL-h(DL-(X-L),DL,DL+L)) if X-L<DL else (DR+h((X-L)-DR,SW-1-DR,(CW-L-1)-DR)) if X-L>DR else X-L for X in range(CW)],np.float32)
ys=np.array([(DT-h(DT-(Y-T),DT,DT+T)) if Y-T<DT else (DB+h((Y-T)-DB,SH-1-DB,(CH-T-1)-DB)) if Y-T>DB else Y-T for Y in range(CH)],np.float32)
o=cv2.remap(f,np.tile(xs,(CH,1)),np.tile(ys[:,None],(1,CW)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
cv2.imwrite('user_bg.jpg',o,[cv2.IMWRITE_JPEG_QUALITY,86]);print(o.shape)
cv2.imwrite('user_ext_small.jpg',cv2.resize(o,(1024,int(1024*CH/CW))))
