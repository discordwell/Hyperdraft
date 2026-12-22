import sys,os,random
sys.path.insert(0,os.getcwd()); sys.path.insert(0,'scripts/table')
import hearth_learn as H
from src.ai.hearthstone.judge import *
n=names(); assert len(n)==len(set(n)); print(len(n),'names')
rng=random.Random(4); w={k:rng.gauss(0,1) for k in n}; J=Judge(w); worst=0; c=0
def keep(g,me):
    global worst,c
    f=features(g,me); assert not set(f)-set(n), set(f)-set(n)
    v=J.one+sum(w[k]*x for k,x in f.items()); worst=max(worst,abs(v-J.value(g,me))); c+=1
for s in range(40):
    a,b=rng.sample(H.decks.CLASSES,2); H.match(a,b,s,(H.Old(),H.Old()),0.2,keep)
print('positions',c,'worst gap',worst)
