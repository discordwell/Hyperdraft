"""SCP's bot (src/ai/scp/bot.py) on either seat: the Foundation's rez and neutralize answers in a run, the
Insurgency's break answers, one action for one view, and seeded games through ``bench.play_port``."""
from __future__ import annotations

import random

from src.ai.core.bench import Caps, Meter, RandomLegal, play_port
from src.ai.core.seeds import bot_rng
from src.ai.scp import registry as R
from src.ai.scp.bot import Bot
from src.ai.scp.port import PORT
from src.ai.scp_adapter import SCPAIAdapter
from src.cards.scp import foundation as F
from src.cards.scp import insurgency as I
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.types import ZoneType
from tests.ai.scp.puzzle_setup import build, load_positions
from tests.ai.scp.test_port import normalized
from tests.test_scp_actions import give, new_game, rec, run_position


def _run_to_the_stop(g, iid, target):
    result = PORT.apply(g, next(a for a in PORT.legal(g, PORT.decision(g))
                                if a.kind == "infiltrate" and a.placement == "/".join(map(str, target))))
    assert result.ok, result
    return PORT.decision(g)


def test_it_rezzes_a_barrier_the_runner_cannot_break_and_the_anomaly_stays():
    g, fid, iid, target, anomaly, (door,), _ops = run_position([F.BLAST_DOOR], [I.SABOTEUR, I.GHOST], f_credits=6,
                                                               i_credits=10)
    d = _run_to_the_stop(g, iid, target)
    assert (d.seat, d.kind) == (fid, "rez")

    action = Bot(fid, "hard", bot_rng(1)).decide(g, d, PORT)

    assert action.kind == "rez"
    assert PORT.apply(g, action).ok
    assert door.state.scp_rezzed and anomaly.zone == ZoneType.BATTLEFIELD
    assert rec(g, fid)["cells"][0]["anomaly"] == anomaly.id and rec(g, iid)["liberation_points"] == 0


def test_it_trashes_the_only_barrier_breaker_where_the_legacy_bot_takes_the_oldest():
    """Ghost was installed first and Master Infiltrator second; neither breaks the rezzed MTF Response
    Team, so it fires and the Foundation picks the breaker. Its other cell is walled by a Blast Door that
    only Master Infiltrator can break."""
    g, fid, iid, target, _anomaly, _layers, (ghost, master) = run_position(
        [F.RESPONSE_TEAM], [I.GHOST, I.MASTER_INFILTRATOR], rezzed=(0,), f_credits=10, i_credits=10)
    fr = rec(g, fid)
    funding, fr["credits"], fr["ap"] = fr["credits"], 50, 50
    specimen = give(g, fid, F.ANOMALOUS_SPECIMEN)
    assert scp.play_card(g, fid, specimen.id, target=("new",))[0]
    specimen.state.scp_advancement = 3
    wall = give(g, fid, F.BLAST_DOOR)
    assert scp.play_card(g, fid, wall.id, target=("cell", specimen.state.scp_cell))[0]
    wall.state.scp_rezzed, wall.state.scp_facedown = True, False
    fr["credits"] = funding
    d = _run_to_the_stop(g, iid, target)
    assert (d.seat, d.kind) == (fid, "target")

    action = Bot(fid, "hard", bot_rng(2)).decide(g, d, PORT)

    assert (action.kind, action.source) == ("neutralize", master.id)
    assert SCPAIAdapter("hard").neutralize(g, iid) == ghost.id


def test_two_builds_of_one_position_get_the_same_action_from_one_seed():
    position = next(p for p in load_positions() if p["id"] == "scp-hold-sweep-low-breach")
    chosen = []
    for _ in range(2):
        built = build(position)
        d = PORT.decision(built.game)
        action = normalized(Bot(built.seat, "hard", bot_rng(5)).decide(built.game, d, PORT))
        chosen.append({**action, "source": built.game.state.objects[action["source"]].name
                       if action["source"] else None})
    assert chosen[0] == chosen[1]


def test_a_seeded_hard_game_against_random_legal_plays_through_the_port():
    g, fid, iid = new_game("SCP_dr_light", "SCP_black_lodge_cell", seed=17, rng_seed=17, rng=False)
    A.start(g)
    bots = {fid: Bot(fid, "hard", bot_rng(3)), iid: RandomLegal(iid, random.Random(4))}

    played = play_port(g, PORT, bots, Caps(turns=8, decisions=400), Meter(["hard", "random"], {"hard": [], "random": []}))

    assert played.calls[0] > 0 and bots[fid].record
    assert played.cause in ("turn cap", "containment", "burnout", "liberation", "total_breach", "foundation_collapse")


def _named(game, action) -> dict:
    shown = normalized(action)
    return {**shown, "source": game.state.objects[shown["source"]].name if shown["source"] else None}


def test_the_insurgency_breaks_a_rezzed_barrier_it_can_afford_before_a_lockable_anomaly():
    """Site-19 Command runs no traps, so the Lockbox at heat 2 is real and lockable next turn: Master
    Infiltrator breaks the rezzed Blast Door for 1 of 10 Cells."""
    g, fid, iid, target, anomaly, _layers, _ops = run_position([F.BLAST_DOOR], [I.MASTER_INFILTRATOR], rezzed=(0,),
                                                               f_credits=6, i_credits=10)
    anomaly.state.scp_advancement = 2
    d = _run_to_the_stop(g, iid, target)
    assert (d.seat, d.kind) == (iid, "break")

    action = Bot(iid, "hard", bot_rng(1)).decide(g, d, PORT)

    assert action.kind == "break"
    assert PORT.apply(g, action).ok
    assert anomaly.zone == ZoneType.GRAVEYARD and rec(g, iid)["liberation_points"] > 0


