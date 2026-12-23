"""held.py <game> <from> <to>   Which deals hold at each level, and in how many moves; and where the others stop."""
import sys, os; sys.path.insert(0, os.getcwd())
from concurrent.futures import ProcessPoolExecutor
from tests.table import lesson_play as L
g,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
def one(seed):
    out=[]
    for lv in ('regular','hard'):
        told=[]
        try: r=L.play(g,lv,seed,told.append)
        except Exception as e: r=f'{type(e).__name__}: {e}'
        out.append(f"held({sum(' you: ' in x for x in told)})" if r is None else (r[:28] if not r.startswith('nothing') else 'stuck at '+r.split('step ')[1][0]))
    return seed,out
if __name__=='__main__':
    with ProcessPoolExecutor(4) as p:
        for s,o in p.map(one,range(a,b)):
            if any(x.startswith('held') or x[-1] in '45' for x in o): print(s,o)
