"""What learners believed about Kindling, playing the Fen King's Court, each as a question to the bank (``claims.py``)."""
from __future__ import annotations

from claims import Claim, Moves, Turn

SIZES = {"small": 1, "grown": 2, "vast": 3}


def fed(moves: Moves) -> list[tuple[str, str]]:
    """What was fed, and to whom, by their ids."""
    return [tuple(m["id"].split(":")[1:3]) for m in moves if m["kind"] == "feed"]


def became(moves: Moves) -> list[str]:
    """The forms something grew into, also by a charm."""
    return [m["id"].split(":")[-1] for m in moves if m["kind"] == "grow" or m["card"] == "Sudden Spring" and m["kind"] == "play"]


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

CLAIMS = [
    Claim("feed every turn", "Feed a creature every turn.", feeds, of("feed")),
    Claim("feed one", "Feed the one that holds most lights already, and do not spread them.", lambda t: feeds(t) and len(own(t)) > 1 and fullest(t) and len(fullest(t)) < len(own(t)),
          lambda t, m: any(to in fullest(t) for _, to in fed(m)) if fed(m) and all(to in own(t) for _, to in fed(m)) else None),
    Claim("feed the ghost", "Feed the ghost that lies there before they do.", lambda t: feeds(t) and bool(ghosts(t)), lambda t, m: any(what in ghosts(t) for what, _ in fed(m)) if fed(m) else None),
    Claim("save ghosts", "Leave the ghosts for The Fen King.", lambda t: feeds(t) and len(ghosts(t)) >= 1 and "fenking" not in str(t.board["cards"].get("can_become", "")),
          lambda t, m: not any(what in ghosts(t) for what, _ in fed(m)) if fed(m) else None),
    Claim("stone first", "Feed Rot Stone in the first turns: two lights at once.", lambda t: feeds(t) and t.board["turn"] <= 3 and "Rot Stone" in held(t),
          lambda t, m: any(t.card(what).get("name") == "Rot Stone" for what, _ in fed(m)) if fed(m) else None),
    Claim("grow at once", "Grow in the turn you have the lights.", main, of("grow")),
    Claim("webmother", "Of the grown ones, Webmother is the best to have.", main, lambda t, m: "webmother" in became(m) if became(m) and not {"carrion", "fenking", "mirewyrm"} & set(became(m)) else None),
    Claim("priest", "The Carrion Priest is the vast one that wins.", main, lambda t, m: "carrion" in became(m) if {"carrion", "fenking", "mirewyrm"} & set(became(m)) else None),
    Claim("spring at once", "Use Sudden Spring as soon as it makes a vast one of yours.", lambda t: main(t) and "Sudden Spring" in held(t) and any(size(t, i) == 2 for i in own(t)), hits("Sudden Spring")),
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
    Claim("begin mossling", "Begin with Mossling in front: the next one gets its lights.", lambda t: "Mossling" in held(t), begins("Mossling"), start=True),
    Claim("begin munch", "Begin with Munch in front.", lambda t: "Munch" in held(t), begins("Munch"), start=True),
    Claim("begin eightlet", "Begin with Eightlet in front: it can be Webmother in the first turn.", lambda t: "Eightlet" in held(t), begins("Eightlet"), start=True),
    Claim("begin greenwolf", "Begin with Greenwolf in front.", lambda t: "Greenwolf" in held(t), begins("Greenwolf"), start=True),
]
