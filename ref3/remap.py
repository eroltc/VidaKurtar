import cv2,numpy as np,math,sys,subprocess
CW,CH,L,T=2272,1280,176,160
def solve_k(D,Q):
    lo,hi=1.0,1e5
    for _ in range(200):
        k=(lo+hi)/2
        if k*(1-math.exp(-Q/k))<D: lo=k
        else: hi=k
    return k
def h(q,D,Q):
    k=solve_k(D,Q); return D*(1-math.exp(-q/k))/(1-math.exp(-Q/k))
DL,DR,DT,DB=130,1812,60,1048
xs=np.array([ (DL-h(DL-(X-L),DL,DL+L)) if X-L<DL else (DR+h((X-L)-DR,1919-DR,(CW-L-1)-DR)) if X-L>DR else X-L for X in range(CW)],np.float32)
ys=np.array([ (DT-h(DT-(Y-T),DT,DT+T)) if Y-T<DT else (DB+h((Y-T)-DB,1079-DB,(CH-T-1)-DB)) if Y-T>DB else Y-T for Y in range(CH)],np.float32)
mx=np.tile(xs,(CH,1)); my=np.tile(ys[:,None],(1,CW))
FS=1920*1080*3
src=sys.stdin.buffer; dst=sys.stdout.buffer
n=0
while True:
    b=src.read(FS)
    if len(b)<FS: break
    f=np.frombuffer(b,np.uint8).reshape(1080,1920,3)
    o=cv2.remap(f,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    dst.write(o.tobytes()); n+=1
sys.stderr.write('frames %d\n'%n)
