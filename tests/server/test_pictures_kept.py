"""What a visitor can make the server keep has an end: pictures of any Magic card they name, and the names that had none."""
import asyncio
import os
import re
import subprocess
import threading
import urllib.error
from concurrent.futures import ThreadPoolExecutor

import pytest
from PIL import Image

from src.server import pictures, scryfall


def test_the_picture_folder_keeps_only_so_many(tmp_path, monkeypatch):
    monkeypatch.setattr(scryfall, "KEPT_MOST", 20)
    monkeypatch.setattr(scryfall, "_addresses", lambda name, token: {"art_crop": f"at/{name}"})
    monkeypatch.setattr(scryfall, "_get", lambda address: b"picture")
    for n in range(60):
        assert scryfall.find("art", f"Card {n}", tmp_path) is not None
    assert len(list(tmp_path.iterdir())) <= 20
    assert scryfall.find("art", "Card 59", tmp_path).read_bytes() == b"picture"


def test_a_name_without_a_picture_is_forgotten_in_time(tmp_path, monkeypatch):
    def none(name, token):
        raise KeyError(name)
    monkeypatch.setattr(scryfall, "_missed", {})
    monkeypatch.setattr(scryfall, "_MISSED_MOST", 20)
    monkeypatch.setattr(scryfall, "_addresses", none)
    for n in range(60):
        assert scryfall.find("art", f"No Card {n}", tmp_path) is None
    assert len(scryfall._missed) <= 20
    assert ("art", "No Card 59") in scryfall._missed


def test_a_new_date_makes_no_picture_again(tmp_path, monkeypatch):
    """A deploy gives the image's files a new date: every painting was made again, and the visitor waited for it."""
    monkeypatch.setattr(pictures, "ROOT", tmp_path)
    monkeypatch.setattr(pictures, "MADE", tmp_path / "made")
    painting = tmp_path / "a.png"
    Image.new("RGB", (400, 300)).save(painting)
    made = pictures._make(painting, 160)
    os.utime(painting, (1, 1))
    assert pictures._make(painting, 160) == made


def test_the_shelf_names_pictures_there_are():
    """The shelf of 2026-12-22 asked for card/clankers/CLAN/apex_hulk.png, which lies under clankers/: two 404s."""
    shelf = (pictures.HERE / "frontend/src/shelf/cards.ts").read_text()
    faces = [face for pair in re.findall(r"faces: \[(.*?)\]", shelf) for face in re.findall(r"'([^']+)'", pair)]
    ours = [face for face in faces if face.partition("/")[0] in pictures.SETS]
    assert ours
    there = set(subprocess.run(["git", "ls-tree", "-r", "--name-only", "HEAD", "assets/card_art", "frontend/public"],
                               cwd=pictures.HERE, capture_output=True, text=True).stdout.splitlines())
    if not there:
        pytest.skip("a copy without the repository's history does not know its paintings")
    for face in ours:
        which, _, name = face.partition("/")
        assert f"{pictures.SETS[which][0]}/{name}" in there, face


def test_a_visitor_who_names_hundreds_of_pictures_holds_up_no_match(tmp_path, monkeypatch):
    """300 names that no card has kept every worker thread of the server for 35 seconds: no bot moved, no move was taken."""
    let_go = threading.Event()

    def slow(address):
        let_go.wait(20)
        raise OSError("no such card")
    monkeypatch.setattr(scryfall, "_get", slow)
    monkeypatch.setattr(scryfall, "_GAP_S", 0.0)
    monkeypatch.setattr(scryfall, "_missed", {})
    monkeypatch.setattr(pictures, "ROOT", tmp_path)
    monkeypatch.setattr(pictures, "MADE", tmp_path / "made")
    (tmp_path / "assets/card_art").mkdir(parents=True)
    Image.effect_noise((400, 300), 60).save(tmp_path / "assets/card_art/a.png")

    async def visit():
        flood = [asyncio.create_task(pictures.picture("mtg", f"art/No Card {n}")) for n in range(300)]
        try:
            await asyncio.sleep(0.2)
            await asyncio.wait_for(asyncio.to_thread(int), 5)
            assert (await asyncio.wait_for(pictures.picture("card", "a.png"), 5)).status_code == 200
        finally:
            let_go.set()
            said = [refused.status_code for refused in await asyncio.gather(*flood, return_exceptions=True)]
        assert said.count(503) == 300 - pictures.WAITING_MOST and said.count(404) == pictures.WAITING_MOST
    asyncio.run(visit())


