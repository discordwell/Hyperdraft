"""Magic's pictures: a card's painting or its whole face, from Scryfall the first time it is asked for and ours after.

``find("art", "Shock")`` is the painting, ``find("face", "Shock")`` the printed card; ``token-art`` and ``token-face``
look among the tokens. A card of the eight decks, and each token they make, has its printing in ``printings.json``: the
picture is asked for where it lies, which has no limit, and the figure drawn round for that printing fits it. Each is
kept as Scryfall gave it beside the made sizes on the storage volume, and never committed.
"""
from __future__ import annotations

import hashlib
import json
import logging
import os
import re
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from functools import lru_cache
from pathlib import Path
from typing import Callable, Optional

log = logging.getLogger(__name__)
API = "https://api.scryfall.com"
PRINTINGS = "https://cards.scryfall.io"
HEADERS = {"User-Agent": "hyperdraft/1.0", "Accept": "application/json;q=0.9,*/*;q=0.8"}
VERSIONS = {"art": "art_crop", "face": "large"}
_ID = re.compile(r"[0-9a-f-]{36}")
_NAME = re.compile(r"[\w ,.'’!?&:+/-]{1,80}")
_GAP_S = 0.5        # at eight a second Scryfall refused us after some forty names; its picture host has no such limit
_REST_S = 60.0      # after such a refusal, how long it is not asked for anything
_AGAIN_S = 600.0    # after a miss, how long the same picture is not asked for again
_MISSED_MOST = 2000
KEPT_MOST = 6000    # a visitor may name any of Magic's 30,000 cards: beyond this the oldest make room
_LARGEST = 8_000_000

_turn = threading.Lock()
_room = threading.Lock()
_asked_at = 0.0
_rest_until = 0.0
_missed: dict[tuple[str, str], float] = {}


class Away(Exception):
    """The picture is not kept here, and whoever asked did not want to wait for it to be fetched."""


class Refused(Exception):
    """Scryfall has had too many questions from us: that says nothing of the picture."""


def find(kind: str, name: str, folder: Path, fetch: bool = True) -> Optional[Path]:
    """The picture's file in ``folder``, fetched if it is not there; None when there is none."""
    token, wanted = kind.startswith("token-"), kind.removeprefix("token-")
    if wanted not in VERSIONS or not _NAME.fullmatch(name):
        return None
    return _kept(kind, name, folder, lambda: _addresses(name, token)[VERSIONS[wanted]], fetch)


def printing(kind: str, ident: str, folder: Path, fetch: bool = True) -> Optional[Path]:
    """The same for one printing of a card, by its Scryfall id."""
    if kind not in VERSIONS or not _ID.fullmatch(ident):
        return None
    return _kept(kind, ident, folder, lambda: _at(ident, VERSIONS[kind]), fetch)


def _kept(kind: str, name: str, folder: Path, address: Callable[[], str], fetch: bool) -> Optional[Path]:
    kept = folder / f"{hashlib.sha256(f'{kind}|{name}'.encode()).hexdigest()[:24]}.jpg"
    if is_kept(kept):
        return kept
    if time.monotonic() - _missed.get((kind, name), -_AGAIN_S) < _AGAIN_S:
        return None
    if not fetch:
        raise Away(name)
    try:
        picture = _get(address())
    except Refused:
        return None
    except (urllib.error.URLError, OSError, KeyError, IndexError, ValueError) as why:
        log.warning("no picture of %s %r: %s", kind, name, why)
        _miss(kind, name)
        return None
    folder.mkdir(parents=True, exist_ok=True)
    make_room(folder, KEPT_MOST)
    beside = kept.with_suffix(f".{threading.get_ident()}")
    beside.write_bytes(picture)
    beside.replace(kept)
    return kept


def _miss(kind: str, name: str) -> None:
    now = time.monotonic()
    if len(_missed) >= _MISSED_MOST:
        for old in [at for at, when in list(_missed.items()) if now - when >= _AGAIN_S] or list(_missed)[:_MISSED_MOST // 4]:
            _missed.pop(old, None)
    _missed.pop((kind, name), None)  # the newest stands last
    _missed[kind, name] = now


def is_kept(file: Path) -> bool:
    """Whether ``file`` is there. It then counts as the newest, so making room does not take it from who is reading it."""
    try:
        os.utime(file)
        return True
    except FileNotFoundError:
        return False


def make_room(folder: Path, most: int) -> None:
    """Keeps a folder of pictures that can be made again under ``most`` files: the tenth that was not asked for the
    longest goes when it is full. One at a time, and a file may be renamed under it."""
    with _room:
        files = [f for f in os.scandir(folder) if f.is_file()]
        if len(files) < most:
            return
        dated = []
        for f in files:
            try:
                dated.append((f.stat().st_mtime, f.path))
            except FileNotFoundError:
                continue
        for _, old in sorted(dated)[:max(1, most // 10)]:
            Path(old).unlink(missing_ok=True)


PINNED = json.loads((Path(__file__).parent / "printings.json").read_text(encoding="utf-8"))


def _at(ident: str, version: str) -> str:
    return f"{PRINTINGS}/{version}/front/{ident[0]}/{ident[1]}/{ident}.jpg"


@lru_cache(maxsize=2048)
def _addresses(name: str, token: bool) -> dict[str, str]:
    """Where each version of a card's picture lies."""
    pinned = PINNED["tokens" if token else "cards"].get(name)
    if pinned:
        return {version: _at(pinned, version) for version in VERSIONS.values()}
    if token:
        card = _ask("/cards/search", q=f'!"{name}" t:token', unique="art")["data"][0]
    else:
        card = _ask("/cards/named", exact=name)
    if "image_uris" in card:
        return card["image_uris"]
    return next((f for f in card["card_faces"] if f.get("name") == name), card["card_faces"][0])["image_uris"]


def _ask(path: str, **query: str) -> dict:
    global _asked_at, _rest_until
    with _turn:
        if time.monotonic() < _rest_until:
            raise Refused
        time.sleep(max(0.0, _asked_at + _GAP_S - time.monotonic()))
        _asked_at = time.monotonic()
    try:
        return json.loads(_get(f"{API}{path}?{urllib.parse.urlencode(query)}"))
    except urllib.error.HTTPError as why:
        if why.code != 429:
            raise
        log.warning("Scryfall refuses us for now")
        _rest_until = time.monotonic() + _REST_S
        raise Refused from why


def _get(address: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(address, headers=HEADERS), timeout=15) as answer:
        return answer.read(_LARGEST)
