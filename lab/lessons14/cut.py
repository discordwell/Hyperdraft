"""cut.py <game> <n> <seed> [you foe]: how often the tutorial's deal is won when Regular's bot takes over after k steps of the lesson, k = 0.."""
import sys,random; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
game,n,seed=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]) if sys.argv[3]!='-' else None; decks=tuple(sys.argv[4:6]) or None
full=L.lesson_of(game)
for k in range(len(full['steps'])+1):
    cut={**full,'steps':full['steps'][:k]}
    w=0; t=[]
    for i in range(n):
        if k==0:
            m=L.sit(game,'regular',seed,decks); good,turn=L.played_on(m,i)
        else:
            L.lesson_of=lambda g:cut
            good,turn,why=L.after_lesson(game,i,seed,decks); L.lesson_of=lambda g:full
        w+=good; t.append(turn)
    print(f"{game} {seed} after {k} steps: {w} of {n}, middle turn {sorted(t)[n//2]}",flush=True)
