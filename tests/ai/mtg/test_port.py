"""Magic's port (MTG-9, step 6): what it lists, what it refuses, what it shows, what is chance.

- Seeded random-legal games of four served pairings play through ``bench.play_port`` to their
  end or the cap with no error and no listed action refused, and every listed id decodes to the
  action ``apply`` takes.
- An action not offered, an illegal attacker and a refused block are refused with a reason and
  change nothing (``state_digest`` with the port's facts).
- Every position of ``tests/ai/mtg/puzzles.yaml``: the port's actions, projected onto the
  loader's normalized fields, are the loader's ``legal_now`` (an attack at the player; X and
  Spree collapse to their cast; the mana abilities auto-pay taps are left out, as the port does).
- The chance census: the served cards whose cast, play or activation draws, searches, scries,
  surveils, mills, reveals or calls the game's RNG are exactly ``CHANCE_CARDS``.
- A seat's view names no card hidden from it and holds no object id.
"""
from __future__ import annotations

import collections
import contextlib
import json
import random

import pytest

from src.ai.core.bench import Caps, Meter, RandomLegal, play_port
from src.ai.core.fork import fork, state_digest
from src.ai.core.port import Action, Decision
from src.ai.core.seeds import bot_rng
from src.ai.mtg import port as mtg_port
from src.ai.mtg.port import CHANCE_CARDS, PORT, player_action, selection
from src.ai.mtg.registry import deal, deck_list, pairings
from src.engine.mana import ManaType
from src.engine.turn import Phase, Step
from src.engine.types import EventType, ZoneType

PAIRINGS = [
    ("mono_red_netdeck", "golgari_midrange_netdeck"),
    ("azorius_simulacrum_netdeck", "sc64_2026_02_02_7th_ub_netdeck"),
    ("sc32_2026_02_03_4th_izzet_lessons_netdeck", "simic_ouroboroid_netdeck"),
    ("jeskai_control_netdeck", "sc32_2026_02_03_1st_mono_green_landfall_netdeck"),
]
CAPS = Caps(turns=30, decisions=3000)


class _Checked:
    """RandomLegal that first decodes every listed priority action and checks it is the action listed."""

    def __init__(self, seat, rng, problems):
        self.inner = RandomLegal(seat, rng)
        self.problems = problems

    def decide(self, game, decision, port):
        if decision.kind in ("main", "respond"):
            legal = game.priority_system.get_legal_actions(decision.seat)
            for action in port.legal(game, decision):
                made = player_action(game, decision.seat, action.id, legal)
                targets = tuple(getattr(t, "id", t) for g in made.targets for t in g)
                if made.data.get("spree_targets"):
                    targets = tuple(t for i in made.data["spree_modes"] for t in made.data["spree_targets"].get(i, []))
                fields = ((made.card_id or made.source_id) if action.id != "pass" else None, targets,
                          tuple(made.data.get("spree_modes") or ()),
                          made.x_value or None if action.kind != "cast" else (made.x_value if action.x is not None else None))
                want = (action.source, action.targets, action.modes, action.x)
                if fields != want:
                    self.problems.append((action.id, fields, want))
        elif decision.kind in ("choice", "target"):
            for action in port.legal(game, decision):
                selection(action.id)
        return self.inner.decide(game, decision, port)


@pytest.mark.parametrize("deck_a,deck_b", PAIRINGS, ids=[f"{a[:10]}-{b[:10]}" for a, b in PAIRINGS])
def test_random_legal_games_play_to_the_end_and_every_listed_action_is_taken(deck_a, deck_b):
    seed = 9000 + PAIRINGS.index((deck_a, deck_b))
    game = deal(seed, deck_a, deck_b)
    problems = []
    bots = {seat: _Checked(seat, bot_rng(seed + i), problems) for i, seat in enumerate(game.state.players)}
    PORT.start(game)
    played = play_port(game, PORT, bots, CAPS, Meter(["a", "b"], collections.defaultdict(list)))
    assert played.cause in ("life", "empty library", "turn cap", "decision cap")
    assert problems == []
    assert sum(played.calls) > 0


