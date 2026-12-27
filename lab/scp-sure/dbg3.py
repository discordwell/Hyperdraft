import base, sys, pickle
from base import *
import exact as X
from src.ai.scp import win as W
P = pickle.load(open('qset.pkl','rb')); a=P[int(sys.argv[1])]; s=up(a['pos']); me=a['seat']
L=W.Look(s,me,30000,W.DULL); m=next(m for m in s.moves() if X.say(s,m)==sys.argv[2])
w=L.after(L.here,m)[0]
def walk(w,ind):
    if w.over or w.seat!=me or ind>8: print(' '*ind,'END',w.over,w.seat,w.score,'hand',len(w.hand[1]), 'dead' if w.seat!=me and w.over is None and L.wins(w,1-me,9) else ''); return
    seat,kind=w.to_move(); print(' '*ind,seat,kind,'money',w.money,w.run and w.run.purse,'hand',[w.cards[c].key for c in w.hand[1]],'moves',[X.say(w,x) for x in w.moves()][:12],'stays',L.stays(w,0))
    for x in w.moves()[:4]:
        for y in L.after(w,x)[:2]: print(' '*ind,'>',X.say(w,x)); walk(y,ind+2)
walk(w,0)
