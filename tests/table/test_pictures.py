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
