"""What went wrong at the table with Minecraft, and must not again."""
from __future__ import annotations

import random
import re

import pytest

from src.ai.minecraft import bot, port, win
from src.ai.minecraft.port import PORT, SEATS
from src.cards.minecraft.world import DECKS
from src.engine import minecraft_core as C
from src.table.game import Setup
from src.table.games.minecraft import GAME, words_across
from src.table.match import Match
from tests.table.two_readings import faults

ME, FOE = 0, 1


def position(decks, turn, mine, theirs, pieces, torch) -> C.World:
    w = C.new_world(tuple(DECKS[d] for d in decks), 5)
    for pid in list(w.pieces):
        C._leave(w, w.pieces[pid])
    w.turn, w.me, w.torch = turn, ME, list(torch)
    for seat, side in ((ME, mine), (FOE, theirs)):
        s = w.seats[seat]
        s.hp, s.mats, s.depth, s.out, s.oil = side["hp"], list(side["mats"]), list(side["depth"]), side.get("out"), side.get("oil", 0)
        deck = [*s.hand, *s.library]
        s.hand = [deck.pop(next(i for i, c in enumerate(deck) if w.names[c] == name)) for name in side["hand"]]
        s.library = tuple(deck)
    for seat, name, place, hp, tired in pieces:
        m = C.raise_token(w, seat, name, place)
        m.hp, m.fresh, m.tired = hp, False, tired
    for seat, side in ((ME, mine), (FOE, theirs)):
        for name in side.get("gear", ()):
            w.names[f"{seat}{name}"] = name
            C.wear(w, seat, f"{seat}{name}")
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


def test_hard_takes_a_win_that_lies_on_the_table():
    """Hard's own turn, 2026-12-22: it struck with what stood there and kept the Blood Moon and the Phantom in its hand."""
    for k in range(3):
        w = position(
            ("raider", "raider"), 8,
            dict(hp=20, mats=[1, 0, 0, 2, 1], depth=[2, 1, 3], hand=["Blood Moon", "Blood Moon", "Skeleton Archer", "Phantom"]),
            dict(hp=11, mats=[0, 1, 1, 1, 1], depth=[1, 2, 3], hand=["Monster Spawner", "Blood Moon", "Creeper Ambush"], out=1),
            [(FOE, "Skeleton Archer", "lane2", 2, True), (FOE, "Wither", "lane2", 5, True), (ME, "Ravager", "lane1", 6, False),
             (FOE, "Torch", "sq8", 1, False), (ME, "Hollowed Villager", "lane1", 2, False), (FOE, "Spider", "foe0", 3, False)],
            (False, False, False))
        next(m for m in w.pieces.values() if m.card.name == "Ravager").atk = 6  # it has grown
        for act in bot.plan(w, ME, bot.LEVELS["hard"], random.Random(k)):
            C.apply(w, act)
        assert w.over == ME


def test_hard_does_not_end_its_turn_dead_to_what_lies_open():
    """Hard's own turn, 2026-12-22: nine health, their diamond sword and two small mobs in the forest, and it went mining there
    with nobody on guard."""
    for k in range(3):
        w = position(
            ("compleated", "miner"), 15,
            dict(hp=9, mats=[0, 0, 1, 1, 0], depth=[2, 3, 3], hand=[
                "Phyrexian Crusader", "Glissa, the Traitor", "Sheoldred, the Whispering One", "Vorinclex, Voice of Hunger", "Putrefy",
                "Glissa, the Traitor", "Carnophage", "Compleated Villager", "Phyrexian Walker", "Phyrexian Arena"]),
            dict(hp=6, mats=[8, 3, 5, 11, 1], depth=[3, 3, 3], hand=["Diamond Armor", "Ender Dragon", "Warden", "Shulker Sentry"], out=2,
                 gear=["Diamond Sword", "Diamond Armor", "Iron Pickaxe"]),
            [(FOE, "Bed", "sq7", 6, False), (FOE, "Allay Courier", "lane0", 1, True), (FOE, "Shulker Sentry", "lane0", 1, True),
             (ME, "Sheoldred, the Whispering One", "foe1", 5, False), (FOE, "Steve's Helper", "lane0", 3, True), (FOE, "Torch", "sq3", 1, False),
             (ME, "Atraxa, Grand Unifier", "lane2", 3, False), (ME, "Compleated Steve", "foe2", 3, False), (FOE, "Torch", "sq5", 1, False)],
            (True, True, True))
        for act in bot.plan(w, ME, bot.LEVELS["hard"], random.Random(k)):
            C.apply(w, act)
        assert w.over is None and win.winning(win.seen(w, ME), 20000) is None


