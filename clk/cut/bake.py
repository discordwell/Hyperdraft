import json,sys,os
from cut import *
from PIL import Image
P={**json.load(open('prompts.json')),**json.load(open('prompts2.json')),**json.load(open('p3.json'))}
EX=json.load(open('erase.json'))
if os.path.exists('erase3.json'): EX.update(json.load(open('erase3.json')))
C=[c for c in json.load(open('/tmp/clk/cards.json')) if c['kind']!='program']
OUT='/tmp/clk/out/';os.makedirs(OUT,exist_ok=True)
SIZE={'core':620,'chassis':620,'machine':520,'weapon':470,'armour':400,'gadget':400}
def ss(a,b,v): v=np.clip((v-a)/(b-a),0,1); return v*v*(3-2*v)
def light(im):
    "the painting in this hall's morning light: brighter, warm from above, cool violet from below"
    x=np.clip(im.astype(np.float32)/255*1.55,0,1);H=im.shape[0]
    t=np.linspace(0,1,H)[:,None,None]
    top=np.array([255,244,214])/255.;mid=np.array([255,240,214])/255.;low=np.array([70,66,104])/255.
    c=np.where(t<.5,top+(mid-top)*t*2,mid+(low-mid)*(t-.5)*2);al=np.where(t<.5,.75+(.12-.75)*t*2,.12+(.45-.12)*(t-.5)*2)
    d=np.where(x<=.25,((16*x-12)*x+4)*x,np.sqrt(x));s=np.where(c<=.5,x-(1-2*c)*x*(1-x),x+(2*c-1)*(d-x))
    return np.clip(x*(1-al)+s*al,0,1)
meta={};its=[]
only=sys.argv[2:]
for c in C:
    n=c['file']
    if only and n not in only: continue
    if not os.path.exists(f'raw/{n}.sam.npy'): print('no',n);continue
    a=np.load(f'raw/{n}.sam.npy').astype(np.float32);p=P.get(n,{});H,W=a.shape
    if n=='workshop_sprinkler': a=np.maximum(a,np.load('raw/workshop_pipe.sam.npy').astype(np.float32)); p={**p,'keep':2}
    a=cv2.GaussianBlur(a,(0,0),2.6);m=ss(.40,.62,a)
    if p.get('iso'):
        s=np.load(f'raw/{n}.iso.npy').astype(np.float32);near=cv2.dilate((m>.5).astype(np.uint8),np.ones((3,3),np.uint8),iterations=26 if p['iso']==1 else 9)
        m=np.maximum(m,ss(.45,.85,s)*near)
    for poly in EX.get(n,[]): cv2.fillPoly(m,[np.array([(x*W/100,y*H/100) for x,y in poly],np.int32)],0)
    b=(m>.5).astype(np.uint8);b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    k,l,st,_=cv2.connectedComponentsWithStats(b);o=1+np.argsort(-st[1:,4])[:p.get('keep',1)];big=np.isin(l,o).astype(np.uint8)
    inv=1-big;k,l,st,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,k):
        if st[i,4]<420: big[l==i]=1
    fin=ss(.35,.8,cv2.GaussianBlur(big.astype(np.float32),(0,0),1.3))
    ys,xs=np.where(fin>.02);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    t=fin[y0:y1,x0:x1];im=load(n)[y0:y1,x0:x1];sc=min(1,SIZE[c['kind']]/max(t.shape));w,h=round(t.shape[1]*sc),round(t.shape[0]*sc)
    im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA);t=cv2.resize(t,(w,h),interpolation=cv2.INTER_AREA)
    lit=light(im);pad=4
    T=np.pad(t,pad);L=np.pad(lit,((pad,pad),(pad,pad),(0,0)),mode='edge')
    def sh(dx,dy): return cv2.warpAffine(T,np.float32([[1,0,dx],[0,1,dy]]),(T.shape[1],T.shape[0]))
    dark=np.clip(sh(1.1,2)+sh(0,0)*0,0,1);rim=sh(-1.2,-1.8)*.62
    al=dark.copy();col=np.ones_like(L)*np.array([33,29,36])/255.
    def over(col,al,c2,a2):
        out=a2+al*(1-a2);cc=(c2*a2[...,None]+col*(al*(1-a2))[...,None])/np.maximum(out,1e-4)[...,None];return cc,out
    col,al=over(col,al,np.ones_like(L)*np.array([255,241,203])/255.,rim);col,al=over(col,al,L,T)
    rgba=np.dstack([np.clip(col,0,1),np.clip(al,0,1)]);im8=(rgba*255).round().astype(np.uint8)
    Image.fromarray(im8,'RGBA').save(OUT+n+'.webp','WEBP',quality=80,alpha_quality=80,method=6)
    # its shadow: small and soft
    sw=max(24,round(w*.16));shh=max(16,round(h*.16));sm=cv2.GaussianBlur(cv2.resize(np.pad(t,round(max(w,h)*.04)),(sw,shh),interpolation=cv2.INTER_AREA),(0,0),1.1)
    Image.merge('RGBA',[Image.new('L',(sw,shh),v) for v in (43,39,58)]+[Image.fromarray((np.clip(sm,0,1)*255).astype(np.uint8))]).save(OUT+n+'.s.webp','WEBP',quality=10,alpha_quality=60,method=6)
    meta[n]=[w+2*pad,h+2*pad]
    bg=np.ones((h+2*pad,w+2*pad,3))*np.array([201,198,180])/255.;v=bg*(1-al[...,None])+col*al[...,None]
    sq=np.ones((640,640,3))*np.array([201,198,180])/255.;k=min(640/v.shape[0],640/v.shape[1]);vv=cv2.resize(v,(round(v.shape[1]*k),round(v.shape[0]*k)),interpolation=cv2.INTER_AREA);yy=640-vv.shape[0];xx=(640-vv.shape[1])//2;sq[yy:,xx:xx+vv.shape[1]]=vv
    its.append((f"{n.encode('ascii','replace').decode()} {w}x{h} {os.path.getsize(OUT+n+'.webp')//1024}k",(sq*255).clip(0,255).astype(np.uint8)))
old=json.load(open(OUT+'cuts.json')) if os.path.exists(OUT+'cuts.json') else {}
old.update(meta);json.dump(old,open(OUT+'cuts.json','w'),ensure_ascii=False)
for i in range(0,len(its),12): sheet(its[i:i+12],f'/tmp/clk/{sys.argv[1]}{i//12}.jpg',cell=480,cols=4)
print(len(its),sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1024,'KB')
