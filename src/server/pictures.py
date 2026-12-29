"""The card games' paintings, at the size they are drawn: ``/api/pic/<set>/<path>?w=640`` answers a small WebP.

The paintings are PNGs of 1 to 3 MB. Each width is made once and kept beside the matches on the storage volume.
``HYPERDRAFT_PICTURES`` names another checkout to read them from (a worktree has none of its own).

``/api/pic/ygo/<number>.jpg`` is a Yu-Gi-Oh! card's picture and ``/api/pic/pokemon/<card>`` the scan of a Pokémon card.
Those are not ours to keep in the repository: each is fetched the first time a card of the table asks for it, and kept
beside the made ones. So are Magic's, from Scryfall (``scryfall.py``): ``/api/pic/mtg/art/Shock`` is the painting,
``/api/pic/mtg/face/Shock`` the whole card, and ``/api/pic/cube/art/<id>`` the painting of one printing, for the cards
of the draft cube.
"""
from __future__ import annotations

import asyncio
import functools
import hashlib
import json
import logging
import os
import threading
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Callable

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from . import scryfall
from .cache_headers import FOREVER
from .client_pages import file_inside

HERE = Path(__file__).resolve().parents[2]
ROOT = Path(os.environ.get("HYPERDRAFT_PICTURES", HERE))
MADE = Path(os.environ.get("HYPERDRAFT_PICTURES_MADE", HERE / "storage" / "pictures"))
WIDTHS = (160, 320, 640, 960, 1280)  # 960: a card that is read, 480 wide, on a screen of double density
MADE_MOST = 20_000  # small pictures kept; every one can be made again
#: Where each set lies: in the checkout, then in the built client (production mounts SCP's there).
SETS = {
    "card": ("assets/card_art",),
    "scp": ("frontend/public/scp-art", "frontend/dist/scp-art"),
    "clankers": ("frontend/public/clankers-art", "frontend/dist/clankers-art"),
    "finance": ("frontend/src/table/games/finance/art",),
    "fires": ("frontend/src/table/games/hearthstone/cards",),
}
POKEMON_CARDS = HERE / "src/cards/pokemon/printed/cards.json"
KINDS = (".png", ".jpg", ".jpeg", ".webp")
YGO_PICTURES = "https://images.ygoprodeck.com/images/cards_cropped/"
router = APIRouter(prefix="/pic", tags=["pictures"])


@functools.lru_cache(maxsize=1)
def _ygo() -> dict[str, str]:
    """Where the pictures of the table's Yu-Gi-Oh! cards are, by name: nothing else is fetched."""
    from src.cards.yugioh.core_cards import Y

    return {f"{card.art}.jpg": f"{YGO_PICTURES}{card.art}.jpg" for card in Y.CARDS.values()}


@functools.lru_cache(maxsize=1)
def _pokemon() -> dict[str, str]:
    """Where the scans of the table's Pokémon cards are, by card id."""
    return {card["id"]: card["scan"] for card in json.loads(POKEMON_CARDS.read_text())}


FETCHED = {"ygo": _ygo, "pokemon": _pokemon}
_fetching = threading.Semaphore(4)  # their servers are not ours to lean on
#: Pictures have threads of their own: a visitor who names thousands of them holds up no match. Those that must be
#: fetched wait in a second line, so that the ones we have are served meanwhile.
_ours = ThreadPoolExecutor(4, "picture")
_theirs = ThreadPoolExecutor(4, "picture-fetch")
WAITING_MOST = 200  # for a fetch; whoever comes then is told to come again
_waiting = 0


def _fetch(which: str, name: str, fetch: bool = True) -> Path | None:
    address = FETCHED[which]().get(name)
    if address is None:
        return None
    kept = MADE / which / f"{Path(name).stem}{Path(address).suffix}"
    if kept.is_file():
        return kept
    if not fetch:
        raise scryfall.Away(name)
    with _fetching:
        if kept.is_file():
            return kept
        try:
            ask = urllib.request.Request(address, headers={"User-Agent": "Hyperdraft"})
            with urllib.request.urlopen(ask, timeout=20) as answer:
                data = answer.read(8_000_000)
        except OSError:
            logging.getLogger(__name__).warning("the picture %s could not be fetched", address)
            return None
        kept.parent.mkdir(parents=True, exist_ok=True)
        beside = kept.with_suffix(f".{threading.get_ident()}")
        beside.write_bytes(data)
        beside.replace(kept)
    return kept


