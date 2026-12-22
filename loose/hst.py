"""positions for the regression test: how often does Hard (sure=0 / as served) take them"""
import sys, random; sys.path.insert(0,'~/wt/hearthstone')
from dataclasses import replace
sys.path.insert(0,'~/wt/hearthstone/tests/table')
from tests.table.test_hearthstone import table, hold, lay, stand
from src.ai.hearthstone.bot import Bot, LEVELS
from src.ai.hearthstone.win import Eyes
from src.engine.hearthstone_core import *
from src.engine import hearthstone_core as C
def win_():
    """Rogue: board 17 + dagger 1, Red Cut 4 after another card = 22"""
    game, me, foe = table("Rogue", "Priest"); g = game.core; s, f = g.sides
    f.life = 22; g.turn = 16
    for k in ("night_smuggler", "throat_cutter", "ashborn_falconer", "grandmaster", "ashborn_falconer"): stand(game, me, k)
    s.weapon, s.blade = g.make("dagger"), [1, 1]
    hold(game, me, "red_cut", "lantern_goblin"); lay(game, me, "first_strike", "lone_shadow", "red_cut", "strike_force", "smoke_bomb", "twin_knives")
    s.mana = 4; s.life = 27; stand(game, foe, "smoke_drinker")
    lay(game, foe, "temple_guardian", "whisper", "call_back", "last_rites"); hold(game, foe, "morning_star", "stone_breaker", "mercy_turned")
    return game
def death_():
    game, me, foe = table("Paladin", "Mage"); g = game.core; s, f = g.sides
    return game
def turn(game, level, seed):
    g = game.core.clone(); b = Bot(g.active, level, random.Random(seed)); t = g.turn; me = g.active
    while not g.over and g.turn == t: 
        before = g.clone(); g.do(b.move(g))
    return g, before
if __name__ == '__main__':
    old = replace(LEVELS['hard'], sure=0)
    game = win_(); print(Eyes(game.core).winning(6000))
    for name, l in (('old', old), ('new', LEVELS['hard'])): print(name, sum(turn(game, l, s)[0].winner == 0 for s in range(8)))
