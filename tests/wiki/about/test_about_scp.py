"""What the wiki of SCP says of cards in the middle of a match (`src/wiki/about/scp.py`), played on the core."""
from __future__ import annotations

import random
import re
from collections import Counter
from pathlib import Path

import pytest

from src.ai.scp.port import SEATS, Game
from src.cards.scp.site import CREWS, FRONT, SITES
from src.engine import scp_core as C
from src.engine.scp_core import ALARM, CREW, DOOR, GEAR, GUARDS, JOB, MONSTER, ORDER, SHOT, THIEVES, TRAP, WALL
from src.table.games.scp import GAME
from src.wiki import about
from src.wiki.about.scp import BREAKERS, FIRST, PAST, RULES, SERVED, TWICE, price
from tests.ai.scp.test_rules import pass_turn, site
from tests.wiki.about.played import PLAYED, asked_out_of_turn, plays

SAID = {(a.card, a.ask): a.answer for a in about.read("scp")}
KEY = {c.name: c.key for c in SERVED}


class At:
    """A turn of the thieves, or of the guards, with these cards about. A cell is "card heat door door+", the first door outside,
    a + where it is closed. Both sides are led by nobody unless their leader is named."""

    def __init__(self, *cells: str, hand: str = "", theirs: str = "", crew: str = "", posts: str = "", money: int = 20, their_money: int = 20, acts: int = 3, guards: bool = False, office: str = "", stolen: str = "", locked: str = "", gone: str = "", old: int = 1):
        """``hand``, ``money`` and ``crew`` are the thieves', ``theirs``, ``their_money`` and ``posts`` the guards'."""
        s = self.s = site()
        if not guards:
            pass_turn(s)
        self.ids: dict[str, list[int]] = {}
        s.hand, s.gone, s.won, s.score, s.money, s.acts, s.once = [[], []], [[], []], [[], []], [0, 0], [their_money, money], acts, set()
        s.table = [self.make(posts), self.make(crew)]
        s.hand = [self.make(theirs), self.make(hand)]
        s.gone[THIEVES] = self.make(gone)
        s.deck = [self.make("zero " * 20, False), self.make("sato " * 20, False)]
        for side, keys in ((THIEVES, stolen), (GUARDS, locked)):
            for c in self.make(keys):
                s.score_up(side, c)
        for place, said in enumerate(cells, 1):
            if said:
                key, heat, *doors = said.split()
                s.cells[place] = C.Cell(self.make(key)[0], int(heat), self.doors(doors), s.turn - old)
        s.cells[0].doors[:0] = self.doors(office.split())

    def make(self, keys: str, named: bool = True) -> list[int]:
        those = keys.split()
        made = list(range(len(self.s.cards), len(self.s.cards) + len(those)))
        self.s.cards = (*self.s.cards, *(C.BOOK[key] for key in those))
        for key, c in zip(those, made):
            if named:
                self.ids.setdefault(key, []).append(c)
        return made

    def doors(self, said: list[str]) -> list[int]:
        made = [self.make(k.rstrip("+"))[0] for k in said]
        self.s.shut |= {c for c, k in zip(made, said) if k.endswith("+")}
        return made

    def id(self, key: str) -> int:
        return next(i for i, c in enumerate(self.s.cards) if c.key == key) if key == "front" else self.ids[key][0]

    def move(self, *move) -> tuple:
        verb, *rest = move
        return (verb, *(self.id(x) if isinstance(x, str) else x for x in rest))

    def can(self, *move) -> bool:
        return self.move(*move) in self.s.moves()

    def do(self, *moves) -> "At":
        for m in moves:
            m = self.move(*(m if isinstance(m, tuple) else (m,)))
            assert m in self.s.moves(), (m, self.s.moves())
            self.s.do(m)
        return self

    def run(self, place: int, *moves) -> "At":
        return self.do(("run", place), *moves)

    def end(self) -> "At":
        pass_turn(self.s)
        return self

    # what stands there afterwards
    def cards(self, side: int = THIEVES) -> int:
        return len(self.s.hand[side])

    def where(self, key: str) -> str:
        s, c = self.s, self.id(key)
        for name, zones in (("hand", s.hand), ("gone", s.gone), ("won", s.won), ("table", s.table), ("deck", s.deck)):
            if any(c in z for z in zones):
                return name
        return next((f"{'cell' if c == cell.card else 'door'} {p}" for p, cell in enumerate(s.cells) if c == cell.card or c in cell.doors), "")

    def heat(self, place: int) -> int:
        return self.s.cells[place].heat

    @property
    def points(self) -> int:
        return self.s.score[THIEVES]

    @property
    def lost(self) -> bool:
        return self.s.over == (GUARDS, "burned out")


FIVE = "cross " * 5
"""Five cards in the thieves' hand that do nothing when they burn."""


# ------------------------------------------------------------------ what is made for every card of the decks
def test_every_question_stands_once_and_names_real_cards():
    rows = about.read("scp")
    assert len({(a.card, a.ask) for a in rows}) == len(rows)
    assert {a.card for a in rows if not a.card.startswith("#")} == set(KEY)
    for a in rows:
        assert set(re.findall(r"\[([^\]]+)\]", a.answer)) <= set(KEY), a.ask


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind == MONSTER], ids=lambda c: c.key)
def test_when_a_monster_can_be_locked_up(card):
    said = SAID[card.name, f"When can I lock up {card.name}?"]
    assert f"When it has {card.need} heat, and not before your next turn" in said
    at = At(guards=True, theirs=card.key, acts=4)
    at.do(("lay", card.key, 1))
    now = min(3, card.need)
    at.do(*[("heat", 1)] * now)
    assert not at.can("lock", 1), "not in the turn it was laid"
    at.end().end()
    at.s.acts = 4
    if card.key == "clockwork":
        assert at.can("lock", 1) is (now >= card.need - 1)
        return
    assert at.can("lock", 1) is (now >= card.need)
    if now < card.need:
        at.do(*[("heat", 1)] * (card.need - now))
    at.do(("lock", 1))
    assert at.s.score[GUARDS] == card.worth, "and it is worth what the wiki says"
    assert f"worth {card.worth} point" in SAID[card.name, f"What does {card.name} do?"]


@pytest.mark.parametrize("door", [c for c in SERVED if c.kind == DOOR], ids=lambda c: c.key)
def test_what_a_door_costs_and_what_gets_past_it(door):
    said = SAID[door.name, f"How do I get past {door.name}?"]
    place = 0 if door is FRONT else 1
    cell = f"vending 0 {door.key}"
    if door is not FRONT:
        at = At(cell, hand=FIVE, their_money=door.cost).run(1, "close")
        assert at.s.money[GUARDS] == 0, "what closing it costs"
        if door.cost:
            assert f"You pay {door.cost} money" in SAID[door.name, f"What does {door.name} do, and what does it cost to close?"]
            at = At(cell, hand=FIVE, their_money=door.cost - 1).run(1)
            assert at.points, "and it stays open without the money"
    for who in (c for c in SERVED if c.kind == CREW):
        at = At(f"{cell}+", hand=FIVE, crew=who.key).run(place)
        n = price(door, who)
        assert at.can("break", who.key) is (n is not None)
        if n is None:
            continue
        at.do(("break", who.key))
        assert at.s.money[THIEVES] == 20 - n
        assert re.search(rf"\b{n if n else 'nothing'}( money)? with [^0-9]*\[{who.name}\]", said), (who.name, n, said)
        assert re.search(rf"\b{n if n else 'nothing'}( money)? at [^0-9]*\[{door.name}\]", SAID[who.name, f"What does {who.name} pay at each door?"], re.I)
        if door is not FRONT:
            assert (door.key == "lattice") == (at.where(door.key) == "gone")
    past = At(f"{cell}+", hand=FIVE, crew="borrowedlock redline king").run(place)
    ways = {m[1] for m in past.s.moves() if m[0] == "way"}
    assert ways == {past.id(k) for k in PAST[door.door] if k != "sideways"}
    assert past.can("take") is (door.door != WALL)
    assert ("Nobody can walk on" in said) is (door.door == WALL)
    side = At(f"{cell}+", hand=f"sideways fire {FIVE}")
    side.do(("play", "sideways", (place, 0)))
    assert side.points or place == 0
    wreck = At(f"{cell}+", hand="fire")
    assert any(m[0] == "play" and m[2] == (place, 0) for m in wreck.s.moves()) is (door is not FRONT)
    assert ("wrecks it" in said) is (door is not FRONT)


