"""glass <out.png> <in...>: a painting leaded as a stained-glass window."""
import sys, cv2, numpy as np
from skimage.segmentation import slic, find_boundaries
from skimage import graph
from skimage.measure import label
def glass(path, size=512, seg=260, merge=14, detail=.55, w=5):
    im=cv2.imread(path); h,wd=im.shape[:2]; s=min(h,wd)
    im=im[max(0,(h-s)//3):max(0,(h-s)//3)+s,(wd-s)//2:(wd-s)//2+s]
    im=cv2.resize(im,(size,size),interpolation=cv2.INTER_AREA)
    sm=cv2.pyrMeanShiftFiltering(im,14,26)
    sm=cv2.medianBlur(sm,7)
    lab=cv2.cvtColor(sm,cv2.COLOR_BGR2LAB).astype(np.float32)
    lb=slic(lab/255.,n_segments=seg,compactness=.16,sigma=1.2,start_label=1,channel_axis=2,convert2lab=False)
    g=graph.rag_mean_color(lab,lb)
    lb=graph.cut_threshold(lb,g,merge)
    # smooth the leads: majority filter
    lb=lb.astype(np.int32)
    lb=label(cv2.medianBlur(lb.astype(np.uint8) if lb.max()<256 else (lb%251).astype(np.uint8),9),connectivity=1)
    out=np.zeros_like(im,np.float32); f=im.astype(np.float32)/255
    flat=np.zeros_like(f)
    for i in np.unique(lb):
        m=lb==i; flat[m]=np.median(f[m],axis=0)
    # colour lit from behind
    hsv=cv2.cvtColor(flat.clip(0,1),cv2.COLOR_BGR2HSV)
    v=hsv[...,2]; lo,hi=np.percentile(v,3),np.percentile(v,97)
    v=((v-lo)/(hi-lo+1e-6)).clip(0,1); hsv[...,2]=.24+.76*v**.62
    hsv[...,1]=(hsv[...,1]*1.55+.06).clip(0,.96)
    lit=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)
    # the painter's brush on the glass: the painting's own light and dark inside a pane
    L=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); Lf=cv2.cvtColor(flat,cv2.COLOR_BGR2GRAY)
    ratio=((L+.06)/(Lf+.06)).clip(.35,1.9)
    lit=lit*(1+(ratio-1)*detail)[...,None]
    rng=np.random.default_rng(3)
    streak=cv2.GaussianBlur(rng.normal(0,1,(size,size)).astype(np.float32),(0,0),9,sigmaY=22); streak/=streak.std()
    lit*= (1+.05*streak)[...,None]
    b=find_boundaries(lb,mode='inner').astype(np.uint8)
    b=cv2.dilate(b,np.ones((2,2),np.uint8))
    d=cv2.distanceTransform(1-b,cv2.DIST_L2,5)
    lead=np.clip(1-(d-w*.28)/1.3,0,1)
    edge=np.exp(-np.maximum(d-w*.28,0)/5)*.35
    lit*= (1-edge)[...,None]
    leadc=np.array([.13,.12,.12],np.float32)+ .10*np.clip(1-d/1.2,0,1)[...,None]
    out=lit*(1-lead[...,None])+leadc*lead[...,None]
    bloom=cv2.GaussianBlur(out,(0,0),10)
    out=1-(1-out.clip(0,1))*(1-.22*bloom.clip(0,1))
    return (out.clip(0,1)*255).astype(np.uint8), im
if __name__=="__main__":
    rows=[]
    for p in sys.argv[2:]:
        a,b=glass(p); rows.append(np.vstack([b,a]))
    cv2.imwrite(sys.argv[1],np.hstack(rows))
