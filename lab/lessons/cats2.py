"""cats2.py <from> <to>   Deals of Cats in which a short lesson can end with their bowl too full."""
import sys,os,time,random
sys.path.insert(0,os.getcwd())
from concurrent.futures import ProcessPoolExecutor
from src.table.match import Match
from src.table.game import Setup, table_game
from tests.table.lesson_play import wait
r=table_game('cats'); you,foe=r.first_match()
def sit(seed,lv):
    mine,theirs=r.seat_for(you),r.seat_for(foe); at=mine if mine is not None else 1-theirs if theirs is not None else seed%2
    return Match('x',Setup('cats',(you,foe) if at==0 else (foe,you),at,lv,seed))
def one(seed):
    best=None; t=time.time()
    for go in range(40):
        rng=random.Random(go); m=sit(seed,'regular'); did=[]; flags=set(); 
        while True:
            wait(m)
            if m.ended: break
            b=m.board()
            if b['turn']>6: break
            mv=[x for x in m.legal() if not x.disabled_reason]; k=mv[0].kind
            name=lambda i:b['cards'][i]['name']
            before=(b['foe']['counts']['bowl'],b['foe']['sick'])
            if k=='lead':
                full=b['foe']['counts']['bowl']>=b['foe']['holds']-1
                num=lambda x:b['marks'][x.source][x.placement] if x.source in b['marks'] and x.placement in b['marks'][x.source] else 0
                if full: c=[x for x in mv if x.placement=='bowl']; c=[min(c,key=lambda x:num(x)+rng.random()*2)] if c else mv
                elif 'couch' not in flags: c=[x for x in mv if x.placement=='couch']; c=sorted(c,key=lambda x:-num(x))[:3]
                else: c=mv
                x=rng.choice(c)
            elif k=='answer':
                w={x.id:b['marks'][x.source].get('wins') for x in mv}; pl=(b['trick'] or {}).get('place')
                lose=[x for x in mv if w[x.id] is False]; win=[x for x in mv if w[x.id]]
                if pl=='bowl' and lose: x=min(lose,key=lambda x:b['cards'][x.source]['number']+rng.random()*2)
                elif win: x=rng.choice(win)
                else: x=rng.choice(mv)
            else: x=rng.choice(mv)
            did.append((b['turn'],k,name(x.source) if x.source else None,x.placement,(b['trick'] or {}).get('place') if k=='answer' else None))
            n0={w:dict(b[w]['counts']) for w in('you','foe')}; m.act(x.id); wait(m); a=m.board()
            n1={w:dict(a[w]['counts']) for w in('you','foe')}
            if k=='lead' and x.placement=='couch' and n1['you']['couch']>=n0['you']['couch']+1: flags.add('couch')
            if k=='answer' and sum(n1['you'].values())>sum(n0['you'].values())+1: flags.add('answer')
            if a['foe']['sick']:
                r_=(b['turn'],sorted(flags),did,(a['you']['score'],a['foe']['score']))
                if 'couch' in flags and (best is None or (len(flags),-b['turn'])>(len(best[1]),-best[0])): best=r_
                break
    return seed,best,time.time()-t
if __name__=='__main__':
    a,z=map(int,sys.argv[1:3]); n=0
    with ProcessPoolExecutor(3) as p:
        for s,b,t in p.map(one,range(a,z)):
            if b: print(s,round(t),b,flush=True)
