"""show.py GAMES SEED TURN   the position at the start of the turn as its side sees it, the sure line, what was played"""
import sys; a=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
from src.table.games.depths import board, tell
x=next(json.loads(l) for l in open(a[0]) if json.loads(l)['seed']==int(a[1]))
for start,log,end,after in turns(x):
    if start.turn!=int(a[2]): continue
    me=start.active; print(tell(board(DepthsGame(start),SEATS[me])))
    j,r=sure(start,int(a[3]) if len(a)>3 else 30000); print('SURE',r,j.nodes,'most',most(j.root,me),'need',j.root.boats[C.FLAG_IDS[1-me]].left)
    if r: print('LINE',drawn(j,start))
    s=start.copy()
    print('PLAYED')
    for m in log: print('  ',say(s,m)); C.do(s,m)
    print('RESULT winner',after.winner,'their flagship',after.boats[C.FLAG_IDS[1-me]].left,'mine',after.boats[C.FLAG_IDS[me]].left)
    if end is not None:
        dj,q=dead(end,10000); print('DEAD',q)
        if q: print('  their line',drawn(dj,end))
