import re,subprocess
R='~/wt/clean-house'
def g(*a): return subprocess.run(['git','-C',R,*a],capture_output=True,text=True).stdout
mine=[f for f in g('ls-files','src').split() if f.endswith('.py') and re.search(r'cats|cat_house|finance|scp',f)]
prod={f:open(f'{R}/{f}').read() for f in g('ls-files','src','scripts','tests').split() if f.endswith('.py')}
others=''.join(open(f'{R}/{f}',errors='ignore').read() for f in g('ls-files','frontend/src/table','docs/cards').split() if f.endswith(('.ts','.tsx','.md')))
for f in mine:
    t=prod[f]
    for m in re.finditer(r'^(?:    )?(?:def|class) (\w+)|^([A-Z_a-z]+)(?:: [^=\n]+)? = ',t,re.M):
        n=m[1] or m[2]
        if n.startswith('__'): continue
        w=re.compile(rf'\b{n}\b')
        ins=len(w.findall(t))-1
        src=[q for q,u in prod.items() if q!=f and not q.startswith('tests/') and w.search(u)]
        tst=[q for q,u in prod.items() if q.startswith('tests/') and w.search(u)]
        if ins==0 and not src: print(f,n,'tests:',[q for q in tst if re.search('cats|finance|scp|house',q)][:3], 'elsewhere' if w.search(others) else '')
