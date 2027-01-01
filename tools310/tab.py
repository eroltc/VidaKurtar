import sys;sys.path.insert(0,'/workspace/vida-kurtar/tools307');sys.path.insert(0,'.')
exec(open('btn2.py').read().split('im,o=make(')[0])
TW=dict(WHITE,ow=3,ext=3,bold=0,outline=(70,40,45),extrude=(150,98,84),shadow=(20,5,10,110),sh=(0,4),blur=3)
outs=[]
for src in ['menu_tablet.webp','en/menu_tablet.webp']:
    im,o=make(src,(506,2066,1010,2168),'Online',92,cx=766,cy=2111,style=TW)
    o.convert('RGB').save(M+src,quality=92,method=6);outs.append((im,o))
c=Image.new('RGB',(1400,820),(60,60,60))
for i,(a,b) in enumerate(outs):
    c.paste(a.convert('RGB').crop((420,1560,1080,2360)).resize((330,400)),(i*700,0));c.paste(b.convert('RGB').crop((420,1560,1080,2360)).resize((330,400)),(i*700+340,0))
c.save('/tmp/tab_online.png')
