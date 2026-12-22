"""The card games' paintings, at the size they are drawn: ``/api/pic/<set>/<path>?w=640`` answers a small WebP.

The paintings are PNGs of 1 to 3 MB. Each width is made once and kept beside the matches on the storage volume.
``HYPERDRAFT_PICTURES`` names another checkout to read them from (a worktree has none of its own). Magic's come from
Scryfall: ``/api/pic/mtg/art/Shock`` is the painting, ``/api/pic/mtg/face/Shock`` the whole card (``scryfall.py``).
"""
from __future__ import annotations

import asyncio
import hashlib
import os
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
router = APIRouter(prefix="/pic", tags=["pictures"])


def _find(which: str, name: str) -> Path | None:
    if which == "mtg":
        kind, _, card = name.partition("/")
        return scryfall.find(kind, card, MADE / "mtg")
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
