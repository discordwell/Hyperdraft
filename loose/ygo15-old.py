import sys; sys.path.insert(0,'~/wt/yugioh')
from tests.test_yugioh_core_rules import *
from dataclasses import replace
print('with', [[(m.card.name[:8],m.pos) for m in turn_of_hard(reaper_before_a_dragon(), n).mons(0)] for n in range(6)])
quick=replace(bot.HARD,tries=40,sees=300)
print('with an eighth', [[(m.card.name[:8],m.pos) for m in turn_of_hard(reaper_before_a_dragon(), n, quick).mons(0)] for n in range(6)])
bot.lies_down=lambda d,s: None
print('without', [[(m.card.name[:8],m.pos) for m in turn_of_hard(reaper_before_a_dragon(), n).mons(0)] for n in range(6)])
