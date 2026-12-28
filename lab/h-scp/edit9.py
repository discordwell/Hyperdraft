from pathlib import Path
t = Path("~/wt/h-scp/tests/table/test_scp_promises.py")
s = t.read_text()
a = '''    if isinstance(shown, list) and isinstance(is_, list) and len(shown) == len(is_):
        return [d for i, v in enumerate(shown) for d in differs(v, is_[i], f"{path}.{i}")]
'''
b = '''    if isinstance(shown, list) and {"unsure": True} in shown:  # cards: those that surely lie there, and up to so many more
        return [f"{path}: {c} is not in {is_}" for c in shown if c != {"unsure": True} and c not in is_]
'''
assert s.count(a) == 1
s = s.replace(a, b)
a = '''    assert met > 200 and wrong == []
'''
b = '''    assert met > 200 and wrong == [], (met, len(wrong))
'''
assert s.count(a) == 1
t.write_text(s.replace(a, b))

g = Path("~/wt/h-scp/src/table/games/scp.py")
s = g.read_text()
a = '''    def unseen(self, game: Any, seat: str, foe: str) -> dict[str, Any]:
'''
b = '''    def worlds(self, game: Any, seat: str) -> list[Any]:
        """Deals that between them put every card it may be behind each closed curtain and into the thieves' fingers at the
        office, and that burn and draw differently."""
        me, deals = SEATS.index(seat), []
        may = list({game.site.cards[c]: c for c in left(game.site)}.values()) if me == THIEVES else []
        for n in range(max(DEALS, len(may))):
            deals.append(as_world(game.copied(), seat))
            s, rng = deals[-1].site, random.Random(n)
            redeal(s, me, rng)
            if not may:
                continue
            at = rng.randrange(len(s.hand[GUARDS]) or 1)
            while s.hand[GUARDS] and s.clone().roll(len(s.hand[GUARDS])) != at:
                s.rng = rng.getrandbits(64)
            if s.hand[GUARDS] and s.hidden_from(THIEVES, s.hand[GUARDS][at]):
                _swap(s, s.hand[GUARDS][at], may[n % len(may)])
            for p in s.laid():
                if s.hidden_from(THIEVES, s.cells[p].card):
                    _swap(s, s.cells[p].card, may[(n + p) % len(may)])
        return deals

    def unseen(self, game: Any, seat: str, foe: str) -> dict[str, Any]:
'''
assert s.count(a) == 1
s = s.replace(a, b)
a = '''def carried(s: Any, c: int, place: int = 1) -> dict[str, int]:
'''
b = '''def _swap(s: Any, a: int, b: int) -> None:
    """Two of the guards' cards the thieves have not seen change places."""
    other = {a: b, b: a}
    for zone in (s.deck[GUARDS], s.hand[GUARDS], *(cell.doors for cell in s.cells)):
        zone[:] = [other.get(c, c) for c in zone]
    for cell in s.cells:
        cell.card = other.get(cell.card, cell.card)


def carried(s: Any, c: int, place: int = 1) -> dict[str, int]:
'''
assert s.count(a) == 1
s = s.replace(a, b)
a = '''JUDGE = judge.taught("guest.json")
'''
b = '''DEALS = 12  # the fewest deals a preview is made in: which of two cards burns comes out alike in all of them once in 2000 times
JUDGE = judge.taught("guest.json")
'''
assert s.count(a) == 1
s = s.replace(a, b)
a = "from src.ai.core.port import Action\n"
assert s.count(a) == 1
s = s.replace(a, "from src.ai.core.fork import as_world\n" + a)
g.write_text(s)
