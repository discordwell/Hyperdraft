"""Record what ``GameSession.get_client_state`` sends, at every decision point of
one seeded game per mode, so a refactor of the server's state code can be
checked against the client's view of whole games.

Each mode plays one game through a real ``GameSession`` built by the match
route's ``create_match``: a scripted human seat against the mode's medium bot,
to the game's end or the mode's cap of decision points (``max_points``). A decision point is a
moment the server waits on the human. At each one both seats'
``get_client_state(viewer)`` are recorded; when the game ends, the final state
is recorded for both seats too. A state that cannot be serialized is recorded
as the exception it raised. States no seeded game reaches are built by hand
(``CONSTRUCTED``) and recorded the same way; ``RECORDER_NO_CONSTRUCTED=1``
leaves them out.

The scripted human takes the first offered legal action it has not yet tried
this turn, and passes or ends the turn when none is left:

- MTG: the ``legal_actions`` of its own client state, a pass last.
- Hearthstone: each offer's request in its client state's ``mode_state.legal``.
- Pokemon, Yu-Gi-Oh: the engine's legal-action packet
  (``legal_<game>_actions``), turned into the request the client would send.
- Minecraft, Finance, Depths, Clankers, SCP: each card in hand in hand order,
  then the end of the turn; when the engine asks the human while it is not the
  active player, the empty block or detect answer. SCP's person plays the
  Insurgency and also takes its first offered run each turn. A Minecraft opening hand
  the server offers the human is kept. A Depths card is played as the client
  plays it (``DEPTHS_PLAY_CARD``, read from ``mode_state.depths_cards``).
- A choice the engine puts to the human: the first selection, in a fixed
  order, the choice's own check takes (``_choice_answer``).
- Cats: each card in hand in hand order, or each pile in turn when it won the
  trick.

Determinism: the recorder runs in its own interpreter with
``PYTHONHASHSEED=0``, the global ``random`` seeded, ``state.rng_seed`` set
before any deck is shuffled, and ``uuid.uuid4`` drawing from a seeded RNG (so
play that orders by id is the same each run). Only the game's own code
(``src``) draws from that RNG; any other caller of ``uuid4`` draws from a second
one, so a package that draws ids (``opentelemetry``, which newer ``fastapi``
imports, draws 6 at import) cannot move the game's ids, and the game is the
same on every machine. Ids are then renumbered by the
rule of PLAN section 2.1 (``src.ai.core.fork.renumber``). Wall-clock values are written as
``<t>``; ``BLANKED`` names each field. An empty ``mode_state`` is dropped so
snapshots stay comparable with the ones recorded before that field existed.

Fixtures are ``tests/fixtures/client_state/<mode>.json.gz``. Re-record one
after a deliberate change to what the client sees, or to how a game plays::

    python3 -m tests.server.snapshot_recorder <mode> --write

and read a recording with ``--out <file>`` (indented JSON).

The module imports nothing from ``src`` at import time: ``uuid.uuid4`` must be
replaced before the engine binds it.
"""

from __future__ import annotations

import argparse
import asyncio
import contextlib
import itertools
import json
import os
import random
import subprocess
import sys
import uuid
from pathlib import Path
from typing import Any, Optional

REPO_ROOT = Path(__file__).resolve().parents[2]
FIXTURE_DIR = REPO_ROOT / "tests" / "fixtures" / "client_state"

MODES = (
    "mtg", "hearthstone", "pokemon", "yugioh", "minecraft",
    "finance", "depths", "cats", "clankers", "scp",
)
SEED = 20261212
MAX_POINTS = 80
DIFFICULTY = "medium"

# A mode whose seeded game needs more than MAX_POINTS decision points to reach
# game over: the points it took when measured, plus half again for the prompts
# later changes insert (DEP-5's detection prompts once pushed Depths' end past 80).
POINT_CAPS = {
    "depths": 132,  # game over after 88 points (turn 20), measured 2026-12-13
    "finance": 123,  # game over after 82 points (turn 26), measured 2026-12-13
    "pokemon": 128,  # game over after 85 points (turn 58), measured 2026-12-18 (the coin now orders the turns, PKM-7)
}
# MTG is left at MAX_POINTS: its seeded game needs 287 points to end (turn 25),
# measured 2026-12-13, past the 240 a recording may take.

# The modes whose recording reaches game over. The recording test fails when
# one of them records no ``end`` snapshot within its cap.
ENDS = ("hearthstone", "pokemon", "yugioh", "minecraft", "cats", "clankers", "scp", "depths", "finance")

# Choice types a mode's recording shows the person; the recording test fails
# when one is missing.
SHOWN_CHOICES = {"finance": ("discard",)}


def max_points(mode: str) -> int:
    return POINT_CAPS.get(mode, MAX_POINTS)

# Every wall-clock field in a client state, written as "<t>".
BLANKED = ("game_log[].timestamp",)

# Wall-time guard for one wait on the game loop.
_SETTLE_TIMEOUT_S = 180.0


# ---------------------------------------------------------------------------
# Determinism
# ---------------------------------------------------------------------------

def seed_ids(seed: int) -> None:
    """Make ``uuid.uuid4`` draw from seeded RNGs: one for the game's code, one for everything else.

    Must run before ``src`` is imported: ``src.engine.types`` and
    ``src.server.session`` bind ``uuid4`` with ``from uuid import uuid4``.
    A caller outside ``src`` (a library, at import or at use) draws from its
    own stream, so how many ids an installed package draws never shifts the
    ids the game deals by.
    """
    game = random.Random(f"uuid4:{seed}")
    other = random.Random(f"uuid4-other:{seed}")

    def _uuid4() -> uuid.UUID:
        caller = sys._getframe(1).f_globals.get("__name__", "")
        rng = game if caller == "src" or caller.startswith("src.") else other
        return uuid.UUID(int=rng.getrandbits(128), version=4)

    uuid.uuid4 = _uuid4  # type: ignore[assignment]


