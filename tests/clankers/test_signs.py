"""Whatever does something carries a sign for it (`does.json` of the page), its number is the card's, and the wiki tells every sign."""
import json
import re
from pathlib import Path

from src.engine import clankers_core as C
from src.wiki import clankers as wiki

PAGE = Path(__file__).parents[2] / "frontend/src/table/games/clankers"
DOES = json.loads((PAGE / "does.json").read_text(encoding="utf-8"))
SIGNS = {name: told for group in DOES.values() for name, told in group.items()}
TOLD = " ".join(p for id, _, paragraphs, *_ in wiki.MANUAL if id == "signs" for p in paragraphs)


def drawn(where: str) -> set[str]:
    """The names in one of the two tables of signs in the page."""
    table = re.search(rf"^const {where}\b.*?^}}", (PAGE / "does.tsx").read_text(encoding="utf-8"), re.M | re.S)[0]
    return set(re.findall(r"^  (\w+): [<(]", table, re.M))


def test_every_part_and_chassis_that_does_something_has_one_sign():
    does = {name for name, c in C.catalog().items() if c.kind in (C.CHASSIS, *C.PARTS) and C.says(c)}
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
