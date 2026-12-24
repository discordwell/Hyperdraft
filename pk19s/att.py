import sys; sys.path.insert(0,'.')
from tests.table.test_pokemon_questions import *
from collections import Counter as K
seen=K()
for seed in range(8):
    for g,me in played(seed):
        a=g.asked
        if a.kind=='attach': seen[a.source,a.where,a.prompt,str(a.data)[:60]]+=1
for k,v in seen.items(): print(v,k)
