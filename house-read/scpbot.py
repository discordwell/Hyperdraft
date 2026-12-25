P=["tests/table/test_scp_bots.py"]
B="src/ai/scp/bot.py"; W="src/ai/scp/win.py"; A="src/ai/scp/port.py"; Q="src/ai/scp/quick.py"
F=[
("win",B,"if win is not None:\n                return win","if False:\n                return win",P),
("stay",B,"left = staying(s, seat, left, sure)","pass",P),
("order-alarm",Q,"XX","",P),
("few",B,"FEWEST = 240","FEWEST = 0",P),
("first",B,"FIRST if began < AT_ONCE or self.did in BRIEF else NEXT","NEXT",P),
("noclock",B,"            budget = replace(budget, seconds=min(budget.seconds, FIRST if began < AT_ONCE or self.did in BRIEF else NEXT))","            pass",P),
("store",B,"store=1.0, last=2.0","last=2.0",P),
("last",B,"store=1.0, last=2.0","store=1.0",P),
("heeds",B,"last=2.0, heeds=True","last=2.0",P),
("shown",A,"s.unplaced() if \"shown\" in thief else set()","set()",P),
("path",A,"        s.run.path = [was.get(d, d) for d in s.run.path]\n","",P),
("needless-heat",B,"        return _heat_is_lost(s, m[1])\n","        return False\n",P),
("needless-crew",B,"    return card.kind == CREW and _adds_nothing(s, m[1])","    return False",P),
("needless-run",B,"        return _leads_nowhere(s, m[1])","        return False",P),
("needless-fire",B,"return place != OFFICE and s.cells[place].card < 0 and (","return False and (",P),
("ocean",Q,"CARRY = 3","CARRY = 0",P),
("care",B,"1.0, care=.2)","1.0)",P),
("spend",B,"whole=.65, spend=.04","whole=.65",P),
("whole",B,"whole=.65, spend=.04","spend=.04",P),
("end-early",B,'if m[0] == "end" and s.acts > 0:','if False:',P),
]
