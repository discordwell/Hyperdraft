import ast,sys,pathlib,collections
root=pathlib.Path.home()/'wt/clean-old-read'
def imps(p):
    out=set()
    try:t=ast.parse(p.read_text())
    except Exception as e: return out
    for n in ast.walk(t):
        if isinstance(n,ast.ImportFrom) and n.module and n.level==0:
            out.add(n.module); out|={n.module+'.'+a.name for a in n.names}
        elif isinstance(n,ast.Import): out|={a.name for a in n.names}
    return {o for o in out if o.startswith('src')}
def files(m):
    p=root.joinpath(*m.split('.'))
    for q in (p.with_suffix('.py'),p/'__init__.py'):
        if q.exists(): return q
def rel(p):
    s='.'.join(p.relative_to(root).with_suffix('').parts); return s.removesuffix('.__init__')
def closure(starts,stop=()):
    seen={};todo=[(s,None) for s in starts]
    while todo:
        m,f=todo.pop()
        q=files(m)
        if not q or rel(q) in seen: continue
        r=rel(q)
        if r in stop: continue
        seen[r]=f
        src=q.read_text()
        for i in imps(q): todo.append((i,r))
        t=ast.parse(src)
        for n in ast.walk(t):
            if isinstance(n,ast.ImportFrom) and n.level:
                base=r.split('.') if q.name=='__init__.py' else r.split('.')[:-1]
                base=base[:len(base)-n.level+1]
                mod='.'.join(base+([n.module] if n.module else []))
                todo.append((mod,r)); todo+=[(mod+'.'+a.name,r) for a in n.names]
    return seen
starts=[rel(p) for p in (root/'src/table').rglob('*.py')]
c=closure(starts,stop={'src.engine','src.cards','src.server'})
print(len(c)); 
import json; json.dump(sorted(c),open('/tmp/oldread/live.json','w'))
for m in sorted(c):
    if m.startswith(('src.engine','src.server','src.decks')): print(m,'<-',c[m])
print('-----')
old={'src.engine','src.cards','src.server','src.engine.game','src.engine.mode_adapter'}
live=set()
for p in (root/'src/table').rglob('*.py'):
    if p.stem in('mtg',): continue
    live|=set(closure([rel(p)],stop=old))
live={m for m in live if not m.startswith('src.ai.mtg')}
import collections
hits=collections.defaultdict(set)
for f in open('/tmp/oldread/deleted.txt').read().split():
    p=pathlib.Path('/tmp/oldread/before')/f
    if p.suffix!='.py': continue
    for i in imps(p):
        for m in (i,i.rsplit('.',1)[0]):
            if m in live and m not in('src.engine.types',): hits[m].add(f)
for m in sorted(hits): print(m,len(hits[m]),sorted(hits[m])[:12])
