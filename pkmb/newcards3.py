import re
def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/engine/pokemon_core.py',[
('''        elif "tera" in to.tags or self.shielded(1 - me):
            return 0
        return max(0, amount)

    def shielded(self, side: int) -> bool:
        """Whether attacks do nothing at all to the Bench of ``side`` (Spherical Shield)."""
        return any(self.has(m, "Spherical Shield") for m in self.seats[side].mons())
''','''        elif "tera" in to.tags or any(self.has(m, "Wave Veil") for m in foe.mons()):
            return 0
        return max(0, amount)
''')])
sub('src/cards/pokemon/printed/effects.py',[
('bench = [] if g.shielded(1 - me) else foe(g, me).bench','bench = foe(g, me).bench'),
('''attack("Rellor", "Slight Intrusion", run=then_do(recoil(10)))
attack("Rabsca", "Psychic", amount=lambda g, me, m: 10 + 30 * len(foe(g, me).active.energy))
''','''attack("Zapdos", "Thunder Wave", run=thunder_wave)
attack("Zapdos", "Thunderbolt", run=then_do(shed_everything))
'''),
('ability("Spherical Shield")','ability("Wave Veil")'),
('''trainer("Colress's Tenacity", fetch_kinds("Colress's Tenacity", ("a Stadium", kind_of(STADIUM)), ("an Energy", kind_of(ENERGY))),
        can=needs_deck, chance=True)
''',''),
('''def call_duskulls(g''','''def shed_everything(g: Game, me: int) -> None:
    for e in list(g.seats[me].active.energy):
        g.shed(g.seats[me].active, e)


def thunder_wave(g: Game, me: int, a: Attack) -> None:
    if g.flip("Thunder Wave"):
        g.afflict(foe(g, me).active, "paralyzed")


def call_duskulls(g'''),
])
p='src/cards/pokemon/printed/decks.py'
sub(p,[('"Rellor": "sv5-23", "Rabsca": "sv5-24", ','"Manaphy": "swsh9-41", "Zapdos": "sv6-65", '),('    "Colress\'s Tenacity": "sv6pt5-87",\n','')])
s=open(p).read()
def deck(name, ch):
    global s
    a=s.index(f'    "{name}": {{\n', s.index('DECKS:')); b=s.index('    },\n',a); t=s[a:b]
    for old,new in ch:
        assert t.count(old)==1,(name,old); t=t.replace(old,new)
    s=s[:a]+t+s[b:]
deck("Festival",[('"Rellor": 2, "Rabsca": 2,','"Goldeen": 2, "Seaking": 2, "Manaphy": 1,'),('"Arven": 1, "Colress\'s Tenacity": 2, ','"Arven": 1, '),('"Professor\'s Research": 2','"Professor\'s Research": 4'),('"Iono": 1','"Iono": 2'),('"Ultra Ball": 2','"Ultra Ball": 1'),('"Kieran": 2','"Kieran": 1')])
deck("Miraidon",[('"Raikou": 2, "Iron Thorns ex": 2,','"Raikou": 1, "Zapdos": 2, "Iron Thorns ex": 1,')])
deck("Gardevoir",[('"Mimikyu": 2','"Mimikyu": 1'),('"Gardevoir ex": 2','"Gardevoir ex": 3')])
deck("Chien-Pao",[('"Switch": 1, ',''),('"Water Energy": 13','"Water Energy": 14')])
open(p,'w').write(s)
sub('src/ai/pokemon/facts.py',[
('"Rellor": "", "Rabsca": "", "Mimikyu": "PC"','"Manaphy": "", "Mimikyu": "PC"'),
('''class Stores:
    """Energy that an Ability of ours can still attach this turn, as often as we like."""

    __slots__ = ("water", "psychic", "in_play")
''','''_BANDS = {"Defiance Band": 30, "Maximum Belt": 50, "Vitality Band": 10}
_TRAINING = {"Kieran": 30, "Black Belt's Training": 40}


class Stores:
    """What a side can still add this turn: Energy that an Ability attaches as often as we like, and the damage of the
    best Supporter and Tool in its hand."""

    __slots__ = ("water", "psychic", "in_play", "training", "band")
'''),
('''        self.water = self.psychic = self.in_play = 0
''','''        self.water = self.psychic = self.in_play = self.training = self.band = 0
        ex = g.seats[1 - me].active is not None and "ex" in g.face(g.seats[1 - me].active).tags
        for c in s.hand:
            name = g.cards[c].name
            if name in _TRAINING:
                if ex and not s.supporter and g.turn > 1:
                    self.training = max(self.training, _TRAINING[name])
            elif name in _BANDS and (ex or name != "Maximum Belt") and (name != "Defiance Band" or g.behind(me)):
                self.band = max(self.band, _BANDS[name])
'''),
('''    """The most ``m`` could do to ``target`` this turn, with all that ``stores`` can give it."""
    most = damage_now(g, me, m, target, have, spare)
''','''    """The most ``m`` could do to ``target`` this turn, with all that ``stores`` can give it."""
    more = stores.training + (0 if m.tool else stores.band)
    s = g.seats[me]
    if not more or "ex" not in g.face(target).tags:
        return _fed(g, me, m, target, have, spare, stores)
    s.boost += more
    most = _fed(g, me, m, target, have, spare, stores)
    s.boost -= more
    return most


def _fed(g: Game, me: int, m: Mon, target: Mon, have: str, spare: int, stores: Stores) -> int:
    most = damage_now(g, me, m, target, have, spare)
'''),
('''                if stores.water or stores.psychic:
''','''                if stores.water or stores.psychic or stores.training or stores.band:
'''),
])
p='tests/cards/pokemon/test_printed_cards.py'; s=open(p).read()
a=s.index("def test_rabsca_keeps"); b=s.index("def test_iron_thorns_switches")
s=s[:a]+'''def test_a_wave_veil_keeps_damage_off_the_bench_and_counters_reach_it():
    g = position([("Fezandipiti ex", "DDD")], ["Dipplin", "Manaphy", "Applin"])
    applin = g.seats[1].bench[1].id
    attack(g, "Cruel Arrow"), pick(g, lambda g, o: o == applin)
    assert g.mon(applin).damage == 0
    g = position(["Drakloak", "Dusclops"], ["Dipplin", "Manaphy", "Applin"])
    C.make(g, ("ability", g.seats[0].bench[0].id, g.seats[1].bench[1].id))
    assert [name(g, m.cards[-1]) for m in g.seats[1].bench] == ["Manaphy"]


'''+s[b:]
s=s.replace('"Spherical Shield", "Initialization"','"Wave Veil", "Initialization"')
open(p,'w').write(s)
