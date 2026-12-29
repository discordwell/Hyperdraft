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


def index(moves: Moves, kind: str, card: str = "") -> int:
    """Where in the turn the first such move stands; -1 for none."""
    return next((i for i, m in enumerate(moves) if m["kind"] == kind and card in ("", m["card"])), -1)


def hits(moves: Moves, name: str) -> bool:
    """Whether anything of ours goes at the enemy's minion of that name."""
    return any(a["card"] == name and a["side"] == "foe" for m in moves if m["kind"] in ("attack", "play", "burn", "power", "pick") for a in m["at"])


def mine(t: Turn, name: str = "", least: int = 0) -> list[str]:
    return [i for i in t.you["minions"] if name in ("", t.card(i)["name"]) and t.card(i).get("attack", 0) >= least]


def theirs(t: Turn, name: str) -> bool:
    return name in t.names(t.they["minions"])


def sprung(t: Turn) -> int:
    return sum(n in TRAPS for i, n in zip(t.you["hearth"], t.names(t.you["hearth"])) if i not in t.you["face_down"])


def payable(t: Turn, name: str) -> bool:
    """In the hand, and to be paid for this turn, with the burn's mana if there is one."""
    return any(t.card(i)["name"] == name and t.card(i)["cost"] <= t.you["mana"] + t.you["burns_left"] for i in t.you["hand"])


def beast(t: Turn) -> list[str]:
    return [i for i in t.you["minions"] if "Beast" in str(t.card(i).get("tribe"))]


def plays_it(name: str, wanted: bool = True):
    return lambda t, m: (name in played(m)) == wanted


def aims(card: str, at: set[str]):
    return lambda t, m: None if card not in played(m) else any(a["card"] in at for x in m if x["kind"] == "play" and x["card"] == card for a in x["at"])


turn = lambda t: t.board["turn"]
main = lambda t: not t.board.get("ask") and t.you["burns_left"] > 0
big = lambda t, name: next((t.card(i).get("printed_cost", 0) for i in t.you["hand"] if t.card(i)["name"] == name), 0) >= 5
FACE = lambda t, moves: None if not sum(blows(t, moves)) else True if not blows(t, moves)[1] else False if not blows(t, moves)[0] else None
fight = lambda t: main(t) and bool(t.they["minions"]) and any(t.card(i).get("can_attack") for i in t.you["minions"])
near = lambda t: t.you["threat"] >= t.you["life"] - 8

