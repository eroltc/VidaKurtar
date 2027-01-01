import cv2,numpy as np,json
im=cv2.imread('bg_stage.png');K=1.5;f=lambda v:int(v*K)
out=im.copy()
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
def cage(x0,x1,ytop,yb,band0,src,side):
    X0,X1,Yt,Yb,B0=f(x0),f(x1),f(ytop),f(yb),f(band0)
    # bar columns from the clean band above the animals
    sb=hsv[f(250):f(395),X0:X1];sat=sb[...,1].mean(0);val=sb[...,2].mean(0)
    sky=(sb[...,0]>95)&(sb[...,0]<125)&(sb[...,1]>60)
    isbar=sky.mean(0)<0.35
    isbar=cv2.morphologyEx(isbar.astype(np.uint8)[None],cv2.MORPH_OPEN,np.ones((1,5),np.uint8))[0]>0
    # background: outside-of-cage desert strip, tiled horizontally (same rows -> same horizon)
    sx0,sx1=src;strip=im[:, f(sx0):f(sx1)]
    sw=strip.shape[1]
    for x in range(X0,X1):
        if isbar[x-X0]:
            # tile this bar column vertically from its clean segment
            seg=im[f(250):f(395),x];L=len(seg)
            for y in range(Yt,B0):out[y,x]=seg[(y-Yt)%L]
        else:
            k=(x-X0)%(2*sw);k=k if k<sw else 2*sw-1-k   # mirror-tile
            out[Yt:B0,x]=strip[Yt:B0,k]
    # spike band: keep spikes / beam, replace coloured animal pixels
    band=hsv[B0:Yb,X0:X1];col=(band[...,1]>80)&(band[...,2]>70)
    col=cv2.dilate(col.astype(np.uint8),np.ones((5,5),np.uint8))>0
    fill=out[B0:Yb,X0:X1].copy()
    for x in range(X1-X0):
        xx=X0+x
        if isbar[x]:
            seg=im[f(250):f(395),xx];L=len(seg);fill[:,x]=[seg[(y-Yt)%L] for y in range(B0,Yb)]
        else:
            k=x%(2*sw);k=k if k<sw else 2*sw-1-k;fill[:,x]=strip[B0:Yb,k]
    reg=out[B0:Yb,X0:X1];reg[col]=fill[col]
    # soft vertical blend at the top of the reconstructed area
    return (X0,X1,Yt,Yb)
L=cage(205,650,400,905,790,(0,128),'L')
R=cage(1690,2150,440,905,790,(2165,2272),'R')
cv2.imwrite('plate_full.png',out)
cv2.imwrite('/tmp/pl1.jpg',np.hstack([out[f(380):f(930),f(30):f(680)],out[f(380):f(930),f(1600):f(2250)]])[::2,::2])
