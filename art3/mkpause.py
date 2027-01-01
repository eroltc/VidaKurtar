from PIL import Image
import numpy as np, cv2, os
os.makedirs('www/media/ui3',exist_ok=True)
A=Image.open('ref7/dikey_pause.png').convert('RGB')
a=np.array(A).astype(np.uint8)
r,g,b=a[...,0].astype(int),a[...,1].astype(int),a[...,2].astype(int)
# board wood mask (orange-brown planks)
wood=((r>120)&(r<230)&(g>75)&(g<175)&(b<120)&(r-b>45)&(g-b>-10)).astype(np.uint8)
def largest_nonwood(y0,y1,x0,x1):
  sub=np.ones((a.shape[0],a.shape[1]),np.uint8)
  m=np.zeros_like(sub); m[y0:y1,x0:x1]=1
  nonwood=((1-wood)&m).astype(np.uint8)
  # clean
  nonwood=cv2.morphologyEx(nonwood,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
  n,lab,stats,_=cv2.connectedComponentsWithStats(nonwood,8)
  if n<=1: return None
  i=1+int(np.argmax(stats[1:,cv2.CC_STAT_AREA]))
  sil=(lab==i).astype(np.uint8)*255
  # fill holes
  ff=sil.copy();h,w=sil.shape;mask=np.zeros((h+2,w+2),np.uint8)
  cv2.floodFill(ff,mask,(0,0),255);sil=sil|cv2.bitwise_not(ff)
  sil=cv2.morphologyEx(sil,cv2.MORPH_CLOSE,np.ones((21,21),np.uint8))
  return sil
def save_pill(name,y0,y1,x0,x1):
  sil=largest_nonwood(y0,y1,x0,x1)
  ys,xs=np.where(sil>128);x,X,yy,YY=xs.min(),xs.max(),ys.min(),ys.max()
  pad=6;x=max(0,x-pad);yy=max(0,yy-pad);X=min(a.shape[1],X+pad);YY=min(a.shape[0],YY+pad)
  crop=A.crop((x,yy,X,YY)).convert('RGBA')
  al=Image.fromarray(cv2.GaussianBlur(sil[yy:YY,x:X],(3,3),0))
  crop.putalpha(al);crop.save(f'www/media/ui3/{name}.webp')
  print(name,crop.size,(x,yy,X,YY))
  return (x,yy,X,YY)
gb=save_pill('pz_green',840,1150,210,1150)
bb=save_pill('pz_blue',1215,1525,210,1150)
rb=save_pill('pz_red',1560,1875,210,1150)
# beige pill: inpaint text -> clean tan pill (we draw live text). Detect via dark outline ring region in band
y0,y1,x0,x1=1880,2120,215,1165
# approximate pill silhouette: use non-wood won't work (tan). Use: region brighter OR dark outline.
sub=A.crop((x0,y0,x1,y1));c=np.array(sub).astype(np.uint8)
cr,cg,cb=c[...,0].astype(int),c[...,1].astype(int),c[...,2].astype(int)
# dark text/outline
dark=((cr<110)&(cg<95)&(cb<85)).astype(np.uint8)*255
dark=cv2.dilate(dark,np.ones((11,11),np.uint8))
clean=cv2.inpaint(c,dark,8,cv2.INPAINT_TELEA)
Image.fromarray(clean).save('www/media/ui3/pz_beige_full.png')
print('beige inpainted',sub.size,(x0,y0,x1,y1))
# ---- board: inpaint sign + all buttons to get clean planks ----
BX=(150,545,1240,2300)
board=A.crop(BX);bd=np.array(board).astype(np.uint8)
mask=np.zeros(bd.shape[:2],np.uint8)
def rel(rect,pad=14):
  x,y,X,Y=rect;return (x-BX[0]-pad,y-BX[1]-pad,X-BX[0]+pad,Y-BX[1]+pad)
for rc in (gb,bb,rb,(215,1880,1165,2120)):
  x,y,X,Y=rel(rc); mask[max(0,y):Y,max(0,x):X]=255
# sign region (top)
mask[0:(792-545+20),max(0,150-BX[0]):(1232-BX[0])]=255
bd2=cv2.inpaint(bd,mask,17,cv2.INPAINT_TELEA)
Image.fromarray(bd2).save('www/media/ui3/pz_board.webp')
print('board',board.size,BX)
