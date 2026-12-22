import json, collections
R = [json.loads(l) for f in ('~/lab/strong-clankers/gen1.jsonl', '~/lab/clankers-sure/g_held.jsonl') for l in open(f)]
won = lambda r, i: .5 if r['winner'] is None else float(r['winner'] == i)
pct = lambda v: f'{100*sum(v)/len(v):.0f}% of {len(v)}' if v else '-'
print(R[1]['turns'][3]['moves'][:6], R[1]['turns'][3]['start'].keys())
# by pairing
P = collections.defaultdict(list)
for r in R:
    for i in (0, 1): P[r['decks'][i], r['decks'][1-i]].append(won(r, i))
print('pairs', {f'{a[:2]}-{b[:2]}': pct(v) for (a, b), v in sorted(P.items()) if a != b})
# cards played (built, welded, run, set up) in the first four own turns, by deck and foe
G = collections.defaultdict(lambda: [[], []])
for r in R:
    for i in (0, 1):
        done = set()
        for t in r['turns']:
            if t['seat'] != i or t['turn'] > 8: continue
            names = t['start'].get('names') or {}
            for m in t['moves']:
                x = m[1].split()
                if m[0] != i: continue
                if x[0] in ('build', 'weld', 'run', 'set'):
                    c = next((y for y in x[1:] if y.startswith('c') and y in names), None)
                    if c: done.add(names[c])
        deck = set(r['turns'][0]['start']['names'].values())
        for n in deck: G[r['decks'][i], r['decks'][1-i], n][n in done].append(won(r, i))
for (d, f, n), (no, yes) in sorted(G.items()):
    if len(yes) >= 12 and len(no) >= 12 and d != f:
        a, b = sum(yes)/len(yes), sum(no)/len(no); se = (.25/len(yes) + .25/len(no)) ** .5
        if abs(a - b) > 1.9 * se: print(f'{d} v {f}: {n} played by turn 4 {pct(yes)}, not {pct(no)}')
# tallest robot and count of robots at the start of own turn 4
