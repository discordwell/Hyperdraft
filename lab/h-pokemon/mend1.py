from pathlib import Path
root = Path("~/wt/h-pokemon")
p = root / "src/table/games/pokemon.py"
s = p.read_text()
old = """        answers = C.moves(g)
        if len(answers) == 1 or a.then is C._pick_more and must_all_go(a):"""
new = """        answers = C.moves(g)
        if g.phase == "setup" and g.seats[a.seat].bench:
            return None  # whoever was laid on the Bench can still be taken back, and "Ready" begins the match
        if len(answers) == 1 or a.then is C._pick_more and must_all_go(a):"""
assert s.count(old) == 1
p.write_text(s.replace(old, new))
t = root / "tests/table/test_pokemon_promises.py"
s = t.read_text()
old = """def test_every_question_that_takes_cards_shows_them_and_takes_them():"""
new = '''def test_the_last_basic_on_the_bench_does_not_begin_the_match():
    """27 December, two of three new players: with the last Basic Pokemon of the hand on the Bench the match began by itself. Nothing could be taken
    back, and where "Ready" had stood one of them pressed "End turn" and lost the first turn."""
    waited = 0
    for seed in range(12):
        match = Match("m", Setup("pokemon", ("Miraidon", "Dragapult"), 0, "regular", seed))
        while match.board()["phase"] == "setup" and (match.foe_step() or [a.id for a in match.legal()] != ["stop"]):
            if match.legal():
                match.act(match.legal()[0].id)
        if match.board()["phase"] == "setup":
            assert match.undo() is None and len(match.legal()) > 1
            waited += 1
    assert waited


def test_every_question_that_takes_cards_shows_them_and_takes_them():'''
assert s.count(old) == 1
t.write_text(s.replace(old, new))
