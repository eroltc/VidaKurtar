from batch import *
GL=dict(face=((255,255,255),(238,238,238)),extrude=(25,30,25),ext=3,outline=(18,22,18),ow=5,shadow=(0,0,0,80),sh=(0,4),blur=3,bold=1)
J=[('ui3/pz_green.webp',(120,60,700,230),'RESUME','white',GL,dict(min_h=14,maxw=560,fnt=BALOO,condense=0.9)),
   ('ui3/pz_blue.webp',(60,60,830,250),'RESTART','white',GL,dict(min_h=14,maxw=700,fnt=BALOO,condense=0.9)),
   ('ui3/pz_red.webp',(60,60,780,250),'MAIN MENU','white',GL,dict(min_h=14,maxw=640,fnt=BALOO,condense=0.9)),
   ('ui3/set_tamam.webp',(40,30,470,190),'OK','white',dict(GL,outline=(60,10,10),extrude=(120,20,20)),dict(min_h=14,maxw=380,fnt=BALOO,condense=0.9)),
   ('ui3/sign_pause.webp',(100,38,990,262),'PAUSED',lambda r:((r.mean(2)<70)),dict(face=((22,18,14),(12,10,8)),extrude=(22,18,14),ext=0,outline=(22,18,14),ow=1,shadow=(0,0,0,0),sh=(0,0),blur=1,bold=0),dict(min_h=40,maxw=760,grow=7,capscale=0.9)),
   ('ui3/set_sign.webp',(300,50,1100,290),'SETTINGS','yellow',dict(face=((255,216,62),(250,178,28)),extrude=(70,35,12),ext=4,outline=(38,20,10),ow=6,shadow=(0,0,0,100),sh=(0,6),blur=3,bold=1),dict(min_h=40,maxw=760,grow=16)),
   ('rank3/bomb.webp',(10,90,330,230),'BACK','white',dict(GL,outline=(70,10,10),extrude=(110,20,20)),dict(min_h=14,maxw=250,lum_min=170,fnt=BALOO,condense=0.88))]
pairs=[]
for src,rect,en,kind,st,kw in J:
    a,b,inf=caps(src,rect,en,st,kind=kind,**kw);print(src,inf);pairs.append((a,b))
sheet(pairs,sys.argv[1])
