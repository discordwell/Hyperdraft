import re
p='src/engine/pokemon_core.py'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a,s.count(a))
    if n: assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep('''Seats are 0 and 1. ``g.beats`` is what the last move did, in order; ``g.shown`` is whether it turned up a hidden card
or a coin.
"""''','''Seats are 0 and 1. A move is a tuple of strings: ``moves(g)`` lists them, ``make(g, move)`` takes one. ``g.beats`` is
what the last one did, in order; ``g.shown`` says which seats it showed a hidden card or a coin (a bit for each).
"""''')
rep('''    chance: bool = False
    art: str = ""
''','''    chance: bool = False
    art: str = ""
    artist: str = ""
    n: int = 0  # its place in the card list: one number for each name
''')
rep('''"stadium_used", "retreated", "once", "fell", "boost", "seen")''','''"stadium_used", "retreated", "once", "fell", "boost", "seen", "looked")''')
rep('''        self.seen: tuple[str, ...] = ()  # cards of this hand the other seat has been shown
''','''        self.seen: tuple[str, ...] = ()  # cards of this hand the other seat has been shown
        self.looked = False  # it has looked through its deck, so it knows which cards are its Prize cards
''')
rep('''        s.once, s.fell, s.boost, s.seen = self.once, self.fell, self.boost, self.seen
        return s''','''        s.once, s.fell, s.boost, s.seen, s.looked = self.once, self.fell, self.boost, self.seen, self.looked
        return s''')
rep('''    "words" (``words`` then holds each option's own). ``look`` are deck cards the seat is shown while it answers."""''',
'''    "words" (``words`` then holds each option's own). ``label`` says what choosing one does, with {} for the option.
    ``look`` are deck cards the seat is shown while it answers."""''')
rep('''    floor: int = 0  # several alike picks in a row: a set need only be named in this order
    source: str = ""  # the card that asks, by name
    chance: bool = False
''','''    label: str = "{}"
    floor: int = 0  # several alike picks in a row: a set need only be named in this order, from this option on
    idle: bool = False  # ``stop`` is allowed and never better than an option
''')
rep('''        self.shown = False
        self.bounty = 0  #''','''        self.shown = 0
        self.bounty = 0  #''')
rep('''g.beats, g.quiet, g.shown = [], self.quiet, False''','''g.beats, g.quiet, g.shown = [], self.quiet, 0''')
rep('''        heads = self.rand(2) == 0
        self.shown = True
''','''        heads = self.rand(2) == 0
        self.shown = 3
''')
rep('''    def max_hp(self, m: Mon) -> int:
        card = self.face(m)
        hp = card.hp
        if m.tool:
            tool = self.cards[m.tool].name
            if tool == "Bravery Charm" and card.stage == 0:
                hp += 50
            elif tool == "Hero's Cape":
                hp += 100
        if self.stadium and card.stage == 2 and self.stadium_name() == "Gravity Mountain":
            hp -= 30
        return hp
''','''    def max_hp(self, m: Mon) -> int:
        card = self.face(m)
        return card.hp + 50 if m.tool and card.stage == 0 and self.tool(m) == "Bravery Charm" else card.hp
''')
rep('''    def retreat_cost(self, m: Mon) -> int:''','''    def can_pay(self, me: int, m: Mon, attack: Attack) -> bool:
        cost, have = self.cost(me, m, attack), self.letters(m)
        off = 1 if m.tool and self.tool(m) == "Sparkling Crystal" and "tera" in self.face(m).tags else 0
        short = sum(max(0, cost.count(letter) - have.count(letter)) for letter in set(cost) if letter != "C")
        return short <= off and len(have) >= len(cost) - off

    def retreat_cost(self, m: Mon) -> int:''')
rep('''        if self.has(target, "Solid Shell"):
            amount -= 30
        if self.mark(target, "safe"):
            return 0
        return max(0, amount)''','''        return max(0, amount)''')
