import re
p='src/table/games/cats.py'; s=open(p).read()
s=s.replace('''        ``works``: the cats whose doing in the other house has just begun, or grown."""
        me, out, was, stood = SEATS.index(seat), [], self._drawn(before, seat), before
''','''        ``works``: the cats whose doing in the other house has just begun, or grown.
        A house's score never turns back while cats still go: where it would, it waits until the last of them is down (``_at_once``)."""
        me, out, was, stood = SEATS.index(seat), [], self._drawn(before, seat), before
        ends: list[E.House] = []  # the match after each of ``out``
''')
s=s.replace('''                out += [beat, {"kind": "falls", "side": beat["side"], "gains": {beat["side"]: falls}, "set": _changed(was, now)}]
                was = now
                continue
''','''                out += [beat, {"kind": "falls", "side": beat["side"], "gains": {beat["side"]: falls}, "set": _changed(was, now)}]
                was = now
                ends += [stood] * (len(out) - len(ends))
                continue
''')
s=s.replace('''                out += [counts] if beat["kind"] == "points" else [beat, counts]
        return out
''','''                out += [counts | {"done": True}] if beat["kind"] == "points" else [beat, counts]
            ends += [stood] * (len(out) - len(ends))
        return _at_once(out, ends, before, me)
''')
s=s.replace('''def _as_worth(now: dict''','''def _at_once(told: list[dict[str, Any]], ends: list[E.House], before: E.House, me: int) -> list[dict[str, Any]]:
    """The beats of a move, where the score of a house goes one way while cats go home, or are sent somewhere: where it would
    turn back (a bowl is well again for as long as the next one needs to leave it too), it waits until the last of them is
    down. The numbers at the places count along. What came of it all is counted out then on the cats that bring it (``score``
    in place of a place: those have counted theirs). ``ends``: the match after each beat."""
    out: list[Any] = [[beat] for beat in told]
    score = [E.score(before, side) for side in (0, 1)]
    i = 0
    while i < len(told):
        goes = lambda k: k < len(told) and (told[k]["kind"] in GOES or told[k]["kind"] == "counts" and "done" not in told[k])
        if not goes(i):
            for side in (0, 1):
                score[side] = told[i]["set"].get(f"{WHO[side != me]}.score", score[side])
            i += 1
            continue
        first, lies = i, told[i]["kind"] != "moves"  # what is traded has gone before the two of the trick lie down
        while goes(i) and (lies or told[i]["kind"] in ("moves", "counts")):
            i += 1
        for side in (0, 1):
            who, now, changed = WHO[side != me], score[side], []
            for k in range(first, i):
                n = told[k]["set"].get(f"{who}.score", now)
                if n != now:
                    changed.append((k, n - now))
                now = n
            was, score[side] = score[side], now
            if len({by > 0 for _, by in changed}) < 2:
                continue
            last = changed[-1][0]
            end = {key: told[last]["set"][key] for key in (f"{who}.score", f"cards.{who}_points")}
            for k in range(first, i):
                beat = told[k]
                for key in end:
                    beat["set"].pop(key, None)
                if who in beat.get("gains", {}):
                    del beat["gains"][who]
                    if not beat["gains"]:
                        del beat["gains"]
                        if beat["kind"] == "counts":  # nothing is counted here any more: the places have it with the cat that did it
                            told[k - 1]["set"] |= beat["set"]
                            out[k] = []
                if k == last:
                    brings = _more(before if first == 0 else ends[first - 1], ends[k], side)
                    if now - was >= COUNTED and len(brings) > 1 and min(brings.values()) >= 0 and sum(brings.values()) == now - was:
                        out[k].append({"kind": "counts", "side": who, "gains": {who: [(cat_id(cat), {"score": n}) for cat, n in brings.items()]}, "set": end})
                    else:
                        (out[k][0] if out[k] else told[k - 1])["set"].update(end)
    for beat in told:
        beat.pop("done", None)
    return [beat for beats in out for beat in beats]


def _more(was: E.House, now: E.House, side: int) -> dict[int, int]:
    """What each cat brings the side now over what it brought before, all places together."""
    more: Counter = Counter()
    for shares, sign in ((_shares(now, side), 1), (_shares(was, side), -1)):
        for (cat, _), n in shares.items():
            more[cat] += sign * n
    return {cat: n for cat, n in more.items() if n}


def _as_worth(now: dict''',1)
s=s.replace('''GUEST_LOOKS = 60_000''','''GOES = ("lies", "moves", "leaves", "visits", "returns")  # what is told of a cat that goes somewhere
GUEST_LOOKS = 60_000''')
open(p,'w').write(s)
