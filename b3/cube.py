import sys,os,time,itertools
sys.path.insert(0,os.getcwd())
from src.cards import cube
from src.engine import draft_core as D
from tests.draft.scene import Scene
cs=[D.card_named(n) for n in cube.CUBE]
print('menace',[c.name for c in cs if 'menace' in c.kw or 'menace' in c.text.lower()])
print('ninjas',[c.name for c in cs if 'injutsu' in c.text])
def specs(x):
    return [len(s) for s in ([getattr(x,'targets',None) or getattr(x,'specs',None) or getattr(x,'aim',None) or ()])]
print(D._CARD)
for c in cs:
    for name in D._CARD:
        v=getattr(c,name,None)
        if isinstance(v,tuple) and v and isinstance(v[0],D.Spec) and len(v)>1: print('specs',c.name,name,len(v))
    for a in (c.acts or ()):
        for name in getattr(a,'__slots__',()) or vars(a):
            v=getattr(a,name,None)
            if isinstance(v,tuple) and v and isinstance(v[0],D.Spec) and len(v)>1: print('specs act',c.name,len(v))
    for a in (c.on or ()) if isinstance(c.on,(tuple,list)) else ():
        for name in getattr(a,'__slots__',()) or vars(a):
            v=getattr(a,name,None)
            if isinstance(v,tuple) and v and isinstance(v[0],D.Spec) and len(v)>1: print('specs trigger',c.name,len(v))
    for m in (c.modes or ()):
        for name in getattr(m,'__slots__',()) or vars(m) if not isinstance(m,tuple) else ():
            v=getattr(m,name,None)
            if isinstance(v,tuple) and v and isinstance(v[0],D.Spec) and len(v)>1: print('specs mode',c.name,len(v))
