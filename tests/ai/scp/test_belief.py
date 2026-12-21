"""The deck belief (src/ai/scp/belief.py): a seat's posterior over the other faction's served lists, read from
its view alone."""
from __future__ import annotations

import random

import pytest

from src.ai.scp import belief
from src.ai.scp.port import PORT
from src.cards.scp import foundation as F
from src.cards.scp import insurgency as I
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.types import ZoneType
from tests.ai.scp.puzzle_setup import build, load_positions
from tests.test_scp_actions import give, new_game


def position(foundation_deck: str, *, graveyard=(), cells=(), hand_random=4, insurgency_deck="SCP_black_queen_cell"):
    """An Insurgency to move against ``foundation_deck``, built by the puzzle loader from data alone."""
    return build({
        "id": "belief", "seat": "p2", "decision": "main",
        "setup": {"seed": 3, "turn": 4, "active": "p2", "players": {
            "p1": {"deck": foundation_deck, "credits": 4, "hand_random": hand_random,
                   "graveyard": list(graveyard), "cells": list(cells)},
            "p2": {"deck": insurgency_deck, "credits": 5, "ap": 4, "hand_random": 5},
        }},
    })


def test_overseer_with_a_spent_recovery_and_a_rezzed_blast_door_is_dr_light():
    built = build(next(p for p in load_positions() if p["id"] == "scp-drlight-hq-lock"))

    assert belief.seen(built.game, built.seat) == {"Containment Recovery": 1, "Blast Door": 1}
    assert belief.posterior(built.game, built.seat) == {
        "SCP_blackfile_bait": 0.0, "SCP_blacksite_interrogation": 0.0, "SCP_dr_light": 1.0, "SCP_sentry_aggro": 0.0}


def test_site19_command_with_nothing_seen_is_either_list_at_one_half():
    g, _fid, iid = new_game("SCP_site19_containment", "SCP_black_lodge_cell", seed=2, rng_seed=2, rng=False)
    A.start(g)

    assert belief.seen(g, iid) == {}
    assert belief.posterior(g, iid) == {"SCP_recontainment": 0.5, "SCP_site19_containment": 0.5}


def test_the_foundation_reads_the_black_queen_cell_list_from_a_discarded_wetwork():
    g, fid, iid = new_game("SCP_site19_containment", "SCP_discordwell_gambit", seed=2, rng_seed=2, rng=False)
    A.start(g)
    assert belief.posterior(g, fid) == {"SCP_black_queen_cell": 0.5, "SCP_discordwell_gambit": 0.5}

    scp._relocate(g, give(g, iid, I.WETWORK), ZoneType.GRAVEYARD)

    assert belief.posterior(g, fid) == {"SCP_black_queen_cell": 1.0, "SCP_discordwell_gambit": 0.0}


def test_the_weights_are_the_hypergeometric_counts_of_the_seen_cards():
    """A seen Honeypot Cell: Black-File Bait holds 1, Black-Site Interrogation 2, the other Overseer lists none."""
    built = position("SCP_blackfile_bait", graveyard=["SCP-4011 Honeypot Cell"])

    assert belief.weights(built.game, built.seat) == {
        "SCP_blackfile_bait": 1, "SCP_blacksite_interrogation": 2, "SCP_dr_light": 0, "SCP_sentry_aggro": 0}


def test_a_list_that_cannot_fill_the_face_down_layers_is_ruled_out():
    """Twelve face-down layers: Black-Site Interrogation holds 11 layers, the other Overseer lists 12 or more."""
    layers = ["MTF Response Team"] * 3 + ["Sniper Nest"] * 3 + ["Surveillance Grid"] * 3 + ["Tripwire Sensor"] * 2 \
        + ["Kill-on-Sight Order"]
    cells = [{"label": f"c{k}", "layers": [layer]} for k, layer in enumerate(layers, 1)]
    built = position("SCP_sentry_aggro", cells=cells)

    assert [kind for _oid, kind in belief.face_down_slots(built.game, built.seat)] == ["layer"] * 12
    post = belief.posterior(built.game, built.seat)
    assert post["SCP_blacksite_interrogation"] == 0.0
    assert post["SCP_sentry_aggro"] == post["SCP_dr_light"] == post["SCP_blackfile_bait"] == pytest.approx(1 / 3)


def test_a_seen_card_no_list_of_the_identity_holds_gives_an_empty_belief():
    g, _fid, iid = new_game("SCP_site19_containment", "SCP_black_lodge_cell", seed=2, rng_seed=2, rng=False)
    A.start(g)
    fid = scp.foundation_id(g.state)
    scp._relocate(g, give(g, fid, F.HONEYPOT_CELL), ZoneType.GRAVEYARD)

    assert belief.posterior(g, iid) == {}
    with pytest.raises(ValueError, match="Site-19 Command"):
        belief.sample_list(g, iid, random.Random(0))


def test_two_true_states_with_one_view_give_one_belief():
    """Dr. Light's Special and Black-File Bait, each with a Specimen face down at heat 1 and a Sniper Nest in the
    discard: the Insurgency's views are equal and so are its beliefs and its draws."""
    cells = [{"label": "c1", "anomaly": {"card": "SCP-0863 Anomalous Specimen", "advancement": 1}}]
    a = position("SCP_dr_light", graveyard=["Sniper Nest"], cells=cells)
    b = position("SCP_blackfile_bait", graveyard=["Sniper Nest"], cells=cells)
    assert PORT.view(a.game, a.seat).data == PORT.view(b.game, b.seat).data

    assert belief.posterior(a.game, a.seat) == belief.posterior(b.game, b.seat)
    assert [belief.sample_list(a.game, a.seat, random.Random(s)) for s in range(20)] == \
        [belief.sample_list(b.game, b.seat, random.Random(s)) for s in range(20)]


def test_no_card_in_a_hand_or_a_library_moves_the_belief():
    built = build(next(p for p in load_positions() if p["id"] == "scp-drlight-hq-lock"))
    g, seat = built.game, built.seat
    fid = scp.foundation_id(g.state)
    before = belief.weights(g, seat)
    hand, library = g.state.zones[f"hand_{fid}"].objects, g.state.zones[f"library_{fid}"].objects
    hand[0], library[0] = library[0], hand[0]
    g.state.objects[hand[0]].zone, g.state.objects[library[0]].zone = ZoneType.HAND, ZoneType.LIBRARY
    for oid in hand + library:  # every hidden Foundation card named a Honeypot, which no Dr. Light list holds
        g.state.objects[oid].name = F.HONEYPOT_CELL.name
        g.state.objects[oid].card_def = F.HONEYPOT_CELL

    assert belief.weights(g, seat) == before
