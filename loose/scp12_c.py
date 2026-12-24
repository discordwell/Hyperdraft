import sys; sys.path.insert(0,'~/wt/scp')
from tests.ai.scp.test_win import *
from src.ai.scp import bot as B
import itertools,time
from tests.ai.scp import test_win as T
P={'clockwork':lambda: standing("secondchance", "serpent", 10, (4, 0), (9, 1), ("clockwork guillotine rewrite rewrite rewrite", "defector defector borrowedlock van helix"),
                 ("", "cross sato lucid"), ("coverstory deepwell drill", "oracle sprint press photograph"), {4: ("clockwork", 4, 9, "labyrinth* team team*")}),
 'lockup':lambda: standing("nightshift","serpent",13,(3,3),(6,4),("mold knife lattice drill","sato oracle press"),("intake","helix cross"),("broadcast","sprint"),{1:("moon",2,9,"lattice* desk"),2:("curfew",2,9,"labyrinth")}),
 'burnout':lambda: standing("secondchance", "serpent", 18, (2, 3), (31, 26), ("rain patient mold drill heaven rewrite mold clockwork", "photograph press benefactor sideways motorcade"),
                 ("auditor ward janitor", "briefcase borrowedlock cross sato van"), ("deepwell", "lucid defector sideways coldtrail embassy oracle oracle"),
                 {1: ("team", 4, 7, "guillotine*"), 2: ("coverstory", 5, 3, "labyrinth team"), 3: ("rewrite", 3, 5, ""), 4: ("zero", 0, 9, "")})}
for few in (1,8,16):
  B.FEWEST=few
  for n,f in P.items():
    out=[]; t=time.time()
    for seed in range(8):
        s=f(); me,turn=s.seat,s.turn; b=Bot(SEATS[me],"hard",random.Random(seed)); b.clock=itertools.count(0,100).__next__; did=[]
        while s.over is None and s.turn==turn:
            if s.to_move()[0]==me: m=b.move(s); did.append(m[0]+(str(m[-1]) if m[0] in('run','lock','heat') else '')) 
            else: m=("close",) if ("close",) in s.moves() else s.moves()[-1]
            s.do(m)
        out.append((tuple(s.score),s.over and s.over[1]))
    print(few,n,out,round((time.time()-t)/8,2),'s a turn',did)
