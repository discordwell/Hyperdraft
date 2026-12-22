"""The card games' paintings, at the size they are drawn: ``/api/pic/<set>/<path>?w=640`` answers a small WebP.

The paintings are PNGs of 1 to 3 MB. Each width is made once and kept beside the matches on the storage volume.
``HYPERDRAFT_PICTURES`` names another checkout to read them from (a worktree has none of its own).

Pictures that are not ours to keep in the repository are fetched the first time a card asks for them, and kept beside
the made ones. ``/api/pic/ygo/<number>.jpg`` is a Yu-Gi-Oh! card's. Magic's come from Scryfall (``scryfall.py``):
``/api/pic/mtg/art/Shock`` is the painting, ``/api/pic/mtg/face/Shock`` the whole card; ``/api/pic/cube/art/<id>`` the
painting of one printing, for the cards of the draft cube.
"""
from __future__ import annotations

import asyncio
import functools
import hashlib
import logging
import os
import threading
import urllib.request
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from . import scryfall
from .cache_headers import FOREVER
from .client_pages import file_inside

HERE = Path(__file__).resolve().parents[2]
ROOT = Path(os.environ.get("HYPERDRAFT_PICTURES", HERE))
MADE = Path(os.environ.get("HYPERDRAFT_PICTURES_MADE", HERE / "storage" / "pictures"))
WIDTHS = (160, 320, 640, 1280)
#: Where each set lies: in the checkout, then in the built client (production mounts SCP's there).
SETS = {
    "card": ("assets/card_art",),
    "scp": ("frontend/public/scp-art", "frontend/dist/scp-art"),
    "clankers": ("frontend/public/clankers-art", "frontend/dist/clankers-art"),
}
KINDS = (".png", ".jpg", ".jpeg", ".webp")
YGO_PICTURES = "https://images.ygoprodeck.com/images/cards_cropped/"
router = APIRouter(prefix="/pic", tags=["pictures"])


@functools.lru_cache(maxsize=1)
def _ygo_names() -> frozenset[str]:
    """The pictures the table's Yu-Gi-Oh! cards have: nothing else is fetched."""
    from src.cards.yugioh.core_cards import Y

    return frozenset(f"{card.art}.jpg" for card in Y.CARDS.values())


_fetching = threading.Semaphore(4)  # their server is not ours to lean on


def _ygo(name: str) -> Path | None:
    if name not in _ygo_names():
        return None
    kept = MADE / "ygo" / name
    if kept.is_file():
        return kept
    with _fetching:
        if kept.is_file():
            return kept
        try:
            ask = urllib.request.Request(YGO_PICTURES + name, headers={"User-Agent": "Hyperdraft"})
            with urllib.request.urlopen(ask, timeout=10) as answer:
                data = answer.read(4_000_000)
        except OSError:
            logging.getLogger(__name__).warning("the picture %s could not be fetched", name)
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


def _find(which: str, name: str) -> Path | None:
    if which == "ygo":
        return _ygo(name)
    kind, _, card = name.partition("/")
    if which == "mtg":
        return scryfall.find(kind, card, MADE / "mtg")
    if which == "cube":
        return scryfall.printing(kind, card, MADE / "mtg") if card in _cube_printings() else None
    for folder in SETS.get(which, ()):
        found = file_inside(ROOT / folder, name)
        if found is not None and found.suffix.lower() in KINDS and found.stat().st_size > 1024:  # less is a Git LFS pointer
            return found
    return None


def _make(source: Path, width: int) -> Path:
    from PIL import Image

    stat = source.stat()
    where = source.relative_to(ROOT if source.is_relative_to(ROOT) else MADE)
    key = hashlib.sha256(f"{where}|{stat.st_size}|{int(stat.st_mtime)}|{width}".encode()).hexdigest()[:24]
    made = MADE / f"{key}.webp"
    if not made.is_file():
        MADE.mkdir(parents=True, exist_ok=True)
        with Image.open(source) as picture:
            picture = picture.convert("RGBA" if "A" in picture.getbands() else "RGB")
            picture.thumbnail((width, width * 4))
            beside = made.with_suffix(f".{os.getpid()}.{id(picture)}")
            picture.save(beside, "WEBP", quality=82, method=4)
        beside.replace(made)
    return made


@router.get("/{which}/{name:path}")
async def picture(which: str, name: str, w: int = 640) -> FileResponse:
    source = await asyncio.to_thread(_find, which, name)
    if source is None:
        raise HTTPException(status_code=404, detail="There is no such picture.")
    width = next((size for size in WIDTHS if size >= w), WIDTHS[-1])
    return FileResponse(await asyncio.to_thread(_make, source, width), media_type="image/webp",
                        headers={"Cache-Control": FOREVER.replace("31536000", "604800").replace(", immutable", "")})
