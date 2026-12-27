p='~/wt/scp/src/ai/scp/quick.py'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
sub('''def inside(s: Site,''','''def warms(s: Site, door: int, place: int, move: Optional[tuple]) -> int:
    """The heat this way past a closed door puts on what lies behind it: a lie there burns that much more."""
    return s.bite(door, place) if move == ("take",) and s.cards[door].door == ALARM else 0


def inside(s: Site,''')
sub('''    money = cards = 0
    ok = 1.0''','''    money = cards = hot = 0
    ok = 1.0''')
sub('''            k, _m, n, burn = way_cost(s, d, place, p, chance)
            if k >= 60:
                return -9.0
            cost += k
''','''            k, m, n, burn = way_cost(s, d, place, p, chance)
            if k >= 60:
                return -9.0
            warm = warms(s, d, place, m)
            hot += warm
            cost += k - warm * p["card"] * (1 - chance)  # ``inside`` counts what the heat burns
''')
sub("v = inside(s, place, p, chance, worth, cards, 0, called) - cost","v = inside(s, place, p, chance, worth, cards, hot, called) - cost")
sub('''    rest = 0.0
    for d in run.path[run.at + 1:]:
        if d in s.shut:
            rest += min(8.0, way_cost(s, d, run.place, p, chance)[0])
''','''    hot = warms(s, door, run.place, move)
    rest = 0.0
    for d in run.path[run.at + 1:]:
        if d in s.shut:
            k, m, _n, _b = way_cost(s, d, run.place, p, chance)
            rest += min(8.0, k)
            hot += warms(s, d, run.place, m)
    rest -= hot * p["card"] * (1 - chance)  # ``inside`` counts what the heat burns
''')
sub("v = inside(s, run.place, p, chance, pooled[1], burn, run.heat, run.called) - cost - rest + .8","v = inside(s, run.place, p, chance, pooled[1], burn, run.heat + hot, run.called) - cost - rest + .8")
open(p,'w').write(s)
