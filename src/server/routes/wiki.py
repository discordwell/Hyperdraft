"""GET /api/wiki/<game>: a game's wiki payload, built at request time by `src/wiki/<game>.py`."""

from __future__ import annotations

import importlib
import importlib.util
import json
from collections.abc import Callable
from functools import lru_cache

from fastapi import APIRouter, Depends, HTTPException, Response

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


@router.get("/{game}/entries.json")
def get_entries(game: str) -> Response:
    """The wiki as the one frame of every game's wiki reads it (`src/wiki/entries.py`)."""
    if game not in WIKI_GAMES:
        raise HTTPException(status_code=404, detail="Unknown game.")
    return Response(entries_text(game), media_type="application/json")


@router.get("/{game}", response_model=WikiPayload)
def get_wiki(game: str, load: Loader = Depends(get_loader)) -> WikiPayload:
    if game not in WIKI_GAMES:
        raise HTTPException(status_code=404, detail="Unknown game.")
    build = load(game)
    if build is None:
        raise HTTPException(status_code=404, detail=f"No wiki for {game} yet.")
    wiki, ids = build(), {d.name: d.id for d in importlib.import_module(f"src.table.games.{game}").GAME.decks()}
    return wiki.model_copy(update={"hints": hints.read(game), "about": about.read(game), "decks": [d.model_copy(update={"id": ids.get(d.name)}) for d in wiki.decks]})
