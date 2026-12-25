import ast,sys
for f in sys.argv[1:]:
    t=ast.parse(open(f).read()); names={}
    for n in ast.walk(t):
        if isinstance(n,(ast.Import,ast.ImportFrom)):
            for a in n.names: names[(a.asname or a.name).split('.')[0]]=n.lineno
    used={n.id for n in ast.walk(t) if isinstance(n,ast.Name)}
    defs={n.name:n.lineno for n in t.body if isinstance(n,(ast.FunctionDef,ast.ClassDef)) and not n.name.startswith('test')}
    defs|={x.id:n.lineno for n in t.body if isinstance(n,(ast.Assign,ast.AnnAssign)) for x in (n.targets if isinstance(n,ast.Assign) else [n.target]) if isinstance(x,ast.Name)}
    ann=open(f).read()
    print(f,'unused imports:',[k for k in names if k not in used and k!='annotations'],'unused defs:',[k for k in defs if k not in used])
