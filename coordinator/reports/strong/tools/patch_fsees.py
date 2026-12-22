import pathlib
p=pathlib.Path('src/ai/finance/search.py'); s=p.read_text()
a='    me, foe = f.seats[seat], f.seats[1 - seat]\n    own = sorted('; assert s.count(a)==1
s=s.replace(a,'    if SEES[0]:\n        return\n'+a).replace('STEP = 0.004','SEES: list[bool] = [False]\nSTEP = 0.004',1); p.write_text(s)
