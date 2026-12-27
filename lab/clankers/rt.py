import lite, sys, time, traceback, inspect
sys.path.insert(0,'~/wt/clankers')
from tests.clankers import test_rules as T
fx=T.s.__wrapped__ if hasattr(T.s,'__wrapped__') else T.s.__pytest_wrapped__.obj
bad=0
for n,f in vars(T).items():
    if not n.startswith('test_'): continue
    ps=inspect.signature(f).parameters
    runs=[(fx(),)] if 's' in ps else [(k,) for k in range(8)] if 'seed' in ps else [()]
    for a in runs:
        try: f(*a)
        except Exception: bad+=1; print('FAIL',n); traceback.print_exc(limit=-2)
print('bad',bad)
