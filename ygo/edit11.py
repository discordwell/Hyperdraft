import re
p='src/engine/yugioh_core.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
r('''    if "guess" in d.rules and not d.flag("guessed", seat):''','''    if not d.flag("guessed", seat):''')
r(''', "silent", "rules")''',''', "silent")''')
r('''n.log, n.shown, n.mover, n.plain, n.silent, n.rules = None, False, self.mover, self.plain, self.silent, self.rules''','''n.log, n.shown, n.mover, n.plain, n.silent = None, False, self.mover, self.plain, self.silent''')
r('''d.over, d.known, d.log, d.shown, d.plain, d.rules = None, frozenset(), [], False, False, ()''','''d.over, d.known, d.log, d.shown, d.plain = None, frozenset(), [], False, False''')
open(p,'w').write(s)
p='src/table/games/yugioh.py'; s=open(p).read()
r('''"summoned": d.summoned and s == d.active, ''','''"summoned": d.summoned and s == d.active, "guessed": d.flag("guessed", s), ''')
r('''           + (", cannot be hurt in battle''','''           + (", has guessed this turn" if side.get("guessed") is True else "")
           + (", cannot be hurt in battle''')
open(p,'w').write(s)
p='tests/test_yugioh_core_rules.py'; s=open(p).read()
s+='''

def test_a_guess_at_a_face_down_card():
    """Right: the card is destroyed. Wrong: it stays, still hidden, and the guess costs 1000. Once a turn."""
    s = Scene(their_backs=["Mirror Force", "Trade-In"])
    assert {m[2][0] for m in s.moves("guess", "their Mirror Force")} == {"attack", "summon", "neither"}
    s.do("guess", "their Mirror Force", "summon")
    assert s.at("their Mirror Force") == "their field" and "their Mirror Force" not in s.d.known and s.life == (7000, 8000)
    assert not s.moves("guess")
    s = Scene(their_backs=["Mirror Force", "Trade-In"]).do("guess", "their Trade-In", "neither")
    assert s.at("their Trade-In") == "grave" and s.life == (8000, 8000)
    s = Scene(their_backs=["Ring of Destruction"]).do("guess", "their Ring of Destruction", "summon")  # it answers both
    assert s.at("their Ring of Destruction") == "grave"
'''
open(p,'w').write(s)
p='/tmp/y3.py'; s=open(p).read()
s=s.replace("d.rules=tuple(r for r in rules if isinstance(r,str));","\n    if hasattr(d,'rules'): d.rules=tuple(r for r in rules if isinstance(r,str))\n    ")
open(p,'w').write(s)