@pytest.mark.parametrize("door", [c for c in SERVED if c.kind == DOOR and c.door != WALL], ids=lambda c: c.key)
def test_what_walking_on_costs(door):
    at = At(f"vending 1 {door.key}+ zero+", hand=FIVE).run(1, "take")
    burnt, heat = 5 - at.cards(), at.heat(1) - 1
    said = SAID[door.name, f"How do I get past {door.name}?"]
    assert (burnt, heat) == ((3, 0) if door.key == "guillotine" else (1, 0) if door.door == SHOT else (0, 1))
    assert ("lose 3 cards" in said) is (burnt == 3) and ("1 heat more" in said) is (heat == 1)


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind in (GEAR, JOB, ORDER, C.POST) or c.kind == CREW and c.key != "king"], ids=lambda c: c.key)
def test_what_it_costs_to_play_a_card(card):
    """One action and the money it says; what stays is on the table, and what does not is thrown away."""
    mine = card.side == THIEVES
    cells = ("answerbox 1 desk", "answerbox 0")
    more = {"hand": f"{card.key} {FIVE}"} if mine else {"theirs": f"{card.key} zero"}
    at = At(*cells, **more, guards=not mine, money=card.cost, their_money=card.cost, stolen="saint", gone="cross")
    if card.key == "embassy":
        at.s.money[THIEVES] = 2
    at.do(next(m for m in at.s.moves() if m[:2] == ("play", at.id(card.key))))
    side = card.side
    said = " ".join(answer for (name, _), answer in SAID.items() if name == card.name)
    assert at.s.acts in (2, 0)
    assert f"{card.cost} money" in said if card.cost else "no money" in said
    stays = card.kind not in (ORDER, JOB)
    assert at.where(card.key) == ("table" if stays else "gone")
    poor = At(*cells, **more, guards=not mine, money=card.cost - 1, their_money=card.cost - 1, stolen="saint", gone="cross") if card.cost else None
    assert poor is None or not any(m[:2] == ("play", poor.id(card.key)) for m in poor.s.moves())


def test_what_an_order_or_a_job_cannot_do_without():
    """The sentences of `NEEDS`: without it the card is no move."""
    def on(key: str, *cells: str, **more) -> bool:
        at = At(*cells, **more)
        return any(m[:2] == ("play", at.id(key)) for m in at.s.moves())

    assert on("rotation", "zero 0", "zero 0", theirs="rotation", guards=True) and not on("rotation", "zero 0", theirs="rotation", guards=True)
    assert on("rewrite", theirs="rewrite", guards=True, stolen="saint") and not on("rewrite", theirs="rewrite", guards=True)
    assert not on("rewrite", *["zero 0"] * 4, theirs="rewrite", guards=True, stolen="saint")
    assert At("zero 3", theirs="drill", guards=True).do(("play", "drill", 1)).heat(1) == 5
    assert on("coldtrail", "zero 1", hand="coldtrail") and not on("coldtrail", "zero 0", hand="coldtrail")
    short = At(hand="sprint")
    short.s.deck[THIEVES] = short.s.deck[THIEVES][:4]
    assert on("sprint", hand="sprint") and not any(m[0] == "play" for m in short.s.moves())
    for key in ("injury", "god"):
        assert on(key, hand=f"{key} cross") and not on(key, hand=key)
    assert on("shepherd", hand="shepherd", gone="cross") and not on("shepherd", hand="shepherd")
    assert on("embassy", hand="embassy", money=2) and not on("embassy", hand="embassy", money=1)
    for key in ("photograph", "press"):
        seen = At("zero 0", hand=key)
        assert any(m[:2] == ("play", seen.id(key)) for m in seen.s.moves())
        seen.s.look(1)
        assert not any(m[:2] == ("play", seen.id(key)) for m in seen.s.moves())


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind == TRAP], ids=lambda c: c.key)
def test_a_trap_is_laid_and_never_played(card):
    at = At(theirs=card.key, guards=True)
    assert at.can("lay", card.key, 1) and not any(m[0] == "play" for m in at.s.moves())
    office = At(theirs=card.key, crew="borrowedlock cross", hand=FIVE).run(0, ("way", "borrowedlock"), "open")
    assert (office.cards(), office.where("cross"), office.where(card.key), office.s.acts) == (5, "table", "hand", 2)


@pytest.mark.parametrize("deck", [*SITES, *CREWS], ids=lambda d: d.key)
def test_what_a_deck_plays_first_is_in_the_guide_and_the_deck(deck):
    first, plan = FIRST[deck.key]
    guide = (Path("src/table/guides/scp") / f"{deck.key}.md").read_text().split("## First cards")[1].split("##")[0]
    for key in first:
        assert C.BOOK[key] in deck.cards
        assert C.BOOK[key].name.split()[-1] in guide, key
    for name in re.findall(r"\[([^\]]+)\]", plan):
        assert C.BOOK[KEY[name]] in (deck.boss, *deck.cards)


# ------------------------------------------------------------------ the written rules, one by one
@plays("scp", "Do I pay for a door when I put it down?", "Which door do the thieves meet first?", "Can I put a door before an empty cell?")
def test_setting_a_door():
    at = At(theirs="vault zero vending", guards=True, their_money=2, acts=4)
    at.do(("door", "vault", 1), ("door", "zero", 1))
    assert at.s.money[GUARDS] == 2 and at.s.acts == 2 and at.s.cells[1].doors == [at.id("zero"), at.id("vault")]
    at.do(("lay", "vending", 1)).end()
    at.do(("run", 1), "close")
    assert at.s.money[GUARDS] == 0 and at.s.run.path[0] == at.id("zero"), "the one set last is the one they stand before"
    gone = At("vending 0 zero desk")
    gone.run(1, "leave", "leave")
    assert gone.points and gone.where("zero") == "door 1"
    third = At(theirs="zero zero zero zero", guards=True, acts=4)
    a, b, c, d = third.ids["zero"]
    third.do(("door", a, 1), ("door", b, 1), ("door", c, 1))
    assert not third.can("door", d, 1) and third.can("door", d, 2)


@plays("scp", "Does heat go away by itself?", "What does The Cold Trail do for me?")
def test_heat_stays():
    at = At("saint 3", hand="coldtrail").end().end()
    assert at.heat(1) == 3
    at.do(("play", "coldtrail", 1))
    assert at.heat(1) == 0 and at.s.money[THIEVES] == 20 - 1 + 3
    at.end()
    assert not at.can("lock", 1)
    lie = At("zero 4", hand=f"coldtrail {FIVE}").do(("play", "coldtrail", 1), ("run", 1))
    assert lie.cards() == 4


@plays("scp", "Can I lock up a monster that I swapped in this turn?", "What moves with Rotation Drill?", "Do the thieves see it when The Night-Shift Archivist trades a card?", "How much heat does The Clockwork Saint need?")
def test_cards_that_change_cells():
    at = At("zero 3 desk", posts="archivist", theirs="saint", guards=True, old=6)
    at.do(("use", "archivist", (1, at.id("saint"))))
    assert at.where("saint") == "cell 1" and at.heat(1) == 3 and not at.can("lock", 1)
    assert at.s.hidden_from(THIEVES, at.id("saint")) and at.s.cells[1].moved == at.s.turn
    at.end().end()
    assert at.can("lock", 1)
    turned = At("answerbox 3 desk", "saint 0", theirs="rotation", guards=True, old=2)
    for p in (1, 2):
        turned.s.look(p)
    turned.do(("play", "rotation", (1, 2)))
    assert turned.where("saint") == "cell 1" and turned.heat(1) == 3 and turned.where("desk") == "door 1" and turned.can("lock", 1)
    clock = At("zero 1", posts="archivist", theirs="clockwork", guards=True, old=8)
    clock.do(("use", "archivist", (1, clock.id("clockwork"))))
    assert [clock.s.need(clock.id("clockwork"), 1)] + [clock.end().end().s.need(clock.id("clockwork"), 1) for _ in range(5)] == [5, 4, 3, 2, 1, 1]


