"""A road over HTTP, from the first choice to its end, and what is refused on the way."""
from __future__ import annotations

from collections import Counter

import pytest
from fastapi.testclient import TestClient

from src.server.main import app
from src.server.routes import road, table
from src.table import store
from src.table.game import GAME_IDS, table_game

ROADS = [game for game in GAME_IDS if (rules := table_game(game)) and rules.way]


@pytest.fixture(scope="module")
def site():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def client(site, tmp_path, monkeypatch):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    restart()
    return site


def restart():
    road.kept.open.clear()
    table._seated.clear()


def begun(c: TestClient, game: str = "hearthstone", seed: int = 5) -> tuple[dict, str]:
    page = c.post("/api/road", json={"game": game, "deck": table_game(game).decks()[0].id, "seed": seed}).json()
    return page, f"/api/road/{page['id']}"


def meet(c: TestClient, address: str, page: dict, foe: int = 0) -> dict:
    return c.post(f"{address}/play", json={"foe": foe, "level": "regular", "at": len(page["stops"])}).json()


def end(c: TestClient, match: str, won: bool | None) -> None:
    """The match is won, lost, or it broke."""
    seat = c.portal.call(table._at, match)
    if won is None:
        seat.match.break_off()
    else:
        seat.match.concede(next(s for s in seat.match.seats if (s != seat.match.you) == won))
    c.portal.call(seat.save)


def after(c: TestClient, address: str, page: dict, won: bool | None, foe: int = 0) -> dict:
    end(c, meet(c, address, page, foe)["match"], won)
    return c.get(address).json()


def swaps(page: dict) -> list[list[str]]:
    """As many as one taking is, of cards the deck may hold once more, for the first of one's own."""
    stop, held = page["stops"][-1], Counter(card for card, _ in page["cards"])
    offer = stop["offers"][stop["matches"][-1]["foe"]]
    beaten = (offer.get("lies") or offer)["cards"]
    takes = [c for c in dict.fromkeys(beaten) if c not in held][:page["takes"]]
    return [[take, give] for take, (give, _) in zip(takes, page["cards"])]


@pytest.mark.parametrize("game", ROADS)
def test_a_road_from_the_first_choice_to_the_end_whenever_the_server_starts_anew(client, game):
    page, address = begun(client, game)
    rules = table_game(game)
    for n in range(page["matches"]):
        assert page["phase"] == "meet" and len({offer["deck"] for offer in page["stops"][-1]["offers"]} - {page["deck"]}) == 2
        for offer in page["stops"][-1]["offers"]:
            held = Counter(offer["cards"])
            assert held.total() == len(rules.way.list_of(offer["deck"])) and all(held[c] <= rules.way.most(c) for c in held)
            assert len(offer["took"]) <= n * page["takes"]
        at = meet(client, address, page, n % 2)
        assert meet(client, address, page, 0)["match"] == at["match"], "a second press deals no second match"
        match = client.portal.call(table._at, at["match"]).match
        lists = match.setup.options["lists"]
        assert sorted(lists[match.seats.index(match.you)]) == sorted(card for card, _ in page["cards"])
        end(client, at["match"], True)
        restart()
        page = client.get(address).json()
        if page["phase"] == "over":
            break
        assert page["phase"] == "take"
        take = swaps(page)
        page = client.post(f"{address}/take", json={"swaps": take, "at": n + 1}).json()
        assert client.post(f"{address}/take", json={"swaps": take, "at": n + 1}).json() == page, "a second press takes nothing more"
        assert not Counter(t for t, _ in take) - Counter(card for card, whose in page["cards"] if whose)
        restart()
        assert client.get(address).json() == page
    assert page["phase"] == "over" and page["record"] == [page["matches"], 0]


def test_only_what_lies_there_is_taken_and_only_ones_own_is_given_up(client):
    page, address = begun(client, seed=6)
    page = after(client, address, page, True, foe=1)
    stop, own = page["stops"][-1], [card for card, _ in page["cards"]]
    lying = [c for c in stop["offers"][1]["cards"] if c not in own]
    twice = next(c for c in stop["offers"][1]["cards"] if own.count(c) == page["faces"][c]["most"])
    other = next(c for c in own if c != twice)
    foreign = next(c for c in stop["offers"][0]["cards"] if c not in stop["offers"][1]["cards"])
    for bad in ([[foreign, own[0]]], [[lying[0], lying[1]]], [[c, g] for c, g in zip(lying[:4], own)], [[twice, other]], [["no_card", own[0]]]):
        assert client.post(f"{address}/take", json={"swaps": bad, "at": 1}).status_code == 409, bad
    assert client.get(address).json() == page
    assert client.post(f"{address}/play", json={"foe": 0, "at": 1}).status_code == 409, "the beaten deck lies open first"
    assert client.post(f"{address}/take", json={"swaps": [], "at": 1}).json()["phase"] == "meet", "nothing is allowed"


def test_the_second_loss_ends_it_and_a_match_that_broke_is_none(client):
    page, address = begun(client)
    offers = page["stops"][0]["offers"]
    page = after(client, address, page, None)
    assert page["phase"] == "meet" and page["record"] == [0, 0]
    page = after(client, address, page, False)
    assert page["phase"] == "meet" and page["record"] == [0, 1] and [o["deck"] for o in page["stops"][0]["offers"]] == [o["deck"] for o in offers]
    page = after(client, address, page, False, foe=1)
    assert page["phase"] == "over" and page["record"] == [0, 2]


def test_a_road_with_a_card_that_has_left_the_game_says_so(client):
    page, address = begun(client)
    path = road.kept.folder / f"{page['id']}.json"
    path.write_text(path.read_text().replace('{"id"', '{"a_field_of_another_build": 1, "id"'))
    restart()
    assert client.get(address).json() == page
    path.write_text(path.read_text().replace(page["cards"][0][0], "a_card_of_last_month"))
    restart()
    assert client.get(address).status_code == 410 and "cards have changed" in client.get(address).json()["detail"]
