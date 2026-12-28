#!/usr/bin/env python3
# back.py: nobody becomes lighter by a change of hand. Puts skin and hair in the clear line back to what they were in the older picture (or to a given color).
#   back.py see NAME ...     see/NAME-mask.png: which paints would go back, by number
#   back.py do NAME ...      writes the picture
# The picture in the clear line as it was before this is kept in keep/ and always read from there.
import sys,os,shutil,json; import numpy as np; from PIL import Image,ImageDraw,ImageFont; from scipy import ndimage as nd
import skin as S
KEEP=S.HERE+'keep/'; lab=S.lab
def rgb(L):
    L=np.asarray(L,float); y=(L[...,0]+16)/116; x=y+L[...,1]/500; z=y-L[...,2]/200; f=lambda t:np.where(t>.206893,t**3,(t-16/116)/7.787); v=np.stack([f(x)*.9505,f(y),f(z)*1.089],-1)@np.array([[3.2406,-.9689,.0557],[-1.5372,1.8758,-.2040],[-.4986,.0415,1.0570]]); v=np.clip(v,0,1); return 255*np.where(v<=.0031308,12.92*v,1.055*v**(1/2.4)-.055)
def chroma(l): return float(np.hypot(l[1],l[2])),float(np.degrees(np.arctan2(l[2],l[1])))
def kept(n):
    old,a=S.files(n); k=KEEP+n+'.a.webp'
    if not os.path.exists(k): os.makedirs(KEEP,exist_ok=True); shutil.copy(a,k)
    return old,a,k
def read(n):
    old,a,k=kept(n); A=Image.open(k).convert('RGBA'); B=Image.open(old).convert('RGBA'); B=B if B.size==A.size else B.resize(A.size,Image.LANCZOS); return a,A,B
def areas(A,least):
    a=np.asarray(A).astype(float)
    s=np.stack([nd.uniform_filter(nd.median_filter(a[...,c],3),3 if max(A.size)>1200 else 1) for c in range(3)],-1); g=np.zeros(a.shape[:2])
    for c in range(3): g=np.maximum(g,nd.maximum_filter(s[...,c],3)-nd.minimum_filter(s[...,c],3))
    L,n=nd.label((g<20)&(a[...,3]>200)); size=np.bincount(L.ravel()); return L,size,s
def paints(A,B,near=7.,nearold=11.):
    big=max(A.size)>1200; least=60 if big else 16; L,size,s=areas(A,least); b=np.asarray(B).astype(float); bl=b[...,:3]@[.3,.59,.11]; k=max(5,round(max(A.size)/170)|1); stroke=bl<nd.percentile_filter(bl,70,size=k)-34
    sl=nd.find_objects(L); P=[]; small=[]
    for i in sorted(range(1,len(size)),key=lambda i:-size[i]):
        if size[i]<least: break
        w=sl[i-1]; m=L[w]==i; c=lab(np.median(s[w][m],0)); q=m&~stroke[w]; q=q if q.sum()>.3*m.sum() else m; o=lab(np.median(b[w][q][:,:3],0)); at=(w[1].start+w[1].stop)/2,(w[0].start+w[0].stop)/2
        if size[i]<8*least: small.append((i,c,o,at,int(size[i]))); continue
        p=next((p for p in P if np.linalg.norm(p['c']-c)<near and np.linalg.norm(p['o']-o)<nearold),None)
        if p is None: P.append({'c':c,'o':o,'of':[i],'at':[at],'n':int(size[i]),'os':[(int(size[i]),o)]})
        else: p['of'].append(i); p['at'].append(at); p['n']+=int(size[i]); p['os'].append((int(size[i]),o))
    for i,c,o,at,n in small:                                                    # a small place goes with the paint it has, the nearest of them
        q=[p for p in P if np.linalg.norm(p['c']-c)<near]
        if q: p=min(q,key=lambda p:np.linalg.norm(p['o']-o)*3+min(np.hypot(at[0]-x,at[1]-y) for x,y in p['at'])*200/max(A.size)); p['of'].append(i); p['n']+=n
        else: P.append({'c':c,'o':o,'of':[i],'at':[at],'n':n,'os':[(n,o)]})
    a=np.asarray(A).astype(float); al=lab(a[...,:3])[...,0]; bL=lab(b[...,:3])[...,0]
    for p in P:
        m=np.isin(L,p['of']); w=[slice(max(0,q.start-3),q.stop+3) for q in nd.find_objects(m.astype(int))[0]]; w=tuple(w); near_=nd.binary_closing(m[w],iterations=2)&(a[w][...,3]>200); near_|=m[w]
        t=sum(n for n,_ in p['os']); p['o']=sum(n*o for n,o in p['os'])/t; p['eye']=float((al[w][near_]-bL[w][near_]).mean()); p['m']=m; p['a']=lab(np.median(a[m][:,:3],0))
    P.sort(key=lambda p:-p['n']); return P,L
