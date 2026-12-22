p='src/engine/yugioh_core.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
r('''        out += [("guess", b.id, (what,)) for b in d.back[1 - seat] if b is not None and not b.up and b.id not in d.known
                for what in GUESSES]
''','''        out += [("guess", b.id, (what,)) for b in d.back[1 - seat] if b is not None and not b.up and b.id not in d.known
                and any(kind in GUESSES for kind, _ in b.seen) for what in GUESSES]
''')
r('''    """Say what a face-down card of theirs answers. Right: it is destroyed. Wrong: it stays hidden, and you pay."""''','''    """Say what a face-down card of theirs answers, one that has let an attack or a summon pass. Right: it is destroyed.
    Wrong: it stays hidden, and you pay."""''')
open(p,'w').write(s)
p='tests/test_yugioh_core_rules.py'; s=open(p).read()
a=s.index("def test_a_guess_at_a_face_down_card"); s=s[:a]+'''def test_a_guess_at_a_card_that_let_something_pass():
    """Right: the card is destroyed. Wrong: it stays, still hidden, and the guess costs 1000. Once a turn."""
    def watched(*backs: str) -> Scene:
        s = Scene(mine=["Luster Dragon", "Spear Dragon"], theirs=["Sangan"], their_backs=backs)
        assert not s.moves("guess")  # it has seen nothing yet
        s.do("attack", "Luster Dragon", "their Sangan")
        return s.let() if s.asked == (1, "respond") else s

    s = watched("Mirror Force", "Trade-In")
    assert {m[2][0] for m in s.moves("guess", "their Mirror Force")} == {"attack", "summon", "neither"}
    s.do("guess", "their Mirror Force", "summon")
    assert s.at("their Mirror Force") == "their field" and "their Mirror Force" not in s.d.known and s.life[0] == 8000 - Y.GUESS_COST
    assert not s.moves("guess") and s.can("attack", "Spear Dragon")  # the battle goes on
    s = watched("Mirror Force").do("guess", "their Mirror Force", "attack")
    assert s.at("their Mirror Force") == "grave" and s.life[0] == 8000
    s = watched("Trade-In", "Mirror Force").do("guess", "their Trade-In", "neither")
    assert s.at("their Trade-In") == "grave"
    s = watched("Ring of Destruction").do("guess", "their Ring of Destruction", "summon")  # it answers both
    assert s.at("their Ring of Destruction") == "grave"
'''
open(p,'w').write(s)
