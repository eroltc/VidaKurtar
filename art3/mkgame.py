# builds the portrait gameplay background from Erol's dikey_oyun.jpg: empty board interior, empty tube, blank Lv display
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
SRC='/workspace/vida-kurtar/ref7/dikey_oyun.jpg'
OUTW=1440; K=OUTW/1080  # stage 1080 x 2411 -> output scale
big=Image.open(SRC).convert('RGB')
H=round(big.height*OUTW/big.width)
im=big.resize((OUTW,H),Image.LANCZOS)
A=np.asarray(im).astype(np.float32)
def S(v):return v*K
# ---------- 1) board interior ----------
# neon inner edge (stage px): x 235..844, top 575 (sides) / 599 (centre notch), bottom 1789 (sides) / 1757 (centre)
cx=539.5
def mir(pts):return pts+[(2*cx-x,y) for (x,y) in reversed(pts)]
half=[(236,1751),(236,612),(252,586),(276,576),(384,576),(404,598),(cx,598)]
# bottom: centre notch
halfb=[(cx,1756),(410,1756),(392,1788),(276,1788),(252,1778),(236,1751)]
poly=[(236,612),(252,586),(276,576),(384,576),(404,599),(675,599),(695,576),(803,576),(827,586),(843,612),(843,1751),(827,1778),(803,1788),(687,1788),(669,1756),(410,1756),(392,1788),(276,1788),(252,1778),(236,1751)]
mask=Image.new('L',im.size,0);ImageDraw.Draw(mask).polygon([(S(x),S(y)) for x,y in poly],fill=255)
mask=mask.filter(ImageFilter.GaussianBlur(1.2))
W_,H_=im.size
yy,xx=np.mgrid[0:H_,0:W_].astype(np.float32)
rng=np.random.default_rng(7)
# brushed steel: lavender-grey, vertical light falloff, fine vertical streaks
base=np.array([156,166,196],np.float32)
streak=rng.normal(0,1,(1,W_)).astype(np.float32);streak=np.asarray(Image.fromarray(((streak-streak.min())/(np.ptp(streak))*255).astype(np.uint8)).resize((W_,H_),Image.BILINEAR)).astype(np.float32)/255-.5
noise=rng.normal(0,1,(H_//6+1,W_)).astype(np.float32)
noise=np.asarray(Image.fromarray(((noise-noise.min())/np.ptp(noise)*255).astype(np.uint8)).resize((W_,H_),Image.BILINEAR)).astype(np.float32)/255-.5
light=1+.10*np.cos((xx/S(1080)-.45)*2.6)-.06*((yy-S(1180))/S(700))**2
pan=base[None,None,:]*light[...,None]+streak[...,None]*16+noise[...,None]*6
# inner raised plate: a darker groove 14px inside the neon, plate slightly lighter
inner=Image.new('L',im.size,0);d=ImageDraw.Draw(inner)
ip=[(252,620),(266,600),(286,594),(378,594),(398,616),(681,616),(701,594),(793,594),(813,600),(827,620),(827,1742),(813,1762),(793,1771),(698,1771),(680,1740),(399,1740),(381,1771),(286,1771),(266,1762),(252,1742)]
d.polygon([(S(x),S(y)) for x,y in ip],fill=255)
inn=np.asarray(inner.filter(ImageFilter.GaussianBlur(1))).astype(np.float32)/255
edge=np.asarray(inner.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32)/255
edge=np.clip(edge*3,0,1)
pan=pan*(1+.05*inn[...,None])-edge[...,None]*np.array([60,55,40])
# soft top highlight on the raised plate edge
hl=np.asarray(inner.filter(ImageFilter.GaussianBlur(6))).astype(np.float32)/255
pan=pan+np.clip(inn-hl,0,1)[...,None]*0
# neon inner glow (warm) along the border
m=np.asarray(mask).astype(np.float32)/255
glow=np.asarray(mask.filter(ImageFilter.GaussianBlur(S(14)))).astype(np.float32)/255
gl=np.clip((1-glow)*2.2,0,1)*m
pan=pan*(1-gl[...,None]*.35)+gl[...,None]*np.array([255,170,150])*.35
pan=np.clip(pan,0,255)
A=A*(1-m[...,None])+pan*m[...,None]
# rivets (slotted) in the 4 corners of the inner plate
img=Image.fromarray(A.astype(np.uint8));d=ImageDraw.Draw(img)
def rivet(x,y,r=13):
  x,y,r=S(x),S(y),S(r)
  d.ellipse([x-r-3,y-r-3,x+r+3,y+r+3],fill=(110,118,146));d.ellipse([x-r,y-r,x+r,y+r],fill=(176,184,208),outline=(84,90,116),width=round(S(2)))
  d.rounded_rectangle([x-r*.75,y-r*.18,x+r*.75,y+r*.18],radius=2,fill=(80,86,110))
for (x,y) in [(274,618),(805,618),(274,1748),(805,1748)]:rivet(x,y)
A=np.asarray(img).astype(np.float32)
# ---------- 2) tube interior: per-row horizontal interpolation + measured centre beam profile ----------
orig=np.asarray(im).astype(np.float32)
xa_,xb_=int(S(497)),int(S(585))
# beam profile from a clean row between screws
def prof(y):
  r=orig[int(S(y)),xa_:xb_];t=np.linspace(0,1,xb_-xa_)[:,None];return r-(r[0]*(1-t)+r[-1]*t)
P=(prof(2026)+prof(2028)+prof(2030))/3
for y in range(int(S(1944)),int(S(2282))):
  yy_=y/K
  xl,xr=xa_,xb_
  if yy_>2200:
    xl,xr=int(S(500)),int(S(581))
    l=orig[y-1:y+2,xl-3:xl].reshape(-1,3).mean(0);r=orig[y-1:y+2,xr:xr+3].reshape(-1,3).mean(0)
  else:
    l=np.percentile(orig[y-20:y+21,xl-3:xl].reshape(-1,3),30,0);r=np.percentile(orig[y-20:y+21,xr:xr+3].reshape(-1,3),30,0)
  n=xr-xl;t=np.linspace(0,1,n)[:,None]
  row=l*(1-t)+r*t
  if yy_<=2200:
    f=np.clip((yy_-1950)/40,0,1)
    row=row+P*f
  A[y,xl:xr]=row
# ---------- 3) Lv display: horizontal interpolation between clean columns ----------
xa,xb=int(S(428)),int(S(652))
for y in range(int(S(206)),int(S(290))):
  l=A[y,xa-2:xa+1].mean(0);r=A[y,xb:xb+3].mean(0)
  n=xb-xa
  t=np.linspace(0,1,n)[:,None]
  A[y,xa:xb]=l*(1-t)+r*t
out=Image.fromarray(np.clip(A,0,255).astype(np.uint8))
out=out.filter(ImageFilter.UnsharpMask(1,40,2)) if False else out
out.save('/workspace/vida-kurtar/art3/game_bg_portrait.png')
out.save('/workspace/vida-kurtar/www/media/game/space_bg.webp',quality=88,method=6)
print(out.size)
