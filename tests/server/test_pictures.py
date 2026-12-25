"""The card games' pictures (``src/server/pictures.py``): served small, fetched once, nothing else on the disk is handed out, and a visitor who names
thousands holds up nobody. Each test names its bug or promise (22 December 2026 where nothing else stands there)."""
from __future__ import annotations

import asyncio
import json
import os
import re
import subprocess
import threading
import urllib.error
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from PIL import Image

from src.server import pictures, scryfall


def painted(kind: str = "JPEG") -> bytes:
    body = BytesIO()
    Image.effect_noise((400, 300), 60).convert("RGB").save(body, kind)
    return body.getvalue()


@pytest.fixture
def client(tmp_path, monkeypatch):
    art = tmp_path / "assets/card_art/depths"
    art.mkdir(parents=True)
    (art / "boat.png").write_bytes(painted("PNG"))
    (art / "pointer.png").write_text("version https://git-lfs.github.com/spec/v1\noid sha256:0\nsize 9\n")
    (tmp_path / "secret.png").write_bytes(painted("PNG"))
    monkeypatch.setattr(pictures, "ROOT", tmp_path)
    monkeypatch.setattr(pictures, "MADE", tmp_path / "made")
    for name, value in (("_GAP_S", 0.0), ("_missed", {}), ("_rest_until", 0.0)):
        monkeypatch.setattr(scryfall, name, value)
    forget = scryfall._addresses.cache_clear
    forget()
    app = FastAPI()
    app.include_router(pictures.router, prefix="/api")
    yield TestClient(app)
    forget()


# An address cannot climb out of the pictures' folders, and a file that is only a pointer is none.
def test_a_painting_is_served_small_and_nothing_else_is(client):
    answer = client.get("/api/pic/card/depths/boat.png?w=160")
    assert answer.headers["content-type"] == "image/webp" and Image.open(BytesIO(answer.content)).width == 160
    for path in ("card/depths/pointer.png", "mtg/elsewhere/Shock", "card/depths/none.png", "card/..%2f..%2fsecret.png", "card/%2fetc%2fpasswd", "elsewhere/boat.png",
                 "ygo/1.jpg", "ygo/..%2f..%2fsecret.png", "pokemon/sv3-1", "pokemon/..%2fsecret"):
        assert client.get(f"/api/pic/{path}").status_code == 404, path


# The pictures of others are fetched once and only for cards of the table, and what has none is not asked for again.
def test_a_picture_of_others_is_fetched_once_and_a_missing_one_is_not_asked_for_again(client, monkeypatch):
    asked = []

    def fetched(request, timeout=0):
        address = getattr(request, "full_url", request)
        asked.append(address)
        if "Nobody" in address:
            raise urllib.error.URLError("not found")
        return BytesIO(json.dumps({"image_uris": {"art_crop": "https://pictures/shock"}}).encode() if "/cards/named" in address else painted())
    monkeypatch.setattr(pictures.urllib.request, "urlopen", fetched)
    monkeypatch.setattr(scryfall, "_get", lambda address: fetched(address).read())
    for path, status, times in (("ygo/44095762.jpg", 200, 1), ("pokemon/sv3-223", 200, 1), ("mtg/art/Counterspell", 200, 2), ("mtg/art/Nobody", 404, 1)):
        asked.clear()
        assert [client.get(f"/api/pic/{path}?w={w}").status_code for w in (160, 320, 320)] == [status] * 3 and len(asked) == times, path


# Scryfall turns away who asks its search too often: no card of a deck we serve needs it.
def test_a_card_of_a_served_deck_never_needs_the_search_that_turns_callers_away():
    from src.ai.mtg.registry import deck_list
    from src.table.games.mtg import DECKS
    assert {card for deck in DECKS for card in deck_list(deck)} <= set(scryfall.PINNED["cards"])


# Hundreds of a visitor's names made Scryfall refuse us, and each real card asked for then had no picture for ten minutes.
def test_a_refusal_by_scryfall_is_not_a_card_without_a_picture(client, tmp_path, monkeypatch):
    asked, busy = [], True

    def answer(address):
        asked.append(address)
        if busy:
            raise urllib.error.HTTPError(address, 429, "Too Many Requests", None, None)
        return b'{"image_uris": {"art_crop": "at/shock"}}'
    monkeypatch.setattr(scryfall, "_get", answer)
    monkeypatch.setattr(scryfall, "PINNED", {"cards": {}, "tokens": {}})
    assert scryfall.find("art", "Shock", tmp_path) is None and scryfall.find("art", "Opt", tmp_path) is None
    assert len(asked) == 1, "it is left alone for a while"
    busy = False
    monkeypatch.setattr(scryfall, "_rest_until", 0.0)
    assert scryfall.find("art", "Shock", tmp_path) is not None


