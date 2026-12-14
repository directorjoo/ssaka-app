import numpy as np, cv2, sys
from PIL import Image, ImageFilter
src=np.array(Image.open('img/brand/cherry-eodiya-white.png').convert('RGB'))
near=(src.min(2)>226).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(near)
edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))
big=set(np.where(st[:,4]>50000)[0])
bg=np.isin(lab,list((edge|big)-{0})); bg[1620:]=True
a=(~bg).astype(np.uint8)*255
a=cv2.erode(a,np.ones((5,5),np.uint8)); a=cv2.GaussianBlur(a,(5,5),0).astype(np.float32)/255
# 미리 곱해 두기(흰 테 방지)
pm=np.dstack([src*a[...,None],a*255]).astype(np.float32)
W,H=1200,642
TOP=np.array([151,9,14.]); BOT=np.array([112,6,14.]); GLOW=np.array([200,40,52.])
def bgimg(cx,cy,rx,ry):
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    v=(yy/H)[...,None]; base=TOP*(1-v)+BOT*v
    d=np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2); g=np.clip(1-d,0,1)[...,None]**1.6*0.75
    return base*(1-g)+GLOW*g
def put(name,box,hh,cx,y0):
    x1,y1,x2,y2=box; c=pm[y1:y2,x1:x2]; s=hh/c.shape[0]; ww=int(c.shape[1]*s)
    c=cv2.resize(c,(ww,hh),interpolation=cv2.INTER_AREA); al=(c[...,3:]/255).clip(0,1); rgb=c[...,:3]
    x0=cx-ww//2; out=bgimg(cx,y0+hh*0.62,ww*0.95,hh*0.9)
    full=np.zeros((H,W),np.float32); full[y0+18:y0+18+hh,x0+8:x0+8+ww]=al[...,0][:H-y0-18,:W-x0-8]
    shp=(cv2.GaussianBlur(full,(0,0),14)*0.5)[...,None]; out[:]=out*(1-shp)+np.array([40,0,6.])*shp
    reg=out[y0:y0+hh,x0:x0+ww]; reg[:]=reg*(1-al)+rgb
    Image.fromarray(out.clip(0,255).astype(np.uint8)).save(name,quality=90)
put('A.jpg',(200,60,1740,1600),540,700,6)
put('B.jpg',(180,780,1760,1600),330,720,40)
