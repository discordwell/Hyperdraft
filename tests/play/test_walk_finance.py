"""Finance's seeded walk through the server (``tests/play/walk.py``), its corpus, and the breaks the walk catches.

The person is the first seat; the bot plays the deck the seed gives it. Finance's game loop runs in
``/start``'s task, so ``settle`` yields until the server waits on the person or the match is over, and
``running`` turns the replay archive off (PLAN §4.2).

The person's offers are what the board offers, built from the person's state as the board builds them
(``frontend/src/games/finance.tsx``), each with the reason the board shows:

- at a main decision (their Trading Session or Settlement): ``FIN_PLAY_CARD`` per hand card, disabled with
  ``finance_hand``'s reason; in the Trading Session, ``FIN_DECLARE_ATTACKERS`` for each single Trader
  ``finance_attackers`` allows, all of them, and none when an attack is declared (never the declaration the
  server already holds), and one disabled per Trader it refuses, with its reason; an ability per target
  (``finance_abilities``); ``FIN_END_TURN`` (Attack, Skip combat or End turn);
- at their response window: ``FIN_PLAY_RESPONSE`` per Order ``finance_hand`` allows, and ``FIN_PASS_RESPONSE``.
  The board disables an Order the server refuses; the walk sends none, since a refused response closes the
  window (``FinanceTurnManager._run_priority_loop``) and would read as a refusal that changed the state;
- at their block prompt: no blocks, each attacker blocked by the first Trader ``finance_blockers`` allows,
  and every attacker blocked by distinct allowed Traders in order;
- at a choice they owe: route ``"choice"``, one offer per option for a single pick, and the first and the
  last k options for a pick of k (the client is not sent the choice's ``heuristic_pick``), and nothing
  when the choice allows nothing.
"""
from __future__ import annotations

import asyncio
import contextlib
import copy
import dataclasses
import random
import re

import pytest

from src.cards.finance import FINANCE_DECKS
from src.server.models import GameStateResponse
from src.server.modes import finance as finance_mode
from tests.play.walk import CORPUS_DIR, Offer, WalkFault, corpus_difference, corpus_text, walk, waits_on_person, write_corpus

DECKS = tuple(FINANCE_DECKS)

# Plays and attacks are weighted up, the end of a phase down.
WEIGHTS = {"FIN_PLAY_CARD": 4.0, "FIN_DECLARE_ATTACKERS": 2.0, "FIN_ACTIVATE_ABILITY": 2.0,
           "FIN_PLAY_RESPONSE": 2.0, "FIN_END_TURN": 0.5}

# How long the bot may take to hand the move back before the walk calls it a hang.
SETTLE_TIMEOUT_S = 120.0


def _state_action(seat: str, action_type: str, **fields) -> dict:
    return {"action_type": action_type, "player_id": seat, **fields}


def _offer(offer_id: str, label: str, body: dict, reason: str | None = None, route: str = "action") -> Offer:
    return Offer(id=offer_id, label=label, disabled_reason=reason, route=route, body=body)


