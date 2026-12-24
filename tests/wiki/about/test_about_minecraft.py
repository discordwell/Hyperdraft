"""What the wiki of Minecraft says of cards in the middle of a match (`src/wiki/about/minecraft.py`), played on the core."""
from __future__ import annotations

import re
from collections import Counter

import pytest

from src.cards.minecraft.world import DECKS
from src.engine import minecraft_core as C
from src.engine.minecraft_core import BLOCK, BUILDING, CAVE, EVENT, FOLK, FOREST, HEALTH, HILLS, MONSTER
from src.wiki import about
from src.wiki.about.minecraft import AIMED, BEGINS, CALLED, DECK_CARDS, DIGS, ENDS, FLIES, KILLS, MOBS, ONCE, PLANS, REACH, RULES, SERVED, SPARED, SUM, trips
from tests.wiki.about.played import PLAYED, asked_out_of_turn, plays

SAID = {(a.card, a.ask): a.answer for a in about.read("minecraft")}
NAMES = {c.name for c in SERVED} | {"Bed"}
ME, FOE = 0, 1


class At:
    """My turn, by day or by night, with these about: "Zombie lane0", or "Wall sq1" in its owner's base, or "Creeper foe4" in the
    other one. I can pay for anything."""

    def __init__(self, *mine: str, theirs: tuple[str, ...] = (), hand: str = "", night: bool = False, torches: tuple[int, ...] = (), last: bool = False, bare: bool = False):
        w = self.w = C.new_world((DECKS["builder"], DECKS["raider"]), 3)
        w.turn, w.me = (4 if night else 8) + (2 if last else 0), ME
        for seat in w.seats:
            seat.hand, seat.mats = [], [20] * 5
        if bare:
            w.seats[ME].mats = [0] * 5
        for lane in torches:
            w.torch[lane] = True
        self.mine, self.theirs = [self.stand(ME, x) for x in mine], [self.stand(FOE, x) for x in theirs]
        for name in filter(None, hand.split(", ") if hand not in C.CARDS else [hand]):
            self.hold(ME, name)

    def stand(self, seat: int, what: str) -> C.Piece:
        """In play since the turn before, and what it does as it comes left out."""
        name, place = what.rsplit(" ", 1)
        w = self.w
        w.tokens += 1
        m = C.Piece(f"t{w.tokens}", C.card(name), seat)
        w.names = {**w.names, m.id: name}
        if place.startswith("lane"):
            m.lane = int(place[4:])
        else:
            m.sq = int(place[-1])
            w.grid[1 - seat if place.startswith("foe") else seat][m.sq] = m.id
        m.fresh = False
        w.pieces[m.id] = m
        return m

    def hold(self, seat: int, name: str) -> None:
        cid = f"h{len(self.w.names)}"
        self.w.names = {**self.w.names, cid: name}
        self.w.seats[seat].hand.append(cid)

    def id(self, name: str) -> str:
        return next(x for x in self.w.seats[self.w.me].hand if self.w.names[x] == name)

    def places(self, name: str) -> set:
        """Where a card in the hand of the side to move can go, or what it can be aimed at."""
        cid = self.id(name)
        return {a[2] for a in C.legal(self.w, every=True) if a[:2] == ("play", cid)}

    def do(self, *acts: tuple) -> "At":
        for act in acts:
            assert act in C.legal(self.w, every=True), (act, C.legal(self.w))
            C.apply(self.w, act)
        return self

    def play(self, name: str, where: C.Piece | str | None = None, choose: C.Piece | str | None = None) -> C.Piece | None:
        cid = self.id(name)
        self.do(("play", cid, where.id if isinstance(where, C.Piece) else where))
        if choose is not None:
            self.do(("choose", choose.id if isinstance(choose, C.Piece) else choose))
        return self.w.pieces.get(cid)

    def strike(self, m: C.Piece, target: C.Piece | str) -> "At":
        return self.do(("strike", m.id, target.id if isinstance(target, C.Piece) else target))

    def hit(self, lane: int, target: C.Piece | str) -> "At":
        return self.do(("hit", lane, target.id if isinstance(target, C.Piece) else target))

    def mine_(self, lane: int) -> "At":
        return self.do(("mine", lane))

    def end(self, n: int = 1) -> "At":
        for _ in range(n):
            self.do(("end",))
        return self

    def aims(self, m: C.Piece) -> set[str]:
        return {a[2] for a in C.legal(self.w) if a[:2] == ("strike", m.id)}

    def hits(self, lane: int) -> set[str]:
        return {a[2] for a in C.legal(self.w) if a[:2] == ("hit", lane)}

    def fork(self) -> "At":
        """The same place once more, to try something else in it: ``w.pieces`` are its own."""
        at = object.__new__(At)
        at.w, at.mine, at.theirs = self.w.copy(), self.mine, self.theirs
        return at

    def copy_end(self) -> "At":
        return self.fork().end()

    def lanes_for(self, name: str) -> set[str]:
        """Where the side to move could bring this card."""
        return set(C.places(self.w, self.w.me, C.card(name)))

    def there(self, m: C.Piece) -> bool:
        return m.id in self.w.pieces

    def hp(self, seat: int) -> int:
        return self.w.seats[seat].hp

    def oil(self, seat: int) -> int:
        return self.w.seats[seat].oil

    def mats(self, seat: int = ME) -> list[int]:
        return list(self.w.seats[seat].mats)

    def bed(self, seat: int) -> C.Piece | None:
        return C.bed(self.w, seat)

    def named(self, seat: int, name: str) -> list[C.Piece]:
        return [p for p in self.w.pieces.values() if p.owner == seat and p.card.name == name]


# ------------------------------------------------------------------ what is made for every card of the decks
def test_every_question_stands_once_and_names_real_cards():
    rows = about.read("minecraft")
    assert len({(a.card, a.ask) for a in rows}) == len(rows)
    assert NAMES - {"Bed"} == {a.card for a in rows if not a.card.startswith("#")}
    for a in rows:
        assert set(re.findall(r"\[([^\]]+)\]", a.answer)) <= NAMES, a.ask


@pytest.mark.parametrize("card", [c for c in MOBS if not c.token], ids=lambda c: c.name)
def test_where_a_mob_can_come_and_when_it_acts(card):
    said = SAID[card.name, f"What does {card.name} do, and where can it come?"]
    lanes = lambda at: {x for x in at.places(card.name) if x.startswith("lane")}
    day, night, lit = At(hand=card.name), At(hand=card.name, night=True), At(hand=card.name, night=True, torches=(0, 2))
    if "both" in card.keys:
        assert lanes(day) == lanes(night) == {"lane0", "lane1", "lane2"} and "only into" not in said
    elif card.kind == FOLK:
        assert (lanes(day), lanes(night), lanes(lit)) == ({"lane0", "lane1"}, set(), {"lane0", "lane2"}) and "only into a lit lane" in said
    else:
        assert (lanes(day), lanes(night), lanes(lit)) == ({"lane2"}, {"lane0", "lane1", "lane2"}, {"lane1"}) and "only into a dark lane" in said
    inside = {x for x in night.places(card.name) if x.startswith("foe")}
    assert bool(inside) == (card.kind == MONSTER) == ("square of their base" in said) and not any(x.startswith("foe") for x in day.places(card.name))
    at = At("Wall sq0", hand=card.name, torches=() if card.kind == MONSTER else (2,))
    m = at.play(card.name, "lane2")
    if at.w.ask:
        at.do(C.legal(at.w)[0])
    quick = bool(at.aims(m)) or C.can_work(at.w, m) and not m.fresh
    assert quick == ("May act the turn it comes" in said or "may act the turn it comes" in said) != ("from your next turn on" in said)
    assert at.there(m) and not m.tired


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind in (BLOCK, BUILDING)], ids=lambda c: c.name)
def test_where_a_building_goes(card):
    said = SAID[card.name, f"What does {card.name} do, and where can I build it?"]
    assert "any empty square of your base" in said and f"{card.hp} health" in said
    at = At("Steve's Helper lane0", hand="" if card.token else card.name)
    free = {f"sq{n}" for n in range(9)} - {"sq7"}
    if card.token:
        recipe = card.name.lower()
        assert {a[2] for a in C.legal(at.w) if a[:2] == ("craft", recipe)} == free | ({"lane0", "lane1", "lane2"} if recipe == "torch" else set())
    else:
        assert at.places(card.name) == free


