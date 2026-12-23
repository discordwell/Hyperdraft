import re
def sub(path, *pairs):
    t = open(path).read()
    for a, b in pairs:
        assert t.count(a) == 1, (path, t.count(a), a)
        t = t.replace(a, b)
    open(path, "w").write(t)

sub("src/table/games/scp.py",
('''def unseen(s: Any) -> dict[str, Any]:
    """The guards' cards the thieves have not seen, as the thieves can count them: how many there are in the deck, the
    hand and the cells together, and which of them are monsters. It says nothing of where any of them lies."""
    left = [s.cards[c] for zone in (s.deck[GUARDS], s.hand[GUARDS], [x.card for x in s.cells if x.card >= 0]) for c in zone
            if c not in s.seen]
    monsters = Counter(card for card in left if card.kind == MONSTER)
    return {"cards": len(left), "monsters": [
        {"name": m.name, "art": art(m), "need": m.need, "worth": m.worth, "left": n}
        for m, n in sorted(monsters.items(), key=lambda x: (-x[0].worth, -x[0].need, x[0].name))]}
''', '''def left(s: Any) -> list[int]:
    """The guards' cards the thieves have not seen, in the deck, the hand and the cells together."""
    return [c for zone in (s.deck[GUARDS], s.hand[GUARDS], [x.card for x in s.cells if x.card >= 0]) for c in zone
            if s.hidden_from(THIEVES, c)]


def unseen(s: Any) -> dict[str, Any]:
    """What is ``left`` as the thieves can count it: how many cards, and which of them are monsters. It says nothing of
    where any of them lies."""
    cards = [s.cards[c] for c in left(s)]
    monsters = Counter(card for card in cards if card.kind == MONSTER)
    return {"cards": len(cards), "monsters": [
        {"name": m.name, "art": art(m), "text": m.text, "need": m.need, "worth": m.worth, "left": n}
        for m, n in sorted(monsters.items(), key=lambda x: (-x[0].worth, -x[0].need, x[0].name))]}


def lies(s: Any, heat: int, known: int = -1) -> list[dict[str, Any]]:
    """What a laid card takes from the thieves at this heat if it is a lie, the worst first: ``known`` alone, or else every
    trap among what is ``left`` and, as one without a name, all the other cards that are no monsters. An open door they
    have not seen is among those by its number only: a name less would tell what stands there."""
    def takes(c: int, n: int, **card: Any) -> dict[str, Any]:
        cards = s.lie_takes(c, heat)
        saved = s.bought_off(cards)
        return {**card, "left": n, "burns": cards - saved, "money": C.BAIL * saved}

    def named(c: int, n: int) -> dict[str, Any]:
        card = s.cards[c]
        return takes(c, n, name=card.name, art=art(card), text=card.text)

    if known >= 0:
        return [named(known, 1)]
    no_monsters = [c for c in left(s) if s.cards[c].kind != MONSTER]
    traps = {s.cards[c].key: c for c in no_monsters if s.cards[c].kind == C.TRAP}
    count = Counter(s.cards[c].key for c in no_monsters)
    out = [named(c, count[key]) for key, c in traps.items()]
    if rest := len(no_monsters) - sum(x["left"] for x in out):
        out.append(takes(-1, rest))
    return sorted(out, key=lambda x: (-x["burns"], -x["money"], "name" not in x, x.get("name", "")))


def worst(found: list[dict[str, Any]]) -> int:
    return max((x["burns"] for x in found), default=0)
'''),
('''                out["lie_burns"] = s.lie_burns(at.card if mine_or_known and not real else -1, at.heat)
''', '''                out["lies"] = [] if mine_or_known and real else lies(s, at.heat, at.card if mine_or_known else -1)
                out["lie_burns"] = worst(out["lies"])
'''),
('''        at = run.path[run.at] if run.at < len(run.path) else None
        here = s.cells[run.place]
''', '''        at = run.path[run.at] if run.at < len(run.path) else None
        here = s.cells[run.place]
        if run.place == OFFICE:
            found = [{"left": 1, "burns": run.heat, "money": 0}]
        else:
            seen = not s.hidden_from(me, here.card)
            found = [] if run.called or seen and s.cards[here.card].kind == MONSTER else lies(s, here.heat, here.card if seen else -1)
'''),
('''               "lie_burns": run.heat if run.place == OFFICE else 0 if run.called else s.lie_burns(-1, here.heat)}
''', '''               "lies": found, "lie_burns": worst(found)}
'''),
('''            now += f", burns {value(cell.get('lie_burns', '?'))} if it is a lie" if "a lie" not in now else f", burns {value(cell['lie_burns'])}"
''', '''            now += f", takes {_taken(cell.get('lies'))}" + ("" if "a lie" in now else " if it is a lie")
'''),
('''+ f"; a lie would burn {value(run['lie_burns'])}"
''', '''+ f"; a lie would take {_taken(run['lies'])}"
'''),
('''def _unsure(part: Any) -> bool:
''', '''def _taken(found: Any) -> str:
    """What the lies in ``found`` take, "1 card", or "1 to 3 cards (The Answer Box 3)" where they are not alike."""
    if not isinstance(found, list) or any(_unsure(x) or _unsure(x["burns"]) or _unsure(x["money"]) for x in found):
        return "?"
    if not found:
        return "nothing"
    cards, money = (sorted({x[k] for x in found}) for k in ("burns", "money"))
    span = lambda n, one, more: f"{n[0]} to {n[-1]} {more}" if len(n) > 1 else f"{n[0]} {one if n[0] == 1 else more}"  # noqa: E731
    said = span(cards, "card", "cards") + (f" and {span(money, 'money', 'money')}" if money[-1] else "")
    return said if len(cards) < 2 else f"{said} ({', '.join(f'{x.get("name", "any other card")} {x["burns"]}' for x in found)})"


def _unsure(part: Any) -> bool:
'''),
)
sub("src/ai/scp/port.py",
('''        if card.key == "fire":
            d = s.cells[t[0]].doors[t[1]]
''', '''        if card.key == "fire":
            d = s.cells[t[0]].doors[t[1]]
            more["chance"] = s.hidden_from(side, d)  # it lies there for all to read once it is wrecked
'''),
('''                    else make(f"Show {whom} {place_name(x[1])}", placement=f"cell/{x[1]}"))
''', '''                    else make(f"Show {whom} {place_name(x[1])}", placement=f"cell/{x[1]}", chance=True))  # seen is seen, and the director draws for a lie
'''))
