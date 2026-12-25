import ast,sys
for p in sys.argv[1:]:
    t=ast.parse(open(p).read()); print('##',p.split('/')[-1])
    for n in ast.walk(t):
        if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) and n.name.startswith('test'):
            d=(ast.get_docstring(n) or '').replace('\n',' ')
            d=' '.join(d.split())
            print('-',n.name[5:],n.end_lineno-n.lineno+1,'|',d[:330])
