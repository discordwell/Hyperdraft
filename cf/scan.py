import re,subprocess,pathlib
R='~/wt/clean-frame'
files=subprocess.run(['git','ls-files'],cwd=R,capture_output=True,text=True).stdout.split('\n')
code=[f for f in files if re.search(r'\.(py|tsx?|mjs|js|sh|toml|yml|yaml|json|md)$',f) and not f.startswith(('docs/','yard/','data/','art-runs')) and '/recorded/' not in f and 'package-lock' not in f and pathlib.Path(R,f).is_file() and pathlib.Path(R,f).stat().st_size<400_000]
text={f:pathlib.Path(R,f).read_text(errors='ignore') for f in code}
is_test=lambda f: f.startswith('tests/') or '.test.' in f or f.startswith('frontend/src/test/')
from collections import Counter,defaultdict
live=Counter(); tests=Counter(); where=defaultdict(set)
for f,t in text.items():
    c=Counter(re.findall(r'[A-Za-z_]\w+',t))
    (tests if is_test(f) else live).update(c)
    if not is_test(f):
        for w in c: where[w].add(f)
py=[f for f in code if re.match(r'src/(table/[^/]*|server/.*|wiki/[^/]*|ai/core/[^/]*)\.py$',f) and 'roguelike' not in f and f!='src/server/ask.py']
ts=[f for f in code if re.match(r'frontend/src/(table/[^/]*|table/kit/[^/]*|table/audio/[^/]*|wiki/[^/]*|turning)\.(ts|tsx)$',f) and '.test.' not in f]
for f in py:
    for m in re.finditer(r'^(?:    )?(?:async )?(?:def|class) (\w+)|^([A-Z_]{3,}\w*)\b.*=',text[f],re.M):
        n=m[1] or m[2]
        if n.startswith('__'): continue
        if live[n]<=1: print('PY',f,n,'tests',tests[n])
for f in ts:
    for m in re.finditer(r'^export (?:async )?(?:function|const|class|type|interface|enum) (\w+)',text[f],re.M):
        n=m[1]
        out=len(where[n]-{f})
        if not out: print('TS',f,n,'own',len(re.findall(r'\b'+n+r'\b',text[f])),'tests',tests[n])