def _blank_clock(dump: dict) -> dict:
    for entry in dump.get("game_log") or []:
        if isinstance(entry, dict) and "timestamp" in entry:
            entry["timestamp"] = "<t>"
    if dump.get("mode_state") == {}:
        del dump["mode_state"]
    dump.pop("state_seq", None)  # when it was sent, not what it holds
    return dump


def _jsonable(value: Any) -> Any:
    """Turn what ``renumber`` returns into plain JSON values."""
    if isinstance(value, dict):
        return {str(k): _jsonable(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_jsonable(v) for v in value]
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    return str(value)


# ---------------------------------------------------------------------------
# Recording
# ---------------------------------------------------------------------------


class Recorder:
    """Collects raw client states and the ids the game holds."""

    def __init__(self, session, seats: list[tuple[str, str]]):
        self.session = session
        self.seats = seats  # (label, player_id) in seat order
        self.entries: list[dict] = []
        self.known: dict[str, None] = {}

    def _collect_ids(self) -> None:
        session = self.session
        state = session.game.state
        self.known[session.id] = None
        for collection in (state.players, state.objects, getattr(state, "interceptors", {}) or {}):
            for key in collection:
                self.known[str(key)] = None
        for item in session.game.stack.get_items():
            if getattr(item, "id", None):
                self.known[str(item.id)] = None
        choice = session.game.get_pending_choice()
        if choice is not None and getattr(choice, "id", None):
            self.known[str(choice.id)] = None

    def snap(self, kind: str) -> dict[str, Any]:
        """Record both seats' client states; return them by seat label.

        A state that cannot be serialized is recorded as the exception it
        raised, so a refactor must raise the same way.
        """
        self._collect_ids()
        print(f"[recorder] {kind} point {len(self.entries) // len(self.seats)}", file=sys.stderr, flush=True)
        states: dict[str, Any] = {}
        for label, pid in self.seats:
            try:
                state = self.session.get_client_state(pid)
            except Exception as exc:  # noqa: BLE001 - recorded, not hidden
                states[label] = None
                dump: dict = {"raised": f"{type(exc).__name__}: {exc}"}
            else:
                states[label] = state
                dump = _blank_clock(state.model_dump())
            self.entries.append({
                "point": len(self.entries) // len(self.seats),
                "kind": kind,
                "viewer": label,
                "state": dump,
            })
        self._collect_ids()
        return states

    def result(self) -> list[dict]:
        from src.ai.core.fork import renumber

        return _jsonable(renumber(self.entries, self.known))


async def _new_session(mode: str, seed: int):
    from fastapi import BackgroundTasks

    from src.server.models import CreateMatchRequest
    from src.server.routes.match import create_match
    from src.server.session import session_manager

    original = session_manager.create_session

    async def seeded_create_session(*args, **kwargs):
        made = await original(*args, **kwargs)
        made.game.state.rng_seed = seed
        return made

    session_manager.create_session = seeded_create_session  # type: ignore[method-assign]
    # SCP's person plays the Insurgency, the bot the Foundation (SCP-8): the corpus covers a Foundation person.
    decks = {"player_deck_id": "SCP_black_queen_cell", "ai_deck_id": "SCP_site19_containment"} if mode == "scp" else {}
    try:
        response = await create_match(
            request=CreateMatchRequest(
                mode="human_vs_bot",
                game_mode=mode,
                player_name="Human",
                ai_difficulty=DIFFICULTY,
                **decks,
            ),
            background_tasks=BackgroundTasks(),
        )
    finally:
        session_manager.create_session = original  # type: ignore[method-assign]
    session = session_manager.get_session(response.match_id)
    session.spectator_delay_ms = 0
    return session, response.player_id, response.opponent_id


def _request(**fields):
    from src.server.models import PlayerActionRequest

    return PlayerActionRequest(**{k: v for k, v in fields.items() if v is not None})


def _hand_ids(session, pid: str) -> list[str]:
    """The player's hand in hand order, wherever the mode keeps it."""
    state = session.game.state
    if state.game_mode == "scp":
        from src.engine import scp

        return list(scp.hand_ids(state, pid))
    if state.game_mode == "cats":
        return [card["id"] for card in session.get_client_state(pid).cats["player"]["hand"]]
    zone = state.zones.get(f"hand_{pid}")
    return [oid for oid in zone.objects if oid] if zone is not None else []


class _Tried:
    """Remembers the actions tried this turn so a refused one is not retried."""

    def __init__(self):
        self.turn_key: Any = None
        self.seen: set[str] = set()

    def fresh(self, turn_key: Any, signature: str) -> bool:
        if turn_key != self.turn_key:
            self.turn_key = turn_key
            self.seen = set()
        if signature in self.seen:
            return False
        self.seen.add(signature)
        return True


def _first_fresh(tried: _Tried, turn_key: Any, candidates, fallback):
    for request in candidates:
        if request is None:
            continue
        if tried.fresh(turn_key, request.model_dump_json()):
            return request
    return fallback


# --- Offered actions per mode ----------------------------------------------


def _mtg_move(session, human, states, tried):
    view = states["human"]
    if view is None:
        return _request(action_type="PASS", player_id=human)
    turn_key = (view.turn_number, view.phase, view.step)
    candidates = [
        _request(action_type=a.type, player_id=human, card_id=a.card_id,
                 ability_id=a.ability_id, source_id=a.source_id)
        for a in view.legal_actions if a.type != "PASS"
    ]
    return _first_fresh(tried, turn_key, candidates, _request(action_type="PASS", player_id=human))


def _hs_move(session, human, states, tried):
    """The person's offers (``mode_state.legal`` of its client state, the engine's legal list) in
    order, each sent as its ``request`` with the player id, as the board sends it: a Choose One
    option and a minion's place included. End Turn when every offer was tried this turn."""
    view = states["human"]
    offers = (view.mode_state or {}).get("legal", []) if view is not None else []
    candidates = [_request(player_id=human, **offer["request"])
                  for offer in offers if offer["type"] != "HS_END_TURN"]
    turn_key = session.game.turn_manager.turn_number
    return _first_fresh(tried, turn_key, candidates, _request(action_type="HS_END_TURN", player_id=human))


_PKM_REQUEST = {
    "PKM_PLAY_BASIC": "PKM_PLAY_CARD",
    "PKM_PLAY_ITEM": "PKM_PLAY_CARD",
    "PKM_PLAY_SUPPORTER": "PKM_PLAY_CARD",
    "PKM_PLAY_STADIUM": "PKM_PLAY_CARD",
}


def _pkm_move(session, human, states, tried):
    from src.engine.pokemon_legal_actions import legal_pokemon_actions

    candidates = []
    for action in legal_pokemon_actions(session.game, human):
        atype, payload = action["type"], action.get("payload", {})
        if atype == "PKM_END_TURN":
            continue
        if atype in _PKM_REQUEST:
            req = _request(action_type=_PKM_REQUEST[atype], player_id=human, card_id=payload.get("card_id"))
        elif atype == "PKM_ATTACH_ENERGY":
            req = _request(action_type=atype, player_id=human, card_id=payload.get("energy_id"),
                           targets=[[payload["target_id"]]] if payload.get("target_id") else None)
        elif atype == "PKM_EVOLVE":
            req = _request(action_type=atype, player_id=human, card_id=payload.get("card_id"),
                           source_id=payload.get("target_id"))
        elif atype == "PKM_RETREAT":
            req = _request(action_type=atype, player_id=human,
                           targets=[[payload["bench_pokemon_id"]]] if payload.get("bench_pokemon_id") else None)
        elif atype == "PKM_USE_ABILITY":
            req = _request(action_type=atype, player_id=human, source_id=payload.get("pokemon_id"))
        elif atype == "PKM_ATTACK":
            req = _request(action_type=atype, player_id=human, targets=[[str(payload.get("attack_index", 0))]])
        else:
            continue
        candidates.append(req)
    turn_key = session.game.turn_manager.turn_number
    return _first_fresh(tried, turn_key, candidates, _request(action_type="PKM_END_TURN", player_id=human))


_YGO_REQUEST = {
    "YGO_NORMAL_SUMMON", "YGO_SET_MONSTER", "YGO_FLIP_SUMMON", "YGO_CHANGE_POSITION",
    "YGO_SET_SPELL_TRAP", "YGO_END_PHASE",
}


def _ygo_move(session, human, states, tried):
    from src.engine.yugioh_legal_actions import legal_yugioh_actions

    candidates = []
    for action in legal_yugioh_actions(session.game, human):
        atype, payload = action["type"], action.get("payload", {})
        if atype in _YGO_REQUEST:
            req = _request(action_type=atype, player_id=human, card_id=payload.get("card_id"))
        elif atype == "YGO_ACTIVATE_SPELL":
            targets = payload.get("targets") or []
            req = _request(action_type="YGO_ACTIVATE", player_id=human, card_id=payload.get("card_id"),
                           targets=[list(targets)] if targets else None)
        elif atype == "YGO_DECLARE_ATTACK":
            if payload.get("target_id"):
                req = _request(action_type=atype, player_id=human, source_id=payload.get("attacker_id"),
                               targets=[[payload["target_id"]]])
            else:
                req = _request(action_type="YGO_DIRECT_ATTACK", player_id=human,
                               source_id=payload.get("attacker_id"))
        else:
            continue
        candidates.append(req)
    turn_key = session.game.turn_manager.turn_number
    return _first_fresh(tried, turn_key, candidates, _request(action_type="YGO_END_TURN", player_id=human))


def _hand_then_end(play_type: str, end_type: str):
    def move(session, human, states, tried):
        candidates = [_request(action_type=play_type, player_id=human, card_id=cid)
                      for cid in _hand_ids(session, human)]
        turn_key = getattr(session.game.turn_manager, "turn_number", None)
        return _first_fresh(tried, turn_key, candidates, _request(action_type=end_type, player_id=human))
    return move


def _mulligan_pending(session, human) -> bool:
    """The server waits on the human's keep-or-mulligan answer (Minecraft's opening hand)."""
    future = session._pending_mulligan_futures.get(human)
    return future is not None and not future.done()


def _mc_move(session, human, states, tried):
    if _mulligan_pending(session, human):
        return _request(action_type="MC_MULLIGAN_DECISION", player_id=human, keep=True)
    if session.game.get_active_player() != human:
        return _request(action_type="MC_DECLARE_BLOCKERS", player_id=human, blockers=[])
    return _hand_then_end("MC_PLAY_CARD", "MC_END_TURN")(session, human, states, tried)


def _fin_move(session, human, states, tried):
    if session.game.get_active_player() != human:
        # A block or response prompt; the engine reads anything but a block as a pass.
        return _request(action_type="FIN_DECLARE_BLOCKERS", player_id=human)
    return _hand_then_end("FIN_PLAY_CARD", "FIN_END_TURN")(session, human, states, tried)


def _depths_targets(human, spec: dict, battlefield) -> list[str]:
    """The first ``count`` Vessels a targeted Depths card may choose, in the
    battlefield order the person is sent: on its side, a Flagship only when
    the spec allows one, of its subtype and bands where it names them."""
    side = spec.get("side", "any")
    picks = [
        card.id for card in battlefield
        if "DEPTHS_VESSEL" in card.types
        and (side == "any" or (card.controller == human) == (side == "own"))
        and (spec.get("flagship") or "Flagship" not in card.subtypes)
        and (not spec.get("subtype") or spec["subtype"] in card.subtypes)
        and (not spec.get("bands") or card.depth_band in spec["bands"])
    ]
    return picks[: spec.get("count", 1)]


def _depths_play(human, card_id: str, entry: dict, battlefield):
    """The ``DEPTHS_PLAY_CARD`` the client sends for one hand card, by how the
    card plays (its ``mode_state.depths_cards`` entry), or None for a card
    that does not play. A Vessel or a mine goes to its printed band; a
    targeted card names its targets; a Crew or Weapon goes on the person's
    first Vessel, its Flagship last."""
    play = entry.get("play")
    if play is None:
        return None
    targets = None
    if play == "cast" and entry.get("target"):
        targets = [[oid] for oid in _depths_targets(human, entry["target"], battlefield)] or None
    elif play == "attach":
        own = sorted((card for card in battlefield if "DEPTHS_VESSEL" in card.types and card.controller == human),
                     key=lambda card: "Flagship" in card.subtypes)
        targets = [[own[0].id]] if own else None
    return _request(action_type="DEPTHS_PLAY_CARD", player_id=human, card_id=card_id, targets=targets)


def _depths_move(session, human, states, tried):
    if session.game.get_active_player() != human:
        return _request(action_type="DEPTHS_DETECT", player_id=human)
    view = states["human"]
    entries = (view.mode_state or {}).get("depths_cards", {}) if view is not None else {}
    battlefield = view.battlefield if view is not None else []
    candidates = [_depths_play(human, cid, entries.get(cid) or {}, battlefield) for cid in _hand_ids(session, human)]
    turn_key = getattr(session.game.turn_manager, "turn_number", None)
    return _first_fresh(tried, turn_key, candidates, _request(action_type="DEPTHS_END_TURN", player_id=human))


_FUTURE_MOVES = {
    "mtg": _mtg_move,
    "hearthstone": _hs_move,
    "pokemon": _pkm_move,
    "yugioh": _ygo_move,
    "minecraft": _mc_move,
    "finance": _fin_move,
    "depths": _depths_move,
}


def _cats_candidates(session, human):
    cats = session.get_client_state(human).cats
    claim = cats["phase"] == "claim"
    turn_key = (cats["round_number"], "claim" if claim else "play")
    if claim and cats["current_trick"]["winner"] == "me":
        names = ("pile_territory", "pile_nap", "pile_snack", "pile_attention")
        return turn_key, [_request(action_type="CATS_CHOOSE_PILE", player_id=human, pile_name=name)
                          for name in names]
    return turn_key, [_request(action_type="CATS_PLAY_CARD", player_id=human, card_id=cid)
                      for cid in _hand_ids(session, human)]


def _clankers_candidates(session, human):
    state = session.game.state
    turn_key = (session.game.turn_manager.turn_number, getattr(state, "clankers_current_phase", None))
    plays = [_request(action_type="CLANKERS_PLAY_CARD", player_id=human, card_id=cid)
             for cid in _hand_ids(session, human)]
    return turn_key, plays + [_request(action_type="CLANKERS_END_PHASE", player_id=human)]


def _scp_candidates(session, human):
    """At the person's main decision, each hand card's first offered play (with its place), the first
    offered run, then End Turn; at any other decision of theirs (a break, a rez, a sentry's choice, a
    discard), the first enabled offer."""
    from src.engine import scp_actions
    from src.server.modes.scp import _legal

    game = session.game
    legal = _legal(game, human)
    decision = scp_actions.decision(game)
    if decision is not None and decision.kind != scp_actions.MAIN:
        enabled = [entry for entry in legal if not entry["disabled_reason"]]
        # Each answer is a decision of its own: none is skipped as tried.
        return ("answer", len(game.state.event_log)), [
            _request(player_id=human, **entry["request"]) for entry in enabled[:1]]
    plays = {}
    for entry in legal:
        if entry["kind"] == "play":
            plays.setdefault(entry["request"]["card_id"], entry["request"])
    requests = [_request(player_id=human, **plays[cid]) for cid in _hand_ids(session, human) if cid in plays]
    runs = [entry["request"] for entry in legal if entry["kind"] == "infiltrate"][:1]
    requests += [_request(player_id=human, **request) for request in runs]
    return getattr(game.state, "turn_number", None), requests + [
        _request(action_type="SCP_END_TURN", player_id=human)]


_TRANSACTIONAL_MOVES = {
    "cats": _cats_candidates,
    "clankers": _clankers_candidates,
    "scp": _scp_candidates,
}


# --- Drivers ----------------------------------------------------------------


def _waiting_on(session, human) -> Optional[str]:
    choice = session._pending_choice_future
    if choice is not None and not choice.done() and session._pending_choice_player_id == human:
        return "choice"
    action = session._pending_action_future
    if action is not None and not action.done() and session._pending_player_id == human:
        return "action"
    if _mulligan_pending(session, human):
        return "mulligan"
    return None


async def _settle(session, human, loop_task) -> Optional[str]:
    """Wait until the server waits on the human, or the game loop has ended."""
    loop = asyncio.get_running_loop()
    deadline = loop.time() + _SETTLE_TIMEOUT_S
    while True:
        if loop_task.done():
            return None
        waiting = _waiting_on(session, human)
        if waiting:
            return waiting
        if loop.time() > deadline:
            raise TimeoutError("game loop neither ended nor waited on the human")
        await asyncio.sleep(0.002)


async def _submit(coro, loop_task) -> None:
    """Run one submission; stop waiting on it if the game loop ends first.

    A submission that raises is logged and play goes on: the server raises
    the same way (Finance's replay frame cannot serialize a non-empty stack),
    and the client state recorded at the next point shows it.
    """
    task = asyncio.ensure_future(coro)
    await asyncio.wait({task, loop_task}, return_when=asyncio.FIRST_COMPLETED)
    if not task.done():
        task.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await task
        return
    exc = task.exception()
    if exc is not None:
        print(f"[recorder] submission raised {type(exc).__name__}: {exc}", file=sys.stderr, flush=True)
        return
    result = task.result()
    if isinstance(result, tuple) and result and result[0] is False:
        print(f"[recorder] refused: {result[1:]}", file=sys.stderr, flush=True)


async def _run_session(session) -> None:
    await session.start_game()
    await session.run_until_human_input()


# The most selections tried for one choice before the first one is sent anyway.
CHOICE_TRIES = 2000


def _option_id(option: Any) -> Any:
    if isinstance(option, dict):
        return option.get("id", option.get("index", option))
    return option


def _choice_answer(choice) -> list:
    """The first selection, in a fixed order, that ``choice.validate_selection`` takes.

    Sizes run from ``min_choices`` to ``max_choices``; within a size, the
    option ids in option order (``itertools.combinations``). The first
    candidate is the first ``min_choices`` options, so a choice that takes
    them is answered as before this search. With none taken within
    ``CHOICE_TRIES`` (a ``divide_allocation``, whose answers are dicts, among
    them) the first candidate is sent and the reason printed.
    """
    ids = [_option_id(option) for option in choice.options or []]
    first = ids[: max(choice.min_choices, 0)]
    tries = 0
    reason = "no selection fits its sizes"
    for size in range(max(choice.min_choices, 0), choice.max_choices + 1):
        for selected in itertools.combinations(ids, size):
            if tries == CHOICE_TRIES:
                break
            tries += 1
            ok, reason = choice.validate_selection(list(selected))
            if ok:
                return list(selected)
    print(f"[recorder] no {choice.choice_type} answer taken in {tries} tries ({reason}); "
          f"sending the first {len(first)} options", file=sys.stderr, flush=True)
    return first


async def _play_future_mode(mode, session, human, recorder) -> None:
    move = _FUTURE_MOVES[mode]
    tried = _Tried()
    loop_task = asyncio.ensure_future(_run_session(session))
    points = 0
    try:
        while points < max_points(mode):
            waiting = await _settle(session, human, loop_task)
            if waiting is None:
                break
            states = recorder.snap("decision")
            points += 1
            if waiting == "choice":
                choice = session.game.get_pending_choice_for_player(human)
                await _submit(session.handle_choice(choice.id, human, _choice_answer(choice)), loop_task)
            else:
                await _submit(session.handle_action(move(session, human, states, tried)), loop_task)
        if loop_task.done():
            loop_task.result()
            recorder.snap("end")
    finally:
        if not loop_task.done():
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task


async def _scp_bot_turn(session) -> None:
    """Return once the person decides: the SCP bot turn End Turn left running is done, or it waits on the
    person's answer (a rez its run met). No clock: it yields to the task until one of the two holds."""
    from src.server.modes.scp import bot_turn, waits_on_person

    while (task := bot_turn(session)) is not None and not task.done() and not waits_on_person(session):
        await asyncio.sleep(0)


async def _play_transactional_mode(mode, session, human, recorder) -> None:
    """Cats, Clankers and SCP apply each human action inside ``handle_action``."""
    await _run_session(session)
    candidates_for = _TRANSACTIONAL_MOVES[mode]
    tried = _Tried()
    points = 0
    while points < max_points(mode) and not session.is_finished and not session.game.is_game_over():
        recorder.snap("decision")
        points += 1
        turn_key, candidates = candidates_for(session, human)
        accepted = False
        for request in candidates:
            if not tried.fresh(turn_key, request.model_dump_json()):
                continue
            ok, message = await session.handle_action(request)
            if mode == "scp":
                await _scp_bot_turn(session)
            if not ok:
                print(f"[recorder] refused {request.action_type}: {message}", file=sys.stderr, flush=True)
            if ok:
                accepted = True
                break
        if not accepted:
            break
    if session.is_finished or session.game.is_game_over():
        recorder.snap("end")


async def _play(mode: str, seed: int) -> list[dict]:
    random.seed(seed)
    session, human, bot = await _new_session(mode, seed)
    recorder = Recorder(session, [("human", human), ("bot", bot)])
    if mode in _FUTURE_MOVES:
        await _play_future_mode(mode, session, human, recorder)
    else:
        await _play_transactional_mode(mode, session, human, recorder)
    constructed = () if os.environ.get("RECORDER_NO_CONSTRUCTED") else CONSTRUCTED.get(mode, ())
    for name, build in constructed:
        made = build(session, human, bot)
        if hasattr(made, "__aenter__"):
            async with made:
                recorder.snap(f"constructed:{name}")
        else:
            with made:
                recorder.snap(f"constructed:{name}")
    return recorder.result()


# ---------------------------------------------------------------------------
# Constructed states: branches of the moved code no seeded game reaches. Each
# builder changes the finished game's state, the snapshot is taken, and the
# change is undone, so every builder starts from the same state. A builder
# that awaits the engine is an async context manager.
# ---------------------------------------------------------------------------


@contextlib.contextmanager
def _patched(target, **values):
    """Set attributes on ``target`` (or keys on a dict) and restore them after."""
    missing = object()
    is_dict = isinstance(target, dict)
    saved = {k: (target.get(k, missing) if is_dict else getattr(target, k, missing)) for k in values}
    for key, value in values.items():
        if is_dict:
            target[key] = value
        else:
            setattr(target, key, value)
    try:
        yield
    finally:
        for key, old in saved.items():
            if old is missing:
                if is_dict:
                    target.pop(key, None)
                else:
                    delattr(target, key)
            elif is_dict:
                target[key] = old
            else:
                setattr(target, key, old)


@contextlib.contextmanager
def _zone(state, key: str, objects: list):
    """Give zone ``key`` these entries (making the zone if it is missing)."""
    from src.engine.types import Zone, ZoneType

    zone = state.zones.get(key)
    if zone is None:
        state.zones[key] = Zone(type=ZoneType.BATTLEFIELD, owner=None, objects=list(objects))
        try:
            yield
        finally:
            del state.zones[key]
        return
    saved = list(zone.objects)
    zone.objects[:] = objects
    try:
        yield
    finally:
        zone.objects[:] = saved


def _ids_in(state, *keys: str) -> list[str]:
    out: list[str] = []
    for key in keys:
        zone = state.zones.get(key)
        out.extend(oid for oid in (zone.objects if zone else []) if isinstance(oid, str) and oid in state.objects)
    return out


_MISSING_ID = "no-such-object"


@contextlib.contextmanager
def _pokemon_zone_edges(session, human, bot):
    """Active spot empty, bench zone missing, a bench entry held as an object
    rather than an id, and a Stadium in play."""
    state = session.game.state
    spare = _ids_in(state, f"library_{human}", f"discard_{human}", f"graveyard_{human}")
    with contextlib.ExitStack() as stack:
        stack.enter_context(_zone(state, f"active_spot_{bot}", []))
        stack.enter_context(_zone(state, f"bench_{human}", [state.objects[spare[0]]]))
        stack.enter_context(_zone(state, "stadium_zone", [spare[1]]))
        bench_bot = state.zones.pop(f"bench_{bot}", None)
        try:
            yield
        finally:
            if bench_bot is not None:
                state.zones[f"bench_{bot}"] = bench_bot


@contextlib.contextmanager
def _yugioh_zone_edges(session, human, bot):
    """A field spell, banished cards (one id unknown) and a monster slot that
    holds an object rather than an id."""
    state = session.game.state
    spare = _ids_in(state, f"library_{human}", f"graveyard_{human}", f"library_{bot}")
    slots = list(state.zones[f"monster_zone_{human}"].objects)
    slots[0] = state.objects[spare[0]]
    with contextlib.ExitStack() as stack:
        stack.enter_context(_zone(state, f"monster_zone_{human}", slots))
        stack.enter_context(_zone(state, f"field_spell_zone_{bot}", [spare[1]]))
        stack.enter_context(_zone(state, f"banished_{human}", [spare[2], _MISSING_ID]))
        yield


@contextlib.contextmanager
def _finance_pending_response(session, human, bot):
    """A response window open for the human over a stack item whose card is
    gone (a stack item whose card exists cannot be serialized; see the game's
    recorded raise)."""
    from src.engine.finance_stack import FinanceStackItem

    tm = session.game.turn_manager
    item = FinanceStackItem(card_id=_MISSING_ID, controller=bot, is_response=False)
    with _patched(tm.fin_stack, items=[item]), _patched(tm.fin_turn_state, pending_response_player=human):
        yield


@contextlib.asynccontextmanager
async def _finance_discard(session, human, bot):
    """The person over the hand limit at its Market Close, shown the engine's
    own discard choice (``_person_discards``) while it is pending, then left
    unanswered so nothing is discarded.

    The person's turn is put at Market Close and its hand padded to 9 from the
    library. The engine asks a person only in
    a live game (``_await_human_choices`` returns at once once the game is
    over), and the recording ends at game over, so the game is made live while
    the choice is asked: each seat that has lost, and the session's finished
    flag and winner.
    """
    from src.engine.finance_turn import FinancePhase
    from src.engine.types import ZoneType

    state = session.game.state
    tm = session.game.turn_manager
    hand_key, library_key = f"hand_{human}", f"library_{human}"
    hand, library = list(state.zones[hand_key].objects), _ids_in(state, library_key)
    drawn = library[: max(0, 9 - len(hand))]
    asked = asyncio.Event()
    release = asyncio.get_running_loop().create_future()

    async def ask(player_id, _state):
        asked.set()
        await release

    with contextlib.ExitStack() as stack:
        stack.enter_context(_zone(state, library_key, [oid for oid in state.zones[library_key].objects
                                                       if oid not in drawn]))
        stack.enter_context(_zone(state, hand_key, hand + drawn))
        for oid in drawn:
            stack.enter_context(_patched(state.objects[oid], zone=ZoneType.HAND))
        for player in state.players.values():
            if player.has_lost:
                stack.enter_context(_patched(player, has_lost=False))
        stack.enter_context(_patched(session, is_finished=False, winner_id=None))
        stack.enter_context(_patched(tm.fin_turn_state, phase=FinancePhase.MARKET_CLOSE, active_player_id=human))
        stack.enter_context(_patched(state, active_player=human))
        stack.enter_context(_patched(tm, human_choice_handler=ask))
        asking = asyncio.ensure_future(tm._person_discards(human, hand + drawn))
        try:
            await asyncio.wait({asking, asyncio.ensure_future(asked.wait())},
                               return_when=asyncio.FIRST_COMPLETED)
            if not asked.is_set():
                raise RuntimeError(f"the engine asked no discard choice: {asking.result()!r}")
            yield
        finally:
            if not release.done():
                release.set_result(None)
            await asking


@contextlib.contextmanager
def _depths_combat_context(session, human, bot):
    """The combat context dict the serializer copies when the engine sets it."""
    state = session.game.state
    attackers = _ids_in(state, f"library_{bot}")[:2]
    context = {
        "phase": "declare_interceptors",
        "attacking_player": bot,
        "defending_player": human,
        "attackers": [{"attacker_id": oid, "target_id": human, "firing_band": "MID"} for oid in attackers],
        "legal_interceptors": _ids_in(state, f"library_{human}")[:1],
    }
    with _patched(state, depths_combat_context=context):
        yield


def _scp_ended(reason_fields):
    @contextlib.contextmanager
    def build(session, human, bot):
        from src.engine import scp

        state = session.game.state
        fid, iid = scp.foundation_id(state), scp.insurgency_id(state)
        f, i = scp.ensure_scp_state(state, fid), scp.ensure_scp_state(state, iid)
        base_f = {"containment_points": 0, "total_breach": 0}
        base_i = {"burned_out": False, "liberation_points": 0}
        f_vals, i_vals = dict(base_f), dict(base_i)
        f_vals.update({k: v(scp) for k, v in reason_fields.get("f", {}).items()})
        i_vals.update({k: v(scp) for k, v in reason_fields.get("i", {}).items()})
        with contextlib.ExitStack() as stack:
            stack.enter_context(_patched(f, **f_vals))
            stack.enter_context(_patched(i, **i_vals))
            for key, ids in reason_fields.get("zones", lambda s, f_id: {})(state, fid).items():
                stack.enter_context(_zone(state, key, ids))
            yield
    return build


def _scp_foundation_zones_without_anomalies(state, fid):
    from src.engine import scp
    from src.engine.types import CardType, ZoneType

    out = {}
    for ztype in (ZoneType.HAND, ZoneType.LIBRARY):
        key = scp._zkey(ztype, fid)
        zone = state.zones.get(key)
        if zone is None:
            continue
        out[key] = [oid for oid in zone.objects
                    if getattr(getattr(state.objects.get(oid), "card_def", None), "scp_kind", None)
                    != CardType.SCP_ANOMALY]
    return out


@contextlib.contextmanager
def _scp_card_edges(session, human, bot):
    """An unknown id in the Foundation's hand, and a board with one seat (the
    opponent seat is then empty)."""
    from src.engine import scp
    from src.engine.types import ZoneType

    state = session.game.state
    fid = scp.foundation_id(state)
    key = scp._zkey(ZoneType.HAND, fid)
    hand = list(state.zones[key].objects) if key in state.zones else []
    with _zone(state, key, hand + [_MISSING_ID]):
        yield


@contextlib.contextmanager
def _scp_one_seat(session, human, bot):
    state = session.game.state
    other = state.players.pop(bot)
    try:
        yield
    finally:
        state.players[bot] = other


@contextlib.contextmanager
def _clankers_edges(session, human, bot):
    """Unknown ids on the floor, in a chassis's parts, in a hand and as a core;
    a missing core; a Core card in hand; a chassis whose power cannot be
    computed; a solo part whose definition has no characteristics; a floor
    object with no characteristics."""
    from types import SimpleNamespace

    from src.engine.types import CardType

    state = session.game.state
    floor_key = f"clankers_assembly_floor_{human}"
    floor = state.zones[floor_key].objects
    chassis = [oid for oid in floor
               if CardType.CLANKERS_CHASSIS in state.objects[oid].characteristics.types]
    library = _ids_in(state, f"library_{human}")
    weapon = next(oid for oid in library
                  if CardType.CLANKERS_WEAPON in state.objects[oid].characteristics.types)
    plain = next(oid for oid in library if oid != weapon)
    core_id = state.clankers_cores[human]
    hand_key = f"hand_{human}"
    hand = list(state.zones[hand_key].objects)
    bare_part = SimpleNamespace(text="A part definition with no characteristics.", power_bonus=1,
                                integrity_bonus=0, armor_value=None)
    with contextlib.ExitStack() as stack:
        stack.enter_context(_zone(state, floor_key, list(floor) + [_MISSING_ID, weapon, plain]))
        stack.enter_context(_patched(state.objects[weapon], card_def=bare_part))
        stack.enter_context(_patched(state.objects[weapon].state, attached_to=None))
        stack.enter_context(_patched(state.objects[plain], characteristics=None))
        if chassis:
            stack.enter_context(_patched(state.objects[chassis[0]].state, attachments=None))
        if len(chassis) > 1:
            parts = list(state.objects[chassis[1]].state.attachments or [])
            stack.enter_context(_patched(state.objects[chassis[1]].state, attachments=parts + [_MISSING_ID]))
        stack.enter_context(_zone(state, hand_key, hand + [_MISSING_ID, core_id]))
        stack.enter_context(_patched(state.clankers_structures, **{human: [_MISSING_ID]}))
        cores = dict(state.clankers_cores)
        cores[human] = _MISSING_ID
        cores.pop(bot, None)
        stack.enter_context(_patched(state, clankers_cores=cores))
        yield


@contextlib.contextmanager
def _clankers_card_type_missing(session, human, bot):
    """The serializer's guard for a card type name ``CardType`` lacks: run it
    against a ``CardType`` without ``CLANKERS_ADD_ON``, hands empty (the hand
    code names that member directly) and a non-chassis, non-weapon card on the
    floor."""
    from types import SimpleNamespace

    import src.engine.types as engine_types
    from src.engine.types import CardType

    state = session.game.state
    members = {m.name: m for m in CardType if m.name != "CLANKERS_ADD_ON"}
    floor_key = f"clankers_assembly_floor_{human}"
    library = _ids_in(state, f"library_{human}")
    other = next(oid for oid in library
                 if not ({CardType.CLANKERS_CHASSIS, CardType.CLANKERS_WEAPON}
                         & set(state.objects[oid].characteristics.types)))
    with contextlib.ExitStack() as stack:
        for pid in (human, bot):
            stack.enter_context(_zone(state, f"hand_{pid}", []))
        stack.enter_context(_zone(state, floor_key, list(state.zones[floor_key].objects) + [other]))
        stack.enter_context(_patched(engine_types, CardType=SimpleNamespace(**members)))
        yield


CONSTRUCTED: dict[str, list] = {
    "pokemon": [("zone_edges", _pokemon_zone_edges)],
    "yugioh": [("zone_edges", _yugioh_zone_edges)],
    "finance": [("pending_response", _finance_pending_response), ("discard", _finance_discard)],
    "depths": [("combat_context", _depths_combat_context)],
    "scp": [
        ("won_by_containment", _scp_ended({"f": {"containment_points": lambda scp: scp.CONTAINMENT_TARGET}})),
        ("won_by_burnout", _scp_ended({"i": {"burned_out": lambda scp: True}})),
        ("won_by_total_breach", _scp_ended({"f": {"total_breach": lambda scp: scp.BREACH_CATASTROPHE}})),
        ("won_by_collapse", _scp_ended({"zones": _scp_foundation_zones_without_anomalies})),
        ("card_edges", _scp_card_edges),
        ("one_seat", _scp_one_seat),
    ],
    "clankers": [
        ("edges", _clankers_edges),
        ("card_type_missing", _clankers_card_type_missing),
    ],
}


# ---------------------------------------------------------------------------
# Entry points
# ---------------------------------------------------------------------------


def fixture_path(mode: str) -> Path:
    return FIXTURE_DIR / f"{mode}.json.gz"


def load_fixture(mode: str) -> dict:
    import gzip

    return json.loads(gzip.decompress(fixture_path(mode).read_bytes()))


def write_fixture(mode: str, payload: dict) -> None:
    """Compact JSON, gzipped with a fixed mtime so equal recordings are equal bytes."""
    import gzip

    FIXTURE_DIR.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, separators=(",", ":"), sort_keys=False).encode()
    fixture_path(mode).write_bytes(gzip.compress(text, compresslevel=9, mtime=0))