# 300 names that no card has kept every worker thread of the server for 35 seconds: no bot moved, no move was taken.
def test_a_visitor_who_names_hundreds_of_pictures_holds_up_nobody(client, monkeypatch):
    let_go = threading.Event()

    def slow(address):
        let_go.wait(20)
        raise OSError("no such card")
    monkeypatch.setattr(scryfall, "_get", slow)

    async def visit():
        flood = [asyncio.create_task(pictures.picture("mtg", f"art/No Card {n}")) for n in range(300)]
        try:
            await asyncio.wait_for(asyncio.to_thread(int), 5)
            assert (await asyncio.wait_for(pictures.picture("card", "depths/boat.png"), 5)).status_code == 200
        finally:
            let_go.set()
            said = [refused.status_code for refused in await asyncio.gather(*flood, return_exceptions=True)]
        assert said.count(503) == 300 - pictures.WAITING_MOST and said.count(404) == pictures.WAITING_MOST
    asyncio.run(visit())


# What a visitor can make the server keep has an end; two who make room at once do not take each other's picture away, nor one being served.
def test_the_picture_folder_and_the_list_of_misses_have_an_end(client, tmp_path, monkeypatch):
    def none(name, token):
        raise KeyError(name)
    kept = tmp_path / "kept"
    monkeypatch.setattr(scryfall, "KEPT_MOST", 20)
    monkeypatch.setattr(scryfall, "_MISSED_MOST", 20)
    monkeypatch.setattr(scryfall, "_addresses", lambda name, token: {"art_crop": f"at/{name}"})
    monkeypatch.setattr(scryfall, "_get", lambda address: b"picture")
    first = scryfall.find("art", "First", kept)
    for n in range(60):
        os.utime(first)  # somebody is looking at it all the while
        last = scryfall.find("art", f"Card {n}", kept)
        os.utime(last, (n + 1, n + 1))
    assert len(list(kept.iterdir())) <= 20 and first.is_file() and last.is_file()
    monkeypatch.setattr(scryfall, "_addresses", none)
    for n in range(60):
        assert scryfall.find("art", f"No Card {n}", kept) is None
    assert len(scryfall._missed) <= 20 and ("art", "No Card 59") in scryfall._missed
    many = tmp_path / "many"
    many.mkdir()
    for n in range(500):
        (many / f"{n}.jpg").write_bytes(b"x")
    with ThreadPoolExecutor(8) as visitors:
        for done in [visitors.submit(scryfall.make_room, many, 500) for _ in range(8)]:
            done.result()
    assert 400 <= len(list(many.iterdir())) < 500


# A deploy gives the image's files a new date: every painting was made again, and the visitor waited for it.
def test_a_new_date_makes_no_picture_again(client, tmp_path):
    painting = tmp_path / "assets/card_art/depths/boat.png"
    made = pictures._make(painting, 160)
    os.utime(painting, (1, 1))
    assert pictures._make(painting, 160) == made


# The shelf asked for card/clankers/CLAN/apex_hulk.png, which lies under clankers/: two boxes without a picture.
def test_the_shelf_names_pictures_there_are():
    shelf = (pictures.HERE / "frontend/src/shelf/cards.ts").read_text()
    ours = [face for pair in re.findall(r"faces: \[(.*?)\]", shelf) for face in re.findall(r"'([^']+)'", pair) if face.partition("/")[0] in pictures.SETS]
    there = set(subprocess.run(["git", "ls-tree", "-r", "--name-only", "HEAD", "assets/card_art", "frontend/public"],
                               cwd=pictures.HERE, capture_output=True, text=True).stdout.splitlines())
    if not there:
        pytest.skip("a copy without the repository's history does not know its paintings")
    assert ours and [face for face in ours if f"{pictures.SETS[face.partition('/')[0]][0]}/{face.partition('/')[2]}" not in there] == []
