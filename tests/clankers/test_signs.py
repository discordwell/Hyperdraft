"""Whatever does something carries a sign for it (`does.json` of the page), its number is the card's, and the wiki tells every sign."""
import json
import re
from pathlib import Path

import pytest

from src.ai.clankers.port import ClankersGame
from src.engine import clankers_core as C
from src.table.games.clankers import FIVES, GAME
from src.wiki import clankers as wiki
from tests.clankers.test_rules import begun, stand

PAGE = Path(__file__).parents[2] / "frontend/src/table/games/clankers"
DOES = json.loads((PAGE / "does.json").read_text(encoding="utf-8"))
AGAIN = DOES.pop("again")
SIGNS = {name: told for group in DOES.values() for name, told in group.items()}
TOLD = " ".join(p for id, _, paragraphs, *_ in wiki.MANUAL if id == "signs" for p in paragraphs)


def drawn(where: str) -> set[str]:
    """The names in one of the two tables of signs in the page."""
    table = re.search(rf"^const {where}\b.*?^}}", (PAGE / "does.tsx").read_text(encoding="utf-8"), re.M | re.S)[0]
    return set(re.findall(r"^  (\w+): [<(]", table, re.M))


def test_every_part_and_chassis_that_does_something_and_every_machine_that_runs_dry_has_one_sign():
    does = {name for name, c in C.catalog().items() if c.kind in (C.CHASSIS, *C.PARTS) and C.says(c) or "water" in c.on}
    assert set(SIGNS) == does and len(SIGNS) == sum(map(len, DOES.values()))


def test_a_chassis_that_did_it_as_it_was_built_shows_no_sign_afterwards():
    """What it says of that is of the past or of its price; whatever a robot does while it stands there is in the other list."""
    past = re.compile(r"^When you build it|^Costs|the turn you build it")
    assert set(DOES["built"]) == {name for name, c in C.catalog().items() if c.kind == C.CHASSIS and past.search(C.says(c))}


def test_the_number_of_a_sign_is_in_the_words_of_its_card():
    words = {"0": r"nothing|no mount", "2": r"2|two|doubled|twice"}
    for name, told in SIGNS.items():
        for n in re.findall(r"\d+", told):
            assert re.search(rf"\b({words.get(n, n)})\b", C.says(C.card(name))), f"{name}: {told}"


def test_every_program_that_can_be_run_again_has_its_sign():
    """Whoever runs an old program again has them all in his deck: nobody comes by a program of another."""
    decks = [d for d in C.decks().values() if any(a.price for n in d.cards for a in C.card(n).acts)]
    assert set(AGAIN) == {n for d in decks for n in d.cards if C.card(n).kind == C.PROGRAM}
    assert {told.split()[0] for told in AGAIN.values()} <= drawn("PATHS")


@pytest.mark.parametrize("ran", (0, 1, 3))
@pytest.mark.parametrize("name", sorted(AGAIN))
def test_a_program_that_can_be_run_again_says_what_that_costs_and_what_it_does(name, ran):
    """Four photographs on the wall, with neither a price nor a word of what they do (the critic, 2026-12-24)."""
    s = begun(1, "ethos", "bulwark")
    for seat in s.seats:
        seat.hand.clear()
    mine, theirs = s.seats
    s.turn, mine.compute, mine.programs = 13, 7, ran
    engine, other = stand(s, 0, "Loop Engine"), stand(s, 1, "Vault Chassis", "Riot Mortar", "Vault Bracer")
    mine.spent.append(C.new_id(s))
    s.names[mine.spent[0]] = C.card(name)
    told = GAME.board(ClankersGame(s), "p1")["cards"][mine.spent[0]]
    sign, *n = AGAIN[name].split()
    number = told.get("number_now", n and int(n[0]))
    power, held = C.power(s, 0, engine), len(mine.hand)
    s.log = []
    C.do(s, next(m for m in C.moves(s) if m[0] == "act" and m[1] == engine.id))
    if s.asks:
        C.do(s, ("pick", engine.id if name == "Reroute Power" else other.id))
    assert mine.compute == 7 - told["cost_again"]
    hits = {e["amount"] for e in s.log if e["what"] == "hit"}
    if sign == "hit":
        assert hits == {number}
    elif sign == "card":
        assert len(mine.hand) - held == number
    elif sign == "surge":
        assert C.power(s, 0, engine) - power == number
    else:
        assert not n and not hits and number == n


def test_the_page_draws_every_sign_and_no_other_but_those_of_what_lies_ahead():
    assert {told.split()[0] for told in SIGNS.values()} | {"open", "back", "end"} == drawn("PATHS")


def test_the_signs_as_the_wiki_tells_it():
    """No sign the table can draw is missing in the wiki, with a number where it has one, and none that is explained there is cut in two by a word that is."""
    told = re.findall(r"\[(\w+)( [^\]]+)?\] \S", TOLD)
    names = {name for name, _ in told}
    assert names == drawn("PATHS") | drawn("BARE")
    numbered = {t.split()[0] for t in SIGNS.values() if " " in t}
    assert numbered <= {name for name, n in told if n}
    assert not names & {word.lower() for word, *_ in wiki.WORDS}


# Swarm Surge was two rings of light; what changes a whole side now takes the whole hall, by what it says and what it costs (2026-12-24).
def test_the_programs_that_change_a_whole_side_are_known_by_what_they_say():
    from src.engine import clankers_core as core
    from src.table.games.clankers import FOR_ALL
    core.decks()
    cards = {c.name: c for d in core.decks().values() for c in map(core.card, d.cards) if c.kind == core.PROGRAM}
    assert sorted(n for n, c in cards.items() if c.cost > 1 and FOR_ALL.search(core.says(c))) == [
        "Burnout Protocol", "Joybomb", "Repair Subroutine", "Subroutine Cascade", "Swarm Surge"]


def test_the_five_that_come_forward_on_the_door_are_in_their_deck():
    """The door shows what a deck plays with: a card that left the deck must not stay there."""
    for deck in C.decks().values():
        assert deck.face == FIVES[deck.id][2]
        assert set(FIVES[deck.id]) <= {*deck.cards, deck.core}, deck.id
