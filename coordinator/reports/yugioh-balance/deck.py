"""deck.py DECK "-1 Card, +2 Other": change a deck's list in the worktree"""
import sys, re
p = '~/wt/yugioh-balance/src/cards/yugioh/core_decks.py'; s = open(p).read(); k, what = sys.argv[1:]
a = s.index(f'DuelDeck("{k}"'); a = s.index('_cards("""', a) + 10; b = s.index('"""', a); rows = [l.strip().split(' ', 1) for l in s[a:b].splitlines() if l.strip()]
n = {name: int(c) for c, name in rows}; order = [name for _, name in rows]
for w in what.split(','):
    c, name = w.strip().split(' ', 1); n[name] = n.get(name, 0) + int(c); order += [name] if name not in order else []
    assert n[name] >= 0, name
new = '\n' + ''.join(f'        {n[x]} {x}\n' for x in order if n[x]) + '    '; assert sum(n.values()) == 40, sum(n.values())
open(p, 'w').write(s[:a] + new + s[b:]); print(k, 'ok')
