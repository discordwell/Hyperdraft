"""Magic's pictures: a card's painting or its whole face, from Scryfall the first time it is asked for and ours after.

``find("art", "Shock")`` is the painting, ``find("face", "Shock")`` the printed card; ``token-art`` and ``token-face``
look among the tokens. Each is kept as Scryfall gave it beside the made sizes on the storage volume, and never committed.
"""
from __future__ import annotations

import hashlib
import json
import logging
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
_GAP_S = 0.12       # Scryfall asks for at most ten requests a second; its picture host has no such limit
_AGAIN_S = 600.0    # after a miss, how long the same picture is not asked for again

_turn = threading.Lock()
_asked_at = 0.0
_missed: dict[tuple[str, str], float] = {}


def find(kind: str, name: str, folder: Path) -> Optional[Path]:
    """The picture's file in ``folder``, fetched if it is not there; None when there is none."""
    token, wanted = kind.startswith("token-"), kind.removeprefix("token-")
    if wanted not in VERSIONS or not _NAME.fullmatch(name):
        return None
    return _kept(kind, name, folder, lambda: _addresses(name, token)[VERSIONS[wanted]])


def printing(kind: str, ident: str, folder: Path) -> Optional[Path]:
    """The same for one printing of a card, by its Scryfall id."""
    if kind not in VERSIONS or not _ID.fullmatch(ident):
        return None
    return _kept(kind, ident, folder, lambda: f"{PRINTINGS}/{VERSIONS[kind]}/front/{ident[0]}/{ident[1]}/{ident}.jpg")


def _kept(kind: str, name: str, folder: Path, address: Callable[[], str]) -> Optional[Path]:
    kept = folder / f"{hashlib.sha256(f'{kind}|{name}'.encode()).hexdigest()[:24]}.jpg"
    if kept.is_file():
        return kept
    if time.monotonic() - _missed.get((kind, name), -_AGAIN_S) < _AGAIN_S:
        return None
    try:
        picture = _get(address())
    except (urllib.error.URLError, OSError, KeyError, IndexError, ValueError) as why:
        log.warning("no picture of %s %r: %s", kind, name, why)
        _missed[kind, name] = time.monotonic()
        return None
    folder.mkdir(parents=True, exist_ok=True)
    beside = kept.with_suffix(f".{threading.get_ident()}")
    beside.write_bytes(picture)
    beside.replace(kept)
    return kept


@lru_cache(maxsize=2048)
def _addresses(name: str, token: bool) -> dict[str, str]:
    """Where each version of a card's picture lies."""
    if token:
        card = _ask("/cards/search", q=f'!"{name}" t:token', unique="art")["data"][0]
    else:
        card = _ask("/cards/named", exact=name)
    if "image_uris" in card:
        return card["image_uris"]
    return next((f for f in card["card_faces"] if f.get("name") == name), card["card_faces"][0])["image_uris"]


def _ask(path: str, **query: str) -> dict:
    global _asked_at
    with _turn:
        time.sleep(max(0.0, _asked_at + _GAP_S - time.monotonic()))
        _asked_at = time.monotonic()
    return json.loads(_get(f"{API}{path}?{urllib.parse.urlencode(query)}"))


def _get(address: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(address, headers=HEADERS), timeout=15) as answer:
        return answer.read()
