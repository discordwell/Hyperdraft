"""python look.py COUNTED KIND [N]   KIND: win (all) | missed | death | dead | ends"""
import json, sys
R = [json.loads(l) for l in open(sys.argv[1])]; kind = sys.argv[2]
for r in R:
    if kind == 'ends': u = r['turns'][-1]; print(r['k'], r['decks'], r['over'], 'turn', u['turn'], 'win' in u and u['win'], u['moves'][-6:], '| before:', {k: r['turns'][-2].get(k) for k in ('dead', 'threat', 'stop', 'how')}); continue
    for u in r['turns']:
        yes = dict(win='win' in u, missed='win' in u and not u['won'], death='stop' in u and u['dead'], averted='stop' in u and not u['dead'], dead=u.get('dead') and 'stop' not in u)[kind]
        if yes: print(r['k'], r['decks'], 'turn', u['turn'], 'seat', u['seat'], 'at', u.get('win', u.get('stop')), '| line', u.get('line') or u.get('sline'), '| how', u.get('how'), '| did', u['moves'], '| won', u['won'])