def test_two_requests_make_room_at_once(tmp_path):
    """Each deleted what the other was about to look at, and that visitor's picture was an error."""
    for n in range(2000):
        (tmp_path / f"{n}.jpg").write_bytes(b"x")
    with ThreadPoolExecutor(8) as visitors:
        for done in [visitors.submit(scryfall.make_room, tmp_path, 2000) for _ in range(8)]:
            done.result()
    assert len(list(tmp_path.iterdir())) == 1800


def test_room_is_not_made_of_a_picture_that_is_being_served(tmp_path, monkeypatch):
    monkeypatch.setattr(pictures, "ROOT", tmp_path)
    monkeypatch.setattr(pictures, "MADE", tmp_path / "made")
    monkeypatch.setattr(pictures, "MADE_MOST", 10)
    for n in range(12):
        Image.new("RGB", (40, 30 + n)).save(tmp_path / f"{n}.png")
    served = pictures._make(tmp_path / "0.png", 160)
    for n in range(1, 10):
        os.utime(pictures._make(tmp_path / f"{n}.png", 160), (n + 1, n + 1))
    os.utime(served, (1, 1))
    assert pictures._make(tmp_path / "0.png", 160) == served
    pictures._make(tmp_path / "11.png", 160)
    assert served.is_file()


def test_a_refusal_by_scryfall_is_not_a_card_without_a_picture(tmp_path, monkeypatch):
    """A visitor's hundreds of names made Scryfall refuse us, and each real card asked for then had no picture for ten minutes."""
    asked, busy = [], True

    def answer(address):
        asked.append(address)
        if busy:
            raise urllib.error.HTTPError(address, 429, "Too Many Requests", None, None)
        return b'{"image_uris": {"art_crop": "at/shock"}}'
    monkeypatch.setattr(scryfall, "_get", answer)
    monkeypatch.setattr(scryfall, "_GAP_S", 0.0)
    monkeypatch.setattr(scryfall, "_missed", {})
    monkeypatch.setattr(scryfall, "_rest_until", 0.0)
    monkeypatch.setattr(scryfall, "PINNED", {"cards": {}, "tokens": {}})
    scryfall._addresses.cache_clear()
    assert scryfall.find("art", "Shock", tmp_path) is None
    assert scryfall.find("art", "Opt", tmp_path) is None
    assert len(asked) == 1, "it is left alone for a while"
    busy = False
    monkeypatch.setattr(scryfall, "_rest_until", 0.0)
    assert scryfall.find("art", "Shock", tmp_path) is not None
    scryfall._addresses.cache_clear()


def test_the_drafts_pictures_are_fetched_ahead_only_where_they_are_kept(tmp_path, monkeypatch):
    asked = []
    monkeypatch.setattr(pictures, "ROOT", tmp_path)
    monkeypatch.setattr(pictures, "MADE", tmp_path / "made")
    monkeypatch.setattr(pictures, "_cube_printings", lambda: frozenset(["0" * 36, "1" * 36]))
    monkeypatch.setattr(pictures.time, "sleep", lambda seconds: None)
    monkeypatch.setattr(scryfall, "_get", lambda address: asked.append(address) or b"picture")
    monkeypatch.delenv("HYPERDRAFT_PICTURES_AHEAD", raising=False)
    pictures.ahead()
    assert asked == []
    monkeypatch.setenv("HYPERDRAFT_PICTURES_AHEAD", "1")
    pictures.ahead()
    pictures.ahead()
    assert len(asked) == 4, "two cards, the painting and the whole card of each, and nothing a second time"
