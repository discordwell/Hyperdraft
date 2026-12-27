import sys; sys.path[:0]=['~/wt/mend2-draft','~/wt/mend2-draft/scripts/table']
import foretold as F
from collections import Counter
from multiprocessing import Pool
def run(seed):
    from src.engine.priority import PrioritySystem as PS
    n=Counter(); real=PS._auto_choice_fallback
    def told(self,pc):
        got=real(self,pc); src=self.state.objects.get(pc.source_id); n[(src.name if src else '?', pc.choice_type, pc.prompt[:60], len(pc.options or []), str(got)[:20])]+=1; return got
    PS._auto_choice_fallback=told
    k=0
    for s,came in F.mtg(seed,'regular'): k+=1
    PS._auto_choice_fallback=real
    n['fights']=k
    return n
if __name__=='__main__':
    t=Counter()
    with Pool(3) as p:
        for n in p.imap_unordered(run, range(1,61)): t.update(n)
    for k,v in t.most_common(60): print(v,k)
