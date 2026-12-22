"""mods.py   changes to cards and decks that lab3.py puts in at the start of a match: MODS[name] = (class, function)"""
from src.cards.hearth import decks
from src.cards.hearth.kit import *
OLD = []
def put(key, **new):
    d = CARDS[key]
    for k, v in new.items(): OLD.append((d, k, getattr(d, k))); setattr(d, k, v)
def swap(cls, **n):
    OLD.append((decks.LISTS, cls, decks.LISTS[cls])); new = dict(decks.LISTS[cls])
    for k, v in n.items():
        new[k] = new.get(k, 0) + v
        if not new[k]: del new[k]
        assert new.get(k, 0) >= 0, k
    assert sum(new.values()) == 30, (cls, sum(new.values())); decks.LISTS[cls] = new
def reset():
    while OLD:
        d, k, v = OLD.pop()
        if isinstance(d, dict): d[k] = v
        else: setattr(d, k, v)

def past_taunt(g, me, x):
    """x (a minion or a Side) can be attacked: Taunt comes first."""
    return (x.id if isinstance(x, Minion) else x.hero_id) in g.prey(me, None)

def heart():  # Open Heart: 4 mana, only the enemy minions, no damage to the hero
    def light(g, me, src, t):
        for m in g.sides[1 - me].board[:]: g.hit(m.id, 2, src.id, me, spell=True)
        for m in g.sides[me].board[:]: g.heal(m.id, 2, me)
        g.heal(own_hero(g, me), 2, me)
    put('open_heart', cost=4, play=light)
def swing():  # Shield Rush: Taunt must be hit first
    put('shield_rush', target='foe:character', target_if=past_taunt)
def altar(hp=6, cost=8):  # The Last Fire stands on the table for a turn first
    def start(g, me, m, seat, info):
        if seat != me: return
        n = 0
        for card in stones(g, me): g.melt(me, card.id); n += 1
        g.hit(foe_hero(g, me), 2 * n, m.id, me)
    put('last_fire', kind='minion', atk=0, hp=hp, cost=cost, play=None, on={'start': start})
MODS = {
    'heart': ('Priest', heart), 'swing': ('Warrior', swing), 'altar': ('Warlock', altar),
    'guard': ('Warlock', lambda: swap('Warlock', temple_guardian=2, all_burns=-2)),
}
def tide():  # Rising Tide washes the enemy's Armor away as well
    def play(g, me, src, t):
        g.sides[1 - me].armor = 0
        for m in g.sides[1 - me].board[:]: g.hit(m.id, 4, src.id, me, spell=True)
    put('rising_tide', play=play)
MODS['tide'] = ('Mage', tide)
MODS['flat'] = ('', lambda: None)  # the judge without its opinion of the pairing (lab3.py puts flat.json in)
def pierce():  # Red Cut goes past Armor
    def play(g, me, src, t):
        foe = g.sides[1 - me]; kept, foe.armor = foe.armor, 0
        g.hit(t, 4 if chained(g, me) else 2, src.id, me, spell=True)
        foe.armor = kept
    put('red_cut', play=play)
MODS['pierce'] = ('Rogue', pierce)
def purge():  # Everything Burns also melts what lies face down in the enemy's hearth
    old = CARDS['all_burns'].play
    def play(g, me, src, t):
        for s in g.sides[1 - me].hearth[:]:
            if s.down: g.melt(1 - me, s.card.id)
        old(g, me, src, t)
    put('all_burns', play=play)
MODS['purge'] = ('Warlock', purge)
MODS['drain'] = ('Warlock', lambda: swap('Warlock', heart_drinker=1, all_burns=-1))
MODS['altar4'] = ('Warlock', lambda: altar(4)); MODS['altar7'] = ('Warlock', lambda: altar(6, 7))
def moon():  # The Moon Queen becomes a stone again when she dies
    from src.cards.hearth.neutral import _ashborn
    put('moon_queen', dies=_ashborn)
MODS['moon'] = ('Mage', moon)
def scroll():  # Scroll Keeper copies any spell that lies in the graveyard, too
    pass
