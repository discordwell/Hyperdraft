from pathlib import Path
root = Path("~/wt/h-pokemon")
def sub(path, *pairs):
    p = root / path; s = p.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (path, s.count(old), old[:80])
        s = s.replace(old, new)
    p.write_text(s)
G = "frontend/src/table/games/pokemon/"
sub("src/table/games/pokemon.py", ("""        if m.id in down(g):
            cards[m.id]["fallen"] = True
""", """        if whose == me == g.mover and ability is not None and ability.use is not None and (
                why := C.why_ability(g, me, m) or ("Nothing to use it on" if ability.aims is not None and not ability.aims(g, me, m) else None)):
            cards[m.id]["ability_not"] = why  # while a question is open too, when no move says it
        if m.id in down(g):
            cards[m.id]["fallen"] = True
"""))
sub(G + "types.ts", ("""  /** Who takes its Ability away. */
""", """  /** Yours, in your turn: why its Ability cannot be used now. */
  ability_not?: string;
  /** Who takes its Ability away. */
"""))
sub(G + "Mon.tsx",
    ("says = abilitySays(card, move?.why_not), name", "not = move ? move.why_not : card.ability_not, says = abilitySays(card, not), name"),
    ("'data-off': card.ability_silenced || move?.why_not || card.ability_used ? '' : undefined, 'data-doing'", "'data-off': card.ability_silenced || not || card.ability_used ? '' : undefined, 'data-doing'"))
sub("tests/table/test_pokemon_promises.py", ("""def test_every_question_that_takes_cards_shows_them_and_takes_them():""", """def test_an_ability_that_is_over_stays_so_while_a_question_is_open():
    \"\"\"27 December: Squawk and Seize is for the first turn, and stood there as if it could be used whenever another card asked something.\"\"\"
    g = position(["Squawkabilly ex"], ["Miraidon ex"], hand=["Nest Ball"], deck=["Fezandipiti ex", "Iono"])
    front = g.seats[0].active.id
    before = GAME.board(g, SEATS[0])["cards"][front].get("ability_not")
    C.make(g, ("play", g.seats[0].hand[0]))
    assert g.asked is not None and before and GAME.board(g, SEATS[0])["cards"][front].get("ability_not") == before


def test_every_question_that_takes_cards_shows_them_and_takes_them():"""))
