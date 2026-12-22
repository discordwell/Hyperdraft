"""What a visitor can make the server keep has an end: pictures of any Magic card they name, and the names that had none."""
import os
import re
import subprocess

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
