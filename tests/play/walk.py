"""A seeded walk of one match through the real server, as a person plays it, and the corpus it records.

A scripted person plays one match against the bot through the match routes (``POST /api/match/create``,
``/start``, ``/action`` or ``/choice``, and ``GET /state``) of ``src.server.main.app``, all in one event
loop. At each of the person's decisions the walk reads the state, sends one offered action the client
shows disabled (when there is one), then one enabled offered action picked by a seeded RNG
(``random.Random(seed)``; the global ``random`` is never touched), and waits for the bot. It raises
``WalkFault`` naming the step, the request and the rule broken:

- ``refused_offer``: an enabled offer is refused;
- ``accepted_disabled``: a disabled offer is accepted (the client greys out a move the server takes);
- ``reasonless_refusal``: a refusal's message is empty, blank or generic (``GENERIC_REFUSALS``), or, for
  a game with ``exact_reasons``, anything but the offer's own ``disabled_reason``;
- ``refusal_changed_state``: a refusal changes the person's state (its log included);
- ``no_change``: an accepted offer leaves the person's state and the log as they were;
- ``exception``: an HTTP status of 500 or more, an exception in the walk, a log record at ERROR or above
  from any logger, or a session that finishes while its game is not over;
- ``stuck``: the person decides, the game is not over, and nothing is enabled;
- ``no_end``: the game is not over after ``max_actions`` of the person's enabled actions.

A game joins with one file, ``tests/play/test_walk_<game>.py``, which defines ``WALK`` (a ``GameWalk``)
and its tests; it never edits this file. Keep that file free of import side effects: pytest imports it
as ``test_walk_<game>`` and the command below as ``tests.play.test_walk_<game>``. ``WALK`` says how to
make the match (``create_body``, ``prepare``), how the person's offers are read from a state
(``offers``), how to wait for the bot (``settle``), how the seeded choice leans (``weight``), and what
the server needs set while the walk runs (``running``). An offer goes to ``/action`` (``route`` is
``"action"``, the body a ``PlayerActionRequest``) or, for a pending choice, to ``/choice`` (``route`` is
``"choice"``, the body ``{"choice_id", "player_id", "selected"}``, one offer per answer the client
would send). The person's ``player_id`` is in every body.

How the walk waits: ``/start`` runs as a task beside the walk, because the transport answers a request
only once its background task is done, and in most games that task runs the game loop until the game
ends. The walk yields to it until it has ended (Cats, Clankers, SCP: requests drive the game) or the
session waits on the person (``waits_on_person``: a pending action, choice or mulligan future); a game's
``settle`` then returns once the person decides again: for SCP by awaiting the bot turn End Turn leaves
running, for a game whose loop runs in ``/start``'s task by yielding until ``waits_on_person`` or the
session is finished. Neither waits on a clock, so a walk orders its events the same way each run. A loop
still running at the end is cancelled. In a game whose loop ends inside ``/start``'s task, that task
archives the finished match's replay under ``storage/replays``: its ``running`` turns that off.

The corpus
----------
``tests/fixtures/corpus/<game>/seed-<n>.json.gz`` holds every client state the person was sent in the
walk of seed ``n``: gzipped compact JSON (fixed mtime), so equal walks are equal bytes. Read it in
Node with ``JSON.parse(zlib.gunzipSync(fs.readFileSync(path)))``. Its fields:

- ``game``, ``seed``; ``create``: the ``/create`` body; ``person``: the person's player id;
- ``states``: in the order sent, each ``{"step", "source", "offer", "state"}``. ``state`` is a
  ``GameStateResponse`` as the client receives it. ``source`` is ``"state"`` (the ``GET /state`` read
  at the person's decision ``step``), ``"answer"`` (the ``new_state`` of an accepted request) or
  ``"push"`` (a state pushed to the person's socket). ``offer`` is the id of the offer whose request
  or wait produced it, or null. A state equal to the one before it is left out;
- ``end``: ``{"over", "winner", "actions", "refusals", "turn"}``: the person's enabled actions, the
  disabled offers sent, and the last turn number.

Ids (the match, the players, objects, interceptors, stack items and the pending choice) are
renumbered ``#1``, ``#2``, ... by first appearance (``src.ai.core.fork.renumber``, PLAN §2.1); zone
names such as ``"battlefield"`` are not ids and stay as they are. Every ``game_log[].timestamp`` is
``0``. The same seed gives the same JSON on any machine, whatever ``PYTHONHASHSEED``; a corpus test
compares that JSON (``corpus_difference``), not the gzip bytes, which another zlib build may write
differently.

A corpus test that renders these states counts text by walking ``childNodes``, as
``frontend/src/test/wordsAtRest.ts`` does: happy-dom 15's ``document.createTreeWalker(root,
NodeFilter.SHOW_TEXT)`` returns no text nodes here (PLAN §4.9, item 135).

The corpus is a recording (PLAN §4.2). A unit that changes what a game sends walks it to scratch with
``--out``, names each difference with its cause, lists the corpus test's id as changed on purpose, and
commits nothing; the wave's integration re-records with ``--write``::

    python3 -m tests.play.walk <game> --seed <n> [--seed <n> ...] (--out <dir> | --write)
"""