@pytest.mark.parametrize("name", [c.name for c in SERVED if c.kind == C.GEAR])
def test_gear_is_worn_until_another_comes_or_the_bed(name):
    said = next(v for (c, q), v in SAID.items() if c == name and q == f"What does {name} do?")
    slot = C.SLOTS.index(C.card(name).slot)
    at = At()
    if name == "Iron Sword":
        at.do(("craft", "sword", None))
    else:
        at.hold(ME, name)
        at.play(name)
    assert at.w.names[at.w.seats[ME].gear[slot]] == name and f"your {C.card(name).slot}" in said
    at.w.seats[ME].hp = 0
    C._settle(at.w)
    assert at.w.seats[ME].gear == [None] * 3 and at.hp(ME) == HEALTH and at.bed(ME) is None


def test_what_an_event_needs():
    """The half sentences of `NEEDS`, each on the core."""
    at = At("Zombie lane0", theirs=("Zombie lane0", "Zombie lane1", "Zombie foe4", "Wall sq0", "Torch sq1", "Iron Door sq2", "Chest sq3"),
            hand="Village Reinforcements, Explore Map, Strip Mine, Find Diamonds, Creeper Ambush, TNT Blast, Disfigure, Putrefy, Glistening Oil, Fog Roll, Drag to the Dark, Goatman's Hex")
    mine, (foe, other, inside, wall, torch, door, chest) = at.mine[0], at.theirs
    foe.hp = inside.hp = 1
    bed = at.bed(FOE).id
    assert at.places("Village Reinforcements") == {"lane0", "lane1"}
    at.w.seats[ME].depth[HILLS] = C.DEEPEST
    at.mine_(CAVE)
    assert at.places("Explore Map") == {"lane0", "lane2"} and at.places("Find Diamonds") == {"lane0", "lane1", "lane2"}
    assert at.places("Creeper Ambush") == {"foe4", "foe5", "foe6", "foe8"}
    assert at.places("TNT Blast") == {foe.id, other.id, inside.id, wall.id, torch.id, door.id, chest.id, bed}
    assert at.places("Putrefy") == {foe.id, other.id, inside.id, chest.id, bed}
    assert at.places("Disfigure") == {mine.id, foe.id, other.id, inside.id}
    assert at.places("Glistening Oil") == {foe.id}
    assert at.places("Drag to the Dark") == set()
    dark = At(theirs=("Zombie lane0", "Zombie foe4"), hand="Drag to the Dark, Goatman's Hex", night=True)
    assert dark.places("Drag to the Dark") == {m.id for m in dark.theirs}
    dark.play("Goatman's Hex")
    assert [m.hp for m in dark.theirs] == [1, 1]
    full = At(*["Zombie lane0"] * 4, theirs=("Lost Soul lane0",), hand="Glistening Oil")
    assert not full.places("Glistening Oil")


@pytest.mark.parametrize("card", DECK_CARDS, ids=lambda c: c.name)
def test_the_trips_that_pay_for_a_card(card):
    """Mined on the core, and no fewer would do."""
    said, lanes = SAID[card.name, f"What do I need for {card.name}?"], trips(card.cost)
    at = At(bare=True, hand=card.name)
    for k, lane in enumerate(lanes):
        assert not C.affords(at.w.seats[ME], card.cost), "one trip less is not enough"
        at.mine_(lane)
        if k + 1 < len(lanes):
            at.end(2)
    assert C.affords(at.w.seats[ME], card.cost)
    assert all((f"the {name} " in said.partition("nothing yet: ")[2]) == (n in lanes) for n, name in enumerate(C.LANES))
    first = C.new_world((DECKS["builder"], DECKS["raider"]), 1)
    assert C.affords(first.seats[0], card.cost) == ("in your first turn" in said)


@pytest.mark.parametrize("card", [c for c in MOBS if not c.token or c.name == "Hidden Creeper"], ids=lambda c: c.name)
def test_how_a_mob_is_got_rid_of(card):
    said = SAID[card.name, f"How do I get rid of {card.name}?"]
    blows = 0
    at = At(theirs=(f"{card.name} lane0",), torches=(0,))
    m = at.theirs[0]
    while at.there(m):
        at.w.seats[ME].gear[0], at.w.names = "sword", {**at.w.names, "sword": "Iron Sword"}
        at.w.seats[ME].hp, at.w.seats[ME].acted = HEALTH, False
        at.hit(0, m)
        blows += 1
    assert {1: "at once", 2: "in two turns", 3: "in three turns"}[blows] in said
    assert at.oil(ME) == ("leaves you 1 oil" in said)
    for name in KILLS:
        for night in (False, True):
            shot = At(theirs=(f"{card.name} lane2",), hand=name, night=night)
            kills = shot.theirs[0].id in shot.places(name)
            if kills:
                shot.play(name, shot.theirs[0])
                kills = not shot.there(shot.theirs[0])
            assert kills == (f"[{name}]" in said), name
    assert ("hits back for at least" in said) == bool(card.own) and (SPARED.get(card.name) or "One card does it") in said


# ------------------------------------------------------------------ the written rules, one by one
@plays("minecraft", "Does a mob that has struck still guard?", "Can a mob step and then strike?", "What does Iron Golem stop?", "What gets past a guard?", "Which mobs can guard against one that flies?", "Do walls stop a mob that flies?", "Who can stop Phyrexian Crusader?")
def test_guards():
    at = At("Iron Golem lane0", theirs=("Zombie lane0", "Zombie lane2"))
    golem, (near, far) = at.mine[0], at.theirs
    assert at.copy_end().aims(far) == {golem.id}
    at.strike(golem, near).end()
    assert "base" in at.aims(far)
    for name in (c.name for c in MOBS):
        step = At(f"{name} lane2", "Wall sq0")
        step.do(("step", step.mine[0].id, HILLS))
        lit = bool(step.aims(step.mine[0]))
        dark = At(f"{name} lane2", night=True)
        dark.do(("step", dark.mine[0].id, HILLS))
        assert (lit, bool(dark.aims(dark.mine[0]))) == {"Spider": (True, True), "Shadow Crawler": (False, True)}.get(name, (False, False))
        assert C.can_guard(step.mine[0], frozenset()) and not C.can_work(step.w, step.mine[0])
    for lane in range(3):
        for night in (False, True):
            passes = set()
            for name in (c.name for c in MOBS):
                on = At(f"{name} lane{lane}", theirs=("Iron Golem lane1",), night=night, torches=() if night else (2,))
                if "base" in on.aims(on.mine[0]):
                    passes.add(name)
            assert passes == {*FLIES, "Phyrexian Crusader", *(["Shadow Crawler"] if night else [])}
    for name in FLIES:
        assert {g.name for g in MOBS if C.can_guard(C.Piece("x", g, FOE), C.card(name).keys)} == set(REACH)
        wall = At(f"{name} lane1", theirs=("Wall sq1",))
        wall.strike(wall.mine[0], "base")
        assert wall.theirs[0].hp < 4 or not wall.there(wall.theirs[0])
    for guard in MOBS:
        assert C.can_guard(C.Piece("x", guard, FOE), C.card("Phyrexian Crusader").keys) == (guard.kind == MONSTER)
    cross = At("Snow Golem lane0", "Village Watchtower sq3", theirs=("Phyrexian Crusader lane0",), hand="Goatman's Hex")
    crusader = cross.theirs[0]
    assert crusader.id in cross.aims(cross.mine[0]) and crusader.id in cross.hits(0)
    cross.play("Goatman's Hex")
    assert crusader.hp == 2
    cross.end()
    assert not cross.there(crusader)


