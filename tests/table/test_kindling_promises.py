"""What Kindling promises at the table: the numbers on a creature are what happens, what cannot be done says why, and nothing hidden is shown.
Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import json
import random
import re
from dataclasses import replace

import pytest

from src.ai.kindling.port import PORT, KindlingGame, move_id, new_game
from src.cards.kindling import BOOK, DECKS, words
from src.engine import kindling_core as C
from src.table.game import Setup, table_game
from src.table.games.kindling import _counted, _more, board, printed
from src.table.match import Match
from tests.client import client_source
from tests.table.kindling_drops import written
from tests.table.kindling_scene import moves, offered, scene, told

RULES = table_game("kindling")


# --- Every move, and what is hidden ------------------------------------------------------------------------------------------------------

def test_every_move_offered_can_be_made_and_every_card_gets_played():
    """Promise: no move raises, and each card and form is met somewhere."""
    rng, met, decks = random.Random(9), set(), list(DECKS)
    for seed in range(72):
        game = new_game((decks[seed % 6], decks[seed // 6 % 6]), seed)
        while (d := PORT.decision(game)) is not None and game.st.turn < 90:
            assert PORT.apply(game, rng.choice([a for a in PORT.legal(game, d) if not a.disabled_reason])).ok
            met |= {b.form.id for s in game.st.sides for b in s.beings()} | {c.id for s in game.st.sides for _, c in s.pile}
            met |= {game.st.place[1].id} if game.st.place else set()
    in_decks = {c for d in DECKS.values() for c in d.cards}
    assert in_decks | {f.id for c in in_decks for f in BOOK.grows.get(c, ())} <= met


def test_who_brings_one_forward_goes_itself_as_when_it_steps():
    """Capelet, touched, opened a list with "bring Capelet forward" over the ones it could bring, and the pull to the front cost two lights (2026-12-28)."""
    st = scene("nobody", "acornguard", bench=["capelet", "flitter"], lights=("rain", "moon", "moon", "sun"))
    by = {a.id: a for a in offered(KindlingGame(st)) if a.kind == "power"}
    assert {(a.source, a.placement, *a.targets) for a in by.values()} == {("y00", "front"), ("y00", None, "y01")}


def test_a_seat_is_shown_nothing_hidden():
    """A card taken unseen was told by its id, which said which it was (22nd). And dealing the hidden again leaves the same moves, also in whether they turn something up:
    Call the Pack said beforehand that there was no creature among the six (2026-12-29)."""
    game, rng, unseen, moved = new_game(("storm", "thieves"), 4), random.Random(1), {}, 0
    for _ in range(120):
        if (d := PORT.decision(game)) is None:
            break
        for me, seat in enumerate(("p1", "p2")):
            foe = game.st.sides[1 - me]
            hidden = {h[0] for h in foe.hand} | {h[0] for s in game.st.sides for h in s.deck}
            if C.to_move(game.st) == (1 - me, "take"):
                hidden |= {h[0] for h in game.st.looking}
            assert not RULES.board(game, seat)["cards"].keys() & hidden
            unseen[seat] = hidden
        world, here = KindlingGame(game.st.copy()), offered(game)
        PORT.redeal(world, d.seat, rng)
        assert [(a.id, a.label, a.chance) for a in offered(world)] == [(a.id, a.label, a.chance) for a in here]
        before, move, other = game.copied(), rng.choice([a for a in here if not a.disabled_reason]), "p1" if d.seat == "p2" else "p2"
        PORT.apply(game, move)
        moved += move.kind == "take"
        named = {e.get("id") for e in RULES.beats(before, game, move, other)} & unseen[other]
        assert named <= RULES.board(game, other)["cards"].keys(), (move.kind, named)
    assert moved


def _holds(shown, real, where=""):
    """Where what is shown as sure is not so. A list whose length is not sure is told by what surely is in it."""
    if isinstance(shown, dict) and ("unsure" in shown or "maybe" in shown):
        return []
    if isinstance(shown, dict) and isinstance(real, dict):
        return [x for k in shown for x in (_holds(shown[k], real[k], f"{where}.{k}") if k in real else [f"{where}.{k}"])]
    if isinstance(shown, list) and isinstance(real, list):
        if any(isinstance(x, dict) and ("unsure" in x or "maybe" in x) for x in shown) and where.split(".")[-1] in ("hand", "looking", "used"):
            return [f"{where}: {x}" for x in shown if isinstance(x, str) and x not in real]
        return [f"{where}: {shown} is {real}"] if len(shown) != len(real) else [x for i, (a, b) in enumerate(zip(shown, real)) for x in _holds(a, b, f"{where}[{i}]")]
    return [] if shown == real else [f"{where}: {shown} is {real}"]


@pytest.mark.parametrize("deck, card", [("fen", "secondhelping"), ("tent", "secondhelping"), ("thieves", "bargain"), ("storm", "deepbreath"), ("storm", "pack"), ("thieves", "slipaway"),
                                        ("fen", "indexowl"), ("orchard", "archive"), ("dawn", "secondhelping")])
def test_what_a_preview_calls_sure_is_so_in_every_deal(deck, card):
    """Second Helping, held over a creature, filled the cups of what it could become with a leaf and a moon: three deals of three had given these two (2026-12-29)."""
    st = scene("sizzle", "acornguard", hand=[card], bench=["munch", "flitter"], foe_bench=["petal"])
    for n in range(6):
        random.Random(n).shuffle(st.sides[0].deck)
        st.sides[0].deck = [(f"d{i}", BOOK.cards[c]) for i, c in enumerate(random.Random(n).sample(DECKS[deck].cards, 9 + 5 * n))]
        match = Match("0" * 16, Setup("kindling", (deck, "storm"), 0, "regular", n))
        there = KindlingGame(st.copy())
        match.now = replace(match.now, game=there, mover="p1", moves=tuple(offered(there)))
        turns_up = [a for a in match.legal() if a.source == "h0" and a.chance and not a.disabled_reason]
        assert turns_up
        for move in turns_up:
            shown, false = match.preview(move.id)["board"], set()
            for deal in range(100):
                world = KindlingGame(st.copy())
                PORT.redeal(world, "p1", random.Random(f"{n} {deal}"))
                PORT.apply(world, move)
                if (by_itself := RULES.forced(world, PORT.decision(world), offered(world))) is not None:
                    PORT.apply(world, by_itself)
                false |= set(_holds(shown, RULES.board(world, "p1")))
            assert not false, (move.label, sorted(false)[:4])


# --- What cannot be done, and what is asked ----------------------------------------------------------------------------------------------

def test_what_cannot_be_done_says_why():
    """A feeding that cannot be and a front that cannot leave were refused without a word (22nd)."""
    st = scene("clockwright", "acornguard", hand=["temper", "nightstone"], bench=["stormchaser"], lights=["ember"] * 4)
    st.sides[1].ghosts = [("g", BOOK.cards["sizzle"], BOOK.cards["sizzle"])]
    st.sides[0].front.asleep, st.sides[0].fed = True, 1
    off = {a.id: a.disabled_reason for a in offered(KindlingGame(st)) if a.disabled_reason}
    assert BOOK.cards["clockwright"].name in off["step:x0:y00"] and off["feed:g"] == off["feed:h0"]
    assert [a.disabled_reason for a in offered(KindlingGame(st)) if a.source == "h1" and a.kind == "play"] == ["Only to be fed, and you have fed this turn"]


def test_what_the_deck_feeds_counts_as_feeding():
    """What a charm fed out of the deck set nothing off (22nd). Petal heals the one in front each time it is fed."""
    st = scene("twiglet", "acornguard", hand=["secondhelping"], bench=["petal"])
    st.sides[0].front.hurt = 5
    C.do(st, C.Move("play", "h0", ("y00",)))
    assert st.sides[0].front.hurt == 0 and C.feeds(st, 0) == 1, "and your own feeding is still to come"


def test_a_strike_that_asks_is_told_as_still_to_come():
    """Asked who comes to the front in the middle of their turn, one read that they had attacked already (24th)."""
    st = scene("sizzle", "bookdrop", hand=["firecracker"], foe_bench=["windup"])
    st.sides[1].front.hurt = 2
    for move, may in ((C.Move("play", "h0", ("x1",)), True), (C.Move("attack", "x0"), False)):  # each fells the one in front
        after = st.copy()
        C.do(after, move)
        shown = board(KindlingGame(after), "p2")
        assert (shown["whose"], shown["deciding"], shown["turn_of"], shown["attack_may_come"]) == ("you", "promote", "foe", may)


def test_a_strike_asks_which_only_where_both_do_something():
    """Stoke hits for less than Burn Everything: behind enough guard only one of them does anything, and it was asked for all the same (24th)."""
    st, asked = scene("furnace", "fenking", lights=("ember",) * 4), set()
    for guard in range(13):
        st.sides[1].front.guard = guard
        does = {}
        for m in moves(st, "attack"):
            after = st.copy()
            C.do(after, m)
            foe = after.sides[1].front
            does[move_id(m)] = foe is None or C.left(after, foe) < C.left(st, st.sides[1].front)
        listed = {a.id: not a.disabled_reason for a in RULES.hand.legal(KindlingGame(st), RULES.hand.decision(KindlingGame(st))) if a.kind == "attack"}
        assert listed == (does if any(does.values()) else dict.fromkeys(does, True))
        asked.add(sum(does.values()))
    assert asked == {0, 1, 2}


def played(seed: int) -> tuple[Match, set[str]]:
    """A whole match of two who play anyhow, and the kinds of question in it that had one answer."""
    decks, r, single = list(DECKS), random.Random(seed), set()
    match = Match("0" * 16, Setup("kindling", (decks[seed % len(decks)], r.choice(decks)), 0, "regular", seed))
    match.bots = {}
    while match.ended is None:
        legal = [a for a in match.legal(match.mover) if not a.disabled_reason]
        single |= {legal[0].kind} if len(legal) == 1 else set()
        assert match.act(r.choice([a for a in legal if a.kind != "end_turn"] or legal).id, match.mover) is None
    return match, single


def test_a_question_with_one_answer_is_not_asked(monkeypatch):
    """Who comes to the front, of one on the bench, and which card is taken, of one (24th). A match of before, when it was asked and written down
    as a move, plays out the same."""
    with monkeypatch.context() as before:
        before.setattr(type(RULES), "forced", lambda *_: None)
        then, single = played(18)
    assert single >= {"promote", "take"} and not played(18)[1] & {"promote", "take"}
    now = Match.replay(then.id, then.setup, then.log)
    assert [(s.by, s.label, s.board) for s in now.steps] == [(s.by, s.label, s.board) for s in then.steps] and now.ended == then.ended


# --- Numbers -----------------------------------------------------------------------------------------------------------------------------

def test_the_numbers_on_a_creature_are_what_happens():
    """The number at a paw was not what the attack did, and what it was made of did not add up to it; a shadow did not show what then stands
    there (23rd, 24th). Held in positions of a match with each deck."""
    struck, grown = set(), set()
    for seed, deck in enumerate(DECKS):
        r = random.Random(seed)
        game = new_game((deck, r.choice(list(DECKS))), seed)
        while PORT.decision(game) is not None and game.st.turn < 60:
            st, legal = game.st, [a for a in offered(game) if not a.disabled_reason]
            side, seat = st.active, f"p{st.active + 1}"
            for i, b in ((i, b) for i, s in enumerate(st.sides) for b in s.beings()):
                for a in b.form.attacks if st.sides[1 - i].front is None else ():
                    parts = dict(_more(st, i, b, a))
                    assert "falls" in parts or not _counted(st, i, b, a) or C.force(st, i, b, a) == _counted(st, i, b, a) + sum(parts.values())
            cards = board(game, seat)["cards"] if any(a.kind in ("attack", "grow") for a in legal) else {}
            for move in [a for a in legal if a.kind == "attack" and st.sides[1 - side].front]:
                shown, attack = cards[move.source]["attacks"][move.modes[0]], st.sides[side].front.form.attacks[move.modes[0]]
                if attack.hit and any(d.op == "hurt" and d.who in ("foe", "everyone else") for d in attack.does):
                    continue  # what else it does to the one in front is told beside its number
                after = game.copied()
                PORT.apply(after, move)
                at = st.sides[1 - side].front.id if attack.hit else move.targets[0]
                assert shown["damage"] == sum(e["n"] for e in after.last if e["kind"] == "hurt" and e["id"] == at and e.get("by") == move.source), (shown, after.last)
                struck.add(attack.name)
            for move in [a for a in legal if a.kind == "grow"]:
                shown = next(f for f in cards[move.source]["can_become"] if move.placement == f"form_{f['form']}")
                after = game.copied()
                PORT.apply(after, move)
                if now := board(after, seat)["cards"].get(move.source):  # else it went back to the hand
                    assert (shown["health"], shown.get("attack", {}).get("damage")) == (now["health"], (now["attacks"] or [{}])[-1].get("damage")), shown["name"]
                    grown.add(shown["form"])
            PORT.apply(game, r.choice([a for a in legal if a.kind != "end_turn"] or legal))
    assert struck and grown


def test_two_blows_of_which_the_second_is_harder_are_told_as_both():
    """The first one stings back, and whoever holds a grudge hits harder once hurt (23rd)."""
    st = scene("twinblade", "quillkit", lights=["ember"] * 4)
    st.sides[0].front.gifts, st.sides[1].front.gifts = ("grudge",), ("sting", "sap", "sap", "sap")
    game, foe = KindlingGame(st), st.sides[1].front
    said, move = board(game, "p1")["cards"]["x0"]["attacks"][0]["damage"], next(a for a in offered(game) if a.kind == "attack")
    PORT.apply(game, move)
    assert foe.hurt == said and f"{said} damage" in move.label


def test_a_power_shines_only_while_it_can_be_used():
    """It shone on a creature without a light to pay for it (24th)."""
    st = scene("cogbubble", "acornguard", bench=["sizzle"], lights=["rain"])
    ready = lambda: bool(board(KindlingGame(st), "p1")["cards"]["x0"].get("powers_left"))
    assert ready()
    st.sides[0].front.lights = ()
    assert not ready()
    st.sides[0].front.lights = ("rain",)
    C.do(st, moves(st, "power")[0])
    assert not ready()


@pytest.mark.parametrize("facing", ("windup", "acornguard"))
def test_whoever_a_blow_hurts_can_be_struck_at(facing):
    """Alley Reaper hurts one that is hurt, and could only be sent at the one in front: that said 0 (24th). Every attack and every charm that hurts,
    at a bench of three; behind Acornguard nobody there can be hurt, and nobody is offered."""
    reaches, charms = set(), [c for c in BOOK.cards.values() if c.kind == C.CHARM and any(d.op == "hurt" for d in c.does)]
    for form in [c for c in BOOK.cards.values() if c.kind == C.KIN and c.attacks]:
        st = scene(form.id, facing, hand=[c.id for c in charms], bench=["sip"], foe_bench=["sizzle", "munch", "bookdrop"], lights=["ember", "rain", "leaf", "sun", "moon"] * 2)
        enemies = {b.id for b in st.sides[1].beings()}
        for b in st.sides[1].beings():
            b.hurt = 1
        game = KindlingGame(st)
        shown = board(game, "p1")["cards"]["x0"]["attacks"]
        for move in [a for a in offered(game) if not a.disabled_reason and a.kind in ("attack", "play")]:
            strikes, after = move.kind == "attack", game.copied()
            PORT.apply(after, move)
            until = next((n for n, e in enumerate(after.last) if e["kind"] == "turn"), None)
            hurt = {e["id"] for e in after.last[:until] if e["kind"] == "hurt" and e.get("by") == ("x0" if strikes else None)} & enemies
            can = enemies & {*move.targets, *(shown[move.modes[0]].get("also", ()) if strikes else ())}
            assert hurt - {"x1"} == can - {"x1"}, (move, after.last)
            assert "x1" in can or "x1" not in hurt and (not strikes or form.attacks[move.modes[0]].hit == 0), move
            reaches |= hurt - {"x1"} if strikes else set()
    assert bool(reaches) == (facing == "windup")


# --- What is told ------------------------------------------------------------------------------------------------------------------------

def test_who_did_it_is_told_and_after_the_last_candle_nobody_draws():
    """A sting and what falls taking some along were told as nobody's doing, a charm's as somebody's; and one more card was drawn after the end (23rd)."""
    hurts = lambda st, move: [(e["id"], e.get("by")) for e in told(st, move) if e["kind"] == "hurt"]
    falls = scene("musketeer", "cackle", lights=["ember"])
    falls.sides[1].front.hurt = 1
    for st in (falls, scene("sizzle", "musketeer")):
        assert hurts(st, C.Move("attack", "x0", n=0)) == [("x1", "x0"), ("x0", "x1")]
    assert hurts(scene("sizzle", "bookdrop", hand=["firecracker"]), C.Move("play", "h0", ("x1",))) == [("x1", None)]
    for candles in (2, 1):
        st = scene("sizzle", "bookdrop", hand=["firecracker"], bench=["carrion"], foe_bench=["windup"])  # who draws at any fall, too
        st.sides[1].front.hurt, st.sides[1].candles = 2, candles
        kinds = [e["kind"] for e in told(st, C.Move("play", "h0", ("x1",)))]
        assert ("draw" in kinds[kinds.index("candles"):]) == (st.winner is None) == (candles == 2)


