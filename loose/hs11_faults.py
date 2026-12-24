import sys, json
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'.')
KEEP=('life','armor','mana','mana_next_turn','stones','hand_size','deck','minions','taken_back','threat')
def one(i):
    from src.table.match import Match
    from src.table.game import Setup
    from src.cards.hearth.decks import CLASSES
    import random
    r=random.Random(7000+i); a,b=r.sample(list(CLASSES),2)
    m=Match(f'w{i}',Setup('hearthstone',(a,b),None,'regular',9000+i))
    m.patience.__class__  # the clock of a level
    n=0
    while m.foe_step() and n<900: n+=1
    if not m.ended: return None
    if m.faults: print('FAULT',i,m.faults[0]['where'] if 'where' in m.faults[0] else m.faults[0])
    out=[]
    for s in m.steps:
        d=s.board
        out.append({'n':s.n if hasattr(s,'n') else len(out),'by':s.by,'kind':s.kind,'undoes':None,'board':{'turn':d['turn'],'active':d['active'],'phase':d['phase'],
          'cards':{c:{'attack':d['cards'][c].get('attack',0),'name':d['cards'][c]['name'],'kind':'minion'} for w in ('you','foe') for c in d[w]['minions']},
          **{w:{k:d[w][k] for k in KEEP} for w in ('you','foe')}}})
    e=m.ended
    return {'decks':(a,b),'over':repr(e),'steps':out}
if __name__=='__main__':
    n=int(sys.argv[1])
    with ProcessPoolExecutor(4) as ex: got=[g for g in ex.map(one,range(n)) if g]
    json.dump(got,open(sys.argv[2],'w')); print(len(got), got[0]['over'])
