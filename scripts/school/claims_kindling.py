"""What learners believed about Kindling, playing the Fen King's Court, each as a question to the bank (``claims.py``)."""
from __future__ import annotations

from typing import Optional

from claims import Claim, Moves, Turn

SIZES = {"small": 1, "grown": 2, "vast": 3}


def fed(moves: Moves) -> list[tuple[str, str]]:
    """What was fed, and to whom, by their ids."""
    return [tuple(m["id"].split(":")[1:3]) for m in moves if m["kind"] == "feed"]


def became(moves: Moves) -> list[str]:
    """The forms ours grew into, also by a charm."""
    return [m["id"].split(":")[-1] for m in moves if m["kind"] == "grow" or m["card"] == "Sudden Spring" and m["kind"] == "play" and all(a["side"] == "you" for a in m["at"])]


def played(moves: Moves) -> list[str]:
    return [m["card"] for m in moves if m["kind"] == "play"]


def of(kind: str):
    return lambda t, m: any(x["kind"] == kind for x in m)


def held(t: Turn) -> list[str]:
    return t.names(t.you["hand"])


def own(t: Turn) -> list[str]:
    return [i for i in (t.you["front"], *t.you["bench"]) if i]


def size(t: Turn, id: str | None) -> int:
    return SIZES.get(t.card(id).get("size", ""), 0) if id else 0


def ghosts(t: Turn) -> list[str]:
    return [*t.you["ghosts"], *t.they["ghosts"]]


def fullest(t: Turn) -> set[str]:
    """Those of ours with the most lights."""
    most = max((len(t.card(i).get("lights", ())) for i in own(t)), default=0)
    return {i for i in own(t) if most and len(t.card(i).get("lights", ())) == most}


def hits(name: str):
    return lambda t, m: name in played(m)


def holds(name: str):
    return lambda t, m: name not in played(m)


def to_be(form: str):
    """Growing into this one against growing into another."""
    return lambda t, m: form in became(m) if became(m) else None


main = lambda t: t.board.get("deciding") == "main"
feeds = lambda t: main(t) and (t.you.get("cards_to_feed") or 0) > 0
begins = lambda name: lambda t, m: any(x["kind"] == "open" and x["card"] == name for x in m)

VAST = {"carrion", "fenking", "mirewyrm"}
LOW = 3  # "low on candles"
#: What the form before had left, the higher one where there are two: damage of that much, and Homesick fells it.
BEFORE = {"stormchaser": 3, "skyfork": 3, "cogbubble": 4, "moonwing": 4, "coinfang": 4, "maskling": 6, "dreamthief": 6,
          "furnace": 7, "monsoon": 7, "clockwright": 7, "glasswater": 7, "hush": 9, "nobody": 9}


def aimed(moves: Moves, card: str, side: str) -> list[str]:
    """At whom of that side the charm was played."""
    return [a["id"] for m in moves if m["kind"] == "play" and m["card"] == card for a in m["at"] if a["side"] == side and a["kind"] == "creature"]


def grown_by(t: Turn, moves: Moves) -> list[tuple[int, str, str, bool]]:
    """Each growth of one of ours: when in the turn, who, into what, and whether by Sudden Spring."""
    out = []
    for i, m in enumerate(moves):
        at = m["id"].split(":")
        if m["kind"] == "grow":
            out.append((i, at[1], at[2], False))
        elif m["kind"] == "play" and m["card"] == "Sudden Spring" and at[2] not in theirs(t):
            out.append((i, at[2], at[3], True))
    return out


def theirs(t: Turn) -> list[str]:
    return [i for i in (t.they["front"], *t.they["bench"]) if i]


def forms(t: Turn, moves: Moves) -> set[str]:
    return {form for _, _, form, _ in grown_by(t, moves)}


def hurt(t: Turn, id: str) -> int:
    return t.card(id).get("full_health", 0) - t.card(id).get("health", 0)


def form(t: Turn, id: Optional[str]) -> str:
    return t.card(id).get("form", "")


def front_after(t: Turn, moves: Moves) -> Optional[str]:
    front = t.you["front"]
    for m in moves:
        at = m["id"].split(":")
        front = at[2] if m["kind"] == "step" else at[1] if m["kind"] == "promote" else front
    return front


