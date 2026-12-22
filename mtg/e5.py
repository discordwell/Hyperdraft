import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
p='src/server/scryfall.py'
s=open(p).read()
i=s.index('_GAP_S = '); 
s=s[:i]+'''_GAP_S = 0.12       # Scryfall asks for at most ten requests a second; its picture host has no such limit
_AGAIN_S = 600.0    # after a miss, how long the same picture is not asked for again

_turn = threading.Lock()
_asked_at = 0.0
_missed: dict[tuple[str, str], float] = {}


def find(kind: str, name: str, folder: Path) -> Optional[Path]:
    """The picture's file in ``folder``, fetched if it is not there; None when there is none."""
    token, wanted = kind.startswith("token-"), kind.removeprefix("token-")
    if wanted not in VERSIONS or not _NAME.fullmatch(name):
        return None
    kept = folder / f"{hashlib.sha256(f'{kind}|{name}'.encode()).hexdigest()[:24]}.jpg"
    if kept.is_file():
        return kept
    if time.monotonic() - _missed.get((kind, name), -_AGAIN_S) < _AGAIN_S:
        return None
    try:
        picture = _get(_addresses(name, token)[VERSIONS[wanted]])
    except (urllib.error.URLError, OSError, KeyError, IndexError, ValueError) as why:
        log.warning("no picture of %s %r: %s", kind, name, why)
        _missed[kind, name] = time.monotonic()
        return None
    folder.mkdir(parents=True, exist_ok=True)
    beside = kept.with_suffix(f".{threading.get_ident()}")
    beside.write_bytes(picture)
    beside.replace(kept)
    return kept


@lru_cache(maxsize=2048)
def _addresses(name: str, token: bool) -> dict[str, str]:
    """Where each version of a card's picture lies."""
    if token:
        card = _ask("/cards/search", q=f'!"{name}" t:token', unique="art")["data"][0]
    else:
        card = _ask("/cards/named", exact=name)
    if "image_uris" in card:
        return card["image_uris"]
    return next((f for f in card["card_faces"] if f.get("name") == name), card["card_faces"][0])["image_uris"]


def _ask(path: str, **query: str) -> dict:
    global _asked_at
    with _turn:
        time.sleep(max(0.0, _asked_at + _GAP_S - time.monotonic()))
        _asked_at = time.monotonic()
    return json.loads(_get(f"{API}{path}?{urllib.parse.urlencode(query)}"))


def _get(address: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(address, headers=HEADERS), timeout=15) as answer:
        return answer.read()
'''
s=s.replace("import urllib.request\nfrom pathlib","import urllib.request\nfrom functools import lru_cache\nfrom pathlib")
open(p,'w').write(s)
edit('tests/table/test_pictures.py',('''@pytest.mark.parametrize("path", ["card/depths/pointer.png",''','''def test_magics_pictures_are_fetched_once_and_a_missing_one_is_not_asked_for_again(client, monkeypatch):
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
        assert client.get("/api/pic/mtg/art/Shock").headers["content-type"] == "image/webp"
        assert client.get("/api/pic/mtg/art/Nobody").status_code == 404
    assert len(asked) == 3, "the card, its picture, and one miss"


@pytest.mark.parametrize("path", ["card/depths/pointer.png", "mtg/elsewhere/Shock", "mtg/art/..%2fsecret","'''),
('import pytest\n','import json\nimport urllib.error\n\nimport pytest\n'))