@pytest.mark.parametrize("mover", [ME, FOE])
def test_a_mob_that_goes_back_to_hand_is_not_told_as_destroyed(mover):
    """The second evening, 2026-12-23: an Iron Golem that a Shulker Sentry sent back was told as "7 → 0", before the strike and after it."""
    bare = dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position(("builder", "miner"), 1, bare, bare, [], (False,) * 3)
    w.me = mover
    golem, sentry = (next(c for c, name in w.names.items() if name == n) for n in ("Iron Golem", "Shulker Sentry"))
    for seat, cid in ((ME, golem), (FOE, sentry)):
        w.seats[seat].library = tuple(c for c in w.seats[seat].library if c != cid)
        C.put(w, seat, cid, w.card(cid), "lane0").fresh = False
    act, after = ("strike", *((golem, sentry) if mover == ME else (sentry, golem))), w.copy()
    C.apply(after, act)
    assert golem in after.seats[ME].hand
    for reader in (ME, FOE):
        assert "Iron Golem back to hand" in port.label(w, act, after, reader)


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


@pytest.mark.parametrize("deck, name, why", [("builder", "Panda Forager", "Folk come only where it is lit"), ("compleated", "Carnophage", "Monsters come only where it is dark")])
def test_a_mob_that_may_come_elsewhere_says_why_not_here(deck, name, why):
    bare = dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position((deck, "raider"), 4, {**bare, "mats": [5] * 5, "hand": [name]}, bare, [], (True, False, False))
    game = port.MinecraftGame(w)
    lanes = {a.placement: a.disabled_reason for a in port.PORT.legal(game, port.PORT.decision(game)) if a.source == w.seats[ME].hand[0] and a.placement.startswith("lane")}
    lit = why.startswith("Folk")
    assert lanes == {"lane0": None if lit else why, "lane1": why if lit else None, "lane2": why if lit else None}


def test_a_monster_kept_out_by_a_torch_names_the_torch_until_it_is_struck_out():
    hand = ["Carnophage"]
    mine, theirs = dict(hp=20, mats=[1, 0, 0, 0, 0], depth=[1] * 3, hand=hand), dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position(("compleated", "builder"), 0, mine, theirs, [], (False, False, True))
    no = refusal(w, "Carnophage")
    assert no.targets == ("torch2",)
    assert no.disabled_reason == "Monsters come only into the dark, and a torch lights the cave. Strike it out first."
    assert ("hit", C.CAVE, "torch") in C.legal(w)
    C.apply(w, ("hit", C.CAVE, "torch"))
    assert [a for a in C.legal(w) if a[0] == "play"], "in the dark it comes"

    guarded = position(("compleated", "builder"), 0, mine, theirs, [(FOE, "Snow Golem", "lane2", 5, False)], (False, False, True))
    no = refusal(guarded, "Carnophage")
    assert no.targets == ("torch2",)
    assert no.disabled_reason == "Monsters come only into the dark, and a torch lights the cave. Destroy its guard, Snow Golem, then strike it out."
    assert ("hit", C.CAVE, "torch") not in C.legal(guarded)
    C.destroy(guarded, next(iter(guarded.pieces.values())))
    assert ("hit", C.CAVE, "torch") in C.legal(guarded)

    poor = position(("compleated", "builder"), 0, {**mine, "mats": [0] * 5}, theirs, [], (False, False, True))
    assert refusal(poor, "Carnophage").targets == (), "it is not the light that keeps it"


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_bot_opens_a_guarded_lane_with_its_lost_soul(level):
    """A hand of monsters by day, the cave lit behind a guard: the second evening's turn without a move, 2026-12-23."""
    for k in range(3):
        w = position(("horrors", "raider"), 0, dict(hp=20, mats=[4, 2, 1, 1, 0], depth=[2, 2, 2], hand=["Lost Soul", "Ratman", "Whispering Wraith", "Sleep-Stealer"]),
                     dict(hp=20, mats=[1, 1, 0, 0, 0], depth=[2] * 3, hand=[]), [(FOE, "Spider", "lane2", 3, False)], (False, False, True))
        for act in bot.plan(w, ME, bot.LEVELS[level], random.Random(k))[:-1]:
            C.apply(w, act)
        came = [m.card.name for m in C.mobs(w, ME)]
        assert not w.torch[C.CAVE] and "Lost Soul" in came and len(came) > 1


