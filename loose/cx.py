import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
shown=0
for seed in range(1,400):
    said=[];n=[0]
    class No(Exception): pass
    def sense(m,moves,told):
        b=m.board()
        if b['leader']=='foe' : raise No
        if b['phase']=='lead':
            n[0]+=1
            if n[0]==2: said.append(str((b['you']['counts'],b['foe']['counts'],[ (b['cards'][c]['name'],b['cards'][c].get('text'),b['cards'][c].get('number')) for c in (b['you']['house'] if 'house' in b['you'] else [])], list(b['you'])))); raise No
    try: L.play('cats','regular',seed,said.append,sense=sense)
    except No: pass
    if n[0]==2:
        print(seed,'\n'.join(said)); shown+=1
        if shown==4: break