MODS['early'] = ('Priest', lambda: swap('Priest', morning_star=-1, ash_gleaner=-1, ashborn_falconer=2))
MODS['purge1'] = ('Warlock', lambda: (purge(), swap('Warlock', lantern_goblin=1, all_burns=-1)))
MODS['altar6'] = ('Warlock', lambda: altar(6, 6)); MODS['altar5'] = ('Warlock', lambda: altar(5, 5)); MODS['altar68'] = ('Warlock', lambda: altar(8, 6))
MODS['heart3'] = ('Priest', lambda: (heart(), put('open_heart', cost=3)))
MODS['scorp'] = ('Priest', lambda: swap('Priest', wandering_healer=-1, cellar_scorpion=1))
def speaker(cost=10):  # Speaker for the Ashes: 1 less for each minion in the enemy's hearth
    put('ash_speaker', cost=cost, price=lambda g, me, card: len(stones(g, 1 - me, lambda c: c.d.kind == 'minion')))
MODS['speaker'] = ('Priest', speaker); MODS['speaker2'] = ('Priest', lambda: (speaker(), swap('Priest', morning_star=-1, ash_speaker=1)))
def library(less):  # Scroll Keeper copies every spell in the hearth
    def play(g, me, m, t):
        for card in stones(g, me, lambda c: c.d.kind == 'spell'): g.give(me, g.make(card.key)._replace(less=less))
    put('scroll_keeper', target='', target_if=None, play=play)
