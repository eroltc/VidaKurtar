from batch import *
pairs=[]
a,b,i=caps('user/btn_sec.png',(95,25,620,115),'PICK & GO!',dict(face=((255,250,228),(240,232,200)),extrude=(40,70,20),ext=3,outline=(30,50,15),ow=4,shadow=(0,0,0,70),sh=(0,3),blur=2,bold=1),kind='white',fnt=BALOO,condense=0.9,min_h=12,grow=7,lum_min=190,maxw=500);print(i);pairs.append((a,b))
a,b,i=caps('user/btn_iptal.png',(90,15,320,100),'CANCEL',dict(face=((25,18,12),(12,8,6)),extrude=(12,8,6),ext=0,outline=(25,18,12),ow=1,shadow=(0,0,0,0),sh=(0,0),blur=1,bold=1),kind=lambda r:(r.mean(2)<55),fnt=BALOO,condense=0.95,min_h=10,grow=5,maxw=260);print(i);pairs.append((a,b))
sheet(pairs,sys.argv[1])
