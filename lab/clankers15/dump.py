import sys, json
sys.path.insert(0,'~/wt/clankers')
from src.table.store import _setup
from src.table.match import Match
from src.engine import clankers_core as C
def dump(name,k):
    d=json.load(open(f'~/lab/clankers15/{name}.json')); s=Match.replay('x',_setup(d),d['log'][:k]).game.state
    print(name,k,'turn',s.turn,'phase',s.phase)
    for i in (0,1):
        x=s.seats[i]
        print(' ',C.SEATS[i],x.core.ai,'life',x.life,'compute',x.compute,'hand',[s.names[h].name for h in x.hand],'machines',[(m.card.name,m.used) for m in x.machines],'spent',[s.names[p].name for p in x.spent])
        for r in x.floor: print('     ',(r.card.name,dict(dmg=r.dmg,plus=r.plus,extra=r.extra,ready=r.ready,fresh=r.fresh,stuck=r.stuck),[(p.card.name,p.dmg,p.plus,p.extra) for p in r.parts]))
    print('  yard',[(p.card.name) for p in s.yard])
dump('ebe0904b00b4450b',69); dump('ebe0904b00b4450b',39); dump('54c94523e57c4f17',47); dump('54c94523e57c4f17',29)
