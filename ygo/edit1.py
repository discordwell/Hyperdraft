p='src/ai/yugioh/port.py'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
r('''        name = d.name[cid]
        seat = d.side(cid)
        if seat >= 0 and seat != self.mine and cid not in d.known:
            m, b = d.mon(cid), d.spell(cid)
            if m is not None and m.pos == SET:
                return "a face-down monster"
            if b is not None and not b.up:
                return "a face-down card"
        return name
''','''        name, seat = d.name[cid], d.side(cid)
        if seat < 0:
            return name
        row = d.mons(seat) if d.mon(cid) is not None else d.backs(seat)
        alike = [c.id for c in row if self._covered(c.id) == self._covered(cid) and (self._covered(cid) or c.card.name == name)]
        if self._covered(cid):
            name = "face-down monster" if d.mon(cid) is not None else "face-down card"
        if len(alike) > 1:
            return f"the {NTH[alike.index(cid)]} {name}"
        return f"the {name}" if self._covered(cid) else name

    def _covered(self, cid: str) -> bool:
        """Whether this card on the field lies face-down for the reader."""
        d = self.d
        m, b = d.mon(cid), d.spell(cid)
        down = m.pos == SET if m is not None else not b.up
        return down and d.side(cid) != self.mine and cid not in d.known
''')
r('''class _Words:
''','''NTH = ("1st", "2nd", "3rd", "4th", "5th", "6th")


class _Words:
''')
r('''        if o.pos == SET and (d.side(t) != self.mine and t not in d.known):
            return left, "a face-down monster"
''','''        if self._covered(t):
            return left, self.name(t)
''')
r('''def _action(d: Duel,''','''def heard(d: Duel, action_id: str) -> str:
    """A move in the words both sides may read."""
    verb, cid, picks = action_id.split(":")
    return _Words(d, -1).of((verb, cid, tuple(p for p in picks.split("+") if p)))


def _action(d: Duel,''')
open(p,'w').write(s)

p='src/ai/yugioh/bot.py'; s=open(p).read()
r('''def think(d: Duel, seat: int, rng: random.Random, mind: Mind, out_of_time: Optional[Callable[[], bool]] = None) -> Move:
    listed = worth_trying(d, seat, Y.moves(d))
    if len(listed) == 1:
        return listed[0]
''','''def think(d: Duel, seat: int, rng: random.Random, mind: Mind, out_of_time: Optional[Callable[[], bool]] = None) -> Move:
    return weigh(d, seat, rng, mind, out_of_time)[0]


def weigh(d: Duel, seat: int, rng: random.Random, mind: Mind, out_of_time: Optional[Callable[[], bool]] = None) -> list[Move]:
    """The moves of this decision, best first."""
    listed = worth_trying(d, seat, Y.moves(d))
    if len(listed) == 1:
        return listed
''')
r('''    tried = 0
    for left''','''    tried, order = 0, []
    for left''')
r('''                return listed[max(alive, key=lambda i: total[i] / count[i])]
        alive.sort(key=lambda i: -total[i] / count[i])
        if left > 1:
            alive = alive[:max(1, (len(alive) + 1) // 2)]
    return listed[alive[0]]
''','''                alive.sort(key=lambda i: -total[i] / count[i])
                return [listed[i] for i in alive + order]
        alive.sort(key=lambda i: -total[i] / count[i])
        if left > 1:
            half = max(1, (len(alive) + 1) // 2)
            alive, order = alive[:half], alive[half:] + order
    return [listed[i] for i in alive + order]
''')
open(p,'w').write(s)
