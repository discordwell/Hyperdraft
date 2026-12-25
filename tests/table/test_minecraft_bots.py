"""The computer that plays Minecraft against you: what it did wrong in a match, and must not again (December 2026). Each position stands here as it was."""
from __future__ import annotations

import random

import pytest

from src.ai.minecraft import bot, registry, win
from src.ai.minecraft.port import PORT, SEATS
from src.engine import minecraft_core as C
from tests.table.minecraft_scene import FOE, ME, Scene


def plays(w: C.World, level: str = "hard", dice: int = 0, spent: float = 0.0) -> list[tuple]:
    """The turn that it plays from here."""
    line = bot.plan(w, w.me, bot.LEVELS[level], random.Random(dice), lambda: spent)
    for act in line:
        C.apply(w, act)
    return line


def falls(w: C.World, seat: int) -> bool:
    """Whether what lies open to ``seat`` is enough for the other side to win in the turn that now begins."""
    return w.over == 1 - seat or win.winning(win.seen(w, seat), 20_000) is not None


# ---- matches a person played against Hard (24 and 25): their decks and seed, and the moves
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
    "compleated": (("compleated", "raider"), 1435903477, "mine:2 play:a04:lane1 craft:torch:lane2"),
}

#: The two lists as they were dealt then: a move names a card by its place in the shuffled deck.
THEN = {name: [card for card in twice for _ in range(2)] + rest for name, twice, rest in (
    ("builder", ("Steve's Helper", "Villager Mason", "Panda Forager", "Wolf Pack", "Village Reinforcements", "Crafting Table", "Furnace", "Farm Plot",
                 "Chest", "Village Watchtower", "Iron Door", "Beacon", "Alex's Scout"), ["Snow Golem"] + ["Iron Golem"] * 3),
    ("horrors", ("Hollowed Villager", "Whispering Wraith", "Shadow Crawler", "Sleep-Stealer", "Ratman", "Cave Dweller", "The Man from the Fog",
                 "Herobrine", "Fog Roll", "Drag to the Dark", "Goatman's Hex", "Skinwalker", "Creeper Ambush"), ["Wither Skeleton"] + ["Lost Soul"] * 3))}


def played(match: str, at: int) -> C.World:
    """That match after so many moves."""
    decks, seed, moves = PLAYED[match]
    game = registry.new_game(tuple({**registry.DECKS, **THEN}[d] for d in decks), seed)
    for move in moves.split()[:at]:
        PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == move))
    return game.world


# ---- it lives when it can, and wins when it can

# 22: Hard threw both of these away. A Creeper inside the base and two Blazes in the forest, or one health left and a guard in every lane.
@pytest.mark.parametrize("scene", [
    dict(mine="Furnace sq2, Torch sq5, Shulker Sentry lane1", theirs="Blaze lane0, Blaze lane0, Creeper foe7", beds=(FOE,), gear="Iron Sword, Iron Pickaxe",
         hand="Ender Dragon, Diamond Sword, Diamond Armor, Warden", their_hand="Blood Moon, Phantom, Pillager Patrol", mats="1w", their_mats="1d", hp=7, their_hp=19,
         turn=6, torches=(2,), decks=("miner", "raider"), depth=((2, 1, 3), (1, 2, 3)), out=1),
    dict(mine="Panda Forager lane0-2, Panda Forager lane1-2, Villager Mason lane2, Torch sq8, Torch sq2, Torch sq3, Wall sq4", theirs="Spider lane1-1/tired, Enderman foe0/tired", beds=(),
         hand="Furnace, Beacon, Alex's Scout", their_hand="Phantom, Wither, Zombie, Zombie, Ravager", mats="8w1s1i5r1d", their_mats="1i1r1d", hp=1, their_hp=12,
         turn=12, torches=(0, 1, 2), depth=((3, 1, 3), (1, 2, 3)), out=1),
], ids=["a Creeper inside", "one health left"])
def test_hard_lives_when_it_can(scene):
    w = Scene(**scene).w
    plays(w)
    assert not falls(w, ME)


# 22: nine health, their Diamond Sword and two small mobs in the forest, and it went mining there with nobody on guard.
def test_hard_does_not_end_its_turn_dead_to_what_lies_open():
    s = Scene(mine="Sheoldred, the Whispering One foe1, Atraxa, Grand Unifier lane2-2, Compleated Steve foe2",
              theirs="Allay Courier lane0/tired, Shulker Sentry lane0-3/tired, Steve's Helper lane0/tired, Torch sq3, Torch sq5",
              hand="Phyrexian Crusader, Glissa, the Traitor, Sheoldred, the Whispering One, Vorinclex, Voice of Hunger, Putrefy, Carnophage, Compleated Villager, Phyrexian Walker, Phyrexian Arena",
              their_hand="Diamond Armor, Ender Dragon, Warden, Shulker Sentry", their_gear="Diamond Sword, Diamond Armor, Iron Pickaxe", beds=(FOE,), hp=9, their_hp=6,
              mats="1i1r", their_mats="8w3s5i11r1d", turn=15, torches=(0, 1, 2), decks=("compleated", "miner"), depth=((2, 3, 3), (3, 3, 3)), out=2)
    s.w.me = ME
    plays(s.w)
    assert not falls(s.w, ME)


