"""recon.py LINES OUT first last: the order each deck lay in, dealt again from the seed."""
import sys,json,random,time; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
import play as P
from multiprocessing import Pool
from src.engine import draft_core as D
from src.engine import draft_run as R
from src.ai.draft.player import keep
def one(l):
    m=json.loads(l)
    if m['won'] not in (0,1): return None
    decks=P.drafted(m['pod'],R.SIZE,R.TAKE,1.0,("hard",))
    ls=[next((d for d in decks if d[0]==x and ''.join(d[1])==pr),None) for x,pr in zip(m['decks'],m['pairs'])]
    if None in ls: return 'bad'
    g=D.new_game(tuple(P.whole(*d[:2]) for d in ls),m['seed'])
    from src.ai.draft.player import Player
    ps=[Player(k,P.level_of('regular'),random.Random(m['seed']*2+k),time.process_time) for k in (0,1)]
    while g.step=='mulligan' or g.turn==0: D.apply(g,ps[g.ask.seat].move(g))
    m['order']=[[g.obj[i].card.name for i in g.hand[s]]+[g.obj[i].card.name for i in g.lib[s]][:20] for s in (0,1)]
    return json.dumps(m)
TOP=True
if __name__=='__main__':
    ls=open(sys.argv[1]).readlines(); bad=0
    with Pool(3) as p, open(sys.argv[2],'w') as f:
        for r in p.imap(one,ls,20):
            if r=='bad': bad+=1
            elif r: f.write(r+'\n')
    print(len(ls),'bad',bad)
