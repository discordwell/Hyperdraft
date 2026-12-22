import sys, json, glob, os
import count
R = [json.loads(l) for f in sys.argv[2:] for l in open(f)]; count.tell(R); have = {r['k'] for r in R}
print(len(R), 'matches; not judged:', [k for k in (int(os.path.basename(f)[:-4]) for f in glob.glob(sys.argv[1] + '/*.pkl')) if k not in have], 'slowest', sorted((r['secs'], r['k']) for r in R)[-4:])
print('wins', {c: sum(r['over'] == c for r in R) for c in map(list, {tuple(r['over']) for r in R}) for c in [c]} if 0 else {str(r['over']): sum(q['over'] == r['over'] for q in R) for r in R})
