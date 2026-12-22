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
