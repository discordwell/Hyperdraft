"""Cats' seeded walk through the server (``tests/play/walk.py``), and its corpus.

The person is seat 0 against the bot. Its offers are what the board lets it press, and only when it
owes the move: at its Pounce or Counter one ``CATS_PLAY_CARD`` per hand card, and at its claim one
``CATS_CHOOSE_PILE`` per pile of ``mode_state.claim``, each enabled with its points or disabled with
the reason the server refuses it with.
"""
from __future__ import annotations

import asyncio
import contextlib
import copy
import dataclasses
import re

import pytest

import src.engine.cats_core as C
from src.cards.cats.CATS.decks import CATS_DECKS
from src.server.modes.cats import cats_state, seat_of
from tests.play.walk import CORPUS_DIR, Offer, corpus_difference, write_corpus, walk

DECKS = tuple(CATS_DECKS)
_POINTS = re.compile(r"\(([+-]\d+)\)$")


def _owes(cats: dict) -> str | None:
    """What the person owes now (the board's banner rule): "play", "claim", or None."""
    if cats["game_over"]:
        return None
    if cats["phase"] == "claim":
        return "claim" if cats["current_trick"]["winner"] == "me" else None
    if (cats["phase"] == "pounce") != (cats["lead_player"] == "me"):
        return "play"
    return None