def test_what_a_monster_does_to_a_torch_is_said_before_it_comes():
    bare = dict(hp=20, mats=[9] * 5, depth=[1] * 3, hand=[])
    w = position(("horrors", "builder"), 0, {**bare, "hand": ["Lost Soul", "Herobrine"]}, bare, [], (True, False, True))
    said = {a.id.split(":", 2)[2]: a.label for a in port.PORT.legal(port.MinecraftGame(w), port.PORT.decision(port.MinecraftGame(w))) if a.label.startswith("Play Lost Soul")}
    assert "the torch in the cave goes out" in said["lane2"] and "the torch in the forest goes out" in said["lane0"] and "torch" not in said["lane1"]
    C.apply(w, ("play", next(c for c, n in w.names.items() if n == "Lost Soul" and c in w.seats[ME].hand), "lane2"))
    w.torch[C.CAVE] = w.torch[C.HILLS] = True
    w.fog = w.turn + 1  # Herobrine comes in the dark
    act = next(a for a in C.legal(w) if a[0] == "play" and w.names[a[1]] == "Herobrine")
    after = w.copy()
    C.apply(after, act)
    assert "the torches in all lanes go out" in port.label(w, act, after)


# ── the Skinwalker may stay what it is ──────────────────────────────────────

def skin_comes(*others: tuple[int, str, str], level: str = "regular") -> Match:
    """A match in which you have just played a Skinwalker beside ``others``, tokens or not, of either side."""
    match = Match("0" * 16, Setup("minecraft", ("horrors", "raider"), ME, level, 3))
    w = match.game.world
    for seat, name, place in others:
        C.raise_token(w, seat, name, place).fresh = False
    w.me, w.ask, w.names["skin"], w.seats[ME].mats = ME, None, "Skinwalker", [9] * 5
    w.seats[ME].hand.append("skin")
    match._listed = PORT.legal(match.game, PORT.decision(match.game))
    match._add(None, "still", "")
    match._publish()
    assert match.act("play:skin:lane2") is None  # the cave is dark by day too
    return match


def test_skinwalker_may_stay_what_it_is():
    match = skin_comes((ME, "Lost Soul", "lane1"))
    soul, stay = match.legal()
    assert [soul.label, stay.label] == ["Skinwalker: choose your Lost Soul", "Skinwalker: stay what it is"]
    seen = [match.preview(m.id)["board"]["cards"]["skin"] for m in (soul, stay)]
    assert [(c["name"], c["attack"], c["health"]) for c in seen] == [("Lost Soul", 1, 1), ("Skinwalker", 2, 2)]
    assert match.act(stay.id) is None
    after = match.game.world
    assert after.pieces["skin"].card.name == "Skinwalker" and after.ask is None


