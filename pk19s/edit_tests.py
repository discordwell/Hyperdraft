d='~/wt/pokemon/'
def sub(p,*pairs):
    s=open(d+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(d+p,'w').write(s)
sub('tests/table/test_pokemon_questions.py',
('''            if not lay or "of" not in lay:
                continue
''','''            if not lay or "of" not in lay or lay.get("counted"):
                continue
'''),
('''@pytest.mark.parametrize("attack,asks", [("Hail Blade"''','''def test_every_question_that_takes_cards_shows_them():
    """"2 Miraidon ex / 1 Miraidon ex / None" stood as words over both Actives, and the Energy of Electric Generator on a sheet of its own (critic-14a,
    2026-12-24): whatever cards an answer takes or lays, the page is told which they are and where they lie, and how many can be taken at once."""
    counted, laid = set(), set()
    for seed in range(8):
        for g, me in played(seed):
            board = GAME.board(g, SEATS[me])
            asked, ask, lay = g.asked, board["ask"], board["ask"]["lay"] or {}
            if asked.kind == "attach":
                many = len([m for m in C.moves(g) if m[0] == "pick"])
                assert lay["cards"] and all(board["cards"][c]["kind"] == "Energy" for c in lay["cards"]) and lay["many"] <= len(lay["cards"]) and many, (seed, asked.source)
                laid.add(asked.source)
            elif asked.then is C._so_many:
                (first, alike), = lay["of"].items()
                assert ask["where"] in ("deck", "discard", "hand") and lay["counted"] and ask["options"] == [first], (seed, asked.source)
                assert len({board["cards"][c]["name"] for c in alike}) == 1 and lay["many"] == len(alike)
                takes = {m[1] for m in C.moves(g) if m[0] == "pick"}
                assert {str(n) for n in range(max(1, lay["least"]), lay["many"] + 1)} <= {str(t) for t in takes}
                counted.add(asked.source)
            elif ask["where"] == "words":
                assert not any(str(o).isdigit() for o in asked.options), (seed, asked.source, asked.words)
    assert counted and laid, (counted, laid)


@pytest.mark.parametrize("attack,asks", [("Hail Blade"'''),
)
