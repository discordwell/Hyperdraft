"""Finance's port (``src/ai/finance/port.py``): its actions are the engine's, mapped field by field, and
round-trip through their ``id``; every enabled action it lists is taken; forced answers are given only
where Pass, or No blocks, is all the other seat may do; and ``CHANCE_CARDS`` is what the chance census
finds.

- The round trip: every action of FIN-7's 22-game property run (games 0 to 21 of
  ``tests/test_finance_actions.py``'s run) maps to an ``Action`` and decodes back to the one ``FinAction``.
- At every decision of 20 more games of that run (22 to 41), the bot port's ``main``, ``respond`` and ``choice``
  lists equal the engine's, mapped, and ``ENGINE_PORT``'s lists equal the engine's at every decision.
- The chance census: each served card is played (or activated) from the hand of a fixed mid-game
  position on a fork, with its seat's own choices answered by the first option, while a spy counts the
  game's RNG draws; the card is a chance card when that drew from the RNG, drew a card, took a card out of a
  library (with or without an event) or showed its seat a card of a library in a choice.
"""
from __future__ import annotations

import random

import pytest

from src.ai.core.fork import fork
from src.ai.core.port import Action, Decision
from src.ai.finance import registry as R
from src.ai.finance.port import CHANCE_CARDS, ENGINE_PORT, PORT, action_of, answer_forced, decode
from src.cards.finance import FINANCE_CARDS
from src.engine import finance
from src.engine import finance_actions as A
from src.engine.types import EventType, ZoneType
from tests.test_finance_actions import DECISION_CAP, TURN_CAP, _pairing, deal, started


def _random_games(n: int, first: int = 0):
    """Games ``first`` to ``first + n - 1`` of FIN-7's property run (``tests/test_finance_actions.py``: its
    pairings, deals and random-legal choices, the RNG drawn as its fork sample draws it), yielding
    (game, decision) at every decision."""
    for k in range(first, first + n):
        deck_a, deck_b = _pairing(k)
        game = deal(deck_a, deck_b, 9000 + k)
        A.start(game)
        rng = random.Random(k)
        decisions = 0
        while (d := A.decision(game)) is not None and game.state.turn_number <= TURN_CAP \
                and decisions < DECISION_CAP:
            yield game, d
            enabled = [a for a in A.legal_actions(game, d.seat) if a.disabled_reason is None]
            if decisions % 4 == 0:
                rng.sample(enabled, min(len(enabled), 6))
            assert A.apply(game, rng.choice(enabled)).ok
            decisions += 1


def test_every_action_of_22_random_games_round_trips_through_its_id():
    met = 0
    for game, d in _random_games(22):
        for fa in A.legal_actions(game, d.seat):
            back = decode(action_of(game, fa))
            assert back == fa and back.blocks == fa.blocks, (fa, back)
            met += 1
    assert met > 2000


def test_the_ports_lists_are_the_engines_mapped():
    for game, d in _random_games(20, 22):
        engine = [action_of(game, fa) for fa in A.legal_actions(game, d.seat)]
        decision = Decision(d.seat, d.kind)
        assert ENGINE_PORT.legal(game, decision) == engine
        if d.kind in ("main", "respond", "choice"):
            assert PORT.legal(game, decision) == engine


def test_every_enabled_action_the_port_lists_is_taken():
    checked = 0
    for game, d in _random_games(6, 42):
        decision = PORT.decision(game)
        for action in PORT.legal(game, decision):
            if action.disabled_reason is None:
                assert PORT.apply(fork(game), action).ok, action
                checked += 1
    assert checked > 300


def test_an_action_not_offered_is_refused_and_changes_nothing():
    game = started()
    me, _them = game.turn_manager.turn_order
    from tests.ai.finance.test_fork import digest
    before = digest(game)
    assert not PORT.apply(game, Action("nonsense", "", "play")).ok
    assert not PORT.apply(game, action_of(game, A.FinAction("block", me))).ok
    assert digest(game) == before


