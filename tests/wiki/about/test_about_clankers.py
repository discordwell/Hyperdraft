"""What the wiki of Clankers says of cards in the middle of a match (`src/wiki/about/clankers.py`), played on the core."""
from __future__ import annotations

import re
from collections import Counter
from pathlib import Path

import pytest

from src.engine import clankers_core as C
from src.engine.clankers_core import ARMOUR, CHASSIS, MACHINE, PARTS, PROGRAM, WEAPON, WORKSHOP
from src.wiki import about
from src.wiki.about.clankers import AIMED, AT_ONCE, HEROES, HIT_ALL, NEEDS, ONCE, OUTSIDE, RULES, SERVED, SUM, TWO
from tests.clankers.test_rules import begun, give, names, stand
from tests.wiki.about.played import PLAYED, asked_out_of_turn, plays

SAID = {(a.card if "Tinkerling do" not in a.ask else "Tinkerling", a.ask): a.answer for a in about.read("clankers")}
NAMES = {c.name for c in SERVED} - {"Tinkerling"}  # it has no page of its own


class At:
    """My turn, with these robots about: "Chassis: part, part", the parts from the inside out. Both sides are led by an AI that
    does nothing for them, unless theirs is named."""

    def __init__(self, *mine: str, theirs: tuple[str, ...] = (), hand: str = "", yard: str = "", set_up: str = "", their_set_up: str = "", ai: str = "", their_ai: str = "", compute: int = 10):
        s = self.s = begun(1, "forge", "bulwark")
        for seat, leader in zip(s.seats, (ai, their_ai)):
            seat.hand.clear()
            seat.lib.clear()
            seat.core = C.card(leader) if leader else NOBODY
        s.turn, s.active, s.seats[0].compute = 5, 0, compute
        s.yard.clear()
        self.mine, self.theirs = [self.robot(0, r) for r in mine], [self.robot(1, r) for r in theirs]
        self.hand = [give(s, 0, n) for n in self.split(hand)]
        s.yard += [C.Piece(C.new_id(s), C.card(n)) for n in self.split(yard)]
        for i, said in ((0, set_up), (1, their_set_up)):
            s.seats[i].machines += [C.Piece(C.new_id(s), C.card(n)) for n in self.split(said)]

    @staticmethod
    def split(said: str) -> list[str]:
        return [x.strip() for x in said.split(",") if x.strip()]

    def robot(self, seat: int, said: str) -> C.Robot:
        chassis, _, parts = said.partition(":")
        return stand(self.s, seat, chassis.strip(), *self.split(parts))

    def do(self, *moves: tuple) -> "At":
        for m in moves:
            assert m in C.moves(self.s), (m, C.moves(self.s))
            C.do(self.s, m)
        return self

    def play(self, name: str, on: C.Robot | str | None = None, alone: bool = False) -> C.Robot | None:
        """Play a card out of my hand, on a robot or a part where it takes one."""
        x = next(x for x in self.s.seats[self.s.active].hand if self.s.names[x].name == name)
        c = C.card(name)
        verb = "build" if c.kind == CHASSIS or alone else "weld" if c.kind in PARTS else "set up" if c.kind == MACHINE else "run"
        self.do((verb, x, *([on if isinstance(on, str) else on.id] if on is not None else [])))
        return C.find(self.s, x)[1] if verb == "build" else None

    def tap(self, name: str) -> "At":
        self.play(name)
        return self

    def joybomb(self) -> list[str]:
        """What stands on my floor after the first of my robots was broken."""
        self.play("Joybomb", self.mine[0])
        return [r.card.name for r in self.s.seats[0].floor]

    def can(self, name: str) -> bool:
        ids = {x for x in self.s.seats[self.s.active].hand if self.s.names[x].name == name}
        return any(len(m) > 1 and m[1] in ids for m in C.moves(self.s))

    def attack(self, *robots: C.Robot, blocks: tuple[tuple[C.Robot, C.Robot], ...] = ()) -> "At":
        """These attack, and of theirs the first of each pair stands in the way of the second."""
        self.do(*(("send", r.id) for r in robots), ("fight",), *(("block", b.id, a.id) for b, a in blocks))
        if self.s.phase == "block":
            self.do(("hold",))
        return self

    def attack_only(self, *robots: C.Robot) -> "At":
        """These attack, and the other side has yet to say who stands in the way."""
        return self.do(*(("send", r.id) for r in robots), ("fight",))

    def end(self) -> "At":
        return self.do(("end",))

    def power(self, r: C.Robot) -> int:
        return C.power(self.s, C.find(self.s, r.id)[0], r)

    @property
    def lost(self) -> tuple[int, int]:
        """What my workshop and theirs have lost."""
        return tuple(WORKSHOP - seat.life for seat in self.s.seats)

    @property
    def yard(self) -> list[str]:
        return names(self.s.yard)

    def held(self, seat: int = 0) -> list[str]:
        return [self.s.names[x].name for x in self.s.seats[seat].hand]


NOBODY = C.Card("Nobody", C.CORE, "forge")
SAW = "Buzzsaw Arm"


# ------------------------------------------------------------------ what is made for every card of the decks
def test_every_question_stands_once_and_names_real_cards():
    rows = about.read("clankers")
    assert len({(a.card, a.ask) for a in rows}) == len(rows)
    assert {a.card for a in rows if not a.card.startswith("#")} == NAMES
    for a in rows:
        assert set(re.findall(r"\[([^\]]+)\]", a.answer)) <= NAMES, a.ask


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind == CHASSIS], ids=lambda c: c.name)
def test_when_a_new_robot_may_attack_and_what_it_carries(card):
    said = SAID[card.name, f"What does {card.name} do, and how many parts can it carry?"]
    if card.name == "Tinkerling":
        at = At(hand="Skitterswarm")
        at.play("Skitterswarm")
        new = next(r for r in at.s.seats[0].floor if r.card is card)
    else:
        at = At("Embankment: Buzzsaw Arm", hand=card.name)
        new = at.play(card.name)
        if at.s.asks:
            at.do(at.s.asks and C.moves(at.s)[0])
    assert (("send", new.id) in C.moves(at.s)) is (card.name in AT_ONCE)
    assert (C.why_no_block(new) is None) and ("next turn on" in said) is (card.name not in AT_ONCE and not card.rooted)
    assert ("room for one part" in said) if card.mounts == 1 else (f"room for {card.mounts} parts" in said)


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind in PARTS], ids=lambda c: c.name)
def test_where_a_part_goes(card):
    said = SAID[card.name, f"What does {card.name} do, and where does it go?"]
    if card.on.get("shuts"):
        at = At("Bastion Frame", theirs=("Bastion Frame",), hand=card.name)
        assert {m[2] for m in C.moves(at.s) if m[0] == "weld"} == {at.theirs[0].id}
        return
    at = At("Bastion Frame", hand=card.name)
    r, had = at.mine[0], 1
    at.play(card.name, r)
    assert ("send", r.id) in C.moves(at.s) and at.power(r) == had + card.power
    assert at.attack(r).lost[1] >= had + card.power, "in this turn's attack"
    one, full = At("Sparkbot", hand=card.name), At("Sparkbot: Buzzsaw Arm", hand=card.name)
    welds = [any(m[0] == "weld" for m in C.moves(x.s)) for x in (one, full)]
    assert welds == [card.size < 2, card.size == 0]
    assert ("needs two free mounts" in said, "takes no mount" in said) == (card.size == 2, card.size == 0)
    assert any(m[0] == "build" for m in C.moves(one.s)) is card.drone is ("Built alone" in said)
    if card.drone:
        alone = At(hand=card.name, compute=card.cost + 1)
        assert ("send", alone.play(card.name, alone=True).id) in C.moves(alone.s) and alone.s.seats[0].compute == 0


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind in PARTS and not c.on.get("shuts")], ids=lambda c: c.name)
def test_a_part_goes_first_or_last(card):
    """Outermost it comes off with the first hit. Those that go last take more or do something then."""
    said = SAID[card.name, f"Should {card.name} go on first or last?"]
    assert said.startswith("Last") is (card.kind != C.WEAPON)
    if card.name in OUTSIDE:
        assert "comes_off" in card.on or card.stops
    elif card.kind != C.WEAPON:
        assert not card.stops and "comes_off" not in card.on and f"takes {card.body}." in said


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind == PROGRAM], ids=lambda c: c.name)
def test_when_a_program_can_be_run(card):
    """With what it needs it runs before the attack and after it; without, it does not."""
    bare = At(hand=card.name)
    needs = card.needs is not None
    assert bare.can(card.name) is not needs
    assert not needs or card.name in NEEDS
    at = At("Bastion Frame: Buzzsaw Arm", "Linked Crawler", theirs=("Embankment: Buzzsaw Arm",), hand=card.name, yard="Buzzsaw Arm")
    at.mine[0].dmg = 1
    assert at.can(card.name)
    at.attack(at.mine[1])
    assert at.can(card.name), "after the attack too"


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind == MACHINE], ids=lambda c: c.name)
def test_a_machine_stays(card):
    """No program and no robot of the other side can touch it."""
    at = At("Bastion Frame", theirs=("Embankment",), hand=",".join(c.name for c in SERVED if c.kind == PROGRAM), their_set_up=card.name, yard=SAW)
    assert not any(at.s.seats[1].machines[0].id in m for m in C.moves(at.s))


