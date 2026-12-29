"""What learners believed about Nine Fires, playing the Hunter, each as a question to the bank (``claims.py``)."""
from __future__ import annotations

from claims import Claim, Moves, Turn

TRAPS = {"Snare", "Powder Keg", "Ambush", "Jaws"}
MOTHER, DRAGON = "Mother of the Pack", "Red Sky Dragon"


def burned(moves: Moves) -> list[str]:
    return [m["card"] for m in moves if m["kind"] == "burn"]


def taken(moves: Moves) -> list[str]:
    return [m["card"] for m in moves if m["kind"] == "take"]


def played(moves: Moves) -> list[str]:
    return [m["card"] for m in moves if m["kind"] == "play"]


def held(t: Turn) -> list[str]:
    return t.names(t.you["hand"])


def blows(t: Turn, moves: Moves) -> tuple[int, int]:
    """Attacks at the hero, and at minions."""
    at = [m["at"][0]["id"] == t.they["hero"] for m in moves if m["kind"] == "attack" and m["at"]]
    return sum(at), len(at) - sum(at)


def burns_a(names: set[str]):
    return lambda t, moves: any(b in names for b in burned(moves)) if burned(moves) else None


def tossed(moves: Moves) -> list[str]:
    return [m["at"][0]["card"] for m in moves if m["kind"] == "toss" and m["at"]]


def cost(t: Turn, id: str) -> int:
    return t.card(id).get("printed_cost", 0)


def keeps(name: str):
    return lambda t, moves: name not in tossed(moves)


turn = lambda t: t.board["turn"]
main = lambda t: not t.board.get("ask") and t.you["burns_left"] > 0
FACE = lambda t, moves: None if not sum(blows(t, moves)) else True if not blows(t, moves)[1] else False if not blows(t, moves)[0] else None

CLAIMS = [
    Claim("burn every turn", "Burn one card every turn.", lambda t: main(t) and t.you["stones"] < 7, lambda t, m: bool(burned(m))),
    Claim("mother first", "Burn Mother of the Pack in the first turns: a free Hound, and she comes back cheap.",
          lambda t: main(t) and turn(t) <= 3 and MOTHER in held(t), burns_a({MOTHER})),
    Claim("jaws first", "Burn Jaws in turns 1 to 4: it kills their next small minion for free.", lambda t: main(t) and turn(t) <= 4 and "Jaws" in held(t), burns_a({"Jaws"})),
    Claim("trap first", "Early on, burn a trap before anything else.", lambda t: main(t) and turn(t) <= 4 and TRAPS & set(held(t)), burns_a(TRAPS)),
    Claim("dragon early", "Burn Red Sky Dragon early for the 2 damage and take it back later.", lambda t: main(t) and turn(t) <= 5 and DRAGON in held(t), burns_a({DRAGON})),
    Claim("snare big", "Burn Snare as soon as they have a big minion.", lambda t: main(t) and "Snare" in held(t) and any(t.card(i).get("attack", 0) >= 5 for i in t.they["minions"]), burns_a({"Snare"})),
    Claim("keep beast friend", "Do not burn Beast Friend: its Taunt is worth more later.", lambda t: main(t) and "Beast Friend" in held(t), lambda t, m: "Beast Friend" not in burned(m) if burned(m) else None),
    Claim("face", "Ignore their minions and go for the hero.", lambda t: main(t) and t.they["minions"] and t.you["minions"], FACE),
    Claim("arrow", "Use spare mana on Arrow every turn.", lambda t: main(t), lambda t, m: any(x["kind"] == "power" for x in m)),
    Claim("take back", "Take a cheap big card back instead of burning another.", lambda t: main(t) and any(t.card(i).get("printed_cost", 0) >= 5 and t.card(i).get("cost", 9) <= 3 for i in t.you["hearth"]),
          lambda t, m: any(t.card(x["source"]).get("printed_cost", 0) >= 5 for x in m if x["kind"] == "take") if burned(m) or taken(m) else None),
    Claim("keep traps", "Keep traps in the first hand.", lambda t: TRAPS & set(held(t)), lambda t, m: not TRAPS & set(tossed(m)), start=True),
    Claim("keep keeper", "Keep Beetle Keeper in the first hand.", lambda t: "Beetle Keeper" in held(t), keeps("Beetle Keeper"), start=True),
    Claim("keep mother", "Keep Mother of the Pack in the first hand, to burn her.", lambda t: MOTHER in held(t), keeps(MOTHER), start=True),
    Claim("toss dear", "Put back everything that costs 4 or more.", lambda t: any(cost(t, i) >= 4 for i in t.you["hand"]),
          lambda t, m: all(x in tossed(m) for x in (t.card(i)["name"] for i in t.you["hand"] if cost(t, i) >= 4)), start=True),
]
