import ast,json,re
from patch import Manual, W, lines, text, S
def hints(g,pairs=(),new=(),answers=()):
    p=W/f'src/wiki/hints/{g}.json'; h=json.loads(p.read_text())
    for q,*w in pairs:
        a=next(x for x in h['asks'] if x['ask']==q); a['also']=[*a.get('also',[]),*(x for x in w if x not in a.get('also',[]))]
    for q,a in answers: next(x for x in h['asks'] if x['ask']==q)['answer']=a
    for q,a,*w in new: assert all(x['ask']!=q for x in h['asks']); h['asks'].append({'ask':q,'answer':a,'also':w})
    p.write_text(json.dumps(h,ensure_ascii=False,indent=1)+'\n')
def looks(g,signs={},called={},mean={}):
    p=W/f'src/wiki/looks/{g}.json'; s=p.read_text()
    for k in {**signs,**mean}:
        r=re.search(r'^  '+re.escape(json.dumps(k,ensure_ascii=False))+r': (\[.*\])(,?)$',s,re.M); l=json.loads(r[1]); l+=[x for x in signs.get(k,()) if x not in l]
        if k in mean: l[0]=mean[k]
        s=s[:r.start(1)]+json.dumps(l,ensure_ascii=False)+s[r.end(1):]
    if called:
        d=json.loads(s); c=d['called']
        for k,more in called.items(): c.setdefault(k,[]); c[k]+=[x for x in more if x not in c[k]]
        i=s.index(' "called": {'); j=s.index('\n }',i)
        s=s[:i]+' "called": {\n'+',\n'.join(f'  {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}' for k,v in c.items())+s[j:]
    json.loads(s); p.write_text(s)
class Asks(Manual):
    """The questions of both Magic games."""
    def __init__(m):
        m.p=W/'src/wiki/magic_asks.py'; m.s=m.p.read_text(); m.b=m.s.encode(); m.edits=[]; m.new={}; m.sec={}; m.q={}; m.off=[0]
        for l in m.b.split(b'\n'): m.off.append(m.off[-1]+len(l)+1)
        for n in ast.parse(m.s).body:
            if isinstance(n,ast.Assign):
                for q in n.value.elts: m.q[q.elts[0].value]=q
def dedupe():
    """A way of asking written twice into the same question goes."""
    for f in sorted((W/'src/wiki').glob('*.py')):
        s=f.read_text(); t=ast.parse(s); b=s.encode(); off=[0]
        for l in b.split(b'\n'): off.append(off[-1]+len(l)+1)
        cuts=[]
        for n in ast.walk(t):
            if isinstance(n,ast.Tuple) and len(n.elts)>3 and all(isinstance(e,ast.Constant) and isinstance(e.value,str) for e in n.elts[2:]):
                seen=set()
                for i,e in enumerate(n.elts[2:],2):
                    if e.value in seen:
                        a=n.elts[i-1]; cuts.append((off[a.end_lineno-1]+a.end_col_offset, off[e.end_lineno-1]+e.end_col_offset)); print(f.name,e.value)
                    seen.add(e.value)
        for a,z in sorted(cuts,reverse=True): b=b[:a]+b[z:]
        ast.parse(b.decode()); f.write_bytes(b)
