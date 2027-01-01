import cv2,numpy as np,math
K=1.5
CW,CH,L,T=int(2272*K),int(1280*K),int(176*K),int(160*K)
SW,SH=int(1920*K),int(1080*K)
def solve_k(D,Q):
    lo,hi=1.0,1e6
    for _ in range(200):
        k=(lo+hi)/2
        if k*(1-math.exp(-Q/k))<D: lo=k
        else: hi=k
    return k
def h(q,D,Q):
    k=solve_k(D,Q); return D*(1-math.exp(-q/k))/(1-math.exp(-Q/k))
DL,DR,DT,DB=int(130*K),int(1812*K),int(22*K),int(1056*K)
xs=np.array([ (DL-h(DL-(X-L),DL,DL+L)) if X-L<DL else (DR+h((X-L)-DR,SW-1-DR,(CW-L-1)-DR)) if X-L>DR else X-L for X in range(CW)],np.float32)
ys=np.array([ (DT-h(DT-(Y-T),DT,DT+T)) if Y-T<DT else (DB+h((Y-T)-DB,SH-1-DB,(CH-T-1)-DB)) if Y-T>DB else Y-T for Y in range(CH)],np.float32)
mx=np.tile(xs,(CH,1)); my=np.tile(ys[:,None],(1,CW))
f=cv2.imread('core_clean2.png')
o=cv2.remap(f,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
cv2.imwrite('game_bg.jpg',o,[cv2.IMWRITE_JPEG_QUALITY,84])
cv2.imwrite('ext_small.jpg',cv2.resize(o,(1136,640)))
