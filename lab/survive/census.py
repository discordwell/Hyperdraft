import sys, time, json, collections, types, enum, random
from src.table.match import Match
from src.table.game import Setup, table_game
def fields(o):
    t=type(o)
    names=[]
    if hasattr(t,'__mypyc_attrs__'): names+=list(t.__mypyc_attrs__)
    for k in t.__mro__:
        s=k.__dict__.get('__slots__',())
        names+= [s] if isinstance(s,str) else list(s)
    if hasattr(o,'__dict__'): names+=list(o.__dict__)
    seen=[]
    for n in names:
        if n not in seen and n not in('__dict__','__weakref__') : seen.append(n)
    return seen
def census(g):
    count=collections.Counter(); where={}; ids=collections.Counter(); todo=[(g,'')]; keep=[]; seen=set()
    while todo:
        o,p=todo.pop()
        if o is None or isinstance(o,(bool,int,float,str,bytes)): 
            if type(o) not in (type(None),bool,int,float,str): count[type(o)]+=1; where.setdefault(type(o),p)
            continue
        if id(o) in seen:
            ids[type(o)]+=1; continue
        seen.add(id(o)); keep.append(o)
        t=type(o); count[t]+=1; where.setdefault(t,p)
        if isinstance(o,dict):
            for k,v in o.items(): todo+=[(k,p+'<k>'),(v,p+f'[{k!r}]' if len(p)<150 else p)]
        elif isinstance(o,(list,tuple,set,frozenset,collections.deque)):
            for i,v in enumerate(o): todo.append((v,p+f'[{i}]'))
        elif isinstance(o,(types.FunctionType,types.BuiltinFunctionType,type,types.ModuleType,random.Random,enum.Enum,types.MethodType)) or callable(o) and not fields(o): pass
        else:
            for n in fields(o):
                try: v=getattr(o,n)
                except AttributeError: continue
                todo.append((v,p+'.'+n))
    return count,where,ids
if __name__=='__main__':
    for game in sys.argv[2:] or ("cats", "hearthstone", "yugioh", "draft", "depths", "scp", "clankers", "pokemon", "finance", "minecraft", "kindling"):
        r=table_game(game); a,b=r.first_match()
        n=int(sys.argv[1])
        sa=r.seat_for(a)
        if sa==1: a,b=b,a
        t=time.time()
        m=Match('0'*16,Setup(game,(a,b),None,'regular',7,{}))
        k=0
        for k in range(n):
            if not m.foe_step(): break
        c,w,s=census(m.game)
        print('=====',game,'steps',len(m.steps),'moves',len(m.log),'%.1fs'%(time.time()-t))
        for ty,cn in c.most_common(): print('  %-60s %6d shared %5d  %s'%(ty.__module__+'.'+ty.__qualname__,cn,s[ty],w[ty][:110]))