def test_the_insurgency_lets_a_sensor_fire_against_a_deck_with_no_interrogation():
    """A sensor only exposes, and Exposure matters only to an Enhanced Interrogation, which no Site-19 Command
    list holds: the Cell Ghost would pay to break the Surveillance Grid buys nothing."""
    g, fid, iid, target, _anomaly, _layers, _ops = run_position([F.SURVEILLANCE_GRID], [I.GHOST], rezzed=(0,),
                                                                f_credits=6, i_credits=10)
    d = _run_to_the_stop(g, iid, target)
    assert (d.seat, d.kind) == (iid, "break")

    action = Bot(iid, "hard", bot_rng(1)).decide(g, d, PORT)

    assert action.kind == "decline"


def _overseer(deck: str):
    """The Insurgency to move against ``deck``, a Specimen face down at heat 1 behind a face-down Sniper Nest and a
    Sniper Nest in the discard: one view for Dr. Light's Special and for Black-File Bait."""
    return build({
        "id": deck, "seat": "p2", "decision": "main",
        "setup": {"seed": 5, "turn": 6, "active": "p2", "players": {
            "p1": {"deck": deck, "credits": 4, "hand_random": 5, "graveyard": ["Sniper Nest"],
                   "cells": [{"label": "c1", "anomaly": {"card": "SCP-0863 Anomalous Specimen", "advancement": 1},
                              "layers": ["Sniper Nest"]}]},
            "p2": {"deck": "SCP_black_queen_cell", "credits": 5, "ap": 4, "hand_random": 5},
        }},
    })


def test_one_view_gets_one_action_from_one_seed():
    """CORE-3's check on SCP: a bot that read a hidden card through its worlds would choose differently in
    two true states it cannot tell apart. The Insurgency: the trap twins, and Dr. Light's Special against
    Black-File Bait; the Foundation: Black Queen Cell against Discordwell's Gambit at the first turn."""
    twins = [build(p) for p in load_positions() if p.get("twin") == "scp-trap-read"]
    pairs = [twins, [_overseer("SCP_dr_light"), _overseer("SCP_blackfile_bait")]]
    for a, b in pairs:
        chosen = [_named(x.game, Bot(x.seat, "hard", bot_rng(9)).decide(x.game, PORT.decision(x.game), PORT))
                  for x in (a, b)]
        assert chosen[0] == chosen[1]
    games = []
    for deck in ("SCP_black_queen_cell", "SCP_discordwell_gambit"):
        game = R.build_match(3, "SCP_site19_containment", deck, "x", "y").game
        A.start(game)
        games.append(game)
    chosen = [_named(game, Bot(scp.foundation_id(game.state), "hard", bot_rng(9)).decide(game, PORT.decision(game), PORT))
              for game in games]
    assert chosen[0] == chosen[1]


def test_a_seeded_hard_game_with_the_new_bots_on_both_seats_plays_through_the_port():
    g, fid, iid = new_game("SCP_dr_light", "SCP_black_lodge_cell", seed=19, rng_seed=19, rng=False)
    A.start(g)
    bots = {fid: Bot(fid, "hard", bot_rng(3)), iid: Bot(iid, "hard", bot_rng(4))}

    played = play_port(g, PORT, bots, Caps(turns=4, decisions=400), Meter(["f", "i"], {"f": [], "i": []}))

    assert played.calls[0] > 0 and played.calls[1] > 0 and bots[fid].record and bots[iid].record
    assert played.cause in ("turn cap", "containment", "burnout", "liberation", "total_breach", "foundation_collapse")


def test_the_foundation_contains_the_anomaly_it_advanced_to_its_threshold_before_its_turn_ends():
    """Regression (SCP-8 step 10): on the ladder's deal (hard against random, run seed 101, pair 30) the Hard
    Foundation advanced SCP-2451 to its threshold with three actions and took Gain with the fourth, once the
    turn's cap of copies was spent, and the next run freed it. It now contains the moment it can."""
    from src.ai.core.seeds import seed_for

    x, y = R.pairings()[30 % len(R.pairings())]
    matchup = f"scp:{x}|{y}"
    seed = seed_for(101, matchup, 30 // len(R.pairings()))
    bot_seeds = [seed_for(101, f"{matchup}:{slot}", 30 // len(R.pairings())) for slot in ("a", "b")]
    match = R.build_match(seed, x, y, R.BOTS["hard"](bot_seeds[0], x), R.BOTS["random"](bot_seeds[1], y))
    game = match.game
    fid = scp.foundation_id(game.state)
    assert A.start(game)[0]
    while (d := PORT.decision(game)) is not None:
        contains = [a for a in PORT.legal(game, d) if a.kind == "contain" and a.disabled_reason is None]
        action = match.bots[d.seat].decide(game, d, PORT)
        if d.seat == fid and d.kind == "main" and contains:
            assert action.kind == "contain", (game.state.turn_number, action.id)
            return
        assert PORT.apply(game, action).ok
    raise AssertionError("the Foundation never had a contain to make")
