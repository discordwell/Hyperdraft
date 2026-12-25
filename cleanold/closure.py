import ast, sys
from pathlib import Path
R=Path('~/wt/clean-old')
def mods(p):
    rel=p.relative_to(R).with_suffix('')
    parts=list(rel.parts)
    if parts[-1]=='__init__': parts=parts[:-1]
    return '.'.join(parts)
files={mods(p):p for p in (R/'src').rglob('*.py')}
def imports(m,p):
    out=set()
    t=ast.parse(p.read_text())
    pkg=m if p.name=='__init__.py' else m.rpartition('.')[0]
    for n in ast.walk(t):
        if isinstance(n,ast.Import):
            for a in n.names: out.add(a.name)
        elif isinstance(n,ast.ImportFrom):
            base=n.module or ''
            if n.level:
                b=pkg.split('.')
                b=b[:len(b)-n.level+1]
                base='.'.join(b+([n.module] if n.module else []))
            out.add(base)
            for a in n.names: out.add(base+'.'+a.name)
    res=set()
    for o in out:
        while o:
            if o in files: res.add(o); break
            o=o.rpartition('.')[0]
    return res
G={m:imports(m,p) for m,p in files.items()}
def close(starts,skip_init=False):
    seen=set();st=list(starts)
    while st:
        m=st.pop()
        if m in seen or m not in G: continue
        seen.add(m); st+=G[m]
    return seen
if __name__=='__main__':
    starts=[m for m in G if m.startswith(sys.argv[1])]
    c=close(starts)
    print(len(c)); print('\n'.join(sorted(c)))
