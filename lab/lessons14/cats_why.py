"""cats_why.py <from> <to> [you foe]: where a deal stops being plain"""
import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from multiprocessing import Pool
from collections import Counter
from tests.table import lesson_play as L
a,b,*d=sys.argv[1:]; d=tuple(d) or None
class No(Exception): pass
def one(seed):
    n=[0]
    def sense(m,moves,told):
        b=m.board()
        if b['phase']!='lead' and n[0]<=2 and b['leader']=='foe': raise No(f'foe leads in {n[0]}')
        if b['phase']=='lead':
            y=b['you']['counts']; f=b['foe']['counts']
            if n[0]==1 and (y['couch']!=2 or b['leader']!='you'): raise No(f"1 couch {y['couch']} foe {f['couch']} {b['leader']}")
            if n[0]==2 and (y['sunbeam']!=2 or y['couch']!=2): raise No(f"2 sunbeam {y['sunbeam']} couch {y['couch']}")
            n[0]+=1
    said=[]
    try: r=L.play('cats','regular',seed,said.append,sense=sense,decks=d)
    except No as e: return seed,str(e)
    return seed,'end '+str(r)[:60]
if __name__=='__main__':
    with Pool(4) as p: got=p.map(one,range(int(a),int(b)+1),chunksize=5)
    print(d,Counter(w for _,w in got).most_common(12)); print([s for s,w in got if w=='end None'][:40])
