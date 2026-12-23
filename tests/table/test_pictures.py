"""Pictures are served small, and only pictures: an address cannot climb out of their folders."""
import importlib
import json
import urllib.error
from collections import defaultdict

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.server import pictures
from src.server.routes.wiki import WIKI_GAMES


@pytest.fixture
def client(tmp_path, monkeypatch):
    from PIL import Image

    art = tmp_path / "assets/card_art/depths"
    art.mkdir(parents=True)
    Image.effect_noise((1254, 1254), 60).convert("RGB").save(art / "boat.png")
    (art / "pointer.png").write_text("version https://git-lfs.github.com/spec/v1\noid sha256:0\nsize 9\n")
    (tmp_path / "secret.png").write_bytes((art / "boat.png").read_bytes())
    monkeypatch.setattr(pictures, "ROOT", tmp_path)
    monkeypatch.setattr(pictures, "MADE", tmp_path / "made")
    app = FastAPI()
    app.include_router(pictures.router, prefix="/api")
    return TestClient(app)


def test_a_painting_comes_at_the_width_asked(client):
    answer = client.get("/api/pic/card/depths/boat.png?w=300")
    from io import BytesIO

    from PIL import Image
    assert answer.headers["content-type"] == "image/webp"
    assert Image.open(BytesIO(answer.content)).width == 320


def test_magics_pictures_are_fetched_once_and_a_missing_one_is_not_asked_for_again(client, monkeypatch):
    asked = []

    def scryfall(address: str) -> bytes:
        asked.append(address)
        if "/cards/named" in address and "Nobody" not in address:
            return json.dumps({"image_uris": {"art_crop": "https://pictures/shock"}}).encode()
        if address == "https://pictures/shock":
            return (pictures.ROOT / "secret.png").read_bytes()
        raise urllib.error.URLError("not found")

    monkeypatch.setattr(pictures.scryfall, "_get", scryfall)
    for _ in range(2):
        assert client.get("/api/pic/mtg/art/Counterspell").headers["content-type"] == "image/webp"
        assert client.get("/api/pic/mtg/art/Nobody").status_code == 404
    assert len(asked) == 3, "the card, its picture, and one miss"


def test_a_card_of_a_served_deck_never_needs_the_search_that_turns_callers_away(client, monkeypatch):
    from src.ai.mtg.registry import deck_list
    from src.server import scryfall
    from src.table.games.mtg import DECKS

    def only_pictures(address: str) -> bytes:
        assert address.startswith(scryfall.PRINTINGS), address
        return (pictures.ROOT / "secret.png").read_bytes()

    monkeypatch.setattr(pictures.scryfall, "_get", only_pictures)
    names = {card for deck in DECKS for card in deck_list(deck)}
    assert names <= set(scryfall.PINNED["cards"])
    assert client.get("/api/pic/mtg/art/Restless Cottage").status_code == 200


@pytest.mark.parametrize("path", ["card/depths/pointer.png", "mtg/elsewhere/Shock",  "card/depths/none.png", "card/..%2f..%2fsecret.png",
                                  "card/%2fetc%2fpasswd", "elsewhere/boat.png"])
def test_nothing_else_is_served(client, path):
    assert client.get(f"/api/pic/{path}").status_code == 404


def test_a_pokemon_scan_is_fetched_once_and_only_for_a_served_card(client, tmp_path, monkeypatch):
    from io import BytesIO

    from PIL import Image
    asked = []

    def scan(request, timeout):
        asked.append(request.full_url)
        body = BytesIO()
        Image.new("RGB", (734, 1024), "red").save(body, "PNG")
        body.seek(0)
        return body

    monkeypatch.setattr(pictures.urllib.request, "urlopen", scan)
    for width in (160, 320, 320):
        assert client.get(f"/api/pic/pokemon/sv3-223?w={width}").headers["content-type"] == "image/webp"
    assert asked == ["https://images.pokemontcg.io/sv3/223_hires.png"]
    for other in ("sv3-1", "..%2fsecret", "sv3-223.png"):
        assert client.get(f"/api/pic/pokemon/{other}").status_code == 404
    assert len(asked) == 1


def test_a_yugioh_picture_is_fetched_once_and_only_for_a_card_of_the_table(client, tmp_path, monkeypatch):
    from io import BytesIO

    from PIL import Image

    jpg = BytesIO()
    Image.effect_noise((624, 624), 60).convert("RGB").save(jpg, "JPEG")
    asked = []

    class Answer(BytesIO):
        pass

    def fetch(request, timeout):
        asked.append(request.full_url)
        return Answer(jpg.getvalue())

    monkeypatch.setattr(pictures.urllib.request, "urlopen", fetch)
    for _ in range(2):
        answer = client.get("/api/pic/ygo/44095762.jpg?w=320")
        assert answer.status_code == 200 and answer.headers["content-type"] == "image/webp"
    assert asked == ["https://images.ygoprodeck.com/images/cards_cropped/44095762.jpg"]
    assert client.get("/api/pic/ygo/1.jpg").status_code == 404
    assert client.get("/api/pic/ygo/..%2f..%2fsecret.png").status_code == 404
    assert len(asked) == 1


def test_no_two_cards_of_a_game_share_a_painting():
    """Kindling's Wake and Lullaby had one between them, and nobody could tell them apart in a hand (2026-12-23)."""
    shared = {}
    for game in sorted(WIKI_GAMES):
        wear = defaultdict(set)
        for card in importlib.import_module(f"src.wiki.{game}").build().cards:
            if card.art:
                wear[str(card.art)].add(card.key.name)
        assert wear, f"{game} shows no painting at all"
        shared |= {(game, art): sorted(names) for art, names in wear.items() if len(names) > 1}
    assert not shared
