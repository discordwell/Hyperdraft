def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)>=1,(p,a); s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/engine/pokemon_core.py',[
('''                elif tool == "Maximum Belt" and "ex" in to.tags:
                    amount += 50
''','''                elif tool == "Maximum Belt" and "ex" in to.tags:
                    amount += 50
                elif tool == "Vitality Band":
                    amount += 10
'''),
('''            if to.weak and to.weak == card.type:
''','''            if card.type == self.weakness(1 - me, to):
'''),
('''weak=to is foe.active and self.face(to).weak == self.face(source).type)''','''weak=to is foe.active and self.weakness(1 - me, self.face(to)) == self.face(source).type)'''),
('''    def dealt(self, me: int, source''','''    def weakness(self, side: int, card: Card) -> str:
        """The type that hits this card of ``side`` twice as hard: Psychic for a Dragon that faces a Fairy Zone."""
        if card.type == "N":
            for m in self.seats[1 - side].mons():
                if self.has(m, "Fairy Zone"):
                    return "P"
        return card.weak

    def dealt(self, me: int, source'''),
('more damage to an Active ex this turn (Kieran)','more damage to an Active ex this turn (Kieran, Black Belt\'s Training)'),
])
sub('src/table/games/pokemon.py',[('bool(g.face(target).weak == card.type and n)','bool(g.weakness(1 - whose, g.face(target)) == card.type and n)')])
sub('src/ai/pokemon/value.py',[
('''        elif tool == "Maximum Belt" and "ex" in to.tags:
            amount += 50
    if to.weak == card.type:''','''        elif tool == "Maximum Belt" and "ex" in to.tags:
            amount += 50
        elif tool == "Vitality Band":
            amount += 10
    if "ex" in to.tags:
        amount += g.seats[me].boost
    if card.type == g.weakness(1 - me, to):'''),
])
sub('src/cards/pokemon/printed/effects.py',[
('''attack("Dragapult ex", "Phantom Dive"''','''attack("Lillie's Clefairy ex", "Full Moon Rondo", amount=lambda g, me, m: 20 + 20 * (
    len(g.seats[me].bench) + len(g.seats[1 - me].bench)))
attack("Dragapult ex", "Phantom Dive"'''),
('''ability("Seasoned Skill")''','''ability("Seasoned Skill")
ability("Fairy Zone")'''),
('''def switch_own(g''','''def black_belt(g: Game, me: int, target: None) -> None:
    g.seats[me].boost += 40
    g.beat("boost", seat=me, n=40)


def switch_own(g'''),
('trainer("Kieran", kieran)','trainer("Kieran", kieran)\ntrainer("Black Belt\'s Training", black_belt)'),
('"Rescue Board", "Maximum Belt",','"Rescue Board", "Maximum Belt", "Vitality Band",'),
])
sub('src/cards/pokemon/printed/decks.py',[('''    "Psychic Energy": "sve-5", "Darkness Energy": "sve-7",
}''','''    "Psychic Energy": "sve-5", "Darkness Energy": "sve-7",
    # A new card goes at the end
    "Lillie's Clefairy ex": "me2pt5-280", "Black Belt's Training": "me2pt5-255", "Vitality Band": "sv1-197",
}''')])
