"""The lab's net on top of the judge.  value(sea, side)"""
import json
from operator import mul
from src.ai.depths.judge import JUDGE, features
class Net:
    def __init__(self,path):
        d=json.load(open(path)); self.at={n:i for i,n in enumerate(d['names'])}; self.cols=d['in']; self.rest=list(zip(d['in'],d['bias'],d['out'])); self.c=d['c']; self.n=len(d['names'])
    def value(self,sea,side):
        x=[0.0]*self.n; at=self.at
        for k,v in features(sea).items():
            i=at.get(k)
            if i is not None: x[i]=v
        z=self.c+JUDGE.value(sea,sea.active)
        for col,b,o in self.rest:
            h=b+sum(map(mul,x,col))
            if h>0: z+=h*o
        return z if side==sea.active else -z
