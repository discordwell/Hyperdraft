import sys,os,time
sys.path.insert(0,os.getcwd())
from src.table.match import Match
from src.table.game import Setup, table_game
from tests.table.lesson_play import wait
r=table_game('cats'); you,foe=r.first_match()
def run(seed,lv):
    mine,theirs=r.seat_for(you),r.seat_for(foe); at=mine if mine is not None else 1-theirs if theirs is not None else seed%2
    m=Match('x',Setup('cats',(you,foe) if at==0 else (foe,you),at,lv,seed)); t=time.time(); n=0
    while not m.ended and n<8:
        wait(m); 
        if m.ended: break
        mv=[x for x in m.legal() if not x.disabled_reason]; b=m.board()
        # greedy: the first
        m.act(mv[0].id); n+=1
    return ' / '.join(s.label for s in m.steps[1:] if s.by=='foe'), time.time()-t
for seed in (1,2,3):
    for lv in ('regular','hard'):
        a=[run(seed,lv) for _ in range(3)]; print(seed,lv,len({x[0] for x in a}),round(a[0][1],1), a[0][0][:200])