@plays("scp", "Can I lay a card on a cell that is full?", "What does Witness Relocation pay?")
def test_a_full_cell():
    at = At("zero 5", theirs="saint relocation", guards=True, acts=4, their_money=0)
    assert not at.can("lay", "saint", 1)
    at.do(("play", "relocation", 1))
    assert at.where("zero") == "hand" and at.s.money[GUARDS] == 12 and at.heat(1) == 0 and at.can("lay", "saint", 1)
    assert At("zero 0", theirs="relocation", guards=True, their_money=0).do(("play", "relocation", 1)).s.money[GUARDS] == 2


@plays("scp", "They have two actions more or less. What happened?")
def test_more_and_fewer_actions():
    stolen = At("patient 0").run(1).end()
    assert stolen.s.acts == 2
    locked = At("patient 3", guards=True).do(("lock", 1)).end()
    assert locked.s.acts == 1
    two = At("patient 3", "patient 3", guards=True, acts=2).do(("lock", 1), ("lock", 2)).end()
    assert two.s.acts == 1, "never fewer than one"
    assert At(theirs="directive", guards=True).do(("play", "directive")).end().end().s.acts == 7


@plays("scp", "What happens when I break into the office?", "Does Felicity Graves pay for a monster from the office too?", "How do I get rid of The Front Desk?")
def test_the_office():
    at = At(theirs="saint", crew="sato graves", hand=FIVE)
    at.run(0, ("break", "sato"))
    assert at.s.money[THIEVES] == 19
    at.do("open")
    assert at.points == 2 and at.cards() == 3 and at.s.money[THIEVES] == 22 and at.where("front") == "door 0"
    assert not at.can("run", 0), "once a turn"
    other = At(theirs="answerbox", crew="sato", hand=FIVE).run(0, ("break", "sato"), "open")
    assert other.cards() == 5 and other.where("answerbox") == "hand"
    ocean = At(theirs="ocean", crew="sato", hand=FIVE, money=3).run(0, ("break", "sato"), "open")
    assert ocean.s.money[THIEVES] == 2 and ocean.where("ocean") == "hand" and not ocean.points
    alarm = At(theirs="zero", crew="sato", hand=FIVE, office="lowalarm+").run(0, "take", ("break", "sato"), "open")
    assert alarm.cards() == 4
    kane = At(theirs="zero", crew="sato kane", hand="fire").run(0, ("break", "sato"), "back")
    assert kane.where("front") == "door 0" and not any(m[0] == "play" for m in kane.s.moves())


@plays("scp", "Why did cards burn in the office?")
def test_an_alarm_before_the_office():
    for held, burnt in (("zero", 1), ("vending", 0)):
        at = At(theirs=held, crew="sato", hand=FIVE, office="lowalarm+").run(0, "take", ("break", "sato"), "open")
        assert at.cards() == 5 - burnt


@plays("scp", "It opened right away. Why could I not turn back?", "What does no turning back mean at The Blindfold Theater?")
def test_turning_back():
    at = At("zero 0 desk", hand=FIVE).run(1, "leave")
    assert at.s.run is None and at.cards() == 4, "no closed door was met, and the lie is open"
    met = At("zero 0 desk+", hand=FIVE).run(1, "take")
    assert met.can("back")
    walked = At("zero 0 theater+ desk+", hand=FIVE, crew="noname").run(1, "take")
    assert not walked.can("back")
    walked.do("take")
    assert walked.s.run is None and walked.where("zero") == "gone"
    broken = At("zero 0 theater+ desk+", hand=FIVE, crew="noname").run(1, ("break", "noname"))
    assert broken.can("back")
    stuck = At("zero 0 theater+ zero+", hand=FIVE).run(1, "take")
    assert stuck.s.moves() == [("back",)]


@plays("scp", "Which doors can the guards close without money?", "Which door is cheaper with Warden Vela Cross?")
def test_doors_without_money():
    free = {c.key for c in SERVED if c.kind == DOOR and c is not FRONT and At(f"zero 0 {c.key}", their_money=0, hand=FIVE).run(1).s.run is not None}
    assert free == {"desk", "lowalarm"}
    most = {c.key for c in SERVED if c.kind == DOOR and c is not FRONT and At(f"zero 0 {c.key}", posts="vela", their_money=0, hand=FIVE).run(1).s.run is not None}
    assert most == {c.key for c in SERVED if c.kind == DOOR and c is not FRONT} - {"guillotine"}
    at = At("vending 0 vault zero", posts="vela", their_money=2, hand=FIVE, crew="sato").run(1, "close", ("break", "sato"), "close")
    assert at.s.money[GUARDS] == 0


@plays("scp", "I broke that door last turn. Why is it closed again?", "What happens when The Silver Lattice is broken?", "Why must I pay for The Black Vault again?")
def test_a_broken_door():
    at = At("zero 0 zero+", crew="sato", hand=FIVE).run(1, ("break", "sato"), "back").end().end()
    at.run(1)
    assert at.can("break", "sato")
    assert At("zero 0 lattice+", crew="sato", hand=FIVE).run(1, ("break", "sato")).where("lattice") == "gone"
    past = At("zero 0 lattice+", crew="borrowedlock", hand=FIVE).run(1, ("way", "borrowedlock"))
    assert past.where("lattice") == "door 1"
    vault = At("zero 0 vault+ hallway+", hand=FIVE)
    vault.end()
    assert vault.id("vault") not in vault.s.shut and vault.id("hallway") in vault.s.shut


@plays("scp", "I stole the monster and still lost cards. Why?", "Is it safe to steal a monster with one card in my hand?", "Does The Crowded Safehouse help against The Concrete Saint?", "Who loses cards by The Helpful Knife?")
def test_monsters_that_burn():
    for key in ("saint", "knife"):
        at = At(f"{key} 0", hand=FIVE, crew="safehouse benefactor").run(1)
        assert at.points and at.cards() == 3 and at.s.money[THIEVES] == 20
        assert At(f"{key} 0", hand="cross").run(1).lost
    assert At("saint 0", hand="cross", stolen="ocean ocean saint").run(1).lost, "its cards burn before the points"
    won = At("knife 0", hand="cross", stolen="ocean ocean saint").run(1)
    assert won.s.over == (THIEVES, "stolen")
    called = At("saint 0", hand=f"oracle {FIVE}").do(("play", "oracle", 1))
    assert called.cards() == 3
    locked = At("knife 2", hand="cross", guards=True).do(("lock", 1))
    assert locked.lost
    assert At("zero 1", hand="cross").run(1).lost


@plays("scp", "I opened it, and it went back to their hand. Why?")
def test_the_mirror_slips():
    at = At("mirror 3", hand=FIVE).run(1)
    assert at.points == 0 and at.where("mirror") == "hand"
    at.end().do(("lay", "mirror", 2)).end()
    assert at.run(2).points == 2
    assert At(theirs="mirror", crew="sato").run(0, ("break", "sato"), "open").points == 2


@plays("scp", "I opened a monster, and it stayed there. Why?", "How much money do I need for The Basement Ocean?")
def test_the_ocean_stays():
    at = At("ocean 2", money=2, crew="van").run(1)
    assert at.points == 0 and at.where("ocean") == "cell 1" and at.heat(1) == 2
    assert At("ocean 2", money=3).run(1).s.money[THIEVES] == 0


@plays("scp", "Why did the thieves lose with an empty hand?")
def test_an_empty_hand():
    assert At("zero 0").run(1).lost and At("zero 0 desk+").run(1, "take").lost and At("vending 0").run(1).points == 1
    for key in ("saint", "knife"):
        assert At(f"{key} 0").run(1).lost
    assert At(theirs="broadcast", guards=True).do(("play", "broadcast")).lost