@pytest.mark.parametrize("others", [(), ((FOE, "Skinwalker", "lane1"),)])
def test_skinwalker_asks_nothing_where_it_would_change_nothing(others):
    assert skin_comes(*others).game.world.ask is None


@pytest.mark.parametrize("level", ["regular", "hard"])
@pytest.mark.parametrize("other, becomes", [("Lost Soul", "Skinwalker"), ("Iron Golem", "Iron Golem")])
def test_a_bot_copies_only_what_is_better(other, becomes, level):
    game = skin_comes((FOE, other, "lane1")).game
    said = GAME.bot(SEATS[ME], "horrors", level, 3).decide(game, PORT.decision(game), PORT)
    assert PORT.apply(game, said).ok
    assert game.world.pieces["skin"].card.name == becomes


def test_a_guest_is_told_that_a_skinwalker_may_stay():
    game = skin_comes((FOE, "Lost Soul", "lane1")).game
    assert "Skinwalker: stay what it is" in GAME.listed(PORT.legal(game, PORT.decision(game)))
    assert [line[0].label for line in GAME.lines(game, SEATS[ME], "", 5.0, 3)][0] == "Skinwalker: stay what it is"


@pytest.mark.parametrize("known", [False, True])
def test_a_strike_that_shows_a_card_of_theirs_cannot_be_taken_back(known):
    """The Whispering Wraith takes the last card they drew: strike, read its name, take the strike back."""
    match = skin_comes()
    w = match.game.world
    wraith = C.raise_token(w, ME, "Whispering Wraith", "lane0")
    wraith.fresh, lost = False, w.seats[FOE].hand[-1]
    w.seats[FOE].shown = frozenset({lost} if known else ())
    match._listed = PORT.legal(match.game, PORT.decision(match.game))
    match._publish()
    strike = next(a for a in match.legal() if a.id == f"strike:{wraith.id}:base")
    assert match.preview(strike.id)["sure"] == known
    assert match.act(strike.id) is None
    assert match.board()["foe"]["graveyard"][-1] == lost
    assert (match.undo_refusal is None) == known


# ── what the page paints is what the rules then do ──────────────────────────

def seen_by_me(w: C.World) -> dict:
    return GAME.board(port.MinecraftGame(w), SEATS[ME])


@pytest.mark.parametrize("name, place, night, struck", [
    (None, "", False, True), ("Panda Forager", "lane2", False, False), ("Panda Forager", "lane0", False, True),
    ("Iron Golem", "lane0", False, False),  # guards from another lane
    ("The Man from the Fog", "lane2", True, True),  # stands there, and in the dark guards nobody
])
def test_who_is_painted_as_open_in_a_lane_is_who_can_be_struck_there(name, place, night, struck):
    bare = dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position(("builder", "raider"), 4 if night else 0, {**bare, "out": 2}, bare, [(ME, name, place, 3, False)] if name else [], (False,) * 3)
    zombie = C.raise_token(w, FOE, "Zombie", "lane2")
    zombie.fresh = False
    said = seen_by_me(w)["you"]["open"]
    w.me = FOE
    assert (("strike", zombie.id, "you") in C.legal(w)) == struck == said


@pytest.mark.parametrize("inside", [None, "Zombie", "Sleep-Stealer"])
def test_the_heart_says_whether_they_wake_at_0(inside):
    bare = dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position(("horrors", "builder"), 4, bare, {**bare, "hp": 1}, [(FOE, "Bed", "sq7", 6, False)] + ([(ME, inside, "foe5", 2, False)] if inside else []), (False,) * 3)
    awake = seen_by_me(w)["foe"]["kept_awake_by"]
    assert (awake and w.pieces[w.grid[FOE][awake]].card.name) == (inside if inside == "Sleep-Stealer" else None)
    w.seats[FOE].hp = 0
    C._settle(w)
    assert (w.over == ME) == bool(awake) and (w.seats[FOE].hp == C.HEALTH) == (not awake)


