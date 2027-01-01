import sys;sys.path.insert(0,'.');from reletter import *
im=Image.open('../www/media/mb_ayar.webp').convert('RGBA')
er=Image.open('/tmp/ayar_erased.png').convert('RGBA')
FRED='/usr/share/fonts/truetype/sand-box/google/Fredoka/Fredoka-VariableFont_wdth,wght.ttf'
def fred(size,wdth,wght):
    f=ImageFont.truetype(FRED,size);f.set_variation_by_axes([wdth,wght]);return f
vars=[('baloo cond',font(BALOO,128,800),0.80),('fredoka 75',fred(132,75,700),1.0),('fredoka 85',fred(128,85,700),1.0),('lilita',ImageFont.truetype(LILITA,126),0.92)]
rows=[im]
for name,f,cd in vars:
    lay,info=render_text(im.size,'Ayarlar',413,108,f,face=((252,244,236),(232,218,208)),extrude=(150,98,84),ext=6,outline=(38,32,46),ow=4,shadow=(10,5,20,120),sh=(0,5),blur=3,condense=cd)
    o=er.copy();o.alpha_composite(lay);ImageDraw.Draw(o).text((5,5),name,fill='yellow');rows.append(o);print(name,info)
c=Image.new('RGBA',(im.width,(im.height+10)*len(rows)),(80,80,80,255))
for i,r in enumerate(rows):c.paste(r,(0,i*(im.height+10)),r)
c.save(sys.argv[1])
