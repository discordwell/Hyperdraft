"""SCP's redeal (PLAN §1.3) for both seats, dealt from the deck belief: no world keeps a hidden card, the library
order or the RNG more often than chance, two true states one seat cannot tell apart deal one world, and every
face-down card keeps its place, kind and public state."""
from __future__ import annotations

import copy
import random
import statistics
import time
from collections import Counter

import pytest

from src.ai.core.bench import RandomLegal
from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.ai.scp import belief
from src.ai.scp import registry as R
from src.ai.scp.port import PORT
from src.cards.scp import decks as D
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.types import CardType, ZoneType
from tests.ai.scp.puzzle_setup import build, load_positions
from tests.test_scp_actions import new_game

REDEALS = 50
SCP_KINDS = {"anomaly": CardType.SCP_ANOMALY, "layer": CardType.SCP_LAYER, "asset": CardType.SCP_ASSET}


def digest(g) -> str:
    return state_digest(g, PORT.facts(g))


def names(g, oids) -> list[str]:
    return [g.state.objects[oid].name for oid in oids]


def top5(g, key: str) -> list[str]:
    """The names of the next five cards drawn from a library: its top is the zone's last id. Names, since a
    world deals the other seat's cards by rewriting who each hidden card is, in its place."""
    return names(g, g.state.zones[key].objects[::-1][:5])


def next_draws(g) -> list[float]:
    """The state RNG's next three draws, without moving the game's own RNG."""
    rng = copy.deepcopy(scp.game_rng(g.state))
    return [rng.random() for _ in range(3)]


@pytest.fixture(scope="module")
def game():
    g, fid, iid = new_game("SCP_dr_light", "SCP_black_lodge_cell", seed=12, rng_seed=12, rng=False)
    A.start(g)
    return g, fid, iid


def mid_game(seed: int = 28, turn: int = 10):
    """Black-File Bait against Black Queen Cell, random-legal to the Insurgency's main decision at turn 10. At
    seed 28 the Foundation has 4 face-down anomalies, 2 layers and an asset, and all four Overseer lists fit."""
    g = R.build_match(seed, "SCP_blackfile_bait", "SCP_black_queen_cell", "x", "y").game
    A.start(g)
    bots = {pid: RandomLegal(pid, random.Random(seed * 3 + k)) for k, pid in enumerate(g.state.players)}
    iid = scp.insurgency_id(g.state)
    while (d := PORT.decision(g)) is not None:
        if g.state.turn_number >= turn and d.seat == iid and d.kind == "main":
            return g, scp.foundation_id(g.state), iid
        assert PORT.apply(g, bots[d.seat].decide(g, d, PORT)).ok
    raise AssertionError("the game ended before the position")


def chance_of_the_true_card(g, iid, oid: str, kind: str) -> float:
    """The chance a world deals the true card into a face-down slot: over the lists, each list's probability
    times the true name's share of that list's unseen cards of the slot's kind."""
    seen = belief.seen(g, iid)
    true = g.state.objects[oid].name
    p = 0.0
    for deck, prob in belief.posterior(g, iid).items():
        if not prob:
            continue
        defs = belief.definitions(deck)
        of_kind = [n for n in belief.unseen(deck, seen) if defs[n].scp_kind == SCP_KINDS[kind]]
        p += prob * of_kind.count(true) / len(of_kind)
    return p


# --------------------------------------------------------------------------- the Foundation's seat
def test_no_world_keeps_the_true_library_order_or_rng(game):
    g, fid, iid = game
    libraries = [f"library_{fid}", f"library_{iid}"]
    true_top = {lib: top5(g, lib) for lib in libraries}
    true_draws = next_draws(g)
    plain = fork(g)
    assert {lib: top5(plain, lib) for lib in libraries} == true_top and next_draws(plain) == true_draws

    same_top = {lib: 0 for lib in libraries}
    same_draws = 0
    for i in range(REDEALS):
        world = fork_for_seat(g, fid, PORT, bot_rng(seed_for(11, "scp-redeal", i)))
        for lib in libraries:
            same_top[lib] += top5(world, lib) == true_top[lib]
        same_draws += next_draws(world) == true_draws
    # A top five dealt from 35 cards matches by chance far less than once in 50.
    assert max(same_top.values()) <= 2 and same_draws == 0, (same_top, same_draws)


