"""What decided 400 matches of Hard with itself (gen1.jsonl): after the end of turn t, by deck and what stands.   facts.py"""
import json, collections, sys
R = [json.loads(l) for l in open('~/lab/strong-clankers/gen1.jsonl')]
print(len(R), 'matches', collections.Counter(tuple(r['decks']) for r in R).most_common(3))
won = lambda r, i: .5 if r['winner'] is None else float(r['winner'] == i)
def pct(v): return f'{100*sum(v)/len(v):.0f}% of {len(v)}' if v else '-'
# first own turn with a robot; share won
first = collections.defaultdict(list)
for r in R:
    for i in (0, 1):
        f = next((t['turn'] for t in r['turns'] if len(t['end']['seats'][i]['floor'])), 99)
        own = (f - 1 - i) // 2 + 1 if f < 99 else 9
        first[r['decks'][i], min(own, 3)].append(won(r, i))
for k in sorted(first): print('first robot in own turn', k, pct(first[k]))
# everybody attacks and nobody is ready at home: in the end position of an own turn, share of my robots ready vs their number
alone = collections.defaultdict(list)
for r in R:
    for t in r['turns']:
        i = t['seat']; e = t['end']['seats']
        mine = e[i]['floor']; theirs = e[1 - i]['floor']
        if t['turn'] < 5 or not mine or len(theirs) < 5: continue
        home = sum(1 for x in mine if x[1 + 6]) if isinstance(mine[0], list) else 0
        alone[r['decks'][1 - i], min(home, 3)].append(won(r, i))
for k in sorted(alone): print('foe with 5+ robots, I end my turn with so many ready', k, pct(alone[k]))
