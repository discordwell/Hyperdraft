import subprocess,re
out=set(open('/tmp/cleanold/out-all.txt').read().split())
names={re.sub(r'.*/|\.py$','',f) for f in out if f.endswith('.py') and '__init__' not in f}
files=[f for f in subprocess.run(['git','ls-files'],capture_output=True,text=True).stdout.splitlines() if f not in out and re.search(r'\.(py|sh|md|toml|ini|cfg|yml|yaml|json|ts|tsx|js|mjs|txt|html)$|Makefile$',f)]
pat=re.compile(r'\btest_[a-z0-9_]+\b|\b[a-z0-9_]+\b')
import collections
hits=collections.defaultdict(list)
for f in files:
    try: t=open(f,errors='ignore').read()
    except OSError: continue
    if len(t)>3_000_000: continue
    for i,l in enumerate(t.splitlines(),1):
        for w in set(re.findall(r'\btest_[A-Za-z0-9_]+',l)):
            if w in names: hits[f].append((i,w,l.strip()[:150]))
imp=[];oth=[]
for f,h in hits.items():
    for i,w,l in h:
        (imp if re.search(r'^\s*(from|import)\b',l) else oth).append((f,i,w,l))
print('IMPORTS'); [print(*x) for x in imp]
print('OTHER',len(oth)); 
c=collections.Counter(x[0] for x in oth); [print(n,f) for f,n in c.most_common(60)]
