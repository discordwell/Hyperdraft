P=["tests/table/test_finance_bots.py"]; S="src/ai/finance/search.py"; M="src/ai/finance/mind.py"
B="src/ai/scp/bot.py"; X=["tests/table/test_scp_bots.py"]
F=[("circle12",[S,S],["seen = {look(start, seat), *been}",'if step[0][0] == "repay"]).union(paid)'],["seen = {look(start, seat)}",'if step[0][0] == "repay"])'],P),
("no-time3",M,'(LEVELS["regular"] if short else self.level).looks','self.level.looks',P),
("no-time4",[M,S],['(LEVELS["regular"] if short else self.level).looks',"LEAST = 120"],['self.level.looks',"LEAST = 0"],P),
("few-stay",[B,B],["FEWEST = 240","left = staying(s, seat, left, sure)"],["FEWEST = 0","pass"],X),
("sight",[B,B],["if win is not None:\n                return win","left = staying(s, seat, left, sure)"],["if False:\n                return win","pass"],X),
("reg-thieves",B,"1.0, whole=.65, spend=.04)","1.0)",X),
("stay-old",[B,B],["left = staying(s, seat, left, sure)","HARD = Budget(4000, (4, 4), sure=3000, store=1.0, last=2.0, heeds=True)"],["pass","HARD = Budget(4000, (2, 2), sure=3000)"],X)]
