"""The bots think inside the live server: a turn may take only so many positions, however the cards lie."""
from __future__ import annotations

import random

import pytest

from src.ai.minecraft import bot, registry, win
from src.ai.minecraft.port import PORT, SEATS
from src.engine import minecraft_core as C
from tests.ai.minecraft.test_world import DAY, hold, put, world


@pytest.fixture
def copied(monkeypatch):
    """How many positions were copied so far. It is a failure, and not a wait, when there are far too many."""
    count, copy = [0], C.World.copy

    def counted(w):
        count[0] += 1
        assert count[0] < 40_000, "thinks without an end"
        return copy(w)

    monkeypatch.setattr(C.World, "copy", counted)
    return count


@pytest.mark.parametrize("dice", range(6))
def test_help_for_a_guest_ends_with_its_time_when_a_card_to_come_would_win(copied, dice):
    """Nine of ten cards in the deck win at once if Fog Roll draws them. Each such deal ended a look before it had begun, so
    the next was twice as wide, till a deal without one met a search that took minutes (2026-12-23). The clock here
    goes by the positions copied, a thousand a second."""
    w = world(DAY)
    me, foe = w.seats
    for p in list(w.pieces):
        C._leave(w, w.pieces[p])
    hold(w, "Fog Roll")
    foe.hp, foe.hand, me.acted, me.mined = 1, [], True, [True] * 3
    cards = ["Cave Dweller"] * 9 + ["Zombie"]
    w.names = {**w.names, **{f"d{n}": name for n, name in enumerate(cards)}}
    me.library = tuple(f"d{n}" for n in range(len(cards)))
    assert win.winning(win.seen(w, 0), 6000) is None
    assert bot.Bot(SEATS[0], "hard", random.Random(dice)).lines(w, 3.0, lambda: copied[0] / 1000)
    assert copied[0] < 10_000


def test_a_turn_is_looked_through_only_so_far(copied, monkeypatch):
    monkeypatch.setattr(bot, "LOOKS", 1000)
    w = world(DAY)
    for lane in range(3):
        put(w, 0, "Wolf Pack", f"lane{lane}")
        put(w, 1, "Zombie", f"lane{lane}")
    for name in ("Iron Golem", "Wolf Pack", "Furnace", "Chest", "Alex's Scout"):
        hold(w, name)
    lines = bot._lines(w, 0, 5000, float)
    assert 1000 <= copied[0] < 1000 + 2000  # from there it goes on as narrow as Regular, to the end of the turn
    assert lines and all(line[-1] == ("end",) for _, line, _ in lines)


# Matches a person played against Hard (two on a slow machine, 2026-12-24, one on 2026-12-25): their decks and seed, and the moves.
PLAYED = {
    "raider": (("compleated", "raider"), 769515086, (
        "mine:2 play:a10:lane2 end mine:2 play:b17:lane2 play:b08:lane2 end mine:0 play:a26:b17 strike:a10:b17 play:a07:lane2 "
        "end step:b08:1 strike:b08:base mine:2 play:b09:lane2 end mine:2 play:a28:lane1 strike:a07:b09 end mine:1 step:b08:0 "
        "strike:b08:base play:b06:foe0 end mine:2 play:a29:foe8 strike:a28:base strike:a10:base end step:b08:1 strike:b08:base "
        "mine:0 play:b02:lane2 end strike:a29:t2 strike:a28:base mine:0 play:a06:lane2 strike:a10:b02 end"
    )),
    "builder": (("builder", "horrors"), 1055116215, (
        "mine:0 play:a04:lane0 play:a02:lane1 choose:sq0 end mine:2 play:b04:lane2 end work:a04 play:a01:lane1 mine:2 "
        "play:a07:lane1 strike:a07:base strike:a02:base end mine:2 play:b13:lane2 strike:b04:base play:b00:lane0 end "
        "strike:a07:base strike:a04:b00 mine:2 play:a11:sq6 craft:sword strike:a02:base strike:a01:base end"
    )),
    "miner": (("miner", "compleated"), 178478380, (
        "mine:0 play:a03:lane2 work:a03 play:a00:lane0 play:a04:lane2 play:a19 end mine:2 play:b23:a03 end hit:2:a03 "
        "strike:a04:base play:a05:lane2 work:a00 craft:torch:sq3 craft:torch:sq5 craft:torch:sq1 end mine:2 play:b14:sq6 end "
        "work:a04 craft:sword hit:0:base play:a02:lane0 strike:a00:base strike:a02:base strike:a05:you end mine:0 "
        "play:b19:lane1 end work:a02 hit:2:base strike:a00:you strike:a04:base end strike:b19:base mine:2 play:b27:lane1 "
        "play:b11:foe1 end hit:2:you strike:a00:base strike:a02:base strike:a04:you strike:a05:you end strike:b19:base "
        "strike:b27:base mine:1 play:b15:sq8 strike:b11:you end work:a04 work:a02 hit:1:b11 play:a12:lane1 play:a06:lane1 "
        "strike:a00:base end"
    )),
}


