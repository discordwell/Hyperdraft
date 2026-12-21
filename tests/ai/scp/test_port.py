"""SCP's GamePort (src/ai/scp/port.py): the API's actions one for one, its refusals, its outcome, the
chance census, a view with nothing hidden in it, and the puzzle loader's reading of the same rule."""
from __future__ import annotations

import random
from collections import Counter

import pytest

from src.ai.core.bench import RandomLegal
from src.ai.core.fork import fork, game_ids, state_digest
from src.ai.core.port import Action
from src.ai.scp.port import CHANCE_CARDS, PORT, place_of
from src.cards.scp import decks as D
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.scp_actions import SCPAction
from src.engine.types import CardType, EventType, ZoneType
from tests.ai.scp.puzzle_setup import build, legal_now, load_positions
from tests.test_scp_actions import give, new_game, rec

APPLIED_PER_KIND = 4  # enabled actions of one kind applied to a fork, per game


def normalized(action: Action) -> dict:
    """The loader's normalized action for a port ``Action``: the card's id, and ``new_cell``,
    ``cell:<engine id>`` or ``central:<name>`` for its place."""
    placement = None
    if action.placement is not None:
        where, _, name = action.placement.partition("/")
        placement = "new_cell" if where == "new" else f"{where}:{name}"
    return {"kind": action.kind, "source": action.source, "targets": (), "modes": (), "placement": placement,
            "x": None, "attackers": frozenset(), "blocks": {}}


def started(fl="SCP_dr_light", il="SCP_black_queen_cell", seed=21):
    g, fid, iid = new_game(fl, il, seed=seed, rng_seed=seed, rng=False)
    A.start(g)
    return g, fid, iid


def digest(g) -> str:
    return state_digest(g, PORT.facts(g))


def play_out(g, seed: int, on_decision=None):
    """Play ``g`` to its end through the port, random-legal on both seats."""
    bots = {pid: RandomLegal(pid, random.Random(seed + k)) for k, pid in enumerate(g.state.players)}
    while (d := PORT.decision(g)) is not None:
        if on_decision is not None:
            on_decision(g, d)
        result = PORT.apply(g, bots[d.seat].decide(g, d, PORT))
        assert result.ok, result


def test_every_action_maps_to_its_api_action_and_every_enabled_one_applies():
    g, _fid, _iid = started()
    applied = Counter()
    kinds = Counter()

    def check(game, d):
        engine = A.decision(game)
        assert d.seat == engine.seat and d.kind == {"main": "main", "rez": "rez", "break": "break",
                                                   "neutralize": "target", "discard": "choice"}[engine.kind]
        listed = A.legal_actions(game, d.seat)
        actions = PORT.legal(game, d)
        assert [a.id for a in actions] == [x.id for x in listed]
        for a, x in zip(actions, listed):
            assert SCPAction(d.seat, a.kind, a.source, place_of(a.placement)).id == x.id
            assert (a.label, a.kind, a.disabled_reason) == (x.label, x.kind, x.disabled_reason)
            kinds[a.kind] += 1
            if a.disabled_reason is None and applied[a.kind] < APPLIED_PER_KIND:
                applied[a.kind] += 1
                assert PORT.apply(fork(game), a).ok, a

    play_out(g, 5, check)
    assert {"gain", "draw", "play", "advance", "end_turn", "infiltrate"} <= set(applied), applied


def test_a_disabled_or_unlisted_action_is_refused_with_the_engines_reason_and_changes_nothing():
    g, fid, _iid = started()
    rec(g, fid)["ap"] = 0
    d = PORT.decision(g)
    before = digest(g)
    gain = next(a for a in PORT.legal(g, d) if a.kind == "gain")
    assert gain.disabled_reason == "No actions left"
    unlisted = [Action("rez:nothing", "Rez", "rez", source="nothing"),
                Action("play:nothing:new", "Play", "play", source="nothing", placement="new"),
                Action("infiltrate:central/hq", "Run HQ", "infiltrate", placement="central/hq")]
    for a in (gain, *unlisted):
        engine = A.apply(fork(g), SCPAction(fid, a.kind, a.source, place_of(a.placement)))
        result = PORT.apply(g, a)
        assert not result.ok and result.reason and result.reason == engine[1] and result.events == ()
        assert digest(g) == before


def test_outcome_names_the_scp_win_winner_and_cause():
    g, _fid, _iid = started(seed=23)
    assert PORT.outcome(g) is None
    play_out(g, 9)
    win = next(e.payload for e in g.state.event_log if e.type == EventType.SCP_WIN)
    outcome = PORT.outcome(g)
    assert (outcome.winner, outcome.cause, outcome.turns) == (win["winner"], win["reason"], g.state.turn_number)
    assert PORT.decision(g) is None


# --------------------------------------------------------------------------- the chance census
def _census_position():
    """The Foundation to move, with a full hand on both seats and no anomaly in its discard, so
    Containment Recovery takes its draw."""
    g, fid, iid = started("SCP_site19_containment", "SCP_black_lodge_cell", seed=31)
    assert not [oid for oid in scp.discard_ids(g.state, fid)
                if g.state.objects[oid].card_def.scp_kind == CardType.SCP_ANOMALY]
    return g, fid, iid


