import sys;sys.path.insert(0,'/workspace/vida-kurtar/tools307')
import numpy as np,lama
_orig=lama.inpaint
def inpaint(arr,mask,scale=1.0,**k):
    H,W=arr.shape[:2];ph=max(0,512-H);pw=max(0,512-W)
    if ph or pw:
        a=np.pad(arr,((ph//2,ph-ph//2),(pw//2,pw-pw//2),(0,0)),mode='reflect');m=np.pad(mask,((ph//2,ph-ph//2),(pw//2,pw-pw//2)))
        o=_orig(a,m,scale=1.0,**k);return o[ph//2:ph//2+H,pw//2:pw//2+W]
    return _orig(arr,mask,scale=scale,**k)
lama.inpaint=inpaint
