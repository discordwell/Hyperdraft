T="tests/table/test_finance_bots.py"; P=[T]; S="src/ai/finance/search.py"; M="src/ai/finance/mind.py"
a=["seen = {look(start, seat), *been}",'if step[0][0] == "repay"]).union(paid)']; b=["seen = {look(start, seat)}",'if step[0][0] == "repay"])']
pl="                line = S.plain(world, line, self.seat, self.judge)\n"
s4="    for seed in range(4):\n        g, mind, stood, repaid = f.copy(), Mind(0, LEVEL[\"hard\"], random.Random(seed))"
s12=s4.replace("range(4)","range(12)")
h=s12.replace('LEVEL["hard"]','replace(LEVEL["hard"], tries=16)')
F=[("n12",T,s4,s12,P),
("c12",[S,S,T],a+[s4],b+[s12],P),
("c12p",[S,S,M,T],a+[pl,s4],b+["",s12],P),
("c4p",[S,S,M],a+[pl],b+[""],P),
("c30",[S,S,T],a+[s4],b+[s4.replace("range(4)","range(60)")],P),
("p30",[M,T],[pl,s4],["",s4.replace("range(4)","range(60)")],P),
]
