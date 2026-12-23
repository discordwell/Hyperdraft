"""Pokémon's seeded walk through the server (``tests/play/walk.py``), its corpus, and the breaks the walk catches.

The person plays against the served bot at "medium" (the legacy bot, until PKM-9). Pokémon's game loop runs in
``/start``'s task, so ``settle`` yields until the server waits on the person or the match is over, and ``running``
turns the replay archive off (PLAN §4.2).

The person's offers are what the board offers:

- at their main decision, every entry of ``mode_state.actions`` (``offered_pokemon_actions``), sent as its
  ``request`` (the board's request shape), disabled ones with their ``disabled_reason``;
- at a choice they owe (the opening, a promotion, a Trainer's target, Ultra Ball's discards, Super Rod's picks, a
  Tool's holder): route ``"choice"``, one offer per option for a single pick, and the first and the last k options
  for a pick of k.

The deal: ``/create`` gives the person the Fire or the Water deck from the global ``random``, so ``create_body``
seeds it; ``prepare`` seeds the game and the global ``random`` the legacy bot reads.
"""
from __future__ import annotations

import asyncio
import contextlib
import dataclasses
import random
import re

import pytest

from src.server.models import GameStateResponse
from tests.play.walk import CORPUS_DIR, Offer, corpus_difference, corpus_text, walk, waits_on_person

# Attacks and plays are weighted up, End Turn and a retreat down, so walks end.
WEIGHTS = {"PKM_ATTACK": 4.0, "PKM_PLAY_CARD": 3.0, "PKM_ATTACH_ENERGY": 3.0, "PKM_EVOLVE": 3.0,
           "PKM_USE_ABILITY": 2.0, "PKM_RETREAT": 0.5, "PKM_END_TURN": 0.5}

# How long the bot may take to hand the move back before the walk calls it a hang.
SETTLE_TIMEOUT_S = 120.0


@dataclasses.dataclass(frozen=True)
class PokemonWalk:
    game_mode: str = "pokemon"
    # About three times the longest walk measured: 79 of the person's actions (seed 19) over seeds 0 to 23,
    # all of which end.
    max_actions: int = 240
    # A refused move repeats refusal_reason's words, which the offers carry as disabled_reason.
    exact_reasons: bool = True

    def create_body(self, seed: int) -> dict:
        """The served match. ``/create`` deals the Fire and the Water deck from the global ``random``
        (``routes/match.py``), so the seed is set here, before the request."""
        random.seed(seed)
        return {"mode": "human_vs_bot", "game_mode": "pokemon", "player_name": "Walker", "ai_difficulty": "medium"}

    def prepare(self, session, seed: int) -> None:
        """The game's own RNG (shuffles, the coin, flips) and the global ``random`` the legacy bot reads."""
        session.game.state.rng_seed = seed
        random.seed(seed)

    def offers(self, state: dict, seat: str) -> list[Offer]:
        choice = state.get("pending_choice")
        if choice and choice.get("player") == seat:
            return self._choice(choice, seat)
        return [
            Offer(id=action["id"], label=action["label"], disabled_reason=action.get("disabled_reason"),
                  route="action", body={**action["request"], "player_id": seat})
            for action in (state.get("mode_state") or {}).get("actions") or []
        ]

    def _choice(self, choice: dict, seat: str) -> list[Offer]:
        ids = [o["id"] if isinstance(o, dict) else o for o in choice.get("options") or []]
        low, high = choice.get("min_choices", 1), choice.get("max_choices", 1)

        def pick(selected: list, name: str) -> Offer:
            return Offer(id=f"choice:{name}", label=f"Choose {name}", disabled_reason=None, route="choice",
                         body={"choice_id": choice["id"], "player_id": seat, "selected": selected})

        if high == 1 and low <= 1:
            offers = [pick([oid], str(oid)) for oid in ids]
            return offers + ([pick([], "none")] if low == 0 or not offers else [])
        k = max(low, 1) if ids else 0
        offers = [pick(ids[:k], "first")]
        if ids[-k:] != ids[:k]:
            offers.append(pick(ids[-k:], "last"))
        return offers

    async def settle(self, session) -> None:
        """Yield to the game loop until it waits on the person or the match is over."""
        person = next(iter(session.human_players))
        loop = asyncio.get_running_loop()
        deadline = loop.time() + SETTLE_TIMEOUT_S
        while not (waits_on_person(session, person) or session.is_finished):
            if loop.time() > deadline:
                raise RuntimeError(f"the server did not wait on the person within {SETTLE_TIMEOUT_S:.0f} s")
            await asyncio.sleep(0)

    def weight(self, offer: Offer) -> float:
        return WEIGHTS.get(offer.body.get("action_type"), 1.0)

    @contextlib.contextmanager
    def running(self):
        """No replay archive: run_game_session writes the finished match under storage/replays."""
        from src.server import replay_archive

        saved = replay_archive.archive_match
        replay_archive.archive_match = lambda *args, **kwargs: None
        try:
            yield
        finally:
            replay_archive.archive_match = saved