def test_a_forced_answer_is_given_only_where_pass_or_no_blocks_is_all_there_is():
    """``answer_forced`` passes a respond only when Pass is its one enabled action and answers a block only
    when no Trader can block; anything else is left to the seat."""
    answered = left = 0
    for game, d in _random_games(20, 48):
        if d.kind not in ("respond", "block"):
            continue
        enabled = [a for a in A.legal_actions(game, d.seat) if a.disabled_reason is None]
        forced = (all(a.kind == "pass" for a in enabled) if d.kind == "respond"
                  else [a.blocks for a in enabled] == [()])
        copy = fork(game)
        other = next(pid for pid in copy.state.players if pid != d.seat)
        answer_forced(copy, other)
        after = A.decision(copy)
        moved = after != d or copy.state.event_log[-1:] != game.state.event_log[-1:]
        assert moved == forced, (d, [a.label for a in enabled])
        answered += forced
        left += not forced
    assert answered and left


def test_the_bots_port_answers_the_opponents_forced_pass_after_its_own_order():
    """A line that casts an Order runs on through the opponent's window when the opponent can only pass."""
    seen = 0
    for game, d in _random_games(20, 68):
        if d.kind != "main":
            continue
        for fa in A.legal_actions(game, d.seat):
            if fa.kind != "play" or fa.disabled_reason is not None:
                continue
            copy = fork(game)
            result = PORT.apply(copy, action_of(copy, fa))
            assert result.ok
            after = A.decision(copy)
            other = next(pid for pid in copy.state.players if pid != d.seat)
            if after is not None and after.seat == other and after.kind == "respond":
                assert not _only_pass_enabled(copy, other)
            if "FIN_CARD_CAST" in result.events:
                seen += 1
    assert seen > 10


def _only_pass_enabled(game, seat) -> bool:
    return all(a.kind == "pass" for a in A.legal_actions(game, seat) if a.disabled_reason is None)


def test_facts_name_the_staged_order_and_the_digest_tells_two_staged_orders_apart():
    """Two positions that differ only in which Order waits in the slot (in no zone's list) digest alike
    without the port's facts, and apart with them."""
    import copy as copying

    from src.ai.core.fork import state_digest

    game = started("FINA_dark_arbitrage", "FINA_quant", 3)
    me, _them = game.turn_manager.turn_order
    cd = FINANCE_CARDS["Iceberg Order"]
    order = game.create_object(name=cd.name, owner_id=me, zone=ZoneType.HAND,
                               characteristics=cd.characteristics, card_def=cd)
    _stage(game, order)
    other = fork(game)
    staged = other.state.objects[order.id]
    swap = FINANCE_CARDS["Hidden Aggression"]
    staged.name, staged.card_def, staged.characteristics = swap.name, swap, copying.deepcopy(swap.characteristics)
    assert (PORT.facts(game)["dark_pool"], PORT.facts(other)["dark_pool"]) == ("Iceberg Order", "Hidden Aggression")
    assert state_digest(game, A.state_facts(game)) == state_digest(other, A.state_facts(other))
    assert state_digest(game, PORT.facts(game)) != state_digest(other, PORT.facts(other))


def _stage(game, obj) -> None:
    game.state.zones[f"hand_{obj.owner}"].objects.remove(obj.id)
    obj.zone = ZoneType.EXILE
    finance.set_dark_pool(game.state, obj.id)


def test_the_view_holds_no_object_id_and_names_the_staged_order_only_to_its_stager():
    game = started("FINA_dark_arbitrage", "FINA_quant", 3)
    me, them = game.turn_manager.turn_order
    cd = FINANCE_CARDS["Iceberg Order"]
    order = game.create_object(name=cd.name, owner_id=me, zone=ZoneType.HAND,
                               characteristics=cd.characteristics, card_def=cd)
    _stage(game, order)
    mine, theirs = PORT.view(game, me), PORT.view(game, them)
    ids = set(game.state.objects) | set(game.state.players)
    for view in (mine, theirs):
        assert not any(i in view.facts for i in ids)
    assert mine.data["dark_pool"] == {"seat": 0, "card": "Iceberg Order"}
    assert theirs.data["dark_pool"] == {"seat": 0, "card": None}
    assert isinstance(theirs.data["players"][0]["hand"], int) and isinstance(mine.data["players"][0]["hand"], list)


