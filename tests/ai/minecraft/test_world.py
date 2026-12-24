"""The rules of the Minecraft table game, each played on the core (``src/engine/minecraft_core.py``)."""
from __future__ import annotations

import random

import pytest

from src.ai.minecraft.port import label
from src.cards.minecraft.world import DECKS
from src.engine import minecraft_core as C

DAY, NIGHT = 0, 2 * C.DAYS


def world(turn: int = DAY) -> C.World:
    """Two empty bases with a Bed each, seat 0 to move, with plenty of everything."""
    w = C.new_world((DECKS["builder"], DECKS["raider"]), 1)
    w.turn, w.me = turn, turn % 2
    for s in w.seats:
        s.mats, s.hand = [9] * 5, []
    return w


def put(w: C.World, seat: int, name: str, place: str) -> C.Piece:
    m = C.raise_token(w, seat, name, place)
    m.fresh = False
    return m


def hold(w: C.World, name: str) -> str:
    cid = f"x{len(w.names)}"
    w.names = {**w.names, cid: name}
    w.seats[w.me].hand.append(cid)
    return cid


def places(w: C.World, cid: str) -> set:
    return {a[2] for a in C.legal(w) if a[:2] == ("play", cid)}


def test_a_hit_goes_through_the_guard_and_the_column_to_the_player():
    w = world()
    ravager, guard = put(w, 0, "Warden", "lane0"), put(w, 1, "Lost Soul", "lane0")
    wall = put(w, 1, "Wall", "sq0")
    C.apply(w, ("strike", ravager.id, guard.id))  # 6: 1 on the guard, 4 on the wall, 1 on the player
    assert guard.id not in w.pieces and wall.id not in w.pieces
    assert w.seats[1].hp == C.HEALTH - 1


def test_a_guard_must_be_struck_first_until_it_is_tired():
    w = world()
    mine, guard = put(w, 0, "Spider", "lane0"), put(w, 1, "Snow Golem", "lane0")
    assert C.targets_of(w, mine) == [guard.id]
    guard.tired = True
    assert "base" in C.targets_of(w, mine)


def test_folk_come_where_it_is_lit_and_monsters_where_it_is_dark():
    w = world(NIGHT)
    folk, monster = hold(w, "Snow Golem"), hold(w, "Spider")
    assert places(w, folk) == set()
    C.apply(w, ("craft", "torch", "lane1"))
    assert places(w, folk) == {"lane1"}
    assert {"lane0", "lane2"} <= places(w, monster) and "lane1" not in places(w, monster)


def test_at_night_a_torch_keeps_monsters_off_its_square_and_those_beside_it():
    w = world(NIGHT)
    monster = hold(w, "Spider")
    assert "foe4" in places(w, monster)
    put(w, 1, "Torch", "sq4")
    assert {p for p in places(w, monster) if p.startswith("foe")} == {"foe0", "foe2", "foe6", "foe8"}
    w.turn = DAY
    assert not any(p.startswith("foe") for p in places(w, monster))


def test_a_monster_inside_the_base_strikes_past_every_wall():
    w = world(NIGHT)
    inside = put(w, 0, "Zombie", "foe4")
    for q in (0, 1, 2):
        put(w, 1, "Wall", f"sq{q}")
    C.apply(w, ("strike", inside.id, "you"))
    assert w.seats[1].hp == C.HEALTH - 2


def test_who_falls_wakes_in_the_bed_once_and_without_gear():
    w = world()
    w.seats[1].hp, w.seats[1].gear[0] = 1, hold(w, "Iron Sword")
    first, second = put(w, 0, "Spider", "lane0"), put(w, 0, "Spider", "lane2")
    C.apply(w, ("strike", first.id, "base"))
    assert w.over is None and w.seats[1].hp == C.HEALTH and w.seats[1].gear[0] is None and C.bed(w, 1) is None
    w.seats[1].hp = 1
    C.apply(w, ("strike", second.id, "base"))
    assert w.over == 0 and w.cause == "killed"


def test_oil_ends_the_match_bed_or_no_bed():
    w = world()
    w.seats[1].oil = C.OIL - 2
    steve = put(w, 0, "Compleated Steve", "lane0")
    C.apply(w, ("strike", steve.id, "base"))
    assert w.over == 0 and w.cause == "compleated" and C.bed(w, 1)


