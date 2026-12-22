"""Pictures are served small, and only pictures: an address cannot climb out of their folders."""
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.server import pictures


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


@pytest.mark.parametrize("path", ["card/depths/pointer.png", "card/depths/none.png", "card/..%2f..%2fsecret.png",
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