@plays("scp", "How can The Borrowed Moon be locked up with less than 5 heat?")
def test_the_moon():
    at = At("moon 3", "zero 1", "zero 1", guards=True)
    assert at.can("lock", 1)
    assert At("moon 2", "zero 1", "zero 1", "zero 1", guards=True).can("lock", 1)
    assert not At("moon 3", "zero 1", "zero 0", guards=True).can("lock", 1)


@plays("scp", "What is a second Paperclip Colony worth?")
def test_colonies():
    for at in (At("colony 1", "colony 1", "colony 1", guards=True), At("colony 1", "colony 1", "colony 1")):
        side, verb = (GUARDS, "lock") if at.s.seat == GUARDS else (THIEVES, "run")
        seen = []
        for p in (1, 2, 3):
            at.do((verb, p))
            seen.append(at.s.score[side])
        assert seen == [1, 3, 6]
    assert at.s.over is None and C.TARGET[GUARDS] == 6


@plays("scp", "What does the 2 heat of Red Room Static do?", "Do I lose my money when I steal Rain Inside the Elevator?", "What can I take back with Unlicensed Heaven?")
def test_what_else_monsters_do():
    assert At("static 3", "zero 1", "saint 1", guards=True).do(("lock", 1)).heat(3) == 3
    stolen = At("static 0", "zero 1", hand=FIVE).run(1)
    assert stolen.heat(2) == 3
    assert At("rain 0", hand=FIVE).run(1).s.money[THIEVES] == 0
    assert At("rain 3", guards=True).do(("lock", 1)).s.money[THIEVES] == 20
    heaven = At("heaven 0", gone="bell injury fire").run(1)
    heaven.s.do(("pick", (heaven.id("bell"), 2)))
    heaven.s.do(("pick", (heaven.id("fire"), 1)))
    assert heaven.cards() == 2 and not heaven.s.asks
    theirs = At("heaven 3", guards=True, gone="bell").do(("lock", 1))
    assert not theirs.s.asks, "the thieves' pile is no use to the guards"


@plays("scp", "Does Captain Nora Rem's heat come when the thieves turn back?")
def test_rem():
    at = At("zero 0 desk+", "zero 0", "zero 0", posts="rem", hand=FIVE).run(1, "back")
    assert [at.heat(p) for p in (1, 2, 3)] == [0, 1, 1]
    office = At("zero 0", "zero 0", posts="rem").run(0, "back")
    assert [office.heat(p) for p in (1, 2)] == [1, 1]


@plays("scp", "Can Sister Redline walk through The Black Vault?", "What does it cost to walk through a door with Sister Redline?")
def test_redline():
    at = At("vending 0 vault+ zero+", crew="redline", hand=FIVE).run(1, ("way", "redline"))
    assert at.cards() == 3 and at.s.money[THIEVES] == 20 and not at.can("way", "redline"), "once a turn"
    assert not At("vending 0 vault+", crew="redline", hand="cross").run(1).can("way", "redline")
    assert At("zero 0 vault+", crew="redline", hand="cross cross").run(1, ("way", "redline"), "open").lost


@plays("scp", "Does a door they have broken still count for Last-Door Protocol?", "Does The Recursive Hallway stay stronger?", "How do I make The Bureaucratic Labyrinth weaker?")
def test_doors_that_change():
    at = At("zero 0 zero+ lastdoor+", crew="sato", hand=FIVE)
    strong = lambda key: at.s.strength(at.id(key), 1)  # noqa: E731
    assert strong("lastdoor") == 5
    at.run(1, ("break", "sato"))
    assert strong("lastdoor") == 5
    at.do("back")
    at.s.wreck(at.id("zero") if at.where("zero").startswith("door") else at.ids["zero"][1])
    assert strong("lastdoor") == 3
    at = At("zero 0 hallway+", crew="sato borrowedlock", hand=FIVE)
    at.run(1, ("break", "sato"), "back").run(1, ("way", "borrowedlock"), "back")
    assert strong("hallway") == 5
    at.end().end()
    assert strong("hallway") == 5
    for n in (0, 4):
        at = At("zero 0 labyrinth+", hand="cross " * n)
        assert strong("labyrinth") == 1 + n


@plays("scp", "Do The Reality Anchors stop The Volunteer King?", "What can The Volunteer King do?", "Which doors does The Borrowed Lock open?")
def test_the_anchors_and_the_ways_past():
    for door in ("desk", "lowalarm"):
        at = At(f"zero 0 {door}+", posts="anchor", crew="king borrowedlock redline", hand=FIVE).run(1)
        assert not at.can("take") and at.can("way", "borrowedlock") and at.can("way", "redline") and at.can("way", "king") is (door == "desk")
    shot = At("zero 0 guillotine+", crew="king", hand=FIVE).run(1, ("way", "king"))
    assert shot.cards() == 5 and shot.where("king") == "gone"
    assert not At("zero 0 vault+", crew="king").run(1).can("way", "king")
    lock = At("zero 0 vault+", crew="borrowedlock").run(1, ("way", "borrowedlock"))
    assert lock.where("borrowedlock") == "gone" and lock.where("vault") == "door 1"
    assert At(crew="borrowedlock").run(0).can("way", "borrowedlock")


@plays("scp", "How much heat does The Camera Choir add?", "How many cards does Commander Slate Rook burn?", "Who is arrested by The Doorbreaker Team?", "Do cards burn when I walk on through an alarm?")
def test_doors_that_do_more():
    at = At("vending 0 choir+ zero+", "zero 0 lowalarm+ siren", hand=FIVE, office="theater+").run(1, "take")
    assert at.heat(1) == 3 and at.cards() == 5
    rook = At("vending 1 lowalarm+ rook+ zero+", hand=FIVE).run(1, "take", "take")
    assert rook.cards() == 3
    assert At("vending 0 rook+ zero+", hand=FIVE).run(1, "take").cards() == 4
    team = At("vending 0 team+ zero+", crew="cross sato", hand=FIVE).run(1, "take")
    assert team.s.to_move()[0] == GUARDS and len(team.s.moves()) == 2 and team.cards() == 4
    team.s.do(team.s.moves()[0])
    assert team.where("cross") == "gone"
    broken = At("vending 0 team+ zero+", crew="cross sato", hand=FIVE).run(1, ("break", "cross"))
    assert broken.where("cross") == "table" and broken.cards() == 5
    alone = At("vending 0 team+ zero+", hand=FIVE).run(1, "take")
    assert not alone.s.asks and alone.cards() == 4


@plays("scp", "What does Director Ana Vale do when I look at a card?", "Does Serpent-Speaker Ilya's look take an action?", "What does The Leaked Photograph show?")
def test_looking():
    for key, drawn in (("zero", 1), ("saint", 0)):
        at = At(f"{key} 0 desk", posts="vale", crew="ilya", hand=FIVE)
        at.do(("use", "ilya", 1))
        assert at.cards(GUARDS) == drawn and at.s.money == [20, 19] and at.s.acts == 3
        assert not at.can("use", "ilya", 1) and at.s.hidden_from(THIEVES, at.id("desk"))
    assert At("zero 0", posts="vale", hand=FIVE).run(1).s.money[GUARDS] == 22
    photo = At("zero 0 desk", posts="vale", hand="photograph").do(("play", "photograph", 1))
    assert photo.cards(GUARDS) == 1 and not photo.s.hidden_from(THIEVES, photo.id("desk")) and photo.s.run is None


