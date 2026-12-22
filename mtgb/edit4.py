p='src/ai/mtg/bot.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r('''        return when not in ("answer", "late")
''','''        # A late card that strikes at something or can block meets an attack as well as their end step.
        return when != "answer" and (when != "late" or bool(a.targets) or CardType.CREATURE in obj.characteristics.types)
''')
r('''        root = best = _Node(world, self._value(world, eye), eye=eye)
''','''        root = best = _Node(world, self._value(world, eye), eye=eye)
        self.pressed = root.value < -W.WIN / 2      # it is dead next turn if it leaves things as they are
''')
r('''        if when == "late" and obj.zone == ZoneType.HAND:
''','''        if when == "late" and obj.zone == ZoneType.HAND and not (self.pressed and a.targets):
''')
r('''        self.spent, self.nodes = 0, self.tier.nodes
        self.until: Optional[float] = None
''','''        self.spent, self.nodes = 0, self.tier.nodes
        self.pressed = False
        self.until: Optional[float] = None
''')
r('''- **On the other's turn, and in fights** (``_answer``): letting it happen against each answer, both played out and judged.
  A counterspell waits for their spell, a draw for their end step, a pump for the blocks.
''','''- **On the other's turn, and in fights** (``_answer``): letting it happen against each answer, both played out and judged.
  A counterspell waits for their spell, a draw for their end step (or their attack, when it also strikes or blocks), a
  pump for the blocks.
''')
open(p,'w').write(s)
p='src/ai/mtg/worth.py'; s=open(p).read()
r('''"Combustion Technique": Note(2.8, when="kill"), "Day of Judgment": Note(6.0), "Deadly Cover-Up": Note(6.2),
''','''"Combustion Technique": Note(2.8, when="kill"),
''')
r('''    "Ultima": Note(6.2),
''','')
r('''NOTHING = Note()
''','''NOTHING = Note()
SWEEPERS = {"Day of Judgment": 4.2, "Deadly Cover-Up": 4.4, "Ultima": 4.4}      # held, against a player with an empty hand
TO_COME = 0.7           # and for each card in it, up to four: what they may still put down
''')
r('''    told = note(obj.name).hand
    if told is not None:
''','''    told = SWEEPERS.get(obj.name, note(obj.name).hand)
    if told is not None:
''')
r('''    worth, land_cards, cards = 0.0, 0, []
''','''    foe = next(p for p in state.players if p != seat)
    to_come = TO_COME * min(4, len(state.zones[f"hand_{foe}"].objects))     # for one sweeper: a second has less to do
    worth, land_cards, cards = 0.0, 0, []
''')
r('''            held = in_hand(obj) * (1.0''','''            told = in_hand(obj)
            if obj.name in SWEEPERS:
                told, to_come = told + to_come, 0.0
            held = told * (1.0''')
open(p,'w').write(s)