@pytest.mark.parametrize("key", HEROES)
def test_a_first_hand_is_in_the_guide_and_the_deck(key):
    keep, back, plan = HEROES[key]
    guide = (Path("src/table/guides/clankers") / f"{key}.md").read_text().split("## What to keep")[1].split("##")[0]
    first, away = guide.split("Back go")
    away, _, _ = away.partition(".")
    deck = C.decks()[key]
    assert set(keep + back) <= set(deck.cards)
    assert all(n in first for n in keep) and all(n.removesuffix(" ") in away for n in back)
    assert set(re.findall(r"\[([^\]]+)\]", plan)) <= {deck.core, *deck.cards}


# ------------------------------------------------------------------ the written rules, one by one
@plays("clankers", "Does a part work when others lie over it?", "What happens to the parts when Lugnut Cradle comes off?", "Does a robot keep what it gained when its parts come off?")
def test_layers():
    at = At("Bastion Frame: Buzzsaw Arm, Vault Bracer", theirs=("Bastion Frame: Containment Lattice, Vault Bracer",))
    assert at.power(at.mine[0]) == 3 and C.why_no_block(at.theirs[0]) is None
    full = At("Sparkbot: Lugnut Cradle, Buzzsaw Arm, Buzzsaw Arm", theirs=("Bastion Frame",), hand="Buzzsaw Arm, Garbage Collector, Hammer-On")
    r = full.mine[0]
    full.play("Hammer-On", r.parts[0].id)
    full.play("Garbage Collector", r)
    assert names(r.parts) == [SAW, SAW] and full.power(r) == r.card.power + 4 + 2 and not any(m[0] == "weld" for m in C.moves(full.s))
    grown = At("Smelter Frame", hand="Anvil Drone, Garbage Collector")
    r = grown.mine[0]
    grown.play("Anvil Drone", r)
    grown.attack(r)
    assert grown.power(r) == 1 + 1 + 4 + 2
    grown.play("Garbage Collector", r)
    assert grown.power(r) == 2
    grown.play("Anvil Drone", r)
    assert grown.power(r) == 2 + 1 + 4


@plays("clankers", "Do two of the same card add up?")
def test_two_of_a_kind():
    """Each is laid once and twice, and what it does is counted."""
    def counted(name: str, n: int):
        if name == "Containment Sergeant":
            return At(*[name] * n, "Bastion Frame: Buzzsaw Arm", hand="Burnout Protocol").tap("Burnout Protocol").lost[1]
        if name == "Containment Lining":
            at = At("Heavy Assembly: Buzzsaw Arm, Buzzsaw Arm", theirs=(f"Bastion Frame: {', '.join([name] * n)}",))
            r = at.theirs[0]
            had = C.body(r)
            at.attack(at.mine[0], blocks=((r, at.mine[0]),))
            return -(had - C.body(r))
        if name == "Riot Mortar":
            return At(f"Bastion Frame: {', '.join([name] * n)}").end().lost[1]
        if name == "Apex Coilgun":
            at = At(f"Heavy Assembly: {', '.join([name] * n)}")
            return at.attack(at.mine[0]).lost[1] / at.power(at.mine[0])
        if name == "Hum-Swarm Alpha":
            at = At("Sparkbot", *[name] * n)
            return at.power(at.mine[0])
        if name == "Containment Scribe":
            return At(*[name] * n, hand="Heuristic Loop").tap("Heuristic Loop").lost[1]
        if name == "Joyful Walker":
            at = At("Sparkbot", *[name] * n, hand="Joybomb")
            at.play("Joybomb", at.mine[0])
            return at.lost[1]
        if name == "Workshop Sprinkler":
            at = At("Bastion Frame", their_set_up=", ".join([name] * n))
            return at.attack(at.mine[0]).mine[0].dmg
        if name == "Mass-Production Line":
            at = At(set_up=", ".join([name] * n)).end().end()
            return len(at.s.seats[0].floor)
        if name == "Compounding Buttress":
            at = At("Sparkbot: Buzzsaw Arm", set_up=", ".join([name] * n))
            return at.power(at.mine[0])
        if name == "Ironclad Foreman":
            at = At(*[name] * n)
            return -C.price(at.s, 0, C.card("Reactor Shell"), at.mine[0])
        if name == "Subroutine Core":
            at = At(*[name] * n, hand="Heuristic Loop").tap("Heuristic Loop")
            return sum(at.power(r) for r in at.mine)
        if name == "Lugnut Cradle":
            return C.free_mounts(At(f"Sparkbot: {', '.join([name] * n)}").mine[0])
        if name == "Vault Chassis":
            at = At(theirs=(name,) * n)
            return C.price(at.s, 0, C.card("Scrap Salvo"))
        if name == "Containment Baffle":
            at = At("Apex Hulk: Buzzsaw Arm", their_set_up=", ".join([name] * n))
            return at.attack(at.mine[0]).lost[1]
        if name == "Foundryman":
            at = At("Bastion Frame: Buzzsaw Arm", *[name] * n)
            at.end()
            C.strike(at.s, 0, at.mine[0], 1)
            C.settle(at.s)
            return at.s.seats[0].bonus
        if name == "Recursive Sentinel":
            at = At(*[name] * n, theirs=("Bastion Frame",), hand="Scrap Salvo")
            at.play("Scrap Salvo", at.theirs[0])
            return at.theirs[0].dmg
        if name == "Logic Buffer":
            at = At("Bastion Frame", "Bastion Frame", theirs=(f"Bastion Frame: {', '.join([name] * n)}",))
            r = at.theirs[0]
            return [C.strike(at.s, 1, r, 3), C.strike(at.s, 1, r, 3), C.body(r) - 9 - 4 * n][2]
        if name == "Salvager-7":
            at = At("Sparkbot", *[name] * n)
            return C.price(at.s, 0, C.card(SAW), at.mine[0], yard=True)
        raise AssertionError(name)

    assert all(counted(name, 2) > counted(name, 1) for name in SUM)
    assert all(counted(name, 2) == counted(name, 1) for name in ONCE)


@plays("clankers", "Why did I draw only one card?", "Why did they have more compute than I?")
def test_the_start_of_a_turn():
    s = begun(1, "forge", "bulwark")
    had = list(s.seats[0].hand)
    assert len(had) == C.HAND + 1 == 7 and s.seats[0].compute == 2
    C.do(s, ("end",))
    got = [s.seats[1].compute]
    for _ in range(4):
        C.do(s, ("end",))
        got.append(s.seats[s.active].compute)
    assert s.seats[0].hand[:7] == had and len(s.seats[0].hand) == 9, "a full hand draws one card a turn"
    assert got == [3, 3, 4, 4, 4]