def test_a_card_speaks_to_the_one_who_reads_it():
    """Their creature said "your deck" and meant theirs (23rd). Mine and what I hold are as printed. On every card, and in what its ghost gives, whoever
    is "you" where it is printed is "they" across the table, and an enemy there is "you"."""
    named = lambda text, who: len(re.findall(rf"\b(?:{who})\b", text, re.I))
    for card in BOOK.cards.values():
        here, there = printed(card), printed(card, mine=False)
        for says, across in ((here["text"], there.get("across", there["text"])), *([(here["haunt"]["text"], there["haunt"]["text"])] if card.haunt else [])):
            assert named(across, "they|them|theirs?") >= named(says, "you|yours?") and named(across, "you|yours?") >= named(says, "enemy|enemies"), card.name
            assert not named(across, "enemy|enemies"), card.name
    st = scene("munch", "munch", bench=["bookdrop"], foe_bench=["bookdrop"], hand=["bookdrop"])
    for i in (0, 1):
        st.sides[i].pile = [(f"p{i}", BOOK.cards["bookdrop"])]
    cards = board(KindlingGame(st), "p1")["cards"]
    assert all("your deck" in cards[id]["text"] and "across" not in cards[id] for id in ("y00", "p0", "h0"))
    assert all("their deck" in cards[id]["across"] for id in ("y10", "p1"))
    for f in cards["y10"]["can_become"]:
        assert cards[f.get("look", f["form"])].get("across", "") == words.across(BOOK.cards[f["form"]])


def test_the_recorded_moves_are_what_the_rules_say():
    """What the page is tested with: every charm, place and crystal in the hand, before and after feeding."""
    assert json.loads(client_source("recorded/kindling.json")) == written(), "write it down anew: python -m tests.table.kindling_drops"
