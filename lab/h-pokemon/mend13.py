"""P14: cards alike of which several can be taken lie as one fan with one count, which goes down as they are ticked. W16: the first Pokémon is asked for, even if only one can be it."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


ASKED = "frontend/src/table/games/pokemon/Asked.tsx"
CSS = "frontend/src/table/games/pokemon/pokemon.css"
PY = "src/table/games/pokemon.py"

swap(ASKED, """  /** Of cards alike in the pile, as many lie side by side as can be taken, and the last of them stands for the rest. */
  const heap = (id: string) => (ask.looked_at.length ? 1 : (card(id)!.copies_here ?? 1) - Object.values(of ?? {}).reduce((n, alike) => (!alike.includes(id) ? n : alike[alike.length - 1] === id ? alike.length - 1 : Infinity), 0));
""", """  /** Of cards alike in the pile, as many lie in a fan as can be taken. What is left of them in the pile is counted once, on the last that is not taken. */
  const alike = (id: string) => Object.values(of ?? {}).find((all) => all.includes(id)) ?? [id];
  const heap = (id: string) => {
    const left = alike(id).filter((one) => !has(one));
    return ask.looked_at.length || left[left.length - 1] !== id ? 1 : (card(id)!.copies_here ?? 1) - alike(id).length + left.length;
  };
""")
swap(ASKED, """data-other={k && !i ? '' : undefined} data-chosen""",
     """data-other={k && !i ? '' : undefined} data-fan={alike(id).length > 1 ? (alike(id)[0] === id ? 'first' : 'next') : undefined} data-chosen""")
swap(CSS, """.pk-spread-card[data-no] { filter: saturate(.4) brightness(.6); }
""", """.pk-spread-card[data-no] { filter: saturate(.4) brightness(.6); }
.pk-spread-card[data-fan]:not([data-read]) { z-index: auto; } /* the mark and the count are at the left, and the next one lies over the right */
@media (min-width: 701px) { .pk-spread[data-rows='1'] .pk-spread-card[data-fan=next] { margin-left: calc(-.34 * var(--card) * var(--u)); } }
@media (max-width: 700px) { .pk-spread[data-n=few] .pk-spread-card[data-fan=next] { margin-left: -34px; } }
""")
swap(PY, """        if g.phase == "setup" and g.seats[a.seat].bench:
""", """        if a.kind == "opening":
            return None  # your first Pokémon is laid down by you: who had one Basic found it in front already (2026-12-28)
        if g.phase == "setup" and g.seats[a.seat].bench:
""")
swap("tests/table/test_pokemon_promises.py", """def test_an_ability_that_is_over_stays_so_while_a_question_is_open():
""", """def test_the_first_pokemon_is_laid_down_by_who_plays():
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


def test_an_ability_that_is_over_stays_so_while_a_question_is_open():
""")
print("done")
