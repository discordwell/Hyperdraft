import sys,json,collections
rows=[json.loads(l) for f in sys.argv[1:] for l in open(f) if l.startswith('{')]; by=collections.defaultdict(dict)
for r in rows: by[r['k']][r['margin']]=r
ms=list(dict.fromkeys(r['margin'] for r in rows)); full=[v for v in by.values() if len(v)==len(ms) and all(r['win'] for r in v.values())]
print(len(full),'matches played by each; MB a process at most',max(r['mb'] for r in rows))
for m in ms:
    v=[f[m] for f in full]; lost=[r for r in v if r['win']=='hard']; held=[r for r in lost if r['held']]
    print(f"margin {m}: Hard wins {len(lost)} = {100*len(lost)/len(v):.0f}%; Regular died having ended its last turn with castable removal: {len(held)} of {len(lost)}, at 5 life or less {sum(r['held'][1]<=5 for r in held)}; worst move {max(r['worst'] for r in v)}")
for l in open(sys.argv[1]):
    if not l.startswith('{'): print(l.rstrip()[:200]); break