def at_stake(t: Turn, moves: Moves) -> int:
    """How many candles the one in front at the end of the turn would cost."""
    front = front_after(t, moves)
    worth = t.card(front).get("candles_if_it_falls", 1)
    for _, who, into, _ in grown_by(t, moves):
        worth = (3 if into in VAST else 1 if into == "rustguard" else 2) if who == front else worth
    return worth


def one_of(some: set[str], others: set[str]):
    """Growing one of ours into one of these, against one of the others."""
    return lambda t, m: True if some & forms(t, m) else False if others & forms(t, m) else None


def plays(card: str):
    return lambda t, m: card in played(m)


def order(t: Turn, moves: Moves) -> Optional[bool]:
    """Sudden Spring on one of ours that has grown by its lights this turn already."""
    by = grown_by(t, moves)
    return next((any(who == w and j < i and not s for j, w, _, s in by) for i, who, _, spring in by if spring), None)


def laid_first(t: Turn, moves: Moves) -> Optional[bool]:
    blow = next((i for i, m in enumerate(moves) if m["kind"] == "attack"), None)
    return None if blow is None else any(m["kind"] == "lay" for m in moves[:blow])


def spring_on_a_fresh_one(t: Turn, moves: Moves) -> bool:
    laid = {m["id"].split(":")[1] for m in moves if m["kind"] == "lay"}
    return any(spring and who in laid for _, who, _, spring in grown_by(t, moves))


def spring_and_strike(t: Turn, moves: Moves) -> Optional[bool]:
    """Sudden Spring on one of theirs and an attack behind it; one without the other says nothing."""
    return of("attack")(t, moves) or None if aimed(moves, "Sudden Spring", "foe") else False


one_blow_is_not_enough = lambda t: t.they["candles"] > t.card(t.they["front"]).get("candles_if_it_falls", 1)
weak = lambda t, i: size(t, i) == 1 and not t.card(i).get("lights")
webmother = lambda t: any(form(t, i) == "webmother" for i in own(t))
in_hand = lambda card: lambda t: main(t) and card in held(t)

