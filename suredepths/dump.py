import sys; a=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
x=next(json.loads(l) for l in open('/tmp/suredepths/out/g1.jsonl') if json.loads(l)['seed']==int(a[0]))
for start,log,end,after in turns(x):
    if start.turn==int(a[1]):
        from src.table.games.depths import board, tell
        print(tell(board(DepthsGame(start),SEATS[start.active]))); s=start
        print('turn',s.turn,'active',s.active,'light',s.light,'shift',s.shift,'cold',s.cold,'flares',s.flares,'decks',x['d'])
        for b in s.boats.values(): print((b.id,b.card.name,b.side,b.depth,b.damage,b.found,b.known,b.loaded,b.fresh,b.moved,b.extra,b.since,b.contact))
        for i in (0,1): q=s.sides[i]; print(i,q.torpedoes,q.sonar,'hand',[(h.id,h.card.name) for h in q.hand],'standing',[h.card.name for h in q.standing],'wreck',[h.card.name for h in q.wreck],'lib',len(q.library))
