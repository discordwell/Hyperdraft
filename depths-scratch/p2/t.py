import sim,time,sys,signal,traceback
class TO(Exception): pass
def h(*a): raise TO()
signal.signal(signal.SIGALRM,h)
for a in sim.importlib.import_module('decks0').DECKS if hasattr(sim,'importlib') else ['wolf','silent','carrier','deep']:
  for b in ['wolf','silent','carrier','deep']:
    t=time.time(); signal.alarm(12)
    try:
        r=sim.one(({},a,b,1,{},"decks0")); print(a,b,r['w'],r['turn'],r['cause'],r['n'],round(time.time()-t,1),flush=True)
    except TO:
        print(a,b,'timeout'); traceback.print_exc(limit=-3)
    signal.alarm(0)