@plays("clankers", "Can I attack and still block with the same robot?", "My robots are ready again. Why can I not attack?", "Does Reroute Power give a second attack?", "Can a robot attack with Affection Module after it attacked?", "Which robot does Sparkbot make ready?", "What is ready again good for with Buzzsaw Arm?")
def test_one_attack_a_turn():
    at = At("Ironclad Foreman", "Bastion Frame", "Smelter Frame", hand="Sparkbot, Reroute Power, Affection Module, Swarm Surge")
    a, wall, c = at.mine
    at.attack(a, wall, c)
    assert C.why_no_block(a) == "Exhausted" and C.why_no_block(wall) is None
    at.play("Sparkbot")
    assert {m[1] for m in C.moves(at.s)} == {a.id, wall.id, c.id}
    at.do(("pick", a.id))
    assert a.ready
    at.play("Affection Module", c)
    assert c.ready and C.why_no_block(c) is None
    at.play("Reroute Power", wall)
    assert not any(m[0] == "send" for m in C.moves(at.s)), "ready, and no second attack"
    at.play("Swarm Surge")
    assert {m[1] for m in C.moves(at.s) if m[0] == "send"} == {a.id, wall.id, c.id}
    for over, again in (("", False), (", Vault Bracer", True)):
        saw = At(f"Apex Hulk: Buzzsaw Arm{over}", theirs=("Whirring Initiate",))
        saw.attack(saw.mine[0], blocks=((saw.theirs[0], saw.mine[0]),))
        assert saw.mine[0].ready == again and not any(m[0] == "send" for m in C.moves(saw.s))
    new = At(hand="Smelter Frame, Affection Module, Reroute Power")
    r = new.play("Smelter Frame")
    new.play("Affection Module", r)
    assert ("send", r.id) not in C.moves(new.s)
    new.play("Reroute Power", r)
    assert ("send", r.id) in C.moves(new.s)


@plays("clankers", "Can I hit a robot at home instead of the workshop?", "What goes through armour?")
def test_what_reaches_a_robot():
    for name in ("Scrap Salvo", "Subroutine Cascade"):
        at = At(theirs=("Bastion Frame",), hand=name)
        at.play(name, *([at.theirs[0]] if name == "Scrap Salvo" else []))
        assert at.theirs[0].dmg
    shot = At("Mortar Lieutenant", theirs=("Bastion Frame",))
    shot.do(("act", shot.mine[0].id, "0", shot.theirs[0].id))
    assert shot.theirs[0].dmg == 3 and shot.mine[0].dmg == 0
    for part in ("Tickle-Saw", "BUZZSAW MK-III", "Logic Lance"):
        at = At(f"Bastion Frame: {part}", theirs=("Bastion Frame: Bunker Cradle",))
        power = at.power(at.mine[0])
        at.attack(at.mine[0], blocks=((at.theirs[0], at.mine[0]),))
        assert at.theirs[0].dmg == power and (part == "Logic Lance") == bool(at.theirs[0].parts)


@plays("clankers", "Which parts are cheaper with FORGE-Δ?", "Are parts from the yard free for all my robots with Salvager-7?", "Does Smelter Frame grow from a part out of the yard?", "Do their parts count for Tungsten Walker?")
def test_prices_of_parts():
    at = At("Bastion Frame: Vault Bracer, Vault Bracer", "Bastion Frame: Vault Bracer", ai="FORGE-Δ")
    railgun = C.card("Modular Railgun")
    assert [C.price(at.s, 0, railgun, r) for r in at.mine] == [1, 2] and C.price(at.s, 0, railgun, at.mine[0], yard=True) == 0
    free = At("Salvager-7", "Smelter Frame", yard="Buzzsaw Arm, Vault Bracer", compute=0)
    free.mine[0].ready = False
    smelter = free.mine[1]
    free.do(("yard", free.s.yard[0].id, smelter.id))
    assert C.power(free.s, 0, smelter) == 1 + 1 + 2 and free.s.seats[0].compute == 0
    assert C.price(At(yard="Buzzsaw Arm, Buzzsaw Arm").s, 0, C.card("Tungsten Walker")) == 5
    moved = At("Bastion Frame: Modular Railgun", "Smelter Frame")
    moved.do(("act", moved.mine[0].parts[0].id, "0", moved.mine[1].id))
    assert moved.mine[1].plus == 1


@plays("clankers", "Do I keep the parts when Carbon-Steel Drudge breaks?", "Who gets the part, Cipher Rotor or Foundryman?", "When does Foundryman melt a part?", "Does Cipher Rotor take parts when its robot blocks?")
def test_who_gets_what_comes_off():
    at = At("Carbon-Steel Drudge: Buzzsaw Arm, Vault Bracer", hand="Joybomb")
    at.play("Joybomb", at.mine[0])
    assert sorted(at.held()) == [SAW, "Vault Bracer"] and not at.yard
    for name in ("Garbage Collector", "Containment Recall", "Burnout Protocol"):
        at = At(theirs=("Carbon-Steel Drudge: Buzzsaw Arm",), hand=name)
        at.play(name, *([] if name == "Burnout Protocol" else [at.theirs[0]]))
        assert SAW in at.held(1) and SAW not in at.held() and not at.yard
    rotor = "Bastion Frame: Cipher Rotor, Vault Bracer"
    for theirs, mine, melted, seats in (("Bastion Frame: Buzzsaw Arm", rotor, 0, (1, 0)), ("Bastion Frame: Buzzsaw Arm", "Bastion Frame: Cipher Rotor", 1, (0, 0)), ("Bastion Frame: Buzzsaw Arm", "Apex Hulk", 1, (0, 0)), ("Carbon-Steel Drudge: Buzzsaw Arm", rotor, 0, (0, 1))):
        at = At(mine, theirs=(theirs, "Foundryman"))
        at.attack(at.mine[0], blocks=((at.theirs[0], at.mine[0]),))
        assert (at.s.seats[1].bonus, (at.held().count(SAW), at.held(1).count(SAW))) == (melted, seats) and SAW not in at.yard
    own = At("Foundryman: Buzzsaw Arm", theirs=("Bastion Frame",))
    own.attack(own.mine[0], blocks=((own.theirs[0], own.mine[0]),))
    assert own.yard == [SAW] and own.s.seats[0].bonus == 0, "in my own turn it falls into the yard"
    block = At("Bastion Frame: Buzzsaw Arm", theirs=("Bastion Frame: Cipher Rotor, Vault Bracer",))
    block.attack(block.mine[0], blocks=((block.theirs[0], block.mine[0]),))
    assert block.held(1) == [SAW]


@plays("clankers", "What can Heavy Assembly take over?")
def test_heavy_assembly():
    at = At("Bastion Frame: Buzzsaw Arm, Vault Bracer", hand="Heavy Assembly")
    new = at.play("Heavy Assembly")
    at.do(("pick", at.mine[0].id))
    assert names(new.parts) == [SAW, "Vault Bracer"] and not at.mine[0].parts and ("send", new.id) in C.moves(at.s)
    late = At("Bastion Frame: Buzzsaw Arm", hand="Heavy Assembly")
    late.attack(late.mine[0])
    new = late.play("Heavy Assembly")
    late.do(("pick", late.mine[0].id))
    assert ("send", new.id) not in C.moves(late.s)