def test_you_act_once_a_turn_and_what_you_mine_gets_deeper():
    w = world()
    before = w.seats[0].mats[:]
    C.apply(w, ("mine", C.HILLS))
    assert [b - a for a, b in zip(before, w.seats[0].mats)] == list(C.GROUND[C.HILLS, 1])
    assert w.seats[0].depth[C.HILLS] == 2
    assert not [a for a in C.legal(w) if a[0] in ("mine", "hit")]


def test_what_burns_is_gone_at_daybreak_unless_it_stands_in_the_dark():
    w = world(2 * (C.DAYS + C.NIGHTS) - 1)
    out, cave = put(w, 0, "Zombie", "lane0"), put(w, 0, "Zombie", "lane2")
    C.apply(w, ("end",))
    assert out.id not in w.pieces and cave.id in w.pieces


@pytest.mark.parametrize("mine", DECKS)
def test_every_deck_plays_to_the_end_by_any_moves(mine):
    """Every card meets every deck in random matches: none crashes, and copies never touch the world they came from."""
    rng = random.Random(mine)
    for theirs in DECKS:
        w = C.new_world((DECKS[mine], DECKS[theirs]), rng.getrandbits(32))
        for _ in range(600):
            if w.over is not None:
                break
            act = rng.choice(C.legal(w))
            fork = w.copy()
            C.apply(fork, act)
            C.apply(w, act)
            assert [(p.id, p.hp, p.lane, p.sq) for p in fork.pieces.values()] == [(p.id, p.hp, p.lane, p.sq) for p in w.pieces.values()]


def test_who_went_out_can_be_struck_past_the_walls():
    w = world()
    spider = put(w, 1, "Spider", "lane2")
    for q in (2, 5):
        put(w, 0, "Wall", f"sq{q}")
    C.apply(w, ("mine", C.CAVE))
    C.apply(w, ("end",))
    assert "you" in C.targets_of(w, spider)
    C.apply(w, ("strike", spider.id, "you"))
    assert w.seats[0].hp == C.HEALTH - 2


def test_a_crafted_sword_is_worn_and_there_is_no_second_one():
    w = world()
    C.apply(w, ("craft", "sword", None))
    assert C.fist(w, 0) == C.card("Iron Sword").atk
    assert ("craft", "sword", None) not in C.legal(w)


def test_nothing_goes_past_a_walker():
    w = world()
    warden, walker = put(w, 0, "Warden", "lane0"), put(w, 1, "Phyrexian Walker", "lane0")
    C.apply(w, ("strike", warden.id, walker.id))
    assert walker.id not in w.pieces and w.seats[1].hp == C.HEALTH


def test_fog_opens_a_base_full_of_torches_by_day():
    w = world()
    put(w, 1, "Torch", "sq4")
    fog, monster = hold(w, "Fog Roll"), hold(w, "Zombie")
    assert not any(p.startswith("foe") for p in places(w, monster))
    C.apply(w, ("play", fog, None))
    assert "foe1" in places(w, monster)


def test_armor_keeps_the_oil_off_as_well_as_the_blow():
    """Oil is as much as reaches the player. A Crusader's strike of 2 at a player in Diamond Armor left 2 oil and took no health."""
    w = world(NIGHT)
    crusader = put(w, 0, "Phyrexian Crusader", "foe4")
    w.names = {**w.names, "armor": "Diamond Armor"}
    w.seats[1].gear[C.SLOTS.index(C.ARMOR)] = "armor"
    C.apply(w, ("strike", crusader.id, "you"))
    assert (w.seats[1].hp, w.seats[1].oil) == (C.HEALTH, 0)


@pytest.mark.parametrize("turn, name, aimed", [(NIGHT, "The Man from the Fog", False), (DAY, "The Man from the Fog", True),
                                               (DAY, "Phyrexian Crusader", False), (DAY, "Zombie", True)])