# ---------------------------------------------------------------------------
# Refusals change nothing
# ---------------------------------------------------------------------------

def _reach(seed, deck_a, deck_b, kind, most=4000, turn=0):
    """A seeded game played by the first land or cast (else the first action) until a decision
    of ``kind`` on ``turn`` or later; None if the game reaches none."""
    game = deal(seed, deck_a, deck_b)
    PORT.start(game)
    for _ in range(most):
        d = PORT.decision(game)
        if d is None:
            break
        if d.kind == kind and game.state.turn_number >= turn:
            return game, d
        legal = PORT.legal(game, d)
        pick = next((a for a in legal if a.kind in ("land", "cast")), legal[-1] if d.kind == "attack" else legal[0])
        assert PORT.apply(game, pick).ok
    return None


def _played_to(seed, deck_a, deck_b, kind, most=4000, turn=0):
    reached = _reach(seed, deck_a, deck_b, kind, most, turn)
    if reached is None:
        pytest.skip(f"no {kind} decision reached")
    return reached


def _digest(game):
    return state_digest(game, PORT.facts(game))


def test_an_action_not_offered_is_refused_and_changes_nothing():
    game, d = _played_to(7, "mono_red_netdeck", "golgari_midrange_netdeck", "main")
    before = _digest(game)
    library_card = game.state.zones[f"library_{d.seat}"].objects[0]
    for bad in (f"cast:{library_card}", f"land:{library_card}", "act:nobody|ab:mana:0", "attack:", "choose:[]"):
        result = PORT.apply(game, Action(bad, "", "cast"))
        assert not result.ok and result.reason, bad
        assert _digest(game) == before


def test_an_attacker_that_cannot_attack_is_refused_and_changes_nothing():
    game, d = _played_to(11, "mono_red_netdeck", "golgari_midrange_netdeck", "attack")
    before = _digest(game)
    theirs = [oid for oid in game.state.zones["battlefield"].objects
              if game.state.objects[oid].controller != d.seat]
    opp = next(p for p in game.state.players if p != d.seat)
    result = PORT.apply(game, Action(f"attack:{theirs[0]}>{opp}", "", "attack"))
    assert not result.ok and "can't attack" in result.reason
    assert _digest(game) == before
    legal = game.combat_manager._get_legal_attackers(d.seat)
    result = PORT.apply(game, Action(f"attack:{legal[0]}>{legal[0]}", "", "attack"))
    assert not result.ok and result.reason
    assert _digest(game) == before


def test_a_block_combat_refuses_is_refused_with_its_reason_and_changes_nothing():
    # A seed whose game reaches no block decision is passed over, not a reason to skip: the
    # games move whenever a served card's cast changes (MTG-20 moved seed 21's), and a skip
    # here checked nothing.
    for seed in range(20, 60):
        reached = _reach(seed, "mono_red_netdeck", "sc32_2026_02_03_1st_mono_green_landfall_netdeck", "block")
        if reached is None:
            continue
        game, d = reached
        cm = game.combat_manager
        attackers = [a.attacker_id for a in cm.combat_state.attackers]
        blockers = cm._get_legal_blockers(d.seat)
        refusals = [(b, a, cm._block_refusal(b, a, d.seat)) for b in blockers for a in attackers]
        refusals = [r for r in refusals if r[2]]
        if refusals:
            break
    else:
        pytest.fail("no game of seeds 20-59 reaches a block that combat refuses")
    before = _digest(game)
    blocker, attacker, reason = refusals[0]
    result = PORT.apply(game, Action(f"block:{blocker}>{attacker}", "", "block"))
    assert (result.ok, result.reason) == (False, reason)
    assert _digest(game) == before


# ---------------------------------------------------------------------------
# The puzzle positions: the port against the loader's legal_now
# ---------------------------------------------------------------------------

