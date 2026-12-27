p='layout.ts'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
sub("beside = { lo: 104, hi: 192, low, top, roof, tall: 112 };","beside: Floor = { lo: 104, hi: 192, low, top, roof, tall: 112, over: 1.9 };")
sub("behind = { lo: 10, hi: 192, low: low - n * step, top, roof, tall: 112 };","behind = { ...beside, lo: 10, low: low - n * step };")
sub("const line = stopped.length ? duels(hall, { ...attack, lanes: stopped }, theirs) : null;","const line = stopped.length ? duels(hall, { ...attack, lanes: stopped }, Math.max(theirs, free.length)) : null;")
sub("low: line?.aside.low ?? hall.bench - 16, top: hall.wall + 72, roof, tall: 112 }","low: line?.aside.low ?? hall.bench - 16, top: hall.wall + 72, roof, tall: 112, over: line ? 1.9 : undefined }")
open(p,'w').write(s)