def record(mode: str, seed: int = SEED, *, timeout: float = 900.0) -> list[dict]:
    """Record ``mode`` in a fresh interpreter (``PYTHONHASHSEED=0``)."""
    import tempfile

    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / f"{mode}.json"
        env = dict(os.environ, PYTHONHASHSEED="0", PYTHONPATH=str(REPO_ROOT))
        proc = subprocess.run(
            [sys.executable, "-m", "tests.server.snapshot_recorder", mode,
             "--seed", str(seed), "--out", str(out)],
            cwd=str(REPO_ROOT), env=env, capture_output=True, text=True, timeout=timeout,
        )
        if proc.returncode != 0:
            raise RuntimeError(
                f"recorder failed for {mode} (exit {proc.returncode}):\n{proc.stderr[-4000:]}"
            )
        return json.loads(out.read_text())["snapshots"]


def first_difference(expected: Any, actual: Any, path: str = "") -> Optional[str]:
    """Return the path of the first place two JSON values differ, or None."""
    if type(expected) is not type(actual):
        return f"{path or '<root>'}: {type(expected).__name__} != {type(actual).__name__}"
    if isinstance(expected, dict):
        for key in list(expected) + [k for k in actual if k not in expected]:
            if key not in actual:
                return f"{path}.{key}: missing in actual"
            if key not in expected:
                return f"{path}.{key}: unexpected in actual"
            found = first_difference(expected[key], actual[key], f"{path}.{key}")
            if found:
                return found
        return None
    if isinstance(expected, list):
        for index, (a, b) in enumerate(zip(expected, actual)):
            found = first_difference(a, b, f"{path}[{index}]")
            if found:
                return found
        if len(expected) != len(actual):
            return f"{path}: length {len(expected)} != {len(actual)}"
        return None
    if expected != actual:
        return f"{path or '<root>'}: {expected!r} != {actual!r}"
    return None


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("mode", choices=MODES)
    parser.add_argument("--seed", type=int, default=SEED)
    parser.add_argument("--out", type=Path, help="write the recording here as readable JSON")
    parser.add_argument("--write", action="store_true", help="write the mode's fixture (.json.gz)")
    args = parser.parse_args(argv)

    if os.environ.get("PYTHONHASHSEED") != "0":
        env = dict(os.environ, PYTHONHASHSEED="0")
        os.execve(sys.executable, [sys.executable, "-m", "tests.server.snapshot_recorder",
                                   *(argv if argv is not None else sys.argv[1:])], env)

    seed_ids(args.seed)
    if str(REPO_ROOT) not in sys.path:
        sys.path.insert(0, str(REPO_ROOT))
    # Engine and bot code print to stdout; keep stdout for the caller.
    with contextlib.redirect_stdout(sys.stderr):
        snapshots = asyncio.run(_play(args.mode, args.seed))
    payload = {
        "mode": args.mode,
        "seed": args.seed,
        "max_points": max_points(args.mode),
        "difficulty": DIFFICULTY,
        "blanked": list(BLANKED),
        "snapshots": snapshots,
    }
    if args.write:
        write_fixture(args.mode, payload)
    text = json.dumps(payload, indent=1, sort_keys=False) + "\n"
    if args.out:
        args.out.write_text(text)
    if not args.write and not args.out:
        sys.stdout.write(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