@plays("minecraft", "Can my worker and I both mine the forest?", "Why does my worker always bring the same?", "What is the quickest way to diamonds?", "Why can't my worker mine?", "Do buildings work in the turn I build them?", "Do I lose my materials at the end of the turn?", "Is it dangerous to mine in the cave?")
def test_mining():
    at = At("Steve's Helper lane0", "Steve's Helper lane0", hand="Explore Map, Find Diamonds")
    a, b = at.mine
    at.do(("work", a.id))
    assert ("mine", FOREST) not in C.legal(at.w) and ("work", b.id) not in C.legal(at.w)
    assert at.w.seats[ME].depth == [1, 1, 1]
    at.play("Explore Map", "lane0")
    assert at.w.seats[ME].depth[FOREST] == 2
    had = at.mats()[4]
    at.play("Find Diamonds", "lane2")
    assert at.mats()[4] == had + 1
    at.mine_(CAVE)
    assert at.mats()[4] == had + 2
    idle = At("Steve's Helper lane0", "Steve's Helper lane1", "Steve's Helper lane2", hand="Steve's Helper", torches=(1,))
    work = lambda: {a[1] for a in C.legal(idle.w) if a[0] == "work"}
    new = idle.play("Steve's Helper", "lane1")
    assert work() == {idle.mine[0].id, idle.mine[1].id} and new.id not in work()
    idle.do(("step", idle.mine[1].id, 0))
    assert work() == {idle.mine[0].id}
    idle.do(("craft", "torch", "lane2"))
    assert idle.mine[2].id in work()
    for name, works in (("Chest", 2), ("Farm Plot", 2), ("Phyrexian Arena", 2), ("Village Watchtower", 1), ("Monster Spawner", 1), ("Furnace", 0), ("Beacon", 0), ("Crafting Table", 0), ("Enchanting Table", 0), ("Mycosynth Garden", 0)):
        c = C.card(name)
        assert works == (2 if c.turn_begins else 1 if c.turn_ends else 0) and (c.name in BEGINS, c.name in ENDS) == (works == 2, works == 1)
    kept = at.mats()
    assert at.end(2).mats() == kept
    slow = At()
    trips_ = []
    for _ in range(4):
        had = slow.mats()[4]
        slow.mine_(CAVE)
        trips_.append(slow.mats()[4] - had)
        slow.end(2)
    assert trips_ == [0, 0, 1, 1]
    out = At("Wall sq2", "Iron Door sq5", theirs=("Zombie lane2",))
    out.mine_(CAVE).end()
    assert "you" in out.aims(out.theirs[0]) and "lane2" in out.lanes_for("Zombie")
    out.strike(out.theirs[0], "you")
    assert out.hp(ME) == HEALTH - 2


@plays("minecraft", "My strike was bigger than the mob. Where does the rest go?", "I hit the player and their health did not move. Why?", "What gets past walls?", "What is a Wall good for?", "What gets past Iron Door?", "What does Spider climb over?", "Does anything get past Phyrexian Walker?")
def test_what_stops_a_strike():
    for guard, wall, left in (("Zombie", 4 - 3, HEALTH), ("Phyrexian Walker", 4, HEALTH)):
        at = At("Wither lane0", theirs=(f"{guard} lane0", "Wall sq0"))
        at.mine[0].atk = 6
        at.strike(at.mine[0], at.theirs[0])
        assert (at.theirs[1].hp, at.hp(FOE)) == (wall, left) and not at.there(at.theirs[0])
    through = At("Iron Golem lane0", theirs=("Lost Soul lane0",))
    assert through.strike(through.mine[0], through.theirs[0]).hp(FOE) == HEALTH - 4
    worn = At("Zombie lane0")
    worn.w.seats[FOE].gear[1], worn.w.names = "armor", {**worn.w.names, "armor": "Diamond Armor"}
    assert worn.strike(worn.mine[0], "base").hp(FOE) == HEALTH
    for name in (c.name for c in MOBS if c.atk):
        for block in ("Wall", "Iron Door", "Torch"):
            at = At(f"{name} lane0", theirs=(f"{block} sq0",))
            at.mine[0].atk = 9
            at.strike(at.mine[0], "base")
            passed, stands = HEALTH - at.hp(FOE), at.there(at.theirs[0])
            if block == "Iron Door":
                assert not passed
            elif name in DIGS:
                assert passed >= 9 and not stands
            elif name == "Spider":
                assert passed >= 9 and stands
            else:
                assert HEALTH > passed >= 9 - C.card(block).hp and not stands
    over = At("Spider lane0", theirs=("Wall sq0", "Chest sq3"))
    over.strike(over.mine[0], "base")
    assert over.theirs[0].hp == 4 and over.theirs[1].hp == 1
    night = At(theirs=("Wall sq0",), hand="Zombie", night=True)
    assert "foe0" not in night.places("Zombie") and "foe3" in night.places("Zombie")
    assert C.power(night.w, night.theirs[0]) == 0
    door = At(theirs=("Iron Door sq0",), hand="TNT Blast, Ender Dragon, Enderman")
    copy = door.fork()
    copy.play("TNT Blast", copy.w.pieces[door.theirs[0].id])
    assert not copy.there(door.theirs[0])
    copy = door.fork()
    copy.play("Ender Dragon", "lane0")
    assert not copy.there(door.theirs[0])


@plays("minecraft", "How do I put a torch out?", "Does a torch in the cave keep monsters out?", "Does Beacon keep monsters out of the lanes?", "Can Village Reinforcements come into a dark lane?", "Does Fog Roll turn off my torches?", "Do Zombies burn in the fog?", "Which mobs stand in the dark?", "What does Herobrine put out?", "Which torch does Lost Soul put out?")
def test_light():
    at = At("Steve's Helper lane0", theirs=("Phyrexian Walker lane0", "Torch sq1"), torches=(0, 2), hand="Lost Soul, Zombie")
    assert "torch" not in at.hits(0) and "torch" in at.hits(2)
    assert at.places("Zombie") == set()
    at.fork().hit(2, "torch")
    at.play("Lost Soul", "lane2")
    assert at.w.torch == [True, False, False] and at.places("Zombie") == {"lane2"}
    assert At(theirs=("Torch sq1",)).hit(HILLS, "base").w.grid[FOE][1] is None
    stays = At(theirs=("Zombie lane2",), torches=(2,))
    stays.end(2)
    assert stays.there(stays.theirs[0])
    soul = At("Lost Soul lane0", theirs=("Zombie lane0",))
    soul.strike(soul.mine[0], soul.theirs[0])
    assert not soul.there(soul.mine[0]) and len(soul.w.seats[ME].hand) == 1

    beacon = At("Beacon sq4", "Steve's Helper lane2", hand="Steve's Helper, Village Reinforcements", night=True)
    assert {"lane0", "lane1", "lane2"} <= beacon.places("Steve's Helper") and beacon.places("Village Reinforcements") == set()
    assert C.can_work(beacon.w, beacon.mine[1]) and not C.piece_lit(beacon.w, beacon.mine[1])
    beacon.end()
    beacon.hold(FOE, "Zombie")
    assert beacon.places("Zombie") == {"lane0", "lane1", "lane2", "foe0", "foe2", "foe6", "foe8"}
    tight = At(*["Steve's Helper lane0"] * 3, hand="Village Reinforcements")
    tight.play("Village Reinforcements", "lane0")
    assert len(tight.named(ME, "Village Guard")) == 1

    fog = At("Torch sq1", theirs=("Torch sq4", "Zombie lane0", "Zombie lane0"), torches=(0, 2), hand="Fog Roll, Zombie, Drag to the Dark")
    assert not fog.places("Drag to the Dark")
    fog.play("Fog Roll")
    assert {"lane0", "lane1", "lane2", "foe0", "foe5"} <= fog.places("Zombie") and len(fog.places("Drag to the Dark")) == 2
    fog.end()
    assert not C.lane_lit(fog.w, 0)
    fog.end()
    assert C.lane_lit(fog.w, 0) and C.lane_lit(fog.w, 2) and fog.w.torch == [True, False, True]
    morning = At(theirs=("Zombie lane0",), night=True, last=True)
    clear = morning.fork().end(2)
    assert not clear.there(morning.theirs[0])
    morning.end()
    morning.hold(FOE, "Fog Roll")
    morning.play("Fog Roll")
    assert morning.end().there(morning.theirs[0])
    day = At(theirs=("Zombie lane0", "Zombie lane2", "Zombie foe4"), hand="Drag to the Dark")
    assert day.places("Drag to the Dark") == {day.theirs[1].id}
    night = At("Torch sq1", theirs=("Zombie lane0", "Zombie lane2", "Zombie foe4", "Zombie foe8"), torches=(2,), hand="Drag to the Dark", night=True)
    assert night.places("Drag to the Dark") == {night.theirs[0].id, night.theirs[3].id}
    hero = At("Torch sq0", "Furnace sq1", theirs=("Beacon sq4", "Torch sq1", "Chest sq0"), torches=(0, 1), hand="Herobrine", night=True)
    hero.play("Herobrine", "lane2")
    assert hero.w.torch == [False] * 3 and [hero.there(p) for p in (*hero.mine, *hero.theirs)] == [False, False, False, False, True]
    assert ("craft", "torch", "lane0") in C.legal(hero.w)