# 25: at 3 health it went alone into the cave beside the Allay that then felled it. It had looked for their win for 300 moves and believed that there was none.
def test_hard_looks_for_their_win_until_it_knows():
    w = played("miner", 61)
    seat = w.me
    plays(w)
    assert w.over is None and w.me != seat and not falls(w, seat)


# 22: it struck with what stood there, and kept the Blood Moon and the Phantom that win in its hand.
def test_hard_takes_a_win_that_lies_on_the_table():
    s = Scene(mine="Ravager lane1, Hollowed Villager lane1", theirs="Skeleton Archer lane2/tired, Wither lane2/tired, Torch sq8, Spider foe0", beds=(), their_hp=11,
              hand="Blood Moon, Blood Moon, Skeleton Archer, Phantom", their_hand="Monster Spawner, Blood Moon, Creeper Ambush", mats="1w2r1d", their_mats="1s1i1r1d",
              turn=8, decks=("raider", "raider"), depth=((2, 1, 3), (1, 2, 3)), out=1)
    ravager = s.piece("Ravager")
    ravager.atk, ravager.hp = 6, 6  # it has grown
    plays(s.w)
    assert s.w.over == ME


# ---- it plays its turn to the end, and a card for what it is worth

# 24: it ended its turn with a mob in hand that it could pay for and a strike not made, since its time was up in the middle of a line.
@pytest.mark.parametrize("match, at", [("raider", 31), ("builder", 28)])
def test_hard_plays_its_turn_to_the_end_when_its_time_is_gone(match, at):
    start = played(match, at)
    seat, worth = start.me, {}
    for level, spent in (("regular", 0.0), ("hard", 1.0)):
        w = start.copy()
        for act in bot.plan(w, seat, bot.LEVELS[level], random.Random(1), lambda: spent)[:-1]:
            C.apply(w, act)
        worth[level] = bot.value(w, seat)
    assert worth["hard"] >= worth["regular"]
    for act in bot.sensible(w):
        if act != ("end",):
            after = w.copy()
            C.apply(after, act)
            assert bot.value(after, seat) <= worth["hard"], act


# 23: a hand of monsters by day and the cave lit behind a guard, and its turn went by without a move.
def test_it_opens_a_guarded_lane_with_its_lost_soul():
    s = Scene(theirs="Spider lane2", hand="Lost Soul, Ratman, Whispering Wraith, Sleep-Stealer", mats="4w2s1i1r", their_mats="1w1s", decks=("horrors", "raider"), torches=(2,))
    came = [s.w.names[act[1]] for act in plays(s.w, "regular") if act[0] == "play"]
    assert not s.w.torch[C.CAVE] and "Lost Soul" in came and len(came) > 1


# 24: a Creeper stood beside a player for four turns: as it lay in wait it counted for more than its one blow.
@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_creeper_beside_the_player_does_not_wait(level):
    s = Scene(mine="Creeper foe0", theirs="Zombie lane1, Zombie lane2", their_gear="Diamond Armor", mats="0w").do("mine 0")  # half of its blow, and nobody else falls with it
    assert s.act("strike Creeper > you") in plays(s.w, level)


# 24: in the first turn of a match a Putrefy went into their Bed for 2 of its 6, before anything else of theirs stood there.
def test_hard_keeps_a_card_that_destroys_for_something_worth_it():
    w = played("compleated", 3)
    assert "Putrefy" in [w.names[c] for c in w.seats[w.me].hand]
    assert not any(act[0] == "play" and w.names[act[1]] == "Putrefy" for act in plays(w))
    s = Scene(hand="Putrefy", theirs="Iron Golem lane1", mats="1s1i1r1d")
    assert s.act("play Putrefy > their Iron Golem") in plays(s.w)


# 22: a Skinwalker 2/2 became a Lost Soul 1/1 since one stood there.
@pytest.mark.parametrize("level, other, becomes", [("regular", "Lost Soul", "Skinwalker"), ("hard", "Lost Soul", "Skinwalker"), ("regular", "Iron Golem", "Iron Golem")])
def test_it_copies_only_what_is_better(level, other, becomes):
    s = Scene(hand="Skinwalker", theirs=f"{other} lane1").do("play Skinwalker > lane2")
    plays(s.w, level)
    assert s.piece("Skinwalker").card.name == becomes


# ---- it ends

# 23: a visiting AI asked for help and waited for minutes, and the server grew by 648 MB. Nine of ten cards in the deck win at once if Fog Roll draws them:
# each such deal ended a look before it had begun, so the next was twice as wide. The clock here goes by the positions copied, a thousand a second.
def test_help_for_a_guest_ends_with_its_time_when_a_card_to_come_would_win(monkeypatch):
    copied, copy = [0], C.World.copy

    def counted(w):
        copied[0] += 1
        assert copied[0] < 10_000, "thinks without an end"
        return copy(w)
    s = Scene(hand="Fog Roll", deck=", ".join(["Cave Dweller"] * 9 + ["Zombie"]), their_hp=1, beds=())
    s.w.seats[ME].acted, s.w.seats[ME].mined = True, [True] * 3
    assert win.winning(win.seen(s.w, ME), 6000) is None
    monkeypatch.setattr(C.World, "copy", counted)
    for dice in (3, 11):  # these come upon such a deal
        copied[0] = 0
        assert bot.Bot(SEATS[ME], "hard", random.Random(dice)).lines(s.w, 3.0, lambda: copied[0] / 1000)
