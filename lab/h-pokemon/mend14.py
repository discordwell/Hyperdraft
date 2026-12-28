"""W16, the whole of it: nothing of the setting up is answered for who plays, neither the first Pokémon nor "Ready"."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


PY = "src/table/games/pokemon.py"
TEST = "tests/table/test_pokemon_promises.py"
swap(PY, """        if a.kind == "opening":
            return None  # your first Pokémon is laid down by you: who had one Basic found it in front already (2026-12-28)
        if g.phase == "setup" and g.seats[a.seat].bench:
            return None  # whoever was laid on the Bench can still be taken back, and "Ready" begins the match
""", """        if g.phase == "setup":
            return None  # who had one Basic found it in front and the match begun (2026-12-28): you lay it down, can take it back, and "Ready" begins the match
""")
swap(TEST, """def test_the_first_pokemon_is_laid_down_by_who_plays():
    \"\"\"28 December, a new player with one Basic in the hand: "Go first" was pressed, and the Pokemon lay in front and it was turn 1.\"\"\"
    alone = 0
    for seed in range(40):
        for g, me in played(("Dragapult", "Miraidon"), seed):
            if g.phase != "setup":
                break
            if g.asked is not None and g.asked.kind == "opening":
                assert GAME.only(g) is None
                alone += len(C.moves(g)) == 1
    assert alone
""", """def test_nothing_of_the_setting_up_is_done_for_who_plays():
    \"\"\"28 December, a new player with one Basic in the hand: "Go first" was pressed, and the Pokemon lay in front and it was turn 1.\"\"\"
    alone = Counter()
    for seed in range(40):
        for g, me in played(("Dragapult", "Miraidon"), seed):
            if g.phase != "setup":
                break
            if g.asked is not None:
                assert GAME.only(g) is None
                alone[g.asked.kind] += len(C.moves(g)) == 1
    assert alone["opening"] and alone["opening_bench"]
""")
swap(TEST, """            assert match.undo() is None and len(match.legal()) > 1
""", """            assert match.undo() is None and match.legal()[0].id != "stop"
""")
print("done")