@plays("minecraft", "Do my guards protect me from a monster in my base?", "Do I keep my sword when I wake in the Bed?", "Can I get rid of oil?")
def test_base_bed_and_oil():
    at = At("Iron Golem lane1", "Wall sq1", theirs=("Zombie foe4", "Zombie foe0"))
    golem, inside = at.mine[0], at.theirs[0]
    assert inside.id in at.aims(golem) and at.theirs[1].id not in at.aims(golem) and inside.id in at.hits(1)
    at.end()
    assert at.aims(inside) == {"you", at.mine[1].id, at.bed(ME).id}
    wakes = At("Zombie lane0", hand="Chest")
    wakes.do(("craft", "sword", None))
    had, w = wakes.mats(), wakes.w
    w.seats[ME].hp = 0
    C._settle(w)
    assert (wakes.hp(ME), wakes.bed(ME), w.seats[ME].gear) == (HEALTH, None, [None] * 3) and wakes.mats() == had and wakes.there(wakes.mine[0]) and len(w.seats[ME].hand) == 1
    lost = At()
    lost.w.seats[FOE].oil = C.OIL
    C._settle(lost.w)
    assert lost.w.over == ME and lost.bed(FOE)
    for card in SERVED:  # nobody takes oil off again
        assert not re.search(r"(remove|lose|less|takes?) \d* ?oil", card.text)


@plays("minecraft", "Does the torch of Alex's Scout stay?", "Where does the Wall of Villager Mason go?", "Does Panda Forager heal me when a worker mines the forest?", "Which gear does Allay Courier bring?", "Which mobs count for Wolf Pack?", "How long does Snow Golem hold a mob?")
def test_the_village():
    at = At("Crafting Table sq0", hand="Alex's Scout, Villager Mason", night=True)
    scout = at.play("Alex's Scout", "lane2")
    assert at.w.torch[CAVE]
    at.do(("work", scout.id))
    C.destroy(at.w, scout)
    assert at.w.torch[CAVE]
    at.play("Villager Mason", "lane2", choose="sq8")
    assert at.w.pieces[at.w.grid[ME][8]].hp == 4
    at.do(("craft", "wall", "sq6"))
    assert at.w.pieces[at.w.grid[ME][6]].hp == 6
    panda = At("Panda Forager lane1", "Steve's Helper lane0")
    panda.w.seats[ME].hp = 10
    panda.do(("work", panda.mine[1].id))
    assert panda.hp(ME) == 11
    for gear in (True, False):
        allay = At(hand="Allay Courier")
        w = allay.w
        w.names = {**w.names, "g1": "Diamond Armor", "g2": "Iron Pickaxe", "g0": "Chest"}
        w.seats[ME].library = ("g0", "g1", "g2") if gear else ("g0",)
        allay.play("Allay Courier", "lane0")
        assert w.seats[ME].hand == (["g1"] if gear else [])
    pack = At("Steve's Helper lane0", "Steve's Helper lane1", hand="Wolf Pack, Village Reinforcements")
    pack.do(("work", pack.mine[0].id))
    wolf = pack.play("Wolf Pack", "lane0")
    assert C.power(pack.w, wolf) == 3
    pack.play("Village Reinforcements", "lane0")
    assert pack.strike(wolf, "base").hp(FOE) == HEALTH - 5
    snow = At("Snow Golem lane0", theirs=("Iron Golem lane0", "Zombie lane0"))
    golem, big = snow.mine[0], snow.theirs[0]
    golem.hp = 20
    snow.strike(golem, big)
    assert big.tired
    snow.end()
    assert big.tired
    snow.end()
    assert big.tired and not C.can_guard(big, frozenset())
    snow.end()
    assert not big.tired
    snow.strike(snow.theirs[1], golem)
    snow.end()
    assert not snow.theirs[1].frozen


@plays("minecraft", "Do my old Walls get stronger from Crafting Table?", "When does Furnace give iron?", "Does Farm Plot heal my Bed and my walls?", "Whom does Village Watchtower hit?", "How hard do I strike with Enchanting Table?", "Where does Monster Spawner bring its Zombie Child?")
def test_the_buildings():
    at = At("Wall sq0", hand="Crafting Table")
    at.do(("craft", "sword", None))
    assert C.fist(at.w, ME) == 3
    table = at.play("Crafting Table", "sq3")
    at.do(("craft", "wall", "sq1"))
    new = at.w.pieces[at.w.grid[ME][1]]
    assert (at.mine[0].hp, new.hp, C.fist(at.w, ME)) == (4, 6, 5)
    C.destroy(at.w, table)
    assert (new.hp, C.fist(at.w, ME)) == (6, 3)
    iron = At("Furnace sq0", "Steve's Helper lane0", hand="Strip Mine", bare=True)
    iron.w.seats[ME].mats[1] = 1
    iron.do(("work", iron.mine[1].id)).mine_(HILLS)
    assert iron.mats()[2] == 2 and iron.mats()[1] == 3
    had = iron.mats()[2]
    iron.play("Strip Mine")
    assert iron.mats()[2] - had == 1 + 1, "the cave's own and the furnace's"
    farm = At("Farm Plot sq0", "Wall sq1", "Iron Golem lane0", "Zombie lane2")
    for p in (farm.mine[1], farm.mine[2], farm.bed(ME)):
        p.hp -= 3
    farm.w.seats[ME].hp = 10
    farm.end(2)
    assert (farm.mine[1].hp, farm.mine[2].hp, farm.bed(ME).hp, farm.hp(ME), farm.mine[3].hp) == (1, 6, 3, 12, 3)
    tower = At(theirs=("The Man from the Fog lane2", "Phyrexian Crusader lane2", "Zombie foe8", "Zombie lane1"), hand="Village Watchtower")
    tower.play("Village Watchtower", "sq2")
    tower.end()
    assert [m.hp for m in tower.theirs] == [1, 1, 1, 3] and tower.hp(FOE) == HEALTH
    hits = []
    for weapon in (None, "Iron Sword", "Diamond Sword"):
        e = At("Enchanting Table sq0", theirs=("Iron Golem lane0", "Iron Golem lane0"))
        if weapon:
            e.w.seats[ME].gear[0], e.w.names = "x", {**e.w.names, "x": weapon}
        hits.append(C.fist(e.w, ME))
    e.hit(0, e.theirs[0])
    assert hits == [3, 5, 8] and e.theirs[1].hp == 5
    for night, theirs, comes in ((False, (), "lane"), (True, (), 5), (True, ("Chest sq5",), 2), (True, ("Torch sq5", "Chest sq2"), "lane")):
        sp = At("Monster Spawner sq2", theirs=theirs, night=night)
        sp.end()
        child, = sp.named(ME, "Zombie Child")
        assert (child.lane == CAVE) if comes == "lane" else (child.sq == (8 if not theirs else 8))
    by_day = At("Monster Spawner sq0").end()
    assert not by_day.named(ME, "Zombie Child")


