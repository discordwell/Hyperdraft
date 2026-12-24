"""stray.py <game> <people> <chance>: people who do any other thing at that share of their moves: every line said, how often, and one board it was said over (what differs is printed by facts())."""
import sys,random,collections; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
game,n,ch=sys.argv[1],int(sys.argv[2]),float(sys.argv[3])
said=collections.Counter(); ends=collections.Counter()
for i in range(n):
    rng=random.Random(i)
    def sense(match,fits,told):
        if rng.random()<ch:
            return rng.choice([m for m in match.legal() if not m.disabled_reason])
        return None
    w=L.play(game,'regular',say=lambda x:said.update([x.split('   [')[0].split(') ',1)[1]]) if x.startswith('  (') else None,choose=rng.choice,sense=sense)
    ends[w or 'done']+=1
for k,v in said.most_common(): print(v,k)
print(ends)
