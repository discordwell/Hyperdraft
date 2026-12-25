import ast, sys, re
from pathlib import Path
def outline(p, names=True, dl=5, maxn=400):
    s=Path(p).read_text(); t=ast.parse(s)
    d=ast.get_docstring(t) or ''
    d=' / '.join(l.strip() for l in d.splitlines()[:dl] if l.strip())
    tests=[]
    for n in ast.walk(t):
        if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) and n.name.startswith('test'):
            tests.append(n)
    tests.sort(key=lambda n:n.lineno)
    print(f"## {Path(p).name} L{s.count(chr(10))} T{len(tests)} :: {d[:500]}")
    if names:
        out=' '.join(n.name[5:] for n in tests)
        print('   '+out[:maxn*10])
for p in sys.argv[1:]: outline(p)
