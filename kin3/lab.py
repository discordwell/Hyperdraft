"""KROOT=/tmp/kin3/cc/NAME PROCS=4 python lab.py ...
  gen N A B out.jsonl     both seats of a deal, A and B by turns; every move written down. SPEC: hard | regular | ROOTFILE.py@hard
"""
import sys,os,types,random,time,json,dataclasses,importlib.util
ROOT=os.environ.get('KROOT') or os.getcwd(); sys.path.insert(0,ROOT)
for _p in ('src','src.engine','src.cards','src.ai'):
    _m=types.ModuleType(_p); _m.__path__=[ROOT+'/'+_p.replace('.','/')]; sys.modules[_p]=_m
from multiprocessing import Pool
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B
PROCS=int(os.environ.get('PROCS','4')); SEED=int(os.environ.get('SEED','5000'))
_mods={}
def mod(path):
    if path not in _mods:
        s=importlib.util.spec_from_file_location('b%d'%len(_mods),path); m=importlib.util.module_from_spec(s); sys.modules[s.name]=m; s.loader.exec_module(m); _mods[path]=m
    return _mods[path]
def mk(name,seat,seed):
    m=B
    if '@' in name: path,name=name.split('@'); m=mod(path)
    if name in ('hard','regular'): e=getattr(m,name.upper())
    else:
        kv=dict(x.split('=') for x in name.split(',')); base=getattr(m,kv.pop('base','hard').upper())
        e=dataclasses.replace(base,**{k:type(getattr(base,k))(float(v)) for k,v in kv.items()})
    return m.Bot(P.SEATS[seat],e,random.Random(seed))
def play(job):
    d0,d1,seed,a,b,tag=job
    st=C.new_state(BOOK,(DECKS[d0].cards,DECKS[d1].cards),seed); bots=(mk(a,0,seed*2),mk(b,1,seed*2+1)); log=[]; spent=[0,0]; most=[0,0]
    while st.winner is None and st.turn<140:
        w=C.to_move(st)[0]; t=time.perf_counter(); m=bots[w].move(st); t=time.perf_counter()-t; spent[w]+=t; most[w]=max(most[w],t)
        log.append(P.move_id(m)); C.do(st,m)
    return dict(d=[d0,d1],seed=seed,tag=tag,bots=[a,b],won=st.winner,turns=st.turn,cause=st.cause,log=log,spent=[round(x,2) for x in spent],most=[round(x,2) for x in most])
def gen(n,a,b,out):
    ds=list(DECKS); js=[]
    for i in range(n):
        x,y=ds[i//2%6],ds[(i//2+i//12)%6]; js.append((x,y,SEED+i//2,a,b,0) if i%2==0 else (x,y,SEED+i//2,b,a,1))
    t=time.time(); rs=[]
    with Pool(PROCS) as pool, open(out,'w') as f:
        for r in pool.imap_unordered(play,js,chunksize=1): rs.append(r); f.write(json.dumps(r)+'\n'); f.flush()
    w=sum(r['won']==r['tag'] for r in rs)/n
    sp=[sum(r['spent'][r['tag']^z] for r in rs)/sum(r['turns']/2 for r in rs) for z in (0,1)]
    print(f"{a} beats {b}: {w:.3f} +-{1.96*(w*(1-w)/n)**.5:.3f} of {n}; s/turn {sp[0]:.2f} {sp[1]:.2f}; most for a move {max(r['most'][r['tag']] for r in rs):.1f} {max(r['most'][1-r['tag']] for r in rs):.1f}; half turns {sum(r['turns'] for r in rs)/n:.1f}; {time.time()-t:.0f} s",flush=True)
def replay(r):
    """Every position of a match with the move made in it."""
    st=C.new_state(BOOK,tuple(DECKS[d].cards for d in r['d']),r['seed'])
    for id in r['log']:
        m=next(m for m in C.moves(st) if P.move_id(m)==id); yield st,m; C.do(st,m)
    assert st.winner==r['won']
if __name__=='__main__':
    if sys.argv[1]=='gen': gen(int(sys.argv[2]),*sys.argv[3:6])