@plays("minecraft", "Can I still mine the lane after Explore Map?", "Should I mine before or after Strip Mine?", "On which lane should I play Find Diamonds?", "When does Iron Pickaxe mine?", "Whom does the sweep of Diamond Sword hit?", "What goes past Diamond Armor?", "When does Elder Guardian hit?", "Does Warden hurt my own mobs?", "What does Ender Dragon destroy?", "What happens to a mob that strikes Shulker Sentry?")
def test_the_miner():
    at = At(hand="Explore Map, Strip Mine", bare=True)
    at.w.seats[ME].mats[:2] = [1, 1]
    at.play("Explore Map", "lane0")
    at.fork().play("Strip Mine")
    after = at.fork()
    after.play("Strip Mine")
    assert not any(a[0] == "mine" for a in C.legal(after.w))
    at.mine_(FOREST)
    assert at.mats()[0] == 3 and at.w.seats[ME].depth[FOREST] == 3
    strip = At("Zombie lane0", "Steve's Helper lane1", hand="Strip Mine")
    strip.play("Strip Mine")
    assert all(m.tired for m in strip.mine) and strip.w.seats[ME].depth == [1, 1, 1]
    assert [lane for lane in range(3) if C.GROUND[lane, C.DEEPEST][4]] == [CAVE]
    pick = At(theirs=("Zombie lane0", "Zombie foe4"))
    pick.w.seats[ME].gear[2], pick.w.names = "p", {**pick.w.names, "p": "Iron Pickaxe"}
    inside, had = pick.fork(), pick.mats()
    inside.hit(1, inside.w.pieces[pick.theirs[1].id])
    assert inside.mats() == had
    pick.hit(0, pick.theirs[0])
    assert pick.mats()[0] == had[0] + 2 and pick.w.seats[ME].depth[FOREST] == 2
    sweep = At(theirs=("Zombie lane0", "Iron Golem lane0", "Zombie foe0"))
    sweep.w.seats[ME].gear[0], sweep.w.names = "d", {**sweep.w.names, "d": "Diamond Sword"}
    for m in sweep.theirs:
        m.tired = True
    sweep.hit(0, "base")
    assert [m.hp for m in sweep.theirs] == [1, 5, 3] and sweep.hp(ME) == HEALTH

    def worn(*mine: str, theirs: tuple[str, ...] = (), hand: str = "") -> At:
        a = At(*mine, theirs=theirs, hand=hand)
        for seat in (ME, FOE):
            a.w.seats[seat].gear[1] = "armor"
        a.w.names = {**a.w.names, "armor": "Diamond Armor"}
        return a
    wither = worn("Zombie lane2", hand="Wither")
    wither.play("Wither", "lane2")
    assert wither.hp(FOE) == HEALTH - 1
    assert worn("Blaze lane0").end().hp(FOE) == HEALTH and worn("Carnophage lane0").end(2).hp(ME) == HEALTH - 1
    assert worn("Sheoldred, the Whispering One lane0").end().hp(FOE) == HEALTH - 2 and worn("Phyrexian Arena sq0").end(2).hp(ME) == HEALTH - 2
    steve = worn("Compleated Steve lane0")
    assert steve.strike(steve.mine[0], "base").oil(FOE) == 0
    garden = worn("Mycosynth Garden sq0", "Zombie lane0")
    C.destroy(garden.w, garden.mine[1])
    assert garden.oil(FOE) == 1

    elder = At("Elder Guardian lane2", "Steve's Helper lane0", theirs=("Zombie lane0", "Zombie foe3", "Zombie lane1"), hand="Strip Mine")
    elder.do(("work", elder.mine[1].id))
    assert [m.hp for m in elder.theirs] == [2, 2, 3]
    elder.play("Strip Mine")
    assert [m.hp for m in elder.theirs] == [2, 2, 2]
    warden = At("Zombie lane0", "Zombie foe0", theirs=("Iron Golem lane1", "Zombie foe0", "The Man from the Fog lane2"), hand="Warden")
    warden.play("Warden", "lane2")
    assert [m.hp for m in (*warden.mine, *warden.theirs)] == [1, 3, 5, 3, 1]
    dragon = At(theirs=("Wall sq0", "Torch sq1", "Iron Door sq2", "Chest sq3"), torches=(0,), hand="Ender Dragon")
    dragon.play("Ender Dragon", "lane0")
    assert [dragon.there(p) for p in dragon.theirs] == [False, False, False, True] and dragon.bed(FOE) and dragon.w.torch[0]
    for name, home in (("Iron Golem", True), ("Village Guard", False)):
        sentry = At(f"{name} lane0", theirs=("Shulker Sentry lane0",))
        m, s = sentry.mine[0], sentry.theirs[0]
        if name == "Iron Golem":
            sentry.w.names = {**sentry.w.names, m.id: name}
            m.card = C.card(name)
        sentry.strike(m, s)
        assert sentry.there(s) == (name == "Village Guard") and not sentry.there(m) and (m.id in sentry.w.seats[ME].hand) == home
    you = At(theirs=("Shulker Sentry lane0",))
    you.hit(0, you.theirs[0])
    assert you.theirs[0].hp == 3 and you.hp(ME) == HEALTH - 2


@plays("minecraft", "Does a torch burn a Zombie?", "When does Zombie bring a Zombie Child?", "Can Skeleton Archer strike the base past a guard?", "Does Creeper blow up in the turn it comes?", "Does Creeper blow up when I destroy it?", "Does Creeper hurt my own mobs?", "Where does Phantom go at daybreak?", "What does Pillager Patrol count?")
def test_the_raid():
    for lane, torch, burns in ((0, False, True), (2, False, False), (2, True, True)):
        at = At(theirs=(f"Zombie lane{lane}",), night=True, last=True, torches=(lane,) if torch else ())
        at.end()
        assert at.there(at.theirs[0])
        assert at.end().there(at.theirs[0]) != burns
    kill = At("Zombie lane0", theirs=("Lost Soul lane0", "Lost Soul lane0"))
    kill.strike(kill.mine[0], kill.theirs[0])
    assert len(kill.named(ME, "Zombie Child")) == 1
    guard = At("Zombie lane0", theirs=("Lost Soul lane0",)).end()
    guard.strike(guard.theirs[0], guard.mine[0])
    assert not guard.named(ME, "Zombie Child") and not guard.there(guard.theirs[0])
    archer = At("Skeleton Archer lane0", theirs=("Iron Golem lane0", "Wolf Pack lane0"))
    archer.theirs[1].tired = True
    assert archer.aims(archer.mine[0]) == {m.id for m in archer.theirs}
    archer.strike(archer.mine[0], archer.theirs[0])
    assert archer.mine[0].hp == 2
    for moon in (False, True):
        c = At(hand="Blood Moon, Creeper", night=True)
        if moon:
            c.play("Blood Moon")
        creeper = c.play("Creeper", "foe4")
        assert (c.bed(FOE).id in c.aims(creeper)) == moon
        if not moon:
            c.end(2)
        c.strike(creeper, c.bed(FOE))
        assert c.bed(FOE) is None
    dead = At("Zombie lane0", "Zombie lane0", theirs=("Creeper lane0",))
    dead.hit(0, dead.theirs[0])
    assert not dead.there(dead.theirs[0]) and dead.hp(ME) == HEALTH - 6 and [m.hp for m in dead.mine] == [3, 3]
    burst = At("Creeper lane0", "Zombie lane0", theirs=("Iron Golem lane0", "Zombie lane0"))
    burst.strike(burst.mine[0], burst.theirs[0])
    assert (burst.mine[1].hp, burst.theirs[0].hp, burst.theirs[1].hp, burst.there(burst.mine[0])) == (3, 1, 1, False)
    for full in (False, True):
        ph = At(theirs=("Phantom foe4", *(["Zombie lane2"] * 4 if full else [])), night=True, last=True)
        ph.end(2)
        assert ph.there(ph.theirs[0]) and (ph.theirs[0].lane == CAVE) != full
    loot = At("Pillager Patrol foe0", "Zombie foe1", "Zombie lane0", theirs=("Wall sq2",))
    loot.w.seats[FOE].mats[1] = 25
    loot.end()
    assert loot.mats(FOE)[1] == 23


class _Ways:
    """How something of theirs goes, and whether Ravager hears of it."""
    @staticmethod
    def grown(do) -> int:
        at = At("Ravager lane0", "Iron Golem lane1", "Iron Golem lane2", theirs=("Torch sq0", "Wall sq1", "Chest sq2", "Zombie Child lane2"), torches=(2,), hand="Drag to the Dark")
        do(at)
        return at.mine[0].atk - 4


