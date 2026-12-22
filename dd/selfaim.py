import sys,random,collections; sys.path.insert(0,'.')
from src.table.game import Setup
from src.table import game as G
from src.table.match import Match
import src.table.games
names=[g for g in ('hearthstone','mtg','draft','yugioh','kindling','pokemon','minecraft','cats','depths','finance')]
for n in names:
    c=collections.Counter(); ex={}; acts=0; aimed=0
    try:
        rules=G.table_game(n); ds=[d.id for d in rules.decks()]
        for seed in range(6 if n!='mtg' else 2):
            r=random.Random(seed); m=Match(f'{seed:012x}',Setup(n,(r.choice(ds),r.choice(ds)),0,'regular',seed))
            for _ in range(160):
                if m.ended is not None: break
                if m.bot_to_move: m.foe_step(); continue
                seat=m.mover; ok=[x for x in m.legal(seat) if x.disabled_reason is None]
                if not ok: break
                for x in ok:
                    if x.source and x.targets and x.targets[0]==x.source: c[x.kind]+=1; ex.setdefault(x.kind,x.label)
                m.act(r.choice(ok).id,seat); acts+=1; aimed+=sum(bool(x.targets) for x in ok)
    except Exception as e: print(n,'ERR',type(e).__name__,str(e)[:160]); 
    print(n,'acts',acts,'aimed',aimed,dict(c),ex,flush=True)