@plays("clankers", "When does BUZZSAW MK-III cut a part off?", "When can I move Modular Railgun to another robot?", "Can Anvil Drone stand alone?", "Why did Forge-Cannon take my own part off?", "When do I get the 2 compute of Sacrificial Plating?")
def test_forges_guns():
    for part in ("BUZZSAW MK-III", "Tickle-Saw"):
        at = At(f"Bastion Frame: {part}", theirs=("Bastion Frame: Buzzsaw Arm",))
        at.attack(at.mine[0])
        assert not at.yard and at.theirs[0].parts
        block = At("Bastion Frame: Vault Bracer", theirs=(f"Bastion Frame: {part}",))
        block.attack(block.mine[0], blocks=((block.theirs[0], block.mine[0]),))
        assert "Vault Bracer" in block.yard
    gun = At("Bastion Frame: Modular Railgun", "Apex Hulk", hand="Smelter Frame", compute=3)
    gun.attack(gun.mine[0])
    new = gun.play("Smelter Frame")
    act = [m for m in C.moves(gun.s) if m[0] == "act"]
    assert {m[3] for m in act} == {gun.mine[1].id, new.id} and gun.s.seats[0].compute == 0
    gun.do(act[0])
    assert not any(m[0] == "act" for m in C.moves(gun.s))
    assert not any(m[0] == "build" for m in C.moves(At("Sparkbot", hand="Anvil Drone").s))
    cannon = At("Carbon-Steel Drudge: Forge-Cannon, Vault Bracer")
    assert cannon.attack(cannon.mine[0]).held() == ["Vault Bracer"]
    plate = At("Bastion Frame: Sacrificial Plating, Forge-Cannon")
    plate.attack(plate.mine[0])
    assert plate.yard == ["Sacrificial Plating"] and names(plate.mine[0].parts) == ["Forge-Cannon"] and plate.s.seats[0].bonus == 2
    plate.end().end()
    assert plate.s.seats[0].compute == C.compute_on(7) + 2
    taken = At(theirs=("Bastion Frame: Sacrificial Plating",), hand="Garbage Collector, Burnout Protocol")
    taken.play("Garbage Collector", taken.theirs[0])
    assert taken.s.seats[1].bonus == 0
    assert At(theirs=("Bastion Frame: Sacrificial Plating",), hand="Burnout Protocol").tap("Burnout Protocol").s.seats[1].bonus == 2


@plays("clankers", "Does Apex Coilgun help against Containment Baffle?", "What does Apex Coilgun double?", "What stops Big Swing?", "Can a robot that already attacked do Big Swing?", "What does Containment Baffle not stop?")
def test_big_hits():
    at = At("Bastion Frame: Apex Coilgun", their_set_up="Containment Baffle")
    assert at.attack(at.mine[0]).lost[1] == 5
    assert (lambda x: x.attack(x.mine[0]).lost[1])(At("Bastion Frame: Apex Coilgun")) == 14
    assert (lambda x: x.attack(x.mine[0], blocks=((x.theirs[0], x.mine[0]),)).lost[1])(At("Bastion Frame: Apex Coilgun", theirs=("Linked Crawler",))) == 10
    swing = At("Bastion Frame: Apex Coilgun", theirs=("Embankment", "Embankment: Tungsten Carapace"), hand="Big Swing", their_set_up="Containment Baffle, Workshop Sprinkler")
    r = swing.mine[0]
    swing.attack(r)
    dmg, before = C.body(r), swing.lost[1]
    swing.play("Big Swing", r)
    assert {m[1] for m in C.moves(swing.s)} == {"p2", swing.theirs[0].id}
    swing.do(("pick", "p2"))
    assert swing.lost[1] == before + 7 and C.body(r) == dmg and not r.ready
    through = At(hand="Smelter Frame, Big Swing", theirs=("Whirring Initiate",))
    new = through.play("Smelter Frame")
    new.plus = 4
    through.play("Big Swing", new)
    through.do(("pick", through.theirs[0].id))
    assert through.lost[1] == 4
    crowd = At("Apex Hulk", "Apex Hulk", their_set_up="Containment Baffle")
    assert crowd.attack(*crowd.mine).lost[1] == 10
    assert At("Bastion Frame: Riot Mortar, Riot Mortar, Riot Mortar", their_set_up="Containment Baffle").end().lost[1] == 6


@plays("clankers", "What does Tungsten Carapace keep off?")
def test_the_carapace():
    for name in AIMED:
        at = At("Bastion Frame", theirs=("Embankment: Tungsten Carapace, Buzzsaw Arm",), hand=name)
        at.mine[0].dmg = 1
        shell = at.theirs[0]
        assert not any(shell.id in m for m in C.moves(at.s))
        if name in ("Subroutine Cascade", "Burnout Protocol", "Repair Subroutine"):
            at.play(name, *([at.mine[0]] if name == "Repair Subroutine" else []))
            assert C.body(shell) == 6 + 8 + 1
    shot = At("Mortar Lieutenant", theirs=("Embankment: Tungsten Carapace",), hand="Containment Lattice")
    shot.do(("act", shot.mine[0].id, "0", shot.theirs[0].id))
    assert C.body(shot.theirs[0]) == 11
    shot.play("Containment Lattice", shot.theirs[0])
    assert C.why_no_block(shot.theirs[0])
    wet = At("Bastion Frame: Tungsten Carapace", their_set_up="Workshop Sprinkler")
    assert C.body(wet.attack(wet.mine[0]).mine[0]) == 16


@plays("clankers", "What does Reactor Shell's second attack cost?", "Can I melt their part with Forge Stoke?", "What do I take to the outside with Hammer-On?", "Which robot gets the 3 power of Compounding Buttress?")
def test_the_rest_of_forge():
    at = At("Bastion Frame: Reactor Shell", "Apex Hulk", compute=3)
    a, b = at.mine
    at.attack(a)
    at.do(("act", a.parts[0].id, "0"))
    assert at.s.seats[0].compute == 0 and {m[1] for m in C.moves(at.s) if m[0] == "send"} == {a.id, b.id}
    at.attack(a, b)
    assert not any(m[0] == "act" for m in C.moves(at.s))
    stoke = At(hand="Forge Stoke", yard=SAW, compute=0)
    stoke.play("Forge Stoke", stoke.s.yard[0].id)
    assert stoke.s.seats[0].compute == 2 and not stoke.yard
    hammer = At("Bastion Frame: Vault Bracer, Buzzsaw Arm", hand="Hammer-On")
    r = hammer.mine[0]
    r.parts[0].dmg = 3
    hammer.play("Hammer-On", r.parts[0].id)
    assert names(r.parts) == [SAW, "Vault Bracer"] and r.parts[-1].dmg == 0 and hammer.power(r) == 1 + 2 + 2
    beam = At("Sparkbot: Buzzsaw Arm", "Sparkbot: Buzzsaw Arm", "Sparkbot", set_up="Compounding Buttress")
    bare = C.card("Sparkbot").power
    assert [beam.power(r) for r in beam.mine] == [bare + 2 + 3, bare + 2, bare]
    assert At("Sparkbot", set_up="Compounding Buttress").power(At("Sparkbot", set_up="Compounding Buttress").mine[0]) == bare


@plays("clankers", "How do my programs get cheaper?", "Can Loop Engine run the same program every turn?", "Can Loop Engine run a program of theirs?", "Does a program that runs twice count twice?", "Which programs count for Endurance Frame?", "Do programs after the attack help Subroutine Core?", "How much does Subroutine Cascade hit for?")
def test_chains():
    at = At("Subroutine Core", "Loop Engine", theirs=("Bastion Frame",), hand="Reroute Power, Heuristic Loop, Subroutine Cascade, Heuristic Loop", ai="ETHOS-7", compute=2)
    core, engine = at.mine
    assert not any(m[0] == "act" for m in C.moves(at.s)), "nothing was run yet"
    at.play("Reroute Power", engine)
    at.play("Heuristic Loop")
    at.play("Subroutine Cascade")
    assert at.s.seats[0].compute == 2 - 1 - 0 - 1 and at.theirs[0].dmg == 3 and at.power(core) == 3 + 6
    cascade = next(x for x in at.s.seats[0].spent if at.s.names[x].name == "Subroutine Cascade")
    at.do(("act", engine.id, "0", cascade))
    assert at.theirs[0].dmg == 3 + 4 and at.power(core) == 3 + 8 and len(at.s.seats[0].spent) == 3
    assert C.price(at.s, 0, C.card("Endurance Frame")) == 6
    assert not any(m[0] == "act" for m in C.moves(at.s))
    at.end().end()
    at.s.seats[0].compute = 10
    assert at.power(core) == 3 and C.price(at.s, 0, C.card("Subroutine Cascade")) == 3
    assert ("act", engine.id, "0", cascade) in C.moves(at.s), "again in the next turn"
    twice = At("Recursive Sentinel", "Subroutine Core", "Containment Scribe", theirs=("Bastion Frame",), hand="Subroutine Cascade", ai="ETHOS-7")
    twice.play("Subroutine Cascade")
    assert twice.theirs[0].dmg == 2 and twice.power(twice.mine[1]) == 5 and twice.lost[1] == 2 and C.price(twice.s, 0, C.card("Scrap Salvo")) == 1


