import json, glob, collections
r = [json.loads(l) for f in glob.glob('~/lab/cats15/duellow/*.*.[0-9]') for l in open(f) if l.startswith('{')]
by = collections.defaultdict(list)
for x in r: by[x['deal']].append((x['ahead'] > 0) + .5 * (x['ahead'] == 0))
p = [sum(v) / 2 for v in by.values() if len(v) == 2]; n = len(p); m = sum(p) / n; s = (sum((v - m) ** 2 for v in p) / max(1, n - 1) / n) ** .5
print(2 * n, 'matches,', len({tuple(x['decks']) for x in r}), 'pairings: with the judge', round(100 * m, 1), '+-', round(200 * s, 1), '(two sigma) of 100; ahead by', round(sum(x['ahead'] for x in r) / len(r), 2), 'points; s a move old/new', [round(sum(x['s'][i] for x in r) / len(r), 2) for i in (0, 1)])