#: The two lists as they were dealt then: a move names a card by its place in the shuffled deck.
THEN = {name: [card for card in twice for _ in range(2)] + rest for name, twice, rest in (
    ("builder", ("Steve's Helper", "Villager Mason", "Panda Forager", "Wolf Pack", "Village Reinforcements", "Crafting Table", "Furnace", "Farm Plot",
                 "Chest", "Village Watchtower", "Iron Door", "Beacon", "Alex's Scout"), ["Snow Golem"] + ["Iron Golem"] * 3),
    ("horrors", ("Hollowed Villager", "Whispering Wraith", "Shadow Crawler", "Sleep-Stealer", "Ratman", "Cave Dweller", "The Man from the Fog",
                 "Herobrine", "Fog Roll", "Drag to the Dark", "Goatman's Hex", "Skinwalker", "Creeper Ambush"), ["Wither Skeleton"] + ["Lost Soul"] * 3))}


def played(match: str, at: int):
    """That match after so many moves."""
    decks, seed, moves = PLAYED[match]
    game = registry.new_game(tuple({**registry.DECKS, **THEN}[d] for d in decks), seed)
    for move in moves.split()[:at]:
        PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == move))
    return game


@pytest.mark.parametrize("match, at", [("raider", 31), ("raider", 42), ("builder", 28)])
def test_hard_plays_its_turn_to_the_end_when_its_time_is_gone(match, at):
    """It ended its turn with a mob in hand it could pay for and a strike not made, since its time was up in the middle of
    a line. Without any time at all its turn is still worth as much as Regular's, and nothing is left that would help."""
    game = played(match, at)
    seat, worth = C.to_move(game.world), {}
    for level, spent in (("regular", 0.0), ("hard", 1.0)):
        line = bot.plan(game.world, seat, bot.LEVELS[level], random.Random(1), lambda: spent)
        w = game.world.copy()
        for act in line[:-1]:
            C.apply(w, act)
        worth[level] = bot.value(w, seat)
    assert worth["hard"] >= worth["regular"]
    for act in bot.sensible(w):
        if act != ("end",):
            c = w.copy()
            C.apply(c, act)
            assert bot.value(c, seat) <= worth["hard"], act


def test_hard_does_not_end_its_turn_where_what_lies_open_fells_it():
    """At 3 health it went alone into the cave beside the Allay that then felled it, and there were turns to live by: it had
    looked for their win for 300 moves, found none, and believed that there was none (critic 14i, 2026-12-25)."""
    w = played("miner", 61).world
    seat = w.me
    for act in bot.plan(w, seat, bot.LEVELS["hard"], random.Random(0), float):
        C.apply(w, act)
    assert w.over is None and w.me != seat
    assert win.winning(win.seen(w, seat), 20_000) is None


@pytest.mark.parametrize("creeper", ["Creeper", "Hidden Creeper"])
@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_creeper_beside_the_player_does_not_wait(level, creeper):
    """It stood beside a player for four turns: as it lay in wait it counted for more than its one blow (2026-12-24)."""
    w = world(DAY)
    w.seats[0].mats, w.seats[0].acted, w.seats[0].mined = [0] * 5, True, [True] * 3
    hidden = put(w, 0, creeper, "foe0")
    for lane in (1, 2):  # its blow takes nobody else with it
        put(w, 1, "Zombie", f"lane{lane}")
    line = bot.plan(w, 0, bot.LEVELS[level], random.Random(1))
    assert ("strike", hidden.id, "you") in line


@pytest.mark.parametrize("dice", range(3))
def test_hard_keeps_a_card_that_destroys_for_something_worth_it(dice):
    """The first turn of a match a person played (2026-12-24): a Putrefy went into their Bed for 2 of its 6, before anything else of theirs stood there."""
    game = registry.new_game((registry.DECKS["compleated"], registry.DECKS["raider"]), 1435903477)
    for move in ("mine:2", "play:a04:lane1", "craft:torch:lane2"):
        PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == move))
    w = game.world
    assert "Putrefy" in [w.names[c] for c in w.seats[w.me].hand]
    line = bot.plan(w, w.me, bot.LEVELS["hard"], random.Random(dice), float)
    assert not any(act[0] == "play" and w.names[act[1]] == "Putrefy" for act in line)


@pytest.mark.parametrize("dice", range(2))
def test_hard_still_spends_it_where_it_is_worth_it(dice):
    w = world(DAY)
    w.seats[1].hand, w.seats[0].mats = [], [0, 1, 1, 1, 0]
    golem = put(w, 1, "Iron Golem", "lane1")
    card = hold(w, "Putrefy")
    assert ("play", card, golem.id) in bot.plan(w, 0, bot.LEVELS["hard"], random.Random(dice), float)
