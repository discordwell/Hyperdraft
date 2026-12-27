import re
p = '$LEAD/reports/next/cats.md'
t = open(p).read()
head = t[:t.index('## C. Scripts worth keeping')]
c = '''## C. Scripts worth keeping

- `$LEAD/keep/raw~/lab/cats-even/` (`lab.h` 18 KB, `match.cpp` 3 KB, `dump.cpp` 1 KB, `diff.py` 2 KB, `agree.cpp` and `agree.py` 4 KB): the game and its search in C++, about a hundred times quicker. `match.cpp` plays the matches it is given, one a line. `diff.py` checks the copy move for move against `src/engine/cat_house.py`, `agree.py` its choices against the game's own Hard; run both first, with their path to a worktree set anew. The search ends at random, without the judge.
- `$LEAD/reports/even/cats.py` (5 KB) and `catscloud.py` (2 KB): decks and numbers changed by lot for Cats, read by `fit.py` in the same folder. They look for the folder above at `~/lab/cats-even`.
- `~/lab/cats15/duel.py` (1.5 KB): the game's own Hard with the judge against Hard without, all 36 pairings, chairs changed.
'''
open(p, 'w').write(head + c)
for g in ('hearthstone', 'kin', 'cats'):
    s = open(f'$LEAD/reports/next/{g}.md').read()
    a, r = s.split('## B.'); b, c = r.split('## C.')
    ab = re.sub(r'\[[^\]]*\]\n', '\n', a + b)
    print(g, 'A', a.count('\n- '), 'B', b.count('\n- '), 'C', c.count('\n- '), 'private:', re.findall(r'/home\S*|~/\S*|/tmp\S*|discordwell|Hermetian', a + b))
