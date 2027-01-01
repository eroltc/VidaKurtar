import cv2,numpy as np,json
K=1.5
src=cv2.imread('siralama_ref.jpg');big=cv2.resize(src,(2880,1620),interpolation=cv2.INTER_AREA)
def k(v):return int(round(v*K))
im=big.copy()
# ---------- sprites via GrabCut (from untouched image) ----------
def cut(name,x0,y0,x1,y1,pad=6):
    X0,Y0,X1,Y1=k(x0-pad),k(y0-pad),k(x1+pad),k(y1+pad)
    c=big[Y0:Y1,X0:X1].copy();m=np.zeros(c.shape[:2],np.uint8)
    bg=np.zeros((1,65));fg=np.zeros((1,65))
    cv2.grabCut(c,m,(k(pad)-2,k(pad)-2,c.shape[1]-2*k(pad)+4,c.shape[0]-2*k(pad)+4),bg,fg,6,cv2.GC_INIT_WITH_RECT)
    a=np.where((m==1)|(m==3),255,0).astype(np.uint8)
    if name.startswith('av'):
        b_,g_,r_=[c[...,i].astype(int) for i in range(3)]
        navy=(b_>r_+12)&(np.maximum(b_,np.maximum(g_,r_))<130)
        a[navy]=0
        hh=cv2.cvtColor(c,cv2.COLOR_BGR2HSV).astype(int);H_=c.shape[0];rows=np.arange(H_)[:,None]
        brown=(hh[...,0]>5)&(hh[...,0]<28)&(hh[...,1]>90)
        if name=='av0': a[brown&((rows<H_*0.32)|(rows>H_*0.86))]=0
        if name=='av4': a[brown&(rows<H_*0.4)&(np.arange(c.shape[1])[None,:]<c.shape[1]*0.45)]=0
        a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(a)
    if n>1:
        mx=st[1:,4].max();keep=[i for i in range(1,n) if st[i,4]>0.12*mx];a=np.where(np.isin(lab,keep),255,0).astype(np.uint8)
    a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    a=cv2.GaussianBlur(a,(3,3),0)
    cv2.imwrite(f'out/{name}.png',np.dstack([c,a]),[cv2.IMWRITE_PNG_COMPRESSION,9])
    return dict(x=x0-pad,y=y0-pad,w=x1-x0+2*pad,h=y1-y0+2*pad)
S={}
S['av0']=cut('av0',536,298,700,368,4)
S['av1']=cut('av1',560,350,668,422)
S['av2']=cut('av2',560,414,668,494,4)
S['av3']=cut('av3',556,462,670,552,4)
S['av4']=cut('av4',548,530,700,600,4)
S['scr0']=cut('scr0',952,304,1024,376)
S['scr1']=cut('scr1',952,356,1024,428)
S['scr2']=cut('scr2',952,408,1024,480)
S['medal']=cut('medal',440,292,535,385)
json.dump(S,open('out/sprites.json','w'))
# ---------- clean list area ----------
ROWS=[316,369,422,475,527,578,629,680,730]
t=im[k(366):k(421),:].copy()  # row-2 band incl. half gaps
# inpaint rank number "2"
hsv=cv2.cvtColor(t,cv2.COLOR_BGR2HSV);mm=np.zeros(t.shape[:2],np.uint8)
reg=(hsv[:,k(462):k(520),2]>150);mm[:,k(462):k(520)]=reg
mm=cv2.dilate(mm*255,np.ones((3,3),np.uint8),iterations=4);t=cv2.inpaint(t,mm,5,cv2.INPAINT_TELEA)
row=np.zeros((t.shape[0],k(1492)-k(445),3),np.uint8)
L=t[:,k(445):k(560)];M=t[:,k(780):k(955)];R=t[:,k(1410):k(1492)]
row[:,:L.shape[1]]=L
mw=row.shape[1]-L.shape[1]-R.shape[1]
row[:,L.shape[1]:L.shape[1]+mw]=cv2.resize(M,(mw,M.shape[0]),interpolation=cv2.INTER_LINEAR)
row[:,L.shape[1]+mw:]=R
# wood strips above row1 / below row9
top=im[k(296):k(318),k(1100):k(1400)];bot=im[k(774):k(794),k(1100):k(1400)]
im[k(296):k(318),k(445):k(1100)]=cv2.resize(top,(k(1100)-k(445),k(318)-k(296)))
for y in ROWS:
    y0=k(y-3);h=min(row.shape[0],im.shape[0]-y0);im[y0:y0+h,k(445):k(445)+row.shape[1]]=row[:h]
im[k(776):k(794),k(445):k(1100)]=cv2.resize(bot,(k(1100)-k(445),k(794)-k(776)))
# ---------- bottom bar texts & tab labels: row-wise interpolation (planks run horizontally) ----------
rng=np.random.default_rng(3)
def band(xa,xb,Y0,Y1):return np.median(im[Y0:Y1,k(xa):k(xb)].astype(np.float32),axis=1)
def interp(x0,x1,y0,y1,bands,grain=6):
    X0,X1,Y0,Y1=k(x0),k(x1),k(y0),k(y1);w=X1-X0
    bs=[band(a,b_,Y0,Y1) for a,b_ in bands]
    if len(bs)==1: f=np.repeat(bs[0][:,None,:],w,1)
    else:
        t=np.linspace(0,1,w)[None,:,None];f=bs[0][:,None,:]*(1-t)+bs[1][:,None,:]*t
    n=rng.normal(0,1,(Y1-Y0,w)).astype(np.float32);n=cv2.GaussianBlur(n,(0,0),sigmaX=k(14),sigmaY=0.6);n=(n/(n.std()+1e-6)*grain)[...,None]
    # feather the edges into the original
    m=np.ones((Y1-Y0,w),np.float32);e=k(4)
    m[:, :e]*=np.linspace(0,1,e)[None];m[:,-e:]*=np.linspace(1,0,e)[None];m[:e]*=np.linspace(0,1,e)[:,None];m[-e:]*=np.linspace(1,0,e)[:,None]
    m=m[...,None];o=im[Y0:Y1,X0:X1].astype(np.float32)
    im[Y0:Y1,X0:X1]=np.clip((f+n)*m+o*(1-m),0,255).astype(np.uint8)
interp(526,624,836,894,[(624,656)])
interp(530,622,818,840,[(624,656)],3)
interp(658,830,812,906,[(624,656)])
interp(1166,1402,822,898,[(1160,1168)])
interp(524,758,238,286,[(508,522),(760,770)],4)
interp(860,1080,238,288,[(846,858),(1060,1074)],4)
cv2.imwrite('out/rank_core.png',im)
# tab art crops (both cleaned) for the active/inactive swap
cv2.imwrite('out/tab_orange.png',im[k(222):k(304),k(484):k(798)])
cv2.imwrite('out/tab_blue.png',im[k(221):k(301),k(823):k(1116)])
