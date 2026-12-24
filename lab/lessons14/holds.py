"""holds.py <game> <n>: how often the lesson is followed to its end by people who take any of the lit moves."""
import sys,random,collections; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
c=collections.Counter(L.play(sys.argv[1],'regular',choose=random.Random(i).choice) or 'held' for i in range(int(sys.argv[2])))
for k,v in c.most_common(): print(v,k)
