"""poke_why.py <from> <to> <foe>...: which step a deal breaks at; how it is won where it can be followed"""
import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from multiprocessing import Pool
from collections import Counter
from tests.table import lesson_play as L
a,b,*foes=sys.argv[1:]
def one(x):
    foe,seed=x; d=('Miraidon',foe)
    said=[]
    def say(x):
        said.append(x)
        if 'Choose who begins' in x: raise ValueError('coin')
    try: r=L.play('pokemon','regular',seed,say,decks=d)
    except Exception as e: return foe,seed,repr(e)[:80],None
    if r is not None: return foe,seed,r[:70],None
    w,s=(sum(L.after_lesson('pokemon',i,seed,d,z)[0] for i in range(8)) for z in (0,1/6))
    return foe,seed,None,(w,s,sum('Do anything' in x for x in said),sum('Answer this' in x for x in said),any('you found' in x for x in said))
if __name__=='__main__':
    with Pool(3) as p:
        c={}
        for foe,seed,why,won in p.imap_unordered(one,[(f,s) for s in range(int(a),int(b)+1) for f in foes]):
            c.setdefault(foe,Counter())[why]+=1
            if won: print(foe,seed,'won %d and %d of 8, idle %d, asked %d, found %s'%won,flush=True)
        for f in c: print(f,c[f].most_common(8))
    print('done')
