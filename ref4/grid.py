import sys
from PIL import Image,ImageDraw
im=Image.open(sys.argv[1]).convert('RGB')
x0,y0,x1,y1=map(int,sys.argv[2].split(','));z=float(sys.argv[4]) if len(sys.argv)>4 else 1
c=im.crop((x0,y0,x1,y1));c=c.resize((int(c.width*z),int(c.height*z)));d=ImageDraw.Draw(c)
st=10 if (x1-x0)<400 else 20
for x in range((x0//st+1)*st,x1,st):
  X=(x-x0)*z;big=x%(st*5)==0;d.line((X,0,X,14 if big else 5),fill='yellow')
  if big:d.text((X+2,4),str(x),fill='yellow')
for y in range((y0//st+1)*st,y1,st):
  Y=(y-y0)*z;big=y%(st*5)==0;d.line((0,Y,14 if big else 5,Y),fill='cyan')
  if big:d.text((4,Y+2),str(y),fill='cyan')
assert c.width<=1024,c.width
c.save(sys.argv[3])
