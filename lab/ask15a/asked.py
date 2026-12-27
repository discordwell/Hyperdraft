"""asked.py game [id=answer]...  each open question goes into tests/wiki/asked/<game>.json under what is on top now, or under the answer given; id=- leaves it out"""
import sys,json,re; sys.path.insert(0,'~/lab/ask15a'); import lib
g=sys.argv[1]; own=dict(a.split('=',1) for a in sys.argv[2:])
e=lib.wiki('now',g); s=lib.said(e); q=lib.qs(g)
p='~/wt/wiki-frame/tests/wiki/asked/%s.json'%g; d=json.load(open(p)); names={v[0] for v in s.values()}; have={x for v in d.values() for x in v}
for (id,x,want),f in zip(q,lib.search([(e,[x[1] for x in q])])[0]):
    a=own.get(id) or s.get(f[0],(None,))[0]
    if a=='-' or x in have: continue
    assert a in names,(id,x,a)
    d.setdefault(a,[]).append(x)
    if s.get(f[0],(0,))[0]!=a: print('not on top now',id,x,'|',a,'|',s.get(f[0]))
def row(k,v):
    return ' %s: %s'%(json.dumps(k,ensure_ascii=False),json.dumps(v,ensure_ascii=False))
open(p,'w').write('{\n'+',\n'.join(row(k,v) for k,v in d.items())+'\n}\n')