def skinlike(l): C,h=chroma(l); return (40<=h<=80 and 14<=C<=56 or 80<h<=92 and 17<=C<=42 and l[0]>45) and 18<l[0]<88 and (l[0]<84 or C>=22)
def hairlike(p): return False               # hair is named by hand in rules.json: dark cloth looks the same to a program
RULES=json.load(open(S.HERE+'rules.json')) if os.path.exists(S.HERE+'rules.json') else {}
def goes(n,j,p):
    r=RULES.get(n,{}); 
    if str(j) in r.get('to',{}): return True
    if j in r.get('not',[]): return False
    if j in r.get('also',[]): return True
    if 'only' in r: return j in r['only']
    return (skinlike(p['a']) and skinlike(p['o']) or skinlike(p['a']) and p['o'][0]<p['a'][0]-4) and p['eye']>1 or hairlike(p) and p['eye']>3 and p['o'][0]<50
def target(p,n=None,j=None,P=None):
    r=RULES.get(n,{}).get('to')                                                 # given by the painting: [paint, color], and others that keep their distance to it
    if r is not None and str(j) in r:
        g=r[str(j)]
        if isinstance(g,list): return np.array(g,float)
        main=P[int(g)]; return np.clip(np.array(r[g],float)*rgb(p['a'])/np.maximum(rgb(main['a']),4),0,255)
    dl=p['a'][0]-p['o'][0]; full=max(p['eye'],dl,0); less=full if p['o'][0]<66 else max(dl+.35*(p['eye']-dl),0)   # a light skin was shaded with the pen: only a third of that is its color; a dark one never comes out lighter to the eye
    C,h=chroma(p['o']); c=max(C,.5*(C+chroma(p['a'])[0])); return rgb(np.array([p['a'][0]-less,c*np.cos(np.radians(h)),c*np.sin(np.radians(h))]))
F=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',15)
def change(A,pairs,reach):
    """pairs: (mask, from, to). Multiplies, so that black lines stay black; the soft rim goes with its place"""
    a=np.asarray(A).astype(float); who=np.zeros(a.shape[:2],int); R=[np.ones(3)]
    for m,f,t in pairs: who[m]=len(R); R.append(np.clip(np.asarray(t,float)/np.maximum(np.asarray(f,float),4),0,1.6))
    return who,R,a
def paint(A,P,pairs,L,reach,big):
    """big: the paints that count, of them all. A dot in no such place goes with the paint near it whose color it has, only darker: a line's rim, a wrinkle, a lash."""
    who,R,a=change(A,pairs,reach); own=np.zeros(L.shape,int); best=np.full(L.shape,9.); n=np.linalg.norm(a[...,:3],axis=-1)+1e-6; u=a[...,:3]/n[...,None]
    known=np.zeros(L.shape,bool)
    for p in big: known|=p['m']
    for p in big:
        k=int(np.bincount(who[p['m']]).argmax()); f=np.median(a[p['m']][:,:3],0); m=p['m']; sl=nd.find_objects(m.astype(int))[0]; w=tuple(slice(max(0,q.start-reach),q.stop+reach) for q in sl)
        d=nd.distance_transform_edt(~m[w]); ang=np.degrees(np.arccos(np.clip(u[w]@(f/np.linalg.norm(f)),-1,1))); c=ang+d*.35+np.where(n[w]>np.linalg.norm(f)*1.12,6,0); c[(d>reach)|(ang>9)]=9; t=c<best[w]; own[w][t]=k; best[w][t]=c[t]
    w=np.where(known,who,own); r=np.stack(R)[w]; f=np.dstack([nd.gaussian_filter(r[...,c],.6) for c in range(3)]); f=np.where(known[...,None],r,f); o=a.copy(); o[...,:3]=np.clip(a[...,:3]*f,0,255); return Image.fromarray(o.round().astype(np.uint8),'RGBA')
