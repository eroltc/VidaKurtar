from batch import *
YEL=dict(WHITE,face=((255,230,70),(248,182,24)),extrude=(176,96,22),outline=(92,42,12))
J=[('mb_sonsuz.webp',(100,20,720,205),'Sonsuz Mod','Endless Mode',YEL,{'kind':'yellow','maxw':560}),
   ('mb_macera.webp',(90,20,720,205),'Macera Modu','Adventure',WHITE,{'maxw':560}),
   ('mb_sirala.webp',(60,20,700,205),'Sıralama','Leaderboard',WHITE,{'maxw':520}),
   ('mb_galeri.webp',(70,20,800,205),'Kurtarılanlar Galeri','Rescued Gallery',WHITE,{'maxw':640,'min_h':12}),
   ('mb_ayar.webp',(150,20,680,205),'Ayarlar','Settings',WHITE,{'maxw':560})]
pairs=[]
for src,rect,tr,en,st,kw in J:
    a,b,inf=auto(src,rect,tr,en,st,**kw);print(src,inf);pairs.append((a,b))
sheet(pairs,sys.argv[1])
