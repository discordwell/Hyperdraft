import ast,subprocess,re,collections,sys
BEFORE='c3a816c0413a34b2eb12a3497ccb4bb3b8c4d9d6'
run=lambda *a: subprocess.run(a,capture_output=True,text=True).stdout
now=set(run('git','ls-files').splitlines())
gone=[f for f in run('git','diff','--name-only','--diff-filter=D',BEFORE,'HEAD','--','tests').splitlines() if f.endswith('.py')]
word=re.compile(r'[A-Za-z_][A-Za-z0-9_]{3,}')
used_by_gone=set()
import tarfile,io
data=subprocess.run(['git','archive',BEFORE,'tests'],capture_output=True).stdout
t=tarfile.open(fileobj=io.BytesIO(data)); g=set(gone)
for m in t:
    if m.name in g: used_by_gone|=set(word.findall(t.extractfile(m).read().decode(errors='ignore')))
count=collections.Counter(); where=collections.defaultdict(set)
files=[f for f in now if re.search(r'\.(py|sh|yml|yaml|toml|json|ts|tsx|mjs|js)$',f) and not f.startswith(('docs/','yard/','art-runs/','assets/','data/'))]
defs=[]
for f in files:
    try: s=open(f,errors='ignore').read()
    except OSError: continue
    if len(s)>2_000_000: continue
    c=collections.Counter(word.findall(s))
    for w,n in c.items(): count[w]+=n; where[w].add(f)
    if f.startswith('src/') and f.endswith('.py'):
        try: tree=ast.parse(s)
        except SyntaxError: continue
        for n in ast.walk(tree):
            if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef,ast.ClassDef)):
                defs.append((n.name,f,n.lineno,n.end_lineno-n.lineno+1,[ast.unparse(d) for d in n.decorator_list]))
out=[]
for name,f,l,ln,deco in defs:
    if name.startswith('__') or name not in used_by_gone: continue
    if any('router' in d or 'app.' in d or 'sio' in d for d in deco): continue
    # occurrences beyond the definition itself, __init__ re-exports counted apart
    strip=lambda t: re.sub(rf'^\s*[\'"]{name}[\'"],?\s*$|^\s*{name},\s*$|import {name}$|^\s*#.*$','',t,flags=re.M)
    others=[x for x in where[name] if x!=f and re.search(rf'\b{name}\b',strip(open(x,errors='ignore').read()) if x.endswith('__init__.py') else 'X '+name)]
    here=strip(open(f).read()); inside=len(re.findall(rf'\b{name}\b',re.sub(r'""".*?"""','',here,flags=re.S)))
    if not others and inside<=1: out.append((f,l,ln,name))
print(len(out),sum(o[2] for o in out))
for o in sorted(out): print(*o)
