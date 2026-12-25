"""mutate.py <game> <n> <seed> <files...>   plants n faults, one at a time, in the copy, and says which stay green."""
import ast,random,subprocess,sys,copy
import os; R=os.environ.get('R','/tmp/house/mut')
game,n,seed,*files=sys.argv[1:]
rng=random.Random(int(seed))
tests=[f'tests/table/test_{game}_{k}.py' for k in ('rules','promises')]+([f'tests/table/test_{game}_bots.py'] if game!='scp' or any('/ai/' in f for f in files) else [])
SWAP={ast.Lt:ast.LtE,ast.LtE:ast.Lt,ast.Gt:ast.GtE,ast.GtE:ast.Gt,ast.Eq:ast.NotEq,ast.NotEq:ast.Eq,ast.In:ast.NotIn,ast.NotIn:ast.In}
def sites(tree):
    out=[]
    for fn in ast.walk(tree):
        for node in ([fn] if isinstance(fn,(ast.Compare,ast.BoolOp,ast.BinOp,ast.UnaryOp,ast.Constant,ast.IfExp,ast.If,ast.Expr)) else []):
            if isinstance(node,ast.Compare) and type(node.ops[0]) in SWAP: out.append((node,'cmp'))
            elif isinstance(node,ast.BoolOp): out.append((node,'bool'))
            elif isinstance(node,ast.BinOp) and isinstance(node.op,(ast.Add,ast.Sub)) and not any(isinstance(x,(ast.Constant,ast.JoinedStr)) and isinstance(getattr(x,'value',''),str) for x in (node.left,node.right)): out.append((node,'arith'))
            elif isinstance(node,ast.UnaryOp) and isinstance(node.op,ast.Not): out.append((node,'not'))
            elif isinstance(node,ast.Constant) and type(node.value) is int and 0<=node.value<=12: out.append((node,'num'))
            elif isinstance(node,ast.Expr) and isinstance(node.value,ast.Call): out.append((node,'drop'))
    return out
srcs={f:open(f'{R}/{f}').read() for f in files}
pool=[]
for f,t in srcs.items():
    pool+= [(f,i) for i,(node,kind) in enumerate(sites(ast.parse(t))) if not(kind=='num' and '/cards/' in f)]
green=red=0
for f,i in rng.sample(pool,min(int(n),len(pool))):
    tree=ast.parse(srcs[f]); node,kind=sites(tree)[i]; line=node.lineno
    if kind=='cmp': node.ops[0]=SWAP[type(node.ops[0])]()
    elif kind=='bool': node.op=ast.Or() if isinstance(node.op,ast.And) else ast.And()
    elif kind=='arith': node.op=ast.Sub() if isinstance(node.op,ast.Add) else ast.Add()
    elif kind=='not': node.op=ast.UAdd(); node.operand=ast.Call(ast.Name('bool',ast.Load()),[node.operand],[])
    elif kind=='num': node.value+=1
    elif kind=='drop': node.value=ast.Constant(None)
    try: new=ast.unparse(ast.fix_missing_locations(tree))
    except Exception as e: continue
    try:
        open(f'{R}/{f}','w').write(new)
        try: r=subprocess.run(['~/venv/bin/python','-m','pytest','-q','-x','-p','no:xdist','-p','no:cacheprovider','--tb=line',*tests],cwd=R,capture_output=True,text=True,timeout=90); ok=r.returncode==0
        except subprocess.TimeoutExpired: ok=False
    finally: open(f'{R}/{f}','w').write(srcs[f])
    if ok:
        green+=1; print('GREEN',kind,f'{f}:{line}',srcs[f].splitlines()[line-1].strip()[:170],flush=True)
    else: red+=1
print(game,'red',red,'green',green,flush=True)
