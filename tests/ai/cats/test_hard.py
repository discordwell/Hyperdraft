"""The Hard Cats bot: legal, deterministic by its seed, and blind to what its seat cannot see (CATS-7)."""
from __future__ import annotations

import copy
import random

import pytest

from src.ai.cats import hard
from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT, SEATS, CatsGame, canonical
from src.ai.core.bench import RandomLegal
from src.ai.core.fork import fork_for_seat
from src.ai.core.seeds import bot_rng
from src.engine import cats_core as C
from tests.ai.cats.seeded import game
from tests.ai.cats.test_bot import play_out


def hard_bot(seat: str, seed: int = 0) -> Bot:
    return Bot(seat, "hard", bot_rng(seed))


@pytest.mark.parametrize("seat", SEATS)
def test_every_hard_choice_is_legal_over_20_games_in_either_seat(seat):
    other = "p2" if seat == "p1" else "p1"
    for i in range(10):
        assert len(play_out(game(i), {seat: hard_bot(seat, i), other: RandomLegal(other, random.Random(i))})) >= 18
        assert len(play_out(game(i + 10), {seat: hard_bot(seat, i), other: Bot(other, "regular", bot_rng(0))})) >= 18


def test_the_same_bot_seed_gives_the_same_choices():
    for i in range(4):
        runs = [play_out(game(40 + i), {"p1": hard_bot("p1", i), "p2": hard_bot("p2", i + 1)}) for _ in range(2)]
        assert runs[0] == runs[1]


def positions_with_hard(per_kind: int) -> dict[str, list[tuple[CatsGame, Bot]]]:
    """Mid-game positions where Hard (seat p1, against Regular) owes a choice, each with a copy of its bot as it
    stands there: its generator at the same point."""
    found: dict[str, list[tuple[CatsGame, Bot]]] = {"main": [], "respond": [], "choice": []}
    i = 0
    while min(map(len, found.values())) < per_kind:
        g, rng = game(2000 + i), random.Random(i)
        bots = {"p1": hard_bot("p1", i), "p2": Bot("p2", "regular", bot_rng(0))}
        while (d := PORT.decision(g)) is not None:
            enabled = [a for a in PORT.legal(g, d) if a.disabled_reason is None]
            if (d.seat == "p1" and len(enabled) > 1 and g.state.round > 1 and len(found[d.kind]) < per_kind
                    and rng.random() < 0.35):
                found[d.kind].append((CatsGame(g.state, [dict(p) for p in g.plays], g.digest), copy.deepcopy(bots["p1"])))
            assert PORT.apply(g, bots[d.seat].decide(g, d, PORT)).ok
        i += 1
    return found


def test_two_true_states_with_one_view_get_one_choice():
    # CORE-3's test (e) on Cats, for Hard: the hidden cards dealt again from another seed change nothing the seat
    # sees, so with the same bot seed they may change nothing it chooses. A rollout run from the true state, or a
    # world dealt from it by anything but the seat's view, would change it.
    moved = 0
    for kind, items in positions_with_hard(20).items():
        for k, (g, bot) in enumerate(items):
            d = PORT.decision(g)
            other = CatsGame(g.state, g.plays, g.digest)
            PORT.redeal(other, d.seat, random.Random(10_000 + k))
            assert PORT.view(other, d.seat) == PORT.view(g, d.seat)
            moved += other.state != g.state
            assert copy.deepcopy(bot).decide(other, d, PORT) == copy.deepcopy(bot).decide(g, d, PORT), (kind, k)
    assert moved >= 55  # nearly every redeal moved a hidden card


def test_every_world_hard_weighs_is_one_fork_for_seat_deals():
    # Hard forks the true game once (`fork_for_seat`) and deals its other worlds again from that world
    # (`port.redealt`). A deal depends only on the seat's view and the generator, so each world is exactly the one
    # `fork_for_seat` deals from the true game with the same generator.
    g = game(77)
    rng = random.Random(1)
    while not (g.state.round >= 3 and PORT.decision(g).seat == "p1" and g.state.phase == C.POUNCE):
        d = PORT.decision(g)
        assert PORT.apply(g, rng.choice([a for a in PORT.legal(g, d) if a.disabled_reason is None])).ok
    worlds = hard.Hard(0, random.Random(5)).worlds(g, 6)
    seeds = random.Random(5)
    assert len(worlds) == 6 and len({w.seats[1].hand for w in worlds}) > 1
    for w in worlds:
        assert w == fork_for_seat(g, "p1", PORT, random.Random(seeds.getrandbits(32))).state
        assert canonical(w, 0) == canonical(g.state, 0)
