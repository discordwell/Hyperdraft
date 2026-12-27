import pathlib
W = pathlib.Path('~/wt/mend2-cats')
def edit(path, *subs):
    p = W / path; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (path, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
edit('src/table/games/cats.py',
 ('for c in h.hand[me] if h.cats[c].power.brings), None)', 'for c in h.hand[me] if h.phase != E.OVER and h.cats[c].power.brings), None)'),
 ('f"{held} of these are in their hand: {names}."', 'f"{held} of these {\'is\' if held == 1 else \'are\'} in their hand: {names}."'))