def test_known_lists_are_each_seats_whole_list():
    match = R.build_match(4, "FINA_quant", "FINA_high_frequency", R.BOTS["random"](1, ""), R.BOTS["random"](2, ""))
    seats = list(match.game.state.players)
    assert PORT.known_lists(match.game) == {seats[0]: sorted(R.deck_list("FINA_quant")),
                                            seats[1]: sorted(R.deck_list("FINA_high_frequency"))}


# ---------------------------------------------------------------------------
# The chance census
# ---------------------------------------------------------------------------

CHANCE_EVENTS = frozenset(getattr(EventType, name) for name in (
    "DRAW", "SCRY", "SURVEIL", "MILL", "SEARCH_LIBRARY", "LIBRARY_SEARCH", "LOOK_AT_TOP", "REVEAL_TOP",
    "LOOK_TOP_CARDS", "LIBSEARCH_BEGIN", "LIBSEARCH_REVEAL", "LIBSEARCH_COMPLETE", "LIBSEARCH_SHUFFLE",
) if hasattr(EventType, name))


class _CountingRandom(random.Random):
    """The game's RNG with a count of every draw it makes."""

    calls = 0

    def random(self):
        self.calls += 1
        return super().random()

    def getrandbits(self, k):
        self.calls += 1
        return super().getrandbits(k)


def served_names() -> list[str]:
    return sorted({name for deck in R.FINANCE_DECKS for name in R.deck_list(deck)})


def census_position():
    """The first seat's Trading Session main step on turn 1 of a High Frequency game against Quant, the seat
    with three ready Traders against two (so a draw that needs the lead on Traders draws), its own Dark Pool
    Order staged (so a Dark Pool consumer may be played), and both libraries full. Each try adds its card and
    fills both seats' Liquidity."""
    game = started("FINA_high_frequency", "FINA_quant", 11)
    me, them = game.turn_manager.turn_order
    for seat, names in ((me, ("Tick Sniper", "Spoofing Algo", "Flash Crash Bot")), (them, ("Risk Manager", "Statistical Arb Clerk"))):
        for name in names:
            cd = FINANCE_CARDS[name]
            obj = game.create_object(name=name, owner_id=seat, zone=ZoneType.BATTLEFIELD,
                                     characteristics=cd.characteristics, card_def=cd)
            obj.state.summoning_sickness = False
    cd = FINANCE_CARDS["Dark Pool Flash Order"]
    _stage(game, game.create_object(name=cd.name, owner_id=me, zone=ZoneType.HAND,
                                    characteristics=cd.characteristics, card_def=cd))
    return game, me


def _shows_library(game, seat) -> bool:
    choice = game.state.pending_choice
    if choice is None:
        return False
    for option in choice.options or []:
        oid = option.get("id") if isinstance(option, dict) else option
        obj = game.state.objects.get(oid) if isinstance(oid, str) else None
        if obj is not None and (obj.zone == ZoneType.LIBRARY or (obj.zone == ZoneType.HAND and obj.owner != seat)):
            return True
    return False


def _answer(game, d):
    """The census's answer at a decision: Pass at a window, else the first listed action."""
    legal = PORT.legal(game, d)
    return next(a for a in legal if a.kind == "pass") if d.kind == "respond" else legal[0]


