import sys,glob,os
from PIL import Image,ImageDraw,ImageFont
D='/workspace/vida-kurtar/shots/v307/';F=ImageFont.truetype('/usr/share/fonts/truetype/sand-box/google/Baloo 2/Baloo2-VariableFont_wght.ttf',34)
for tr in sorted(glob.glob(D+'*-tr.png')):
    en=tr.replace('-tr.png','-en.png')
    if not os.path.exists(en):continue
    a,b=Image.open(tr).convert('RGB'),Image.open(en).convert('RGB')
    o=Image.new('RGB',(a.width+b.width+20,a.height+50),(30,30,30));o.paste(a,(0,50));o.paste(b,(a.width+20,50))
    d=ImageDraw.Draw(o);d.text((10,4),'Türkçe',font=F,fill='white');d.text((a.width+30,4),'English',font=F,fill='white')
    o.save(D+'sbs-'+os.path.basename(tr).replace('-tr.png','.png'))
    s=o.copy();s.thumbnail((1400,1400));s.save('/tmp/v307_'+os.path.basename(tr).replace('-tr.png','')+'_%d.png'%int(os.path.getmtime(tr)))
print('\n'.join(sorted(glob.glob('/tmp/v307_*'))))
