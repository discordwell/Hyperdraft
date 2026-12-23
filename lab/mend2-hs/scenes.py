"""Serves the worktree with laid-out matches: a table dealt with seed 9000+n is scene n."""
import sys, os
sys.path.insert(0, os.getcwd())
from src.table.games import hearthstone as H
from src.table.game import Dealt
from src.engine.hearthstone_core import CARDS, Card, Minion, Move, Stone, KEYWORDS
from src.ai.hearthstone.port import deal

real = H.Hearthstone.deal
ME = [0]
def table(mine, theirs):
    me = ME[0]
    game = next(m for m in (deal(*((mine, theirs) if me == 0 else (theirs, mine)), seed) for seed in range(99)) if m.core.first == me)
    g = game.core
    while g.phase == "mulligan": g.do(Move("done"))
    for s in g.sides: s.hand, s.hearth = [], []
    return game, g
def hold(g, seat, *keys): g.sides[seat].hand += [g.make(k) for k in keys]
def lay(g, seat, *keys, down=False): g.sides[seat].hearth += [Stone(g.make(k), down) for k in keys]
def stand(g, seat, *keys, kw=0):
    for k in keys:
        m = Minion(g.new_id(), CARDS[k]); m.sick = False; m.kw |= kw; g.sides[seat].board.append(m)
def scene(n):
    me = ME[0]; foe = 1 - me
    if n == 1:  # before hidden traps, one of them known
        game, g = table("Mage", "Hunter"); g.sides[me].mana = 7
        stand(g, me, "trapper", "beast_friend"); stand(g, foe, "pack_mother", "pack_leader")
        hold(g, me, "pack_mother", "pack_leader", "ember_mountain", "old_river"); lay(g, me, "ember_mountain", "old_river", "trapper")
        t = next(c for c in g.sides[foe].deck if c.key == "jaws"); g.sides[foe].deck.remove(t); g.sides[foe].hearth.append(Stone(t, True))
        t = next(c for c in g.sides[foe].deck if c.key == "powder_keg"); g.sides[foe].deck.remove(t); g.sides[foe].hearth.append(Stone(t._replace(seen=True), True))
        lay(g, foe, "pack_leader", "trapper")
def bury(g, seat, *keys): g.sides[seat].grave += [g.make(k) for k in keys]
def scene(n):
    me = ME[0]; foe = 1 - me
    if n == 1:  # Call Them Back with five dead, and a stone
        game, g = table("Priest", "Rogue"); g.sides[me].mana = 8
        hold(g, me, "call_back", "last_rites", "old_river", "ash_reader"); lay(g, me, "ember_mountain", "old_river", "last_rites")
        bury(g, me, "ash_reader", "cellar_scorpion", "bell_ringer"); bury(g, foe, "twin_knives", "roof_runner"); stand(g, foe, "pack_mother", "roof_runner"); stand(g, me, "ash_reader")
    if n == 2:  # burns that ask for a target, and minions that ask as they are played
        game, g = table("Rogue", "Priest"); g.sides[me].mana = 5; g.sides[me].played = 1
        hold(g, me, "last_rites", "twin_knives", "coal_thrower", "old_river", "wandering_healer"); lay(g, me, "ember_mountain", "old_river"); stand(g, foe, "ash_reader", "bell_ringer"); stand(g, me, "roof_runner")
    if n == 3:  # the Rogue's power, burn and take back
        game, g = table("Rogue", "Priest"); g.sides[me].mana = 5
        hold(g, me, "coal_thrower", "lantern_goblin", "old_river", "twin_knives"); lay(g, me, "ember_mountain", "old_river", "sleight", "red_cut"); stand(g, foe, "ash_reader")
    if n in (4, 5):  # a fire full of blows; 5: it is enough
        game, g = table("Priest", "Hunter"); g.sides[me].mana = 5; g.sides[me].life = 24 if n == 4 else 15
        hold(g, me, "last_rites", "temple_guardian", "old_river", "ash_reader"); lay(g, me, "ember_mountain", "old_river"); stand(g, foe, "red_hunter", "pack_leader", "trapper"); lay(g, foe, "aimed_shot", "blade_rat", "old_river", "trapper"); stand(g, me, "bell_ringer")
    if n == 6:  # The Lord Under the Fire asks who steps out
        game, g = table("Warlock", "Hunter"); g.sides[me].mana = 9; hold(g, me, "demon_gate", "old_river"); lay(g, me, "ember_mountain", "old_river", "pit_lord", "burning_mare", "blood_rite"); stand(g, foe, "trapper")
    if n == 7:  # Molten Steel asks which stone melts; Star Charts' question is another class's
        game, g = table("Warrior", "Hunter"); g.sides[me].mana = 9; hold(g, me, "pour", "old_river", "star_charts"); lay(g, me, "ember_mountain", "old_river", "red_mask", "anvil_brute", "smelt"); stand(g, foe, "trapper")
    if n == 8:  # The Grandmaster and Quick Hands
        game, g = table("Rogue", "Hunter"); g.sides[me].mana = 9; hold(g, me, "grandmaster", "sleight", "old_river"); lay(g, me, "ember_mountain", "old_river", "sleight", "red_cut", "twin_knives"); stand(g, foe, "trapper")
    if n == 9:  # Call Them Back with ten dead and a full hand
        game, g = table("Priest", "Rogue"); g.sides[me].mana = 9
        hold(g, me, "call_back", "last_rites", "old_river", "ash_reader", "whisper", "mercy_turned", "paper_ward", "open_heart"); lay(g, me, "ember_mountain", "old_river", "last_rites")
        bury(g, me, "ash_reader", "cellar_scorpion", "bell_ringer", "mercy_turned", "morning_star", "ash_speaker"); bury(g, foe, "twin_knives", "roof_runner", "grandmaster", "night_smuggler", "lone_shadow"); stand(g, foe, "roof_runner"); stand(g, me, "ash_reader")
    return game
def laid(self, setup):
    if setup.seed < 9000: return real(self, setup)
    dealt = real(self, setup); ME[0] = setup.you or 0
    return Dealt(scene(setup.seed - 9000), dealt.seats, dealt.bots)
H.Hearthstone.deal = laid
import uvicorn
from src.server.main import socket_app
uvicorn.run(socket_app, host="127.0.0.1", port=int(sys.argv[1]), log_level="warning")
