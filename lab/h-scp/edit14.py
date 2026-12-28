from pathlib import Path
R = Path("~/wt/h-scp")
def put(path, a, b):
    p = R / path; s = p.read_text(); assert s.count(a) == 1, (path, s.count(a), a); p.write_text(s.replace(a, b))
G = "src/table/games/scp.py"
put(G, '''def staked(s: Any, heat: int,''', '''def closing(s: Any, place: int) -> dict[int, tuple[int, list[str]]]:
    """What each open door before this place costs to close and who makes it so, as the thieves come to them: each once those before it
    have been closed too. Two doors both said 0 where only the first of a turn is cheaper (2026-12-28)."""
    met = s.run is not None and s.run.place == place
    ahead, out = s.clone(), {}
    ahead.log, ahead.run = None, C.Run(place, s.cells[place].doors[:])
    for at, d in enumerate(ahead.run.path):
        if d in s.shut or met and at < s.run.at:
            continue
        out[d] = ahead.price(d, place), priced(ahead, d, place)
        ahead.run.at = at
        ahead.do(("close",))
    return out


def staked(s: Any, heat: int,''')
put(G, '''        def door(d: int, place: int) -> str:
''', '''        def door(d: int, place: int, costs: dict[int, tuple[int, list[str]]]) -> str:
''')
put(G, '''            ways = [s.toll(d, x, place) for x in s.breakers(d)]
            return show(d, shut=shut, strength=s.strength(d, place), bite=s.bite(d, place), cost=s.price(d, place), cost_by=priced(s, d, place),
''', '''            ways = [s.toll(d, x, place) for x in s.breakers(d)]
            cost, by = costs.get(d) or (s.price(d, place), priced(s, d, place))
            return show(d, shut=shut, strength=s.strength(d, place), bite=s.bite(d, place), cost=cost, cost_by=by,
''')
put(G, '''            at = s.cells[p]
            out: dict[str, Any] = {"place": f"cell/{p}", "corridor": f"door/{p}", "heat": at.heat,
                                   "doors": [door(d, p) for d in at.doors], "card": None}
''', '''            at, costs = s.cells[p], closing(s, p)
            out: dict[str, Any] = {"place": f"cell/{p}", "corridor": f"door/{p}", "heat": at.heat,
                                   "doors": [door(d, p, costs) for d in at.doors], "card": None}
''')
put("tests/table/test_scp_promises.py", '''# 24: "Close it -1" stood before a door Marshal Rane Cross then broke for nothing''', '''# 28: led by Warden Vela Cross, both doors before a cell said that they close for 0, and nobody could tell whether 2 money is enough for the two.
def test_doors_one_after_the_other_say_what_closing_them_all_takes():
    for boss in (d.boss for d in SITES):
        at = At("zero 0 vault guillotine zero", posts=boss.key).run(1)
        told = at.board("guards")["cards"]
        for key in ("vault", "guillotine"):
            before = at.s.money[GUARDS]
            assert told[f"k{at.id(key)}"]["cost"] == before - at.do("close").s.money[GUARDS], (boss.name, key)
            at.s.shut.discard(at.id(key))
            at.do("walk") if at.can("walk") else at.s.run and setattr(at.s.run, "at", at.s.run.at + 1)


# 24: "Close it -1" stood before a door Marshal Rane Cross then broke for nothing''')