def test_two_true_states_with_one_view_deal_one_world(game):
    g, fid, iid = game
    b = fork(g)
    objects = b.state.objects
    library = b.state.zones[f"library_{fid}"].objects
    library.append(library.pop(0))  # the Foundation's library, rotated by one
    hand = b.state.zones[f"hand_{iid}"].objects
    their_library = b.state.zones[f"library_{iid}"].objects
    i, j = next((i, j) for i, h in enumerate(hand) for j, c in enumerate(their_library)
                if objects[h].name != objects[c].name)
    hand[i], their_library[j] = their_library[j], hand[i]
    objects[hand[i]].zone, objects[their_library[j]].zone = ZoneType.HAND, ZoneType.LIBRARY
    assert digest(b) != digest(g)
    assert PORT.view(b, fid) == PORT.view(g, fid)

    for s in range(5):
        assert digest(fork_for_seat(g, fid, PORT, bot_rng(s))) == digest(fork_for_seat(b, fid, PORT, bot_rng(s)))


def test_the_foundations_world_does_not_read_which_black_queen_cell_list_it_faces():
    """The regression test: Black Queen Cell and Discordwell's Gambit share an identity. At the start the
    Foundation's views of the two games are equal; at ce560a848 each world pooled the Insurgency's true
    cards, so the two worlds differed, and the Gambit's world never held a Wetwork."""
    games = []
    for deck in ("SCP_black_queen_cell", "SCP_discordwell_gambit"):
        g = R.build_match(3, "SCP_site19_containment", deck, "x", "y").game
        A.start(g)
        games.append((g, scp.foundation_id(g.state)))
    (a, fa), (b, fb) = games
    assert PORT.view(a, fa).data == PORT.view(b, fb).data

    for s in range(4):
        assert digest(fork_for_seat(a, fa, PORT, random.Random(s))) == digest(fork_for_seat(b, fb, PORT, random.Random(s)))


# --------------------------------------------------------------------------- the Insurgency's seat
def test_no_insurgency_world_keeps_a_face_down_card_the_library_order_or_the_rng():
    g, fid, iid = mid_game()
    slots = belief.face_down_slots(g, iid)
    assert Counter(kind for _oid, kind in slots) == {"anomaly": 4, "layer": 2, "asset": 1}
    libraries = [f"library_{fid}", f"library_{iid}"]
    true_top = {lib: top5(g, lib) for lib in libraries}
    true_draws = next_draws(g)

    same_card = Counter()
    same_top = {lib: 0 for lib in libraries}
    same_draws = 0
    for i in range(REDEALS):
        world = fork_for_seat(g, iid, PORT, bot_rng(seed_for(12, "scp-redeal-insurgency", i)))
        for oid, _kind in slots:
            same_card[oid] += world.state.objects[oid].name == g.state.objects[oid].name
        for lib in libraries:
            same_top[lib] += top5(world, lib) == true_top[lib]
        same_draws += next_draws(world) == true_draws

    for oid, kind in slots:
        p = chance_of_the_true_card(g, iid, oid, kind)
        bound = REDEALS * p + 4 * (REDEALS * p * (1 - p)) ** 0.5 + 1
        assert same_card[oid] <= bound, (g.state.objects[oid].name, kind, same_card[oid], p)
    assert max(same_top.values()) <= 2 and same_draws == 0, (same_top, same_draws)


def test_the_trap_twins_deal_one_world():
    """scp-trap-bare-cell-one-card and its twin differ only in the bare card (a Reliquary trap, a Lockbox)."""
    twins = [build(p) for p in load_positions() if p.get("twin") == "scp-trap-read"]
    assert len(twins) == 2
    (a, b) = twins
    assert PORT.view(a.game, a.seat).data == PORT.view(b.game, b.seat).data
    assert digest(a.game) != digest(b.game)

    for s in range(5):
        assert digest(fork_for_seat(a.game, a.seat, PORT, bot_rng(s))) == digest(fork_for_seat(b.game, b.seat, PORT, bot_rng(s)))


def _overseer(deck: str):
    """An Insurgency to move against ``deck`` with a Specimen face down at heat 1 behind a face-down Sniper Nest
    and a Sniper Nest in the discard: the same view for Dr. Light's Special and Black-File Bait."""
    return build({
        "id": deck, "seat": "p2", "decision": "main",
        "setup": {"seed": 5, "turn": 6, "active": "p2", "players": {
            "p1": {"deck": deck, "credits": 4, "hand_random": 5, "graveyard": ["Sniper Nest"],
                   "cells": [{"label": "c1", "anomaly": {"card": "SCP-0863 Anomalous Specimen", "advancement": 1},
                              "layers": ["Sniper Nest"]}]},
            "p2": {"deck": "SCP_black_queen_cell", "credits": 5, "ap": 4, "hand_random": 5},
        }},
    })


def test_two_foundation_lists_with_one_view_deal_one_world():
    a, b = _overseer("SCP_dr_light"), _overseer("SCP_blackfile_bait")
    assert PORT.view(a.game, a.seat).data == PORT.view(b.game, b.seat).data
    assert digest(a.game) != digest(b.game)

    for s in range(5):
        assert digest(fork_for_seat(a.game, a.seat, PORT, bot_rng(s))) == digest(fork_for_seat(b.game, b.seat, PORT, bot_rng(s)))


