#!/usr/bin/env python3
# With every change of hand skin and hair are measured first, before anybody looks at beauty: nobody becomes lighter by it.
# The large painting by which a player meets somebody is the person; the comic follows it (rules.json, "to").
# skin.py: is anybody lighter than before the change of hand? Compares each picture in the clear line with its older one, flat color by flat color.
#   python3 skin.py look NAME ...      NAME-skin.png: the picture, and its colors by number with what stood there before; and a table
# A color is a set of flat areas that are all of one paint in the new picture; what stood there before is the middle of the same dots without its pen strokes.
import sys,os,json; import numpy as np; from PIL import Image, ImageDraw, ImageFont; from scipy import ndimage as nd
H='HERE/'; V=H+'look/yard/games/viviston/'; HERE=H+'style-a/people/'
WHERE=['client/comic/art/','client/art/whole/','look/art/','client/art/deed/']
def files(n):
    for d in WHERE:
        a=V+d+n+'.a.webp'
        if os.path.exists(a):
            for e in ('.ink.webp','.webp'):
                if os.path.exists(V+d+n+e): return V+d+n+e,a
    raise SystemExit('no pair: '+n)
def lab(c):
    c=np.asarray(c,float)/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); x=c@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]]); x=x/np.array([.9505,1,1.089]); f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116); return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def pair(n,most=1500):
    b,a=files(n); A=Image.open(a).convert('RGBA'); B=Image.open(b).convert('RGBA'); B=B.resize(A.size,Image.LANCZOS) if B.size!=A.size else B
    if max(A.size)>most: k=most/max(A.size); s=(round(A.width*k),round(A.height*k)); A,B=A.resize(s,Image.LANCZOS),B.resize(s,Image.LANCZOS)
    return B,A
def areas(A,least=24):
    """flat areas of one paint: numbered, with the middle color of each"""
    a=np.asarray(A).astype(float); s=np.stack([nd.median_filter(a[...,c],3) for c in range(3)],-1); g=np.zeros(a.shape[:2]);
    for c in range(3): g=np.maximum(g,nd.maximum_filter(s[...,c],3)-nd.minimum_filter(s[...,c],3))
    free=(g<20)&(a[...,3]>200); L,n=nd.label(free); size=np.bincount(L.ravel()); ok=np.where(size>=least)[0]; ok=ok[ok>0]; mid={}; sl=nd.find_objects(L)
    for i in ok: q=s[sl[i-1]][L[sl[i-1]]==i]; mid[i]=np.median(q,0)
    return L,mid,size,sl
def paints(n,near=7.):
    B,A=pair(n); L,mid,size,sl=areas(A); ids=sorted(mid,key=lambda i:-size[i]); P=[]
    for i in ids:
        c=lab(mid[i]); k=next((p for p in P if np.linalg.norm(p['lab']-c)<near),None)
        if k is None: P.append({'lab':c,'of':[i],'n':int(size[i])})
        else: k['of'].append(i); k['n']+=int(size[i])
    b=np.asarray(B).astype(float); bl=b[...,:3]@[.3,.59,.11]; stroke=bl<nd.percentile_filter(bl,70,size=9)-34
    for p in P:
        m=np.isin(L,p['of']); q=m&~stroke; q=q if q.sum()>20 else m; p['was']=np.median(b[q][:,:3],0); p['is']=np.median(np.asarray(A)[m][:,:3],0); p['dl']=float(lab(p['is'])[0]-lab(p['was'])[0]); p['m']=m
        # what the eye sees: all dots of the place, pen strokes and all, before and now
        near=nd.binary_closing(m,iterations=2)&(np.asarray(A)[...,3]>200); lb,la=lab(b[near][:,:3])[:,0].mean(),lab(np.asarray(A).astype(float)[near][:,:3])[:,0].mean(); p['eye']=float(la-lb)
    return B,A,[p for p in P if p['n']>=60]
def warm(c): r,g,b=c; return r>=g-6 and g>=b-10 and r-b>8          # skin of people, wood, sand; hair is looked at by itself
F=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',15)
def look(n,wide=760):
    B,A,P=paints(n); P=[p for p in P if warm(p['was']) or warm(p['is']) or lab(p['was'])[0]<45]; P=P[:26]; k=wide/A.width; h=round(A.height*k); small=lambda i:i.convert('RGBA').resize((wide,h),Image.LANCZOS); o=Image.new('RGB',(2*wide+420,max(h,26*len(P)+10)),(70,70,78))
    for x,i in ((0,B),(wide,A)): s=small(i); o.paste(s,(x,0),s)
    d=ImageDraw.Draw(o); rows=[]
    for j,p in enumerate(P):
        y=6+26*j; d.rectangle([2*wide+40,y,2*wide+90,y+22],fill=tuple(int(v) for v in p['was'])); d.rectangle([2*wide+92,y,2*wide+142,y+22],fill=tuple(int(v) for v in p['is'])); d.text((2*wide+8,y+3),str(j),font=F,fill=(255,255,255)); d.text((2*wide+150,y+3),f"paint {p['dl']:+.0f}  eye {p['eye']:+.0f}   {p['n']} dots",font=F,fill=(255,200,160) if p['eye']>4 else (220,220,220))
        ys,xs=np.where(p['m']); q=[(xs[t]*k,ys[t]*k) for t in (len(xs)//2,len(xs)//5)]
        for x,yy in q: d.text((wide+x-5,yy-8),str(j),font=F,fill=(255,0,200))
        rows.append((j,p['was'].astype(int).tolist(),p['is'].astype(int).tolist(),round(p['dl'],1),round(p['eye'],1),p['n']))
    o.save(HERE+f'see/{n}.png'); return rows
if __name__=='__main__':
    os.makedirs(HERE+'see',exist_ok=True)
    for n in sys.argv[2:]:
        print('==',n)
        for r in globals()[sys.argv[1]](n): print('  ',*r)