@dataclasses.dataclass(frozen=True)
class FinanceWalk:
    game_mode: str = "finance"
    # About three times the longest walk measured: 343 of the person's actions (seed 11) over seeds 0 to 21,
    # all of which end; the longest among this file's seeds is 218 (seed 8).
    max_actions: int = 1000
    # A refused play repeats _play_cost's reason, and a refused attack _trader_refusal's, word for word.
    exact_reasons: bool = True

    def create_body(self, seed: int) -> dict:
        """Seeds 0 to 10 put each of the 11 decks on the person's side; seed 0 is the Draft door's pairing,
        High Frequency against Quant."""
        return {"mode": "human_vs_bot", "game_mode": "finance", "player_name": "Walker", "ai_difficulty": "medium",
                "player_deck_id": DECKS[seed % len(DECKS)], "ai_deck_id": DECKS[(seed + 2) % len(DECKS)]}

    def prepare(self, session, seed: int) -> None:
        """Seed the game, and deal again from the seed.

        The match route deals at ``/create`` (``GameSession.add_cards_to_deck``: a foil roll per card, then
        a shuffle), before a seed can be set, from an RNG that ``_get_rng`` draws from the global random. So
        the libraries are put back in the order their cards were made and dealt again the same way from
        ``random.Random(seed)``. The opening hands are drawn at ``/start``, and a seeded game seeds each bot
        (``modes/finance.py``)."""
        from src.server.session import FOIL_RATE

        state = session.game.state
        state.rng_seed = seed
        state._rng = random.Random(seed)
        for pid in session.player_ids:
            library = state.zones[f"library_{pid}"]
            held = set(library.objects)
            library.objects[:] = [oid for oid in state.objects if oid in held]
            for oid in library.objects:
                state.objects[oid].state.foil = state._rng.random() < FOIL_RATE
            session.game.shuffle_library(pid)

    def offers(self, state: dict, seat: str) -> list[Offer]:
        mode_state = state.get("mode_state") or {}
        choice = state.get("pending_choice")
        combat = mode_state.get("finance_combat") or {}
        pending = state.get("finance_pending_response") or {}
        if choice and choice.get("player") == seat:
            return self._choice(choice, seat)
        if combat.get("phase") == "declare_blockers" and combat.get("defending_player") == seat:
            return self._blocks(combat, mode_state.get("finance_blockers") or {}, seat)
        if pending.get("prompted_player_id") == seat:
            return self._responses(state, mode_state.get("finance_hand") or {}, pending, seat)
        if state.get("active_player") == seat:
            return self._main(state, mode_state, seat)
        return []

    def _main(self, state: dict, mode_state: dict, seat: str) -> list[Offer]:
        hand = mode_state.get("finance_hand") or {}
        offers = [
            _offer(f"play:{card['id']}", f"Play {card['name']}",
                   _state_action(seat, "FIN_PLAY_CARD", card_id=card["id"]), hand.get(card["id"], {}).get("reason"))
            for card in state.get("hand") or []
        ]
        in_session = state.get("finance_phase") == "TRADING_SESSION"
        if in_session:
            attackers = mode_state.get("finance_attackers") or {}
            combat = mode_state.get("finance_combat") or {}
            held = [a["attacker_id"] for a in combat.get("attackers", [])] if combat.get("attacking_player") == seat else []
            able = [tid for tid, reason in attackers.items() if reason is None]
            declarations = [[tid] for tid in able] + ([able] if len(able) > 1 else []) + ([[]] if held else [])
            for ids in declarations:
                if ids != held:
                    offers.append(_offer(f"attack:{','.join(ids) or '-'}", "Attack with " + (", ".join(ids) or "none"),
                                         _state_action(seat, "FIN_DECLARE_ATTACKERS",
                                                       attackers=[{"attacker_id": tid} for tid in ids])))
            for tid, reason in attackers.items():
                if reason is not None:
                    offers.append(_offer(f"attack:{tid}", f"Attack with {tid}",
                                         _state_action(seat, "FIN_DECLARE_ATTACKERS", attackers=[{"attacker_id": tid}]),
                                         reason))
        offers.extend(self._abilities(state, mode_state.get("finance_abilities") or {}, seat))
        label = ("Attack" if (mode_state.get("finance_combat") or {}).get("attacking_player") == seat else "Skip combat") \
            if in_session else "End turn"
        offers.append(_offer("end", label, _state_action(seat, "FIN_END_TURN")))
        return offers

    def _abilities(self, state: dict, abilities: dict, seat: str) -> list[Offer]:
        traders = [c["id"] for c in state.get("battlefield") or [] if "FIN_TRADER" in c["types"]]
        opponent = next((pid for pid in state.get("players") or {} if pid != seat), None)
        offers = []
        for source, entries in abilities.items():
            for ability in entries:
                kind = ability.get("target_kind") or ""
                targets = [[]] if not ability["targets"] else [[t] for t in traders] + (
                    [[opponent]] if kind == "trader_or_player" and opponent else [])
                for target in targets:
                    offers.append(_offer(f"ability:{source}:{ability['index']}:{','.join(target)}",
                                         f"Activate {source} #{ability['index']}",
                                         _state_action(seat, "FIN_ACTIVATE_ABILITY", source_id=source,
                                                       ability_index=ability["index"], targets=[target] if target else [])))
        return offers

    def _responses(self, state: dict, hand: dict, pending: dict, seat: str) -> list[Offer]:
        offers = [
            _offer(f"respond:{card['id']}", f"Respond with {card['name']}",
                   _state_action(seat, "FIN_PLAY_RESPONSE", card_id=card["id"], targets=[[pending["top_card_id"]]]))
            for card in state.get("hand") or []
            if "FIN_ORDER" in card["types"] and hand.get(card["id"], {}).get("reason", "unpriced") is None
        ]
        offers.append(_offer("pass", "Pass", _state_action(seat, "FIN_PASS_RESPONSE")))
        return offers

    def _blocks(self, combat: dict, blockers: dict, seat: str) -> list[Offer]:
        attackers = [a["attacker_id"] for a in combat.get("attackers", [])]
        able = [bid for bid, reason in blockers.items() if reason is None]
        offers = [_offer("block:none", "No blocks", _state_action(seat, "FIN_DECLARE_BLOCKERS", blockers=[]))]
        if not able:
            return offers
        for attacker in attackers:
            offers.append(_offer(f"block:{attacker}", f"Block {attacker}", _state_action(
                seat, "FIN_DECLARE_BLOCKERS", blockers=[{"attacker_id": attacker, "blocker_id": able[0]}])))
        if len(attackers) > 1 and len(able) > 1:
            pairs = [{"attacker_id": a, "blocker_id": b} for a, b in zip(attackers, able)]
            offers.append(_offer("block:all", "Block all", _state_action(seat, "FIN_DECLARE_BLOCKERS", blockers=pairs)))
        return offers

    def _choice(self, choice: dict, seat: str) -> list[Offer]:
        # An option is a dict with an id (a card, a target) or a plain value (a mode, an index).
        ids = [o["id"] if isinstance(o, dict) and "id" in o else o for o in choice.get("options") or []]
        low, high = choice.get("min_choices", 1), choice.get("max_choices", 1)

        def pick(selected: list, name: str) -> Offer:
            return _offer(f"choice:{name}", f"Choose {name}",
                          {"choice_id": choice["id"], "player_id": seat, "selected": selected}, route="choice")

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