rep('''        self.beat("damage", on=to.id, n=done, weak=bool(to is foe.active and self.face(to).weak == self.face(source).type),
                  **({"none": True} if done == 0 else {}))
        return done''','''        self.beat("damage", on=to.id, n=done, left=self.left(to), by=source.id,
                  weak=to is foe.active and self.face(to).weak == self.face(source).type)
        return done''')
rep('''            m.damage += amount
            self.beat(why, on=m.id, n=amount)''','''            m.damage += amount
            self.beat(why, on=m.id, n=amount, left=self.left(m))''')
rep('''            m.damage -= n
            self.beat("heal", on=m.id, n=n)''','''            m.damage -= n
            self.beat("heal", on=m.id, n=n, left=self.left(m))''')
rep('''            s.hand.extend(got)
            self.shown = True
            self.beat("draw", seat=me''','''            s.hand.extend(got)
            self.shown |= 1 << me
            self.beat("draw", seat=me''')
rep('''        """A card from the deck to the hand."""
        s = self.seats[me]
        s.deck.remove(cid)
        s.hand.append(cid)
        self.shown = True
''','''        """A card the seat has seen goes from the deck to its hand."""
        s = self.seats[me]
        s.deck.remove(cid)
        s.hand.append(cid)
''')
i=s.index('    def leave(self, me: int'); j=s.index('    # ------------------------------------------------------------ asking')
s=s[:i]+'''    def leave(self, me: int, m: Mon) -> None:
        """``m`` and everything on it goes to the discard pile."""
        s = self.seats[me]
        s.discard += [*m.cards, *m.energy, *((m.tool,) if m.tool else ())]
        if s.active is m:
            s.active = None
        else:
            s.bench.remove(m)

'''+s[j:]
rep('''        """The deck's cards that pass, by name: the seat has looked through its deck."""
        self.shown = True
        cards = self.cards''','''        """The deck's cards that pass, by name: the seat has looked through its deck."""
        self.shown |= 1 << me
        self.seats[me].looked = True
        cards = self.cards''')
rep('''    def names(self, pool''','''    def top(self, me: int, n: int) -> tuple[str, ...]:
        """The deck's top cards, which the seat looks at."""
        self.shown |= 1 << me
        return tuple(self.seats[me].deck[:n])

    def names(self, pool''')
rep('''            g.draw(i, more)
    g.shown = True
''','''            g.draw(i, more)
''')
rep('''            g.leave(i, m, "discard")''','''            g.leave(i, m)''')
rep('''                s.hand.extend(got)
                g.shown = True
''','''                s.hand.extend(got)
                g.shown |= 1 << i
''')
rep('''    for i in (1 - g.mover, g.mover) if g.phase == "checkup" else (1 - g.mover, g.mover):
        if g.seats[i].active is None:''','''    for i in (g.mover, 1 - g.mover):  # the seat whose turn comes next chooses first
        if g.seats[i].active is None:''')
rep('''        g.ask(seat, "promote", "Choose your new Active Pokémon.", [m.id for m in s.bench], _promoted)''','''        g.ask(seat, "promote", "Choose your new Active Pokémon.", [m.id for m in s.bench], _promoted, label="Send in {}")''')
rep('''_active_placed,
          where="hand")''','''_active_placed,
          where="hand", label="Start with {}")''')
rep('''basics, _bench_placed, stop="Ready", where="hand")''','''basics, _bench_placed, stop="Ready", where="hand",
              label="Put {} on the Bench")''')
i=s.index('def can_pay(have'); j=s.index('def why_bench(')
s=s[:i]+s[j:]
rep('''    if g.mark(m, "rest"):
        return f"{g.face(m).name} can't attack this turn"
    attack = g.attacks(m)[index]
    if g.mark(m, "spent") == attack.name:
        return f"No {attack.name} this turn"
    cost = g.cost(me, m, attack)
    have = g.letters(m)
    if not can_pay(have, cost):
        short = len(cost) - len(have)
        return f"Needs {short} more Energy" if short > 0 else "Needs another kind of Energy"
    return None''','''    if g.mark(m, "rest"):
        return f"{g.face(m).name} can't attack this turn"
    attack = g.attacks(m)[index]
    if not g.can_pay(me, m, attack):
        short = len(g.cost(me, m, attack)) - len(m.energy)
        return f"Needs {short} more Energy" if short > 0 else "Needs another kind of Energy"
    return None''')
