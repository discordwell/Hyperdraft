"""What would make ``scripts/table/count.py`` count wrong without anybody seeing it."""
from collections import Counter

import pytest

from scripts.table import count  # first: it says where the page's own imports lie
from src.ai.core import bench
from src.table.game import table_game
import count_page


def job(game, kind="rr", judged=False, n=0):
    decks = count.pairs(bench.load(game), table_game(game))[n]
    return count.play(bench.load(game), table_game(game), {"n": n, "kind": kind, "decks": decks, "round": n, "judged": judged}, seed=5)


@pytest.mark.parametrize("game", ["kindling", "yugioh", "scp"])
def test_asking_how_it_stands_changes_nothing_in_the_match(game):
    alone, watched = job(game), job(game, judged=True)
    assert "error" not in alone and "error" not in watched
    assert [(r["seat"], [e[:4] for e in r["moves"]]) for r in alone["rows"]] == [(r["seat"], [e[:4] for e in r["moves"]]) for r in watched["rows"]]
    assert (alone["winner"], alone["casts"]) == (watched["winner"], watched["casts"])
    assert all("eyes" in r for r in watched["rows"]) and not any("eyes" in r for r in alone["rows"])


@pytest.mark.parametrize("game", ["hearthstone", "depths", "minecraft", "finance", "clankers"])
def test_a_card_was_played_when_the_game_says_so(game):
    m = job(game, n=2)
    assert "error" not in m
    for seat in (0, 1):
        assert Counter(h[0] for h in m["held"][seat] if h[3] == "played") == Counter(m["casts"][seat])


def test_a_card_that_another_card_puts_on_the_table_was_played():  # 28 Dec: Rare Candy's Charizards were counted lost
    m = job("pokemon")  # Charizard sits first
    candy = sum(e[2] == "Rare Candy" for row in m["rows"] if row["seat"] == 0 for e in row["moves"])
    grown = [h for h in m["held"][0] if h[0] in ("Charizard ex", "Pidgeot ex", "Dusknoir") and h[3] == "played"]
    assert candy and sum(m["casts"][0].get(name, 0) for name in ("Charizard ex", "Pidgeot ex", "Dusknoir")) == len(grown) >= candy


def written(kind, winner, eyes, held=((), ()), moves=()):
    """A match of deck A in seat 0 against deck B, a turn for each pair of ``eyes`` (each side's chance as it sees it itself)."""
    rows = [{"turn": n + 1, "seat": n % 2, "moves": [[1, "play", name, 1, f"Play {name}"] for name in (moves if n == 0 else ())], "eyes": list(both)}
            for n, both in enumerate(eyes)]
    return {"n": 0, "kind": kind, "decks": ["A", "B"], "judged": True, "winner": winner, "cause": "over", "turns": len(rows), "first": 0,
            "rows": rows, "held": [list(map(list, h)) for h in held]}


def test_a_win_is_written_to_the_deck_and_the_seat_that_had_it():
    page = "\n".join(count_page.decks("x", [written("rh", 1, [(.5, .5)])] * 40))
    a, b = (next(line for line in page.splitlines() if line.startswith(f"| {deck} |")).split(" | ") for deck in "AB")
    assert a[2].startswith("0 ") and b[3].startswith("100 ")  # Regular against Hard with A, Hard against Regular with B
    assert a[1] == a[3] == "-" and b[1] == b[2] == "-"


def test_a_card_that_never_leaves_the_hand_is_the_first_of_those_nobody_plays():
    held = [("Dust", 1, None, None), ("Bread", 1, 1, "played")]
    page = list(count_page.cards("x", [written("rr", 0, [(.5, .5)] * 4, held=(held, ()))] * 40))
    first = page[page.index("|---|---|---|---|---|---|---|") + 1].split(" | ")
    assert first[0] == "| Dust (A)" and first[1] == "40" and first[2].startswith("0 ") and first[5] == "100"


def test_a_match_is_over_from_the_turn_after_which_the_winner_never_fell_back():
    m = written("rr", 1, [(.5, .5), (.05, .95), (.3, .7), (.05, .95), (.02, .98)])
    assert count_page.sealed(count_page.stands(m)) == 3
    assert count_page.sealed(count_page.stands(written("rr", 0, [(.5, .5), (.4, .6)]))) == 2  # open to the end


def test_what_a_turn_gained_is_seen_by_the_other_side_who_does_not_know_the_hand():
    m = written("rr", 0, [(.9, .8), (.6, .3)], moves=("Comet",))
    first, last = (count_page.Turn(m, at, m["rows"][at]["seat"]) for at in (0, 1))
    assert first.names == {"Comet"} and (round(first.before, 2), round(first.after, 2)) == (.2, .7)  # B gave itself 80, then 30
    assert (round(last.before, 2), last.after) == (.4, 0)  # A had given itself 60, and won