WALK = PokemonWalk()

# Seeds 0, 5 and 7 give the person the Fire deck, the others Water; the coin gives the bot turn 1 in 0, 3, 5
# and 6, the person in 1, 2, 4 and 7.
WALK_SEEDS = tuple(range(8))
# The committed corpus: seed 3 (Water against Fire, the bot plays turn 1, the person wins at turn 29) holds every
# frame but a bot's win; seed 6 (Water, the bot plays turn 1 and wins at turn 5) is a short walk the bot wins.
CORPUS_SEEDS = (3, 6)


def run(seed: int, game=WALK):
    return asyncio.run(walk(game, seed))


@pytest.fixture(scope="module")
def walked():
    """Each seed walked once for this file's tests; dropped when the file is done."""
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
    assert result.end["over"], result.end
    assert result.end["actions"] >= 1 and result.corpus["states"]


@pytest.mark.parametrize("seed", CORPUS_SEEDS)
def test_the_committed_corpus_is_a_fresh_walk(seed, walked):
    difference = corpus_difference(walked(seed).corpus)
    assert difference is None, difference


def test_the_corpus_folder_holds_its_seeds_only():
    assert sorted(p.name for p in (CORPUS_DIR / "pokemon").glob("*")) == sorted(f"seed-{s}.json.gz" for s in CORPUS_SEEDS)


def _frames(corpus: dict) -> set[str]:
    """The frames ``frontend/src/test/corpus/pokemon.test.tsx`` reads, found in one walk's states."""
    person = corpus["person"]
    found: set[str] = set()
    for entry in corpus["states"]:
        state = entry["state"]
        mode = state.get("mode_state") or {}
        choice = state.get("pending_choice") or {}
        if any(a["type"] == "PKM_ATTACK" and a.get("disabled_reason") for a in mode.get("actions") or []):
            found.add("disabled attack")
        if choice.get("player") == person and choice.get("source_id") == "promote":
            found.add("promotion")
        if choice.get("player") == person and choice.get("source_id") == "Nest Ball" and mode.get("choice_cards"):
            found.add("nest ball faces")
        bot_turns = {}
        for line in state.get("game_log") or []:
            if line.get("player") and line["player"] != person:
                bot_turns.setdefault(line["turn"], set()).add(line["event_type"])
        if any({"attack", "ko"} <= kinds for kinds in bot_turns.values()):
            found.add("bot attack and knockout")
    first = next((line for entry in corpus["states"] for line in entry["state"].get("game_log") or []
                  if line["event_type"] == "turn_start"), None)
    if first is not None and first["player"] != person:
        found.add("bot plays turn 1")
    found.add("person wins" if corpus["end"]["winner"] == person else "bot wins")
    return found


FRAMES = {"disabled attack", "promotion", "nest ball faces", "bot attack and knockout", "bot plays turn 1",
          "person wins", "bot wins"}


def test_the_corpus_seeds_hold_every_frame_the_vitest_reads(walked):
    held = set().union(*(_frames(walked(seed).corpus) for seed in CORPUS_SEEDS))
    assert held == FRAMES, f"missing: {sorted(FRAMES - held)}"


def test_the_corpus_holds_no_raw_id_and_keeps_zone_names(walked):
    result = walked(CORPUS_SEEDS[0])
    text = corpus_text(result.corpus).decode()
    assert len(result.ids) > 50
    assert not [i for i in result.ids if i in text]
    assert not re.findall(r"(?<![0-9a-z])[0-9a-f]{8}(?![0-9a-z])", text), "an id the walk did not collect"
    fields = set(GameStateResponse.model_fields) - {"state_seq"}  # the corpus leaves out when a state was sent
    assert all(set(entry["state"]) == fields for entry in result.corpus["states"])
    for zone in ("active_pokemon", "bench", "hand"):
        assert zone in text, zone


def test_a_walk_is_the_same_twice(walked):
    assert run(CORPUS_SEEDS[1]).corpus == walked(CORPUS_SEEDS[1]).corpus


def test_the_walk_puts_the_replay_archive_back():
    from src.server import replay_archive

    real = replay_archive.archive_match
    with WALK.running():
        assert replay_archive.archive_match is not real
        assert replay_archive.archive_match("m", {}) is None
    assert replay_archive.archive_match is real
