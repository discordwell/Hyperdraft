#!/bin/bash
# body.sh: her body in A out of what is painted of the four moments; a moment that is not here yet is the nearest one that is
H=HERE; cd $H/style-a/game
python3 - <<'P'
import cut,os,numpy as np; from PIL import Image
have=lambda n:os.path.exists(f'out/{n}.png'); near={'open':'open','shut':'shut','mid1':'shut','mid2':'open'}
def finer(im,ship=True):       # her own line is thin where it is seen: a closed one round all of her, and those inside a trifle stronger
    from scipy import ndimage as nd
    if not ship: return cut.drawn(im,cut.SEEN/.52,'her',inner=.62,room=1.6,thin=1.4)
    o=np.asarray(cut.drawn(im,cut.SEEN/.52,'her',inner=.62,room=1.6,thin=1.4)).copy(); r=np.asarray(im).astype(float).copy(); solid=r[...,3]>127
    # her masts and her railing stay as they are painted, thin as they are: a line round each of them clogged them
    W=r.shape[1]; Y=np.arange(r.shape[0])[:,None]; open7=nd.binary_opening(solid,iterations=7); thin=~nd.binary_dilation(open7,iterations=5); top=np.where(open7.any(0),open7.argmax(0),9999)
    for x0,x1 in ((118,476),(1556,2098)):
        # all that stands over the line of her back; the haze between the bars goes
        xs=np.arange(x0,x1); t=top[x0:x1].astype(float); w=np.ones(len(xs)); u=(xs-x0)/(x1-x0)*2-1
        for _ in range(14): f=np.polyval(np.polyfit(u,t,7,w=w),u); w=np.where(t<f-2.,.01,1.)
        up=np.zeros(solid.shape,bool); up[:,x0:x1]=Y<f-2.5; thin|=up; l=r[...,:3].mean(2); haze=up&(r[...,2]>=r[...,0]-7)&(l>58); r[haze,3]=0
    r[...,3]=np.clip((r[...,3]-70)*1.55,0,255); o[thin]=r[thin].astype(np.uint8); return Image.fromarray(o,'RGBA')
def ridge(im,shut):       # one long flat tone along her back, as she has one along her belly: she is round. Where a hold stands open there is no back
    from scipy import ndimage as nd
    a=np.asarray(im).astype(float).copy(); solid=nd.binary_opening(a[...,3]>127,iterations=7); W=a.shape[1]; top=np.where(solid.any(0),solid.argmax(0),9999); X=np.arange(W); part=[(118,476)] if not shut else [(118,1560)]; part.append((1556,2098))
    slate=(a[...,2]>a[...,0]+14)&(a[...,:3].mean(2)>88)&(a[...,3]>127); Y=np.arange(a.shape[0])[:,None]
    for x0,x1 in part:
        # the line of her back, without what stands on it: a smooth curve laid under all that rises over it
        xs=np.arange(x0,x1); t=top[x0:x1].astype(float); w=np.ones(len(xs)); u=(xs-x0)/(x1-x0)*2-1
        for _ in range(12): f=np.polyval(np.polyfit(u,t,7,w=w),u); w=np.where(t<f-2.5,.02,1.)
        t=f; deep=44*(np.clip((xs-x0)/70,0,1) if x0<1000 else np.clip((x1-xs)/170,0,1)**.55)
        band=np.zeros(slate.shape,bool); band[:,x0:x1]=slate[:,x0:x1]&(Y<t+deep)
        if x1==1560:     # over the holds: the whole of each roof leaf, and nothing of the doors under them
            lab,n=nd.label(slate); own=np.zeros(slate.shape,bool); q=np.where((np.arange(W)>=470)&(np.arange(W)<1560),np.interp(np.arange(W),xs,t),-99)
            for i,sl in enumerate(nd.find_objects(lab),1):
                if sl[1].start>=462 and sl[1].stop<=1562 and sl[0].stop-sl[0].start<72 and sl[0].start<q[min(W-1,(sl[1].start+sl[1].stop)//2)]+22 and (lab[sl]==i).sum()>300: own|=lab==i
            band[:,470:1560]=own[:,470:1560]
        a[band,:3]*=.80
    return Image.fromarray(a.astype(np.uint8),'RGBA')
for n in ('open','shut','mid1','mid2'):
    q=n if have(n) else near[n]; im=finer(ridge(cut.matted(q),q=='shut')); im.save(f'ship/{n}-cut.png')
if have('naps'):
    import subprocess
    cut.matted('naps').save('ship/nap-arms-raw.png'); print(subprocess.run(['python3','fit-naps.py'],capture_output=True,text=True).stdout); a=np.asarray(Image.open('ship/nap-arms-cut.png').convert('RGBA')).astype(float).copy(); l=a[...,:3].mean(2); on=(a[...,3]>200)&(l>78); mid=(np.percentile(l[on],15)+np.percentile(l[on],80))/2       # her skin as on her other hands
    for m,c in ((on&(l>=mid),(136,146,169)),(on&(l<mid),(92,100,120))): a[m,:3]=np.array(c)
    im=finer(Image.fromarray(a.astype(np.uint8),'RGBA'),False); im.save('ship/nap-arms-cut.png')
P
cd $H/look/yard/games/viviston; python3 look/body/ship.py $H/style-a/game/ship $H/look-work/mesh/d-segments.json .a
