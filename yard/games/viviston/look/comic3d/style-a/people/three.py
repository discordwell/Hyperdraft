# three.py: the new figures onto the canvas of the old ones
import sys; import numpy as np; from PIL import Image
H='HERE/'; W=H+'look/yard/games/viviston/client/art/whole/'
def matte(f):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float); al=a[...,3]; al=np.clip((al-26)/(232-26),0,1)*255
    from scipy import ndimage as nd
    L,n=nd.label(al>60); s=np.bincount(L.ravel()); s[0]=0; keep=nd.binary_dilation(L==s.argmax(),iterations=3); al=al*keep; a[...,3]=al; return Image.fromarray(a.round().astype(np.uint8),'RGBA')
def bigger(im,eyes,by):
    """eyes: (x,y,r) in the picture: what lies within r grows by `by` from its middle, and at r nothing moves"""
    from scipy import ndimage as nd
    a=np.asarray(im).astype(float); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w].astype(float); sx,sy=xx.copy(),yy.copy()
    for x,y,r in eyes:
        d=np.hypot(xx-x,yy-y)/r; t=np.clip((d-.5)/.5,0,1); k=1/by+(1-1/by)*(t*t*(3-2*t)); m=d<1; sx[m]+=(xx[m]-x)*(k[m]-1); sy[m]+=(yy[m]-y)*(k[m]-1)
    return Image.fromarray(np.stack([nd.map_coordinates(a[...,c],[sy,sx],order=1) for c in range(4)],-1).round().clip(0,255).astype(np.uint8),'RGBA')
def lay(im,name,box):
    """onto the old canvas; box = left, top, right, bottom there"""
    c=Image.open(W+name+'.webp').size; q=im.crop(im.getchannel('A').point(lambda v:255*(v>60)).getbbox()); x0,y0,x1,y1=box; s=q.convert('RGBa').resize((x1-x0,y1-y0),Image.LANCZOS).convert('RGBA'); o=Image.new('RGBA',c,(0,0,0,0)); o.paste(s,(x0,y0)); print(name,c,'scale',round((x1-x0)/q.width,3),round((y1-y0)/q.height,3)); return o
if __name__=='__main__':
    ag=bigger(matte(H+'style-a/people/out/agnieszka.png'),[(429,183,72),(338,215,72)],1.3)
    made={'agnieszka':lay(ag,'agnieszka',(2,2,410,961)),'esperanza':lay(matte(H+'style-a/people/out/esperanza.png'),'esperanza',(3,69,471,969)),'ulla':lay(matte(H+'style-a/people/out/ulla.png'),'ulla',(50,2,595,998))}
    for n,i in made.items(): i.save(H+f'style-a/people/keep/{n}.new.png')