def _loader_key(built, action, option_id):
    kind = action["kind"]
    if kind == "declare_attackers":
        return ("attack", tuple(sorted(action["attackers"])))
    if kind == "declare_blockers":
        return ("block", tuple(sorted(action["blocks"].items())))
    if kind == "choose":
        return ("choose", tuple(json.dumps(option_id(o)) for o in action["selected"]))
    if kind in ("keep", "mulligan"):
        return (kind,)
    return (kind, action["source"], action["ability"], action["x"], tuple(sorted(action["targets"])))


def _port_key(built, game, d, action, player_ref):
    if d.kind == "attack":
        opp = next(p for p in game.state.players if p != d.seat)
        return ("attack", tuple(sorted(action.attackers))) if set(action.targets) <= {opp} else None
    if d.kind == "block":
        return ("block", tuple(sorted(action.blocks)))
    if d.kind in ("choice", "target"):
        return ("choose", tuple(json.dumps(o) for o in selection(action.id)))
    if d.kind == "mulligan":
        return (action.id,)
    if action.id == "pass":
        return ("pass", None, None, None, ())
    prefix, _main, fields = mtg_port._decode(action.id)
    x = None if prefix == "cast" else action.x  # X and Spree collapse to their cast
    return (mtg_port._TYPE_OF[prefix].name.lower(), action.source, fields.get("ab") or None, x,
            tuple(sorted(player_ref(built, t) for t in action.targets)))


def _puzzle_ids():
    from tests.ai.mtg.puzzle_setup import load_positions
    return [p["id"] for p in load_positions()]


@pytest.mark.parametrize("position_id", _puzzle_ids())
def test_the_port_lists_what_the_puzzle_loader_reads_as_legal(position_id):
    from tests.ai.mtg import puzzle_setup as P

    position = next(p for p in P.load_positions() if p["id"] == position_id)
    built = P.build(position)
    game = built.game
    want = collections.Counter(
        _loader_key(built, a, mtg_port.option_id) for a in P.legal_now(built)
        if not (a["kind"] == "activate_ability" and (a["ability"] or "").startswith("mana:")
                and game.mana_system.taps_when_paying(game.state.objects[a["source"]])))
    PORT.adopt(game, built.decision)
    d = PORT.decision(game)
    assert d.seat == built.seat
    got = collections.Counter(k for k in (_port_key(built, game, d, a, P._player_ref) for a in PORT.legal(game, d))
                              if k is not None)
    assert got == want


# ---------------------------------------------------------------------------
# The chance census
# ---------------------------------------------------------------------------

CHANCE_EVENTS = frozenset({
    EventType.DRAW, EventType.SCRY, EventType.SURVEIL, EventType.MILL, EventType.SEARCH_LIBRARY,
    EventType.LIBRARY_SEARCH, EventType.LOOK_AT_TOP, EventType.LOOK_AT_HAND, EventType.REVEAL_TOP,
    EventType.REVEAL_UNTIL_LAND, EventType.IMPULSE_DRAW, EventType.REVEAL_HAND, EventType.MAY_PAY_DRAW,
    EventType.LOOK_TOP_CARDS, EventType.LIBSEARCH_BEGIN, EventType.LIBSEARCH_REVEAL,
    EventType.LIBSEARCH_COMPLETE, EventType.LIBSEARCH_SHUFFLE, EventType.LANDER_SEARCH_LAND,
})


class _CountingRandom(random.Random):
    """The game's RNG with a count of every draw it makes."""

    calls = 0

    def random(self):
        self.calls += 1
        return super().random()

    def getrandbits(self, k):
        self.calls += 1
        return super().getrandbits(k)


class _WindowClosed(Exception):
    pass


@contextlib.contextmanager
def _stop_when_the_window_closes():
    real = mtg_port._close_window

    def stop(cur):
        real(cur)
        raise _WindowClosed

    mtg_port._close_window = stop
    try:
        yield
    finally:
        mtg_port._close_window = real


