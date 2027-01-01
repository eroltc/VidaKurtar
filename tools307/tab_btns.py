import sys;sys.path.insert(0,'.')
from batch import *
from menu_btns_styles import YEL
a=np.load('/tmp/tab_stage1.npy')
J=[((560,1590,1000,1700),'Sonsuz Mod','Endless Mode',YEL,{'kind':'yellow','maxw':400}),
   ((550,1750,1000,1860),'Macera Modu','Adventure',WHITE,{'maxw':420}),
   ((600,1905,940,2020),'Sıralama','Leaderboard',WHITE,{'maxw':400}),
   ((520,2060,1000,2170),'Kurtarılanlar Galeri','Rescued Gallery',WHITE,{'maxw':470,'min_h':12}),
   ((620,2220,900,2340),'Ayarlar','Settings',WHITE,{'maxw':420})]
TW=dict(WHITE,ow=3,ext=3,bold=0,outline=(70,40,45),extrude=(150,98,84),shadow=(20,5,10,110),sh=(0,4),blur=3)
TY=dict(TW,face=((255,232,60),(250,190,25)),extrude=(176,96,22),outline=(110,55,15))
J=[(r,t,e,(TY if st is YEL else TW),kw) for r,t,e,st,kw in J]
J[3][4]['min_h']=5
cur=a.copy()
for rect,tr,en,st,kw in J:
    _,o,inf=auto(cur,rect,tr,en,st,save=False,lama=1.0,**kw);print(en,inf);cur=np.array(o.convert('RGB'))
Image.fromarray(np.hstack([np.array(Image.open(M+'menu_tablet.webp').convert('RGB'))[1560:2350,440:1060],cur[1560:2350,440:1060]])).save(sys.argv[1])
cur_im=Image.fromarray(cur);cur_im.save(OUT+'menu_tablet.webp',quality=92,method=6)