@pytest.mark.parametrize("turn, fog", [(0, False), (3, False), (5, True), (7, True)])
def test_the_hour_and_the_fog_come_and_go_when_their_numbers_say(turn, fog):
    bare = dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position(("horrors", "builder"), turn, bare, bare, [(ME, "Torch", "sq4", 1, False)], (True,) * 3)
    w.me = turn % 2
    if fog:
        C.fog(w)
    clock = seen_by_me(w)["clock"]
    changes, lifts = clock["turns_until_next"], clock["fog_lifts_in"]
    assert changes > 0 and (lifts > 0) == fog
    for gone in range(1, max(changes, lifts) + 1):
        C.apply(w, ("end",))
        assert (C.night(w) != (clock["now"] == "night")) == (gone >= changes)
        assert C.lane_lit(w, 0) == (gone >= lifts)


@pytest.mark.parametrize("beside", [[], ["Furnace"], ["Vorinclex, Voice of Hunger"], ["Furnace", "Vorinclex, Voice of Hunger"]])
@pytest.mark.parametrize("lane", range(3))
def test_what_lies_over_the_ground_is_what_mining_it_brings(lane, beside):
    bare = dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position(("compleated", "builder"), 0, bare, bare, [(ME, name, "lane1" if "," in name else "sq0", 4, False) for name in beside], (True,) * 3)
    for depth in range(1, C.DEEPEST + 1):
        ground, had = seen_by_me(w)["lanes"][lane]["you"], w.seats[ME].mats[:]
        before = w.copy()
        C.apply(w, ("mine", lane))
        got = tuple(now - was for now, was in zip(w.seats[ME].mats, had))
        assert ground["gives"] == {name: n for name, n in zip(C.MATERIALS, got) if n}
        assert port.label(before, ("mine", lane), w).endswith(": " + port.materials(got))
        deeper = seen_by_me(w)["lanes"][lane]["you"]["gives"]
        assert ground["gives_deeper"] == (deeper if depth < C.DEEPEST else None)
        C.apply(w, ("end",)), C.apply(w, ("end",))


@pytest.mark.parametrize("lit, by_you, why", [(False, False, "Folk mine only where it is lit"), (True, True, "It was mined this turn"), (True, False, None)])
def test_a_worker_that_cannot_mine_its_ground_says_why(lit, by_you, why):
    bare = dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position(("builder", "raider"), 4, bare, bare, [(ME, "Steve's Helper", "lane0", 3, False), (FOE, "Zombie", "lane0", 2, False)], (lit, False, False))
    helper = next(m for m in w.pieces.values() if m.owner == ME)
    if by_you:
        C.apply(w, ("mine", 0))
    game = port.MinecraftGame(w)
    there = [a for a in port.PORT.legal(game, port.PORT.decision(game)) if a.source == helper.id and a.placement == "ground0"]
    assert [a.disabled_reason for a in there] == [why]


@pytest.mark.parametrize("beside", [[], ["Crafting Table"], ["Enchanting Table"], ["Crafting Table", "Enchanting Table"]])
def test_what_can_be_crafted_shows_what_is_then_crafted(beside):
    bare = dict(hp=20, mats=[9] * 5, depth=[1] * 3, hand=[])
    w = position(("builder", "miner"), 0, bare, bare, [(ME, name, f"sq{q}", 3, False) for q, name in enumerate(beside)], (False,) * 3)
    before = seen_by_me(w)
    for recipe, place in (("wall", "sq4"), ("sword", None)):
        C.apply(w, ("craft", recipe, place))
    after, shown = seen_by_me(w), before["cards"]
    assert after["cards"][w.grid[ME][4]]["health"] == shown["wall"]["health"]
    sword = after["cards"][after["you"]["gear"]["weapon"]]
    assert shown["sword"]["says"] == sword["says"] == f"Your strike deals {after['you']['strike']}."
    paid = {m: n - after["you"]["materials"][m] for m, n in before["you"]["materials"].items()}
    assert paid == {m: sum(before["you"]["crafts"][r].get(m, 0) for r in ("wall", "sword")) for m in paid}