@dataclasses.dataclass(frozen=True)
class CatsWalk:
    game_mode: str = "cats"
    # About three times the longest walk measured: 16 of the person's actions (9 plays and 7 claims)
    # over seeds 0 to 59, all of which end.
    max_actions: int = 48
    # The claim preview's reason is check()'s words, which the server refuses that claim with.
    exact_reasons: bool = True

    def create_body(self, seed: int) -> dict:
        """Seeds 0 to 5 play each of the six decks as the person's; the bot's deck is the seed's too."""
        return {"mode": "human_vs_bot", "game_mode": "cats", "player_name": "Walker", "ai_difficulty": "medium",
                "player_deck_id": DECKS[seed % len(DECKS)],
                "ai_deck_id": DECKS[(seed + 1 + seed // len(DECKS)) % len(DECKS)]}

    def prepare(self, session, seed: int) -> None:
        # The core's seed is one draw from the state's RNG at setup (modes/cats.py, setup_game).
        session.game.state.rng_seed = seed

    def offers(self, state: dict, seat: str) -> list[Offer]:
        cats = state["cats"]
        owes = _owes(cats)
        if owes == "play":
            return [Offer(id=f"play:{c['id']}", label=c["name"], disabled_reason=None, route="action",
                          body={"player_id": seat, "action_type": "CATS_PLAY_CARD", "card_id": c["id"]})
                    for c in cats["player"]["hand"]]
        if owes == "claim":
            piles = state["mode_state"]["claim"]["piles"]
            return [Offer(id=f"claim:{pile}",
                          label=f"Claim {pile}" + (f" ({entry['points']:+d})" if entry["points"] is not None else ""),
                          disabled_reason=entry["reason"], route="action",
                          body={"player_id": seat, "action_type": "CATS_CHOOSE_PILE", "pile_name": f"pile_{pile}"})
                    for pile, entry in piles.items()]
        return []

    async def settle(self, session) -> None:
        """``handle_action`` plays the bot's moves before it answers: the person owes the move, or the game is over."""
        state = cats_state(session)
        turn = C.to_move(state)
        if session.is_finished or turn is None:
            return
        people = {seat_of(session, pid) for pid in session.human_players}
        if turn[0] not in people:
            raise RuntimeError(f"the server answered while seat {turn[0]} owes its {turn[1]}")

    def weight(self, offer: Offer) -> float:
        """Claims lean to their points (a claim that costs points still has a chance); every card alike."""
        found = _POINTS.search(offer.label)
        return 1.0 if found is None else max(1, int(found.group(1)) + 2)

    def running(self):
        """Nothing to set: the match ends inside a request, after /start's task has returned, so
        run_game_session never archives it (a walk writes nothing under storage/)."""
        return contextlib.nullcontext()


WALK = CatsWalk()

WALK_SEEDS = (0, 1, 2, 3, 4, 5)
# The committed corpus: the fewest seeds whose walks hold every frame the corpus vitest reads
# (frontend/src/test/corpus/cats.test.tsx). Seed 0 holds a claim with piles offered and one disabled,
# a trick the bot won and claimed, a Sneaky trick, the person's own Snack forced into Snack, a Trinket
# attached and the person's win; seed 3 the bot's win. Chosen over seeds 0 to 15 once CATS-7's refill
# merged, which made the person win seed 1 (2026-12-15).
CORPUS_SEEDS = (0, 3)


def run(seed: int, game=WALK):
    return asyncio.run(walk(game, seed))


@pytest.fixture(scope="module")
def walked():
    results = {}

    def get(seed: int):
        if seed not in results:
            results[seed] = run(seed)
        return results[seed]

    yield get
    results.clear()


@pytest.mark.parametrize("seed", WALK_SEEDS)
def test_a_seeded_walk_meets_no_break(seed, walked):
    result = walked(seed)
    assert result.end["over"] and result.end["actions"] >= 9, result.end
    assert result.end["refusals"] >= 1, "every walk sends a disabled claim and has it refused with its reason"
    assert result.corpus["create"]["player_deck_id"] == DECKS[seed]


@pytest.mark.parametrize("seed", CORPUS_SEEDS)
def test_the_committed_corpus_is_a_fresh_walk(seed, walked):
    difference = corpus_difference(walked(seed).corpus)
    assert difference is None, difference


def test_a_corpus_difference_names_the_seed_the_state_and_the_path(tmp_path, walked):
    fresh = walked(CORPUS_SEEDS[0]).corpus
    seed = fresh["seed"]
    changed = copy.deepcopy(fresh)
    changed["states"][3]["state"]["mode_state"]["scores"]["me"]["total"] += 1
    write_corpus(changed, tmp_path / "changed")
    message = corpus_difference(fresh, tmp_path / "changed")
    step, source = fresh["states"][3]["step"], fresh["states"][3]["source"]
    assert message.startswith(f"cats seed {seed}: the committed corpus differs from a fresh walk at state 3 "
                              f"(step {step}, {source}): .states[3].state.mode_state.scores.me.total:"), message


def test_the_corpus_folder_holds_its_seeds_only():
    assert sorted(p.name for p in (CORPUS_DIR / "cats").glob("*")) == sorted(f"seed-{s}.json.gz" for s in CORPUS_SEEDS)


def _frames(corpus: dict) -> set[str]:
    """The frames the corpus vitest reads, as the person's states hold them."""
    found = set()
    for entry in corpus["states"]:
        state = entry["state"]
        cats, mode = state["cats"], state["mode_state"]
        last = mode.get("last_trick")
        claim = mode.get("claim")
        if claim and claim["piles"]:
            offered = [p for p, e in claim["piles"].items() if e["reason"] is None]
            if len(offered) >= 2 and len(offered) < 4:
                found.add("claim")
        if last and last["winner"] == "opponent" and last["pile"] and not cats["game_over"]:
            found.add("bot_won")
        if last and last["rule"] == "Sneaky":
            found.add("sneaky")
        if last and last["winner"] == "me" and last["forced"] == C.FORCED_BY_SNACK and last["pile"] == "snack":
            found.add("forced_snack")
        if any(cards for side in mode["trinkets"].values() for cards in side["piles"].values()):
            found.add("trinket")
        if state["is_game_over"]:
            found.add("person_won" if state["winner"] == corpus["person"] else "bot_won_game")
    return found


def test_the_corpus_seeds_hold_every_frame_the_vitest_reads(walked):
    frames = set().union(*(_frames(walked(seed).corpus) for seed in CORPUS_SEEDS))
    assert frames == {"claim", "bot_won", "sneaky", "forced_snack", "trinket", "person_won", "bot_won_game"}, frames
