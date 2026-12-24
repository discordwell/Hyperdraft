"""GET /api/wiki/<game>: a game's wiki payload, built at request time by `src/wiki/<game>.py`."""

from __future__ import annotations

import hashlib
import importlib
import importlib.util
import json
from collections.abc import Callable
from functools import lru_cache
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Response

from src.server.cache_headers import NO_CACHE
from src.wiki import about, hints
from src.wiki.entries import entries
from src.wiki.schema import WikiPayload

# Checked before any import, so a request can never make the server import a module it names.
WIKI_GAMES = frozenset({
    "mtg", "hearthstone", "pokemon", "yugioh", "cats",
    "clankers", "depths", "draft", "finance", "kindling", "minecraft", "scp",
})

Builder = Callable[[], WikiPayload]
Loader = Callable[[str], Builder | None]


class ModuleLoader:
    """`<package>.<game>.build`, or None when the game has no wiki module."""

    def __init__(self, package: str = "src.wiki") -> None:
        self.package = package

    def __call__(self, game: str) -> Builder | None:
        name = f"{self.package}.{game}"
        if importlib.util.find_spec(name) is None:
            return None
        return importlib.import_module(name).build


def get_loader() -> Loader:
    return ModuleLoader()


router = APIRouter(prefix="/wiki", tags=["wiki"])


@lru_cache(maxsize=len(WIKI_GAMES))
def entries_text(game: str) -> str:
    """The same for as long as the server runs: a wiki is made of the game's own code."""
    return json.dumps(entries(get_wiki(game, get_loader())), ensure_ascii=False, separators=(",", ":"))


@lru_cache(maxsize=len(WIKI_GAMES))
def entries_file(game: str) -> tuple[bytes, str]:
    """It as it is sent, and the name of this version without its closing quote: who compresses on the way writes `-zstd` in there."""
    body = entries_text(game).encode()
    return body, f'"{hashlib.md5(body, usedforsecurity=False).hexdigest()}'


@router.get("/{game}/entries.json")
def get_entries(game: str, if_none_match: Annotated[str, Header()] = "") -> Response:
    """The wiki as the one frame of every game's wiki reads it (`src/wiki/entries.py`). Who has this version is not sent it again."""
    if game not in WIKI_GAMES:
        raise HTTPException(status_code=404, detail="Unknown game.")
    body, tag = entries_file(game)
    headers = {**NO_CACHE, "ETag": f'{tag}"'}
    if tag in if_none_match:
        return Response(status_code=304, headers=headers)
    return Response(body, media_type="application/json", headers=headers)


@router.get("/{game}", response_model=WikiPayload)
def get_wiki(game: str, load: Loader = Depends(get_loader)) -> WikiPayload:
    if game not in WIKI_GAMES:
        raise HTTPException(status_code=404, detail="Unknown game.")
    build = load(game)
    if build is None:
        raise HTTPException(status_code=404, detail=f"No wiki for {game} yet.")
    wiki, ids = build(), {d.name: d.id for d in importlib.import_module(f"src.table.games.{game}").GAME.decks()}
    return wiki.model_copy(update={"hints": hints.read(game), "about": about.read(game), "decks": [d.model_copy(update={"id": ids.get(d.name)}) for d in wiki.decks]})
