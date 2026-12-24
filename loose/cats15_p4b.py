p='src/table/games/cats.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r('''        ends: list[E.House] = []  # the match after each of ``out``
''','''        ends: list[tuple[str, E.House]] = []  # for each of ``out`` what it tells of, and the match after it
''')
r('''                ends += [stood] * (len(out) - len(ends))
                continue
''','''                ends += [("sick", stood)] * (len(out) - len(ends))
                continue
''')
r('''                out += [counts | {"done": True}] if beat["kind"] == "points" else [beat, counts]
            ends += [stood] * (len(out) - len(ends))
''','''                out += [counts] if beat["kind"] == "points" else [beat, counts]
            ends += [(event["kind"], stood)] * (len(out) - len(ends))
''')
a=s.index('def _at_once('); b=s.index('def _more(')
s=s[:a]+'''def _at_once(told: list[dict[str, Any]], ends: list[tuple[str, E.House]], before: E.House, me: int) -> list[dict[str, Any]]:
    """The beats of a move, with the score of a house going one way for as long as cats go home or are sent somewhere: where it
    would turn back (a sick bowl is well for as long as the next one needs to leave it too), it waits until the last of them is
    down. The points at the places count along. What came of it all is counted out then on the cats that bring it, as
    ``score``: their places have it already. ``ends``: what each beat tells of, and the match after it."""
    out = [[beat] for beat in told]
    score, i = [E.score(before, side) for side in (0, 1)], 0
    while i < len(told):
        first, traded = i, ends[i][0] == "moves"  # what is traded has gone before the two of the trick lie down
        while i < len(told) and (ends[i][0] == "moves" if traded else ends[i][0] in GOES):
            i += 1
        if i == first:
            i += 1
        for side in (0, 1):
            who, was, turns = WHO[side != me], score[side], []
            for k in range(first, i):
                now = told[k]["set"].get(f"{who}.score", score[side])
                if now != score[side]:
                    turns.append((k, now > score[side]))
                score[side] = now
            if len({up for _, up in turns}) == 2:
                start = ends[first - 1][1] if first else before
                _waits(told, out, range(first, turns[-1][0] + 1), who, score[side] - was, _more(start, ends[turns[-1][0]][1], side))
    return [beat for beats in out for beat in beats]


def _waits(told: list[dict[str, Any]], out: list[list[dict[str, Any]]], beats: range, who: str, by: int, brings: dict[int, int]) -> None:
    """The score of a house changes with the last of these beats, by so much, and not before."""
    end: dict[str, Any] = {}
    for k in beats:
        beat = told[k]
        end |= {key: beat["set"].pop(key) for key in (f"{who}.score", f"cards.{who}_points") if key in beat["set"]}
        if beat.get("gains", {}).pop(who, None) and not beat["gains"]:
            del beat["gains"]
            if beat["kind"] == "counts":  # the places have it with the cat that did it
                told[k - 1]["set"] |= beat["set"]
                out[k] = []
    if by >= COUNTED and len(brings) > 1 and min(brings.values()) > 0 and sum(brings.values()) == by:
        out[k].append({"kind": "counts", "side": who, "gains": {who: [(cat_id(cat), {"score": n}) for cat, n in brings.items()]}, "set": end})
    else:
        told[k if out[k] else k - 1]["set"] |= end


'''+s[b:]
open(p,'w').write(s)
