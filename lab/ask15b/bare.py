"""bare.py game [n]: questions of the rules with at most n other ways to ask"""
import ast,sys,pathlib
W=pathlib.Path('~/wt/hints'); g=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 1
for p in (W/f'src/wiki/{g}.py',):
    for t in ast.walk(ast.parse(p.read_text())):
        if isinstance(t,ast.Tuple) and len(t.elts)>=2 and all(isinstance(x,(ast.Constant,ast.BinOp,ast.JoinedStr)) for x in t.elts) and isinstance(t.elts[0],ast.Constant) and str(t.elts[0].value).endswith('?') and len(t.elts)-2<=n:
            print(' ',t.elts[0].value,'--',(ast.unparse(t.elts[1])[:110]),'|',*[ast.unparse(x) for x in t.elts[2:]])