def test_events_cannot_be_aimed_at_what_says_so(turn, name, aimed):
    """The Man from the Fog says that nothing can aim at it in the dark. Strikes kept to it, events did not."""
    w = world(turn)
    m = put(w, 1, name, "lane0")
    putrefy = hold(w, "Putrefy")
    w.seats[0].mats[:] = [9] * 5
    assert (("play", putrefy, m.id) in C.legal(w)) == aimed


def test_the_sword_says_what_it_will_strike_for():
    """Beside a Crafting Table an Iron Sword strikes for 5; the line said 3."""
    w = world()
    put(w, 0, "Crafting Table", "sq6")
    w.seats[0].mats[:] = [1, 0, 1, 0, 0]
    after = w.copy()
    C.apply(after, ("craft", "sword", None))
    assert label(w, ("craft", "sword", None), after).endswith("for 1 wood, 1 iron: your strike deals 5")


def test_a_card_that_takes_a_mob_says_which_it_takes():
    """Glistening Oil said "a mob" and would not take the one inside the player's own base (2026-12-24)."""
    w = world(NIGHT)
    mine = [put(w, 0, "Phantom", f"lane{n}").id for n in range(3)] + [put(w, 0, "Phantom", "foe0").id]
    lanes = [put(w, 1, "Phantom", f"lane{n}").id for n in range(3)]
    inside = put(w, 1, "Phantom", "foe0").id
    takes = {}
    for name, spec in C.CARDS.items():
        if spec.kind == C.EVENT and spec.aim and (found := set(spec.aim(w, 0))) & {*mine, *lanes, inside}:
            takes[name] = (bool(found & set(mine)), set(lanes) <= found, inside in found)
            said = spec.text.lower()
            assert ("enemy mob" in said) != takes[name][0], name
            assert ("in a lane" in said) != takes[name][2], name
    assert {"Glistening Oil", "Putrefy", "TNT Blast", "Disfigure", "Drag to the Dark"} <= set(takes)


def _takes(w: C.World, name: str) -> tuple[str, list[dict]]:
    """``name`` comes into a lit lane of seat 0, reaches the player if it does something then, and the turn ends: who it is, and what the core told of it."""
    w.torch, w.log = [True] * 3, []
    m = put(w, 0, name, "lane0")
    if w.ask:
        C.apply(w, ("choose", w.ask.options[0]))
    if m.card.reached:
        m.card.reached(w, m, 1)
    if m.card.turn_ends:
        m.card.turn_ends(w, m)
    return m.id, w.log


@pytest.mark.parametrize("name", sorted(n for n, c in C.CARDS.items() if c.mob and (c.come or c.chosen or c.reached or c.turn_ends)))
def test_whoever_takes_something_of_the_others_is_named(name):
    """A Ratman took a diamond and a Whispering Wraith tore a card, and the log said only what was gone, not who had it (2026-12-24)."""
    w = world(NIGHT)
    foe = w.seats[1]
    foe.hand, w.names = ["h1", "h2"], {**w.names, "h1": "Iron Golem", "h2": "Spider"}
    put(w, 1, "Wall", "sq0")
    put(w, 1, "Torch", "sq4")
    put(w, 0, "Zombie", "foe5")  # somebody inside, for who loots by them
    mats, stood = list(foe.mats), {p.id for p in w.pieces.values() if p.owner == 1 and p.card.kind == C.BLOCK}
    thief, log = _takes(w, name)
    did = {e["is"] for e in log if thief in (e.get("by"), e.get("id"))}
    assert ("rob" in did) == (foe.mats != mats)
    assert ("discard" in did) == (len(foe.hand) < 2)
    assert ("gust" in did) == (not all(w.torch))
    moved = stood - set(w.pieces) and [p for p in w.pieces.values() if p.owner == 0 and p.card.kind == C.BLOCK]
    assert ("carry" in did) == bool(moved)
    taken = [e for e in log if e["is"] == "rob"]
    assert [a - b for a, b in zip(mats, foe.mats)] == [sum(e["mats"][i] for e in taken) for i in range(5)]


def test_nothing_is_told_as_taken_where_there_is_nothing():
    w = world(NIGHT)
    w.seats[1].mats = [0] * 5
    assert not {"rob", "gain", "discard"} & {e["is"] for name in ("Ratman", "Whispering Wraith") for e in _takes(w, name)[1]}