def _served_names():
    names = {}
    for deck_a, _deck_b in pairings():
        for name in deck_list(deck_a):
            names.setdefault(name, deck_a)
    return names


def census_position():
    """Seat 0's main phase on turn 3 of a quiet board: five basics and two Grizzly Bears a side,
    Shock, Grizzly Bears and a Forest in each hand, full libraries (``_fund`` fills the pool)."""
    from src.cards import ALL_CARDS

    game = deal(5, "mono_red_netdeck", "golgari_midrange_netdeck")
    a, b = list(game.state.players)
    tm, state = game.turn_manager, game.state
    tm.set_turn_order([a, b])
    ts = tm.turn_state
    ts.turn_number, ts.active_player_id, ts.phase, ts.step = 3, a, Phase.PRECOMBAT_MAIN, Step.MAIN
    state.turn_number, state.active_player = 3, a
    state.turn_start_timestamp = state.next_timestamp()
    for seat in (a, b):
        for name in ("Plains", "Island", "Swamp", "Mountain", "Forest", "Grizzly Bears", "Grizzly Bears"):
            cd = ALL_CARDS[name]
            obj = game.create_object(name=name, owner_id=seat, zone=ZoneType.BATTLEFIELD,
                                     characteristics=cd.characteristics, card_def=cd)
            obj.entered_zone_at = -1
            obj.state.summoning_sickness = False
        for name in ("Shock", "Grizzly Bears", "Forest"):
            cd = ALL_CARDS[name]
            game.create_object(name=name, owner_id=seat, zone=ZoneType.HAND, characteristics=cd.characteristics,
                               card_def=cd)
    game.priority_system.priority_player = a
    return game, a


def _fund(game, seat):
    pool = game.mana_system.get_pool(seat)
    for color in (ManaType.WHITE, ManaType.BLUE, ManaType.BLACK, ManaType.RED, ManaType.GREEN, ManaType.COLORLESS):
        pool.add(color, 8)


def _shows_hidden(game, seat):
    """Whether the open choice shows ``seat`` a card of a library or of another seat's hand."""
    choice = game.state.pending_choice
    if choice is None:
        return False
    for option in choice.options or []:
        oid = mtg_port.option_id(option)
        obj = game.state.objects.get(oid) if isinstance(oid, str) else None
        if obj is not None and (obj.zone == ZoneType.LIBRARY or (obj.zone == ZoneType.HAND and obj.owner != seat)):
            return True
    return False


def _from_library(event):
    return event.type == EventType.ZONE_CHANGE and event.payload.get("from_zone_type") == ZoneType.LIBRARY


def _try(position, seat, name, zone, pick):
    """Fork the position, give ``seat`` the card in ``zone``, take the first action ``pick`` keeps,
    and play the stack out. Returns whether anything drew, searched, revealed, showed a hidden card
    in a choice, moved a card out of a library or used the RNG; None when no such action was offered."""
    from src.cards import ALL_CARDS

    game = fork(position)
    cd = ALL_CARDS[name]
    card = game.create_object(name=name, owner_id=seat, zone=zone, characteristics=cd.characteristics, card_def=cd)
    if zone == ZoneType.BATTLEFIELD:
        card.entered_zone_at = -1
        card.state.summoning_sickness = False
    _fund(game, seat)
    PORT.adopt(game, "main")
    actions = [a for a in PORT.legal(game, PORT.decision(game)) if a.source == card.id and pick(a)]
    if not actions:
        return None
    spy = _CountingRandom()
    spy.setstate(mtg_port.random.Random(5).getstate())
    game.state._rng = spy
    before = len(game.state.event_log)
    shown = False
    with _stop_when_the_window_closes():
        try:
            PORT.apply(game, actions[0])
            for _ in range(200):
                d = PORT.decision(game)
                if d is None:
                    break
                shown = shown or _shows_hidden(game, d.seat)
                legal = PORT.legal(game, d)
                PORT.apply(game, legal[0] if d.kind not in ("main", "respond") else
                           next(a for a in legal if a.id == "pass"))
        except _WindowClosed:
            pass
    events = game.state.event_log[before:]
    return shown or spy.calls > 0 or any(e.type in CHANCE_EVENTS or _from_library(e) for e in events)