@plays("clankers", "What stops Logic Lance?", "Does Logic Lance work with Scrap Salvo or Mortar Lieutenant?", "Which hit does Logic Buffer swallow?", "Which hits does Containment Lining make smaller?")
def test_needles_buffers_and_linings():
    for over, dmg in (("Bunker Cradle", 5), ("Containment Lining", 3), ("Logic Buffer", 0)):
        at = At("Bastion Frame: Logic Lance", theirs=(f"Bastion Frame: {over}",))
        at.attack(at.mine[0], blocks=((at.theirs[0], at.mine[0]),))
        assert at.theirs[0].dmg == dmg
    shot = At("Mortar Lieutenant: Logic Lance", theirs=("Bastion Frame: Bunker Cradle",))
    shot.do(("act", shot.mine[0].id, "0", shot.theirs[0].id))
    assert shot.theirs[0].dmg == 0 and shot.theirs[0].parts[0].dmg == 7
    wet = At("Bastion Frame: Logic Buffer", theirs=("Apex Hulk",), their_set_up="Workshop Sprinkler")
    wet.attack(wet.mine[0], blocks=((wet.theirs[0], wet.mine[0]),))
    assert C.body(wet.mine[0]) == 13 - 5, "the water's 1 was the first hit"
    each = At("Bastion Frame", theirs=("Bastion Frame: Containment Lining, Vault Bracer",), hand="Subroutine Cascade, Scrap Salvo, Repair Subroutine")
    each.mine[0].dmg = 1
    each.play("Subroutine Cascade")
    each.play("Repair Subroutine", each.mine[0])
    assert C.body(each.theirs[0]) == 20
    each.play("Scrap Salvo", each.theirs[0])
    assert C.body(each.theirs[0]) == 17
    dry = At("Bastion Frame: Containment Lining", their_set_up="Workshop Sprinkler")
    assert C.body(dry.attack(dry.mine[0]).mine[0]) == 16


@plays("clankers", "How do I get Containment Lattice off my robot?", "Why can I not put Containment Lattice on this robot?", "When can Bastion Frame not block?", "Can I use Garbage Collector on my own robot?")
def test_the_cage():
    at = At("Bastion Frame: Containment Lattice", hand="Vault Bracer, Garbage Collector")
    r = at.mine[0]
    assert ("send", r.id) not in C.moves(at.s) and C.why_no_block(r)
    at.play("Vault Bracer", r)
    assert ("send", r.id) in C.moves(at.s)
    at.play("Garbage Collector", r)
    assert at.held() == ["Vault Bracer"] and ("send", r.id) not in C.moves(at.s)
    out = At("Bastion Frame: Containment Lattice", hand="Garbage Collector")
    out.play("Garbage Collector", out.mine[0])
    assert ("send", out.mine[0].id) in C.moves(out.s)
    hit = At("Bastion Frame: Containment Lattice")
    C.strike(hit.s, 0, hit.mine[0], 5)
    C.settle(hit.s)
    assert not hit.mine[0].parts and not hit.yard and ("send", hit.mine[0].id) in C.moves(hit.s)
    assert not At(theirs=("Sparkbot: Buzzsaw Arm", "Joybuzzer"), hand="Containment Lattice").can("Containment Lattice")
    swept = At("Magenta Buzzer", theirs=("Bastion Frame", "Bastion Frame: Buzzsaw Arm"), hand="Diagnostic Sweep")
    swept.play("Diagnostic Sweep", swept.theirs[0])
    bare, armed = swept.theirs
    assert C.can_block(swept.s, 1, bare, swept.mine[0]) and not C.can_block(swept.s, 1, armed, swept.mine[0])


@plays("clankers", "Does what is left of Scrap Salvo hit the workshop?", "How long does Diagnostic Sweep hold a robot?", "How long does Stunner Arm keep a robot exhausted?", "How do I make my programs cost the same again?")
def test_programs_on_a_robot():
    at = At(theirs=("Whirring Initiate: Buzzsaw Arm",), hand="Scrap Salvo")
    at.play("Scrap Salvo", at.theirs[0])
    assert at.lost == (0, 0) and at.yard == [SAW]
    held = At("Sparkbot", theirs=("Embankment", "Apex Hulk"), hand="Diagnostic Sweep")
    hulk = held.theirs[1]
    held.play("Diagnostic Sweep", hulk)
    seen = [hulk.ready]
    held.end()
    seen.append(("send", hulk.id) in C.moves(held.s))
    held.end()
    seen.append(hulk.ready)
    held.end()
    assert seen + [hulk.ready] == [False, False, False, True]
    stun = At("Bastion Frame: Stunner Arm", theirs=("Apex Hulk",))
    stun.attack(stun.mine[0], blocks=((stun.theirs[0], stun.mine[0]),))
    stun.end()
    assert ("send", stun.theirs[0].id) not in C.moves(stun.s)
    stun.end()
    assert C.why_no_block(stun.theirs[0]) == "Exhausted"
    vault = At(theirs=("Vault Chassis",), hand="Diagnostic Sweep")
    salvo = C.card("Scrap Salvo")
    assert C.price(vault.s, 0, salvo) == 3
    vault.play("Diagnostic Sweep", vault.theirs[0])
    assert C.price(vault.s, 0, salvo) == 2


@plays("clankers", "When does a Tinkerling climb out?", "My own robots broke and they lost workshop. Why?", "Should I run Swarm Surge before or after I attack?", "Which robot should I break with Joybomb?", "Which robots may attack at once with Quickforge Drudge?", "Do the two Tinkerlings of Skitterswarm cost anything?", "Which part can the Tinkerling of Mass-Production Line get?")
def test_mirth():
    at = At("Joyful Walker", "Sparkbot", "Magenta Buzzer", hand="Joybomb, Swarm Surge", ai="MIRTHBOT-1", their_set_up="Workshop Sprinkler")
    walker, spark, buzzer = at.mine
    spark.dmg = 1
    at.attack(spark, buzzer)
    assert at.lost[1] == 2 and [r.card.name for r in at.s.seats[0].floor] == ["Joyful Walker", "Tinkerling", "Tinkerling"], "both broke on the water"
    at.play("Joybomb", at.s.seats[0].floor[1])
    assert at.lost[1] == 3 and len(at.s.seats[0].floor) == 2 and at.power(walker) == 4, "out of a Tinkerling none climbs"
    assert At("Joybuzzer", hand="Joybomb", ai="MIRTHBOT-1").joybomb() == ["Tinkerling"]
    surge = At("Apex Hulk", hand="Swarm Surge, Sparkbot")
    surge.attack(surge.mine[0])
    surge.s.seats[0].compute = 10
    new = surge.play("Sparkbot")
    surge.mine[0].ready = False
    surge.play("Swarm Surge")
    assert {m[1] for m in C.moves(surge.s) if m[0] == "send"} == {surge.mine[0].id} and new.fresh
    quick = At("Quickforge Drudge", hand="Skitterswarm", compute=3)
    quick.play("Skitterswarm")
    assert len(quick.s.seats[0].floor) == 4 and quick.s.seats[0].compute == 0
    assert len([m for m in C.moves(quick.s) if m[0] == "send"]) == 4
    slow = At(hand="Skitterswarm")
    slow.play("Skitterswarm")
    assert not any(m[0] == "send" for m in C.moves(slow.s))
    line = At(hand="Mass-Production Line", yard="Buzzsaw Arm, Forge-Cannon, Vault Bracer", compute=2)
    line.play("Mass-Production Line")
    ids = {p.card.name: p.id for p in line.s.yard}
    assert {m[1] for m in C.moves(line.s)} == {ids[SAW], ids["Vault Bracer"], "no"}
    line.do(("pick", ids[SAW]))
    assert line.s.seats[0].compute == 0 and names(line.s.seats[0].floor[0].parts) == [SAW]