MODS['library3'] = ('Mage', lambda: library(3)); MODS['library'] = ('Mage', lambda: library(0)); MODS['library2'] = ('Mage', lambda: library(2))
MODS['moon1'] = ('Mage', lambda: (moon(), swap('Mage', moon_queen=-1, cellar_scorpion=1)))
def star(per=3):  # Morning Star: 1 less for each 3 life you have lost
    put('morning_star', price=lambda g, me, card: (30 - g.sides[me].life) // per)
MODS['star'] = ('Priest', star); MODS['star2'] = ('Priest', lambda: (star(), swap('Priest', ash_gleaner=-1, morning_star=1)))
MODS['star4'] = ('Priest', lambda: star(4))
MODS['nowhisper'] = ('Priest', lambda: swap('Priest', whisper=-1, cellar_scorpion=1))
MODS['nospeaker'] = ('Priest', lambda: swap('Priest', ash_speaker=-1, bell_ringer=0, silver_lancer=1))
MODS['nocall'] = ('Priest', lambda: swap('Priest', call_back=-1, ashborn_falconer=1))
MODS['nogleaner'] = ('Priest', lambda: swap('Priest', ash_gleaner=-1, lantern_goblin=1))
MODS['mA'] = ('Mage', lambda: swap('Mage', coal_thrower=-1, red_sky_dragon=1))
MODS['mB'] = ('Mage', lambda: swap('Mage', moon_spark=-1, hearth_keeper=1))
MODS['mC'] = ('Mage', lambda: swap('Mage', sky_dancer=-1, mirror_maiden=1))
MODS['mD'] = ('Mage', lambda: swap('Mage', temple_guardian=-1, cellar_scorpion=1))
MODS['mE'] = ('Mage', lambda: swap('Mage', cold_moon=-1, rising_tide=1))
MODS['steal1'] = ('Priest', lambda: swap('Priest', soul_theft=-1, cellar_scorpion=1))
MODS['spark1'] = ('Mage', lambda: swap('Mage', moon_spark=-1, ember_mountain=1))
def mercy(cost=6):  # Open Heart: 1 less for each enemy minion
    put('open_heart', cost=cost, price=lambda g, me, card: len(g.sides[1 - me].board))
MODS['mercy6'] = ('Priest', mercy)
MODS['frost'] = ('Mage', lambda: swap('Mage', cold_moon=-1, ashborn_falconer=1))
MODS['mercy7'] = ('Priest', lambda: mercy(7))
def mercy2(cost=9):
    put('open_heart', cost=cost, price=lambda g, me, card: 2 * len(g.sides[1 - me].board))
MODS['mercy92'] = ('Priest', mercy2); MODS['mercy82'] = ('Priest', lambda: mercy2(8))
MODS['stealhk'] = ('Priest', lambda: swap('Priest', soul_theft=-1, hearth_keeper=1))
MODS['h1'] = ('Hunter', lambda: swap('Hunter', ambush=-1, snare=1))
def purge_one():  # Everything Burns also melts one face-down stone, the oldest
    old = CARDS['all_burns'].play
    def play(g, me, src, t):
        s = next((s for s in g.sides[1 - me].hearth if s.down), None)
        if s: g.melt(1 - me, s.card.id)
        old(g, me, src, t)
    put('all_burns', play=play)
MODS['purgeone'] = ('Warlock', purge_one)
MODS['h2'] = ('Hunter', lambda: swap('Hunter', loose_the_hounds=-1, stone_breaker=1))
MODS['h3'] = ('Hunter', lambda: swap('Hunter', loose_the_hounds=-1, hearth_keeper=1))
MODS['h4'] = ('Hunter', lambda: swap('Hunter', pack_leader=-1, stone_breaker=1))
MODS['h5'] = ('Hunter', lambda: swap('Hunter', loose_the_hounds=-1, old_tracker=1))
MODS['pit2'] = ('Hunter', lambda: put('loose_the_hounds', cost=2))
MODS['w1'] = ('Warrior', lambda: swap('Warrior', forge_maiden=-1, cellar_scorpion=1))
MODS['w2'] = ('Warrior', lambda: swap('Warrior', forge_maiden=-1, wounded_general=1))
MODS['w3'] = ('Warrior', lambda: swap('Warrior', smelt=-1, cellar_scorpion=1))
MODS['d1'] = ('Druid', lambda: swap('Druid', grandfather_tree=-1, cellar_scorpion=1))
MODS['p1'] = ('Priest', lambda: swap('Priest', soul_theft=-1, red_sky_dragon=1))
MODS['g1'] = ('Mage', lambda: swap('Mage', star_charts=-1, ember_mountain=1))
MODS['g2'] = ('Mage', lambda: swap('Mage', moonlit_warden=-1, ember_mountain=1))
MODS['queen10'] = ('Mage', lambda: put('moon_queen', cost=10))
MODS['queen11'] = ('Mage', lambda: put('moon_queen', cost=11))
MODS['g5'] = ('Mage', lambda: swap('Mage', red_sky_dragon=-1, ember_mountain=1))
MODS['g2'] = ('Mage', lambda: swap('Mage', moonlit_warden=-1, ember_mountain=1))
MODS['pa1'] = ('Paladin', lambda: swap('Paladin', dawn=-1, stone_breaker=1))
MODS['w4'] = ('Warrior', lambda: swap('Warrior', smelt=-1, wounded_general=1))
MODS['wl1'] = ('Warlock', lambda: swap('Warlock', feed_the_fire=-1, smoke_drinker=1))
MODS['h6'] = ('Hunter', lambda: swap('Hunter', powder_keg=-1, red_sky_dragon=1))
def tide3(n=3, cost=6):  # Rising Tide weaker
    def play(g, me, src, t):
        for m in g.sides[1 - me].board[:]: g.hit(m.id, n, src.id, me, spell=True)
    put('rising_tide', play=play, cost=cost)
MODS['rt3'] = ('Mage', tide3); MODS['rt7'] = ('Mage', lambda: tide3(4, 7))
MODS['g7'] = ('Mage', lambda: swap('Mage', rising_tide=-1, hearth_keeper=1))
MODS['w5'] = ('Warrior', lambda: swap('Warrior', iron_wall=-1, ember_mountain=1))
MODS['w6'] = ('Warrior', lambda: swap('Warrior', iron_wall=-1, smoke_drinker=1))
MODS['k1'] = ('Hunter', lambda: swap('Hunter', powder_keg=-1, stone_breaker=1))
MODS['pa2'] = ('Paladin', lambda: swap('Paladin', hearth_keeper=-1, stone_breaker=1))
MODS['p2'] = ('Priest', lambda: swap('Priest', whisper=-1, coal_thrower=1))
MODS['wl2'] = ('Warlock', lambda: swap('Warlock', feed_the_fire=-1, heart_drinker=1))
MODS['k4'] = ('Hunter', lambda: swap('Hunter', powder_keg=-1, snare=1))
MODS['k5'] = ('Hunter', lambda: swap('Hunter', powder_keg=-1, hearth_keeper=1))
def keg(n):  # Powder Keg: n damage split at random among all enemies, not 2 to each
    event, old = CARDS['powder_keg'].trap
    def spring(g, me, stone, seat, info, asking):
        if asking: return old(g, me, stone, seat, info, True)
        for _ in range(n):
            if not g.over:
                g.hit(g.pick(foes(g, me)), 1, stone.card.id, me)
                g.settle()
        return True
    put('powder_keg', trap=(event, spring))
MODS['keg6'] = ('Hunter', lambda: keg(6)); MODS['keg5'] = ('Hunter', lambda: keg(5))
MODS['lf10'] = ('Warlock', lambda: put('last_fire', cost=10)); MODS['lf9'] = ('Warlock', lambda: put('last_fire', cost=9))
MODS['st4'] = ('Priest', lambda: put('soul_theft', cost=4, price=None))
def steal(cost=5, top=9, down=1):  # Steal the Fire: at most `top` cheaper
    put('soul_theft', cost=cost, price=lambda g, me, card: min(top, max(0, len(g.sides[1 - me].hearth) - len(g.sides[me].hearth))))
MODS['st51'] = ('Priest', lambda: steal(5, 1)); MODS['st52'] = ('Priest', lambda: steal(5, 2))
MODS['d2'] = ('Druid', lambda: swap('Druid', grandfather_tree=-1, ember_mountain=1))
MODS['r1'] = ('Rogue', lambda: swap('Rogue', stone_breaker=-1, ash_gleaner=1))
MODS['r2'] = ('Rogue', lambda: swap('Rogue', smoke_bomb=-1, ash_gleaner=1))
MODS['d3'] = ('Druid', lambda: swap('Druid', ashborn_falconer=-1, stone_breaker=1))
MODS['sh1'] = ('Shaman', lambda: swap('Shaman', five_stars=-1, wandering_healer=1))
MODS['sh2'] = ('Shaman', lambda: swap('Shaman', stone_elder=-1, hearth_keeper=1))
MODS['sh3'] = ('Shaman', lambda: swap('Shaman', fox_spirits=-1, four_winds=1))
MODS['h7'] = ('Hunter', lambda: swap('Hunter', ashborn_falconer=-1, hearth_keeper=1))
def knives(n, minion=False):  # Twin Knives: n damage, or never to a hero
    def play(g, me, m, t):
        if t: g.hit(t, n, m.id, me)
    put('twin_knives', play=play, **({'target': 'any:minion'} if minion else {}))
MODS['tk2'] = ('Rogue', lambda: knives(2)); MODS['tkm'] = ('Rogue', lambda: knives(3, True))
MODS['h9'] = ('Hunter', lambda: swap('Hunter', ashborn_falconer=-1, stone_breaker=1))
MODS['h10'] = ('Hunter', lambda: swap('Hunter', spirit_steed=-1, stone_breaker=1))
MODS['cf5'] = ('Hunter', lambda: put('red_hunter', hp=5)); MODS['as2'] = ('Hunter', lambda: put('aimed_shot', cost=2)); MODS['cf4'] = ('Hunter', lambda: put('red_hunter', cost=4))
MODS['r3'] = ('Rogue', lambda: swap('Rogue', strike_force=-1, ash_gleaner=1))
MODS['td7'] = ('Shaman', lambda: put('tide_dragon', cost=7))
MODS['td'] = ('Shaman', lambda: None)
MODS['w8'] = ('Warrior', lambda: swap('Warrior', forge_maiden=-1, old_river=1))
MODS['w9'] = ('Warrior', lambda: swap('Warrior', iron_wall=-1, cellar_scorpion=1))
