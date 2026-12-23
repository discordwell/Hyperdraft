"""firm.py <game> <times> <seed>...   Does the lesson hold every time? The bots think by the clock, so a deal is told more than once."""
import sys, os, collections; sys.path.insert(0, os.getcwd())
from concurrent.futures import ProcessPoolExecutor
from tests.table import lesson_play as L
def one(a):
    g,lv,s=a; told=[]
    try: r=L.play(g,lv,s,told.append)
    except Exception as e: r=f'{type(e).__name__}: {e}'
    return s,lv,r or f"held({sum(' you: ' in x for x in told)})"
if __name__=='__main__':
    g,n,*seeds=sys.argv[1:]; c=collections.Counter()
    with ProcessPoolExecutor(6) as p:
        for x in p.map(one,[(g,lv,int(s)) for s in seeds for lv in('regular','hard') for _ in range(int(n))]): c[x]+=1
    for k,v in sorted(c.items(), key=lambda x: (x[0][0], x[0][1])): print(v,*k)
