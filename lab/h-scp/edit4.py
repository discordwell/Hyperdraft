from pathlib import Path

W = Path('~/wt/h-scp')
P = W / 'src/table/games/scp.py'
t = P.read_text()
a = "def unseen(s: Any, me: int) -> dict[str, Any]:\n"
assert t.count(a) == 1
t = t.replace(a, '''def night(s: Any) -> Optional[dict[str, Any]]:
    """The most cards the guards can burn in their own next turn, and with what, as the thieves can count it: every order they have
    not seen, and every monster that burns as it is locked up and may lie in a cell, as far as the actions and the money go.
    (2026-12-27: two of three new players held one card at the end of a turn, and lost by it without having been told of any danger.)"""
    def burns(do: Any) -> int:
        ahead = s.clone()
        ahead.log, ahead.seat = [], GUARDS
        ahead.flags.pop("ending", None)
        do(ahead)
        return sum(e["n"] for e in ahead.log if e["what"] == "burn")

    def played(c: int) -> int:
        def do(ahead: Any) -> None:
            ahead.hand[GUARDS] = [c]
            ahead._do_play(c)
        return burns(do)

    def locked(c: int, place: int) -> int:
        def do(ahead: Any) -> None:
            ahead.cells[place].card = c
            ahead.lock_up(place)
        return burns(do)

    # Each with the actions and the money it takes.
    found: list[tuple[int, int, int, str]] = []
    curtains = sorted((p for p in s.laid() if s.hidden_from(THIEVES, s.cells[p].card)), key=lambda p: -s.cells[p].heat)
    places = [(s.cells[p].card, p) for p in s.laid() if p not in curtains] + list(zip([c for c in left(s) if "won" in s.cards[c].on], curtains))
    for c in left(s):
        card = s.cards[c]
        if card.kind == C.ORDER and "play" in card.on and "targets" not in card.on and (n := played(c)):
            found.append((n, 1, card.cost, card.name))
    for c, p in places:
        card = s.cards[c]
        if card.kind == MONSTER and "won" in card.on and (n := locked(c, p)):
            found.append((n, 1 + max(0, card.need - s.cells[p].heat), 0, card.name))
    most: tuple[int, list[str]] = (0, [])
    for some in range(1, 1 << len(found)):
        these = [x for i, x in enumerate(found) if some >> i & 1]
        short = max(0, sum(x[2] for x in these) - s.money[GUARDS])
        if sum(x[1] for x in these) + (short + C.GAIN - 1) // C.GAIN <= s.acts_due(GUARDS):
            most = max(most, (sum(x[0] for x in these), sorted({x[3] for x in these})))
    return {"burns": most[0], "by": most[1]} if most[0] else None


''' + a)
a = '''                "question": self._question(s, me, show), "cards": cards}
'''
assert t.count(a) == 1
t = t.replace(a, '''                **({"night": night(s)} if me == THIEVES and s.to_move() == (THIEVES, "main") else {}),
''' + a)
P.write_text(t)