WALK = FinanceWalk()

# One seed per deck on the person's side; seed 0 is High Frequency against Quant.
WALK_SEEDS = tuple(range(11))
# The committed corpus: the Draft door's pairing, which the person wins (0), and a short walk the bot wins
# (12, Derivatives against Dark Arbitrage). 373 KB gzipped in all. Both play FINA decks only: a FINM or
# FINX card's two subtypes are sent in set order (GameSession._serialize_card), which PYTHONHASHSEED moves,
# and a corpus must be the same JSON in any interpreter.
CORPUS_SEEDS = (0, 12)
FAULT_SEED = 0
SHORT_SEED = 12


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
    assert result.corpus["create"]["player_deck_id"] == DECKS[seed]


@pytest.mark.parametrize("seed", CORPUS_SEEDS)
def test_the_committed_corpus_is_a_fresh_walk(seed, walked):
    difference = corpus_difference(walked(seed).corpus)
    assert difference is None, difference


def test_the_corpus_folder_holds_its_seeds_only():
    assert sorted(p.name for p in (CORPUS_DIR / "finance").glob("*")) == sorted(f"seed-{s}.json.gz" for s in CORPUS_SEEDS)


def test_the_corpus_seeds_hold_a_win_for_each_seat(walked):
    person_won = {walked(seed).end["winner"] == walked(seed).corpus["person"] for seed in CORPUS_SEEDS}
    assert person_won == {True, False}, "the person wins one corpus walk and the bot another"


