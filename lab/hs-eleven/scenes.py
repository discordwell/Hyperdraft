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
    if n == 1:  # as many signs as fit: a hurt lord, jewels, dearer and cheaper cards, a weapon, stones of theirs face down, the sword with power and fire
        game, g = table("Warrior", "Hunter"); a, b = g.sides[me], g.sides[foe]; a.mana = 4; a.life = 9; a.armor = 2; a.melted = 2
        hold(g, me, "ember_blade", "last_one_standing", "iron_wall", "cold_moon", "lone_shadow", "ember_mountain", "feed_the_fire")
        a.hand[6] = a.hand[6]._replace(less=-2); a.hand[5] = a.hand[5]._replace(less=2); a.hand[4] = a.hand[4]._replace(less=1)
        lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader", "fox_guard")
        stand(g, me, "retainer", "fox_guard", "moon_queen", "red_mask"); a.board[0].atk += 2; a.board[0].hp += 2; a.board[0].top += 2
        a.weapon = g.make("ember_blade"); a.blade = [3, 2]
        stand(g, foe, "cellar_scorpion", "tide_dragon", "stone_breaker", "pack_leader"); b.mana = 0
        t = next(c for c in b.deck if c.key == "jaws"); b.deck.remove(t); b.hearth.append(Stone(t, True))
        lay(g, foe, "aimed_shot", "old_river", "trapper", "old_river")
        b.hand = b.hand + [g.make("trapper") for _ in range(4)]
    if n == 47:  # their cards everywhere: a trap down, stones, a graveyard, a weapon, minions that speak of sides
        game, g = table("Warlock", "Hunter"); a, b = g.sides[me], g.sides[foe]; a.mana = 7
        hold(g, me, "coal_thrower", "oath", "ash_fiend", "old_river"); lay(g, me, "ember_mountain", "old_river", "coal_thrower")
        stand(g, me, "retainer", "banner_bearer"); stand(g, foe, "pack_leader", "candle_priestess", "stone_breaker", "beast_friend")
        b.weapon = g.make("ember_blade"); b.blade = [4, 2]
        t = next(c for c in b.deck if c.key == "jaws"); b.deck.remove(t); b.hearth.append(Stone(t, True))
        lay(g, foe, "falling_star", "moon_queen", "banner_bearer", "powder_keg"); b.grave += [g.make(k) for k in ("open_heart", "soul_theft", "red_mask", "cold_moon")]
    if n == 48:  # their turn: spells that hit everybody and a burn, held up
        game, g = table("Paladin", "Mage"); a, b = g.sides[me], g.sides[foe]; a.mana = 3
        hold(g, me, "banner_bearer", "old_river"); lay(g, me, "ember_mountain", "old_river"); stand(g, me, "trapper", "banner_bearer", "retainer")
        stand(g, foe, "cloud_reader"); b.hand = []; hold(g, foe, "falling_star", "rising_tide", "cold_moon", "falling_star"); lay(g, foe, *["old_river"] * 7); b.deck = [g.make("falling_star") for _ in range(12)]
    if n == 49:  # whom to bring back out of either graveyard
        game, g = table("Priest", "Hunter"); a, b = g.sides[me], g.sides[foe]; a.mana = 9
        hold(g, me, "call_back", "whisper"); lay(g, me, "ember_mountain", "old_river"); stand(g, foe, "pack_leader", "red_mask"); b.grave += [g.make(k) for k in ("pack_leader", "stone_breaker")]; a.grave.append(g.make("ash_reader"))
    if n == 46 and False: pass
    if n == 45 and False: pass
    if n == 39:  # their turn: the longest words there are, held up
        game, g = table("Paladin", "Mage"); a, b = g.sides[me], g.sides[foe]; a.mana = 3
        hold(g, me, "banner_bearer", "old_river"); lay(g, me, "ember_mountain", "old_river"); stand(g, me, "trapper")
        b.hand = []; hold(g, foe, "moon_queen", "moon_queen"); lay(g, foe, *["coal_thrower"] * 8); b.deck = [g.make("moon_queen") for _ in range(12)]
    if n == 38:  # the same: Open Heart and Candle Priestess
        game, g = table("Paladin", "Priest"); a, b = g.sides[me], g.sides[foe]; a.mana = 3
        hold(g, me, "banner_bearer", "old_river"); lay(g, me, "ember_mountain", "old_river"); stand(g, me, "retainer", "retainer", "banner_bearer")
        b.hand = []; hold(g, foe, "open_heart", "candle_priestess"); lay(g, foe, *["old_river"] * 8); b.deck = [g.make("candle_priestess") for _ in range(12)]
    if n == 46:  # before hidden traps, one of them known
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
    if n == 28:  # those that die into their hearth: theirs by a blow and by a spell, mine in a trade
        game, g = table("Mage", "Mage"); g.sides[me].mana = 9
        hold(g, me, "moon_spark", "falling_star", "old_river"); lay(g, me, "ember_mountain", "old_river", "trapper"); lay(g, foe, "old_river", "trapper")
        stand(g, me, "pack_mother", "ashborn_falconer", "hound", "ashborn_falconer"); stand(g, foe, "ashborn_falconer", "moon_queen", "red_mask", "ashborn_falconer"); g.sides[foe].board[1].hp = 1
    if n == 29:  # their turn: my trap springs on what they play, and a spell of theirs sets something off
        game, g = table("Hunter", "Priest"); g.sides[me].mana = 3; g.sides[foe].mana = 9
        hold(g, me, "old_river", "pack_mother"); t = next(c for c in g.sides[me].deck if c.key == "jaws"); g.sides[me].deck.remove(t); g.sides[me].hearth.append(Stone(t, True)); lay(g, me, "ember_mountain", "old_river")
        stand(g, me, "trapper", "hound", "beast_friend"); stand(g, foe, "mercy_turned"); g.sides[foe].life = 12; lay(g, foe, *["old_river"] * 9)
        hold(g, foe, "red_mask", "open_heart", "open_heart")
    if n == 19:  # a card right under the stone it is aimed at, and a trap of theirs that springs on my move
        game, g = table("Rogue", "Hunter"); g.sides[me].mana = 9
        hold(g, me, "stone_breaker", "old_river", "sleight", "pack_mother", "red_mask"); lay(g, me, "ember_mountain", "old_river", "trapper", "old_river", "pack_leader", "trapper", "old_river", "red_mask", "trapper")
        stand(g, foe, "mercy_turned"); t = next(c for c in g.sides[foe].deck if c.key == "jaws"); g.sides[foe].deck.remove(t); g.sides[foe].hearth.append(Stone(t, True))
    if n == 8:  # their turn as 17, both rows long: what does a card that is read lie over
        game, g = table("Paladin", "Mage"); g.sides[me].mana = 3
        hold(g, me, "banner_bearer", "old_river", "oath"); lay(g, me, "ember_mountain", "old_river", "trapper")
        stand(g, me, "trapper", "banner_bearer", "trapper", "hound", "anvil_brute", "banner_bearer"); stand(g, foe, "cloud_reader", "trapper", "hound", "anvil_brute", "trapper"); lay(g, foe, "old_river", "trapper", "moon_spark", "cloud_reader", "falling_star", "old_river")
        hold(g, foe, "falling_star", "moon_spark", "cloud_reader", "old_river", "ember_mountain")
    if n == 35:  # five stand and can attack, a sixth comes: is it told from them in a full row
        game, g = table("Paladin", "Mage"); g.sides[me].mana = 6
        hold(g, me, "banner_bearer", "old_river"); lay(g, me, "ember_mountain", "old_river", "trapper")
        stand(g, me, "trapper", "banner_bearer", "trapper", "hound", "anvil_brute"); stand(g, foe, "cloud_reader", "trapper")
    if n == 17:  # their turn: burns, spells, minions
        game, g = table("Paladin", "Mage"); g.sides[me].mana = 3
        hold(g, me, "banner_bearer", "old_river", "oath"); lay(g, me, "ember_mountain", "old_river", "trapper")
        stand(g, me, "trapper", "banner_bearer"); stand(g, foe, "cloud_reader"); lay(g, foe, "old_river", "trapper", "moon_spark", "cloud_reader", "falling_star", "old_river")
        hold(g, foe, "falling_star", "moon_spark", "cloud_reader", "old_river", "ember_mountain")
    if n == 9:  # a good turn: one can attack, one has attacked, three come (one with Rush, that finds nobody else than who stands there)
        game, g = table("Paladin", "Druid"); g.sides[me].mana = 9
        hold(g, me, "wandering_healer", "retainer", "banner_bearer", "silver_lancer", "candle_priestess"); lay(g, me, "ember_mountain", "old_river", "trapper")
        stand(g, me, "trapper", "drill_captain"); stand(g, foe, "red_mask", "anvil_brute")
    if n == 32:  # who comes has a Shield, beside one that can attack
        game, g = table("Paladin", "Druid"); g.sides[me].mana = 9
        hold(g, me, "sworn_brothers", "old_river", "banner_bearer"); lay(g, me, "ember_mountain", "old_river", "trapper"); stand(g, me, "trapper"); stand(g, foe, "red_mask")
    if n == 33:  # one that can, one that comes
        game, g = table("Paladin", "Druid"); g.sides[me].mana = 3
        hold(g, me, "retainer", "old_river", "banner_bearer"); lay(g, me, "ember_mountain", "old_river", "trapper"); stand(g, me, "drill_captain"); stand(g, foe, "red_mask")
    if n == 34:  # their eight on my hero
        game, g = table("Paladin", "Druid"); g.sides[me].mana = 3; hold(g, me, "banner_bearer", "old_river"); lay(g, me, "ember_mountain", "old_river"); g.sides[foe].hand = []; stand(g, foe, "ember_mountain", "ember_mountain"); g.sides[foe].deck = [g.make("old_river") for _ in range(12)]
    if n in (30, 31):  # their last act kills one of mine: by a blow, by a spell
        game, g = table("Paladin", "Druid" if n == 30 else "Rogue"); g.sides[me].mana = 3
        hold(g, me, "banner_bearer", "old_river", "oath", "trapper"); lay(g, me, "ember_mountain", "old_river", "trapper")
        stand(g, me, "drill_captain"); stand(g, me, "hound", "retainer", kw=1); g.sides[foe].hand = []
        if n == 30: stand(g, foe, "ember_mountain")
        else: hold(g, foe, "red_cut", "red_cut"); lay(g, foe, *["old_river"] * 9)
        g.sides[foe].deck = [g.make("old_river") for _ in range(12)]
    if n in (40, 43, 44, 45):  # their turn: Wild Swing on somebody of mine, Stone Breaker on my stone, my turn's mana 3
        game, g = table("Paladin", "Druid"); g.sides[me].mana = 3; g.sides[me].life = 24 if n != 44 else 4
        hold(g, me, "banner_bearer", "old_river", "oath"); lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader")
        g.sides[foe].hand = []
        if n != 44: stand(g, me, "trapper", "banner_bearer")
        if n == 45: stand(g, me, "hound", "trapper"); stand(g, foe, "trapper", "hound", "red_mask")
        if n == 40: hold(g, foe, "wild_swing", "wild_swing"); lay(g, foe, *["wild_swing"] * 8)
        if n == 43: hold(g, foe, "stone_breaker", "stone_breaker"); lay(g, foe, *["stone_breaker"] * 8)
        if n in (44, 45): hold(g, foe, "wild_swing", "stone_breaker"); lay(g, foe, *["wild_swing"] * 8)
        g.sides[foe].deck = [g.make("stone_breaker") for _ in range(12)]
    if n == 41:  # what cannot be paid, and the power: 3 mana, one burned
        game, g = table("Paladin", "Druid"); g.sides[me].mana = 2
        hold(g, me, "dawn", "trapper", "retainer", "ember_mountain", "oath"); lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader")
        stand(g, me, "trapper", "banner_bearer"); stand(g, foe, "red_mask", "anvil_brute", "hound", "trapper")
    if n == 42:  # a trade where both fall, one that lives, and a spell that is aimed
        game, g = table("Mage", "Druid"); g.sides[me].mana = 9
        hold(g, me, "moon_spark", "cold_moon", "falling_star", "old_river", "trapper", "old_river", "trapper"); lay(g, me, "ember_mountain", "old_river", "trapper", "pack_leader")
        stand(g, me, "pack_mother", "trapper", "anvil_brute"); stand(g, foe, "red_mask", "anvil_brute", "hound", "trapper", "banner_bearer")
    if n == 18:  # their turn: a weapon, armour, a big one
        game, g = table("Paladin", "Warrior"); g.sides[me].mana = 3
        hold(g, me, "banner_bearer", "old_river", "oath"); lay(g, me, "ember_mountain", "old_river", "trapper")
        stand(g, me, "trapper"); lay(g, foe, "old_river", "trapper", "ember_blade", "old_river", "red_mask")
        hold(g, foe, "ember_blade", "ember_blade"); g.sides[foe].deck = [g.make("ember_blade") for _ in range(12)]
    return game
