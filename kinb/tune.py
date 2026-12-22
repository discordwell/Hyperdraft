"""tune.py N : variants of quick.py by text replacement against the tree's own. V in variants file given as argv[2]"""
import sys,os,subprocess,runpy
sys.argv=[sys.argv[0]]+sys.argv[1:]
N=sys.argv[1]; V=runpy.run_path(sys.argv[2])['V']
d=os.getcwd()+'/src/ai/kindling/'; j,q,b=[open(d+f+'.py').read() for f in('judge','quick','bot')]; fut='from __future__ import annotations\n'
def bundle(j,q,b):
    import re
    q=re.sub(r'from src\.ai\.kindling\.judge import .*\n','',q); b=re.sub(r'from src\.ai\.kindling\.quick import .*\n','',b); b=re.sub(r'from src\.ai\.kindling\.judge import .*\n','',b)
    return fut+'\n'.join(x.replace(fut,'') for x in (j,q,b))
open('/tmp/kinb/cur.py','w').write(bundle(j,q,b))
spec=os.environ.get('SPEC','quick')
only=sys.argv[3:]
for name,subs in V.items():
    if only and name not in only: continue
    x=bundle(j,q,b)
    for a,c in subs:
        assert x.count(a)>=1,(name,a); x=x.replace(a,c)
    f=f'/tmp/kinb/v_{name}.py'; open(f,'w').write(x)
    out=subprocess.run([sys.executable,'/tmp/kinb/kinlab.py','duel',N,f+'@'+spec,spec],capture_output=True,text=True)
    print(name.ljust(16),(out.stdout+out.stderr[-300:]).split(': ',1)[-1].strip(),flush=True)