def test_the_corpus_holds_no_raw_id_and_keeps_zone_names(walked):
    result = walked(CORPUS_SEEDS[0])
    text = corpus_text(result.corpus).decode()
    assert len(result.ids) > 50
    assert not [i for i in result.ids if i in text]
    assert not re.findall(r"(?<![0-9a-z])[0-9a-f]{8}(?![0-9a-z])", text), "an id the walk did not collect"
    fields = set(GameStateResponse.model_fields) - {"state_seq"}  # the corpus leaves out when a state was sent
    assert all(set(entry["state"]) == fields for entry in result.corpus["states"])
    for zone in ("battlefield", "graveyard", "hand"):
        assert zone in text, zone


def test_a_walk_is_the_same_twice(walked):
    assert run(SHORT_SEED).corpus == walked(SHORT_SEED).corpus


def test_the_walk_puts_the_replay_archive_back():
    from src.server import replay_archive

    real = replay_archive.archive_match
    with WALK.running():
        assert replay_archive.archive_match is not real
        assert replay_archive.archive_match("m", {}) is None
    assert replay_archive.archive_match is real


# --- Planted faults: Finance's server made to break one rule, and the walk names it. ------------------


def _plant(monkeypatch, answer):
    """Answer a request with ``answer(session, request)`` where it gives one; else as the server does."""
    real = finance_mode.FinanceModeAdapter.handle_action

    async def handle_action(self, session, request):
        planted = answer(session, request)
        if planted is not None:
            return planted
        return await real(self, session, request)

    monkeypatch.setattr(finance_mode.FinanceModeAdapter, "handle_action", handle_action)


def _fault(game=WALK) -> WalkFault:
    with pytest.raises(WalkFault) as caught:
        run(FAULT_SEED, game)
    return caught.value


def _refused_play(session, request) -> str | None:
    """The engine's reason for a play it would refuse now, or None."""
    if request.action_type != "FIN_PLAY_CARD":
        return None
    return session.game.turn_manager._play_cost(request.player_id, request.card_id)[1]


def test_a_refusal_with_no_reason_fails_the_walk(monkeypatch):
    _plant(monkeypatch, lambda session, request: (False, "") if _refused_play(session, request) else None)
    fault = _fault()
    assert fault.kind == "reasonless_refusal" and fault.offer.disabled_reason, fault


def test_a_refusal_in_other_words_than_the_board_shows_fails_the_walk(monkeypatch):
    _plant(monkeypatch, lambda session, request: (False, "You cannot afford that") if _refused_play(session, request) else None)
    fault = _fault()
    assert fault.kind == "reasonless_refusal" and "not its disabled_reason" in fault.detail, fault


def test_a_refused_enabled_offer_fails_the_walk(monkeypatch):
    taken = []

    def answer(session, request):
        if request.action_type == "FIN_PLAY_CARD" and _refused_play(session, request) is None:
            taken.append(request.card_id)
            if len(taken) == 2:
                return False, "Not now"
        return None

    _plant(monkeypatch, answer)
    fault = _fault()
    assert fault.kind == "refused_offer" and fault.offer.body["card_id"] == taken[1], fault


@dataclasses.dataclass(frozen=True)
class _NothingEnabled(FinanceWalk):
    """A client that greys out every offer."""

    def offers(self, state: dict, seat: str) -> list[Offer]:
        return [dataclasses.replace(o, disabled_reason="Greyed out") for o in super().offers(state, seat)]


def test_a_decision_with_nothing_enabled_fails_the_walk():
    fault = _fault(_NothingEnabled())
    assert (fault.kind, fault.step) == ("stuck", 0), fault


def test_a_game_with_no_end_within_max_actions_fails_the_walk():
    fault = _fault(dataclasses.replace(WALK, max_actions=3))
    assert fault.kind == "no_end", fault


def test_a_corpus_difference_names_the_seed_the_state_and_the_path(tmp_path, walked):
    fresh = walked(CORPUS_SEEDS[0]).corpus
    changed = copy.deepcopy(fresh)
    changed["states"][3]["state"]["turn_number"] += 1
    write_corpus(changed, tmp_path / "changed")
    message = corpus_difference(fresh, tmp_path / "changed")
    assert message.startswith(f"finance seed {fresh['seed']}: the committed corpus differs from a fresh walk at state 3 "), message
