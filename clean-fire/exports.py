import re,subprocess,pathlib
R=pathlib.Path('~/wt/clean-fire/frontend/src'); all={p:p.read_text() for p in R.rglob('*.ts*') if 'node_modules' not in str(p)}
for g in ('hearthstone','kindling','pokemon'):
    for p,s in all.items():
        if f'/table/games/{g}/' not in str(p) or '.test.' in p.name: continue
        for m in re.finditer(r'^export (?:const|function|class|async function|let) (\w+)',s,re.M):
            n=m.group(1); w=re.compile(r'\b'+re.escape(n)+r'\b')
            own=len(w.findall(s))-1
            code=[q for q,t in all.items() if q!=p and '.test.' not in q.name and w.search(t) and (p.stem in t or f'games/{g}' in t or 'glob' in t)]
            tests=[q.name+':'+q.parent.name for q,t in all.items() if '.test.' in q.name and w.search(t)]
            if not code: print(g,p.name,n,'own',own,'tests',tests)
