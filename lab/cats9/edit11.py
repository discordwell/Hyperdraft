import pathlib
W = pathlib.Path('~/wt/mend2-cats')
def edit(path, *subs):
    p = W / path; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (path, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
edit('src/wiki/cats.py', ('''        ("Why do the signs of their cats have a hedge?", "“You” is always who reads. On a cat that works for their house, your couch is theirs."),
''', '''        ("Why does a cat of theirs show other signs than mine?", "Its words are told to you. Your Landlord counts the cats on their couch, and theirs counts the cats on yours."),
'''))
edit('tests/cards/cats/test_cats_rules.py', ('''    """Every sign on a card is one the page can paint and the wiki explains."""
    names = lambda says: set(re.findall(r"\\{(\\w+)", says))
    used = set().union(*(names(says) for says in (*(c.power.says for c in CATS.values()), *(t for h in HEADS.values() for t in (h.says, h.theirs)))))
    told = set().union(*map(names, next(s for s in wiki.build().manual if s.id == "signs").paragraphs))
    painted = set(re.findall(r"^  (\\w+): \\(g", (SCREEN / "paint/marks.ts").read_text(encoding="utf-8"), re.M))
    assert used == told and used <= painted
''', '''    """Every sign the page can draw, on a card or on the table, is told in the wiki, and it tells of no other."""
    names = lambda says: set(re.findall(r"\\{(\\w+)", says))
    used = set().union(*(names(says) for of in (*(c.power for c in CATS.values()), *HEADS.values()) for says in (of.says, of.theirs)))
    told = set().union(*map(names, next(s for s in wiki.build().manual if s.id == "signs").paragraphs))
    drawn = lambda file, sign: set(re.findall(sign, (SCREEN / file).read_text(encoding="utf-8"), re.M))
    painted, on_table = drawn("paint/marks.ts", r"^  (\\w+): \\(g"), drawn("AsOnTable.tsx", r"\\b(\\w+): (?:\\(n?\\) =>|patch\\()")
    assert used <= painted and len(on_table) > 10
    assert told == painted | on_table
'''))