rep('''def do_end(g: Game, me: int) -> None:
    end_turn(g)
''','''def moves(g: Game) -> list[tuple[str, ...]]:
    """Every move that can be made now, by the seat that is to move (``mover(g)``). Cards of one name in a hand are one
    move, by the first of them."""
    if g.over:
        return []
    a = g.asked
    if a is not None:
        return [("pick", o) for o in a.options] + ([("stop",)] if a.stop is not None else [])
    me = g.mover
    s, cards = g.seats[me], g.cards
    out: list[tuple[str, ...]] = []
    if not g.again:
        mine = s.mons()
        seen: set[int] = set()
        for cid in s.hand:
            card = cards[cid]
            if card.n in seen:
                continue
            seen.add(card.n)
            if card.kind == POKEMON:
                if card.stage == 0:
                    if why_bench(g, me, cid) is None:
                        out.append(("bench", cid))
                else:
                    out += [("evolve", cid, m.id) for m in mine if why_evolve(g, me, cid, m) is None]
            elif card.kind == ENERGY:
                if not s.attached:
                    out += [("energy", cid, m.id) for m in mine]
            elif why_play(g, me, cid) is None:
                aims = aims_of(g, me, cid)
                out += [("play", cid)] if aims is None else [("play", cid, aim) for aim in aims]
        for m in mine:
            a = g.face(m).ability
            if a is not None and a.use is not None and why_ability(g, me, m) is None:
                if a.aims is None:
                    out.append(("ability", m.id))
                else:
                    out += [("ability", m.id, aim) for aim in a.aims(g, me, m)]
        if g.stadium and cards[g.stadium[0]].ability is not None and why_stadium(g, me) is None:
            out.append(("stadium",))
        if why_retreat(g, me) is None:
            for paid in retreat_payments(g, s.active):
                out += [("retreat", m.id, *paid) for m in s.bench]
    out += [("attack", str(i)) for i in range(len(g.attacks(s.active))) if why_attack(g, me, i) is None]
    out.append(("end",))
    return out


def mover(g: Game) -> Optional[int]:
    """Whose move it is; None once the game is over."""
    return None if g.over else g.asked.seat if g.asked is not None else g.mover


def make(g: Game, move: tuple[str, ...]) -> None:
    """Take a move of ``moves(g)`` and do everything that follows from it, up to the next choice."""
    g.beats, g.shown = [], 0
    what, args = move[0], move[1:]
    if what == "pick":
        g.answer(args[0])
    elif what == "stop":
        g.answer(None)
    else:
        me = g.mover
        if what == "bench":
            g.bench(me, args[0], g.seats[me].hand)
        elif what == "evolve":
            g.evolve(me, args[0], g.mon(args[1]))
        elif what == "energy":
            g.attach(me, args[0], g.seats[me].hand, g.mon(args[1]))
            g.seats[me].attached = True
        elif what == "play":
            do_play(g, me, args[0], args[1] if len(args) > 1 else None)
        elif what == "ability":
            do_ability(g, me, args[0], args[1] if len(args) > 1 else None)
        elif what == "stadium":
            do_stadium(g, me)
        elif what == "retreat":
            do_retreat(g, me, args[0], args[1:])
        elif what == "attack":
            do_attack(g, me, int(args[0]))
        elif what == "end":
            g.again = False
            end_turn(g)
        else:
            raise ValueError(move)
    g.run()
''')
# drop unused do_bench/do_evolve/do_energy
i=s.index('def do_bench('); j=s.index('def do_play(')
s=s[:i]+s[j:]
open(p,'w').write(s)
