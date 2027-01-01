import cv2,numpy as np,json,os
K=1.5;im=cv2.imread('bg_stage.png')
cv2.imwrite('../../www/media/game/game_bg.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,86])
B={'sq':(140,488,350,700),'gh':(338,548,485,700),'gi':(430,410,650,620),'li':(1690,450,1995,750),'do':(1955,578,2135,760)}
out={}
for n,(x0,y0,x1,y1) in B.items():
    X0,Y0,X1,Y1=[int(v*K) for v in (x0,y0,x1,y1)]
    c=im[Y0:Y1,X0:X1].copy();h,w=c.shape[:2]
    yy,xx=np.mgrid[:h,:w];e=((xx-w/2)/(w/2))**2+((yy-h/2)/(h/2))**2
    a=np.clip((1.0-e)/0.3,0,1)*np.clip((h-yy)/(h*0.15),0,1)
    cv2.imwrite(f'../../www/media/game/head_{n}.png',np.dstack([c,(a*255).astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
    out[n]=dict(x=x0,y=y0,w=x1-x0,h=y1-y0)
print(json.dumps(out))
# happy cutouts at stage resolution (1.5x of their on-screen size in the cage)
P=json.load(open('happy_pos.json'))
for n,p in P.items():
    s=cv2.imread(f'../../ref5/full/{n}.png',cv2.IMREAD_UNCHANGED);ys,xs=np.where(s[...,3]>8);s=s[ys.min():ys.max()+1,xs.min():xs.max()+1]
    H=int(p['h']*K);Wd=int(s.shape[1]*H/s.shape[0]);s=cv2.resize(s,(Wd,H),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'../../www/media/game/joy_{n}.webp',s,[cv2.IMWRITE_WEBP_QUALITY,92])
os.remove('../../www/media/game/happy_cage.webp') if os.path.exists('../../www/media/game/happy_cage.webp') else None
