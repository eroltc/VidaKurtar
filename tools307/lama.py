import numpy as np,cv2,onnxruntime as ort
_s=None
def _sess():
    global _s
    if _s is None:
        o=ort.SessionOptions();o.intra_op_num_threads=8
        _s=ort.InferenceSession('/workspace/models/lama_fp32.onnx',o)
    return _s
def lama512(img,mask):
    x=img.astype(np.float32).transpose(2,0,1)[None]/255.;m=(mask>0).astype(np.float32)[None,None]
    y=_sess().run(None,{'image':x,'mask':m})[0][0].transpose(1,2,0)
    if y.max()<=1.5:y=y*255
    return np.clip(y,0,255)
def inpaint(arr,mask,scale=1.0,tile=512,stride=360):
    """sequential tiled LaMa; arr uint8 RGB, mask uint8. returns uint8 with only masked px replaced (feathered)."""
    H,W=arr.shape[:2]
    src=cv2.resize(arr,(int(W*scale),int(H*scale)),interpolation=cv2.INTER_AREA) if scale!=1 else arr.copy()
    mk=cv2.resize(mask,(src.shape[1],src.shape[0]),interpolation=cv2.INTER_NEAREST) if scale!=1 else mask.copy()
    mk=(mk>0).astype(np.uint8)
    h,w=src.shape[:2];work=src.astype(np.float32);rem=mk.copy()
    ys,xs=np.where(mk);
    if len(xs)==0:return arr
    cy=(ys.min()+ys.max())//2
    xs0=list(range(max(0,xs.min()-80),max(1,xs.max()-tile+160),stride))+[min(max(0,xs.max()+80-tile),w-tile)]
    yr=list(range(max(0,ys.min()-80),max(1,ys.max()-tile+160),stride))+[min(max(0,ys.max()+80-tile),h-tile)]
    for ty in sorted(set(max(0,min(v,h-tile)) for v in yr)):
        for tx in sorted(set(max(0,min(v,w-tile)) for v in xs0)):
            mm=rem[ty:ty+tile,tx:tx+tile]
            if mm.sum()==0:continue
            # only fill hole px not too close to the tile border (unless at image border)
            inner=np.zeros_like(mm);b=40
            y0=0 if ty==0 else b;x0=0 if tx==0 else b;y1=tile if ty+tile>=h else tile-b;x1=tile if tx+tile>=w else tile-b
            inner[y0:y1,x0:x1]=1
            out=lama512(work[ty:ty+tile,tx:tx+tile],mm)
            sel=(mm>0)&(inner>0)
            work[ty:ty+tile,tx:tx+tile][sel]=out[sel];rem[ty:ty+tile,tx:tx+tile][sel]=0
    if rem.sum()>0:
        print('lama: leftover',rem.sum())
    res=work
    if scale!=1:res=cv2.resize(res,(W,H),interpolation=cv2.INTER_CUBIC)
    m=(mask>0).astype(np.float32);f=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))),(0,0),1.2);f=np.maximum(f,m)[...,None]
    o=arr.astype(np.float32)*(1-f)+res*f
    return np.clip(o,0,255).astype(np.uint8)
