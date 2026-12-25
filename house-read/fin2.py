P=["tests/table/test_finance_bots.py","tests/table/test_finance_promises.py","tests/table/test_finance_rules.py"]
M="src/ai/finance/mind.py"; S="src/ai/finance/search.py"; FL="src/cards/finance/floor.py"
F=[("circle",S,"seen = {look(start, seat), *been}","seen = {look(start, seat)}",P),
("circle2",S,'if step[0][0] == "repay"]).union(paid)','if step[0][0] == "repay"])',P),
("no-time",S,"LEAST = 120","LEAST = 0",P),
("no-time2",M,'(LEVELS["regular"] if short else self.level).looks','(self.level.looks if not short else 0)',P),
("regular-ends",M,"if best.floor.winner is not None or moves and self.looked <","if False and self.looked <",P),
("groundhog",FL,"    if aims != LEAVE:\n","    if True:\n",P),
("groundhog-rate",FL,"if f.tape[f.day + 1] != f.tape[f.day] else _nobody","",P),
("riptide",FL,'lambda f, me, what: f.leave(what, "hand"))','lambda f, me, what: f.leave(what, "discard"))',P)]
