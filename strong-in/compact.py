"""compact.py CUBE.json OUT IN...: play.py lines as gen.py's rows, with the levels at the end; a card out of today's cube is left out"""
import sys, json
cube = json.load(open(sys.argv[1])); IX = {n: i for i, n in enumerate(cube)}; n = 0
with open(sys.argv[2], 'w') as f:
    for p in sys.argv[3:]:
        for l in open(p):
            m = json.loads(l)
            if m.get('won') not in (0, 1) or not m.get('order'): continue
            k = m['turns'] // 2; seen = [[IX[x] for x in o[:len(o) - 20 + k] if x in IX] for o in m['order']]
            decks = [[IX[x] for x in d if x in IX] for d in m['decks']] if m.get('decks') else [[], []]
            f.write(json.dumps([m['won'], m['turns'], *seen, *decks, 17, 17, m.get('pod', 0), m.get('levels')], separators=(',', ':')) + '\n'); n += 1
print(sys.argv[2], n)