def chance_census():
    """(the served cards that drew, searched, revealed or used the RNG, one line per card)."""
    position, seat = census_position()
    found, report = set(), []
    for name in sorted(_served_names()):
        played = _try(position, seat, name, ZoneType.HAND, lambda a: a.kind in ("cast", "land"))
        activated = _try(position, seat, name, ZoneType.BATTLEFIELD, lambda a: a.kind not in ("cast", "land"))
        if played or activated:
            found.add(name)
        report.append(f"{name}: played {played}, activated {activated}")
    return found, report


def test_chance_cards_are_the_served_cards_whose_play_draws_searches_reveals_or_uses_the_rng():
    found, _report = chance_census()
    assert found == CHANCE_CARDS


def test_a_chance_card_marks_its_cast_and_keep_and_mulligan_are_chance():
    game, d = _played_to(7, "mono_red_netdeck", "golgari_midrange_netdeck", "main")
    for action in PORT.legal(game, d):
        if action.kind in ("cast", "land", "act") and action.source:
            assert action.chance == (game.state.objects[action.source].name in CHANCE_CARDS)
    assert all(a.chance for a in PORT.legal(game, Decision(d.seat, "mulligan")))


# ---------------------------------------------------------------------------
# The view
# ---------------------------------------------------------------------------

def test_a_seats_view_names_no_card_hidden_from_it_and_holds_no_object_id():
    game, d = _played_to(23, "sc64_2026_02_02_7th_ub_netdeck", "jeskai_control_netdeck", "main")
    state = game.state
    seat = d.seat
    opp = next(p for p in state.players if p != seat)
    view = PORT.view(game, seat)
    text = view.facts
    assert not [oid for oid in state.objects if oid in text]
    assert not [pid for pid in state.players if pid in text]
    data = view.data
    me, them = data["players"][data["me"]], data["players"][data["opponent"]]
    assert sorted(me["hand"]) == sorted(state.objects[o].name for o in state.zones[f"hand_{seat}"].objects)
    assert them["hand"] == len(state.zones[f"hand_{opp}"].objects)
    shown = json.dumps(data["players"]) + json.dumps(data["battlefield"]) + json.dumps(data["stack"])
    hidden = collections.Counter(state.objects[o].name for o in state.zones[f"hand_{opp}"].objects
                                 + state.zones[f"library_{opp}"].objects + state.zones[f"library_{seat}"].objects)
    visible = collections.Counter(state.objects[o].name for key, zone in state.zones.items()
                                  for o in zone.objects if not key.startswith(("hand_", "library_")))
    visible.update(state.objects[o].name for o in state.zones[f"hand_{seat}"].objects)
    for name in hidden:
        if name not in visible:
            assert name not in shown, name


def test_an_opposing_face_down_permanent_is_a_face_down_card_in_the_view():
    game, d = _played_to(7, "mono_red_netdeck", "golgari_midrange_netdeck", "main", turn=6)
    opp = next(p for p in game.state.players if p != d.seat)
    theirs = next(oid for oid in game.state.zones["battlefield"].objects if game.state.objects[oid].controller == opp)
    obj = game.state.objects[theirs]
    named = [c["card"] for c in PORT.view(game, d.seat).data["battlefield"]].count(obj.name)
    obj.state.face_down = True
    cards = [c["card"] for c in PORT.view(game, d.seat).data["battlefield"]]
    assert cards.count("a face-down card") == 1 and cards.count(obj.name) == named - 1
    assert [c["card"] for c in PORT.view(game, opp).data["battlefield"]].count(obj.name) == named