def test_every_face_down_card_keeps_its_place_kind_and_public_state():
    g, _fid, iid = mid_game()
    slots = belief.face_down_slots(g, iid)
    public = {oid: {k: v for k, v in vars(g.state.objects[oid].state).items() if k.startswith("scp_")}
              for oid, _kind in slots}
    for s in range(10):
        world = fork_for_seat(g, iid, PORT, bot_rng(s))
        assert belief.face_down_slots(world, iid) == slots
        for oid, kind in slots:
            obj = world.state.objects[oid]
            assert obj.card_def.scp_kind == SCP_KINDS[kind] and obj.zone == ZoneType.BATTLEFIELD
            assert {k: v for k, v in vars(obj.state).items() if k.startswith("scp_")} == public[oid]
            assert obj.characteristics.types == obj.card_def.characteristics.types
        assert PORT.view(world, iid).data == PORT.view(g, iid).data


def _bare_trap_world():
    """The bare-cell trap position, and a world the Insurgency's seat dealt with a trap in the bare cell."""
    built = next(build(p) for p in load_positions() if p["id"] == "scp-trap-bare-cell-one-card-real")
    cell = built.cells["c1"]
    bare = scp.ensure_scp_state(built.game.state, built.seats["p1"])["cells"][0]["anomaly"]
    for s in range(200):
        world = fork_for_seat(built.game, built.seat, PORT, bot_rng(s))
        if world.state.objects[bare].card_def.scp_trap:
            return built, world, cell, bare
    raise AssertionError("no world in 200 dealt a trap into the bare cell")


def test_a_dealt_trap_springs_on_access_in_its_world():
    built, world, cell, bare = _bare_trap_world()
    iid = built.seat
    hand = len(scp.hand_ids(world.state, iid))
    before = scp.ensure_scp_state(world.state, iid)["liberation_points"]

    run = next(a for a in PORT.legal(world, PORT.decision(world)) if a.kind == "infiltrate" and a.placement == f"cell/{cell}")
    result = PORT.apply(world, run)

    assert result.ok and "SCP_FREE" not in result.events
    assert world.state.objects[bare].zone == ZoneType.GRAVEYARD
    assert scp.ensure_scp_state(world.state, iid)["liberation_points"] == before
    assert "SCP_DAMAGE" in result.events or "SCP_EXPOSE" in result.events
    assert len(scp.hand_ids(world.state, iid)) < hand or world.is_game_over() or "SCP_EXPOSE" in result.events


def test_a_dealt_layers_rez_cost_is_the_dealt_cards():
    a = _overseer("SCP_dr_light")
    fid = a.seats["p1"]
    layer = scp.ensure_scp_state(a.game.state, fid)["cells"][0]["layers"][0]
    costs = set()
    for s in range(30):
        world = fork_for_seat(a.game, a.seat, PORT, bot_rng(s))
        obj = world.state.objects[layer]
        assert scp._rez_cost(obj) == obj.card_def.scp_rez
        scp.ensure_scp_state(world.state, fid)["credits"] = 99
        run = next(x for x in PORT.legal(world, PORT.decision(world)) if x.kind == "infiltrate" and x.placement == "cell/1")
        assert PORT.apply(world, run).ok
        assert PORT.decision(world).kind == "rez"
        rez = next(x for x in PORT.legal(world, PORT.decision(world)) if x.kind == "rez")
        assert rez.label == f"Rez {obj.name} for {obj.card_def.scp_rez}"
        costs.add(obj.card_def.scp_rez)
    assert len(costs) > 1  # the dealt layers differ, so their costs do


def test_no_scp_card_registers_an_interceptor():
    """A world rewrites who a hidden card is; a card with interceptors would keep the true card's."""
    for _identity, build_deck in D.SCP_DECKS.values():
        assert all(cd.setup_interceptors is None for cd in build_deck())


def test_the_redeal_cost_is_recorded(game):
    g, fid, iid = game
    mid, _mf, mid_iid = mid_game()
    for seat, source in ((fid, g), (iid, g), (mid_iid, mid)):
        forks = [fork(source) for _ in range(9)]
        samples = []
        for k, world in enumerate(forks):
            start = time.perf_counter()
            PORT.redeal(world, seat, random.Random(k))
            samples.append((time.perf_counter() - start) * 1000)
        faction = scp.faction_of(source.state, seat)
        print(f"\nSCP {faction} redeal at turn {source.state.turn_number}: {statistics.median(samples):.3f} ms (median of 9)")
        assert statistics.median(samples) < 15
