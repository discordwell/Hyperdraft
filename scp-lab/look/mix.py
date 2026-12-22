"""A quick look at a bake: every lamp at some colour. mix.py work name out.jpg variant"""
import sys, json, numpy as np
from PIL import Image
w,n,o=sys.argv[1:4]
m=json.load(open(f'{w}/{n}.json')); alb=(np.asarray(Image.open(f'{w}/{n}-alb.ppm')).astype(float)/255)**2.2
T=[(1.86,1.68,1.36),(.36,.46,.58),(3.2,3.3,2.7),(3.6,3.1,2.0),(2.3,2.6,2.6),(5.0,.4,1.0),(2,.2,.5),(.1,.1,.1),(1.5,2.6,2.75)] if not n.startswith('hall') else [(.1,.1,.1),(.17,.2,.22),(3.3,3.3,2.7),(0,0,0),(3.2,.26,.62),(3,.12,.16)]
s=0
for g,t in enumerate(T):
    L=(np.asarray(Image.open(f'{w}/{n}-l{g}.pgm')).astype(float)/255)**2.2*m['max'][g]; s=s+L[...,None]*np.array(t)
c=alb*s; c=c*(1+c/9)/(1+c)*1.25; c=np.clip(c,0,1)**(1/2.2); c=c*(1-.42)+.42*c*c*(3-2*c)
Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save(o,quality=88)
