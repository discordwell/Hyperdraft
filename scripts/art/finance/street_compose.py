# street_compose.py street.raw ledge.raw out_prefix [quality]: the four weathers of one street
import sys, numpy as np
from PIL import Image, ImageFilter
def load(p):
    b=open(p,'rb').read(); w,h=np.frombuffer(b[:8],'<i4'); return np.frombuffer(b[8:],'<f4').reshape(h,w,9)
def srgb(x):
    x=np.maximum(x,0); x=np.where(x>0.7, 0.7+0.42*(1-np.exp(-(x-0.7)/0.42)), x); x=np.clip(x,0,1); return np.where(x<=0.0031308,12.92*x,1.055*x**(1/2.4)-0.055)
def hexl(h):
    c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255.; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def sat(x,s): g=(x*[.25,.62,.13]).sum(-1,keepdims=True); return np.maximum(g+(x-g)*s,0)
_r=np.random.RandomState(7)
def fbm(h,w,sx,sy,oct=6,seed=1,warp=None):
    r=np.random.RandomState(seed); yy,xx=np.mgrid[0:h,0:w].astype('f4'); yy=yy/w; xx=xx/w
    if warp is not None: xx=xx+warp[0]; yy=yy+warp[1]
    out=0; amp=.5; 
    for o in range(oct):
        n=64; g=r.rand(n,n).astype('f4'); u=xx*sx*2**o; v=yy*sy*2**o; iu=np.floor(u).astype(int); iv=np.floor(v).astype(int); fu=u-iu; fv=v-iv; fu=fu*fu*(3-2*fu); fv=fv*fv*(3-2*fv)
        a=g[iv%n,iu%n]; b=g[iv%n,(iu+1)%n]; c=g[(iv+1)%n,iu%n]; d=g[(iv+1)%n,(iu+1)%n]; out=out+amp*((a*(1-fu)+b*fu)*(1-fv)+(c*(1-fu)+d*fu)*fv); amp*=.5
    return out
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grad(y,stops):
    ys=[s[0] for s in stops]; cs=np.array([hexl(s[1]) for s in stops]); return np.stack([np.interp(y,ys,cs[:,i]) for i in range(3)],-1)
def clouds(h,w,k,seed,cover,soft,sx,sy,oct=6):
    w1=fbm(h,w,3*k,3*k,3,seed+5)-.5; w2=fbm(h,w,3*k,3*k,3,seed+6)-.5; wp=(w1*.16/k,w2*.10/k)
    d=fbm(h,w,sx*k,sy*k,oct,seed,wp); e=fbm(h,w,sx*k,sy*k,4,seed,(wp[0]-.018/k,wp[1]-.022/k)); return ss(cover,cover+soft,d)[...,None], np.clip((d-e)*5+.5,0,1)[...,None]
def sky(rate,h,w,hz,k):
    y=(np.linspace(0,1,h)/hz).clip(0,1.05)
    if rate==0:
        s=grad(y,[(0,0x3aa0e6),(.5,0x86cdf0),(.8,0xd9ecdf),(1,0xffe9c6)])[:,None,:].repeat(w,1); a,l=clouds(h,w,k,11,.62,.16,3,9); return s*(1-a*.7)+(hexl(0xfff3df)*1.05)*a*.7
    if rate==1:
        s=grad(y,[(0,0x2f97dc),(.45,0x7cc8ee),(.8,0xcfe9e6),(1,0xffe7c4)])[:,None,:].repeat(w,1); a,l=clouds(h,w,k,int(sys.argv[5]) if len(sys.argv)>5 else 3,.47,.09,3.2,5.0); c=hexl(0xb9c6ea)*(1-l)+hexl(0xfff4e2)*1.12*l; return s*(1-a)+c*a
    if rate==2:
        s=grad(y,[(0,0x5d6a96),(.5,0x8d9cc0),(1,0xc9cfe0)])[:,None,:].repeat(w,1); a,l=clouds(h,w,k,21,.36,.3,2.4,6); c=hexl(0x4c5684)*(1-l)+hexl(0xaab4d4)*l; return s*(1-a*.85)+c*a*.85
    s=grad(y,[(0,0x1d2350),(.35,0x2f3a70),(.7,0x5f7f8c),(.88,0xb9c98a),(1,0xe9dc8c)])[:,None,:].repeat(w,1); a,l=clouds(h,w,k,31,.36,.22,2.2,4.4); c=hexl(0x12143a)*(1-l)+hexl(0x4c5a92)*l; f=ss(1.0,.55,y)[:,None,None]; a=a*(.25+.75*f); return s*(1-a)+c*a
