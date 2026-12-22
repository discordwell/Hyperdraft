import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
from src.ai.mtg import combat as C, worth as W
import itertools
from dataclasses import replace
def show(you, foe):
    game, me, other = lay(dict(foe), dict(you), active="you", at="begin_combat")
    s = W.grown(C.snapshot_of(game, me), game.state, False)
    for u in s.units: print('  ', game.state.objects[u.id].name, u.seat==me, u.power,u.toughness, sorted(u.keywords), u.can_attack,u.can_block, u.attacks_next_turn, round(u.value,1), u.gift)
    able=[u for u in s.units if u.seat==me and u.can_attack]
    for n in range(len(able)+1):
        for sub in itertools.combinations(able,n):
            t=replace(s,units=tuple(replace(u,can_attack=False) if u.can_attack and u not in sub else u for u in s.units))
            at=tuple((u.id,s.defender) for u in sub)
            r=C.plan_blocks(s,at,W.SCORE); v=W.SCORE(r.outcome,me)
            nxt=C._next_turn(s,at,r.outcome); b=C._crack_back(nxt,W.SCORE,None,v)
            print([game.state.objects[u.id].name for u in sub], round(v,1), b and round(b[0],1), b and [game.state.objects[a].name for a,_ in b[1]], C._margin(nxt,W.SCORE))
show({"life":22,"board":["Restless Cottage","Soulstone Sanctuary","Swamp","Forest","Forest","Swamp","Blooming Marsh","Swamp","Qarsi Revenant"],"hand":["Shoot the Sheriff"]},{"life":1,"board":["Forest","Island","Forest","Island","Quantum Riddler","Gene Pollinator","Llanowar Elves"],"hand":["Island"]})
show({"life":22,"board":["Restless Cottage","Soulstone Sanctuary"]+["Swamp","Forest","Forest","Swamp","Blooming Marsh","Swamp","Forest","Deep-Cavern Bat"],"hand":[]}, {"life":1,"board":["Forest","Island","Forest","Island","Island","Quantum Riddler","Gene Pollinator","Llanowar Elves"],"hand":["Island"]})