@plays("clankers", "Who can block Magenta Buzzer?", "How much power does Hum-Swarm Alpha give?", "How strong is Crowd Marcher in an attack?", "Does Linked Crawler count exhausted robots?", "What counts for Affection-Bot?")
def test_the_crowd():
    at = At("Magenta Buzzer", theirs=("Embankment", "Embankment: Buzzsaw Arm", "Joybuzzer"))
    assert [C.can_block(at.s, 1, b, at.mine[0]) for b in at.theirs] == [True, False, True]
    alpha = At("Hum-Swarm Alpha: Buzzsaw Arm", "Sparkbot", "Sparkbot: Buzzsaw Arm")
    bare = C.card("Sparkbot").power
    assert [alpha.power(r) for r in alpha.mine] == [2 + 2 + 1, bare + 1, bare + 2 + 2]
    march = At("Crowd Marcher", "Bastion Frame", "Bastion Frame")
    march.attack(*march.mine)
    assert march.lost[1] == 3 + 2 + 1 + 1 and march.power(march.mine[0]) == 5
    stays = At("Sparkbot", "Sparkbot", theirs=("Crowd Marcher",))
    stays.attack(stays.mine[0], stays.mine[1], blocks=((stays.theirs[0], stays.mine[0]),))
    assert stays.power(stays.theirs[0]) == 3
    crawl = At("Linked Crawler", "Sparkbot: Joybuzzer", "Joybuzzer")
    crawl.mine[1].ready = False
    assert crawl.power(crawl.mine[0]) == 2
    love = At("Affection-Bot", "Sparkbot", "Joybuzzer", hand=SAW)
    love.play(SAW, love.mine[0])
    love.do(("climb", love.mine[2].id, love.mine[0].id))
    assert love.power(love.mine[1]) == bare + 2


@plays("clankers", "Can a drone climb down after the attack and block?", "When does Scout Drone bring compute?")
def test_drones():
    for drone in (c.name for c in SERVED if c.drone):
        at = At(f"Bastion Frame: {drone}", hand=drone)
        r = at.mine[0]
        old = r.parts[0]
        at.play(drone, r)
        at.attack(r)
        assert ("down", old.id) in C.moves(at.s) and ("down", r.parts[1].id) not in C.moves(at.s)
        at.do(("down", old.id))
        assert C.why_no_block(C.find(at.s, old.id)[1]) is None
    ride = At("Magenta Buzzer: Scout Drone", theirs=("Bastion Frame: Buzzsaw Arm",))
    assert ride.attack(ride.mine[0]).s.seats[0].bonus == 1
    alone = At("Scout Drone")
    assert alone.attack(alone.mine[0]).s.seats[0].bonus == 0
    met = At("Sparkbot: Scout Drone", theirs=("Bastion Frame",))
    assert met.attack(met.mine[0], blocks=((met.theirs[0], met.mine[0]),)).s.seats[0].bonus == 0


@plays("clankers", "Which robots repair or fire at the end of the turn?", "If Mortar Lieutenant shoots, does it still fire at the end of the turn?", "When can Mortar Lieutenant shoot?", "Does Riot Mortar fire when its robot attacked?", "Does a gun on Embankment do anything?")
def test_bulwark_at_home():
    at = At("Bastion Frame", "Bastion Frame", "Bastion Frame", hand="Embankment", ai="BULWARK-9")
    hurt, went, _ = at.mine
    hurt.dmg = 3
    at.attack(went)
    at.play("Embankment")
    had = at.lost[1]
    at.end()
    assert hurt.dmg == 1 and at.lost[1] == had + 2, "the whole one and the new one"
    shot = At("Apex Hulk", theirs=("Whirring Initiate",), hand="Mortar Lieutenant, Riot Mortar", ai="BULWARK-9")
    r = shot.play("Mortar Lieutenant")
    shot.play("Riot Mortar", r)
    shot.do(("act", r.id, "0", shot.theirs[0].id))
    assert shot.lost[1] == 0 and not shot.s.seats[1].floor and C.why_no_block(r) == "Exhausted"
    assert ("send", shot.mine[0].id) in C.moves(shot.s)
    shot.attack(shot.mine[0]).end()
    assert shot.lost[1] == 5
    assert At("Embankment: Riot Mortar").end().lost[1] == 2
    fresh = At(hand="Embankment, Riot Mortar")
    fresh.play("Riot Mortar", fresh.play("Embankment"))
    assert fresh.end().lost[1] == 2
    tired = At("Bastion Frame: Riot Mortar")
    assert tired.attack(tired.mine[0]).end().lost[1] == 5


@plays("clankers", "Whom does Reactive Shielding hit?", "Which parts count for Containment Sergeant?", "Does Burnout Protocol take my own parts off too?")
def test_what_happens_when_parts_come_off():
    for how, burst in (("attack", 5), ("shot", 5), ("Scrap Salvo", 0), ("saw", 5)):
        mine = {"shot": "Mortar Lieutenant: Buzzsaw Arm", "saw": "Bastion Frame: Tickle-Saw"}.get(how, "Bastion Frame: Buzzsaw Arm, Buzzsaw Arm")
        at = At(mine, theirs=("Bastion Frame: Reactive Shielding",), hand="Scrap Salvo")
        r, shield = at.mine[0], at.theirs[0]
        had = C.body(r)
        if how == "Scrap Salvo":
            at.play(how, shield)
        elif how == "shot":
            at.do(("act", r.id, "0", shield.id))
        else:
            at.attack(r, blocks=((shield, r),))
        assert not shield.parts and had - C.body(r) == burst + (1 if how in ("attack", "saw") else 0)
    count = At("Containment Sergeant", "Bastion Frame: Buzzsaw Arm", theirs=("Bastion Frame: Buzzsaw Arm, Buzzsaw Arm", "Bastion Frame: Tungsten Carapace"), hand="Garbage Collector, Burnout Protocol")
    count.play("Garbage Collector", count.theirs[0])
    assert count.lost[1] == 0
    count.play("Burnout Protocol")
    assert count.lost[1] == 2 and not count.mine[1].parts and count.theirs[1].parts and count.yard == [SAW, SAW]
    assert any(m[0] == "yard" for m in C.moves(count.s))


@plays("clankers", "How much power does Counterweight Walker have?", "Does Riot Baton help in an attack?", "Can Vault Bracer go on a full robot?", "Does Bunker Cradle protect the workshop?")
def test_bulwarks_parts():
    at = At("Counterweight Walker", "Counterweight Walker: Bunker Cradle")
    assert [at.power(r) for r in at.mine] == [6, 11]
    at.mine[0].dmg = 4
    assert at.power(at.mine[0]) == 4
    baton = At("Bastion Frame: Riot Baton", theirs=("Bastion Frame",))
    baton.attack(baton.mine[0], blocks=((baton.theirs[0], baton.mine[0]),))
    assert baton.theirs[0].dmg == 3
    guard = At("Bastion Frame", theirs=("Bastion Frame: Riot Baton",))
    guard.attack(guard.mine[0], blocks=((guard.theirs[0], guard.mine[0]),))
    assert guard.mine[0].dmg == 6
    full = At("Sparkbot: Buzzsaw Arm", "Joybuzzer", hand="Vault Bracer")
    assert {m[2] for m in C.moves(full.s) if m[0] == "weld"} == {full.mine[0].id}
    wall = At("Bastion Frame: Forge-Cannon, Buzzsaw Arm", theirs=("Whirring Initiate: Bunker Cradle",))
    wall.attack(wall.mine[0], blocks=((wall.theirs[0], wall.mine[0]),))
    assert wall.lost[1] == 0 and wall.theirs[0].dmg == 0 and not wall.theirs[0].parts


