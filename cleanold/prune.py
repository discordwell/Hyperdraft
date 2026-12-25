import re,subprocess,ast,collections,sys
SKIP=('src/cards/',)
rows=[l.split() for l in open('/tmp/cleanold/orphans.txt').read().splitlines()[1:]]
rows=[r for r in rows if not r[0].startswith(SKIP) or r[0]=='src/cards/text_render.py']
rows=[r for r in rows if r[3]!='visit_Call']
by=collections.defaultdict(list)
for f,l,n,name in rows: by[f].append(name)
init=[f for f in subprocess.run(['git','ls-files','src'],capture_output=True,text=True).stdout.split() if f.endswith('__init__.py')]
for f,names in by.items():
    s=open(f).read(); lines=s.split('\n'); cut=[]
    for n in ast.walk(ast.parse(s)):
        if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) and n.name in names:
            a=min([n.lineno]+[d.lineno for d in n.decorator_list])-1; b=n.end_lineno
            while a>0 and lines[a-1].lstrip().startswith('#') and not re.search(r'[-=]{4,}',lines[a-1]): a-=1
            while b<len(lines) and not lines[b].strip(): b+=1
            cut.append((a,b))
    for a,b in sorted(cut,reverse=True): del lines[a:b]
    out='\n'.join(lines).rstrip('\n')+'\n'
    for n in names: out=re.sub(rf'^\s*[\'"]{n}[\'"],?\s*\n','',out,flags=re.M)
    ast.parse(out); open(f,'w').write(out)
allnames=[r[3] for r in rows]
for f in init:
    s=o=open(f).read()
    for n in allnames: s=re.sub(rf'^\s*[\'"]?{n}[\'"]?,\s*\n','',s,flags=re.M); s=re.sub(rf'(?<=[ ,\[]){n}, ','',s); s=re.sub(rf', {n}\b','',s)
    if s!=o: ast.parse(s); open(f,'w').write(s); print('init',f)