CLAIMS = [
    Claim("feed every turn", "Feed a creature every turn.", feeds, of("feed")),
    Claim("feed one", "Feed the one that holds most lights already, and do not spread them.", lambda t: feeds(t) and len(own(t)) > 1 and fullest(t) and len(fullest(t)) < len(own(t)),
          lambda t, m: any(to in fullest(t) for _, to in fed(m)) if fed(m) and all(to in own(t) for _, to in fed(m)) else None),
    Claim("feed the ghost", "Feed the ghost that lies there before they do.", lambda t: feeds(t) and bool(ghosts(t)), lambda t, m: any(what in ghosts(t) for what, _ in fed(m)) if fed(m) else None),
    Claim("save ghosts", "Leave the ghosts for The Fen King.", lambda t: feeds(t) and bool(ghosts(t)) and not any(f.get("form") == "fenking" and f.get("ready") for i in own(t) for f in t.card(i).get("can_become", ())),
          lambda t, m: not any(what in ghosts(t) for what, _ in fed(m)) if fed(m) else None),
    Claim("stone first", "Feed Rot Stone in the first turns: two lights at once.", lambda t: feeds(t) and t.board["turn"] <= 3 and "Rot Stone" in held(t),
          lambda t, m: any(t.card(what).get("name") == "Rot Stone" for what, _ in fed(m)) if fed(m) else None),
    Claim("grow at once", "Grow in the turn you have the lights.", main, of("grow")),
    Claim("webmother", "Of the grown ones, Webmother is the best to have.", main, lambda t, m: "webmother" in became(m) if became(m) and not {"carrion", "fenking", "mirewyrm"} & set(became(m)) else None),
    Claim("priest", "The Carrion Priest is the vast one that wins.", main, lambda t, m: "carrion" in became(m) if {"carrion", "fenking", "mirewyrm"} & set(became(m)) else None),
    Claim("spring at once", "Use Sudden Spring as soon as it makes a vast one of yours.", lambda t: main(t) and "Sudden Spring" in held(t) and any(size(t, i) == 2 for i in own(t)), lambda t, m: any(spring and into in VAST for _, _, into, spring in grown_by(t, m))),
    Claim("strike every turn", "Attack every turn you can.", lambda t: main(t) and t.board.get("attack_may_come"), of("attack")),
    Claim("fill the bench", "Lay every small one you can.", lambda t: main(t) and t.you.get("can_lay") and t.you["candles"] > 3, of("lay")),
    Claim("short bench", "With three candles or fewer, lay no small ones: each is a candle they can reach.", lambda t: main(t) and t.you.get("can_lay") and t.you["candles"] <= 3, lambda t, m: not of("lay")(t, m)),
    Claim("bargain", "Bad Bargain on a small one is worth its candle.", lambda t: main(t) and "Bad Bargain" in held(t) and t.you["candles"] > 2, hits("Bad Bargain")),
    Claim("hold lullaby", "Keep Lullaby for a vast one.", lambda t: main(t) and "Lullaby" in held(t) and 0 < size(t, t.they["front"]) < 3, holds("Lullaby")),
    Claim("lull the vast", "Put a vast one to sleep before it strikes.", lambda t: main(t) and "Lullaby" in held(t) and size(t, t.they["front"]) == 3, hits("Lullaby")),
    Claim("hold homesick", "Keep Homesick for a vast one.", lambda t: main(t) and "Homesick" in held(t) and size(t, t.they["front"]) == 2, holds("Homesick")),
    Claim("shrink the vast", "Homesick on a vast one, then strike it down.", lambda t: main(t) and "Homesick" in held(t) and size(t, t.they["front"]) == 3, hits("Homesick")),
    Claim("lantern", "Follow the Lantern: drag a grown one of theirs to the front.", lambda t: main(t) and "Follow the Lantern" in held(t) and any(size(t, i) >= 2 for i in t.they["bench"]), hits("Follow the Lantern")),
    Claim("pinch", "Pinch the Wick on a grown one: it cannot strike for a turn.", lambda t: main(t) and "Pinch the Wick" in held(t) and size(t, t.they["front"]) >= 2, hits("Pinch the Wick")),
    Claim("call back", "Hold Call Them Back until a grown one of yours has fallen.", lambda t: main(t) and "Call Them Back" in held(t) and ghosts(t) and all(len(t.card(i).get("gives", ())) < 2 for i in ghosts(t)), holds("Call Them Back")),
    Claim("step back", "Send a badly hurt grown one back to the bench.", lambda t: main(t) and t.you.get("can_step_back") and size(t, t.you["front"]) >= 2 and t.card(t.you["front"]).get("health", 9) <= 4, of("step")),
    # what two learners and more shared or fell out over, found by somebody who did not know any result (29 December 2026)
    Claim("stay grown", "With 3 candles or fewer, grow no vast one unless that attack wins.", lambda t: main(t) and t.you["candles"] <= LOW and one_blow_is_not_enough(t) and any(size(t, i) == 2 for i in own(t)),
          lambda t, m: not VAST & forms(t, m)),
    Claim("small in front", "Low on candles, end the turn with one in front that costs only one.", lambda t: main(t) and t.you["candles"] <= LOW and len(own(t)) > 1,
          lambda t, m: at_stake(t, m) == 1),
    Claim("rustguard", "Low on candles, Rustguard is the safe one to grow: he falls for one.", lambda t: main(t) and t.you["candles"] <= LOW,
          one_of({"rustguard"}, {"fenwarden", "webmother", "drainsting"} | VAST)),
    Claim("mirewyrm", "Mirewyrm is the best of the vast ones.", main, one_of({"mirewyrm"}, VAST - {"mirewyrm"})),
    Claim("king with ghosts", "When ghosts lie on the table, become The Fen King: he eats them all.", lambda t: main(t) and bool(ghosts(t)), one_of({"fenking"}, VAST - {"fenking"})),
    Claim("spring theirs", "Sudden Spring on one of theirs, then kill it: one candle more.", lambda t: in_hand("Sudden Spring")(t) and any(size(t, i) < 3 for i in theirs(t)), spring_and_strike),
    Claim("grow then spring", "Grow by lights first, then Sudden Spring: two sizes in one turn.", in_hand("Sudden Spring"), order),
    Claim("spring a fresh one", "Sudden Spring on a small one just laid: it strikes the same turn.", lambda t: in_hand("Sudden Spring")(t) and t.you.get("can_lay"), spring_on_a_fresh_one),
    Claim("leave the weak one", "Webmother before a weak small one: do not attack, their big ones stay benched.",
          lambda t: main(t) and webmother(t) and t.board.get("attack_may_come") and size(t, t.they["front"]) == 1 and any(size(t, i) >= 2 for i in t.they["bench"]), lambda t, m: not of("attack")(t, m)),
    Claim("lantern as a lock", "Follow the Lantern on a harmless small one: their big one is stuck benched.",
          lambda t: in_hand("Follow the Lantern")(t) and size(t, t.they["front"]) >= 2 and any(weak(t, i) for i in t.they["bench"]), lambda t, m: any(weak(t, i) for i in aimed(m, "Follow the Lantern", "foe"))),
    Claim("reaper", "Alley Reaper finishes any hurt one, on the bench too.", lambda t: main(t) and t.board.get("attack_may_come") and "Alley Reaper" in t.names(own(t)) and any(hurt(t, i) > 0 for i in theirs(t)),
          lambda t, m: any(x["kind"] == "attack" and x["card"] == "Alley Reaper" for x in m)),
    Claim("homesick kills", "Homesick on a badly hurt one: it shrinks, keeps its damage and falls.", lambda t: in_hand("Homesick")(t) and any(hurt(t, i) >= BEFORE.get(form(t, i), 99) for i in theirs(t)),
          lambda t, m: any(hurt(t, i) >= BEFORE.get(form(t, i), 99) for i in aimed(m, "Homesick", "foe"))),
    Claim("tangle", "Lay The Tangle while ghosts lie there: each gives one light more.", lambda t: in_hand("The Tangle")(t) and bool(ghosts(t)), plays("The Tangle")),
    Claim("tangle over theirs", "Lay The Tangle over their Floating Workshop or Moonless House.", lambda t: in_hand("The Tangle")(t) and t.board.get("place_laid_by") == "foe", plays("The Tangle")),
    Claim("revive the big one", "Call Them Back on your fallen grown or vast one: full health, ready to strike.",
          lambda t: in_hand("Call Them Back")(t) and any(t.card(i).get("size") in ("grown", "vast") for i in t.you["ghosts"]), plays("Call Them Back")),
    Claim("bargain the doomed", "Bad Bargain on your own stuck or dying front, and choose a fresh one.",
          lambda t: in_hand("Bad Bargain")(t) and len(own(t)) > 1 and t.you["front"] and (t.card(t.you["front"]).get("asleep") or t.card(t.you["front"]).get("held") or t.card(t.you["front"])["health"] <= 3),
          lambda t, m: t.you["front"] in aimed(m, "Bad Bargain", "you")),
    Claim("load the bench", "Feed the one on the bench, and bring it out when it can strike.", lambda t: feeds(t) and t.you["front"] and bool(t.you["bench"]),
          lambda t, m: any(to in t.you["bench"] for _, to in fed(m)) if fed(m) and all(to in own(t) for _, to in fed(m)) else None),
    Claim("second helping", "Play Second Helping, do not burn it: two lights beside the turn's feed.", in_hand("Second Helping"), plays("Second Helping")),
    Claim("wake a ghost", "The Wake on a ghost: more lights this turn, and they do not get it.", lambda t: in_hand("The Wake")(t) and bool(ghosts(t)), plays("The Wake")),
    Claim("legs first", "Lay every small one you have before Webmother strikes: each adds one.", lambda t: main(t) and t.you.get("can_lay") and t.board.get("attack_may_come") and webmother(t), laid_first),
    # the first one in front
    Claim("begin mossling", "Begin with Mossling in front: the next one gets its lights.", lambda t: "Mossling" in held(t), begins("Mossling"), start=True),
    Claim("begin munch", "Begin with Munch in front.", lambda t: "Munch" in held(t), begins("Munch"), start=True),
    Claim("begin eightlet", "Begin with Eightlet in front: it can be Webmother in the first turn.", lambda t: "Eightlet" in held(t), begins("Eightlet"), start=True),
    Claim("begin greenwolf", "Begin with Greenwolf in front.", lambda t: "Greenwolf" in held(t), begins("Greenwolf"), start=True),
]
