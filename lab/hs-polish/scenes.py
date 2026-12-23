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
    if n == 2:  # asked what to burn, and armour
        game, g = table("Warlock", "Warrior"); g.sides[me].mana = 6; g.sides[foe].armor = 3; g.sides[me].armor = 5
        hold(g, me, "blood_rite", "feed_the_fire", "burning_mare", "ember_mountain"); lay(g, me, "ember_mountain", "old_river")
        stand(g, foe, "anvil_brute", "red_mask"); stand(g, me, "trapper"); g.sides[me].life = 9
    if n == 3:  # powder keg answers an attack
        game, g = table("Mage", "Hunter"); g.sides[me].mana = 3
        stand(g, me, "trapper", "beast_friend", "pack_leader"); lay(g, foe, "powder_keg", down=True); hold(g, me, "old_river")
    if n == 7:
        game, g = table("Paladin", "Warrior"); g.sides[me].mana = 5; hold(g, me, "old_river", "banner_bearer"); lay(g, me, "ember_mountain"); stand(g, foe, "red_mask")
    if n == 6:  # the deck is nearly out, and the enemy can win next turn
        game, g = table("Warlock", "Hunter"); g.sides[me].mana = 5; g.sides[me].deck = g.sides[me].deck[:1]; g.sides[me].life = 8
        hold(g, me, "old_river", "feed_the_fire"); lay(g, me, "ember_mountain", "old_river", "sleight", "trapper"); stand(g, foe, "pack_mother", "beast_friend"); stand(g, me, "trapper")
    if n == 5:  # a full hand
        game, g = table("Rogue", "Priest"); g.sides[me].mana = 9
        hold(g, me, "sleight", "grandmaster", "old_river", "ember_mountain", "sleight", "old_river", "grandmaster", "ember_mountain"); lay(g, me, "ember_mountain", "old_river", "sleight")
    if n == 4:  # rogue: take one back, then burn
        game, g = table("Rogue", "Priest"); g.sides[me].mana = 9
        hold(g, me, "sleight", "grandmaster", "old_river", "ember_mountain"); lay(g, me, "ember_mountain", "old_river", "sleight")
    if n in (10, 15):  # The Last Fire, the last blow (10) or not (15)
        game, g = table("Warlock", "Rogue"); g.sides[me].mana = 8; g.sides[me].life = 3; g.sides[foe].life = 7 if n == 10 else 25
        hold(g, me, "last_fire", "old_river", "pit_lord"); lay(g, me, "ember_mountain", "pit_lord", "old_river", "feed_the_fire", "burning_mare", "blood_rite", "pit_lord")
        stand(g, me, "pit_lord"); stand(g, foe, "shade", "shade", "roof_runner", "shade"); lay(g, foe, "ember_mountain", "old_river", "sleight")
    if n == 11:  # an attack ends it
        game, g = table("Paladin", "Rogue"); g.sides[me].mana = 3; g.sides[foe].life = 4; hold(g, me, "old_river", "banner_bearer"); lay(g, me, "ember_mountain")
        stand(g, me, "pack_mother", "beast_friend"); stand(g, foe, "red_mask")
    if n == 12:  # they end it
        game, g = table("Paladin", "Hunter"); g.sides[me].mana = 3; g.sides[me].life = 2; hold(g, me, "old_river", "banner_bearer"); lay(g, me, "ember_mountain")
        stand(g, foe, "pack_mother", "beast_friend"); stand(g, me, "trapper")
    if n == 13:  # Out of the Dark, theirs in the hearth and mine in the hand, and a target to choose
        game, g = table("Rogue", "Rogue"); g.sides[me].mana = 9; g.sides[me].taken = 3; g.sides[foe].taken = 5; g.sides[foe].life = 9
        hold(g, me, "strike_force", "red_cut", "sleight"); lay(g, me, "ember_mountain", "old_river", "sleight"); lay(g, foe, "strike_force", "old_river"); stand(g, foe, "shade", "roof_runner")
    if n == 14:  # a burn that asks for a target
        game, g = table("Warlock", "Rogue"); g.sides[me].mana = 5; g.sides[foe].life = 11; hold(g, me, "red_sky_dragon", "old_river"); lay(g, me, "ember_mountain", "old_river"); stand(g, foe, "shade", "roof_runner"); stand(g, me, "pit_lord")
    if n == 20:  # every kind of doing: a trade, a kill, a small and a big one set, a burn, a called Retainer, a spell with and without a target
        game, g = table("Paladin", "Warrior"); g.sides[me].mana = 9
        hold(g, me, "retainer", "ember_mountain", "oath", "muster", "dawn", "banner_bearer"); lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader")
        stand(g, me, "pack_mother", "trapper", "hound"); stand(g, foe, "red_mask", "anvil_brute", "hound"); lay(g, foe, "old_river", "trapper", "sleight")
    if n == 21:  # their turn is full of things: a swift Hunter with a table full
        game, g = table("Paladin", "Hunter"); g.sides[me].mana = 3
        hold(g, me, "banner_bearer", "old_river"); lay(g, me, "ember_mountain", "old_river", "trapper")
        stand(g, me, "trapper", "banner_bearer"); stand(g, foe, "pack_mother", "beast_friend", "pack_leader"); lay(g, foe, "old_river", "trapper", "sleight", "pack_mother")
        hold(g, foe, "red_hunter", "hound")
    if n == 22:  # all enemies at once, and thrown spells
        game, g = table("Mage", "Rogue"); g.sides[me].mana = 9
        hold(g, me, "falling_star", "rising_tide", "moon_spark", "cloud_reader", "old_river"); lay(g, me, "ember_mountain", "old_river", "trapper", "moon_spark", "moon_spark", "moon_spark")
        stand(g, me, "mirror_twin", "cloud_reader"); stand(g, foe, "shade", "roof_runner", "grandmaster", "old_river")
    if n == 16:  # the same end by their Last Fire
        game, g = table("Paladin", "Warlock"); g.sides[me].mana = 3; g.sides[me].life = 5; hold(g, me, "old_river", "banner_bearer"); lay(g, me, "ember_mountain")
        hold(g, foe, "last_fire"); lay(g, foe, "ember_mountain", "pit_lord", "old_river", "feed_the_fire", "burning_mare", "blood_rite", "pit_lord", "old_river")
    if n == 23:  # those that grow: one by eight, three by two, one by a shield
        game, g = table("Paladin", "Warrior"); g.sides[me].mana = 9
        hold(g, me, "oath", "drill_captain", "fox_guard", "banner_bearer"); lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader")
        stand(g, me, "retainer", "retainer", "retainer"); stand(g, foe, "red_mask", "anvil_brute")
    if n == 24:  # a weapon, armour
        game, g = table("Warrior", "Mage"); g.sides[me].mana = 9
        hold(g, me, "ember_blade", "old_river"); lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader")
        stand(g, me, "red_mask"); stand(g, foe, "trapper", "hound")
    if n == 25:  # they freeze
        game, g = table("Mage", "Paladin"); g.sides[me].mana = 9
        hold(g, me, "cold_moon", "old_river"); lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader")
        stand(g, me, "trapper"); stand(g, foe, "trapper", "ember_mountain", "banner_bearer")
    if n == 26:  # healed, a stone taken back, a shield broken, a stone melted
        game, g = table("Priest", "Paladin"); g.sides[me].mana = 9; g.sides[me].life = 11
        hold(g, me, "stone_breaker", "wandering_healer", "old_river"); lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader")
        stand(g, me, "temple_guardian", "trapper", "red_mask"); g.sides[me].board[0].hp -= 4; stand(g, foe, "silver_lancer", "anvil_brute", kw=8); lay(g, foe, "old_river", "trapper", "sleight")
    if n == 27:  # a minion steps out of the hearth
        game, g = table("Druid", "Paladin"); g.sides[me].mana = 9
        hold(g, me, "awaken", "old_river"); lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader"); stand(g, me, "trapper"); stand(g, foe, "anvil_brute")
    return game
def laid(self, setup):
    if not 9010 <= setup.seed < 9030: return real(self, setup)
    dealt = real(self, setup); ME[0] = setup.you or 0
    return Dealt(scene(setup.seed - 9000), dealt.seats, dealt.bots)
H.Hearthstone.deal = laid
import uvicorn
from src.server.main import socket_app
uvicorn.run(socket_app, host="127.0.0.1", port=int(sys.argv[1]), log_level="warning")
