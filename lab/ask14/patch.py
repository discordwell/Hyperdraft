"""Adds questions to a game's manual (src/wiki/<game>.py) and hints (src/wiki/hints/<game>.json), leaving everything else as it is written."""
import ast,json,pathlib,textwrap
W=pathlib.Path('~/wt/wiki-frame')
S=lambda x: json.dumps(x,ensure_ascii=False)
def lines(items, pad, width=158):
    out=[]; cur=pad
    for it in items:
        piece=it+', '
        if len(cur)+len(piece)>width and cur.strip(): out.append(cur.rstrip()); cur=pad
        cur+=piece
    out.append(cur.rstrip().rstrip(','))
    return '\n'.join(out)
def text(s, pad, width=150):
    if len(s)<=width: return S(s)
    parts=textwrap.wrap(s,width-4,break_on_hyphens=False,drop_whitespace=False)
    parts=[p for p in parts]
    return ('\n'+pad).join(S(p) for p in parts)
class Manual:
    def __init__(m,game):
        m.p=W/f'src/wiki/{game}.py'; m.s=m.p.read_text(); m.b=m.s.encode(); m.edits=[]
        t=ast.parse(m.s); m.off=[0]
        for l in m.b.split(b'\n'): m.off.append(m.off[-1]+len(l)+1)
        v=next(n.value for n in t.body if isinstance(n,(ast.Assign,ast.AnnAssign)) and ast.unparse(n.targets[0] if isinstance(n,ast.Assign) else n.target)=='MANUAL')
        m.sec={}; m.q={}
        for e in v.elts:
            m.sec[e.elts[0].value]=e
            for q in (x for x in e.elts[3].elts if isinstance(x,ast.Tuple)): m.q[ast.literal_eval(q.elts[0]) if isinstance(q.elts[0],ast.Constant) else ast.unparse(q.elts[0])]=q
        m.new={}
    def at(m,n): return m.off[n.end_lineno-1]+n.end_col_offset
    def start(m,n): return m.off[n.lineno-1]+n.col_offset
    def add(m,section,ask,answer,*also): m.new.setdefault(section,[]).append((ask,answer,also))
    def also(m,ask,*more):
        q=m.q[ask]; m.edits.append((m.at(q.elts[-1]),m.at(q.elts[-1]),',\n'+lines([S(x) for x in more],' '*9)))
    def answer(m,ask,new):
        a=m.q[ask].elts[1]; m.edits.append((m.start(a),m.at(a),text(new,' '*9)))
    def ask(m,old,new):
        q=m.q[new]=m.q[old]; m.edits.append((m.start(q.elts[0]),m.at(q.elts[0]),S(new)))
    def sub(m,old,new):
        b=old.encode(); assert m.b.count(b)==1,(m.b.count(b),old); k=m.b.index(b); m.edits.append((k,k+len(b),new))
    def write(m):
        for sec,qs in m.new.items():
            t=m.sec[sec].elts[3]; end=m.at(t)-1  # before the closing bracket
            put=''.join(f'        ({S(a)}, {text(b," "*9)}'+(',\n'+lines([S(x) for x in al],' '*9) if al else '')+'),\n' for a,b,al in qs)
            if t.elts:
                src=m.b[:end]; k=len(src.rstrip()); m.edits.append((k,end,('' if src.rstrip().endswith(b',') else ',')+'\n'+put+'    '))
            else: m.edits.append((end,end,'\n'+put+'    '))
        b=m.b
        for a,z,x in sorted(m.edits,reverse=True): b=b[:a]+x.encode()+b[z:]
        ast.parse(b.decode()); m.p.write_bytes(b)
def asks(game, qs):
    """qs: (question, answer, *also) of advice; replaces the asks of this game's hints"""
    p=W/f'src/wiki/hints/{game}.json'; h=json.loads(p.read_text()); h['asks']=[{'ask':q,'answer':a,**({'also':list(al)} if al else {})} for q,a,*al in qs]
    p.write_text(json.dumps(h,ensure_ascii=False,indent=1)+'\n')
