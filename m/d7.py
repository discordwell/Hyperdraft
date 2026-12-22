import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
from src.ai.mtg.registry import BOTS
import random
def go(you, foe, seed=1, tier='hard', steps=14, n0=0):
    m = table(you, foe, active="foe", bot=lambda: None) if False else None
    from src.table.game import Dealt, Setup
    from src.table.games.mtg import MagicTable
    from src.ai.mtg.hand import sit
    from src.table.match import Match
    class Laid(MagicTable):
        def deal(self, setup):
            game, me, other = lay(dict(you), dict(foe), active="foe")
            sit(game, me)
            return Dealt(game, (me, other), {other: MagicTable().bot(other, "simic_ouroboroid_netdeck", tier, seed)})
    m = Match("l", Setup("mtg", ("golgari_midrange_netdeck","simic_ouroboroid_netdeck"), 0, tier, seed), Laid())
    k=0
    while m.bot_to_move and k<steps: m.foe_step(); k+=1
    for s in m.steps[1:]: 
        if s.label: print('  ', s.by, s.label)
    b=m.board(); print('  life', b['you']['life'], b['foe']['life'], b['step'], 'combat', b['combat'] and [(b['cards'][l['attacker']]['name']) for l in b['combat']['lanes']])
Y={"life":22,"board":["Restless Cottage","Soulstone Sanctuary","Swamp","Forest","Forest","Swamp","Blooming Marsh","Swamp",("Unholy Annex",{}) ,"Llanowar Elves"][:8]+["Qarsi Revenant"],"hand":["Shoot the Sheriff"]}
for seed in (1,):
    print(seed); go(Y, {"life":1,"board":["Forest","Island","Forest","Island","Quantum Riddler","Gene Pollinator","Llanowar Elves"],"hand":["Island"]}, seed)
print('--- bat and lands')
for lands in (["Restless Cottage","Soulstone Sanctuary"],["Restless Cottage","Restless Cottage"]):
  for hand in (["Shoot the Sheriff"],[]):
    for seed in (1,2):
      print(lands,hand,seed); go({"life":22,"board":lands+["Swamp","Forest","Forest","Swamp","Blooming Marsh","Swamp","Forest","Deep-Cavern Bat"],"hand":hand}, {"life":1,"board":["Forest","Island","Forest","Island","Island","Quantum Riddler","Gene Pollinator","Llanowar Elves"],"hand":["Island"]}, seed)
