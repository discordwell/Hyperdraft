"""The test of the first Pokémon against the old rule: it must fail."""
import sys

sys.path.insert(0, "~/wt/h-pokemon")
import tests.table.test_pokemon_promises as t  # noqa: E402

game = type(t.GAME)
new = game.only


def old(g):
    a = g.asked
    if a is not None and a.kind == "opening":
        answers = t.C.moves(g)
        return answers[0] if len(answers) == 1 else None
    return new(g)


t.test_the_first_pokemon_is_laid_down_by_who_plays()
print("new rule: passes")
game.only = staticmethod(old)
try:
    t.test_the_first_pokemon_is_laid_down_by_who_plays()
    print("old rule: passes, so the test is worth nothing")
except AssertionError:
    print("old rule: fails, as it should")