from __future__ import annotations

import argparse
import asyncio
import contextlib
import gzip
import importlib
import json
import logging
import random
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional, Protocol

REPO_ROOT = Path(__file__).resolve().parents[2]
CORPUS_DIR = REPO_ROOT / "tests" / "fixtures" / "corpus"

# Refusal messages that say nothing about why, compared without case or a final period.
GENERIC_REFUSALS = (
    "The game did not take the move",  # SRV-2: the engine stored no answer
    "Action accepted",
    "Action processed",
    "Unknown action",  # SCP's to_action for a request type it does not know
    "Invalid action",
    "Illegal action",
    "Action failed",
    "Not allowed",
    "Error",
)

# A guard against a hang only: how long /start may take to set the game up or to wait on the person.
START_TIMEOUT_S = 120.0

FAULT_KINDS = ("refused_offer", "accepted_disabled", "reasonless_refusal", "refusal_changed_state",
               "no_change", "exception", "stuck", "no_end")


@dataclass(frozen=True)
class Offer:
    """One action the person is offered, as the client would send it."""

    id: str
    label: str
    disabled_reason: Optional[str]
    route: str  # "action" or "choice": the POST it goes to under /api/match/{id}/
    body: dict  # the JSON body, player_id included


class GameWalk(Protocol):
    """How one game is walked; ``tests/play/test_walk_<game>.py`` defines one as ``WALK``."""

    game_mode: str
    max_actions: int  # a walk with no end after this many of the person's enabled actions fails
    exact_reasons: bool  # a refused disabled offer answers its disabled_reason word for word

    def create_body(self, seed: int) -> dict:
        """The ``POST /create`` body: the decks this seed plays."""

    def prepare(self, session: Any, seed: int) -> None:
        """After ``/create``, before ``/start``: seed the state."""

    def offers(self, state: dict, seat: str) -> list[Offer]:
        """Every action ``seat`` is offered in ``state`` (a ``GET /state`` body), disabled ones included."""

    async def settle(self, session: Any) -> None:
        """Return once the person decides or the game is over."""

    def weight(self, offer: Offer) -> float:
        """The seeded choice's bias towards ``offer``."""

    def running(self) -> contextlib.AbstractContextManager:
        """What the game's server needs set while the walk runs, put back after."""


class WalkFault(AssertionError):
    """A break a person would meet, at one step of a walk."""

    def __init__(self, kind: str, step: int, offer: Optional[Offer], detail: str):
        assert kind in FAULT_KINDS, kind
        self.kind, self.step, self.offer, self.detail = kind, step, offer, detail
        sent = f"POST /{offer.route} {json.dumps(offer.body, sort_keys=True)} ({offer.label!r})" if offer else "no request"
        super().__init__(f"{kind} at step {step}, {sent}: {detail}")