def _random_steps(monkeypatch) -> list[int]:
    calls = [0]
    real = scp.game_rng

    def spy(state):
        calls[0] += 1
        return real(state)

    monkeypatch.setattr(scp, "game_rng", spy)
    return calls


def _left_a_library(events) -> bool:
    return any(e.type == EventType.ZONE_CHANGE and e.payload.get("scp_from") == "library" for e in events)


def test_chance_cards_are_the_cards_whose_effect_draws_mills_damages_or_recovers(monkeypatch):
    g, fid, iid = _census_position()
    calls = _random_steps(monkeypatch)
    pool = {cd.name: cd for _ident, build_deck in D.SCP_DECKS.values() for cd in build_deck()}
    found = set()
    for name, cd in sorted(pool.items()):
        seat = fid if name in {c.name for d in D.SCP_FOUNDATION_DECKS.values() for c in d[1]()} else iid
        copy = fork(g)
        if seat == iid:
            copy.turn_manager.begin_turn(iid)
        rec(copy, seat).update(ap=50, credits=50)
        card = give(copy, seat, cd)
        kind = cd.scp_kind
        place = ("new",) if kind in (CardType.SCP_ANOMALY, CardType.SCP_LAYER) else None
        calls[0] = 0
        ok, reason, events = scp.play_card(copy, seat, card.id, target=place)
        assert ok, (name, reason)
        if kind == CardType.SCP_ANOMALY:  # an anomaly's own effect is its contain
            calls[0], events = 0, []
            card.state.scp_advancement = cd.scp_threshold
            ok, reason, events = scp.contain(copy, seat, card.id)
            assert ok, (name, reason)
        elif callable(getattr(cd, "scp_ability", None)):
            ok, reason, activated = scp.activate_ability(copy, seat, card.id)
            assert ok, (name, reason)
            events = events + activated
        if calls[0] or _left_a_library(events):
            found.add(name)
    assert found == CHANCE_CARDS


def test_chance_marks_draws_runs_and_the_chance_cards_plays():
    g, fid, _iid = _census_position()
    rec(g, fid).update(ap=50, credits=50)
    audit = give(g, fid, next(cd for cd in D.SCP_DECKS["SCP_site19_containment"][1]() if cd.name == "Mandatory Audit"))
    actions = {a.id: a for a in PORT.legal(g, PORT.decision(g))}
    assert actions["draw"].chance and not actions["gain"].chance and not actions["end_turn"].chance
    assert actions[f"play:{audit.id}"].chance
    assert not any(a.chance for a in actions.values() if a.kind == "play" and a.source != audit.id
                   and g.state.objects[a.source].name not in CHANCE_CARDS)


# --------------------------------------------------------------------------- the view
def _view_names(view: dict) -> list[str]:
    names = []
    for side in view["players"].values():
        if isinstance(side["hand"], list):
            names += side["hand"]
        names += side["discard"] + side["assets"] + side["rig"]
        names += [side["identity"]] if side["identity"] else []
        for cell in side["cells"]:
            if cell["anomaly"]:
                names.append(cell["anomaly"]["name"])
            names += [layer["name"] for layer in cell["layers"]]
        names += [layer["name"] for stack in side["centrals"].values() for layer in stack]
    return [n for n in names if n != "[FACE-DOWN]"]


def _visible_names(g, seat: str) -> Counter:
    state = g.state
    seen = Counter(state.objects[oid].name for oid in scp.hand_ids(state, seat))
    for pid in state.players:
        seen.update(state.objects[oid].name for oid in scp.discard_ids(state, pid))
    seen.update(o.name for o in state.objects.values()
                if o.zone == ZoneType.BATTLEFIELD and not scp.card_hidden_from(state, o, seat))
    return seen


def test_a_seats_view_names_no_card_it_cannot_see_and_holds_no_id():
    g, _fid, _iid = started("SCP_blackfile_bait", "SCP_discordwell_gambit", seed=27)
    checked = [0]

    def check(game, d):
        ids = game_ids(game)
        for seat in game.state.players:
            view = PORT.view(game, seat)
            assert not [i for i in ids if i in view.facts], view.facts
            assert not Counter(_view_names(view.data)) - _visible_names(game, seat)
            checked[0] += 1

    play_out(g, 11, check)
    assert checked[0] > 50


# --------------------------------------------------------------------------- the puzzle loader
@pytest.mark.parametrize("position", load_positions(), ids=lambda p: p["id"])
def test_the_loaders_legal_now_is_the_ports_enabled_actions(position):
    built = build(position)
    d = PORT.decision(built.game)
    ports = [normalized(a) for a in PORT.legal(built.game, d) if a.disabled_reason is None]
    key = lambda a: (a["kind"], a["source"] or "", a["placement"] or "")  # noqa: E731
    assert sorted(map(key, ports)) == sorted(map(key, legal_now(built)))
