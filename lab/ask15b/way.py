"""way.py game < lines 'title | way | way': puts ways of asking behind a row, in src/wiki/about/<game>.py or src/wiki/<game>.py"""
import ast,sys,json,pathlib
W=pathlib.Path('~/wt/hints'); g=sys.argv[1]
for line in sys.stdin.read().splitlines():
    if not line.strip(): continue
    title,*ways=[x.strip() for x in line.split(' | ')]; done=False
    for p in (W/f'src/wiki/about/{g}.py',W/f'src/wiki/{g}.py'):
        s=p.read_text(); t=ast.parse(s); b=s.encode(); L=[0]
        for l in s.splitlines(True): L.append(L[-1]+len(l.encode()))
        for n in ast.walk(t):
            if isinstance(n,ast.Tuple) and any(isinstance(x,ast.Constant) and x.value==title for x in n.elts[:2]) and len(n.elts)>=2 and all(not isinstance(x,ast.Tuple) for x in n.elts):
                have={x.value for x in n.elts if isinstance(x,ast.Constant)}; new=[w for w in ways if w not in have]
                last=n.elts[-1]; at=L[last.end_lineno-1]+last.end_col_offset
                b=b[:at]+''.join(', '+json.dumps(w,ensure_ascii=False) for w in new).encode()+b[at:]; p.write_bytes(b); done=True; break
        if done: break
    print('ok ' if done else 'NOT FOUND', title)
