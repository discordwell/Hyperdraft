"""Break one card function at a time (it raises each time it is called, after the match is dealt) and play on at random as the server does.
trip.py GAME SEEDS MOVES MAXFUNCS"""
import os, sys, random, collections, logging, traceback, time, json
sys.path.insert(0, os.getcwd()); os.environ["HYPERDRAFT_STRICT"]="0"; logging.disable(50)
from tests.table.test_match import begin, enabled
from src.table.match import Match, Stale
M=sys.monitoring; T=4; M.use_tool_id(T,"trip")
game,seeds,moves,maxf=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
met={}; broken=None
class Broken(Exception): pass
def start(code, off):
    if "/src/cards/" not in code.co_filename or code.co_name.startswith("<"): return M.DISABLE
    if broken is None: met[(code.co_filename.split("/src/cards/")[1],code.co_firstlineno)]=(code.co_qualname); return
    if (code.co_filename.split("/src/cards/")[1],code.co_firstlineno)==broken: raise Broken(code.co_qualname)
M.register_callback(T,M.events.PY_START,start)
def play(seed):
    """(what became of it, detail, moves made, fault steps)"""
    rng=random.Random(seed); M.set_events(T,0); m=begin(game,seed); M.restart_events(); M.set_events(T,M.events.PY_START); n=0; doing="?"
    try:
        for _ in range(moves):
            doing="the opponent's move"
            while m.foe_step(): pass
            if m.ended is not None: break
            doing="listing your moves"; e=enabled(m)
            mv=rng.choice(e)
            doing=f"preview of '{mv.label}'"; m.preview(mv.id)
            doing=f"your move '{mv.label}'"; m.act(mv.id); n+=1
        doing="reload"; M.set_events(T,0)
    except Exception as ex:
        M.set_events(T,0)
        tb=traceback.extract_tb(ex.__traceback__); at=[f.name for f in tb if f.filename.endswith("table/match.py")]+[f.name for f in tb if not f.filename.endswith("table/match.py")][1:5]
        return ("CRASH out of the table", f"{doing} [{' > '.join(at)}] {type(ex).__name__} {ex}", n, sum(s.kind=="fault" for s in m.steps))
    f=sum(s.kind=="fault" for s in m.steps)
    if m.ended and "broke" in m.ended.cause: return ("ended: 'The game broke'", m.ended.cause, n, f)
    if f:
        taken=sum("taken back" in s.label for s in m.steps)
        return ("goes on, moves taken back" if taken else "goes on, effect skipped", next(s.label for s in m.steps if s.kind=="fault"), n, f)
    return ("no trip told","",n,f)
where={}
for s in range(seeds):
    met.clear(); play(s)
    for k,v in met.items(): where.setdefault(k,(v,s))
keys=sorted(where); random.Random(0).shuffle(keys); out=collections.Counter(); ex=collections.defaultdict(list)
t=time.time()
for k in keys[:maxf]:
    broken=k; r=play(where[k][1]); out[r[0]]+=1; ex[r[0]].append((where[k][0],k,"seed",where[k][1],r[1],"after",r[2]))
    if time.time()-t>240: break
print(f"== {game}: {len(keys)} card functions ran; tried {sum(out.values())}: {dict(out)}")
for k,v in ex.items():
    for x in v[:7 if 'CRASH' in k or 'broke' in k else 2]: print("  ",k,"|",*x)
