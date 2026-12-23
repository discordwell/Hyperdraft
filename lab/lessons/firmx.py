"""firmx.py <game> <times> <expr over m> <seed>...   As firm.py, with a value of the match at the end of the lesson."""
import sys, os, collections; sys.path.insert(0, os.getcwd())
from concurrent.futures import ProcessPoolExecutor
from tests.table import lesson_play as L
sit=L.sit; k={}
def seat(*a,**w): k['m']=sit(*a,**w); return k['m']
L.sit=seat
g,n,ex,*seeds=sys.argv[1:]
def one(a):
    lv,s=a; told=[]
    r=L.play(g,lv,s,told.append); return s,lv,r is None,sum(' you: ' in x for x in told),eval(ex,{'m':k['m']})
if __name__=='__main__':
    c=collections.defaultdict(list)
    with ProcessPoolExecutor(6) as p:
        for s,lv,ok,m,x in p.map(one,[(lv,int(s)) for s in seeds for lv in('regular','hard') for _ in range(int(n))]): c[s,lv].append((x if ok else 'NO',m))
    for q,v in c.items(): print(*q,v)
