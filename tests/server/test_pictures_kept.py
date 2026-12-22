"""What a visitor can make the server keep has an end: pictures of any Magic card they name, and the names that had none."""
from src.server import scryfall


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
