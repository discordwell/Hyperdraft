import asyncio, random, json, pathlib
import httpx, pytest
from fastapi import FastAPI
from src.server.routes import table
from src.table import store
from src.table.match import Match
from src.table.game import Setup, table_game
from tests.table.test_match import GAMES

@pytest.fixture
async def site(monkeypatch, tmp_path):
    monkeypatch.setattr(store, "FOLDER", tmp_path); monkeypatch.setattr(table, "_seated", {})
    app = FastAPI(); app.include_router(table.router)
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://site", timeout=60) as b: yield b

@pytest.mark.parametrize("game", GAMES)
def test_equal_length(game):
    """does the match change hands without one more step for the page?"""
    n = hand = 0
    for seed in range(3):
        rules = table_game(game); a, b = rules.first_match(); s = rules.seat_for(a)
        at = s if s is not None else 0
        m = Match("a"*16, Setup(game, (a, b) if at == 0 else (b, a), at, "regular", seed, {}, None)); r = random.Random(seed)
        for _ in range(150):
            if m.ended: break
            was = m.now
            if m.bot_to_move: m.foe_step()
            else: m.act(r.choice([x.id for x in m.legal() if not x.disabled_reason]))
            if len(m.now.seen[m.you]) == len(was.seen[m.you]):
                n += 1; hand += m.now.mover != was.mover
    print("\nEQUAL", game, "same length:", n, "and mover changed:", hand)

async def test_older_returns_last(site, monkeypatch):
    """two saves, the older one comes back last with as many steps"""
    from dataclasses import replace
    p = (await site.post("/table", json={"game": GAMES[0], "level": "regular", "seed": 4})).json()
    s = table._seated[p["id"]]
    while s.thinking: await asyncio.sleep(.05)
    new = s.match.now; old = replace(new, mover=next(iter(s.match.bots)), moves=())
    monkeypatch.setattr(store, "save", lambda *a: old)
    await s.save()
    q = (await site.get(f"/table/{p['id']}", params={"since": p["last"]+50, "wait": 1})).json()
    print("\nOLDER LAST turn:", q["turn"], "moves:", len(q["moves"]), "really mine:", s.match.now.mover == s.match.you)

async def test_full_disk(site, monkeypatch):
    real = pathlib.Path.write_text
    def full(self, *a, **k):
        if self.suffix == ".json": self.touch(); raise OSError(28, "No space left")
        return real(self, *a, **k)
    monkeypatch.setattr(pathlib.Path, "write_text", full)
    r = await site.post("/table", json={"game": GAMES[0], "level": "regular", "seed": 4, "guest": "foe"})
    code = r.json()["guest"]["code"]
    monkeypatch.setattr(pathlib.Path, "write_text", real)
    s = table._seated[r.json()["id"]]; await s.save()
    try: print("\nCODE", r.status_code, store.match_of(code))
    except Exception as e: print("\nCODE", r.status_code, "dead for good:", repr(e))

async def test_disk_down_play_goes_on(site, monkeypatch):
    def broken(*a): raise OSError(28, "No space left")
    monkeypatch.setattr(store, "save", broken)
    p = (await site.post("/table", json={"game": GAMES[0], "level": "regular", "seed": 4})).json(); r = random.Random(1)
    for i in range(30):
        if p["over"]: break
        p = (await site.get(f"/table/{p['id']}", params={"since": p["last"], "wait": 20}) if p["turn"] == "foe" else
             await site.post(f"/table/{p['id']}/move", json={"move": r.choice([m["id"] for m in p["moves"] if not m["why_not"]]), "at": p["last"]})).json()
    print("\nDISK DOWN reached", i, p["last"], p["turn"])
