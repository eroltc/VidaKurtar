import sys
from PIL import Image,ImageDraw
im=Image.open(sys.argv[1]).resize((1920,1080))
box=tuple(map(int,sys.argv[2].split(',')));z=2
c=im.crop(box);c=c.resize((c.width*z,c.height*z));d=ImageDraw.Draw(c)
for x in range((box[0]//50+1)*50,box[2],50): d.line(((x-box[0])*z,0,(x-box[0])*z,16),fill='yellow');d.text(((x-box[0])*z+2,6),str(x),fill='yellow')
for x in range((box[0]//10+1)*10,box[2],10): d.line(((x-box[0])*z,0,(x-box[0])*z,5),fill='yellow')
for y in range((box[1]//50+1)*50,box[3],50): d.line((0,(y-box[1])*z,16,(y-box[1])*z),fill='cyan');d.text((6,(y-box[1])*z+2),str(y),fill='cyan')
c.save(sys.argv[3])
