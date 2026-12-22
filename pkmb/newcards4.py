def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/engine/pokemon_core.py',[
('"stadium_used", "retreated", "once", "fell", "boost", "seen", "looked")','"stadium_used", "retreated", "once", "fell", "boost", "seen", "looked", "barred")'),
('''        self.looked = False  # it has''','''        self.barred = 0  # the turn in which it may play no Stadium (Scorching Earth)
        self.looked = False  # it has'''),
('''        s.once, s.fell, s.boost, s.seen, s.looked = self.once, self.fell, self.boost, self.seen, self.looked
''','''        s.once, s.fell, s.boost, s.seen, s.looked, s.barred = \\
            self.once, self.fell, self.boost, self.seen, self.looked, self.barred
'''),
('''            return "One Stadium a turn"
''','''            return "One Stadium a turn"
        if s.barred == g.turn:
            return "Scorching Earth: no Stadium this turn"
'''),
])
sub('src/table/games/pokemon.py',[
('''                "stadium_played_this_turn": s.stadium if to_move else False,
''','''                "stadium_played_this_turn": s.stadium if to_move else False,
                "no_stadium_on_its_turn": s.barred >= g.turn > 0,
'''),
('''        if isinstance(you["prize_cards_known"], list):
''','''        lines += [f"{words} next Stadium has to wait a turn: Scorching Earth." for words, s in (("Your", you), ("Their", foe))
                  if s["no_stadium_on_its_turn"] is True]
        if isinstance(you["prize_cards_known"], list):
'''),
])
sub('src/ai/pokemon/facts.py',[('''    if s.stadium:
        add(STADIUM)''','''    if s.stadium or s.barred == turn:
        add(STADIUM)''')])
sub('src/cards/pokemon/printed/effects.py',[
('''attack("Zapdos", "Thunder Wave"''','''attack("Chi-Yu", "Scorching Earth", run=then_do(scorch))
attack("Zapdos", "Thunder Wave"'''),
('''def may_discard_stadium(g''','''def scorch(g: Game, me: int) -> None:
    if g.stadium and g.stadium[1] != me:
        clear_stadium(g)
        g.seats[1 - me].barred = g.turn + 1


def may_discard_stadium(g'''),
])
p='src/cards/pokemon/printed/decks.py'
sub(p,[('"Zapdos": "sv6-65", ','"Zapdos": "sv6-65", "Chi-Yu": "me1-31", ')])
s=open(p).read()
def deck(name, ch):
    global s
    a=s.index(f'    "{name}": {{\n', s.index('DECKS:')); b=s.index('    },\n',a); t=s[a:b]
    for old,new in ch:
        assert t.count(old)==1,(name,old); t=t.replace(old,new)
    s=s[:a]+t+s[b:]
deck("Charizard",[('"Fezandipiti ex": 1,','"Fezandipiti ex": 1, "Chi-Yu": 1,'),('"Counter Catcher": 2','"Counter Catcher": 1')])
deck("Chien-Pao",[('"Water Energy": 14','"Water Energy": 13'),(', "Bravery Charm": 2',''),('"Ultra Ball": 2','"Ultra Ball": 3'),('"Prime Catcher": 1','"Switch": 1, "Counter Catcher": 1, "Prime Catcher": 1')])
deck("Dragapult",[('        "Latias ex": 1,\n',''),('"Earthen Vessel": 2,','"Earthen Vessel": 2, "Switch": 1,')])
open(p,'w').write(s)
sub('tests/cards/pokemon/test_printed_cards.py',[('''def test_what_adds_damage_counts''','''def test_scorching_earth_ends_their_festival_and_keeps_the_next_one_out_for_a_turn():
    g = position([("Chi-Yu", "R"), "Pidgey"], ["Dipplin", "Applin"], foe_hand=("Festival Grounds",), deck=("Pidgey",) * 4)
    g.stadium = ("ground", 1)
    g.cards["ground"] = CARDS["Festival Grounds"]
    attack(g, "Scorching Earth")
    assert g.stadium is None and g.seats[1].active is None  # 40, and Grass is weak to Fire: 80
    pick(g)
    ground = g.seats[1].hand[0]
    assert g.mover == 1 and ("play", ground) not in C.moves(g)
    C.make(g, ("end",)), C.make(g, ("end",))
    assert ("play", ground) in C.moves(g)


def test_what_adds_damage_counts''')])