@plays("minecraft", "Does Ravager grow when a torch goes out?", "What can Enderman carry off?", "When does Blaze burn?", "Which monsters count for Wither?", "Can Hidden Creeper strike at once?", "What does TNT Blast do to a Bed?", "Is Blood Moon wasted when it is night already?", "Which monsters may act with Blood Moon?")
def test_the_raid_goes_on():
    grown = _Ways.grown
    assert grown(lambda at: at.hit(2, at.theirs[3])) == 1, "a mob"
    assert grown(lambda at: at.hit(0, "base")) == 1, "a torch in the base"
    assert grown(lambda at: (setattr(at.theirs[3], "tired", True), at.hit(2, "torch"))) == 0, "a torch in a lane"
    assert grown(lambda at: C.destroy(at.w, at.bed(FOE))) == 1
    assert grown(lambda at: C.send_home(at.w, at.theirs[3])) == 0
    assert grown(lambda at: at.end().strike(at.theirs[3], at.mine[2])) == 1, "in their turn too"
    for block in ("Wall", "Torch", "Iron Door"):
        for free in (True, False):
            e = At(*([] if free else ["Chest sq0"]), theirs=(f"{block} sq0", "Chest sq1"), hand="Enderman")
            e.theirs[0].hp = 1
            e.do(("play", e.id("Enderman"), "lane2"))
            assert {a[1] for a in C.legal(e.w)} == {e.theirs[0].id}
            e.do(C.legal(e.w)[0])
            now = e.w.pieces[e.w.grid[ME][0]]
            assert not e.there(e.theirs[0]) and (now.card.name, now.hp) == ((block, 1) if free else ("Chest", 3))
    blaze = At(theirs=("Phyrexian Walker lane2", "Wall sq2"), hand="Blaze")
    blaze.play("Blaze", "lane2")
    blaze.end()
    assert blaze.theirs[1].hp == 2
    wither = At("Zombie Child lane0", "Zombie foe0", "Steve's Helper lane0", hand="Wither", theirs=("Zombie lane0",))
    wither.play("Wither", "lane2")
    assert wither.hp(FOE) == HEALTH - 2
    for moon in (False, True):
        a = At(hand="Blood Moon, Creeper Ambush")
        if moon:
            a.play("Blood Moon")
        a.play("Creeper Ambush", "foe4")
        hidden, = a.named(ME, "Hidden Creeper")
        assert bool(a.aims(hidden)) == moon
    tnt = At(theirs=("Wall sq0", "Iron Door sq1", "Torch sq2"), hand="TNT Blast, TNT Blast, TNT Blast, TNT Blast")
    for p in (*tnt.theirs, tnt.bed(FOE)):
        tnt.play("TNT Blast", p)
    assert not any(tnt.there(p) for p in tnt.theirs) and tnt.bed(FOE).hp == 2
    late = At("Zombie lane0", hand="Blood Moon, Zombie, Zombie", night=True, last=True)
    before = late.play("Zombie", "lane1")
    late.play("Blood Moon")
    after = late.play("Zombie", "lane1")
    assert not late.aims(before) and late.aims(after) and late.aims(late.mine[0])
    assert [C.night(late.w)] + [C.night(late.end().w) for _ in range(4)] == [True, True, True, True, False]


@plays("minecraft", "How does Compleated Steve grow?", "Which mobs count for Sangromancer?", "What can strike Glissa without being destroyed?", "What does Putrefy not destroy?", "What if I have some of every material with Phyrexian Arena?", "Do my own mobs count for Mycosynth Garden?", "Why can I not take this mob with Glistening Oil?", "Do I lose health for the card of my turn with Sheoldred?", "Should I play Vorinclex before I mine?", "Which materials count for Atraxa?", "Should I destroy Compleated Villager?")
def test_the_compleated():
    steve = At("Compleated Steve lane0")
    steve.w.seats[FOE].oil = 4
    assert C.power(steve.w, steve.mine[0]) == 4 and steve.strike(steve.mine[0], "base").oil(FOE) == 8
    for seat in (ME, FOE):
        sangro = At("Sangromancer lane0", "Zombie lane1", theirs=("Zombie lane1",))
        sangro.w.seats[ME].hp = 10
        C.destroy(sangro.w, (sangro.mine[1], sangro.theirs[0])[seat])
        assert sangro.hp(ME) == 11
    for name in (c.name for c in MOBS if c.atk):
        g = At(f"{name} lane0", theirs=("Glissa, the Traitor lane0",))
        g.mine[0].hp = g.mine[0].top = 9
        if g.theirs[0].id not in g.aims(g.mine[0]):
            continue
        g.strike(g.mine[0], g.theirs[0])
        survives = g.there(g.mine[0]) or g.mine[0].id in g.w.seats[ME].hand
        assert survives == ("ranged" in C.card(name).keys or name == "Cave Dweller"), name
    you = At(theirs=("Glissa, the Traitor lane0",))
    assert you.hit(0, you.theirs[0]).hp(ME) == HEALTH - 3
    rot = At(theirs=("Wall sq0", "Torch sq1", "Iron Door sq2", "Beacon sq3"), hand="Putrefy, Putrefy")
    assert rot.places("Putrefy") == {rot.theirs[3].id, rot.bed(FOE).id}
    rot.play("Putrefy", rot.theirs[3])
    rot.play("Putrefy", rot.bed(FOE))
    assert not rot.there(rot.theirs[3]) and rot.bed(FOE).hp == 4
    for bare in (False, True):
        arena = At("Phyrexian Arena sq0", bare=bare)
        had = arena.mats()
        arena.end(2)
        assert [b - a for a, b in zip(had, arena.mats())] == [int(bare)] * 5 and arena.hp(ME) == HEALTH - 2
    garden = At("Mycosynth Garden sq0", "Zombie lane0", "Zombie lane0", theirs=("Zombie lane0",))
    C.destroy(garden.w, garden.mine[1])
    C.destroy(garden.w, garden.theirs[0])
    C.send_home(garden.w, garden.mine[2])
    assert (garden.oil(ME), garden.oil(FOE)) == (0, 2)
    slick = At(theirs=("Creeper foe4", "Iron Golem lane0", "Zombie lane1", "Phyrexian Crusader lane0"), hand="Glistening Oil")
    slick.theirs[1].hp = slick.theirs[3].hp = 2
    assert slick.places("Glistening Oil") == {slick.theirs[1].id}
    slick.play("Glistening Oil", slick.theirs[1])
    golem = slick.theirs[1]
    assert golem.owner == ME and not slick.aims(golem)
    assert slick.end(2).aims(golem)
    for chest, lost in ((False, 2), (True, 4)):
        she = At(*(["Chest sq0"] if chest else []), theirs=("Sheoldred, the Whispering One lane0",))
        assert she.end(2).hp(ME) == HEALTH - lost
    empty = At(theirs=("Sheoldred, the Whispering One lane0",))
    empty.w.seats[ME].library = ()
    assert empty.end(2).hp(ME) == HEALTH
    twice = At("Steve's Helper lane0", hand="Vorinclex, Voice of Hunger")
    twice.play("Vorinclex, Voice of Hunger", "lane2")
    had = twice.mats()
    twice.do(("work", twice.mine[0].id)).mine_(CAVE)
    assert [b - a for a, b in zip(had, twice.mats())] == [6, 0, 2, 2, 0]
    drawn = At(hand="Atraxa, Grand Unifier", bare=True)
    drawn.w.seats[ME].mats = [2, 0, 1, 3, 1]
    drawn.play("Atraxa, Grand Unifier", "lane2")
    assert drawn.mats() == [1, 0, 0, 2, 0] and len(drawn.w.seats[ME].hand) == 2
    villager = At("Compleated Villager lane2", theirs=("Zombie lane2",))
    had = villager.mats()[1]
    villager.do(("work", villager.mine[0].id))
    assert villager.mats()[1] == had + 1
    C.destroy(villager.w, villager.mine[0])
    assert villager.oil(FOE) == 1


