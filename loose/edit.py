import re
def sub(p, *prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:60]); s=s.replace(a,b)
    open(p,'w').write(s)
sub("tests/table/test_mtg_rules.py",("""        assert (side(match)["life"], len(side(match)["hand"]), side(match)["library"]) == (20, 7, 53)
""","""        assert (side(match)["life"], len(side(match)["hand"]), side(match)["library"]) == (20, 7, 53)
        assert match.board()["active"] == ("you", "foe")[first], "who begins is seen before the first hand is kept (it always said you, 2026-12-23)"
"""))
sub("tests/table/test_mtg.py",("""    assert match.board()["active"] == "you" and "cast" in [s.kind for s in match.steps], "their whole turn went by with nothing to ask"
""","""    assert match.board()["active"] == "you" and "cast" in [s.kind for s in match.steps], "their whole turn went by with nothing to ask"
    match = after({"board": ["Mountain"], "hand": ["Shock"]}, {"board": ["Forest"]}, "Go on", active="foe")
    assert (match.board()["active"], match.board()["step"]) == ("foe", "end"), "and once more before their turn is over"
"""),("""        assert [(board[who]["exile"], board[who]["exile_face_down"]) for who in ("you", "foe")] == [([], 3), ([], 6)]
""","""        assert [(board[who]["exile"], board[who]["exile_face_down"]) for who in ("you", "foe")] == [([], 3), ([], 6)]
    assert not any(name in s.label for s in match.steps for name in ("Swamp", "Shock", "Mountain")), "the record named them (2026-12-22)"
"""))
sub("tests/table/test_mtg_cards.py",("""    match = after({"board": swamps, **annex}, {}, "Cast Ritual Chamber")
    assert names(match, "you", "creatures") == ["Demon"] and not any("Unlock Ritual Chamber" in l for l in labels(match))
""","""    match = after({"board": swamps * 2, **annex}, {}, "Cast Ritual Chamber")
    assert names(match, "you", "creatures") == ["Demon"] and not any("Unlock Ritual Chamber" in l for l in labels(match)), "though there is mana for it"
"""),("""    assert side(match)["life"] == 20 and names(match, "foe", "graveyard") == ["Hired Claw", "Shock"]
""","""    assert side(match)["life"] == 20 and names(match, "foe", "graveyard") == ["Hired Claw", "Shock"]
    match = after({"board": ["Island"] * 5 + ["Mountain", "Plains"], "hand": ["Jeskai Revelation"]}, {"board": ["Mountain", "Hired Claw"], "hand": ["Shock"]},
                  "Cast Jeskai Revelation on their Hired Claw and their Hired Claw", bot=lambda: Passer(["Cast Shock on their Hired Claw"]))
    assert (side(match)["life"], side(match)["hand_size"], side(match)["creatures"]) == (20, 0, [])
"""),("""    do(match, "Cast Nature's Rhythm with X = 7")
""","""    do(match, "Cast Nature's Rhythm with X = 7")
    assert side(after({"board": ["Llanowar Elves"] + ["Badgermole Cub"] * 2, "hand": ["Bear Cub"]}, {}, "Tap Llanowar Elves"))["pool"] == {"G": 3}, "and by hand"
"""))
sub("tests/draft/test_table.py",("""# Reported 2026-12-24 (in Magic, whose steps the draft shares): what a spell""","""# 2026-12-23: Mana Leak could not be laid on their spell, which lies on the table as its card; and an ability did not say whom it is aimed at.
def test_what_waits_can_be_aimed_at_and_says_what_it_is_aimed_at():
    s = Scene(hand=["Mana Leak"], mine=["Kor Skyfisher"], theirs=["Goblin Bombardment", "Mogg Fanatic"], their_hand=["Soul Warden"], their_lands=1, colours="U")
    t, told = Table(lands(s, "Plains").their_turn()), []
    assert they(t, "cast", "Soul Warden") == "stack"
    assert [list(a.targets) for a in t.moves().values() if a.source == t.named("Mana Leak")] == [[t.board["stack"][0]["id"]]]
    t.do('["pass"]')
    t.game.g.witness = lambda kind, source, facts: told.append(view.happening(t.game, 0, kind, source, facts, t.board).label) if kind == "act" else None
    they(t, "act", "Goblin Bombardment", "Kor Skyfisher")
    D.apply(t.game.g, ("pick", t.named("Mogg Fanatic")))
    assert told == ["Goblin Bombardment: use its ability → your Kor Skyfisher"]


def test_a_creature_that_will_not_stand_up_again_says_so():     # Glorybringer, 2026-12-23
    t = Table(Scene(mine=["Glorybringer"], theirs=["Vorstclaw"], colours="R").attack("Glorybringer").pick("Vorstclaw"))
    assert "stays tapped" in t.board["cards"][t.named("Glorybringer")]["keywords"]


# Reported 2026-12-24 (in Magic, whose steps the draft shares): what a spell"""))
sub("tests/draft/test_cards.py",("""# ---------------------------------------------------------------- the same reading: where""","""def test_an_ability_costs_what_its_card_prints():
    for name in NAMES:
        text = D.card_named(name).text
        for act in D.card_named(name).acts:
            cost = words_of(act.cost) if act.cost.value else ""
            assert re.search(rf"^{re.escape(cost)}[^{{\\n]*(\\{{T\\}}[^:\\n]*)?:" if cost else r"^[^{\\n]*(\\{T\\}[^:\\n]*)?:", text, re.M) or cost and f" {cost}" in text, (name, cost)


# ---------------------------------------------------------------- the same reading: where"""),("import random\n","import random\nimport re\n"),
("from tests.draft.scene import","from src.table.games._draft_board import words_of\nfrom tests.draft.scene import"))
