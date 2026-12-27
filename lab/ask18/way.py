"""way(game, question, *ways): more ways to ask for an answer that stands in src/wiki/<game>.py, about/<game>.py, magic_asks.py or hints/<game>.json"""
import ast,json,os,sys
sys.path.insert(0,'~/lab/ask18')
import hint
W='~/wt/wiki-frame/src/wiki/'
def _tuples(tree,q):
    for n in ast.walk(tree):
        if isinstance(n,ast.Tuple) and len(n.elts)>=2:
            for i in (0,1):
                if i<len(n.elts)-1 or i==0:
                    x=n.elts[i]
                    if isinstance(x,ast.Constant) and x.value==q and not (i==0 and len(n.elts)<2): yield n; break
def way(g,q,*ways):
    files=[f'{W}{g}.py',f'{W}about/{g}.py']+([f'{W}magic_asks.py'] if g in('mtg','draft') else [])
    done=0
    for f in files:
        src=open(f,encoding='utf-8').read(); hit=list(_tuples(ast.parse(src),q))
        if not hit: continue
        assert len(hit)==1,(g,q,len(hit),f)
        n=hit[0]; had={x.value.lower() for x in n.elts if isinstance(x,ast.Constant) and isinstance(x.value,str)}
        new=[w for w in ways if w.lower() not in had]
        if new:
            last=n.elts[-1]; lines=src.encode().split(b'\n')
            at=sum(len(l)+1 for l in lines[:last.end_lineno-1])+last.end_col_offset; b=src.encode()
            b=b[:at]+(', '+', '.join(json.dumps(w,ensure_ascii=False) for w in new)).encode()+b[at:]
            ast.parse(b.decode()); open(f,'w',encoding='utf-8').write(b.decode())
        done=1; break
    if not done:
        h=hint.load(g)
        if any(x['ask']==q for x in h['asks']): hint.also(g,q,*ways); done=1
    if not done: print('!! not found',g,q)
