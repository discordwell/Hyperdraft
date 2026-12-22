p="~/wt/printed-mtg-2/tests/table/test_mtg.py"
s=open(p).read()
at='''    do(match, "Cast Three Steps Ahead on your Hired Claw")
    assert match.steps[-1].label == "Three Steps Ahead: you make Hired Claw"


'''
assert s.count(at)==1
new=at+'''def test_a_spell_whose_targets_are_all_gone_does_nothing_at_all():
    """Lightning Helix still gave three life, Jeskai Revelation its cards, its Monks and its life (as-printed, 2026-12-22)."""
    match = table({"board": ["Mountain", "Plains"], "hand": ["Lightning Helix"]}, {"board": ["Island", "Hired Claw"], "hand": ["Boomerang Basics", "Into the Flood Maw"]},
                  bot=lambda: Passer(["Cast Into the Flood Maw on your Hired Claw"]))
    do(match, "Cast Lightning Helix on their Hired Claw")
    assert match.steps[-1].label == "Lightning Helix: nothing left to aim at"
    assert match.board()["you"]["life"] == 20


def test_what_jeskai_revelation_returns_takes_no_damage_in_the_hand():
    match = table({"board": ["Island", "Mountain", "Plains"] * 3, "hand": ["Jeskai Revelation"]}, {"board": ["Demon Wall"]})
    do(match, "Cast Jeskai Revelation")
    while match.board()["ask"]["kind"] != "main":
        do(match, next(m.label for m in match.legal(0) if not m.disabled_reason and ("Demon Wall" in m.label or m.id.startswith("go"))))
    state = match.game.state
    held = [o for o in state.objects.values() if o.name == "Demon Wall"]
    assert [(o.zone.name, o.state.damage) for o in held] == [("HAND", 0)]


'''
open(p,"w").write(s.replace(at,new))
