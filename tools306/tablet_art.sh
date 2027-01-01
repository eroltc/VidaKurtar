#!/bin/bash
# usage: tools306/tablet_art.sh /path/to/erol_tablet.png   -> media/menu_tablet.webp + tablet shots (no build)
set -e; cd /workspace/vida-kurtar
python3 - "$1" <<'PY'
import sys;from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB');print('art size',im.size,'h/w',round(im.height/im.width,3))
if im.height>2560:im=im.resize((round(im.width*2560/im.height),2560),Image.LANCZOS)
im.save('www/media/menu_tablet.webp',quality=84,method=6);print('webp',im.size)
PY
ls -la www/media/menu_tablet.webp
timeout 300 node tab306.mjs 8765 v306 media/menu_tablet.webp 768x1024,800x1280,1200x1920,640x1024,412x915,1080x2400,360x640
