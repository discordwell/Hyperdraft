def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/engine/pokemon_core.py',[
('''        """The Ability it has now: none while the other seat's Active silences it (Midnight Fluttering)."""
        own = self.face(m).ability
        if own is None or own.name == "Midnight Fluttering":
            return own
        for i in (0, 1):
            if self.seats[i].active is m:
                other = self.seats[1 - i].active
                if other is not None:
                    theirs = self.face(other).ability
                    if theirs is not None and theirs.name == "Midnight Fluttering":
                        return None
        return own
''','''        """The Ability it has now: none while an Active silences it (Midnight Fluttering, Initialization)."""
        card = self.face(m)
        own = card.ability
        if own is None or own.name == "Midnight Fluttering":
            return own
        ruled = ("ex" in card.tags or "radiant" in card.tags) and "future" not in card.tags
        for i in (0, 1):
            front = self.seats[i].active
            if front is None:
                continue
            theirs = self.face(front).ability
            if theirs is None:
                continue
            if theirs.name == "Midnight Fluttering" and self.seats[1 - i].active is m:
                return None
            if ruled and theirs.name == "Initialization" and self.ability(front) is not None:
                return None
        return own
'''),
('''        foe = self.seats[1 - me]
        card, to = self.face(source), self.face(target)
        front = target is foe.active
''','''        foe = self.seats[1 - me]
        card, to = self.face(source), self.face(target)
        front = target is foe.active
        if to.ability is not None and to.ability.name == "Safeguard" and "ex" in card.tags and self.has(target, "Safeguard"):
            return 0
'''),
('''        elif "tera" in to.tags:
            return 0
        return max(0, amount)
''','''        elif "tera" in to.tags or self.shielded(1 - me):
            return 0
        return max(0, amount)

    def shielded(self, side: int) -> bool:
        """Whether attacks do nothing at all to the Bench of ``side`` (Spherical Shield)."""
        return any(self.has(m, "Spherical Shield") for m in self.seats[side].mons())
'''),
])
sub('src/ai/pokemon/facts.py',[
('''        amount = (a.most or a.amount or _printed)(g, me, m) if (a.most or a.amount) else a.damage
''','''        if a.name == "Ghost Eye":  # counters: nothing adds to them
            best = max(best, 70)
            continue
        amount = (a.most or a.amount or _printed)(g, me, m) if (a.most or a.amount) else a.damage
'''),
('''            "Festival Lead", "Seasoned Skill") and''','''            "Festival Lead", "Seasoned Skill") and _card.name != "Mimikyu" and'''),
('''    to = g.face(target)
    if m.tool:''','''    to = g.face(target)
    if to.ability is not None and to.ability.name == "Safeguard" and "ex" in card.tags and g.has(target, "Safeguard"):
        return 0
    if m.tool:'''),
('"Flutter Mane": "CCC", "Iron Bundle": "", "Drifloon": "PP"}','"Flutter Mane": "CCC", "Iron Bundle": "", "Drifloon": "PP", "Rellor": "", "Rabsca": "", "Mimikyu": "PC"}'),
])
sub('src/cards/pokemon/printed/effects.py',[
('''    bench = foe(g, me).bench
    floor = 0
''','''    bench = [] if g.shielded(1 - me) else foe(g, me).bench
    floor = 0
'''),
('''def discard_stadium(g''','''def ghost_eye(g: Game, me: int, a: Attack) -> None:
    g.hurt(foe(g, me).active, 70)


def slight_intrusion(g: Game, me: int) -> None:
    g.hurt(g.seats[me].active, 10)


def volt_cyclone(g: Game, me: int) -> None:
    m = g.seats[me].active
    if m is not None and m.energy and g.seats[me].bench:
        g.ask(me, "energy", "Volt Cyclone: move which Energy to the Bench?", g.names(m.energy), _switch_to, where="energy",
              label="Move {}", source="Volt Cyclone")


def discard_stadium(g'''),
('''attack("Dragapult ex", "Phantom Dive"''','''attack("Mimikyu", "Ghost Eye", run=ghost_eye)
attack("Rellor", "Slight Intrusion", run=then_do(slight_intrusion))
attack("Rabsca", "Psychic", amount=lambda g, me, m: 10 + 30 * len(foe(g, me).active.energy))
attack("Iron Thorns ex", "Volt Cyclone", run=then_do(volt_cyclone))
attack("Dragapult ex", "Phantom Dive"'''),
('''ability("Fairy Zone")''','''ability("Fairy Zone")
ability("Safeguard")
ability("Spherical Shield")
ability("Initialization")'''),
])
sub('src/cards/pokemon/printed/decks.py',[('"Vitality Band": "sv1-197",\n','"Vitality Band": "sv1-197",\n    "Mimikyu": "sv4pt5-160", "Rellor": "sv5-23", "Rabsca": "sv5-24", "Iron Thorns ex": "sv6-196",\n')])
sub('tests/cards/pokemon/test_printed_cards.py',[('"Festival Lead", "Fairy Zone"}','"Festival Lead", "Fairy Zone", "Safeguard",\n                "Spherical Shield", "Initialization"}')])