@plays("scp", "When can I lock up the monster that The Rewritten Report brought back?", "Does a monster pay again when it is locked up after The Rewritten Report?")
def test_the_report():
    at = At("", posts="", theirs="rewrite", stolen="mold ocean", guards=True, acts=4)
    at.do(("play", "rewrite", (at.id("mold"), 1)))
    assert at.points == 3 and at.heat(1) == 2 and not at.s.hidden_from(THIEVES, at.id("mold")) and not at.can("lock", 1)
    before = at.end().end().cards(GUARDS)
    at.do(("lock", 1))
    assert at.cards(GUARDS) == before + 3
    again = At("", theirs="rewrite", stolen="ocean", guards=True)
    again.do(("play", "rewrite", (again.id("ocean"), 1))).end().run(1)
    assert again.points == 3 and again.s.money[THIEVES] == 17
    needs = sorted(c.need for c in SERVED if c.kind == MONSTER)
    assert needs[len(needs) // 2] == 3, "most need 3"


@plays("scp", "How many cards does The Amnestic Broadcast burn?")
def test_the_broadcast():
    for runs in range(4):
        at = At("zero 0 desk+", theirs="broadcast", hand=FIVE + "cross", acts=9)
        for _ in range(runs):
            at.run(1, "back")
        at.end()
        n = at.cards()
        assert n - at.do(("play", "broadcast")).cards() == min(3, 1 + runs)


@plays("scp", "Do lies count for The Midnight Budget?", "Can I lay a card with no action left?", "When does The Janitor Who Knows Too Much pay?", "How do I earn with The Quiet Motorcade?", "Is The Cover Story bad for me?")
def test_the_posts():
    at = At("zero 0", "saint 0", posts="budget", their_money=0).end()
    assert at.s.money[GUARDS] == 2
    wing = At(theirs="saint saint desk", posts="intake", guards=True, acts=0)
    a, b = wing.ids["saint"]
    wing.do(("lay", a, 1))
    assert not wing.can("lay", b, 2) and not wing.can("door", "desk", 1)
    back = At("zero 0 desk+", posts="janitor", crew="motorcade", hand=FIVE, money=0, their_money=0).run(1, "back").run(1, "back")
    assert back.s.money == [4, 3] and back.cards(GUARDS) == 2
    assert At("zero 0", crew="motorcade", hand=FIVE).run(1).s.run is None, "no closed door, no turning back"
    cover = At(theirs="coverstory saint zero", guards=True, their_money=0).do(("play", "coverstory"))
    assert cover.s.money[GUARDS] == 6 and not cover.s.hidden_from(THIEVES, cover.id("saint"))


@plays("scp", "Does The Counterfeit Oracle stop The Quiet Recital?", "How many cards does The Answer Box burn?", "Who is arrested by The Blank Folder?", "Can I lay The Carbon-Copy Ghost again?")
def test_traps():
    at = At("curfew 2", hand=f"oracle {FIVE}").do(("play", "oracle", 1))
    assert at.cards() == 5 and at.s.money[THIEVES] == 22 and at.s.acts == 0
    called = At("folder 2", hand=f"oracle {FIVE}", crew="cross").do(("play", "oracle", 1))
    assert called.where("cross") == "gone" and called.cards() == 5
    for heat in (0, 2):
        assert At(f"answerbox {heat}", hand=FIVE + "cross").run(1).cards() == 6 - 3 - heat
    arrest = At("folder 0", hand=FIVE, crew="cross sato").run(1)
    assert arrest.s.to_move()[0] == GUARDS
    ghost = At("ghost 0", hand=f"oracle {FIVE}").do(("play", "oracle", 1))
    assert ghost.where("ghost") == "hand" and not ghost.s.hidden_from(THIEVES, ghost.id("ghost"))


@plays("scp", "Does Rook Team Helix get the bonus when the first door was open?")
def test_helix():
    for doors, n in (("desk zero+", 4), ("desk+ zero+", 1), ("lowalarm+ zero+", 1)):
        at = At(f"vending 0 {doors}", crew="helix", hand=FIVE).run(1, "leave" if "+ " not in doors else "take")
        assert at.s.toll(at.id("zero"), at.id("helix"), 1) == n


@plays("scp", "Does The Broken Curfew open doors that are closed already?", "Which door should I skip with The Door That Opens Sideways?")
def test_jobs_that_break_in():
    at = At("vending 0 desk zero+ lowalarm", hand=f"blackout {FIVE}", crew="sato").do(("play", "blackout", 1))
    assert at.s.run.path[at.s.run.at] == at.id("zero")
    at.do(("break", "sato"), "open")
    assert at.points and at.id("lowalarm") not in at.s.shut
    office = At(hand="blackout").do(("play", "blackout", 0))
    assert office.s.run.path[office.s.run.at] == office.id("front")
    side = At("vending 0 zero+ desk", hand=f"sideways {FIVE}").do(("play", "sideways", (1, 1)))
    assert side.can("close"), "the closed one is skipped, and the other one met as usual"
    past = At("vending 0 desk", hand="sideways").do(("play", "sideways", (1, 0)))
    assert past.points and past.id("desk") not in past.s.shut


@plays("scp", "What does The Crowded Safehouse save me from?", "Can I choose to burn cards instead of paying with The Hostile Benefactor?", "Do I draw with The Red-String Office before or after the cards burn?", "Which cards does The Debt Chapel pay for?")
def test_gear_against_lies():
    assert [At(f"zero {h}", hand=FIVE, crew=g).run(1).cards() for h, g in ((0, "safehouse"), (1, "safehouse"), (1, "safehouse safehouse"))] == [5, 4, 5]
    assert At("zero 0 desk+ zero+", hand=FIVE, crew="safehouse").run(1, "take").cards() == 4
    assert [At("answerbox 0", hand=FIVE, crew=g).run(1).cards() for g in ("safehouse", "")] == [3, 2]
    assert [c.name for c in SERVED if re.search(r"^A lie. It burns .* more", c.text)] == ["The Answer Box"]
    assert At(hand=FIVE, crew="safehouse", theirs="broadcast", guards=True).do(("play", "broadcast")).cards() == 4
    paid = At("zero 2", hand=FIVE, crew="benefactor", money=5).run(1)
    assert paid.s.money[THIEVES] == 1 and paid.cards() == 4 and not paid.s.asks
    assert At("zero 0 desk+ zero+", hand=FIVE, crew="benefactor").run(1, "take").s.money[THIEVES] == 20
    assert At("zero 0", hand=FIVE, crew="redstring").run(1).cards() == 6
    assert At("zero 1", hand="cross", crew="redstring").run(1).lost
    chapel = At("zero 1 desk+ zero+", hand=f"injury {FIVE}", crew="chapel redline", money=0)
    chapel.run(1, "take", ("way", "redline"), "open")
    assert chapel.s.money[THIEVES] in (5, 9), "one for the shot, two for her, two for the lie, and 4 if the Injury was among them"
    thrown = At(hand="cross " * 8, crew="chapel", money=0).end()
    assert thrown.s.money[THIEVES] == 0


@plays("scp", "Does The Broken Auction take an action?", "Can I keep the money of The Getaway Tunnel?")
def test_the_other_gear():
    at = At(hand=FIVE, crew="briefcase", acts=0)
    at.do(("use", "briefcase", at.ids["cross"][0]))
    assert at.s.money[THIEVES] == 23 and at.cards() == 4 and not any(m[0] == "use" for m in at.s.moves())
    van = At("vending 0 hallway+", hand=FIVE, crew="van sato", money=0).run(1)
    van.do(("break", "sato"), "back")
    assert van.s.money[THIEVES] == 0
    van.run(1)
    assert van.can("break", "sato") and van.s.run.purse == 2


@plays("scp", "What if there is a monster behind The Counterfeit Oracle?", "Can the guards refuse with The Press Conference?")
def test_the_oracle_and_the_press():
    at = At("knife 2 zero+", hand=f"oracle {FIVE}", crew="sato").do(("play", "oracle", 1))
    assert at.s.run.path, "the door is met"
    at.do(("break", "sato"), "open")
    assert at.points == 1 and at.cards() == 3 and at.s.money[THIEVES] == 18
    poor = At("zero 0", hand="press", their_money=3).do(("play", "press", 1))
    assert not poor.s.asks and not poor.s.hidden_from(THIEVES, poor.id("zero"))
    rich = At("zero 0", hand="press", their_money=4).do(("play", "press", 1))
    assert rich.s.to_move()[0] == GUARDS
    rich.s.do(("pick", (1, 1)))
    assert rich.s.money == [0, 24] and rich.s.hidden_from(THIEVES, rich.id("zero"))


@plays("scp", "What if I burn The Volunteer Bell with The Moral Injury?", "Does The Volunteer Bell cost anything when it burns?", "What do Bells and Injuries do when The Twelve-Minute God burns them?")
def test_cards_that_like_to_burn():
    at = At(hand="injury bell cross", money=0)
    at.do(("play", "injury", "bell"))
    assert at.s.money[THIEVES] == 4 and at.cards() == 3
    god = At(hand="injury god cross", money=0).do(("play", "injury", "god"))
    assert god.where("god") == "hand"
    played = At(hand="bell", money=1).do(("play", "bell"))
    assert played.cards() == 3 and played.s.money[THIEVES] == 0
    thrown = At(hand="bell " * 7)
    thrown.s.do(("end",))
    thrown.do(("drop", thrown.id("bell")))
    assert thrown.cards() == 6
    whole = At(hand="god bell injury cross", money=1).do(("play", "god"))
    assert whole.cards() == 3 + 2 and whole.s.money[THIEVES] == 4


@plays("scp", "What do I pay with The Anomalous Embassy?", "Can The Burning Elevator wreck an open door?")
def test_the_embassy_and_the_elevator():
    at = At(hand="embassy", money=2)
    at.s.deck[THIEVES] = at.make("sato defector noname fire")
    at.do(("play", "embassy"))
    assert {m[1] for m in at.s.moves()} == {at.id("sato"), at.id("noname")}
    at.s.do(("pick", at.id("sato")))
    assert at.s.money[THIEVES] == 0 and at.where("sato") == "table"
    fire = At("zero 0 desk vault+", hand="fire", acts=1)
    assert len([m for m in fire.s.moves() if m[0] == "play"]) == 2
    fire.do(("play", "fire", (1, 0)))
    assert fire.where("desk") == "gone" and fire.s.run is None


@plays("scp", "Which door does Captain Ferro Kane wreck?")
def test_kane():
    at = At("zero 0 zero+ desk+ rook+", crew="kane sato cross borrowedlock", hand=FIVE)
    at.run(1, ("way", "borrowedlock"), ("break", "cross"), ("break", "cross"))
    assert at.where("desk") == "gone" and at.where("rook") == "door 1" and len(at.s.cells[1].doors) == 2


@plays("scp", "Who breaks walls, who shots and who alarms?", "What gets past a door that nobody can break?")
def test_who_breaks_what():
    assert {k: set(v) for k, v in BREAKERS.items()} == {kind: {c.name for c in SERVED if c.kind == CREW and kind in c.breaks} for kind in (WALL, SHOT, ALARM)}
    said = SAID["#break-in", "What gets past a door that nobody can break?"]
    assert {KEY[n] for n in re.findall(r"\[([^\]]+)\]", said)} == {"borrowedlock", "sideways", "fire", "redline", "king"}
    assert At("zero 0 zero+").run(1).s.moves() == [("back",)]


@plays("scp", "Which monsters cost me something when I steal them?", "Which cards burn more than one of mine?")
def test_what_can_go_wrong():
    hurt = set()
    for c in (c for c in SERVED if c.kind == MONSTER and c.key != "mirror"):
        at = At(f"{c.key} 0", "zero 0", hand=FIVE).run(1)
        if at.cards() < 5 or at.s.money[THIEVES] < 20 or at.heat(2):
            hurt.add(c.name)
    assert hurt == {"The Concrete Saint", "The Helpful Knife", "The Basement Ocean", "Rain Inside the Elevator", "Red Room Static"}


@plays("scp", "Which cards bring the thieves money?", "Which cards bring the guards money?")
def test_who_brings_money():
    """The amounts are played card by card above; here, that no card with money in its words is left out."""
    for side, ask in ((THIEVES, ("#thieves", "Which cards bring the thieves money?")), (GUARDS, ("#guards", "Which cards bring the guards money?"))):
        named = {KEY[n] for n in re.findall(r"\[([^\]]+)\]", SAID[ask])}
        gains = {c.key for c in SERVED if c.side == side and re.search(r"[Gg]ain|starts with|pay you", c.text) and "money" in c.text or c.key == "coldtrail" and side == THIEVES}
        assert gains - named <= {"van"}, gains - named
    assert At("vending 1", guards=True, their_money=0).do(("lock", 1)).s.money[GUARDS] == 5
    assert At("zero 0", posts="auditor", hand=FIVE, their_money=0).run(1).s.money[GUARDS] == 1


@plays("scp", "How can I see what is in a cell before I break in?")
def test_seeing_first():
    lucid = At("saint 0 desk+", crew="lucid", hand=FIVE).run(1, ("break", "lucid"))
    assert not lucid.s.hidden_from(THIEVES, lucid.id("saint")) and lucid.can("back")


@plays("scp", "How do I put heat on a card faster?")
def test_more_heat():
    at = At(theirs="saint drill", posts="ward", stolen="mold mold", guards=True, acts=4).do(("lay", "saint", 1))
    assert at.heat(1) == 2
    assert at.do(("play", "drill", 1)).heat(1) == 5


@plays("scp", "Which doors grow stronger?")
def test_doors_that_grow():
    """Each door alone, then with a closed one beside it, a full hand, and after it was broken."""
    grow = set()
    for c in (c for c in SERVED if c.kind == DOOR and c is not FRONT):
        at = At(f"zero 0 {c.key}+ desk+", crew="defector", hand=FIVE)
        d = at.id(c.key) if c.key != "desk" else at.ids["desk"][0]
        beside, few = at.s.strength(d, 1), At(f"zero 0 {c.key}+", hand="cross")
        alone = few.s.strength(few.id(c.key), 1)
        at.run(1, ("break", "defector"))
        if len({beside, alone, at.s.strength(d, 1)}) > 1:
            grow.add(c.name)
    assert grow == set(re.findall(r"\[([^\]]+)\]", SAID["#site", "Which doors grow stronger?"]))


@plays("scp", "Can I lay two monsters in one turn?", "Which monster is worth the most?", "Does a lie give anybody points?", "What if both sides have enough points?")
def test_laying_and_points():
    at = At(theirs="saint mold", guards=True, acts=4).do(("lay", "saint", 1), ("lay", "mold", 2))
    assert at.s.acts == 2
    worth = sorted(((c.worth, c.name) for c in SERVED if c.kind == MONSTER), reverse=True)
    assert [n for n, _ in worth[:4]] == [4, 3, 3, 2] and {name for _, name in worth[1:3]} == {"The Basement Ocean", "The Clockwork Saint"}
    assert At("zero 3", hand=FIVE).run(1).s.score == [0, 0]
    end = At("ocean 0", stolen="ocean ocean", locked="ocean").run(1)
    assert end.s.over == (THIEVES, "stolen") and end.s.moves() == []


@plays("scp", "Can a post or gear be taken off the table?", "Does a second one of the same crew help?")
def test_what_leaves_the_table():
    """Matches of random moves: of what is on a table only crew and the Borrowed Lock ever go."""
    rng, went = random.Random(5), set()
    for n, (g, t) in enumerate((g, t) for g in SITES for t in CREWS):
        s = site(g.key, t.key, n)
        while s.over is None:
            before = {c for side in s.table for c in side}
            moves = s.moves()
            s.do(rng.choice([m for m in moves if m[0] == "play"] or [m for m in moves if m[0] != "end"] or moves))
            went |= {s.cards[c] for c in before - {c for side in s.table for c in side}}
    assert went and {c.key for c in went if c.kind != CREW} <= {"borrowedlock"}
    at = At("zero 0 zero+", crew="sato sato", hand=FIVE).run(1)
    assert {at.s.toll(at.ids["zero"][1], c, 1) for c in at.ids["sato"]} == {2}


@plays("scp", "Can they see my hand?", "Do I keep my money for the next turn?", "Do I have to use all my actions?", "Can my leader be arrested or taken away?")
def test_what_one_keeps_and_shows():
    at = At("zero 0", hand="sato cross", theirs="saint zero coverstory", guards=True)
    for side in (GUARDS, THIEVES):
        assert at.s.hand[1 - side] and all(at.s.hidden_from(side, c) for c in at.s.hand[1 - side])
    at = At(theirs="saint zero coverstory", guards=True)
    before = set(at.s.seen)
    at.do(("play", "coverstory"))
    assert {at.id("saint"), at.id("zero")} <= at.s.seen - before
    at = At("zero 0", hand="sato", money=9, acts=2)
    at.s.do(("end",))
    assert at.s.money[THIEVES] == 9 and at.s.acts == C.ACTIONS[GUARDS], "with two actions left the turn is over all the same"
    assert not any(c.kind == C.BOSS and c.key in {at.s.cards[x].key for x in at.s.table[THIEVES]} for c in at.s.cards), "the leader stands apart from the crew"


@plays("scp", "Can I break into two cells in one turn?", "Can I break in without a crew?", "Do burned cards come back?", "Do I win at once when I have enough points?")
def test_going_in():
    at = At("mold 0 zero", "zero 0 lowalarm+", "ocean 0 zero+", hand=FIVE, their_money=0).run(1)
    assert at.points == 1 and at.cards() == 5
    at.run(2, "take", "open")
    assert at.cards() == 3 and len(at.s.gone[THIEVES]) == 2, "a lie, and the heat of the alarm"
    assert not any(m[0] in ("take", "break") for m in At("ocean 0 zero+", hand=FIVE).run(1).s.moves()), "a closed wall"
    at.s.deck[THIEVES].clear()
    at.do("draw")
    assert at.cards() == 4 and len(at.s.deck[THIEVES]) == 1 and not at.s.gone[THIEVES]
    at = At("ocean 0", "mold 0", stolen="ocean ocean", hand=FIVE).run(1)
    assert at.s.over == (THIEVES, "stolen") and at.s.acts == 2


@plays("scp", "What does arrested mean?", "Why is there heat on a card I did not heat?")
def test_arrested_and_warmed():
    assert {c.key for c in SERVED if "arrest" in c.text} == {"team", "folder"}
    at = At("folder 0", crew="sato", hand=FIVE).run(1)
    if at.where("sato") == "table":
        at.do(at.s.moves()[0])
    assert at.where("sato") == "gone"
    warms = {c.name for c in SERVED if re.search(r"heat on every|gets 1 heat|comes in with 1 heat", c.text)}
    assert warms == {"Captain Nora Rem", "The Leaked Siren", "Red Room Static", "The Aftercare Ward"} == set(re.findall(r"\[([^\]]+)\]", SAID["#guards", "Why is there heat on a card I did not heat?"]))


@plays("scp", "What does breaking a door cost?", "Can one of my crew break several doors?", "What happens to the doors when the cell is empty?")
def test_what_a_door_costs_and_where_it_stays():
    at = At("mold 0 zero+ zero+", crew="sato", hand=FIVE, money=9).run(1, ("break", "sato"), ("break", "sato"), "open")
    assert at.s.money[THIEVES] == 9 - 2 * (C.BOOK["zero"].strength - C.BOOK["sato"].power) and at.points == 1
    assert len(at.s.cells[1].doors) == 2 and all(d in at.s.shut for d in at.s.cells[1].doors) and at.s.cells[1].card < 0
    at = At("mold 0 desk+", crew="cross", hand=FIVE, money=9).run(1, ("break", "cross"))
    assert at.s.money[THIEVES] == 9, "as strong as the door"


@plays("scp", "Can I put a door before a cell later?", "Can I move a door to another cell?", "Can the guards get a stolen monster back?")
def test_doors_come_later_and_stay():
    at = At("mold 0 desk", theirs="zero", guards=True).do(("door", "zero", 1))
    assert at.s.cells[1].doors == [at.id("zero"), at.id("desk")]
    assert {m[0] for m in At("mold 0 desk", "zero 0", theirs="", guards=True).s.moves()} == {"heat", "gain", "draw", "end"}, "nothing takes a door elsewhere"
    assert [c.key for c in SERVED if "stolen monster back" in c.text] == ["rewrite"]
    at = At(theirs="rewrite", guards=True, stolen="ocean")
    at.s.do(next(m for m in at.s.moves() if m[0] == "play"))
    assert at.points == 0 and any(c.card >= 0 for c in at.s.cells)


@plays("scp", "Can I look at my own laid cards?", "Can I hold more than 6 cards?", "Can they close the doors when I am already inside?")
def test_what_is_open_to_whom():
    at = At("mold 0 desk zero", guards=True, theirs="zero " * 9)
    mine = [at.s.cells[1].card, *at.s.cells[1].doors]
    assert not any(at.s.hidden_from(GUARDS, c) for c in mine) and all(at.s.hidden_from(THIEVES, c) for c in mine)
    at.s.do(("end",))
    while at.s.to_move() == (GUARDS, "drop"):
        assert len(at.s.moves()) == len(at.s.hand[GUARDS]) > C.HAND_LIMIT
        at.s.do(at.s.moves()[0])
    assert len(at.s.hand[GUARDS]) == C.HAND_LIMIT == 6 and at.s.to_move() == (THIEVES, "main")
    at = At("mold 0 desk zero", their_money=0, hand=FIVE)
    at.s.money[GUARDS] = 9
    at.run(1)
    asked = 0
    while at.s.to_move() == (GUARDS, "close"):
        at.do("leave")
        asked += 1
    assert asked == 2 and at.s.run is None and at.points == 1, "each door asks once, and then they are in"


@plays("scp", "Can I do something in their turn?", "Can I swap cards at the start?", "How many copies of a card are in a deck?", "Where do used cards go?")
def test_what_a_turn_brings():
    assert asked_out_of_turn("scp") <= {"rez", "target"}
    s = At("zero 0 desk").run(1).s
    assert s.to_move() == (GUARDS, "close") and {m[0] for m in s.moves()} == {"close", "leave"}
    counts = [Counter(c.key for c in d.cards) for d in (*SITES, *CREWS)]
    assert {sum(c.values()) for c in counts} == {30} and max(max(c.values()) for c in counts) == 4
    at = At(hand="sprint", money=9)
    at.s.do(next(m for m in at.s.moves() if m[0] == "play"))
    assert at.where("sprint") == "gone"


@plays("scp", "Can a new crew member break doors at once?", "Do I have to break in?")
def test_a_new_crew_member():
    at = At("mold 0 zero+", hand="sato cross cross", money=9)
    assert ("end",) in at.s.moves()
    at.do(("play", "sato")).run(1, ("break", "sato"))
    assert at.points == 1 or at.s.to_move() == (THIEVES, "last")


def test_a_second_of_the_same_card_on_the_table():
    """What `TWICE` says, one of it against two."""
    said = {key: SAID[C.BOOK[key].name, f"Do two of {C.BOOK[key].name} add up?"] for key in TWICE}
    assert set(TWICE) == {c.key for c in SERVED if c.kind in (GEAR, C.POST)}
    lie = {n: {key: At("answerbox 1", hand=FIVE, crew=f"{key} " * n * (key != "theatre"), posts=f"{key} " * n * (key == "theatre"), money=3 if key == "benefactor" else 0).run(1) for key in ("redstring", "safehouse", "chapel", "benefactor", "theatre")} for n in (1, 2)}
    got = lambda key, what: tuple(what(lie[n][key]) for n in (1, 2))
    assert got("redstring", At.cards) == (3, 5) and got("safehouse", At.cards) == (2, 3) and got("benefactor", At.cards) == (2, 2)
    assert got("chapel", lambda a: a.s.money[THIEVES]) == (4, 8) and got("theatre", lambda a: a.cards(GUARDS)) == (2, 4)
    back = {n: {key: At("answerbox 1 zero+", hand=FIVE, crew="sato" + f" {key}" * n * (key == "motorcade"), posts=f"{key} " * n * (key != "motorcade"), money=0, their_money=0).run(1, ("back",)) for key in ("auditor", "janitor", "motorcade")} for n in (1, 2)}
    assert [back[n]["auditor"].s.money[GUARDS] for n in (1, 2)] == [1, 2] and [back[n]["motorcade"].s.money[THIEVES] for n in (1, 2)] == [3, 3]
    assert (back[2]["janitor"].s.money[GUARDS], back[2]["janitor"].cards(GUARDS)) == (4, 2)
    at = At("moon 1", "saint 1", posts="budget budget", their_money=0).end()
    assert at.s.money[GUARDS] == 4
    at = At(theirs="mold", posts="ward ward", stolen="colony", guards=True).do(("lay", "mold", 1))
    assert at.heat(1) == 2
    at = At(theirs="mold knife", posts="intake intake", guards=True).do(("lay", "mold", 1), ("lay", "knife", 2))
    assert at.s.acts == 2
    for key, side, of_ in (("archivist", dict(posts="archivist archivist", theirs="mold knife", guards=True), 2), ("briefcase", dict(crew="briefcase briefcase", hand="cross cross"), 2)):
        at = At("saint 5", **side)
        for _ in range(of_):
            at.s.do(next(m for m in at.s.moves() if m[0] == "use"))
        assert not any(m[0] == "use" for m in at.s.moves()) and at.s.acts == (1 if key == "archivist" else 3) and (key == "archivist" or at.s.money[THIEVES] == 26)
    at = At("colony 0 zero+ zero+", crew="van van sato", money=0).run(1, ("break", "sato"))
    assert at.s.money[THIEVES] == 0 and "4 money" in said["van"]
    assert sum(bool(re.match("No", x)) for x in said.values()) == 4


@plays("scp", "Can I heat a door?", "Are my doors open until the thieves come?", "Why do the guards not close their doors?", "Does a shot burn my cards before I open the cell?", "Can the thieves break in in their first turn?",
       "Can I see how much money they have?")
def test_doors_as_they_stand():
    at = At("zero 1 siren", theirs="siren mold", guards=True)
    assert {m for m in at.s.moves() if m[0] == "heat"} == {("heat", 1)}
    at = At("answerbox 0 guillotine", hand=FIVE).run(1)
    assert at.s.to_move() == (GUARDS, "close") and set(at.s.moves()) == {("close",), ("leave",)}
    at.do(("close",), ("take",))
    assert at.cards() == 2 and at.s.to_move() == (THIEVES, "last")
    assert at.do(("open",)).lost
    s = site()
    cell = next(m for m in s.moves() if m[0] == "lay")
    s.do(cell)
    pass_turn(s)
    assert {("run", 0), ("run", cell[2])} <= set(s.moves())
    board = GAME.board(Game(s), "thieves")
    assert board["foe"]["money"] == s.money[GUARDS] and board["foe"]["hand_size"] == len(s.hand[GUARDS]) and not board["foe"]["hand"]


@plays("scp", "Can I lock up two monsters in one turn?", "Do monsters in my hand count?", "How many monsters do I need to win?")
def test_what_monsters_count():
    at = At("colony 3", "mold 3", theirs="knife", guards=True, old=2)
    assert at.s.score[GUARDS] == 0
    at.do(("lock", 1), ("lock", 2))
    assert at.s.acts == 1 and at.s.score[GUARDS] == C.BOOK["colony"].worth + C.BOOK["mold"].worth
    worth = Counter(c.worth for c in SERVED if c.kind == MONSTER)
    assert worth.most_common(1)[0][0] == 2 and set(worth) == {1, 2, 3, 4} and [*C.TARGET] == [6, 9]


@plays("scp", "Do The Hostile Benefactor and The Crowded Safehouse work together?", "What if Captain Ferro Kane breaks The Recursive Hallway?", "Does The Auditor pay when they turn back?", "Can The Last Shepherd take itself back?",
       "What if there is no crew left in my deck for The Anomalous Embassy?")
def test_two_cards_of_the_thieves():
    at = At("answerbox 1", hand=FIVE, crew="safehouse benefactor", money=5).run(1)
    assert at.cards() == 4 and at.s.money[THIEVES] == 1, "4 cards, less 1, less 2 for 4 money"
    at = At("colony 0 hallway+", hand=FIVE, crew="kane sato").run(1, ("break", "sato"))
    assert at.where("hallway") == "gone"
    for place in (0, 1):
        at = At("answerbox 1 zero+", hand=FIVE, crew="sato", posts="auditor", their_money=0).run(place, ("back",))
        assert at.s.money[GUARDS] == 1
    at = At("zero 1", hand="shepherd cross", gone="bell").do(("play", "shepherd"))
    assert all(at.id("shepherd") not in m[1] for m in at.s.moves() if isinstance(m[1], tuple))
    assert not At("zero 1", hand="shepherd").can("play", "shepherd")
    at = At("zero 1", hand="embassy cross")
    assert at.can("play", "embassy")
    at.s.deck[THIEVES] = at.make("bell bell", False)
    assert not at.can("play", "embassy")


def test_every_rule_is_played():
    assert {ask for _, ask, *_ in RULES} == PLAYED["scp"]


@plays("scp", "What is the difference between a wall, a shot and an alarm?", "When can I turn back?", "Does a closed door work every time?", "Do I get my money back when a door is wrecked?")
def test_the_three_kinds_of_doors():
    wall = At("zero 0 lattice+", hand=FIVE).run(1)
    assert wall.can("back") and not wall.can("take")
    shot = At("zero 0 desk+", hand=FIVE).run(1, "take")
    assert shot.cards() == 4 and shot.can("back") and shot.can("open")
    alarm = At(f"zero 0 {KEY['The Low Alarm']}+", hand=FIVE).run(1, "take")
    assert alarm.cards() == 5 and alarm.s.cells[1].heat == 1
    alarm.do("back").run(1, "take")
    assert alarm.s.cells[1].heat == 2 and alarm.s.money[GUARDS] == 20 and alarm.s.acts == 1
    assert [c.name for c in SERVED if "opens again" in c.text] == ["The Black Vault"]
    assert [c.name for c in SERVED if "hold like walls" in c.text] == ["The Reality Anchors"] and [c.name for c in SERVED if "no turning back" in c.text] == ["The Blindfold Theater"]
    wrecked = At("zero 0 lattice+", hand=FIVE, crew="sato").run(1, ("break", "sato"))
    assert not wrecked.s.cells[1].doors and wrecked.s.money[GUARDS] == 20


@plays("scp", "How do I see how hot a card is?", "Can I see what was burned?", "How many cells are there?", "Is there a limit for crew, gear and posts?")
def test_what_lies_open_and_how_much_there_is_room_for():
    at = At("zero 3", hand=FIVE, crew="kane sato sato sato sato sato sato sato", posts="vela", gone="sato")
    for seat in SEATS:
        shown = GAME.board(Game(at.s), seat)
        assert "'heat': 3" in repr(shown) and "Chief Sato" in repr(shown)
    assert (C.CELLS, C.DOORS_EACH) == (4, 3)
    many = At(hand="sato", crew="sato " * 9)
    assert many.can("play", many.ids["sato"][-1])


@plays("scp", "How much heat does a monster need?", "Is a monster worth the same to both sides?")
def test_what_a_monster_needs_and_is_worth():
    needs = {worth: {c.need for c in SERVED if c.kind == MONSTER and c.worth == worth} for worth in (1, 2, 3, 4)}
    assert needs == {1: {1, 2}, 2: {3}, 3: {4, 5}, 4: {5}}
    assert [c.name for c in SERVED if c.kind == MONSTER and "its new owner" in c.text] == ["The Paperclip Colony"]
    for side in (GUARDS, THIEVES):
        for c in SERVED:
            if c.kind == MONSTER:
                at = At()
                at.s.score_up(side, at.make(c.key)[0])
                assert at.s.score[side] == c.worth, c.name


@plays("scp", "How do I stop the guards from locking up a monster?", "How do I steal a monster?")
def test_a_monster_goes_to_whoever_is_first():
    at = At(f"{KEY['Red Room Static']} 3", hand=f"{FIVE} {KEY['The Cold Trail']}")
    assert any(m[0] == "play" and m[1] == at.id(KEY["The Cold Trail"]) for m in at.s.moves())
    at.run(1)
    assert at.points == 2
    guards = At(f"{KEY['Red Room Static']} 3", guards=True, old=1)
    assert guards.can("lock", 1)
