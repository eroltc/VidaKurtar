import sys;sys.path.insert(0,'/workspace/vida-kurtar/tools307')
import padlama
from batch import *
M='/workspace/vida-kurtar/www/media/'
# phone button: same red log, same white 3D lettering as the other menu buttons; "Online" in both languages
_,o,inf=auto('mb_galeri.webp',(70,20,800,205),'Kurtarılanlar Galeri','Online',WHITE,maxw=640,min_h=12,save=False,size=118,lama=1.0,grow=22)
print(inf);o.save(M+'mb_online.webp',quality=92,method=6);os.makedirs(M+'en',exist_ok=True);o.save(M+'en/mb_online.webp',quality=92,method=6)
a=Image.open(M+'mb_sirala.webp');c=Image.new('RGBA',(900,700),(60,60,60,255));c.paste(Image.open(M+'mb_galeri.webp'),(0,0));c.paste(o,(0,230),o);c.paste(a,(50,460),a);c.save('/tmp/btn_online.png')
