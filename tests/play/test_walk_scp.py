"""SCP's seeded walk through the server (``tests/play/walk.py``), its corpus, and the breaks the walk catches.

The person plays the faction of the deck it picks (SCP-8): the Foundation in seeds 0 to 5, the Insurgency in
seeds 100 to 103. Its offers are the ``scp.legal`` entries of its state (SCP-4), each sent to ``/action`` as the
client would send it.
"""
from __future__ import annotations

import asyncio
import contextlib
import copy
import dataclasses
import re

import pytest

from src.ai.scp_adapter import SCPAIAdapter
from src.cards.scp.decks import SCP_FOUNDATION_DECKS, SCP_INSURGENCY_DECKS
from src.engine import scp_actions
from src.server.models import GameStateResponse
from src.server.modes import scp as scp_mode
from tests.play.walk import CORPUS_DIR, Offer, WalkFault, corpus_difference, corpus_text, walk, write_corpus

FOUNDATION_DECKS = tuple(SCP_FOUNDATION_DECKS)
INSURGENCY_DECKS = tuple(SCP_INSURGENCY_DECKS)
# A seed at or above this one walks an Insurgency person.
INSURGENCY_PERSON = 100

# SCP-4's weights (tests/test_scp_server_turns.py): contains and advances weighted up, End Turn last.
WEIGHTS = {"SCP_CONTAIN": 20.0, "SCP_ADVANCE": 6.0, "SCP_END_TURN": 0.5}


@dataclasses.dataclass(frozen=True)
class SCPWalk:
    game_mode: str = "scp"
    # About three times the longest walk measured: 71 of the person's actions (seed 47) over seeds 0 to 80,
    # all of which end; the longest among this file's seeds is 61 (seed 1).
    max_actions: int = 200
    # SCP-4: the verb and apply give one reason, so a refusal repeats the offer's disabled_reason.
    exact_reasons: bool = True

    def create_body(self, seed: int) -> dict:
        """Below 100 the person plays the Foundation: seeds 0 to 5 play every Foundation deck, and every
        Insurgency deck among them. From 100 the person plays the Insurgency: seeds 100 to 103 play every
        Insurgency deck, against Foundation decks in turn."""
        person, bot = (FOUNDATION_DECKS, INSURGENCY_DECKS) if seed < INSURGENCY_PERSON else \
            (INSURGENCY_DECKS, FOUNDATION_DECKS)
        return {"mode": "human_vs_bot", "game_mode": "scp", "player_name": "Walker", "ai_difficulty": "medium",
                "player_deck_id": person[seed % len(person)], "ai_deck_id": bot[seed % len(bot)]}

    def prepare(self, session, seed: int) -> None:
        # The deal reads the state's RNG (scp.setup_scp_game), never the global random.
        session.game.state.rng_seed = seed

    def offers(self, state: dict, seat: str) -> list[Offer]:
        return [Offer(id=e["id"], label=e["label"], disabled_reason=e["disabled_reason"], route="action",
                      body={"player_id": seat, **e["request"]})
                for e in state["scp"]["legal"]]

    async def settle(self, session) -> None:
        """End Turn leaves the bot's turn running as a task; the person decides once it is done, or once it
        waits on the person's answer (a rez its run met). No clock: it yields to the task until one holds."""
        while (task := scp_mode.bot_turn(session)) is not None and not task.done() \
                and not scp_mode.waits_on_person(session):
            await asyncio.sleep(0)

    def weight(self, offer: Offer) -> float:
        return WEIGHTS.get(offer.body["action_type"], 1.0)

    @contextlib.contextmanager
    def running(self):
        """No pause before each bot action: the walk's push listener would make the server wait 0.4 s."""
        saved = scp_mode.BOT_ACTION_PAUSE_S
        scp_mode.BOT_ACTION_PAUSE_S = 0
        try:
            yield
        finally:
            scp_mode.BOT_ACTION_PAUSE_S = saved


WALK = SCPWalk()

