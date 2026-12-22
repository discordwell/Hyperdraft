p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''        shots += [(c.power + leaders + side.shots * (1 + doctrine), "pack" in c.keys) for c in cards if "quick" in c.keys]
''','''        for c in cards:
            if "quick" in c.keys:
                shots += [(c.power + leaders + side.shots * (1 + doctrine), "pack" in c.keys)] * (1 + admirals - int(c.name == "Wolf Admiral"))
''')
r('''    loads = hand.count("Quick Reload") + blow
''','''    loads, admirals = hand.count("Quick Reload") + blow, hand.count("Wolf Admiral")
''')
r('''        times = hand.count("Wolf Admiral") + int(boat.loaded)''','''        times = admirals + int(boat.loaded)''')
open(p,'w').write(s)
p='tests/table/test_depths.py'; s=open(p).read()
r("    for _ in range(25):\n        s = C.new_sea((FLEETS[deck], FLEETS[rng","    for _ in range(200):\n        s = C.new_sea((FLEETS[deck], FLEETS[rng")
open(p,'w').write(s)
