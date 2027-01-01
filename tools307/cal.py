from batch import *
# calibration: re-render the TURKISH word with candidate fonts, compare to original
J=[('ui3/pz_green.webp',(60,30,760,260),'DEVAM','white',dict(WHITE,face=((255,255,255),(240,240,240)),extrude=(20,30,20),ext=2,outline=(18,24,18),ow=5,bold=1)),
   ('ui3/sign_pause.webp',(40,40,1060,280),'DURAKLATILDI',lambda r:((r.mean(2)<60)),dict(face=((20,18,16),(10,8,8)),extrude=(20,18,16),ext=0,outline=(20,18,16),ow=1,shadow=(0,0,0,0),sh=(0,0),blur=1,bold=0)),
   ('ui3/set_sign.webp',(250,40,1150,300),'AYARLAR','yellow',dict(face=((255,214,60),(250,180,30)),extrude=(120,60,20),ext=4,outline=(40,20,10),ow=5,shadow=(0,0,0,90),sh=(0,5),blur=3,bold=1))]
pairs=[]
for src,rect,tr,kind,st in J:
  for fn,cd in [(LUCK,1.0),(LILITA,1.0),(BALOO,0.85)]:
    a,b,inf=auto(src,rect,tr,tr,st,fnt=fn,condense=cd,kind=kind,save=False,grow=10);pairs.append((a,b))
sheet(pairs,sys.argv[1])