# A Foundation person with each Foundation deck (0 to 3 also play the four Insurgency decks), and an
# Insurgency person with each Insurgency deck.
WALK_SEEDS = (0, 1, 2, 3, 4, 5, 100, 101, 102, 103)
# The committed corpus: a Foundation person's burnout win (61); the bot Insurgency's liberation (4, which holds
# the person's discards), Total Breach (45, which holds a Foundation person's rez prompt) and the Foundation's
# collapse (5); and an Insurgency person's liberation win (100, which holds its break prompt and its discards).
CORPUS_SEEDS = (61, 4, 45, 5, 100)
FAULT_SEED = 1


def run(seed: int, game=WALK):
    return asyncio.run(walk(game, seed))


@pytest.fixture(scope="module")
def walked():
    """Each seed walked once for this file's tests. The results are dropped when the file is done: eight of
    them hold about 200,000 objects, which slowed every later test's garbage collection by a fifth."""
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
    assert result.end["over"] and result.end["winner"] is not None, result.end
    assert result.end["actions"] >= 1 and result.corpus["states"]


@pytest.mark.parametrize("seed", CORPUS_SEEDS)
def test_the_committed_corpus_is_a_fresh_walk(seed, walked):
    difference = corpus_difference(walked(seed).corpus)
    assert difference is None, difference


def test_a_corpus_difference_names_the_seed_the_state_and_the_path(tmp_path, walked):
    fresh = walked(CORPUS_SEEDS[0]).corpus
    seed = fresh["seed"]
    changed = copy.deepcopy(fresh)
    changed["states"][9]["state"]["scp"]["me"]["credits"] += 1
    write_corpus(changed, tmp_path / "changed")
    message = corpus_difference(fresh, tmp_path / "changed")
    step, source = fresh["states"][9]["step"], fresh["states"][9]["source"]
    assert message.startswith(f"scp seed {seed}: the committed corpus differs from a fresh walk at state 9 "
                              f"(step {step}, {source}): .states[9].state.scp.me.credits:"), message
    assert f"--seed {seed} --out" in message and "--write" in message
    shorter = copy.deepcopy(fresh)
    shorter["states"].pop()
    write_corpus(shorter, tmp_path / "shorter")
    assert f".states: {len(fresh['states']) - 1} committed, {len(fresh['states'])} in the fresh walk" in \
        corpus_difference(fresh, tmp_path / "shorter")
    assert "no corpus file" in corpus_difference(fresh, tmp_path / "missing")


def test_the_corpus_folder_holds_its_seeds_only():
    assert sorted(p.name for p in (CORPUS_DIR / "scp").glob("*")) == sorted(f"seed-{s}.json.gz" for s in CORPUS_SEEDS)


def test_the_corpus_seeds_hold_a_win_for_each_faction(walked):
    person_won = {walked(seed).end["winner"] == walked(seed).corpus["person"] for seed in CORPUS_SEEDS}
    assert person_won == {True, False}, "the person wins one corpus walk and the bot another"


def test_the_corpus_holds_no_raw_id_and_keeps_zone_names(walked):
    result = walked(CORPUS_SEEDS[0])
    text = corpus_text(result.corpus).decode()
    assert len(result.ids) > 50
    assert not [i for i in result.ids if i in text]
    assert not re.findall(r"(?<![0-9a-z])[0-9a-f]{8}(?![0-9a-z])", text), "an id the walk did not collect"
    # Zone names are not ids: every state keeps GameStateResponse's own keys (battlefield, graveyard, hand,
    # stack), and the words stay as they are wherever they appear.
    fields = set(GameStateResponse.model_fields) - {"state_seq"}  # the corpus leaves out when a state was sent
    assert all(set(entry["state"]) == fields for entry in result.corpus["states"])
    for zone in ("battlefield", "graveyard", "hand", "library", "stack"):
        assert zone in text, zone


# --- Planted faults: each makes the SCP server break one rule, and the walk names it. -----------------


def _offered(session, request) -> dict | None:
    """The person's ``scp.legal`` entry that this request sends, or None."""
    action = scp_mode.to_action(session.game.state, request)
    if isinstance(action, str):
        return None
    return next((e for e in scp_mode._legal(session.game, request.player_id) if e["id"] == action.id), None)


def _plant(monkeypatch, answer):
    """Answer a request with ``answer(session, request, entry)`` where it gives one; else as the server does."""
    real = scp_mode.SCPModeAdapter.handle_action

    async def handle_action(self, session, request):
        planted = answer(session, request, _offered(session, request))
        if planted is not None:
            return planted
        return await real(self, session, request)

    monkeypatch.setattr(scp_mode.SCPModeAdapter, "handle_action", handle_action)


