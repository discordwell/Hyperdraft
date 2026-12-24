"""scp_find.py <from> <to> [you foe]: deals in which the first break-in meets a closed door that Agent No-Name breaks, then a steal, later a lie; and how often the match is won."""
import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from multiprocessing import Pool
from tests.table import lesson_play as L
a,b,*d=sys.argv[1:]; d=tuple(d) or None
class No(Exception): pass
def one(seed):
    try: m=L.sit('scp','regular',seed,*([d] if d else []))
    except Exception: return None
    b0=m.board()
    if not any(b0['cards'][c]['name']=='Agent No-Name' for c in b0['you']['hand']): return None
    said=[]
    def say(x):
        said.append(x)
        if x.startswith('  (3)') and not any('The door is closed' in y and 'No-Name' in y for y in said): raise No
        if x.startswith('  (2)') and len(said)>40: raise No
    try:
        if L.play('scp','regular',seed,say,decks=d) is not None: return None
    except No: return None
    n=[L.after_lesson('scp',i,seed,d)[0] for i in range(4)]
    if sum(n)<3: return f'{seed} closed, won {sum(n)} of 4'
    w,s=(sum(L.after_lesson('scp',i,seed,d,x)[0] for i in range(12)) for x in (0,1/6))
    return f'{seed} CLOSED, won {w} and {s} of 12 | {len(said)} | '+' / '.join(x.strip() for x in said if x.startswith('      '))
if __name__=='__main__':
    with Pool(3) as p:
        for r in p.imap_unordered(one,range(int(a),int(b)+1),chunksize=10):
            if r: print(r,flush=True)
    print('done')
