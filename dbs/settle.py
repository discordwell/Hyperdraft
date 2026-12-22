"""Hard that waits for entering effects before it answers, against the Hard before: settle.py OUT FROM:TO procs"""
import sys,random,time,json; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.ai.draft import bot
from src.ai.draft.player import Player
from src.ai.draft.drafter import whole
from src.engine import draft_core as D
new=bot.Mind.settled
bot.Mind.settled=lambda self,h: h if self.level.get('hasty') else new(self,h)
H=P.level_of('hard'); OLD=dict(H,hasty=True)
def one(seed):
    d=P.drafted(seed,14,2); out=[]
    for a,b in ((0,1),(2,3)):
        for flip in (0,1):
            lists=(whole(*d[a][:2]),whole(*d[b][:2])); lv=(H,OLD) if not flip else (OLD,H)
            g=D.new_game(lists,seed); g.log=None; ps=[Player(s,lv[s],random.Random(seed*2+s),time.process_time) for s in (0,1)]
            while g.over is None and g.turn<80: D.apply(g,ps[g.ask.seat].move(g))
            out.append(int(g.over==flip))
    return out
if __name__=='__main__':
    lo,hi=map(int,sys.argv[2].split(':')); w=n=0
    with Pool(int(sys.argv[3])) as p, open(sys.argv[1],'w') as f:
        for o in p.imap_unordered(one,range(lo,hi)): w+=sum(o); n+=len(o); f.write(f"{w} of {n}\n"); f.flush()
    print(w,'of',n,round(100*w/n,1))