def laid(self, setup):
    if not 9001 <= setup.seed < 9050: return real(self, setup)
    dealt = real(self, setup); ME[0] = setup.you or 0
    return Dealt(scene(setup.seed - 9000), dealt.seats, dealt.bots)
H.Hearthstone.deal = laid
if sys.argv[1] == "try":
    from src.table.match import Match
    from src.table.game import Setup
    for n in map(int, sys.argv[2:]):
        m = Match("t", Setup(game="hearthstone", decks=("Paladin", "Druid"), level="regular", seed=9000 + n, you=0)); at = len(m.steps); m.act(next(a.id for a in m.now.moves if a.kind == "end"))
        while m.mover not in (None, m.you): m.foe_step()
        for s in m.steps[at:]: print(n, s.by, s.kind, s.label, [b["kind"] for b in s.beats], len(s.board["you"]["minions"]), len(s.board["you"]["hand"]))
    sys.exit()
import uvicorn, random, asyncio
import src.server.main as main
from src.server.main import socket_app
from src.server.routes import table as T
from src.table.ids import Counter, counted
MINE = {}
async def pick(match_id: str, level: str = "hard"):
    """What our own bot would do for the person at the page."""
    seated = await T._at(match_id); match = seated.match; now = match.now
    if now.mover != match.you: return {"id": None}
    deck = match.setup.decks[match.setup.you or 0]
    bot = MINE.setdefault((match_id, level), match.rules.bot(match.you, deck, level, 5))
    def think():
        d = match.rules.port.decision(now.game)
        with counted(Counter(1 << 25)): return bot.decide(now.game, d, match.rules.port).id
    try: chosen = await asyncio.to_thread(think)
    except Exception as e: return {"id": None, "why": repr(e)}
    named = match._named(chosen)
    return {"id": named.id if named else None, "port": chosen, "ids": [a.id for a in now.moves if not a.disabled_reason]}
app = getattr(main, "app", None) or getattr(main, "fastapi_app", None)
app.router.routes.insert(0, __import__("fastapi").routing.APIRoute("/lab/pick/{match_id}", pick, methods=["GET"]))
uvicorn.run(socket_app, host="127.0.0.1", port=int(sys.argv[1]), log_level="warning")