def see(n):
    a,A,B=read(n); P,L=paints(A,B); P=[p for p in P if p['n']>=40]; k=min(1000/A.width,900/A.height,1); s=(round(A.width*k),round(A.height*k)); g=Image.new('RGBA',A.size,(120,120,130,255)); g.alpha_composite(A); v=np.asarray(g.convert('L').convert('RGB')).astype(float)*.55+90; rows=[]
    G=[(j,p) for j,p in enumerate(P) if goes(n,j,p)]; C=[(255,60,160),(60,200,255),(255,190,40),(120,255,90),(190,110,255),(255,110,60),(60,255,210)]
    for i,(j,p) in enumerate(G): v[p['m']]=np.array(C[i%7])*.8+v[p['m']]*.2
    o=Image.new('RGB',(2*s[0]+330,max(s[1],24*len(G)+4)),(60,60,66)); q=Image.new('RGBA',A.size,(120,120,130,255)); q.alpha_composite(A); o.paste(q.convert('RGB').resize(s,Image.LANCZOS),(0,0)); o.paste(Image.fromarray(np.clip(v,0,255).astype(np.uint8)).resize(s,Image.LANCZOS),(s[0],0)); d=ImageDraw.Draw(o)
    for i,(j,p) in enumerate(G):
        y=3+24*i; x=2*s[0]; d.rectangle([x+4,y,x+14,y+20],fill=C[i%7]); d.text((x+18,y+2),str(j),font=F,fill=(255,255,255))
        for q,c in enumerate((rgb(p['o']),rgb(p['a']),target(p))): d.rectangle([x+46+40*q,y,x+84+40*q,y+20],fill=tuple(int(t) for t in c))
        d.text((x+170,y+2),f"{p['a'][0]-p['o'][0]:+.0f} eye {p['eye']:+.0f} {p['n']}",font=F,fill=(230,230,230))
        for x0,y0 in p['at'][:3]: d.text((s[0]+x0*k-4,y0*k-8),str(j),font=F,fill=(0,0,0))
    o.save(S.HERE+f'see/{n}-mask.png'); return G
def outside(n,A,p,L,j):
    m=p['m']
    for x0,y0,x1,y1 in RULES.get(n,{}).get('boxes',[]) if j in RULES.get(n,{}).get('boxfor',[]) else []:
        for i,(x,y) in zip(p['of'],p['at']):
            if x0<x/A.width<x1 and y0<y/A.height<y1: m=m&(L!=i)
    return m
def do(n,save=True):
    a,A,B=read(n); P,L=paints(A,B); full=[p for p in P if p['n']>=40]; pairs=[(outside(n,A,p,L,j),rgb(p['a']),target(p,n,j,full)) for j,p in enumerate(full) if goes(n,j,p)]
    o=paint(A,P,pairs,L,max(12,round(max(A.size)/80)),[p for j,p in enumerate(full) if p['n']>=max(300,.0004*A.width*A.height) or goes(n,j,p)])
    if save: o.save(a,quality=92,method=6)
    return o,pairs
if __name__=='__main__':
    os.makedirs(S.HERE+'see',exist_ok=True)
    for n in sys.argv[2:]:
        r=globals()[sys.argv[1]](n)
        if sys.argv[1]=='see': print(n,[(j,tuple(int(v) for v in rgb(p['o'])),tuple(int(v) for v in rgb(p['a'])),round(p['eye'],1)) for j,p in r][:9],flush=True)
        else: print(n,len(r[1]),flush=True)
