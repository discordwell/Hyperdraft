import sys; sys.path.insert(0,'.')
from tests.clankers.test_hard import *
for tick in (.0005,.001,.002,.004,.008,.02,.1,9.0):
    for seed in range(2):
        s,did=turn(ethos_at_a_wall(),HARD,seed,tick)
        print(tick,seed,s.phase=='over' and s.winner,round(JUDGE.worth(s,0),1),[d.replace('Subroutine ','').replace('Run ','') for d in did])
s,did=turn(ethos_at_a_wall(),REGULAR,1,0.0); print('REG',round(JUDGE.worth(s,0),1),did)
