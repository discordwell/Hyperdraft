import re,os,subprocess
root='~/wt/clean-magic'
out=subprocess.run(['git','ls-files','src','tests','scripts','*.md','.claude'],cwd=root,capture_output=True,text=True).stdout.split('\n')
T={}
for p in out:
    f=os.path.join(root,p)
    if p.endswith(('.py','.md','.sh','.mjs')) and os.path.isfile(f): T[p]=open(f,errors='ignore').read()
code={p:s for p,s in T.items() if not p.startswith('tests/')}
tests={p:s for p,s in T.items() if p.startswith('tests/')}
area=[p for p in code if re.match(r'src/(ai/mtg/|ai/draft/|table/games/(mtg|draft|_draft|_magic)|engine/draft_core|cards/cube)',p)]
print(len(area))
allcode='\n'.join(code.values())
from collections import Counter
cnt=Counter(re.findall(r'\b\w+\b',allcode))
for p in area:
    s=code[p]
    for m in re.finditer(r'^( *)(?:async )?(?:def|class) (\w+)|^([A-Z_]{3,})\s*(?::[^=]+)?=',s,re.M):
        n=m.group(2) or m.group(3)
        if n.startswith('__'): continue
        if cnt[n]<=1:
            t=[q for q,x in tests.items() if re.search(r'\b'+n+r'\b',x)]
            print(p,n,'tests',t[:4])