def _fault(game=WALK) -> WalkFault:
    with pytest.raises(WalkFault) as caught:
        run(FAULT_SEED, game)
    return caught.value


def test_a_refusal_with_no_reason_fails_the_walk(monkeypatch):
    _plant(monkeypatch, lambda s, r, entry: (False, "") if entry and entry["disabled_reason"] else None)
    fault = _fault()
    assert fault.kind == "reasonless_refusal" and fault.offer.disabled_reason, fault


def test_a_refused_enabled_offer_fails_the_walk(monkeypatch):
    enabled = []

    def answer(session, request, entry):
        if entry and not entry["disabled_reason"]:
            enabled.append(entry["id"])
            if len(enabled) == 3:
                return False, "Not now"
        return None

    _plant(monkeypatch, answer)
    fault = _fault()
    assert fault.kind == "refused_offer" and fault.offer.id == enabled[2], fault


def test_an_accepted_offer_that_changes_nothing_fails_the_walk(monkeypatch):
    faked = []

    def answer(session, request, entry):
        if entry and not entry["disabled_reason"] and not faked:
            faked.append(entry["id"])
            return True, "Action accepted"
        return None

    _plant(monkeypatch, answer)
    fault = _fault()
    assert fault.kind == "no_change" and fault.offer.id == faked[0], fault


def test_a_refusal_that_changes_the_state_fails_the_walk(monkeypatch):
    def answer(session, request, entry):
        if not entry or not entry["disabled_reason"]:
            return None
        enabled = [a for a in scp_actions.legal_actions(session.game, request.player_id)
                   if not a.disabled_reason and a.kind != "end_turn"]
        if not enabled:
            return None
        ok, reason, _events = scp_actions.apply(session.game, enabled[0])
        assert ok, reason
        return False, entry["disabled_reason"]

    _plant(monkeypatch, answer)
    fault = _fault()
    assert fault.kind == "refusal_changed_state", fault


def test_a_bot_fault_the_server_logs_and_swallows_fails_the_walk(monkeypatch):
    real_act = SCPAIAdapter.act
    raised = []

    def act(self, game, player_id, **kwargs):
        if not raised:
            raised.append(player_id)
            raise RuntimeError("planted bot fault")
        return real_act(self, game, player_id, **kwargs)

    monkeypatch.setattr(SCPAIAdapter, "act", act)
    fault = _fault()
    assert fault.kind == "exception" and "planted bot fault" in fault.detail, fault


def test_a_setup_fault_the_server_swallows_fails_the_walk(monkeypatch):
    async def setup_game(self, session):
        raise RuntimeError("planted setup fault")

    monkeypatch.setattr(scp_mode.SCPModeAdapter, "setup_game", setup_game)
    fault = _fault()
    assert fault.kind == "exception" and "finished while its game is not over" in fault.detail, fault


def test_a_disabled_offer_the_server_takes_fails_the_walk(monkeypatch):
    _plant(monkeypatch, lambda s, r, entry: (True, "Action accepted") if entry and entry["disabled_reason"] else None)
    fault = _fault()
    assert fault.kind == "accepted_disabled" and fault.offer.disabled_reason, fault


@dataclasses.dataclass(frozen=True)
class _NothingEnabled(SCPWalk):
    """A client that greys out every offer."""

    def offers(self, state: dict, seat: str) -> list[Offer]:
        return [dataclasses.replace(o, disabled_reason="Greyed out") for o in super().offers(state, seat)]


def test_a_decision_with_nothing_enabled_fails_the_walk():
    fault = _fault(_NothingEnabled())
    assert (fault.kind, fault.step) == ("stuck", 0), fault


def test_a_game_with_no_end_within_max_actions_fails_the_walk():
    pause = scp_mode.BOT_ACTION_PAUSE_S
    fault = _fault(dataclasses.replace(WALK, max_actions=3))
    assert fault.kind == "no_end", fault
    assert scp_mode.BOT_ACTION_PAUSE_S == pause > 0, "the walk puts the server's pause back, on a fault too"
