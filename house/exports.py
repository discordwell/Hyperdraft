import re,subprocess,pathlib,sys
R=pathlib.Path('~/wt/clean-house'); F=R/'frontend/src'
files=[p for p in F.rglob('*.ts*') if p.suffix in('.ts','.tsx')]
text={p:p.read_text() for p in files}
prod={p:t for p,t in text.items() if '.test.' not in p.name}
test={p:t for p,t in text.items() if '.test.' in p.name}
old=subprocess.run(['git','-C',str(R),'ls-tree','-r','--name-only','ad41f6e613','frontend/src/table'],capture_output=True,text=True).stdout.split()
oldtests=''.join(subprocess.run(['git','-C',str(R),'show',f'ad41f6e613:{f}'],capture_output=True,text=True).stdout for f in old if '.test.' in f and re.search('games/(cats|finance|scp)/',f))
for g in('cats','finance','scp'):
    for p,t in sorted(prod.items()):
        if f'table/games/{g}/' not in str(p): continue
        for m in re.finditer(r'^export (?:async )?(?:const|function|class|type|interface|let) (\w+)',t,re.M):
            n=m[1]; w=re.compile(rf'\b{n}\b')
            outside=[q for q,u in prod.items() if q!=p and w.search(u)]
            if outside: continue
            inside=len(w.findall(re.sub(r'/\*.*?\*/|//[^\n]*','',t,flags=re.S)))-1
            intests=[q.name for q,u in test.items() if w.search(u) and f'games/{g}/' in str(q)]
            if bool(w.search(oldtests)): print(g,p.relative_to(F/'table/games'/g),n,'inside',inside,'tests-now',len(intests),'tests-before',bool(w.search(oldtests)),m[0].split()[1])
