"""What went wrong at the table with Minecraft, and must not again."""
from __future__ import annotations

import random

import pytest

from src.ai.minecraft import bot, port
from src.cards.minecraft.world import DECKS
from src.engine import minecraft_core as C

ME, FOE = 0, 1


def position(decks, turn, mine, theirs, pieces, torch) -> C.World:
    w = C.new_world(tuple(DECKS[d] for d in decks), 5)
    for pid in list(w.pieces):
        C._leave(w, w.pieces[pid])
    w.turn, w.me, w.torch = turn, ME, list(torch)
    for seat, side in ((ME, mine), (FOE, theirs)):
        s = w.seats[seat]
        s.hp, s.mats, s.depth, s.out = side["hp"], list(side["mats"]), list(side["depth"]), side.get("out")
        deck = [*s.hand, *s.library]
        s.hand = [deck.pop(next(i for i, c in enumerate(deck) if w.names[c] == name)) for name in side["hand"]]
        s.library = tuple(deck)
    for seat, name, place, hp, tired in pieces:
        m = C.raise_token(w, seat, name, place)
        m.hp, m.fresh, m.tired = hp, False, tired
    for name in mine.get("gear", ()):
        w.names[name] = name
        C.wear(w, ME, name)
    w.ask = None
    return w


# Both are Hard's own, out of matches it threw away.
POSITIONS = {
    "a creeper inside and two blazes in the forest": lambda: position(
        ("miner", "raider"), 6,
        dict(hp=7, mats=[1, 0, 0, 0, 0], depth=[2, 1, 3], hand=["Ender Dragon", "Diamond Sword", "Diamond Armor", "Warden"], gear=["Iron Sword", "Iron Pickaxe"]),
        dict(hp=19, mats=[0, 0, 0, 0, 1], depth=[1, 2, 3], hand=["Blood Moon", "Phantom", "Pillager Patrol"], out=1),
        [(FOE, "Bed", "sq7", 6, False), (ME, "Furnace", "sq2", 4, False), (ME, "Torch", "sq5", 1, False), (FOE, "Blaze", "lane0", 3, False),
         (FOE, "Blaze", "lane0", 3, False), (ME, "Shulker Sentry", "lane1", 4, False), (FOE, "Creeper", "foe7", 1, False)],
        (False, False, True)),
    "one health left, a guard in every lane and an enderman inside": lambda: position(
        ("builder", "raider"), 12,
        dict(hp=1, mats=[8, 1, 1, 5, 1], depth=[3, 1, 3], hand=["Furnace", "Beacon", "Alex's Scout"]),
        dict(hp=12, mats=[0, 0, 1, 1, 1], depth=[1, 2, 3], hand=["Phantom", "Wither", "Zombie", "Zombie", "Ravager"], out=1),
        [(ME, "Panda Forager", "lane0", 2, False), (FOE, "Spider", "lane1", 2, True), (FOE, "Enderman", "foe0", 3, True), (ME, "Torch", "sq8", 1, False),
         (ME, "Torch", "sq2", 1, False), (ME, "Torch", "sq3", 1, False), (ME, "Panda Forager", "lane1", 2, False), (ME, "Villager Mason", "lane2", 3, False),
         (ME, "Wall", "sq4", 4, False)],
        (True, True, True)),
}


@pytest.mark.parametrize("name", POSITIONS)
def test_hard_lives_when_it_can(name):
    for k in range(3):
        w = POSITIONS[name]()
        for act in bot.plan(w, ME, bot.LEVELS["hard"], random.Random(k))[:-1]:
            C.apply(w, act)
        for deal in range(4):
            c = bot._next_turn(w, ME, deal)
            bot.answer(c)
            assert c.over != FOE


def test_what_a_blow_does_can_be_told_apart_when_a_name_has_a_comma():
    w = position(("compleated", "builder"), 0, dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[]), dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[]),
                 [(ME, "Glissa, the Traitor", "lane0", 3, False), (FOE, "Iron Golem", "lane0", 7, False)], (False,) * 3)
    mine, theirs = w.pieces.values()
    act = ("strike", mine.id, theirs.id)
    after = w.copy()
    C.apply(after, act)
    said = port.label(w, act, after)
    changes = said[said.rindex("(") + 1:-1].split("; ")
    assert len(changes) == 2
    assert [c.startswith(name) for c, name in zip(changes, ("Iron Golem ", "your Glissa, the Traitor "))] == [True, True]


def refusal(w: C.World, name: str):
    game = port.MinecraftGame(w)
    return next(a for a in port.PORT.legal(game, port.PORT.decision(game)) if a.label == f"Play {name}" and a.disabled_reason)


def test_a_monster_kept_out_by_a_torch_names_the_torch_until_it_is_struck_out():
    hand = ["Carnophage"]
    mine, theirs = dict(hp=20, mats=[1, 0, 0, 0, 0], depth=[1] * 3, hand=hand), dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position(("compleated", "builder"), 0, mine, theirs, [], (False, False, True))
    no = refusal(w, "Carnophage")
    assert no.targets == ("torch2",) and "strike the torch out" in no.disabled_reason
    assert ("hit", C.CAVE, "torch") in C.legal(w)
    C.apply(w, ("hit", C.CAVE, "torch"))
    assert [a for a in C.legal(w) if a[0] == "play"], "in the dark it comes"

    guarded = position(("compleated", "builder"), 0, mine, theirs, [(FOE, "Snow Golem", "lane2", 5, False)], (False, False, True))
    no = refusal(guarded, "Carnophage")
    assert no.targets == ("torch2",) and "guard" in no.disabled_reason

    poor = position(("compleated", "builder"), 0, {**mine, "mats": [0] * 5}, theirs, [], (False, False, True))
    assert refusal(poor, "Carnophage").targets == (), "it is not the light that keeps it"
