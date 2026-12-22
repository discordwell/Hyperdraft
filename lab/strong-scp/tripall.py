"""tripall.py TREE   every function of every card that runs in some walks is broken once: does the match go on?"""
import sys, os, random, types; sys.path.insert(0, sys.argv[1]); os.environ["HYPERDRAFT_STRICT"]="0"; os.chdir(sys.argv[1])
import logging; logging.disable(50)
from tests.table.test_match import begin, walk
watch=sys.monitoring; tool=4; seen=types.SimpleNamespace(met=set(),broken=None)
class T(Exception): pass
def starts(code,o):
    if "/src/cards/" not in code.co_filename or code.co_name.startswith("<"): return watch.DISABLE
    seen.met.add(code)
    if code is seen.broken: raise T(code.co_qualname)
watch.use_tool_id(tool,"x"); watch.register_callback(tool,watch.events.PY_START,starts); watch.set_events(tool,watch.events.PY_START); watch.restart_events()
def play(seed,broken):
    m=begin("scp",seed); seen.met.clear(); seen.broken=broken
    walk(m,random.Random(seed),30,lambda match,move: match.preview(move.id)); seen.broken=None; return m
done=set(); bad=[]
for seed in range(1,9):
    play(seed,None); ran=[c for c in seen.met if c not in done]
    for c in ran:
        done.add(c)
        try: m=play(seed,c)
        except Exception as e: bad.append((c.co_qualname,repr(e)[:150])); seen.broken=None; continue
        if m.broke or [s for s in m.steps if "taken back" in s.label]: bad.append((c.co_qualname,m.broke and "broke" or "taken back"))
print(len(done),"functions broken once;",len(bad),"ended or took back:",bad)