@dataclass(frozen=True)
class WalkResult:
    """One walk: the corpus document (ids renumbered) and the raw ids it renumbered."""

    corpus: dict
    ids: frozenset[str] = field(repr=False)

    @property
    def end(self) -> dict:
        return self.corpus["end"]

    def sources(self) -> dict[str, int]:
        """How many states were kept from each source."""
        counts: dict[str, int] = {}
        for entry in self.corpus["states"]:
            counts[entry["source"]] = counts.get(entry["source"], 0) + 1
        return counts


# ---------------------------------------------------------------------------
# The walk
# ---------------------------------------------------------------------------


class _ErrorRecords(logging.Handler):
    """Keeps every record at ERROR or above that reaches the root logger."""

    def __init__(self) -> None:
        super().__init__(logging.ERROR)
        self.records: list[logging.LogRecord] = []

    def emit(self, record: logging.LogRecord) -> None:
        self.records.append(record)


def _generic(message: Optional[str]) -> bool:
    text = (message or "").strip().rstrip(".").casefold()
    return not text or text in {g.casefold() for g in GENERIC_REFUSALS}


def _zero_clocks(state: dict) -> dict:
    for entry in state.get("game_log") or []:
        if isinstance(entry, dict) and "timestamp" in entry:
            entry["timestamp"] = 0
    state.pop("state_seq", None)  # when it was sent, not what it holds
    return state


