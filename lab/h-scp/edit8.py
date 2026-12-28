from pathlib import Path
t = Path("~/wt/h-scp/tests/table/test_scp_promises.py")
s = t.read_text()
a = '''        guards, thieves = PAIRS[seed * 5 % 16]
        match, rng = Match("0" * 16, Setup("scp", (thieves, guards), 0, "regular", seed)), random.Random(seed)
        while match.ended is None:
            if match.now.mover != "thieves":
                match.act(PORT.action(match.now.game.site, quick.pick(match.now.game.site, rng)).id, match.now.mover)
                continue
'''
b = '''        match, rng = Match("0" * 16, Setup("scp", PAIRS[seed * 5 % 16], 1, "regular", seed)), random.Random(seed)
        match.bots = {}
        while match.ended is None:
            if match.now.mover == "guards":
                s = match.now.game.site
                match.act(PORT.action(s, quick.pick(s, rng)).id, "guards")
                continue
'''
assert s.count(a) == 1
t.write_text(s.replace(a, b))