def test_a_card_of_theirs_speaks_to_whoever_reads_it():
    """A stranger reads "you" as himself: on their cards, wherever those lie, you is the reader, and no word means him that calls him somebody else."""
    crooked = {n: a for n, d in C.CARDS.items() if (a := words_across(d) or d.text) and re.search(r"\b(other player|other base|enemy|the player)\b|\blit for you", a)}
    assert crooked == {}
    by_hand = ("Beacon", "Explore Map", "Strip Mine", "Find Diamonds")
    plain = [d for n, d in C.CARDS.items() if d.text and n not in by_hand and not re.search(r"other (player|base)|the player|enemy", d.text)]
    assert len(plain) > 30 and [wrong for d in plain for wrong in faults(d.text, words_across(d))] == []

    bare = dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=["Chest"])
    w = position(("builder", "builder"), 4, bare, {**bare, "gear": ["Diamond Sword"]}, [(ME, "Bed", "sq7", 6, False), (FOE, "Bed", "sq7", 6, False), (ME, "Chest", "sq0", 4, False), (FOE, "Chest", "sq0", 4, False),
                                                        (FOE, "Enchanting Table", "sq1", 4, False), (FOE, "Wither", "lane1", 6, False)], (False,) * 3)
    board = seen_by_me(w)
    said = {side: {c["name"]: c.get("across", c["says"]) for c in board["cards"].values() if c.get("side") == side} for side in ("you", "foe")}
    assert (said["you"]["Chest"], said["foe"]["Chest"]) == ("When your turn begins, you draw a card.", "When their turn begins, they draw a card.")
    assert said["foe"]["Wither"] == "As it comes, you take 1 for each other monster they have."
    assert said["you"]["Bed"] == "" and said["foe"]["Bed"].startswith("When they would fall, they wake here")
    worn = board["cards"][board["foe"]["gear"]["weapon"]]
    assert worn["across"].startswith(f"Their strike deals {board['foe']['strike']}.") and "across" not in board["cards"][board["you"]["hand"][0]]


def played_through(seeds, most: int = 160):
    """Positions of matches played at random, each at a decision to be made."""
    for seed in seeds:
        rng = random.Random(seed)
        game = port.MinecraftGame(C.new_world(tuple(DECKS[d] for d in rng.sample(list(DECKS), 2)), seed))
        for _ in range(most):
            if game.world.over is not None:
                break
            moves = PORT.legal(game, PORT.decision(game))
            yield game, moves
            able = [a for a in moves if not a.disabled_reason]
            PORT.apply(game, rng.choice([a for a in able if a.kind != "end_turn"] or able) if rng.random() < .9 else able[-1])


