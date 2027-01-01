from PIL import Image,ImageDraw,ImageFilter
bg=Image.open('game_bg.jpg').convert('RGB');K=1.5
def S(x,y):return ((x+176)*K,(y+160)*K)
def cut(name,x0,y0,x1,y1,shapes):
    X0,Y0=S(x0,y0);X1,Y1=S(x1,y1);X0,Y0,X1,Y1=map(round,(X0,Y0,X1,Y1))
    c=bg.crop((X0,Y0,X1,Y1));m=Image.new('L',c.size,0);d=ImageDraw.Draw(m)
    for sh in shapes:
        kind=sh[0];pts=[((px+176)*K-X0,(py+160)*K-Y0) for px,py in sh[1]]
        if kind=='rr':d.rounded_rectangle([pts[0],pts[1]],radius=sh[2]*K,fill=255)
        elif kind=='ci':(cx,cy),r=pts[0],sh[2]*K;d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=255)
        elif kind=='po':d.polygon(pts,fill=255)
    m=m.filter(ImageFilter.GaussianBlur(1.2));c.putalpha(m);c.save(f'../../www/media/game/{name}.png',optimize=True)
    print(name,X0/K,Y0/K,(X1-X0)/K,(Y1-Y0)/K)
cut('btn_clear',476,836,712,1050,[('rr',[(480,842),(701,1045)],34),('ci',[(687,864)],23)])
cut('btn_shuf',1193,838,1440,1052,[('rr',[(1197,848),(1424,1048)],34),('ci',[(1413,863)],24)])
cut('tube',900,744,1050,1008,[('rr',[(913,790),(1037,1005)],10),('po',[(905,746),(1045,746),(1023,802),(927,802)])])
