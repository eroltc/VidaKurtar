from batch import *
pairs=[]
a,b,i=auto('game3/b_clear.webp',(15,178,278,250),'Temizle','Clear',dict(face=((146,90,34),(108,62,22)),extrude=(108,62,22),ext=0,outline=(255,238,165),ow=3,shadow=(120,70,0,90),sh=(0,2),blur=2,bold=1),kind=lambda r:((r.mean(2)<125)&(r[:,:,1]>0.45*r[:,:,0])),grow=9,condense=1.0,maxw=240,min_h=8,erase_extra=[(150,182,178,200)],protect=lambda r:((r[:,:,0]>90)&(r[:,:,1]<0.36*r[:,:,0]))|((np.arange(r.shape[0])[:,None]<205)&(np.arange(r.shape[1])[None,:]>120)&(np.arange(r.shape[1])[None,:]<190)&(r[:,:,1]<0.36*r[:,:,0])));print(i);pairs.append((a,b))
a,b,i=auto('game3/b_shuf.webp',(15,178,282,250),'Karıştır','Shuffle',dict(face=((132,52,160),(100,30,128)),extrude=(100,30,128),ext=0,outline=(250,215,255),ow=3,shadow=(60,0,80,90),sh=(0,2),blur=2,bold=1),kind=lambda r:(r.mean(2)<100),grow=6,condense=1.0,maxw=245,min_h=14);print(i);pairs.append((a,b))
sheet(pairs,sys.argv[1])
# post: the Turkish 'i' dot touched the rocket tip -> inpaint that tiny spot (rocket pixels protected)
p=OUT+'game3/b_clear.webp';o=np.array(Image.open(p).convert('RGBA'));rgb=o[:,:,:3].astype(int)
red=(rgb[:,:,0]>90)&(rgb[:,:,1]<0.42*rgb[:,:,0]);mm=np.zeros(o.shape[:2],np.uint8);mm[178:193,150:182]=1;mm[red]=0
mm=cv2.dilate(mm,np.ones((2,2),np.uint8));mm[red]=0
res=cv2.inpaint(cv2.cvtColor(o[:,:,:3],cv2.COLOR_RGB2BGR),mm,6,cv2.INPAINT_TELEA);o[:,:,:3]=cv2.cvtColor(res,cv2.COLOR_BGR2RGB)
Image.fromarray(o).save(p,quality=92,method=6)
