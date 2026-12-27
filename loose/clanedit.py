import re
p='src/wiki/about/clankers.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r('"magnet against foundryman who gets the part",','"magnet against foundryman who gets the part", "who gets the part, the magnet or foundryman",')
r('"cipher rotor block",','"cipher rotor block", "the magnet when i block", "the magnet when i attack",')
r('"too many small robots",','"too many small robots", "a crowd of small ones",')
r('"how do i keep my gun",','"how do i keep my gun", "they take my parts every turn what can i do", "how do i stop them from taking my parts",')
r('"new robot or more parts on the one i ','"is it bad to have only one robot", "is one robot enough", "new robot or more parts on the one i ')
r('    ("#attack", "I am behind. How do I come back?",','    ("#robots", "Which robot should carry my parts?", "One with many mounts that you can protect: [Smelter Frame] grows with every part, [Carbon-Steel Drudge] and [Bastion Frame] have room for four, and on the Drudge what comes off returns to your hand. Small ones with one mount take a drone or a cheap saw at most.", "which robot do i put the guns on", "where do i put my best gun", "what robot is good for parts"),\n'
  '    ("#turn", "What do I do with compute that is left over?", "Weld something out of the yard for 1, best after your attack, when what you knocked off lies there. Or build a drone alone. What you do not spend is gone when the turn ends.", "what do i do with spare compute", "one compute left", "i have compute left"),\n'
  '    ("#turn", "What do I play in the first turn?", "A robot, for it rests this turn anyway and blocks in theirs. With Mirth [Mass-Production Line], one small robot more every turn. With Forge or Bulwark a cheap one that takes parts later: [Carbon-Steel Drudge] or [Embankment]. With Ethos [Heuristic Sentry] or [Bulwark Frame].", "which robot is best for the first turn", "what do i build first", "best start"),\n'
  '    ("#attack", "I am behind. How do I come back?",')
r('"i am losing what do i do",','"i am losing what do i do", "i am losing what now",')
m=re.search(r'^ADVICE[^\n]*= \(\n',s,re.M)
s=s[:m.start()]+'''# What is one card's twice over: made for every card that has something to add up.
def _twice(name: str) -> Row:
    said = "Yes, each does what it says." if name in SUM else "No. One does it, and the second adds nothing."
    return (name, f"Do two {name} add up?", said, f"is a second {name} worth it", f"two {name}", f"do both {name} count", f"can i stack {name}")


'''+s[m.start():]
r('''    for name in WHEN:
        yield _when(name)
''','''    for name in WHEN:
        yield _when(name)
    for name in (*SUM, *ONCE):
        yield _twice(name)
''')
new='''    ("#robots", "Which parts need two mounts?", f"{listed(TWO)}. All others take one, and [Vault Bracer] none.", "which guns take two slots", "guns for two places", "big guns"),
    ("#robots", "Can I weld something on their robot?", "Only [Containment Lattice], which holds it. All other parts go on your own robots.", "can i weld on their robot", "put a part on their robot"),
    ("#robots", "Can a drone block?", "Yes, when it stands alone and is ready. While it rides on a robot, that robot blocks.", "does a drone block", "can drones defend"),
    ("#robots", "Why does this card cost less now?", "Something makes it cheaper. A program: with Ethos each one you ran this turn. A part: with Forge the third and later ones on a robot, and [Ironclad Foreman]. [Salvager-7] makes the yard free. [Tungsten Walker] gets cheaper with the yard and [Endurance Frame] with the programs of the match. [Vault Chassis] of theirs makes programs dearer.", "why is this card cheaper now", "why did the price change", "the price went down", "why does it cost more now"),
    ("#hits", "Which cards hit all robots?", f"{listed(HIT_ALL)}. The first two hit every robot of theirs once, the sprinkler whoever attacks you. [Burnout Protocol] takes the parts off everybody.", "cards that hit everybody", "hit all robots at once"),
    ("#attack", "Can I take an attack back?", "Until you press Attack, yes: drag the robot back to your side. After that the other side chooses its blocks, and it is done.", "can i cancel an attack", "undo an attack", "i sent the wrong robot"),
    ("#end", "What if both workshops fall at once?", "Then nobody wins: it is a draw.", "both at zero", "can it be a draw", "what happens if both workshops hit zero"),
'''
m=re.search(r'^RULES[^\n]*= \(\n',s,re.M); s=s[:m.end()]+new+s[m.end():]
r('HIT_ALL = (','TWO = ("Forge-Cannon", "Apex Coilgun")  # take two mounts\nHIT_ALL = (')
open(p,'w').write(s)
p='src/wiki/clankers.py'; s=open(p).read()
r('''("What happens to the parts of a robot that breaks from inside?", "They fall into the yard too."),''','''("What happens to the parts of a robot that breaks from inside?", "They fall into the yard too, and so does a drone that rode on it.",
         "what happens to the drone when the robot under it breaks", "my robot broke where are its parts"),''')
open(p,'w').write(s)
p='src/wiki/hints/clankers.json'; s=open(p).read()
r('''    "block or let them through"
''','''    "block or let them through",
    "should i block with my best robot",
    "which robot do i block with"
''')
open(p,'w').write(s)
p='tests/wiki/about/test_about_clankers.py'; s=open(p).read()
i=s.index("def test_every_rule_is_played")
s=s[:i]+'''@plays("clankers", "Which parts need two mounts?", "Can I weld something on their robot?", "Can a drone block?", "Why does this card cost less now?", "Which cards hit all robots?", "Can I take an attack back?", "What if both workshops fall at once?")
def test_the_general_ones():
    sizes = {n: {c.name for c in SERVED if c.kind in PARTS and c.size == n} for n in (0, 2)}
    assert sizes == {0: {"Vault Bracer"}, 2: set(TWO)}
    for part in (c for c in SERVED if c.kind in PARTS):
        at = At("Bastion Frame", theirs=("Bastion Frame",), hand=part.name)
        assert {m[2] for m in C.moves(at.s) if m[0] == "weld"} == {(at.theirs if part.name == "Containment Lattice" else at.mine)[0].id}
        if part.drone:
            ride = At("Bastion Frame", theirs=(part.name, f"Sparkbot: {part.name}"))
            ride.attack_only(ride.mine[0])
            assert {m[1] for m in C.moves(ride.s) if m[0] == "block"} == {r.id for r in ride.theirs}
    changed = {c.name for c in SERVED if {"price", "prices", "their_prices"} & set(c.on)}
    assert changed == {"ETHOS-7", "FORGE-Δ", "Ironclad Foreman", "Salvager-7", "Tungsten Walker", "Endurance Frame", "Vault Chassis"}
    at = At("Bastion Frame")
    at.do(("send", at.mine[0].id), ("back", at.mine[0].id))
    assert ("send", at.mine[0].id) in C.moves(at.s) and at.mine[0].ready
    at.do(("send", at.mine[0].id), ("fight",))
    assert not any(m[0] == "back" for m in C.moves(at.s))
    for seat in at.s.seats:
        seat.life = 0
    C.settle(at.s)
    assert at.s.phase == "over" and at.s.winner is None


'''+s[i:]
s=s.replace('''    def end(self) -> "At":''','''    def attack_only(self, *robots: C.Robot) -> "At":
        """These attack, and the other side has yet to say who stands in the way."""
        return self.do(*(("send", r.id) for r in robots), ("fight",))

    def end(self) -> "At":''',1)
s=s.replace("SUM,","SUM, TWO,",1) if "SUM," in s.split("def ")[0] else s
open(p,'w').write(s)
