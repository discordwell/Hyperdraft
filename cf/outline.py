import ast,sys
for p in sys.argv[1:]:
    src=open(p).read(); t=ast.parse(src); print("##",p,len(src.splitlines()))
    for n in t.body:
        if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef,ast.ClassDef)):
            d=(ast.get_docstring(n) or "").split("\n")[0][:110]
            print(f"  {n.name} [{n.end_lineno-n.lineno+1}] {d}")
            if isinstance(n,ast.ClassDef):
                for m in n.body:
                    if isinstance(m,(ast.FunctionDef,ast.AsyncFunctionDef)): print(f"     .{m.name} [{m.end_lineno-m.lineno+1}]")
