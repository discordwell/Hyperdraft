"""The rules of SCP: a turn, a break-in, a lie and every card do what they say. Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import json
import random
import re

from src.cards.scp.site import CREWS, FRONT, SITES
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, OFFICE, THIEVES
from src.wiki import scp as wiki
from tests.client import client_source
from tests.table.scp_site import FIVE, At, site

SERVED = {c.key: c for d in SITES + CREWS for c in (d.boss, *d.cards)} | {FRONT.key: FRONT}
T, G = THIEVES, GUARDS


# Points, a night too many, or a card to burn that is not there; an empty deck is shuffled anew.
def test_how_a_match_is_won():
    assert At("saint 3", guards=True, locked="ocean saint").do(("lock", 1)).s.over == (GUARDS, "locked up")
    assert At("vending 0", stolen="ocean ocean saint").run(1).s.over == (THIEVES, "stolen")
    assert At("saint 0", hand="cross", stolen="ocean ocean saint").run(1).lost, "its cards burn before the points"
    assert At("zero 0").run(1).lost and At("zero 0", hand="cross").run(1).s.over is None
    late = site()
    late.turn = C.MAX_TURNS
    late.start_turn(GUARDS)
    assert late.over == (THIEVES, "time")
    dry = At(gone=FIVE * 3)
    dry.s.deck[THIEVES] = []
    left = dry.do("draw").s.deck[THIEVES]
    assert dry.cards() == 1 and len(left) == 14 and left != sorted(left), "shuffled, and not as they were thrown away"


# Any card may lie in a cell, and nobody sees which; heat costs an action each; a monster is locked up in a later turn, once it is hot enough.
def test_the_guards_turn():
    s = site()
    assert (s.seat, s.acts, s.money, len(s.hand[GUARDS]), len(s.hand[THIEVES])) == (GUARDS, C.ACTIONS[GUARDS], [C.START_MONEY] * 2, C.START_HAND + 1, C.START_HAND)
    at = At(theirs="saint zero desk drill", guards=True, acts=9, their_money=0)
    at.do("gain", "draw", ("lay", "saint", 1), ("lay", "drill", 2), ("lay", "zero", 3), *[("heat", 1)] * 3)
    assert at.s.acts == 9 - 8 and at.s.money[GUARDS] == C.GAIN and not any(map(at.known, ("saint", "drill", "zero")))
    assert not at.can("lay", "desk", 1) and not at.can("lock", 1), "one card a cell, and not in the turn it was laid"
    assert at.do(("door", "desk", 1)).s.acts == 0
    at.end().end()
    assert at.s.money[GUARDS] == C.GAIN and at.id("desk") not in at.s.shut, "a door is paid for when it is closed"
    at.do(("lock", 1))
    assert (at.s.score[GUARDS], at.s.cells[1].card, at.s.acts) == (C.BOOK["saint"].worth, -1, C.ACTIONS[GUARDS] - 1)
    assert not At(f"saint {C.MOST_HEAT}", guards=True).can("heat", 1)
    doors = At(theirs="zero " * (C.DOORS_EACH + 1), guards=True, acts=9)
    for c in doors.ids["zero"][:-1]:
        doors.do(("door", c, 1))
    assert not doors.can("door", doors.ids["zero"][-1], 1) and doors.can("door", doors.ids["zero"][-1], 2)


# Crew stay; an empty cell is not broken into, the office once a turn, a cell again and again; what is left of a turn is gone, and a hand has its limit.
def test_the_thieves_turn():
    at = At("saint 0 zero+", hand="sato", acts=9).play("sato").run(OFFICE, "back").run(1, "back")
    assert at.where("sato") == "table" and at.can("run", 1) and not at.can("run", OFFICE) and not at.can("run", 2)
    assert at.end().s.acts == C.ACTIONS[GUARDS]
    full = At(hand="cross " * (C.HAND_LIMIT + 3)).end()
    assert full.cards() == C.HAND_LIMIT and full.s.money[THIEVES] == 20


# The guards may close a door as it is met, for its price; breaking costs what it has over the crew; a closed one stays closed, broken or not. A wall lets
# nobody walk on, a shot burns a card, an alarm heats. Whoever has met a closed door may still turn back at the last.
def test_a_break_in():
    at = At("zero 2 zero", hand=FIVE, crew="sato").run(1)
    assert set(at.s.moves()) == {("close",), ("leave",)}
    door, zero, sato = at.ids["zero"][1], C.BOOK["zero"], C.BOOK["sato"]
    at.do("close")
    assert at.s.money[GUARDS] == 20 - zero.cost and door in at.s.shut
    at.do(("break", "sato"))
    assert at.s.money[THIEVES] == 20 - (zero.strength - sato.power) and set(at.s.moves()) == {("open",), ("back",)}
    at.do("back")
    assert door in at.s.shut and door in at.s.cells[1].doors and at.s.cells[1].card >= 0
    assert At("zero 0 zero+").run(1).s.moves() == [("back",)], "nobody breaks a wall, and it lets nobody through"
    poor = At("zero 0 zero", hand=FIVE, their_money=0).run(1)
    assert poor.s.run is None and poor.cards() == 4, "guards who cannot pay: the curtain opens at once"
    shot, alarm = At("vending 0 desk+", hand=FIVE).run(1, "take"), At("vending 0 lowalarm+", hand=FIVE).run(1, "take")
    assert (shot.cards(), shot.heat(1), alarm.cards(), alarm.heat(1)) == (4, 0, 5, 1) and shot.can("open") and shot.can("back")
    left = At("vending 0 desk zero", hand=FIVE).run(1, "leave")
    assert left.s.run.path[left.s.run.at] == left.id("zero") and left.do("leave").points, "each of them is asked about"
    two = At("zero 0 desk+ lowalarm", hand=FIVE)
    assert two.s.cells[1].doors[0] == two.id("desk") and two.run(1).s.run.path[0] == two.id("desk"), "the one set last is met first"


# A lie burns a card and one for each heat, and is gone. The office has a card out of their hand behind a wall that is always closed: a lie goes back.
def test_behind_the_curtain():
    lie = At("zero 2", hand=FIVE).run(1)
    assert lie.cards() == 5 - C.LIE_BURNS - 2 and lie.where("zero") == "gone" and lie.heat(1) == 0 and lie.s.score == [0, 0]
    into = lambda held: At(theirs=held, crew="borrowedlock", hand=FIVE).run(OFFICE, ("way", "borrowedlock"), "open")
    assert into("vending").where("vending") == "won" and into("zero").where("zero") == "hand" and into("zero").cards() == 5
    alarmed = At(theirs="zero", crew="borrowedlock", hand=FIVE, office="lowalarm+").run(OFFICE, "take", ("way", "borrowedlock"), "open")
    assert alarmed.cards() == 5 - C.BOOK["lowalarm"].bite, "an alarm before it is heat on whatever they find"
    assert At().id("front") in At().s.shut and FRONT.name == wiki.FRONT.name


# Matches of random moves, each pair of decks: they end, and no card is doubled or lost.
def test_no_card_is_doubled_or_lost():
    for seed, (g, t) in enumerate((g, t) for g in SITES for t in CREWS):
        s, rng = site(g.key, t.key, seed), random.Random(seed)
        while s.over is None:
            s.do(rng.choice(s.moves()))
            places = [*s.hand, *s.deck, *s.gone, *s.won, *s.table, [c for x in s.cells for c in [x.card, *x.doors] if c >= 0]]
            assert sorted(c for zone in places for c in zone) == list(range(len(s.cards)))


# --- Every card --------------------------------------------------------------------------------------------------------------------------


def n(key: str, i: int = 0) -> int:
    """The number in its own words, counted from 0."""
    return int(re.findall(r"\d+", C.BOOK[key].text)[i])


def taken(key: str, **more) -> At:
    """The monster stolen out of cell 1, with five cards in hand."""
    return At(f"{key} 0", hand=FIVE, **more).run(1)


def locked(key: str, *cells: str, **more) -> At:
    return At(f"{key} {C.BOOK[key].need}", *cells, guards=True, **more).do(("lock", 1))


def walks(*cells: str, **more) -> At:
    """The thieves walk on through the first door, and another stands behind it."""
    return At(*cells, hand=FIVE, **more).run(1, "take")


def breaks(who: str, door: str, more: str = "") -> int | None:
    """What it pays at that door, alone."""
    at = At(f"vending 0 {door}+", crew=f"{who} {more}", hand=FIVE).run(1)
    return 20 - at.do(("break", who)).s.money[T] if at.can("break", who) else None


def crewman(key: str) -> bool:
    """It breaks the kinds of door it names, for what they have over its power, and no other."""
    card = C.BOOK[key]
    return all(breaks(key, d) == (max(0, C.BOOK[d].strength - card.power) if C.BOOK[d].door in card.breaks else None) for d in ("zero", "desk", "lowalarm"))


def door(key: str) -> bool:
    """It is closed for its price and not for less, and is as strong as it says."""
    card, cell = C.BOOK[key], f"vending 0 {key}"
    poor = card.cost and At(cell, hand=FIVE, their_money=card.cost - 1).run(1).points
    alone = At(cell, their_money=card.cost)
    return bool(poor or not card.cost) and alone.strong(key) == card.strength and alone.run(1, "close").s.money[G] == 0


def answered(at: At, *keys: str) -> At:
    """The questions that stand there answered with these cards, one after another."""
    for key in keys:
        c = at.id(key)
        at.s.do(next(m for m in at.s.moves() if m[0] == "pick" and c in (m[1] if isinstance(m[1], tuple) else m[1:])))
    return at


PLAIN_DOORS = {"zero", "desk", "guillotine", "lowalarm"}
PLAIN_CREW = {"sato", "cross", "noname", "defector"}
MONEY = lambda at, side=T: at.s.money[side]
EVERY_CARD = {
    # monsters
    "vending": lambda: MONEY(locked("vending", their_money=0), G) == n("vending"),
    "mold": lambda: locked("mold").cards(G) == n("mold"),
    "knife": lambda: taken("knife").cards() == 5 - n("knife") and locked("knife", hand=FIVE).cards() == 5 - n("knife"),
    "colony": lambda: At("colony 0", "colony 0", hand=FIVE).run(1).run(2).points == 1 + 1 + n("colony"),
    "saint": lambda: taken("saint").cards() == 5 - n("saint"),
    "patient": lambda: taken("patient").end().s.acts == C.ACTIONS[G] - n("patient") and locked("patient").end().s.acts == max(1, C.ACTIONS[T] - n("patient")),
    "mirror": lambda: (at := taken("mirror")).points == 0 and at.where("mirror") == "hand" and at.end().do(("lay", "mirror", 2)).end().run(2).points == C.BOOK["mirror"].worth,
    "rain": lambda: MONEY(taken("rain")) == 0 and MONEY(locked("rain")) == 20,
    "static": lambda: At("static 0", "zero 1", hand=FIVE).run(1).heat(2) == locked("static", "zero 1").heat(2) == 1 + n("static"),
    "heaven": lambda: answered(At("heaven 0", gone="bell fire van").run(1), "bell", "fire").cards() == n("heaven"),
    "ocean": lambda: (at := taken("ocean", money=n("ocean") - 1)).points == 0 and at.where("ocean") == "cell 1" and MONEY(taken("ocean", money=n("ocean"))) == 0,
    "clockwork": lambda: [At("clockwork 1", guards=True, old=2 * k).s.need(At("clockwork 1", guards=True).id("clockwork"), 1) for k in (1, 2)] == [C.BOOK["clockwork"].need - n("clockwork") * k for k in (1, 2)],
    "moon": lambda: At("moon 3", "zero 1", "zero 1", guards=True).can("lock", 1) and not At("moon 3", "zero 1", "zero 0", guards=True).can("lock", 1),
    # doors
    "vault": lambda: (at := At("zero 0 vault+ hallway+").end()).id("vault") not in at.s.shut and at.id("hallway") in at.s.shut,
    "lastdoor": lambda: At("zero 0 zero+ lastdoor+").strong("lastdoor") == C.BOOK["lastdoor"].strength + n("lastdoor"),
    "hallway": lambda: At("zero 0 hallway+", crew="sato", hand=FIVE).run(1, ("break", "sato")).strong("hallway") == C.BOOK["hallway"].strength + n("hallway"),
    "labyrinth": lambda: At("zero 0 labyrinth+", hand=FIVE).strong("labyrinth") == C.BOOK["labyrinth"].strength + 5 * n("labyrinth"),
    "lattice": lambda: At("zero 0 lattice+", crew="sato", hand=FIVE).run(1, ("break", "sato")).where("lattice") == "gone",
    "team": lambda: (at := walks("vending 0 team+ zero+", crew="cross sato")).s.to_move()[0] == G and answered(at, "sato").where("sato") == "gone" and at.where("cross") == "table",
    "rook": lambda: [walks(f"vending {heat} rook+ zero+").cards() for heat in (0, 3)] == [5 - n("rook"), 5 - 3],
    "choir": lambda: walks("vending 0 choir+ zero+", crew="", office="theater+").heat(1) == 1 + n("choir"),
    "siren": lambda: walks("vending 0 siren+ zero+", "zero 1").heat(2) == 1 + n("siren"),
    "theater": lambda: not walks("zero 0 theater+ desk+").can("back") and walks("zero 0 desk+ desk+").can("back"),
    "front": lambda: not any(m[0] == "play" for m in At(hand="fire").s.moves()) and At(crew="kane sato", hand=FIVE).run(OFFICE, ("break", "sato")).where("front") == "door 0",  # 23: only the rule said so
    # posts
    "budget": lambda: MONEY(At("zero 0", "saint 0", posts="budget", their_money=0).end(), G) == 2 * n("budget"),
    "archivist": lambda: (at := At("zero 3 desk", posts="archivist", theirs="saint", guards=True, old=6)).do(("use", "archivist", (1, at.id("saint")))).where("saint") == "cell 1" and at.heat(1) == 3 and at.where("zero") == "hand" and at.s.acts == 3 - n("archivist") and not at.known("saint"),
    "theatre": lambda: At("zero 0", posts="theatre", hand=FIVE).run(1).cards(G) == n("theatre"),
    "anchor": lambda: not At("zero 0 desk+", posts="anchor", hand=FIVE).run(1).can("take") and not At("zero 0 lowalarm+", posts="anchor", hand=FIVE).run(1).can("take"),
    "intake": lambda: (at := At(theirs="saint mold", posts="intake", guards=True, acts=0).do(("lay", "saint", 1))).where("saint") == "cell 1" and not at.can("lay", "mold", 2),
    "auditor": lambda: MONEY(At("zero 0", posts="auditor", hand=FIVE, their_money=0).run(1), G) == n("auditor"),
    "janitor": lambda: (at := At("zero 0 desk+", posts="janitor", hand=FIVE, their_money=0).run(1, "back")).cards(G) == 1 and MONEY(at, G) == n("janitor"),
    "ward": lambda: At(theirs="saint", posts="ward", stolen="mold mold", guards=True).do(("lay", "saint", 1)).heat(1) == 2 * n("ward"),
    # orders
    "drill": lambda: At("zero 1", theirs="drill", guards=True).play("drill", 1).heat(1) == 1 + n("drill"),
    "relocation": lambda: (at := At("zero 5", theirs="relocation", guards=True, their_money=0).play("relocation", 1)).where("zero") == "hand" and MONEY(at, G) == n("relocation") + 5 * n("relocation", 1),
    "rotation": lambda: (at := At("answerbox 3 desk", "saint 0", theirs="rotation", guards=True).play("rotation", (1, 2))).where("saint") == "cell 1" and at.heat(1) == 3 and at.where("desk") == "door 1",
    "broadcast": lambda: [broadcast(runs) for runs in range(4)] == [min(n("broadcast", 2), n("broadcast") + runs * n("broadcast", 1)) for runs in range(4)],
    "directive": lambda: [at.end().end().s.acts for at in [At(theirs="directive", guards=True).play("directive")] * 2] == [C.ACTIONS[G] + n("directive"), C.ACTIONS[G]],  # and once
    "coverstory": lambda: MONEY(at := At(theirs="coverstory saint", guards=True, their_money=0).play("coverstory"), G) == n("coverstory") and at.known("saint"),
    "deepwell": lambda: deepwell(),
    "rewrite": lambda: (at := At(theirs="rewrite", stolen="ocean", guards=True)).play("rewrite", (at.id("ocean"), 1)).points == 0 and at.heat(1) == n("rewrite") and at.known("ocean") and not at.can("lock", 1),
    # lies
    "answerbox": lambda: At("answerbox 0", hand=FIVE).run(1).cards() == 5 - C.LIE_BURNS - n("answerbox"),
    "folder": lambda: (at := At("folder 0", hand=FIVE, crew="cross sato").run(1)).s.to_move()[0] == G and answered(at, "cross").where("cross") == "gone" and at.cards() == 4,
    "curfew": lambda: At("curfew 0", hand=FIVE).run(1).s.acts == 0,
    "ghost": lambda: At("ghost 0", hand=FIVE).run(1).where("ghost") == "hand",
    # leaders of the guards
    "vela": lambda: MONEY(At("vending 0 vault zero", posts="vela", their_money=C.BOOK["vault"].cost + C.BOOK["zero"].cost - n("vela"), hand=FIVE, crew="sato").run(1, "close", ("break", "sato"), "close"), G) == 0,
    "vale": lambda: MONEY(At("zero 0", posts="vale", hand=FIVE).run(1), G) == 20 + n("vale") and At("zero 0", posts="vale", crew="ilya").do(("use", "ilya", 1)).cards(G) == 1 and At("saint 0", posts="vale", crew="ilya").do(("use", "ilya", 1)).cards(G) == 0,
    "rem": lambda: (at := At("zero 0 desk+", "zero 0", posts="rem", hand=FIVE).run(1, "back")).heat(1) == 0 and at.heat(2) == n("rem"),
    "salt": lambda: (at := At("vending 0", posts="salt", their_money=0).run(1)).cards(G) == 1 and MONEY(at, G) == n("salt"),
    # crew
    "king": lambda: (at := At("zero 0 guillotine+", crew="king", hand=FIVE).run(1, ("way", "king"))).cards() == 5 and at.where("king") == "gone" and not At("zero 0 zero+", crew="king").run(1).can("way", "king"),
    "lucid": lambda: (at := At("saint 0 desk+", crew="lucid", hand=FIVE).run(1, ("break", "lucid"))).known("saint") and at.can("back"),
    "helix": lambda: MONEY(walks("vending 0 desk+ guillotine+", crew="helix").do(("break", "helix"))) == 20 - (C.BOOK["guillotine"].strength - C.BOOK["helix"].power - n("helix")),
    # gear
    "borrowedlock": lambda: (at := At("zero 0 vault+", crew="borrowedlock").run(1, ("way", "borrowedlock"))).where("borrowedlock") == "gone" and at.where("vault") == "door 1",
    "motorcade": lambda: MONEY(At("zero 0 desk+", crew="motorcade", hand=FIVE, money=0).run(1, "back").run(1, "back")) == n("motorcade"),
    "safehouse": lambda: At("zero 1", hand=FIVE, crew="safehouse").run(1).cards() == 5 - 2 + n("safehouse") and At(hand="cross " * 12, crew="safehouse").end().cards() == C.HAND_LIMIT + n("safehouse", 1),
    "redstring": lambda: At("zero 0", hand=FIVE, crew="redstring").run(1).cards() == 4 + n("redstring") and At("zero 1", hand="cross", crew="redstring").run(1).lost,
    "briefcase": lambda: (at := At(hand=FIVE, crew="briefcase", acts=0)).do(("use", "briefcase", at.ids["cross"][0])).cards() == 4 and MONEY(at) == 20 + n("briefcase") and not any(m[0] == "use" for m in at.s.moves()),
    "van": lambda: MONEY(at := At("vending 0 hallway+", hand=FIVE, crew="van sato", money=0).run(1, ("break", "sato"), "back")) == 0 and at.run(1).s.run.purse == n("van"),
    "chapel": lambda: MONEY(At("zero 2", hand=FIVE, crew="chapel", money=0).run(1)) == 3 * n("chapel"),
    "benefactor": lambda: [(at.cards(), MONEY(at)) for at in (At("zero 2", hand=FIVE, crew="benefactor", money=m).run(1) for m in (7, 3, 1))] == [(5, 7 - 3 * n("benefactor")), (3, 3 - n("benefactor")), (2, 1)],
    # jobs
    "sprint": lambda: answered_by_first(At(hand="sprint").play("sprint")) == n("sprint", 1),
    "press": lambda: (at := At("zero 0", hand="press", their_money=5).play("press", 1)).s.to_move()[0] == G and MONEY(at.pick((1, 1))) == 20 + n("press") and not at.known("zero") and At("zero 0", hand="press").play("press", 1).pick((0, 1)).known("zero") and At("zero 0", hand="press", their_money=n("press") - 1).play("press", 1).known("zero"),
    "blackout": lambda: (at := At("vending 0 desk zero+ lowalarm", hand="blackout", crew="sato").play("blackout", 1)).do(("break", "sato"), "open").points and at.id("lowalarm") not in at.s.shut,
    "sideways": lambda: At("vending 0 zero+", hand="sideways").play("sideways", (1, 0)).points and At("vending 0 zero+ desk", hand="sideways").play("sideways", (1, 1)).can("close"),
    "oracle": lambda: (at := At("curfew 2", hand=f"oracle {FIVE}").play("oracle", 1)).cards() == 5 and MONEY(at) == 22,
    "photograph": lambda: (at := At("saint 0 desk", hand="photograph").play("photograph", 1)).known("saint") and at.known("desk") and at.s.run is None,
    "embassy": lambda: embassy(),
    "coldtrail": lambda: (at := At("saint 3", hand="coldtrail", money=1).play("coldtrail", 1)).heat(1) == 0 and MONEY(at) == 3 * n("coldtrail"),
    "fire": lambda: At("zero 0 desk vault+", hand="fire").play("fire", (1, 0)).where("desk") == "gone" and At("zero 0 desk vault+", hand="fire").play("fire", (1, 1)).where("vault") == "gone",
    "bell": lambda: At(hand="bell").play("bell").cards() == n("bell") and At("zero 0", hand="bell").run(1).cards() == n("bell", 1),
    "injury": lambda: MONEY(at := At(hand="injury cross", money=0).play("injury", "cross")) == n("injury") and at.where("cross") == "gone" and MONEY(At("zero 0", hand="injury", money=0).run(1)) == n("injury", 1),
    "god": lambda: At(hand="god cross cross cross").play("god").cards() == 3 and At("zero 0", hand="god").run(1).where("god") == "hand",
    "shepherd": lambda: answered(At(hand="shepherd", gone="bell fire van").play("shepherd"), "bell", "fire").cards() == n("shepherd"),
    # leaders of the thieves
    "graves": lambda: MONEY(At("vending 0", crew="graves").run(1)) == 20 + n("graves"),
    "redline": lambda: (at := At("vending 0 vault+ zero+", crew="redline", hand=FIVE).run(1, ("way", "redline"))).cards() == 5 - n("redline") and not at.can("way", "redline") and not At("zero 0 vault+", crew="redline", hand="cross").run(1).can("way", "redline"),
    "kane": lambda: (at := At("zero 0 desk+ rook+", crew="kane cross", hand=FIVE).run(1, ("break", "cross"), ("break", "cross"))).where("desk") == "gone" and at.where("rook") == "door 1",
    "ilya": lambda: (at := At("saint 0 desk", crew="ilya").do(("use", "ilya", 1))).known("saint") and not at.known("desk") and MONEY(at) == 20 - n("ilya", 0) and at.s.acts == 3 and not at.can("use", "ilya", 1),
}


def broadcast(runs: int) -> int:
    """How many cards it burns after so many break-ins."""
    at = At("zero 0 desk+", theirs="broadcast", hand=FIVE, acts=9)
    for _ in range(runs):
        at.run(1, "back")
    held = at.end().cards()
    return held - at.play("broadcast").cards()


def answered_by_first(at: At) -> int:
    while at.s.asks:
        at.s.do(at.s.moves()[0])
    return at.cards()


def deepwell() -> bool:
    """It takes the last of the cards it looks at, and the one under them is not offered."""
    at = At(theirs="deepwell", guards=True)
    at.s.deck[G] = at.make("saint mold " + "zero " * (n("deepwell") - 1), False)  # the last one is the top of the deck
    at.play("deepwell")
    assert "saint" not in {at.s.cards[m[1]].key for m in at.s.moves()}
    at.pick(next(m[1] for m in at.s.moves() if at.s.cards[m[1]].key == "mold"))
    return [at.s.cards[c].key for c in at.s.hand[G]] == ["mold"]


def embassy() -> bool:
    at = At(hand="embassy", money=2)
    at.s.deck[T] = at.make("sato defector fire")
    at.play("embassy")
    assert {m[1] for m in at.s.moves()} == {at.id("sato")}, "whom they can pay"
    return at.pick("sato").where("sato") == "table" and MONEY(at) == 2 - C.BOOK["sato"].cost


# The promise of BRIEF.md (22): a card does what it prints. Each card of the decks once, its numbers read out of its own words; a new one has to be added here.
def test_every_card_does_what_it_prints():
    assert set(EVERY_CARD) | PLAIN_DOORS | PLAIN_CREW == set(SERVED)
    assert [key for key, true in EVERY_CARD.items() if not true()] == []
    assert [key for key, card in SERVED.items() if card.door and key != "front" and not door(key)] == []
    assert [key for key, card in SERVED.items() if card.kind == C.CREW and card.breaks and not crewman(key)] == []


# --- The page and the wiki ---------------------------------------------------------------------------------------------------------------


# R, 22 (ADDENDUM-23, 25): the board and the wiki mean the same words, and a card's page is where the board says it is.
def test_the_board_and_the_wiki_mean_the_same_words():
    said, page = client_source("games/scp/words.ts"), wiki.build()
    terms = re.findall(r"""^  '?([a-z ]+)'?: (['"])(.+)\2,$""", said.split("TERMS")[1].split("};")[0], re.M)
    there = {g.term.lower(): g.sentence for g in page.glossary}
    both = [(word, text) for word, _quote, text in terms if word in there and word != "office"]
    assert len(both) >= 6 and [w for w, text in both if there[w] != text] == []
    assert "card-src-cards-scp-${card.side}-" in said and {c.key.module for c in page.cards} == {"src.cards.scp.guards", "src.cards.scp.thieves"}


# R, 23 (ADDENDUM-55): on a card stand signs and numbers and no sentence. None is missing, no number is another than its words have, every sign has its place in
# the wiki's chapter, and both decks' paintings are fetched ahead (one that is missing came up as an empty sheet).
def test_the_signs_on_the_cards_say_what_their_words_say():
    uses = json.loads(client_source("games/scp/uses.json"))
    known = {c.name: c.text for c in C.BOOK.values()} | {text: text for c in C.BOOK.values() if (text := c.on.get("spent"))}
    assert set(uses) == set(known)
    assert [(name, k) for name, signs in uses.items() for k in re.findall(r"\d+", signs)
            if k not in re.findall(r"\d+", known[name]) and not (k == "1" and re.search(r"\b(a|one|first)\b", known[name], re.I))] == []
    assert [c.name for c in SERVED.values() if c.text and not uses[c.name]] == [C.BOOK["defector"].name]
    drawn, manual = client_source("games/scp/marks.tsx"), client_source("games/scp/manual.tsx").split("SIGNS")[1]
    names = set(re.findall(r"^  ([a-z]+): <", drawn.split("SIGNS = {")[1].split("} as const")[0], re.M))
    shown = dict(re.findall(r"^  ([a-z]+): (.+),$", manual, re.M))
    told = " ".join(next(s for s in wiki.build().manual if s.id == "signs").paragraphs)
    assert names and names == {a or b for a, b in re.findall(r"on\('([a-z]+)'|is=\"([a-z]+)\"", " ".join(shown.values()))}
    assert set(re.findall(r"\{([a-z]+)", told)) == set(shown)
    assert json.loads(client_source("games/scp/decks.json")) == {d.key: list(dict.fromkeys(c.art for c in (d.boss, *d.cards))) for d in SITES + CREWS}
