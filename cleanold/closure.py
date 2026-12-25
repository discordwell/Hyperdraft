"""closure.py file name...: the top-level definitions a helper needs, and its imports."""
import ast,sys
src=open(sys.argv[1]).read(); tree=ast.parse(src); lines=src.splitlines()
defs={}
for n in tree.body:
    names=[n.name] if hasattr(n,'name') else [t.id for t in getattr(n,'targets',[]) if isinstance(t,ast.Name)] or ([n.target.id] if isinstance(n,ast.AnnAssign) else [])
    if isinstance(n,(ast.Import,ast.ImportFrom)): names=[(a.asname or a.name).split('.')[0] for a in n.names]
    for x in names: defs[x]=n
want=list(sys.argv[2:]); seen=[]
while want:
    w=want.pop()
    if w in seen or w not in defs: continue
    seen.append(w)
    want+= [x.id for x in ast.walk(defs[w]) if isinstance(x,ast.Name)]
nodes=sorted({id(defs[s]):defs[s] for s in seen}.values(),key=lambda n:n.lineno)
print(sum(n.end_lineno-n.lineno+1 for n in nodes),'lines')
for n in nodes:
    a=min([n.lineno]+[d.lineno for d in getattr(n,'decorator_list',[])])
    print('\n'.join(lines[a-1:n.end_lineno]))