@functools.lru_cache(maxsize=1)
def _cube_printings() -> frozenset[str]:
    """The printings the draft cube's cards show: nothing else is fetched."""
    from src.cards.cube import CARDS

    return frozenset(card.picture for card in CARDS.values())


def _find(which: str, name: str, fetch: bool = True) -> Path | None:
    kind, _, card = name.partition("/")
    if which == "mtg":
        return scryfall.find(kind, card, MADE / "mtg", fetch)
    if which == "cube":
        return scryfall.printing(kind, card, MADE / "mtg", fetch) if card in _cube_printings() else None
    if which in FETCHED:
        return _fetch(which, name, fetch)
    for folder in SETS.get(which, ()):
        for checkout in dict.fromkeys((ROOT, HERE)):  # what lies beside a board's own code is in every checkout
            found = file_inside(checkout / folder, name)
            if found is not None and found.suffix.lower() in KINDS and found.stat().st_size > 1024:  # less is a Git LFS pointer
                return found
    return None


def _make(source: Path, width: int) -> Path:
    from PIL import Image

    # Not by the file's date: a deploy gives every file of the image a new one, and all would be made again.
    where = next((source.relative_to(folder) for folder in (ROOT, MADE) if source.is_relative_to(folder)), source)
    key = hashlib.sha256(f"{where}|{source.stat().st_size}|{width}".encode()).hexdigest()[:24]
    made = MADE / f"{key}.webp"
    if not scryfall.is_kept(made):
        MADE.mkdir(parents=True, exist_ok=True)
        scryfall.make_room(MADE, MADE_MOST)
        with Image.open(source) as picture:
            picture = picture.convert("RGBA" if "A" in picture.getbands() else "RGB")
            picture.thumbnail((width, width * 4))
            beside = made.with_suffix(f".{os.getpid()}.{id(picture)}")
            picture.save(beside, "WEBP", quality=82, method=4)
        beside.replace(made)
    return made


def ahead() -> None:
    """Every deck's painting at the sizes a game's first page draws, so no visitor waits for them to be made. Where the
    pictures are kept for good (``HYPERDRAFT_PICTURES_AHEAD``, set in production), also what is fetched and lay blank on
    the table for seconds the first time: Pokémon's scans and the draft's 240 cards, once, one a second."""
    from src.table.game import GAME_IDS, table_game

    for game in filter(None, map(table_game, GAME_IDS)):
        for deck in game.decks():
            which, _, name = (deck.art or "").removeprefix("/api/pic/").partition("/")
            source = _find(which, name) if which in SETS else None
            if source is not None:
                for width in WIDTHS:
                    _make(source, width)
    if os.environ.get("HYPERDRAFT_PICTURES_AHEAD") != "1":
        return
    for scan in _pokemon():
        source = _once("pokemon", scan)
        for width in WIDTHS[:3] if source else ():
            _make(source, width)
    for name in (f"{kind}/{card}" for kind in ("face", "art") for card in sorted(_cube_printings())):
        _once("cube", name)


def _once(which: str, name: str) -> Path | None:
    """A picture that is kept, or fetched and a second waited."""
    try:
        return _find(which, name, fetch=False)
    except scryfall.Away:
        found = _find(which, name)
        time.sleep(1)
        return found


async def _in(threads: ThreadPoolExecutor, do: Callable[..., Any], *args: Any) -> Any:
    return await asyncio.get_running_loop().run_in_executor(threads, do, *args)


async def _fetched(which: str, name: str) -> Path | None:
    global _waiting
    if _waiting >= WAITING_MOST:
        raise HTTPException(status_code=503, detail="Too many pictures are being fetched.", headers={"Retry-After": "10"})
    _waiting += 1
    try:
        return await _in(_theirs, _find, which, name)
    finally:
        _waiting -= 1


@router.get("/{which}/{name:path}")
async def picture(which: str, name: str, w: int = 640) -> FileResponse:
    try:
        source = await _in(_ours, _find, which, name, False)
    except scryfall.Away:
        source = await _fetched(which, name)
    if source is None:
        raise HTTPException(status_code=404, detail="There is no such picture.")
    width = next((size for size in WIDTHS if size >= w), WIDTHS[-1])
    return FileResponse(await _in(_ours, _make, source, width), media_type="image/webp",
                        headers={"Cache-Control": FOREVER.replace("31536000", "604800").replace(", immutable", "")})
