import random, json, sys
sys.path.insert(0,'~/wt/finance')
from src.table.games.finance import GAME
from src.table.game import Setup
import inspect
from src.table import game as G
seen={}
phases={}
from src.ai.core.port import Action
for seed in range(30):
    rng=random.Random(seed)
    names=[d.id for d in GAME.decks()]
    
    try:
        g=GAME.deal(Setup('finance',(rng.choice(names),rng.choice(names)),0,'regular',seed))
    except Exception as e:
        print(inspect.signature(Setup)); raise
    f=g.game if hasattr(g,'game') else g[0]
    for _ in range(400):
        dec=GAME.port.decision(f)
        if dec is None: break
        acts=[a for a in GAME.port.legal(f,dec) if a.disabled_reason is None]
        a=rng.choice(acts)
        import copy
        before=f.copy() if hasattr(f,'copy') else copy.deepcopy(f)
        after=before; after=f.copy() if hasattr(f,'copy') else copy.deepcopy(f)
        after.log=[]
        r=GAME.port.apply(after,a)
        ev=GAME.beats(before,after,a,'p0')
        for e in ev: seen.setdefault((e['what'],tuple(sorted(e))),(a.label,e))
        f=after
        b=GAME.board(f,'p0')
        phases[b['phase']]=b
for k,(l,e) in sorted(seen.items(), key=lambda kv: kv[0][0]): print(l,'|',json.dumps(e))
json.dump(phases,open('/tmp/finb/boards.json','w'))
