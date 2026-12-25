import ast,sys
for f in sys.argv[1:]:
    s=open('/tmp/oldread/before/'+f).read(); t=ast.parse(s)
    d=(ast.get_docstring(t) or '').strip().split('\n\n')[0].replace('\n',' ')[:500]
    print(f"\n### {f} ({len(s.splitlines())}) {d}")
    for n in ast.walk(t):
        if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) and n.name.startswith('test'):
            dd=(ast.get_docstring(n) or '').replace('\n',' ')
            import re; dd=re.sub(r'\s+',' ',dd)[:260]
            print(' -',n.name[5:],'|',dd)
