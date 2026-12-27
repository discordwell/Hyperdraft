def ed(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a); s=s.replace(a,b)
    open(p,'w').write(s)
ed('src/engine/cat_house.py',
('''def _answered(h: House) -> None:
    t = h.trick
    leads, t.numbers, t.why = compare(h, t.lead, t.answer, t.place)
''','''def _answered(h: House, winner: Optional[int] = None) -> None:
    t = h.trick
    leads, t.numbers, t.why = compare(h, t.lead, t.answer, t.place)
    if winner is not None:
        leads = winner == h.leader
'''),
('''# ── Dealing ──''','''def once_more(h: House, move: int, winner: Optional[int] = None) -> House:
    """A twin of ``h`` in which ``move`` is taken; an answer leaves the trick to ``winner``, whatever the numbers say."""
    w = h.copy()
    if w.phase != ANSWER:
        play(w, move)
        return w
    w.trick.answer = move >> 2
    w.hand[1 - w.leader].remove(move >> 2)
    _answered(w, winner)
    return w


def powerless(h: House, cat: int) -> House:
    """A twin of ``h`` in which the power of ``cat`` does nothing, nor what it does by lying there."""
    twin = object.__new__(Cat)  # not made, or it would be the cat of that name from now on (``_CATS``)
    twin.__dict__.update({**h.cats[cat].__dict__, "power": Power(), "mine": tuple(((at, 1),) for at in _AT), "theirs": ((), (), ())})
    w = h.copy()
    w.cats = {**h.cats, cat: twin}
    add_up(w)
    return w


# ── Dealing ──'''),
)
ed('src/table/games/cats.py',
('''        A house's score never turns back while''','''        ``without``, in the first beat: what the move would have come to otherwise (``_without``), for the last page.
        A house's score never turns back while'''),
('''        return _at_once(out, ends, before, me)
''','''        out = _at_once(out, ends, before, me)
        if out and before.phase in (E.ANSWER, E.PLACE, E.CHOOSE) and action is not None:
            out[0]["without"] = _without(before, after, move_of(before, action), me)
        return out
'''),
('''def _more(was: E.House''','''def _without(before: E.House, after: E.House, move: int, me: int) -> dict[str, Any]:
    """By how many points the move would have gone ``me``'s way, played again without one thing at a time: ``cats``, without the
    power of that cat, wherever it changes anything; ``sick``, had the bowl of that house had enough for everybody; ``won``, had
    the other cat won the trick (for the whole round, and nothing more chosen in it)."""
    ahead = lambda h: E.score(h, me) - E.score(h, 1 - me)
    came, t, out = ahead(after) - ahead(before), before.trick, {}
    winner = next((e["winner"] for e in after.events if e["kind"] == "fight"), None)

    def again(h: E.House, move: int = move) -> int:
        return ahead(E.once_more(h, move, winner)) - ahead(h)

    cats = {}
    for cat in {c for c in (t.lead, t.answer, move >> 2 if before.phase == E.ANSWER else None) if c is not None} | {c for h in (before, after) for side in (0, 1) for c, _ in E.cats_at(h, side)}:
        idle = E.powerless(before, cat)
        if cat == t.best:  # the choice was its power
            n = again(idle, t.place) if before.phase == E.PLACE else 0
        else:
            n = again(idle)
        if n != came:
            cats[cat_id(cat)] = n
    out["cats"], out["sick"] = cats, {}
    for side in (0, 1):
        fed = before.copy()
        fed.totals[side][E.ROOM] += 99
        if (n := again(fed)) != came:
            out["sick"][WHO[side != me]] = n
    if winner is not None:
        fed = before.copy()
        fed.library = [[], []]  # whom the other one would have brought along is nobody's to know
        other = E.once_more(fed, move, 1 - winner)
        while other.round == before.round and other.phase != E.OVER:
            E.play(other, other.trick.place if other.phase == E.PLACE else E.PASS)
        out["won"] = ahead(other) - ahead(before)
    return out


def _more(was: E.House'''),
('''from src.ai.cat_house.port import PORT, SEATS, action, cat_id, covered, heard''','''from src.ai.cat_house.port import PORT, SEATS, action, cat_id, covered, heard, move_of'''),
)