@plays("minecraft", "Which card does Whispering Wraith take?", "What helps against Shadow Crawler?", "Where must Sleep-Stealer stand?", "What does Ratman take?", "Does Wither Skeleton weaken what strikes it?", "Why can I not strike The Man from the Fog?", "Does The Man from the Fog guard?", "Why can I not aim my card at this mob?", "When does Cave Dweller come back to my hand?", "Does Skinwalker do what the copied card does as it comes?")
def test_the_horrors():
    for wall in (False, True):
        wraith = At("Whispering Wraith lane0", theirs=("Wall sq0",) if wall else ())
        for name in ("Zombie", "Chest"):
            wraith.hold(FOE, name)
        wraith.strike(wraith.mine[0], "base")
        assert [wraith.w.names[x] for x in wraith.w.seats[FOE].hand] == (["Zombie", "Chest"] if wall else ["Zombie"])
    for torch in (False, True):
        crawl = At("Shadow Crawler lane1", theirs=("Iron Golem lane0",), night=True, torches=(0, 1, 2) if torch else ())
        assert ("base" in crawl.aims(crawl.mine[0])) != torch
        crawl.do(("step", crawl.mine[0].id, 0))
        assert bool(crawl.aims(crawl.mine[0])) != torch
    for place, lost in (("foe0", True), ("lane1", False)):
        for night in (False, True):
            steal = At(f"Sleep-Stealer {place}", night=night)
            steal.w.seats[FOE].hp = 0
            C._settle(steal.w)
            assert (steal.w.over == ME) == lost
    rat = At(hand="Ratman")
    rat.w.seats[FOE].mats = [3, 1, 3, 0, 0]
    rat.play("Ratman", "lane2")
    assert rat.mats(FOE) == [3, 1, 1, 0, 0]
    skel = At("Wither Skeleton lane0", theirs=("Iron Golem lane0",))
    skel.mine[0].hp = 9
    skel.strike(skel.mine[0], skel.theirs[0])
    assert skel.theirs[0].atk == 4
    assert skel.end().strike(skel.theirs[0], skel.mine[0]).theirs[0].atk == 4
    man = At("Zombie lane2", theirs=("The Man from the Fog lane2",), hand=", ".join([*AIMED, "Goatman's Hex"]))
    m = man.theirs[0]
    m.hp = 2
    assert all(m.id not in man.places(name) for name in AIMED) and m.id not in man.hits(2) and "base" in man.aims(man.mine[0])
    m.hp = 3
    man.do(("craft", "torch", "lane2"))
    assert m.id in man.places("TNT Blast") and man.aims(man.mine[0]) == {m.id}
    man.play("Goatman's Hex")
    assert m.hp == 2
    cross = At(theirs=("Phyrexian Crusader lane2",), hand=", ".join(AIMED))
    cross.theirs[0].hp = 1
    assert all(cross.theirs[0].id not in cross.places(name) for name in AIMED)
    for victim, home in (("Zombie", True), ("Iron Golem", False)):
        cave = At(hand="Cave Dweller", theirs=(f"{victim} lane2",))
        dweller = cave.play("Cave Dweller", "lane2")
        dweller.hp = 9
        cave.strike(dweller, cave.theirs[0])
        assert (dweller.id in cave.w.seats[ME].hand) == home and (home or dweller.hp == 4)
    for other in ("Atraxa, Grand Unifier", "Warden"):
        skin = At(hand="Skinwalker", theirs=(f"{other} lane0", "Zombie lane1", "Zombie Child lane1"))
        cid = skin.id("Skinwalker")
        skin.do(("play", cid, "lane2"))
        assert ("choose", cid) in C.legal(skin.w)
        skin.do(("choose", skin.theirs[0].id))
        copy = skin.w.pieces[cid]
        assert copy.card.name == other and copy.hp == C.card(other).hp and not skin.w.seats[ME].hand and skin.theirs[1].hp == 3 and not skin.aims(copy)
        assert skin.end(2).aims(copy)


def test_two_of_a_kind():
    def counted(name: str, n: int):
        place = lambda k: f"{name} sq{(0, 3)[k]}"
        if name == "Furnace":
            at = At(*map(place, range(n)))
            had = at.mats()[2]
            return at.mine_(FOREST).mats()[2] - had
        if name == "Farm Plot":
            at = At(*map(place, range(n)))
            at.w.seats[ME].hp = 10
            return at.end(2).hp(ME)
        if name == "Chest":
            return len(At(*map(place, range(n))).end(2).w.seats[ME].hand)
        if name == "Beacon":
            at = At("Steve's Helper lane0", *map(place, range(n)))
            return C.power(at.w, at.mine[0])
        if name == "Village Watchtower":
            at = At(*map(place, range(n)), theirs=("Iron Golem lane0",))
            at.end()
            return -at.theirs[0].hp
        if name == "Monster Spawner":
            return len(At(*[f"{name} sq{(2, 5)[k]}" for k in range(n)]).end().named(ME, "Zombie Child"))
        if name == "Elder Guardian":
            at = At(*[f"{name} lane1"] * n, theirs=("Iron Golem lane0",))
            return -at.mine_(FOREST).theirs[0].hp
        if name == "Panda Forager":
            at = At(*[f"{name} lane1"] * n)
            at.w.seats[ME].hp = 10
            return at.mine_(FOREST).hp(ME)
        if name == "Pillager Patrol":
            at = At(*[f"{name} foe{k}" for k in range(n)], "Zombie foe5")
            return -sum(at.end().mats(FOE))
        if name in ("Sangromancer", "Ravager", "Mycosynth Garden"):
            at = At(*[f"{name} {'lane1' if name != 'Mycosynth Garden' else f'sq{k}'}" for k in range(n)], theirs=("Zombie lane0",))
            at.w.seats[ME].hp = 10
            C.destroy(at.w, at.theirs[0])
            return at.hp(ME) + at.oil(FOE) + sum(C.power(at.w, m) - 4 for m in at.named(ME, "Ravager"))
        if name == "Crafting Table":
            return C.forged(At(*map(place, range(n))).w, ME)
        if name == "Enchanting Table":
            return C.fist(At(*map(place, range(n))).w, ME)
        if name == "Vorinclex, Voice of Hunger":
            at = At(*[f"{name} lane2"] * n)
            had = at.mats()[0]
            return at.mine_(FOREST).mats()[0] - had
        if name == "Sleep-Stealer":
            at = At(*[f"{name} foe{k}" for k in range(n)])
            at.w.seats[FOE].hp = 0
            C._settle(at.w)
            return at.w.over
        raise AssertionError(name)

    assert all(counted(name, 2) > counted(name, 1) for name in SUM)
    assert all(counted(name, 2) == counted(name, 1) for name in ONCE)


@plays("minecraft", "Can I do something in their turn?", "How many cards do I draw each turn?", "Can I swap cards at the start?", "How many copies of a card are in a deck?", "Where do used cards go?")
def test_what_a_turn_brings():
    assert asked_out_of_turn("minecraft") == set()
    w = C.new_world((DECKS["builder"], DECKS["raider"]), 3)
    at = object.__new__(At)
    at.w = w
    assert [len(s.hand) for s in w.seats] == [5, 5] and {a[0] for a in C.legal(w)} <= {"play", "mine", "hit", "craft", "end"}, "the first turn is on at once"
    at.end()
    assert len(w.seats[1].hand) == 6, "the second player draws in the first turn"
    at.end()
    assert len(w.seats[0].hand) == 6
    counts = [Counter(cards) for cards in DECKS.values()]
    assert {sum(c.values()) for c in counts} == {30} and max(max(c.values()) for c in counts) == 3
    at = At("Zombie lane1", theirs=("Warden lane1",), hand="Explore Map")
    at.play("Explore Map", sorted(at.places("Explore Map"))[0])
    at.strike(at.mine[0], at.theirs[0])
    assert {at.w.names[c] for c in at.w.seats[ME].grave} == {"Explore Map", "Zombie"}


@plays("minecraft", "Can a new mob strike at once?", "Do I have to strike?", "Can I play cards after I strike?")
def test_new_mobs_and_the_order_of_a_turn():
    quick = {m.name for m in MOBS if "quick" in m.keys}
    assert {*quick, "Blood Moon"} == {"Wolf Pack", "Alex's Scout", "Cave Dweller", "Blood Moon"} == set(re.findall(r"\[([^\]]+)\]", SAID["#mobs", "Can a new mob strike at once?"]))
    at = At("Iron Golem lane1", hand="Wolf Pack, Snow Golem", torches=(0, 1, 2))
    assert ("end",) in C.legal(at.w)
    at.strike(at.mine[0], next(iter(at.aims(at.mine[0]))))
    new = [at.play(name, sorted(at.places(name))[0]) for name in ("Wolf Pack", "Snow Golem")]
    assert [bool(at.aims(m)) for m in new] == [True, False]
    at = At(hand="Blood Moon, Zombie", theirs=("Snow Golem lane0",))
    at.play("Blood Moon")
    assert at.aims(at.play("Zombie", "lane0")), "a monster played after it"


@plays("minecraft", "Can I end my turn without doing anything?", "How much health do I have?")
def test_a_turn_of_nothing():
    at = At("Iron Golem lane1", bare=True)
    at.w.seats[ME].mats = [3, 1, 0, 0, 0]
    at.end(2)
    assert at.w.seats[ME].mats == [3, 1, 0, 0, 0] and at.w.seats[ME].hp == HEALTH == 20
    at.w.seats[ME].hp = 0
    C._settle(at.w)
    assert at.w.over is None and at.w.seats[ME].hp == 20 and C.bed(at.w, ME) is None
    at.w.seats[ME].hp = 0
    C._settle(at.w)
    assert at.w.over == FOE


