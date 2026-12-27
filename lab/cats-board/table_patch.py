import os
p=os.path.expanduser('~/wt/cats/src/ai/cat_house/port.py'); t=open(p).read()
a='''    t = h.trick
    return h.phase == E.ANSWER and h.leader != me and E.unseen(h, t.lead) and not h.seen[me] >> t.lead & 1
'''
assert a in t
t=t.replace(a,'''    t = h.trick
    return (h.phase == E.ANSWER and h.leader != me and t.answer is None and E.unseen(h, t.lead)
            and not h.seen[me] >> t.lead & 1)
''')
open(p,'w').write(t)
p=os.path.expanduser('~/wt/cats/src/table/games/cats.py'); t=open(p).read()
a=t.index('    def beats(self'); b=t.index('    def _trick(self')
t=t[:a]+'''    def beats(self, before: Any, after: Any, action: Action, seat: str) -> list[dict[str, Any]]:
        """What the move did, in order: ``leads``, ``meets`` (the answer sits down beside the lead), ``fight``, ``lies``,
        ``moves``, ``leaves``, ``returns``, ``visits``, ``points``, ``sick``, ``well``, ``picks``, ``again``, ``draws``.
        Sides read "you" and "foe"; a cat led unseen is not named. ``set`` holds what each changed on the board."""
        me, out, was = SEATS.index(seat), [], self.board(before, seat)
        for event in after.events or ():
            beat = {k: v for k, v in event.items() if k != "then"}
            hidden = beat["kind"] == "leads" and beat["unseen"] and beat["side"] != me and not after.seen[me] >> beat["cat"] & 1
            for key, value in event.items():
                if key in ("cat", "lead", "answer") and value is not None:
                    beat[key] = None if hidden else cat_id(value)
                elif key in ("side", "to_side", "winner"):
                    beat[key] = WHO[value != me]
                elif key in ("place", "to_place") and value is not None:
                    beat[key] = None if hidden and after.cats[event["cat"]].power.hides_place else E.PLACES[value]
            now = self.board(event["then"], seat)
            beat["set"], was = _changed(was, now), now
            if beat["kind"] == "fight":
                out.append(beat | {"kind": "meets"})
                beat["set"] = {}
            out.append(beat)
        return out

    def board(self, game: E.House, seat: str) -> dict[str, Any]:
        h, me = game, SEATS.index(seat)
        cards: dict[str, Any] = {}

        def show(cat: int) -> str:
            spec, cid = h.cats[cat], cat_id(cat)
            cards[cid] = {"name": spec.name, "kind": "cat", "key": spec.key, "number": spec.number, "breed": spec.breed,
                          "text": spec.power.text, "short": spec.power.short, "breed_text": BREED_TEXT[spec.breed],
                          "flavor": spec.flavor, "owner": WHO[cat // E.SIDE != me]}
            return cid

        def house(side: int) -> dict[str, Any]:
            t, head, who = h.totals[side], h.heads[side], WHO[side != me]
            hand = h.hand[side] if side == me else [c for c in h.hand[side] if h.seen[me] >> c & 1]
            cards[f"{who}_head"] = {"name": head.name, "kind": "head", "key": head.key, "text": head.text,
                                    "short": head.short, "flavor": head.flavor}
            for place, text in zip(E.PLACES, _says(h, side)):
                cards[f"{who}_{place}"] = {"name": f"{'Your' if side == me else 'Their'} {place}", "kind": "place",
                                           "key": place, "text": text}
            return {"head": {"key": head.key, "name": head.name, "text": head.text},
                    "hand": [show(c) for c in hand], "hand_size": len(h.hand[side]), "library": len(h.library[side]),
                    **{E.PLACES[p]: [show(c) for c in h.lie[side][p]] for p in range(3)},
                    "counts": {E.PLACES[p]: t[p] for p in range(3)},
                    "better": E.better(h, side), "couch_better": E.couch(h, side), "sun_each": E.sun_each(h, side),
                    "bowl_each": E.SICK_POINTS if E.sick(h, side) else E.BOWL_POINTS, "holds": E.holds(h, side),
                    "sick": E.sick(h, side), "next": h.next[side], "points": E.points(h, side), "score": E.score(h, side)}

        return {"turn": min(h.round, E.ROUNDS), "rounds": E.ROUNDS, "phase": h.phase, "leader": WHO[h.leader != me],
                "trick": self._trick(h, me, show), "marks": self._marks(h, me), "stakes": _stakes(h, me),
                "you": house(me), "foe": house(1 - me), "gone": [show(c) for c in h.gone], "cards": cards}

'''+t[b:]
a='''        out |= {"answer": show(t.answer), "number": t.numbers[0], "answer_number": t.numbers[1],
                "winner": WHO[t.winner != me], "why": t.why}
        return out
'''
assert a in t
t=t.replace(a,'''        parts: tuple[list, list] = ([], [])
        E.number(h, t.lead, h.leader, t.place, True, t.answer, why=parts[0])
        E.number(h, t.answer, 1 - h.leader, t.place, False, t.lead, why=parts[1])
        return out | {"answer": show(t.answer), "number": t.numbers[0], "answer_number": t.numbers[1],
                      "winner": WHO[t.winner != me], "why": t.why, "parts": parts[0], "answer_parts": parts[1]}
''')
t=t.replace('''def _told(board: dict[str, Any])''','''def _changed(was: dict[str, Any], now: dict[str, Any]) -> dict[str, Any]:
    """The values of the board that a beat changed, by path."""
    out = {key: now[key] for key in ("trick", "gone") if now[key] != was[key]}
    out |= {f"{who}.{key}": value for who in WHO for key, value in now[who].items() if value != was[who][key]}
    return out | {f"cards.{cid}": card for cid, card in now["cards"].items() if card != was["cards"].get(cid)}


def _says(h: E.House, side: int) -> tuple[str, str, str]:
    """What the three places of a house do now, in words."""
    whose, holds, each = "your", E.holds(h, side), E.sun_each(h, side)
    gives = 0 if h.totals[1 - side][E.HUSH] else h.heads[side].couch_gives
    couch = f"Each cat on it makes the cats of this house {gives} better in a trick." if gives else "It helps nobody while Jealous Delilah lies in the other house."
    sun = f"{each} point{'s' * (each != 1)} for each cat in it."
    bowl = (f"{E.BOWL_POINTS} points for each cat, as long as no more than {holds} eat here. One more and they are all sick: "
            f"then each costs {-E.SICK_POINTS} point.")
    return couch, sun, bowl


def _stakes(h: E.House, me: int) -> dict[str, Any]:
    """What two cats more at each place would be worth to either house, in points and in how much better its cats get."""
    out: dict[str, Any] = {}
    for place, at in zip(E.PLACES, (E.ON_COUCH, E.IN_SUN, E.AT_BOWL)):
        out[place] = {}
        for side in (me, 1 - me):
            then = h.copy()
            then.totals[side][at] += 2
            out[place][WHO[side != me]] = {"points": E.score(then, side) - E.score(h, side), "better": E.better(then, side) - E.better(h, side)}
    return out


def _told(board: dict[str, Any])''',1)
open(p,'w').write(t)
