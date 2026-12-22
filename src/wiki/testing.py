"""The pytest side of the wiki checks: what a game's card behavior tests use.

    from src.wiki.testing import card_test, covers, play

    @card_test("src.cards.cats", "Tabby", text_sha="<64 hex digits>")
    @covers("Draw a card.")
    def test_tabby_draws():
        game = ...                      # set the card up on the real play path
        with play(game):                # snapshot before; the effect; snapshot after
            ...                         # the effect: resolve the spell, fire the trigger
        assert ...                      # the test's own assertions

`card_test` registers the test under the card's definition key and the
text_sha of the printed text it was written for. `covers` names the sentences
of that text the test proves (stack it, or pass several). When the test body
returns, `card_test` runs the verb floor on the covered sentences over every
`play()` window the body recorded, and fails the test on a sentence whose verb
shows no matching change. Wrap only the effect: cast or trigger the card before
the window opens, so paying its cost does not count as a change.

`play()` takes a `Game` (src/engine/game.py, read by `GameProbe`) or any object
with `snapshot() -> checks.Snapshot`, the probe a game with its own core
supplies. `census(payload, folder)` imports every `test_*.py` under the folder
and runs checks 1 and 2 over the registrations found there.
"""

from __future__ import annotations

import contextvars
import functools
import hashlib
import importlib.util
import inspect
import re
import sys
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path
from typing import Protocol

from .checks import REPO_ROOT, ObjectSnap, Play, Registration, Snapshot, census_faults, verb_faults
from .schema import CardKey, WikiPayload


class Probe(Protocol):
    def snapshot(self) -> Snapshot: ...


class GameProbe:
    """Snapshots the shared `Game` engine: life, hand sizes and every object's zone, damage and counters."""

    def __init__(self, game) -> None:
        self.game = game

    def snapshot(self) -> Snapshot:
        from src.engine.queries import get_toughness, is_creature
        from src.engine.types import ZoneType

        state = self.game.state
        objects = {}
        for oid, obj in state.objects.items():
            on_field = obj.zone == ZoneType.BATTLEFIELD
            objects[oid] = ObjectSnap(
                zone=obj.zone.name.lower() if obj.zone else "none",
                owner=obj.owner,
                damage=obj.state.damage,
                counters=dict(obj.state.counters),
                toughness=get_toughness(obj, state) if on_field and is_creature(obj, state) else None,
            )
        hands = {pid: state.zones.get(f"hand_{pid}") for pid in state.players}
        return Snapshot(
            life={pid: p.life for pid, p in state.players.items()},
            hand={pid: len(z.objects) if z else 0 for pid, z in hands.items()},
            objects=objects,
        )


@dataclass
class PlayWindow:
    before: Snapshot
    after: Snapshot | None = None


_PLAYS: contextvars.ContextVar[list[Play] | None] = contextvars.ContextVar("wiki_plays", default=None)


@contextmanager
def play(subject: object) -> Iterator[PlayWindow]:
    """Record the state before and after the block, for the verb floor of the running card test."""
    probe: Probe = subject if hasattr(subject, "snapshot") else GameProbe(subject)  # type: ignore[assignment]
    window = PlayWindow(before=probe.snapshot())
    yield window
    window.after = probe.snapshot()
    plays = _PLAYS.get()
    if plays is not None:
        plays.append((window.before, window.after))


@dataclass
class _Entry:
    key: CardKey
    text_sha: str
    test: Callable
    test_id: str
    file: Path

    def registration(self) -> Registration:
        return Registration(self.key, self.text_sha, tuple(self.test._wiki_covers), self.test_id)


REGISTRY: dict[str, _Entry] = {}

_SHA = re.compile(r"[0-9a-f]{64}")


def _locate(fn: Callable) -> tuple[Path, str]:
    file = Path(inspect.getsourcefile(fn) or "").resolve()
    shown = file.relative_to(REPO_ROOT).as_posix() if file.is_relative_to(REPO_ROOT) else file.as_posix()
    return file, f"{shown}::{fn.__qualname__.replace('.', '::')}"


def covers(*sentences: str):
    """Name sentences of the card's printed text that this test proves."""
    def decorate(fn):
        fn.__dict__.setdefault("_wiki_covers", []).extend(sentences)
        return fn
    return decorate


def card_test(module: str, name: str, *, text_sha: str):
    """Register a card behavior test, and run the verb floor when it passes."""
    if not _SHA.fullmatch(text_sha):
        raise ValueError(f"card_test({name!r}): text_sha must be 64 lowercase hex digits, got {text_sha!r}")
    key = CardKey(module=module, name=name)

    def decorate(fn):
        file, test_id = _locate(fn)

        def floor(plays: list[Play]) -> None:
            faults = verb_faults(f"{name} ({test_id})", wrapper._wiki_covers, plays)
            if faults:
                raise AssertionError("the verb floor failed:\n" + "\n".join(faults))

        if inspect.iscoroutinefunction(fn):
            @functools.wraps(fn)
            async def wrapper(*args, **kwargs):
                plays: list[Play] = []
                token = _PLAYS.set(plays)
                try:
                    result = await fn(*args, **kwargs)
                finally:
                    _PLAYS.reset(token)
                floor(plays)
                return result
        else:
            @functools.wraps(fn)
            def wrapper(*args, **kwargs):
                plays: list[Play] = []
                token = _PLAYS.set(plays)
                try:
                    result = fn(*args, **kwargs)
                finally:
                    _PLAYS.reset(token)
                floor(plays)
                return result

        wrapper.__dict__.setdefault("_wiki_covers", [])
        REGISTRY[test_id] = _Entry(key, text_sha, wrapper, test_id, file)
        return wrapper

    return decorate


def collect(folder: str | Path) -> list[Registration]:
    """Import every `test_*.py` under `folder` not yet imported, and return the card tests registered there."""
    root = Path(folder).resolve()
    loaded = {Path(f).resolve() for m in list(sys.modules.values()) if isinstance(f := getattr(m, "__file__", None), str)}
    for path in sorted(root.rglob("test_*.py")):
        path = path.resolve()
        if path in loaded:
            continue
        name = "_wiki_census_" + hashlib.sha1(str(path).encode()).hexdigest()[:16]
        spec = importlib.util.spec_from_file_location(name, path)
        module = importlib.util.module_from_spec(spec)
        sys.modules[name] = module
        sys.path.insert(0, str(path.parent))
        try:
            spec.loader.exec_module(module)
        except BaseException:
            del sys.modules[name]
            raise
        finally:
            sys.path.remove(str(path.parent))
    return [e.registration() for e in REGISTRY.values() if e.file.is_relative_to(root)]


def census(payload: WikiPayload, folder: str | Path) -> list[str]:
    """Checks 1 and 2 for `payload` over the card tests under `folder`."""
    return census_faults(payload, collect(folder))