class _Walk:
    """The state of one walk while it runs."""

    def __init__(self, game: GameWalk, seed: int, client: Any, errors: _ErrorRecords):
        self.game, self.seed, self.client, self.errors = game, seed, client, errors
        self.rng = random.Random(seed)
        self.session: Any = None
        self.person = ""
        self.step = 0
        self.offer: Optional[Offer] = None  # the offer whose request or wait is under way
        self.start_task: Optional[asyncio.Task] = None
        self.states: list[dict] = []
        self.ids: dict[str, None] = {}

    # --- what the person is sent ---

    def collect_ids(self) -> None:
        session = self.session
        state = session.game.state
        self.ids[str(session.id)] = None
        for collection in (state.players, state.objects, getattr(state, "interceptors", {}) or {}):
            for key in collection:
                self.ids[str(key)] = None
        for item in session.game.stack.get_items():
            if getattr(item, "id", None):
                self.ids[str(item.id)] = None
        choice = session.game.get_pending_choice()
        if choice is not None and getattr(choice, "id", None):
            self.ids[str(choice.id)] = None

    def keep(self, source: str, state: dict, offer: Optional[Offer]) -> None:
        self.collect_ids()
        state = _zero_clocks(state)
        if self.states and self.states[-1]["state"] == state:
            return
        self.states.append({"step": self.step, "source": source, "offer": offer.id if offer else None,
                            "state": state})

    async def on_push(self, pid: str, state: dict) -> None:
        if pid != self.person:
            return
        from src.server.models import GameStateResponse

        self.keep("push", GameStateResponse.model_validate(state).model_dump(mode="json"), self.offer)

    # --- the checks ---

    def fault(self, kind: str, detail: str, offer: Optional[Offer] = None) -> WalkFault:
        return WalkFault(kind, self.step, offer, detail)

    def check_server(self, offer: Optional[Offer] = None) -> None:
        if self.errors.records:
            record = self.errors.records[0]
            cause = f" ({record.exc_info[0].__name__}: {record.exc_info[1]})" if record.exc_info else ""
            raise self.fault("exception", f"{record.levelname} from {record.name}: {record.getMessage()}{cause}",
                             offer)
        if self.session is not None and self.session.is_finished and not self.session.game.is_game_over():
            raise self.fault("exception", "the session finished while its game is not over", offer)
        task = self.start_task
        if task is not None and task.done() and not task.cancelled():
            exc = task.exception()
            if exc is not None:
                raise self.fault("exception", f"POST /start raised {type(exc).__name__}: {exc}", offer) from exc
            response = task.result()
            if response.status_code != 200:
                raise self.fault("exception", f"POST /start answered HTTP {response.status_code}: "
                                 f"{response.text[:500]}", offer)

    async def request(self, method: str, path: str, offer: Optional[Offer] = None, **kwargs) -> Any:
        try:
            response = await self.client.request(method, path, **kwargs)
        except WalkFault:
            raise
        except Exception as exc:  # noqa: BLE001 - an app exception reaches the client
            raise self.fault("exception", f"{method} {path} raised {type(exc).__name__}: {exc}", offer) from exc
        if response.status_code >= 500:
            raise self.fault("exception", f"{method} {path} answered HTTP {response.status_code}: {response.text[:500]}",
                             offer)
        self.check_server(offer)
        return response

    async def read_state(self) -> dict:
        response = await self.request("GET", f"/api/match/{self.session.id}/state", params={"player_id": self.person})
        if response.status_code != 200:
            raise self.fault("exception", f"GET /state answered HTTP {response.status_code}: {response.text[:500]}")
        return _zero_clocks(response.json())

    async def send(self, offer: Offer) -> tuple[bool, str, Optional[dict]]:
        """POST the offer; (accepted, message, new_state). A 4xx is a refusal with its detail as the message."""
        self.offer = offer
        response = await self.request("POST", f"/api/match/{self.session.id}/{offer.route}", offer, json=offer.body)
        try:
            body = response.json()
        except ValueError:
            body = {"detail": response.text}
        if response.status_code != 200:
            return False, str(body.get("detail") or "") if isinstance(body, dict) else "", None
        return bool(body.get("success")), str(body.get("message") or ""), body.get("new_state")

    async def settle(self) -> None:
        try:
            await self.game.settle(self.session)
        except WalkFault:
            raise
        except Exception as exc:  # noqa: BLE001
            raise self.fault("exception", f"waiting for the bot raised {type(exc).__name__}: {exc}", self.offer) from exc
        self.check_server(self.offer)

    async def start(self) -> None:
        """POST /start, and wait until its background task has set the game up and either ended (a game
        whose requests drive it: Cats, Clankers, SCP) or waits on the person (a game whose loop runs in
        that task until the game ends). httpx's ASGI transport answers a request only once its background
        task is done, so the request runs as a task beside the walk."""
        self.start_task = asyncio.ensure_future(self.client.post(f"/api/match/{self.session.id}/start"))
        loop = asyncio.get_running_loop()
        deadline = loop.time() + START_TIMEOUT_S
        while not self.start_task.done() and not waits_on_person(self.session, self.person):
            if loop.time() > deadline:
                raise self.fault("exception", f"POST /start neither ended nor waited on the person in "
                                 f"{START_TIMEOUT_S:.0f} s")
            await asyncio.sleep(0)
        self.check_server()

    async def stop(self) -> None:
        """End a game loop still running in /start's task."""
        task = self.start_task
        if task is not None and not task.done():
            task.cancel()
            with contextlib.suppress(BaseException):
                await task

    # --- one decision ---

    async def send_disabled(self, offer: Offer, before: dict) -> None:
        accepted, message, _new_state = await self.send(offer)
        if accepted:
            raise self.fault("accepted_disabled", f"the server took a move the client shows disabled "
                             f"({offer.disabled_reason!r}): {message!r}", offer)
        if _generic(message):
            raise self.fault("reasonless_refusal", f"refused with {message!r}", offer)
        if self.game.exact_reasons and message != offer.disabled_reason:
            raise self.fault("reasonless_refusal",
                             f"refused with {message!r}, not its disabled_reason {offer.disabled_reason!r}", offer)
        after = await self.read_state()
        if after != before:
            raise self.fault("refusal_changed_state", f"refused with {message!r}, but the person's "
                             f"{_where_changed(before, after)} changed", offer)

    async def play(self) -> dict:
        """Walk to the end; return the ``end`` record."""
        actions = refusals = 0
        await self.settle()
        state = await self.read_state()
        while True:
            self.keep("state", state, None)
            self.offer = None
            if state.get("is_game_over"):
                return {"over": True, "winner": state.get("winner"), "actions": actions, "refusals": refusals,
                        "turn": state.get("turn_number")}
            if actions >= self.game.max_actions:
                raise self.fault("no_end", f"the game is not over after {actions} of the person's actions "
                                 f"(turn {state.get('turn_number')})")
            try:
                offers = self.game.offers(state, self.person)
            except Exception as exc:  # noqa: BLE001
                raise self.fault("exception", f"reading the offers raised {type(exc).__name__}: {exc}") from exc
            enabled = [o for o in offers if not o.disabled_reason]
            disabled = [o for o in offers if o.disabled_reason]
            if not enabled:
                raise self.fault("stuck", f"the person decides at turn {state.get('turn_number')} and nothing of "
                                 f"{len(offers)} offers is enabled")
            if disabled:
                await self.send_disabled(self.rng.choice(disabled), state)
                refusals += 1
            offer = self.rng.choices(enabled, weights=[self.game.weight(o) for o in enabled])[0]
            accepted, message, new_state = await self.send(offer)
            if not accepted:
                raise self.fault("refused_offer", f"an enabled offer was refused: {message!r}", offer)
            actions += 1
            if new_state is not None:
                self.keep("answer", new_state, offer)
            await self.settle()
            after = await self.read_state()
            if after == state:
                raise self.fault("no_change", f"accepted with {message!r}, and the person's state and the log "
                                 "are as before", offer)
            self.step += 1
            state = after

    def corpus(self, end: dict) -> dict:
        from src.ai.core.fork import renumber

        self.collect_ids()
        body = _jsonable(renumber({"states": self.states, "person": self.person, "end": end}, self.ids))
        return {"game": self.game.game_mode, "seed": self.seed, "create": self.game.create_body(self.seed),
                "person": body["person"], "states": body["states"], "end": body["end"]}