CLAIMS = [
    # the hearth
    Claim("burn every turn", "Burn one card every turn.", lambda t: main(t) and t.you["stones"] < 7, lambda t, m: bool(burned(m))),
    Claim("fill it to nine", "Go on burning when seven or eight stones lie there.", lambda t: main(t) and t.you["stones"] in (7, 8), lambda t, m: bool(burned(m))),
    Claim("burn first", "Burn before you spend: the new stone gives its mana at once.", lambda t: main(t), lambda t, m: index(m, "burn") < index(m, "play") if index(m, "burn") >= 0 <= index(m, "play") else None),
    Claim("trap first", "Traps are the best thing to burn early.", lambda t: main(t) and turn(t) <= 4 and TRAPS & set(held(t)), burns_a(TRAPS)),
    Claim("jaws first", "Burn Jaws in turns 1 to 4: it kills their next small minion for free.", lambda t: main(t) and turn(t) <= 4 and "Jaws" in held(t), burns_a({"Jaws"})),
    Claim("keg first", "Burn Powder Keg early.", lambda t: main(t) and turn(t) <= 4 and "Powder Keg" in held(t), burns_a({"Powder Keg"})),
    Claim("mother first", "Burn Mother of the Pack in the first turns: a free Hound, and she comes back cheap.", lambda t: main(t) and turn(t) <= 3 and MOTHER in held(t), burns_a({MOTHER})),
    Claim("big first", "Burn your most expensive cards early, so that they come back cheap.", lambda t: main(t) and turn(t) <= 4 and any(big(t, n) for n in held(t)),
          lambda t, m: any(big(t, b) for b in burned(m)) if burned(m) else None),
    Claim("king early", "Burn The Horned King early and take him back cheap.", lambda t: main(t) and turn(t) <= 5 and "The Horned King" in held(t), burns_a({"The Horned King"})),
    Claim("dragon early", "Burn Red Sky Dragon early for the 2 damage and take it back later.", lambda t: main(t) and turn(t) <= 5 and DRAGON in held(t), burns_a({DRAGON})),
    Claim("priest copies", "Against the Priest, do not burn big minions: he copies them out of your hearth.", lambda t: main(t) and t.foe == "Priest" and any(big(t, n) for n in held(t)),
          lambda t, m: not any(big(t, b) for b in burned(m)) if burned(m) else None),
    Claim("snare big", "Burn Snare as soon as they have a big minion.", lambda t: main(t) and "Snare" in held(t) and any(t.card(i).get("attack", 0) >= 5 for i in t.they["minions"]), burns_a({"Snare"})),
    Claim("keep beast friend", "Do not burn Beast Friend: its Taunt is worth more later.", lambda t: main(t) and "Beast Friend" in held(t), lambda t, m: "Beast Friend" not in burned(m) if burned(m) else None),
    Claim("keep tracker", "Do not burn The Old Tracker.", lambda t: main(t) and "The Old Tracker" in held(t), lambda t, m: "The Old Tracker" not in burned(m) if burned(m) else None),
    Claim("take back", "Take a cheap big card back instead of burning another.", lambda t: main(t) and any(t.card(i).get("printed_cost", 0) >= 5 and t.card(i).get("cost", 9) <= 3 for i in t.you["hearth"]),
          lambda t, m: any(t.card(x["source"]).get("printed_cost", 0) >= 5 for x in m if x["kind"] == "take") if burned(m) or taken(m) else None),
    # cards
    Claim("drinker first", "Play Smoke Drinker before you burn, so that it grows.", lambda t: main(t) and "Smoke Drinker" in held(t),
          lambda t, m: index(m, "play", "Smoke Drinker") < index(m, "burn") if index(m, "play", "Smoke Drinker") >= 0 <= index(m, "burn") else None),
    Claim("fang", "Play Chain Fang as soon as you can pay for him and they have minions.", lambda t: payable(t, "Chain Fang") and t.they["minions"], plays_it("Chain Fang")),
    Claim("friend on a beast", "Beast Friend on a Beast, even on a Hound, is a strong play.", lambda t: payable(t, "Beast Friend") and beast(t), plays_it("Beast Friend")),
    Claim("tracker late", "Play The Old Tracker once two traps have sprung.", lambda t: payable(t, "The Old Tracker") and sprung(t) >= 2, plays_it("The Old Tracker")),
    Claim("hold the pit", "Hold Open the Pit until they have three minions.", lambda t: payable(t, "Open the Pit") and 1 <= len(t.they["minions"]) <= 2, plays_it("Open the Pit", False)),
    Claim("pit when wide", "Play Open the Pit when they have three minions or more.", lambda t: payable(t, "Open the Pit") and len(t.they["minions"]) >= 3, plays_it("Open the Pit")),
    Claim("hold the shot", "Keep Aimed Shot for the last blow.", lambda t: payable(t, "Aimed Shot") and t.they["life"] > 12, plays_it("Aimed Shot", False)),
    Claim("melt the threat", "Use Stone Breaker on the card you fear, Out of the Dark or Open Heart, not on any stone.",
          lambda t: payable(t, "Stone Breaker") and {"Out of the Dark", "Open Heart"} & set(t.names(t.they["hearth"])), aims("Stone Breaker", {"Out of the Dark", "Open Heart"})),
    Claim("arrow", "Use Arrow every turn.", lambda t: main(t) and t.you["mana"] >= 2, lambda t, m: any(x["kind"] == "power" for x in m)),
    Claim("arrow late", "Arrow when they are nearly down.", lambda t: main(t) and t.you["mana"] >= 2 and t.they["life"] <= 12, lambda t, m: any(x["kind"] == "power" for x in m)),
    # whom to attack
    Claim("face", "Ignore their minions and go for the hero.", fight, FACE),
    Claim("race the rogue", "Against the Rogue, go for the hero early: long games end in his burst.", lambda t: fight(t) and t.foe == "Rogue" and turn(t) <= 5, FACE),
    Claim("clear when near", "When what they can deal comes near your life, kill their attackers first.", lambda t: fight(t) and near(t), lambda t, m: None if FACE(t, m) is None else not FACE(t, m)),
    Claim("face when safe", "While they cannot hurt you much, go for the hero.", lambda t: fight(t) and t.you["threat"] <= t.you["life"] // 4, FACE),
    Claim("kill the drinker", "Kill their Smoke Drinker at once: it grows with every burn.", lambda t: main(t) and theirs(t, "Smoke Drinker") and turn(t) <= 5, lambda t, m: hits(m, "Smoke Drinker")),
    Claim("kill mercy", "Kill Mercy Turned at once: every heal then hurts you.", lambda t: main(t) and theirs(t, "Mercy Turned"), lambda t, m: hits(m, "Mercy Turned")),
    Claim("kill the smuggler", "Kill Night Smuggler at once: he makes everything cheap.", lambda t: main(t) and theirs(t, "Night Smuggler"), lambda t, m: hits(m, "Night Smuggler")),
    Claim("leave the star", "Never attack Morning Star with small minions: each blow heals the Priest.", lambda t: main(t) and theirs(t, "Morning Star"),
          lambda t, m: not any(x["kind"] == "attack" and x["at"] and x["at"][0]["card"] == "Morning Star" for x in m)),
    Claim("keeper dies", "Attack a minion with Beetle Keeper so that it dies and lays a trap.", lambda t: fight(t) and any(t.card(i).get("can_attack") for i in mine(t, "Beetle Keeper")),
          lambda t, m: any(x["kind"] == "attack" and x["card"] == "Beetle Keeper" and x["at"][0]["id"] != t.they["hero"] for x in m)),
    # the first hand
    Claim("keep traps", "Keep traps in the first hand.", lambda t: TRAPS & set(held(t)), lambda t, m: not TRAPS & set(tossed(m)), start=True),
    Claim("keep keeper", "Keep Beetle Keeper in the first hand.", lambda t: "Beetle Keeper" in held(t), keeps("Beetle Keeper"), start=True),
    Claim("keep rat", "Keep Blade Rat in the first hand.", lambda t: "Blade Rat" in held(t), keeps("Blade Rat"), start=True),
    Claim("keep mother", "Keep Mother of the Pack in the first hand, to burn her.", lambda t: MOTHER in held(t), keeps(MOTHER), start=True),
    Claim("toss friend", "Put Beast Friend back.", lambda t: "Beast Friend" in held(t), lambda t, m: "Beast Friend" in tossed(m), start=True),
    Claim("toss breaker", "Put Stone Breaker back.", lambda t: "Stone Breaker" in held(t), lambda t, m: "Stone Breaker" in tossed(m), start=True),
    Claim("toss dear", "Put back everything that costs 4 or more.", lambda t: any(cost(t, i) >= 4 for i in t.you["hand"]),
          lambda t, m: all(x in tossed(m) for x in (t.card(i)["name"] for i in t.you["hand"] if cost(t, i) >= 4)), start=True),
]
