p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b):
    global s
    assert a in s, a; s=s.replace(a,b)
r('''        dives = min(order + int(moving), card.floor - min(depths))
        total += dives * (force.count("Crush-Depth Doctrine") + (3 + 3 * force.count("Twin Screws") if card.name == "Black Demon" else 0))
''','''        total += min(order + int(moving), card.floor - min(depths)) * (crush + (demon if card.name == "Black Demon" else 0))
''')
r('''    total = force.count("Black Sea Doctrine") * (len(boats) + len([c for c in cards if c.kind == BOAT]))
''','''    crush, demon = force.count("Crush-Depth Doctrine"), 3 + 3 * force.count("Twin Screws")  # what a dive does
    launched = len([c for c in cards if c.kind == BOAT])
    total = force.count("Black Sea Doctrine") * (len(boats) + launched) + order * (crush * launched + demon * hand.count("Black Demon"))
''')
open(p,'w').write(s)
