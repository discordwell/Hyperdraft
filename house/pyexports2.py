import re,subprocess
from collections import defaultdict,Counter
R='~/wt/clean-house'
def g(*a): return subprocess.run(['git','-C',R,*a],capture_output=True,text=True).stdout
files=[f for f in g('ls-files','src','scripts','tests','frontend/src/table').split() if f.endswith(('.py','.ts','.tsx'))]
where=defaultdict(dict)
for f in files:
    for w,n in Counter(re.findall(r'\w+',open(f'{R}/{f}',errors='ignore').read())).items(): where[w][f]=n
for f in files:
    if not(f.startswith('src/') and f.endswith('.py') and re.search(r'src/(cards/(cats|finance|scp)|ai/(cat_house|cats|finance|scp)|table/games/(cats|finance|scp)|engine/(cats|scp|finance)|wiki/(about/)?(cats|finance|scp))',f)): continue
    t=open(f'{R}/{f}').read()
    for m in re.finditer(r'^(?:    )?(?:def|class) (\w+)|^([A-Z_a-z]+)(?:: [^=\n]+)? = ',t,re.M):
        n=m[1] or m[2]
        if n.startswith('__'): continue
        at=where[n]
        if at[f]>1 or any(q!=f and not q.startswith('tests/') and '.test.' not in q for q in at): continue
        print(f,n,[q for q in at if q!=f][:3])