def _try(position, seat, name, zone, kinds, *, respond=False):
    """Fork ``position``, give the card in ``zone`` and 10 Liquidity to ``seat`` (with ``respond``, to the
    other seat, and ``seat`` casts Buyback Closing Dinner, a Strategy that draws nothing, to open its
    window), take the card's first enabled action of ``kinds``, and play on to ``seat``'s next main
    decision, Pass at every window and the first option at every choice. Whether that drew from the RNG,
    drew a card, moved a card out of a library or showed a library card in a choice; None when no such
    action was enabled."""
    game = fork(position)
    holder = next(pid for pid in game.state.players if pid != seat) if respond else seat
    cd = FINANCE_CARDS[name]
    card = game.create_object(name=name, owner_id=holder, zone=zone, characteristics=cd.characteristics,
                              card_def=cd)
    card.state.summoning_sickness = False
    for pid in game.state.players:
        player = game.state.players[pid]
        player.mana_crystals = player.mana_crystals_available = 10
    if respond:
        opener = FINANCE_CARDS["Buyback Closing Dinner"]
        cast = game.create_object(name=opener.name, owner_id=seat, zone=ZoneType.HAND,
                                  characteristics=opener.characteristics, card_def=opener)
        assert A.apply(game, A.FinAction("play", seat, card=cast.id)).ok
    d = PORT.decision(game)
    if d is None or d.seat != holder:
        return None
    actions = [a for a in PORT.legal(game, d) if a.source == card.id and a.kind in kinds and a.disabled_reason is None]
    if not actions:
        return None
    spy = _CountingRandom(5)
    game.state._rng = spy
    begin = len(game.state.event_log)
    libraries = {pid: list(game.state.zones[f"library_{pid}"].objects) for pid in game.state.players}
    assert PORT.apply(game, actions[0]).ok
    shown = False
    for _ in range(30):
        d = PORT.decision(game)
        if d is None or (d.seat == seat and d.kind == "main"):
            break
        shown = shown or (d.kind == "choice" and _shows_library(game, d.seat))
        assert PORT.apply(game, _answer(game, d)).ok
    events = game.state.event_log[begin:]
    moved = any(e.type == EventType.ZONE_CHANGE and e.payload.get("from_zone_type") == ZoneType.LIBRARY
                for e in events)
    # A card can leave a library with no event (Quant Signal pops the top into the hand).
    left = any(set(ids) - set(game.state.zones[f"library_{pid}"].objects) for pid, ids in libraries.items())
    return shown or spy.calls > 0 or moved or left or any(e.type in CHANCE_EVENTS for e in events)


def chance_census():
    """(the served cards whose play, response or activation is chance, one report line per served card)."""
    position, seat = census_position()
    found, report = set(), []
    for name in served_names():
        played = _try(position, seat, name, ZoneType.HAND, ("play",))
        responded = None if played is not None else _try(position, seat, name, ZoneType.HAND, ("respond",),
                                                         respond=True)
        activated = _try(position, seat, name, ZoneType.BATTLEFIELD, ("activate",))
        if played or responded or activated:
            found.add(name)
        report.append(f"{name}: played {played}, responded {responded}, activated {activated}")
    return found, report


def test_chance_cards_are_the_served_cards_whose_play_draws_or_uses_the_rng():
    found, report = chance_census()
    print("\n".join(report))
    assert not [line for line in report if "played None, responded None" in line], "a served card the census never played"
    assert found == CHANCE_CARDS


def test_a_chance_cards_play_is_a_chance_action_and_no_other_is():
    for game, d in _random_games(10, 88):
        if d.kind != "main":
            continue
        for action in PORT.legal(game, Decision(d.seat, d.kind)):
            name = game.state.objects[action.source].name if action.source else None
            assert action.chance == (action.kind in ("play", "respond", "activate") and name in CHANCE_CARDS)


@pytest.mark.parametrize("kind", ["attack", "block"])
def test_the_engine_port_lists_the_whole_combat_list(kind):
    for game, d in _random_games(10, 98):
        if d.kind == kind:
            assert len(ENGINE_PORT.legal(game, Decision(d.seat, kind))) == len(A.legal_actions(game, d.seat))


@pytest.mark.parametrize("kind", ["attack", "block"])
def test_the_bots_combat_list_is_one_list_in_every_world(kind):
    """The attacks and blocks the bot's port lists read the public board alone, so a line's attack has one id in
    every world it is replayed in."""
    from src.ai.core.fork import fork_for_seat
    from src.ai.core.seeds import bot_rng

    met = 0
    for game, d in _random_games(10, 98):
        if d.kind != kind or len(PORT.legal(game, Decision(d.seat, kind))) < 2:
            continue
        ids = [a.id for a in PORT.legal(game, Decision(d.seat, kind))]
        for s in range(3):
            world = fork_for_seat(game, d.seat, PORT, bot_rng(s))
            assert [a.id for a in PORT.legal(world, Decision(d.seat, kind))] == ids
        met += 1
    assert met >= 5