@plays("clankers", "Can I use Containment Recall on my own robot?", "Why can I not run Repair Subroutine?", "What does Sentinel Crane weld on?")
def test_recall_repair_and_crane():
    at = At("Bastion Frame: Buzzsaw Arm", theirs=("Apex Hulk: Vault Bracer",), hand="Containment Recall, Containment Recall")
    at.play("Containment Recall", at.mine[0])
    at.play("Containment Recall", at.theirs[0])
    assert at.held() == ["Bastion Frame"] and at.held(1) == ["Apex Hulk"] and sorted(at.yard) == [SAW, "Vault Bracer"]
    fix = At("Bastion Frame", theirs=("Whirring Initiate",), hand="Repair Subroutine")
    assert not fix.can("Repair Subroutine")
    fix.mine[0].dmg = 4
    fix.play("Repair Subroutine", fix.mine[0])
    assert fix.mine[0].dmg == 0 and not fix.s.seats[1].floor
    crane = At("Sentinel Crane", "Sparkbot", yard=SAW).end().end()
    crane.s.seats[0].compute = 0
    crane.do(("pick", f"{crane.s.yard[0].id}>{crane.mine[1].id}"))
    assert names(crane.mine[1].parts) == [SAW]


@plays("clankers", "How long does Workshop Sprinkler stay?", "Do robots that break on Workshop Sprinkler still hit?")
def test_the_sprinkler():
    at = At("Bastion Frame", "Bastion Frame", their_set_up="Workshop Sprinkler")
    for left in (3, 2, 1, 0):
        at.attack(*at.mine)
        assert len(at.s.seats[1].machines) == (left > 0)
        at.end().end()
    assert at.mine[0].dmg == 4, "one for each attack, however many come"
    small = At("Whirring Initiate", "Whirring Initiate: Joybuzzer", their_set_up="Workshop Sprinkler")
    small.attack(*small.mine)
    assert small.lost[1] == 1 and [r.id for r in small.s.seats[0].floor] == [small.mine[1].id]


@plays("clankers", "Which parts need two mounts?", "Can I weld something on their robot?", "Can a drone block?", "Why does this card cost less now?", "Which cards hit all robots?", "Can I take an attack back?", "What if both workshops fall at once?")
def test_the_general_ones():
    sizes = {n: {c.name for c in SERVED if c.kind in PARTS and c.size == n} for n in (0, 2)}
    assert sizes == {0: {"Vault Bracer"}, 2: set(TWO)}
    for part in (c for c in SERVED if c.kind in PARTS):
        at = At("Bastion Frame", theirs=("Bastion Frame",), hand=part.name)
        assert {m[2] for m in C.moves(at.s) if m[0] == "weld"} == {(at.theirs if part.name == "Containment Lattice" else at.mine)[0].id}
        if part.drone:
            ride = At("Bastion Frame", theirs=(part.name, f"Sparkbot: {part.name}"))
            ride.attack_only(ride.mine[0])
            assert {m[1] for m in C.moves(ride.s) if m[0] == "block"} == {r.id for r in ride.theirs}
    changed = {c.name for c in SERVED if {"price", "prices", "their_prices"} & set(c.on)}
    assert changed == {"ETHOS-7", "FORGE-Δ", "Ironclad Foreman", "Salvager-7", "Tungsten Walker", "Endurance Frame", "Vault Chassis"}
    at = At("Bastion Frame")
    at.do(("send", at.mine[0].id), ("back", at.mine[0].id))
    assert ("send", at.mine[0].id) in C.moves(at.s) and at.mine[0].ready
    at.do(("send", at.mine[0].id), ("fight",))
    assert not any(m[0] == "back" for m in C.moves(at.s))
    for seat in at.s.seats:
        seat.life = 0
    C.settle(at.s)
    assert at.s.phase == "over" and at.s.winner is None


@plays("clankers", "Who goes first?", "How many cards do I draw each turn?", "Do I keep compute for the next turn?", "Is there a hand limit?", "Can I see their hand?")
def test_what_a_turn_brings():
    s = begun(1, "forge", "bulwark")
    got = {}
    while len(got) < 6:
        got[s.turn] = s.seats[s.active].compute
        C.do(s, ("end",))
    assert [got[n] for n in (1, 3, 5)] == [C.compute_on(1) + n for n in (0, 1, 2)] and [got[n] for n in (2, 4, 6)] == [got[1] + 1, got[3] + 1, got[5]], "nothing was spent, and nothing is kept"
    at = At(hand="Buzzsaw Arm, Buzzsaw Arm, Buzzsaw Arm")
    at.s.seats[0].lib += [give(at.s, 0, "Buzzsaw Arm") for _ in range(9)]
    at.s.seats[0].hand = at.s.seats[0].hand[:3]
    at.end().end()
    assert len(at.held()) == 6 == C.HAND
    C.draw(at.s, 0, 3)
    at.end().end()
    assert len(at.held()) == 10, "nothing is thrown away, and one comes"


@plays("clankers", "Do I have to attack?", "Do they choose who blocks before or after I attack?", "Two robots are equally strong. What happens?", "They have more robots than I do. Can I still hold?")
def test_who_stands_against_whom():
    at = At("Sparkbot", "Sparkbot", theirs=("Sparkbot", "Sparkbot"))
    assert ("end",) in C.moves(at.s)
    at.attack_only(*at.mine)
    assert at.s.phase == "block" and {m[2] for m in C.moves(at.s) if m[0] == "block"} == {r.id for r in at.mine}
    same = At("Sparkbot: Buzzsaw Arm", theirs=("Sparkbot: Buzzsaw Arm",))
    a, b = same.mine[0], same.theirs[0]
    assert same.power(a) >= a.body + a.parts[0].card.body
    same.attack(a, blocks=((b, a),))
    assert not same.s.seats[0].floor and not same.s.seats[1].floor
    late = At("Sparkbot", theirs=("Sparkbot",), hand="Sparkbot")
    new = late.play("Sparkbot")
    assert C.why_no_block(new) is None
    alone = At("Sparkbot", "Sparkbot", "Sparkbot", theirs=("Embankment",))
    alone.attack(*alone.mine, blocks=((alone.theirs[0], alone.mine[0]),))
    assert alone.lost[1] == sum(alone.power(r) for r in alone.mine[1:]), "one is stopped, two get through"


@plays("clankers", "Can I weld several parts on one robot in one turn?", "Has a part a body of its own?", "Is a part whole again when it comes out of the yard?")
def test_parts_and_their_body():
    at = At("Bastion Frame", hand="Buzzsaw Arm, Buzzsaw Arm")
    r = at.mine[0]
    at.play("Buzzsaw Arm", r)
    at.play("Buzzsaw Arm", r)
    assert names(r.parts) == ["Buzzsaw Arm"] * 2
    body = C.card("Buzzsaw Arm").body
    C.strike(at.s, 1, r, body)
    C.settle(at.s)
    assert names(r.parts) == ["Buzzsaw Arm"] and at.yard == ["Buzzsaw Arm"] and not r.dmg
    had = at.s.seats[0].compute
    at.do(next(m for m in C.moves(at.s) if at.s.yard[0].id in m))
    assert had - at.s.seats[0].compute == C.YARD_PRICE == 1 and not r.parts[-1].dmg


@plays("clankers", "Can I do something in their turn?", "Can I end my turn without doing anything?", "How many copies of a card are in a deck?", "Where do used cards go?")
def test_where_cards_go_and_who_is_asked():
    assert asked_out_of_turn("clankers") == {"block"}
    full = At(hand=", ".join(["Buzzsaw Arm"] * 6)).end().end()
    assert full.held() == ["Buzzsaw Arm"] * 6 and full.s.seats[0].compute == C.compute_on(full.s.turn)
    counts = [Counter(d.cards) for d in C.decks().values()]
    assert {sum(c.values()) for c in counts} == {40} and max(max(c.values()) for c in counts) == 3
    at = At("Sparkbot: Buzzsaw Arm", hand="Joybomb")
    at.play("Joybomb", at.mine[0])
    assert at.yard == ["Buzzsaw Arm"] and not at.held() and at.s.seats[0].programs