def test_whatever_stands_against_you_is_struck_or_says_truly_why_not():
    """The first ten minutes of a new player, 2026-12-24: red corners lay under a player out of reach, and a click there moved the mob."""
    said = set()
    for game, moves in played_through(range(24)):
        w = game.world
        if w.ask:
            continue
        me, foe, named = w.me, 1 - w.me, lambda x: w.pieces[x].card.name if x in w.pieces else ""  # noqa: E731
        meets = {how: [SEATS[foe] if q is None else w.grid[foe][q] for q in at] for how, at in GAME.board(game, SEATS[me])["you"]["meets"].items()}
        sources = [m for m in C.mobs(w, me) if C.targets_of(w, m)] + ([None] if not w.seats[me].acted else [])
        for m in sources:
            own = [a for a in moves if a.kind in ("strike", "hit") and a.source == (m.id if m else SEATS[me])]
            at = {}
            for a in own:
                at.setdefault(a.placement or a.targets[0], set()).add(a.disabled_reason)
            theirs = {f"base{n}" for n in range(3)} | {f"torch{n}" for n in range(3) if w.torch[n]} | {SEATS[foe]} | {p.id for p in C.mobs(w, foe)}
            if m and m.lane is None:
                theirs |= {p for p in w.grid[foe] if p and w.pieces[p].owner == foe}
            assert theirs <= set(at) and all(len(whys) == 1 for whys in at.values()), "each of them is one or the other"
            for a in own:
                after = w.copy()
                after.log = []
                if not a.disabled_reason and a.placement and a.placement.startswith("base"):
                    C.apply(after, next(x for x in C.legal(w, every=True) if port.act_id(x) == a.id))
                    hit = next((e for e in after.log if e["is"] in ("hurt", "die", "player")), {})  # none of them: their armor took it
                    climbs = m is not None and "climbs" in m.card.keys
                    assert meets["climbs" if climbs else "walks"][int(a.placement[-1])] == hit.get("id", SEATS[foe])
                elif why := a.disabled_reason:
                    said.add(re.sub(r"^.* (?=guards?|stands in)|(forest|hills|cave)", "", why))
                    if name := re.match(r"(.+) guards", why):
                        assert any(not b.disabled_reason and b.targets and named(b.targets[0]) == name[1] for b in own), why
                    if name := re.match(r"Their (.+) stands in the way", why):
                        assert name[1] in {named(meets[how][int(b.placement[-1])]) for how in meets for b in own if not b.disabled_reason and b.placement}, why
                    if lane := re.match(r"Strike their open base down the (\w+)", why):
                        n = C.LANES.index(lane[1])
                        assert at[f"base{n}"] == {None} and SEATS[foe] in (meets["walks"][n], meets["climbs"][n]), why
    assert len(said) >= 7, said


@pytest.mark.parametrize("struck, health, zombie, child", [
    ("Zombie Child", 1, 3, True), ("Zombie Child", 1, 1, False), ("Iron Golem", 7, 3, False)])
def test_a_zombie_leaves_a_child_only_where_its_card_says_so(struck, health, zombie, child):
    """The first ten minutes of a new player, 2026-12-24: a Zombie destroyed a mob and fell in the same blow, and no child came. The card had not said why."""
    assert C.card("Zombie").text.startswith("When its strike destroys a mob and it survives, a Zombie Child")
    bare = dict(hp=20, mats=[0] * 5, depth=[1] * 3, hand=[])
    w = position(("raider", "builder"), 0, bare, bare, [(ME, "Zombie", "lane0", zombie, False), (FOE, struck, "lane0", health, False)], (False,) * 3)
    mine, theirs = w.pieces.values()
    C.apply(w, ("strike", mine.id, theirs.id))
    assert (theirs.id not in w.pieces, mine.id in w.pieces) == ((True, zombie > 2) if struck == "Zombie Child" else (False, False))
    assert [m.card.name for m in C.mobs(w, ME) if m is not mine] == (["Zombie Child"] if child else [])


def test_whoever_changes_a_players_health_is_named():
    """Two went at the draw and Sheoldred stood there as if it were nothing to her (2026-12-24): what is no blow says who does it."""
    named = set()
    for game, _ in played_through(range(20)):
        w = game.world
        act = random.Random(len(named)).choice(C.legal(w))
        for one in {act, ("end",)} & set(C.legal(w)) or {act}:
            after = w.copy()
            after.log = []
            C.apply(after, one)
            for k, e in enumerate(after.log):
                if e["is"] == "heal" and after.log[k - 1]["is"] != "reaches":
                    assert w.seats[e["seat"]].hp + sum(x["n"] for x in after.log[:k] if x["is"] == "heal") >= C.HEALTH, "nothing to heal"
                if e["is"] == "player" and after.log[k - 1]["is"] == "reaches":
                    assert after.log[k - 1]["seat"] == e["seat"]
                    named.add(w.names[after.log[k - 1]["id"]])
                elif e["is"] == "player":
                    assert any(x["is"] in ("strike", "hit", "shoots") for x in after.log[:k])
    assert "Sheoldred, the Whispering One" in named and len(named) >= 3, named