def waits_on_person(session: Any, person: str) -> bool:
    """The server's game loop waits on the person: an action, a choice or a keep-or-mulligan answer."""
    pending = ((session._pending_action_future, session._pending_player_id),
               (session._pending_choice_future, session._pending_choice_player_id),
               (session._pending_mulligan_futures.get(person), person))
    return any(future is not None and not future.done() and pid == person for future, pid in pending)


def _where_changed(before: dict, after: dict) -> str:
    keys = [k for k in {*before, *after} if before.get(k) != after.get(k)]
    return ", ".join(sorted(keys)) or "state"


def _jsonable(value: Any) -> Any:
    if isinstance(value, dict):
        return {str(k): _jsonable(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_jsonable(v) for v in value]
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    return str(value)


async def walk(game: GameWalk, seed: int) -> WalkResult:
    """Walk one seeded match of ``game`` through the match routes; raise ``WalkFault`` on a break."""
    import httpx

    from src.server.main import app
    from src.server.session import session_manager

    errors = _ErrorRecords()
    root = logging.getLogger()
    root.addHandler(errors)
    try:
        with game.running():
            async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
                run = _Walk(game, seed, client, errors)
                response = await run.request("POST", "/api/match/create", json=game.create_body(seed))
                if response.status_code != 200:
                    raise run.fault("exception", f"POST /create answered HTTP {response.status_code}: "
                                    f"{response.text[:500]}")
                created = response.json()
                run.person = created["player_id"]
                run.session = session_manager.get_session(created["match_id"])
                try:
                    game.prepare(run.session, seed)
                    run.session.on_state_change = run.on_push
                    await run.start()
                    end = await run.play()
                finally:
                    await run.stop()
                    await session_manager.remove_session(run.session.id)
                return WalkResult(corpus=run.corpus(end), ids=frozenset(run.ids))
    finally:
        root.removeHandler(errors)


# ---------------------------------------------------------------------------
# The corpus files
# ---------------------------------------------------------------------------


def corpus_path(game: str, seed: int, folder: Optional[Path] = None) -> Path:
    return (folder or CORPUS_DIR / game) / f"seed-{seed}.json.gz"


def corpus_text(corpus: dict) -> bytes:
    """The corpus document as the compact JSON a file holds."""
    return json.dumps(corpus, separators=(",", ":"), sort_keys=False).encode()


def write_corpus(corpus: dict, folder: Path) -> Path:
    """Gzipped with a fixed mtime, so equal walks are equal bytes."""
    folder.mkdir(parents=True, exist_ok=True)
    path = corpus_path(corpus["game"], corpus["seed"], folder)
    path.write_bytes(gzip.compress(corpus_text(corpus), compresslevel=9, mtime=0))
    return path


def first_difference(expected: Any, actual: Any, path: str = "") -> Optional[str]:
    """The path of the first place two JSON values differ, or None."""
    if type(expected) is not type(actual):
        return f"{path or '<root>'}: {type(expected).__name__} != {type(actual).__name__}"
    if isinstance(expected, dict):
        for key in list(expected) + [k for k in actual if k not in expected]:
            if key not in actual:
                return f"{path}.{key}: missing in the fresh walk"
            if key not in expected:
                return f"{path}.{key}: not in the committed corpus"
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


def corpus_difference(fresh: dict, folder: Optional[Path] = None) -> Optional[str]:
    """None when the committed corpus file of ``fresh``'s seed holds ``fresh``; else where they first differ."""
    game, seed = fresh["game"], fresh["seed"]
    path = corpus_path(game, seed, folder)
    rerecord = (f"If the change is meant, walk it to scratch (python3 -m tests.play.walk {game} --seed {seed} "
                "--out <dir>), name each difference in the report, and leave --write to the wave's integration "
                "(PLAN §4.2, Recordings).")
    if not path.exists():
        shown = path.relative_to(REPO_ROOT) if path.is_relative_to(REPO_ROOT) else path
        return f"{game} seed {seed}: no corpus file {shown}. {rerecord}"
    committed_text = gzip.decompress(path.read_bytes())
    if committed_text == corpus_text(fresh):
        return None
    committed = json.loads(committed_text)
    where = first_difference({k: v for k, v in committed.items() if k != "states"},
                             {k: v for k, v in fresh.items() if k != "states"})
    if where is None:
        old, new = committed["states"], fresh["states"]
        index = next((i for i, (a, b) in enumerate(zip(old, new)) if a != b), min(len(old), len(new)))
        if index < min(len(old), len(new)):
            entry = old[index]
            where = (f"state {index} (step {entry['step']}, {entry['source']}): "
                     f"{first_difference(old[index], new[index], f'.states[{index}]')}")
        else:
            where = f".states: {len(old)} committed, {len(new)} in the fresh walk"
    return f"{game} seed {seed}: the committed corpus differs from a fresh walk at {where}. {rerecord}"


def load_walk(game: str) -> GameWalk:
    return importlib.import_module(f"tests.play.test_walk_{game}").WALK


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("game")
    parser.add_argument("--seed", type=int, action="append", required=True, help="a seed to walk (repeat for more)")
    where = parser.add_mutually_exclusive_group(required=True)
    where.add_argument("--out", type=Path, help="write the corpus files into this folder")
    where.add_argument("--write", action="store_true", help="replace tests/fixtures/corpus/<game>/")
    args = parser.parse_args(argv)

    if str(REPO_ROOT) not in sys.path:
        sys.path.insert(0, str(REPO_ROOT))
    results = []
    # Card sets, engine and bot code print to stdout; keep stdout for the summary.
    with contextlib.redirect_stdout(sys.stderr):
        game = load_walk(args.game)
        for seed in args.seed:
            results.append(asyncio.run(walk(game, seed)))
    folder = CORPUS_DIR / args.game if args.write else args.out
    if args.write and folder.exists():
        for old in folder.glob("seed-*.json.gz"):
            old.unlink()
    for result in results:
        path = write_corpus(result.corpus, folder)
        end = result.end
        print(f"{args.game} seed {result.corpus['seed']}: {end['actions']} actions, {end['refusals']} refusals, "
              f"{len(result.corpus['states'])} states {result.sources()}, turn {end['turn']}, "
              f"winner {end['winner']} -> {path} ({path.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    from tests.play.walk import main as _main  # the module's one copy, which test_walk_<game> imports

    raise SystemExit(_main())