def scene(a,rate,hz,k,lg=None):
    f,ky,l,al,d=a[...,:3],a[...,3:6],a[...,6:7],a[...,7:8],a[...,8:9]; h,w=d.shape[:2]
    P=[dict(s=1.12,f=(.78,.90,1.34),fs=1.12,l=0,hz=(0xcfe6f4,330)),dict(s=1.0,f=(.80,.90,1.30),fs=1.12,l=0,hz=(0xd6e4f2,300)),dict(s=.10,f=(.66,.74,1.05),fs=.92,l=.55,hz=(0xaeb9d6,130)),dict(s=.03,f=(.30,.42,.72),fs=.80,l=1.5,hz=(0x6f8f98,230))][rate]
    ff=np.array(P['f']) if lg is None else np.array(P['f'])*[1.12,1.0,.74]*(.80 if rate<2 else .9)
    c=sat(f*ff,1.25)*P['fs']+sat(ky,1.12)*P['s']*(1 if lg is None else .8)+l*hexl(0xffc65c)*P['l']
    if rate>=2 and lg is None:
        lm=Image.fromarray((np.clip(l[...,0],0,1)*255).astype('uint8')); w0=w
        for rad,am in((w0*.006,.35),(w0*.022,.45),(w0*.05,.30)): c=c+np.asarray(lm.filter(ImageFilter.GaussianBlur(rad))).astype('f4')[...,None]/255*hexl(0xffa63c)*am*P['l']
    if rate==3: c=np.where(c<.18,c*(.62+.38*c/.18),c)
    hc,hd=P['hz']; hd=1-np.exp(-np.maximum(d-20,0)/hd); hd=hd*al
    if lg is None: c=c*(1-hd)+hexl(hc)*hd+(1-al)*sky(rate,h,w,hz,k)
    return c
def smooth(a,n=1):
    """takes the grain off the light, not off the edges: a median over neighbours at the same depth and tone"""
    b=a.copy(); L=a[...,:3].sum(-1)+a[...,3:6].sum(-1); D=np.log(a[...,8]+1); num=0; den=0
    for dy in range(-2,3):
        for dx in range(-2,3):
            q=np.roll(a,(dy,dx),(0,1)); w=np.exp(-((np.roll(L,(dy,dx),(0,1))-L)/(.10+.18*L))**2-((np.roll(D,(dy,dx),(0,1))-D)/.03)**2-(dx*dx+dy*dy)/6.)[...,None]; num=num+q[...,:6]*w; den=den+w
    b[...,:6]=num/den; return b
if __name__=='__main__':
    a=smooth(load(sys.argv[1])); g=smooth(load(sys.argv[2])) if sys.argv[2]!='-' else None; pre=sys.argv[3]; hz=float(sys.argv[4]); h,w=a.shape[:2]; k=w/1728*1.0; k=1.0 if w>h else .5
    for r in range(4):
        c=scene(a,r,hz,k)
        if g is not None:
            gc=scene(g,r,hz,k,1); 
            if '--split' not in sys.argv: ga=g[...,7:8]; c=c*(1-ga)+gc
        im=Image.fromarray((srgb(c)*255+.5).astype('uint8')); im.save(f'{pre}{r}.webp',quality=84,method=6)
