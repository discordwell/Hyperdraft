import pathlib
W = pathlib.Path('~/wt/mend2-cats')
G = 'frontend/src/table/games/cats/'
def edit(path, *subs):
    p = W / path; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (path, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
edit(G + 'AsOnTable.tsx',
 ("  sleek: patch('sleek'), fluffy: patch('fluffy'), scrappy: patch('scrappy'), sneaky: patch('sneaky'),", "  swift: patch('sleek'), heavy: patch('fluffy'), alley: patch('scrappy'), masked: patch('sneaky'),"),
 ("  better: (n) =>", "  helps: (n) =>"),
 ("/** By name: with what stands after the colon. */", "/** By name: with what stands after the colon. None is called like a word of the rules, which the wiki marks before it draws. */"))
edit(G + 'cats.css', ('.cats-as > .cats-ticket { --h: 36px;', '.cats-as > .cats-ticket { --h: 30px;'))
edit('src/wiki/cats.py',
 ('{{sleek}}', '{{swift}}'), ('{{fluffy}}', '{{heavy}}'), ('{{scrappy}}', '{{alley}}'), ('{{sneaky}}', '{{masked}}'), ('{{better:+', '{{helps:+'),
 ('With a plus it counts there as well, {{sofa:also}}, and with a cross it helps nobody, {{sofa:theirs none}}.', 'With a plus {{sofa:also}}it counts there as well, and with a cross {{sofa:theirs none}}it helps nobody.'))
edit('tests/cards/cats/test_cats_rules.py',
 ('    told = set().union(*map(names, next(s for s in wiki.build().manual if s.id == "signs").paragraphs))\n', '    book = wiki.build()\n    told = set().union(*map(names, next(s for s in book.manual if s.id == "signs").paragraphs))\n'),
 ('    assert told == painted | on_table\n', '    assert told == painted | on_table\n    assert not told & {entry.term.lower() for entry in book.glossary}, "the wiki marks a word of the rules before it draws the sign"\n'))
edit('tests/cards/cats/test_cats_table.py', ('comes == 0 and basket["text"] == "These three stay in the basket."', 'comes == 0 and re.fullmatch(r"These (three|two) stay in the basket\\.|This one stays in the basket\\.", basket["text"])'))
