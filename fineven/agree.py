"""agree.py MAIN.jsonl OTHER.jsonl..: plain rows (served lists) of another level beside the known table"""
import json, sys, collections
def tab(files):
    t = collections.defaultdict(lambda: [0, 0])
    for p in files:
        for r in map(json.loads, open(p)):
            if 'err' in r or r['w'] is None or r['da'] or r['db'] or r['num'] or r['level'][0] == '@': continue
            a, b, w = r['a'], r['b'], r['w'] == 0
            if a > b: a, b, w = b, a, not w
            t[a, b][0] += w; t[a, b][1] += 1
    return t
A = tab([sys.argv[1]])
for p in sys.argv[2:]:
    B = tab([p]); K = [k for k in A if k in B]; a = [A[k][0] / A[k][1] for k in K]; b = [B[k][0] / B[k][1] for k in K]
    print(p, sum(v[1] for v in B.values()))
    for k, x, y in zip(K, a, b): print(f'  {k[0]:14}{k[1]:14}{x:.2f}/{A[k][1]:<4}{y:.2f}/{B[k][1]}')
    ma, mb = .5, .5; r = sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** .5
    noise = sum(x * (1 - x) / A[k][1] + y * (1 - y) / B[k][1] for k, x, y in zip(K, a, b)) / len(K); print(f'  likeness {r:.2f}; root mean square difference {(sum((x - y) ** 2 for x, y in zip(a, b)) / len(K)) ** .5:.3f}, of which luck {noise ** .5:.3f}')
    for d in sorted({x for k in K for x in k}):
        f = lambda T: sum((T[k][0] / T[k][1]) if k[0] == d else 1 - T[k][0] / T[k][1] for k in K if d in k) / 5
        print(f'  {d:14}{f(A):.2f} {f(B):.2f}')