@plays("minecraft", "Can they hit my buildings?", "What do I lose when I wake in my Bed?", "Do I lose when my Bed breaks?", "Is a sword or armor used up?", "How much oil is too much?")
def test_the_base_the_bed_and_what_i_wear():
    at = At("Warden lane0", theirs=("Wall sq0", "Chest sq3"))
    at.strike(at.mine[0], "base")
    assert not at.there(at.theirs[0]) and at.theirs[1].hp == at.theirs[1].top - 2
    at = At("Chest sq4", "Zombie lane2", hand="Diamond Sword, Diamond Armor, Iron Pickaxe", theirs=("Warden lane0", "Warden lane0", "Warden lane0", "Warden lane0"))
    for gear in ("Diamond Sword", "Diamond Armor", "Iron Pickaxe"):
        at.play(gear)
    me = at.w.seats[ME]
    at.hit(1, "base").end()
    for m in at.theirs[:3]:
        at.strike(m, "base")
        assert all(me.gear), "worn through every hit"
    mats, me.hp = at.mats(ME), 2
    at.strike(at.theirs[3], "base")
    assert me.hp == HEALTH and not any(me.gear) and at.bed(ME) is None and at.mats(ME) == mats
    assert all(at.there(m) for m in at.mine) and at.w.over is None
    me.hp = 1
    at = at.end().end()
    at.strike(at.theirs[0], "base")
    assert at.w.over is not None
    assert C.OIL == 8


@plays("minecraft", "Does Creeper blow up when it guards?", "How far can Spider go in a turn?", "Do my monsters burn after Blood Moon?")
def test_creeper_on_guard_spider_and_the_morning_after():
    at = At("Zombie lane0", "Wolf Pack lane0", theirs=("Creeper lane0",))
    at.strike(at.mine[0], at.theirs[0])
    assert not at.there(at.theirs[0]) and not at.there(at.mine[0]) and at.mine[1].hp == at.mine[1].top
    at = At("Spider lane0")
    steps = {a for a in C.legal(at.w) if a[0] == "step"}
    assert steps == {("step", at.mine[0].id, 1)}
    at.do(*steps)
    assert "base" in at.aims(at.mine[0]) and not [a for a in C.legal(at.w) if a[0] == "step"]
    at = At("Zombie lane0", hand="Blood Moon")
    at.play("Blood Moon")
    for n in range(6):
        if not at.there(at.mine[0]):
            break

        at.end()
    assert not at.there(at.mine[0]) and n >= 2


def test_which_materials_a_deck_needs():
    for key, name in CALLED.items():
        said = SAID["#mining", f"Which materials does the {name} need?"].split(" Wood is in")[0]
        cards = [C.card(n) for n in DECKS[key]]
        want = {("diamonds" if m == "diamond" else m): sum(c.cost[i] for c in cards) for i, m in enumerate(C.MATERIALS)}
        assert (" No " in said) == (0 in want.values()) and all((m in said.split(" No ")[-1]) == (n == 0) for m, n in want.items() if " No " in said), name
        assert max(want, key=want.get) in said.split(".")[0], name


def test_every_rule_is_played():
    assert {ask for _, ask, *_ in RULES} == PLAYED["minecraft"]


def test_the_plans_name_what_the_deck_holds():
    for key, texts in PLANS.items():
        assert {n for text in texts for n in re.findall(r"\[([^\]]+)\]", text)} <= set(DECKS[key]), CALLED[key]


@plays("minecraft", "How long does a day last?", "Does a torch burn out by itself?", "Which monsters burn in the sun?", "Can monsters strike by day?")
def test_day_and_night():
    w = C.new_world((DECKS["builder"], DECKS["raider"]), 3)
    assert ["night" if C.night_at(w, t) else "day" for t in range(16)] == (["day"] * 4 + ["night"] * 4) * 2
    assert {c.name for c in SERVED if "burns" in c.keys} == {"Zombie", "Zombie Child"} and "lies back to the cave" in C.card("Phantom").text
    a = At("Torch sq4", "Zombie lane0", "Creeper lane1", night=True, last=True, torches=(0,))
    a.end(2)
    assert not C.night(a.w) and a.w.torch[0] and a.w.grid[ME][4]
    assert [m.card.name for m in a.w.pieces.values() if m.owner == ME and m.lane is not None] == ["Creeper"]
    assert any(act[0] == "strike" for act in C.legal(a.w, every=True))
    a = At(hand="Pillager Patrol")
    assert a.places("Pillager Patrol") == {"lane2"}


@plays("minecraft", "What do a torch, a wall and a sword cost?", "Which gear is there?", "Can I put a wall in a lane?", "Can I take back or move what I built?")
def test_what_is_made_and_where_it_stands():
    price = lambda **n: tuple(n.get(m, 0) for m in C.MATERIALS)
    assert {k: tuple(v) for k, v in C.RECIPES.items()} == {"torch": price(wood=1), "wall": price(stone=2), "sword": price(wood=1, iron=2)}
    assert {k: tuple(v) for k, v in C.CHEAPER.items()} == {"torch": price(wood=1), "wall": price(stone=1), "sword": price(wood=1, iron=1)}
    assert {c.name for c in SERVED if c.kind == C.GEAR} == {"Iron Sword", "Diamond Sword", "Diamond Armor", "Iron Pickaxe"}
    a = At("Wall sq0")
    walls = {act[2] for act in C.legal(a.w, every=True) if act[:2] == ("craft", "wall")}
    assert walls == {f"sq{i}" for i in range(9)} - {"sq0", "sq7"}
    assert not [act for act in C.legal(a.w, every=True) if a.mine[0].id in act]


@plays("minecraft", "Do I still wake up with a monster beside my Bed?", "Does a torch keep Creeper Ambush away?")
def test_what_comes_in_beside_the_bed():
    bed = At()
    square = next(m.sq for m in bed.w.pieces.values() if m.card.name == "Bed" and m.owner == FOE)
    for name, woken in (("Zombie", True), ("Creeper", True), ("Sleep-Stealer", False)):
        a = At(f"{name} foe{square - 1}")
        a.w.seats[FOE].hp = 0
        C._settle(a.w)
        assert (a.w.over is None) == woken and (a.w.seats[FOE].hp == HEALTH) == woken, name
    dark, lit = At(hand="Creeper Ambush"), At(hand="Creeper Ambush", theirs=("Torch sq4",))
    assert lit.places("Creeper Ambush") == dark.places("Creeper Ambush") - {place for place in dark.places("Creeper Ambush") if str(place).endswith("4")}
    assert len(lit.places("Creeper Ambush")) == 7, "every square but the Bed's and the torch's"
    lit.play("Creeper Ambush", next(iter(lit.places("Creeper Ambush"))))
    creeper = next(m for m in lit.w.pieces.values() if m.card.name == "Hidden Creeper")
    assert not [act for act in C.legal(lit.w, every=True) if act[:2] == ("strike", creeper.id)]


@plays("minecraft", "Can I sleep in my Bed?", "How much health does a Bed have?", "Where do I stand?", "Does my sword work when they strike me?")
def test_the_bed_and_where_i_stand():
    a = At("Zombie lane1", theirs=("Zombie lane0",))
    bed = next(m for m in a.w.pieces.values() if m.card.name == "Bed" and m.owner == ME)
    assert bed.card.hp == 6 and not [act for act in C.legal(a.w, every=True) if bed.id in act]
    a.mine_(0)
    assert a.w.seats[ME].out == 0
    a.end()
    foe = a.theirs[0]
    assert ("strike", foe.id, "you") in C.legal(a.w, every=True)
    before = foe.hp
    a.strike(foe, "you")
    assert foe.hp == before and a.w.seats[ME].hp < HEALTH


@plays("minecraft", "Two or three mobs of mine stand in one lane. Who guards?", "Do monsters attack each other?", "What is the difference between tired and new?", "Can a worker strike?")
def test_who_guards_and_who_is_tired():
    a = At("Zombie lane0", "Creeper lane0", "Steve's Helper lane0", theirs=("Zombie lane0", "Spider lane0", "Phantom lane1"))
    zombie, creeper, helper = a.mine
    legal = C.legal(a.w, every=True)
    assert {act[2] for act in legal if act[:2] == ("strike", zombie.id)} == {a.theirs[0].id, a.theirs[1].id}
    assert ("strike", helper.id, a.theirs[0].id) in legal and ("work", helper.id) in legal
    a.do(("work", helper.id)).end()
    assert {act[2] for act in C.legal(a.w, every=True) if act[:2] == ("strike", a.theirs[0].id)} == {zombie.id, creeper.id}, "whoever has worked is tired and guards nothing"
    a = At(hand="Snow Golem")
    new = a.play("Snow Golem", "lane0")
    assert not [act for act in C.legal(a.w, every=True) if act[:2] == ("strike", new.id)]
    a.stand(FOE, "Zombie lane0")
    a.end()
    assert {act[2] for act in C.legal(a.w, every=True) if act[0] == "strike"} == {new.id}