@plays("clankers", "Can I attack more than once a turn?", "What happens when nobody blocks?")
def test_one_attack_a_turn():
    again = {c.name for c in SERVED if "attack again" in c.text or "another attack" in c.text}
    assert again <= {"Swarm Surge", "Reactor Shell"}
    at = At("Sparkbot", "Bastion Frame", theirs=("Bastion Frame",))
    at.attack(at.mine[0])
    assert at.lost == (0, at.power(at.mine[0])) and not any(m[0] == "send" for m in C.moves(at.s))


@plays("clankers", "Can a robot without a gun attack?", "Can I block a robot that carries a drone?", "Can I attack a drone?")
def test_robots_without_guns_and_drones():
    for c in (c for c in SERVED if c.kind == CHASSIS):
        at = At(c.name)
        assert (("send", at.mine[0].id) in C.moves(at.s)) == (c.name != "Embankment"), c.name
    assert {c.name for c in SERVED if c.kind == CHASSIS and not c.power} == {"Linked Crawler", "Counterweight Walker"}
    at = At("Linked Crawler")
    assert at.attack(at.mine[0]).lost == (0, 0)
    at = At("Smelter Frame: Joybuzzer", theirs=("Bastion Frame",))
    at.attack(at.mine[0], blocks=((at.theirs[0], at.mine[0]),))
    assert at.yard == ["Joybuzzer"] and at.lost == (0, 0)
    assert max(c.body for c in SERVED if c.drone) == 2


@plays("clankers", "Does a mount come free when its part comes off?", "Why does the power of my robot change?", "Should I block, or take the damage?")
def test_a_part_comes_off_and_another_goes_on():
    small = min((c for c in SERVED if c.kind == CHASSIS and c.mounts), key=lambda c: c.mounts)
    at = At(f"{small.name}: " + ", ".join(["Riot Baton"] * small.mounts), hand="Garbage Collector, Buzzsaw Arm")
    r = at.mine[0]
    before = at.power(r)
    assert not C.free_mounts(r) and not at.can("Buzzsaw Arm")
    at.play("Garbage Collector", r)
    assert at.power(r) == before - 2
    at.play(SAW, r)
    assert not C.free_mounts(r) and at.power(r) == before
    at = At("Bastion Frame", theirs=("Sparkbot",))
    at.attack(at.mine[0])
    assert at.lost == (0, 1) and names(at.s.seats[1].floor) == ["Sparkbot"]


def test_every_rule_is_played():
    assert {ask for _, ask, *_ in RULES} == PLAYED["clankers"]


def test_what_hits_them_all():
    for name in HIT_ALL[:2]:
        at = At("Bastion Frame", theirs=("Whirring Initiate", "Whirring Initiate"), hand=name)
        at.mine[0].dmg = 1
        at.play(name, *([at.mine[0]] if name == "Repair Subroutine" else []))
        assert not at.s.seats[1].floor


@plays("clankers", "Can I put two guns on one robot?", "How many robots can attack at once?", "Where does what is left of a hit go?", "Do I lose parts when I attack?")
def test_one_attack_with_everybody():
    at = At("Smelter Frame: Modular Railgun, Modular Railgun", "Foundryman", theirs=("Embankment",))
    big, other = at.mine
    assert at.power(big) == C.card("Smelter Frame").power + 3 + 3
    assert {c.name for c in SERVED if c.size == 2} == {"Forge-Cannon", "Apex Coilgun"}
    at.attack(big, other, blocks=((at.theirs[0], big),))
    assert at.lost == (0, 7 - C.card("Embankment").body + 2), "what the blocker's body did not take, and the other robot"
    at = At("Smelter Frame: Joybuzzer", theirs=("Mortar Lieutenant",))
    r = at.mine[0]
    at.attack(r)
    assert len(r.parts) == 1 and not at.yard
    at = At("Smelter Frame: Joybuzzer", theirs=("Mortar Lieutenant",))
    at.attack(at.mine[0], blocks=((at.theirs[0], at.mine[0]),))
    assert at.yard == ["Joybuzzer"]


@plays("clankers", "Does a program use up my attack?", "Do programs work on a robot with armour?", "How do I stop their programs?")
def test_programs_beside_the_attack():
    at = At("Foundryman", theirs=("Bastion Frame: Soft-Cycle Ridge", "Bastion Frame: Tungsten Carapace"), hand="Scrap Salvo, Scrap Salvo, Heuristic Loop")
    plated, sealed = at.theirs
    at.play("Scrap Salvo", plated)
    assert [p.card.name for p in plated.parts] == ["Soft-Cycle Ridge"], "5 of its 6 body, and the chassis is whole"
    assert any(m[0] == "run" and m[-1] == plated.id for m in C.moves(at.s)) and not any(m[0] == "run" and m[-1] == sealed.id for m in C.moves(at.s))
    at.attack(at.mine[0])
    assert at.can("Heuristic Loop") and at.can("Scrap Salvo")
    dear = At(theirs=("Vault Chassis",))
    assert C.price(dear.s, 0, C.card("Scrap Salvo")) == C.card("Scrap Salvo").cost + 1


@plays("clankers", "Does repairing bring parts back?", "Can I build two of the same robot?", "Can a new robot block?", "What is the yard good for?", "I have parts but no free mount. What can I do?")
def test_robots_parts_and_the_yard():
    at = At("Smelter Frame: Joybuzzer", theirs=("Mortar Lieutenant",), hand="Repair Subroutine")
    at.attack(at.mine[0], blocks=((at.theirs[0], at.mine[0]),)).play("Repair Subroutine", at.mine[0])
    assert at.yard == ["Joybuzzer"] and not at.mine[0].parts
    at = At("Foundryman", yard="Forge-Cannon")
    before = at.s.seats[0].compute
    at.do(("yard", at.s.yard[0].id, at.mine[0].id))
    assert before - at.s.seats[0].compute == 1 and C.card("Forge-Cannon").cost == 4
    at = At(hand="Embankment, Embankment", theirs=("Foundryman",))
    first, second = at.play("Embankment"), at.play("Embankment")
    assert first.id != second.id and len(at.s.seats[0].floor) == 2
    at.end()
    at.attack_only(at.theirs[0])
    assert {m[1] for m in C.moves(at.s) if m[0] == "block"} == {first.id, second.id}
    full = At("Embankment: Modular Railgun, Modular Railgun", hand="Modular Railgun, Vault Bracer, Joybuzzer")
    assert not full.can("Modular Railgun") and full.can("Vault Bracer") and full.play("Joybuzzer", alone=True)


@plays("clankers", "Can they steal my robot?")
def test_what_can_be_taken():
    takes = {c.name for c in SERVED if re.search(r"(into|to) your hand", c.text)}
    assert takes == {"Garbage Collector", "Cipher Rotor", "Carbon-Steel Drudge"}
    assert not [c.name for c in SERVED if re.search(r"(take|control).{0,20}robot of theirs", c.text)]


@plays("clankers", "How much compute do I get each turn?")
def test_compute_by_the_turn():
    assert [C.compute_on(t) for t in range(1, 22, 2)] == [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10]
    assert [C.compute_on(t) for t in (2, 4, 6)] == [3, 4, 4]


@plays("clankers", "What is the difference between armour and body?")
def test_armour_brings_body_and_falls_first():
    armour, guns = [c for c in SERVED if c.kind == ARMOUR], [c for c in SERVED if c.kind == WEAPON]
    assert max(c.power for c in armour) <= 1 and min(c.body for c in armour) >= 3
    assert sum(c.body for c in armour) / len(armour) > sum(c.body for c in guns) / len(guns)
    at = At(hand="Scrap Salvo", theirs=("Embankment: Buzzsaw Arm, Reactive Shielding",))
    at.play("Scrap Salvo", at.theirs[0])
    assert at.yard == ["Reactive Shielding"], "5 for the armour outside, and the saw under it is whole"
