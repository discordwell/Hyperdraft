import re,os,subprocess
root='~/wt/clean-magic/frontend/src'
files={}
for d,_,fs in os.walk(root):
    for f in fs:
        if f.endswith(('.ts','.tsx')): files[os.path.join(d,f)]=open(os.path.join(d,f)).read()
for extra in ('~/wt/clean-magic/frontend/scripts','~/wt/clean-magic/scripts'):
    for d,_,fs in os.walk(extra):
        for f in fs:
            if f.endswith(('.ts','.tsx','.mjs','.js')): files[os.path.join(d,f)]=open(os.path.join(d,f)).read()
for p,s in files.items():
    if '.test.' in p or not re.search(r'/table/(magic|games/mtg|games/draft)/',p): continue
    for m in re.finditer(r'^export (?:async )?(?:const|function|interface|type|class|let) (\w+)|^export \{([^}]*)\}',s,re.M):
        names=[m.group(1)] if m.group(1) else [n.strip().split(' as ')[-1].replace('type ','') for n in m.group(2).split(',') if n.strip()]
        for n in names:
            pat=re.compile(r'\b'+re.escape(n)+r'\b')
            use=[q for q,t in files.items() if q!=p and '.test.' not in q and pat.search(t)]
            own=len(pat.findall(s))
            if not use:
                tests=[os.path.relpath(q,root) for q,t in files.items() if '.test.' in q and pat.search(t)]
                print(os.path.relpath(p,root),n,'own',own,'tests',tests)
