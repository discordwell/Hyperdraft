"""Magic as its wiki tells it (`src/wiki/mtg.py`), played. Every section of the manual names its test here."""
from __future__ import annotations

import json
import re
from collections import Counter

import pytest

from src.ai.mtg.port import PORT
from src.cards import ALL_CARDS
from src.table.game import Setup
from src.table.games.mtg import MagicTable
from src.table.match import Match
from src.wiki import mtg as wiki
from src.wiki.checks import proof_faults
from tests.client import client_source
from tests.magic_signs import drawn, marked_as_words, told, words
from tests.table.mtg_table import Passer, do, foe_moves, labels, lay, names, table

ELVES, SENTINEL, CUB, WALL = "Llanowar Elves", "Sentinel of the Nameless City", "Badgermole Cub", "Demon Wall"  # 1/1; 3/3 vigilance; 2/2; 3/3


def side(match, who: str = "you") -> dict:
    return match.board()[who]


def card(match, name: str, nth: int = 0) -> dict:
    return [c for c in match.board()["cards"].values() if c["name"] == name][nth]


def may(match, start: str) -> bool:
    return any(l.startswith(start) for l in labels(match))


def fight(you: list, foe: list, *attackers: str, wants=(), **how):
    """My attackers against theirs, who block as ``wants`` says."""
    match = table({"board": you, **how}, {"board": foe}, bot=lambda: Passer(wants))
    for name in attackers:
        do(match, f"Attack them with {name}")
    do(match, "Declare the attack")
    return match


def dealt(first: int) -> Match:
    match = Match("rules", Setup("mtg", ("golgari_midrange_netdeck", "simic_ouroboroid_netdeck"), first, "regular", 1), MagicTable())
    foe_moves(match)
    return match


def test_the_start_as_the_wiki_tells_it():
    for first in (0, 1):
        match = dealt(first)
        assert (side(match)["life"], len(side(match)["hand"]), side(match)["library"]) == (20, 7, 53)
        do(match, "Keep")
        while match.board()["ask"]["kind"] != "main" or match.board()["active"] != "you":
            do(match, next(l for l in labels(match) if l.startswith(("Let", "No blocks"))))
        assert side(match)["library"] == 53 - first, "whoever begins does not draw"

    match = dealt(0)
    old = Counter(names(match, "you", "hand"))
    do(match, next(l for l in labels(match) if not l.startswith("Keep")))
    assert len(side(match)["hand"]) == 7 and Counter(names(match, "you", "hand")) != old
    do(match, "Keep")
    assert match.board()["ask"]["kind"] == "choice", "one card goes under the library"
    under = labels(match)[0]
    do(match, under)
    if may(match, "Done"):
        do(match, "Done")
    assert len(side(match)["hand"]) == 6 or match.board()["turn"] > 1

    for deck in wiki._lists().values():
        assert sum(deck.values()) == 60 and max(n for name, n in deck.items() if name not in wiki.BASICS) <= 4


def test_lands_as_the_wiki_tells_it():
    match = table({"board": ["Forest", "Mountain", "Mountain"], "hand": [SENTINEL, "Swamp", "Swamp", "Hired Claw"]}, {})
    do(match, "Play Swamp")
    assert not may(match, "Play Swamp"), "one land a turn"
    do(match, f"Cast {SENTINEL}")
    assert side(match)["mana"]["total"] == 1, "a green one and two others are tapped by themselves"
    assert not may(table({"board": ["Mountain"] * 3, "hand": [SENTINEL]}, {}), "Cast"), "the green sign needs green"

    match = table({"board": ["Mountain", "Swamp"], "hand": ["Hired Claw"], "library": ["Swamp"] * 9}, {"library": ["Swamp"] * 9})
    do(match, "Tap Mountain")
    assert side(match)["pool"] == {"R": 1}
    assert match.undo() is None and side(match)["pool"] == {}
    do(match, "Tap Mountain"), do(match, "Tap Swamp"), do(match, "Cast Hired Claw")
    assert side(match)["pool"] == {"B": 1}
    do(match, "End turn")
    assert side(match)["pool"] == {}, "what is left is gone"

    for colour in ("Mountain", "Forest"):
        assert may(table({"board": [colour] * 2, "hand": ["Spider Manifestation"]}, {}), "Cast Spider"), "{R/G}: either pays"

    match = table({"hand": ["Breeding Pool"]}, {})
    do(match, "Play Breeding Pool"), do(match, "Breeding Pool: Pay 2 life")
    assert side(match)["life"] == 18 and side(match)["mana"]["total"] == 1
    many = table({"board": ["Forest"] * 3, "hand": ["Blooming Marsh"]}, {})
    few = table({"board": ["Forest"] * 2, "hand": ["Blooming Marsh"]}, {})
    do(many, "Play Blooming Marsh"), do(few, "Play Blooming Marsh")
    assert (side(many)["mana"]["total"], side(few)["mana"]["total"]) == (3, 3)

    match = table({"board": ["Mountain"] * 6 + ["Soulstone Sanctuary"], "hand": ["Lightning Strike"]}, {})
    do(match, "Soulstone Sanctuary")
    assert may(match, "Tap Soulstone Sanctuary")
    do(match, "Cast Lightning Strike on your Soulstone Sanctuary")
    assert "Soulstone Sanctuary" in names(match, "you", "graveyard")


def test_no_land_is_played_over_a_spell():
    game, me, _ = lay({"board": ["Mountain"] * 2, "hand": ["Shock", "Shock", "Mountain"]}, {})
    offered = lambda: [a.label for a in PORT.legal(game, PORT.decision(game))]
    assert "Play Mountain" in offered()
    PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.label.startswith("Cast Shock")))
    assert not game.stack.is_empty() and PORT.decision(game).seat == me and "Play Mountain" not in offered()


def test_a_turn_as_the_wiki_tells_it():
    match = table({"board": [("Forest", {"tapped": True}), "Forest", SENTINEL], "hand": ["Swamp", ELVES]}, {})
    do(match, "Play Swamp"), do(match, "Attack them with"), do(match, "Declare the attack")
    assert match.board()["step"] == "main2" and not may(match, "Attack"), "one attack a turn"
    do(match, f"Cast {ELVES}")
    do(match, "End turn")
    assert match.board()["active"] == "you" and len(side(match)["hand"]) == 1, "one card drawn"
    assert not any(c.get("tapped") for c in match.board()["cards"].values())

    match = table({"hand": ["Forest"] * 9}, {}, at="main2")
    do(match, "End turn")
    assert match.board()["ask"]["least"] == 2


def test_the_cards_as_the_wiki_tells_it():
    match = table({"board": ["Plains", "Mountain", "Swamp"], "hand": ["Lightning Helix", "Soul-Guide Lantern"]}, {})
    do(match, "Cast Soul-Guide Lantern"), do(match, "Cast Lightning Helix on them")
    assert names(match, "you", "others") == ["Soul-Guide Lantern"] and names(match, "you", "graveyard") == ["Lightning Helix"]

    vivien = ("Vivien Reid", {"counters": {"loyalty": 5}})
    match = table({"board": [vivien]}, {"board": ["Qarsi Revenant"]})
    do(match, next(l for l in labels(match) if "Destroy target" in l))
    assert card(match, "Vivien Reid")["loyalty"] == 2 and names(match, "foe", "creatures") == []
    assert not may(match, "Vivien Reid"), "once in a turn"

    match = table({"board": [SENTINEL]}, {"board": [("Vivien Reid", {"counters": {"loyalty": 3}})]})
    do(match, next(l for l in labels(match) if l.startswith("Attack") and "Vivien" in l)), do(match, "Declare the attack")
    assert names(match, "foe", "others") == [] and side(match, "foe")["life"] == 20

    match = table({"board": [("Bristly Bill, Spine Sower", {"counters": {"+1/+1": 3}}), "Forest", "Forest"], "hand": ["Bristly Bill, Spine Sower"]}, {})
    do(match, "Cast Bristly Bill"), do(match, "Choose your Bristly Bill, Spine Sower (2 of 2)")
    assert card(match, "Bristly Bill, Spine Sower")["power"] == ALL_CARDS["Bristly Bill, Spine Sower"].characteristics.power, "the one you choose stays"

    grown = (SENTINEL, {"counters": {"+1/+1": 2}, "damage": 1})
    match = table({"board": [grown, "Island"] + ["Forest"] * 3, "hand": ["Boomerang Basics"]}, {})
    do(match, "Cast Boomerang Basics on your Sentinel"), do(match, f"Cast {SENTINEL}")
    again = card(match, SENTINEL)
    assert again["power"] == 3 and not again.get("counters") and not may(match, "Attack them")
    assert names(match, "you", "others") == ["Map"], "what it does when it enters, it does again"

    match = table({"board": ["Swamp"] * 8, "hand": ["Unholy Annex"]}, {})
    do(match, "Cast Unholy Annex")
    do(match, next(l for l in labels(match) if "Ritual Chamber" in l))
    assert [c["name"] for c in match.board()["cards"].values() if "Creature" in c["types"]] == ["Demon"]
    match = table({"board": ["Island"] * 6, "hand": ["Marang River Regent"]}, {})
    assert may(match, "Cast Marang River Regent") and sum("Coil and Catch" in l for l in labels(match)) == 1

    match = table({"board": ["Island"] * 5, "graveyard": ["Winternight Stories", "Stock Up"]}, {})
    assert any("Winternight Stories" in l for l in labels(match)) and not any("Stock Up" in l for l in labels(match))


def test_casting_as_the_wiki_tells_it():
    theirs = {"board": ["Forest"] * 3, "hand": [SENTINEL]}
    held = ["Shock", ELVES, "It'll Quench Ya!", "Forest"]
    match = table({"board": ["Island", "Mountain", "Forest"], "hand": held}, theirs, active="foe", bot=lambda: Passer(["Cast Sentinel"]))
    assert match.board()["ask"]["kind"] == "respond" and may(match, "Cast Shock") and not may(match, f"Cast {ELVES}") and not may(match, "Play")
    do(match, "Cast It'll Quench Ya!")
    assert names(match, "foe", "graveyard") == [SENTINEL] and not any(s.board["foe"]["creatures"] for s in match.steps), "it never came"

    first = table({"board": [ELVES, "Mountain"], "hand": ["Shock"]}, {"board": ["Mountain"], "hand": ["Shock"]},
                  bot=lambda: Passer(["Cast Shock on their Llanowar Elves", "Cast Shock"]))
    do(first, "Cast Shock on them")
    told = [(s.by, s.kind) for s in first.steps if s.kind in ("cast", "resolve")]
    assert told[:1] == [("you", "cast")] and told.index(("foe", "resolve")) < told.index(("you", "resolve")), "the answer happens first"

    gone = table({"board": [SENTINEL, "Mountain"], "hand": ["Shock"]}, {"board": ["Island", ELVES, "Swamp"], "hand": ["Requiting Hex"]},
                 bot=lambda: Passer(["Cast Requiting Hex"]))
    do(gone, "Cast Shock on their Llanowar Elves")
    assert "Shock" in names(gone, "you", "graveyard")

    match = table({"board": ["Keen-Eyed Curator", "Forest"]}, {"board": ["Mountain"] * 2, "hand": ["Lightning Strike"], "graveyard": ["Swamp"]}, active="foe",
                  bot=lambda: Passer(["Cast Lightning Strike on"]))
    do(match, "Keen-Eyed Curator on their Swamp")
    assert names(match, "you", "graveyard") == ["Keen-Eyed Curator"] and names(match, "foe", "exile") == ["Swamp"], "used in answer, and dead"

    match = table({"board": ["Island"] * 2, "hand": ["Negate"]}, {"hand": ["Forest"]}, active="foe", bot=lambda: Passer(["Play Forest"]))
    assert names(match, "foe", "lands") == ["Forest"] and not any(s.board["stack"] for s in match.steps)

    for wary in (False, True):
        match = table({"board": ["Forest", "Mountain"], "hand": [ELVES, "Shock"]}, {})
        if wary:
            do(match, "Stop after your own spells")
        do(match, f"Cast {ELVES}")
        assert bool(match.board()["stack"]) is wary, "asked after one's own spells too"


def test_the_fight_as_the_wiki_tells_it():
    match = table({"board": [CUB, (ELVES, {"sick": True})]}, {"board": [ELVES]})
    sends = [l for l in labels(match) if l.startswith("Attack")]
    assert f"Attack them with {CUB}" in sends and not any(ELVES in l for l in sends)
    do(match, f"Attack them with {CUB}"), do(match, "Declare the attack")
    struck = next(s for s in match.steps if s.kind == "damage").board
    assert struck["foe"]["life"] == 18 and [c.get("tapped") for c in struck["cards"].values() if c["name"] == CUB] == [True]

    met = fight([CUB], [CUB], CUB, wants=[f"{CUB} blocks"])
    assert names(met, "you", "graveyard") == names(met, "foe", "graveyard") == [CUB], "at the same moment"
    assert side(met, "foe")["life"] == 20

    hurt = fight([SENTINEL], [ELVES], SENTINEL, wants=[f"{ELVES} blocks"])
    struck = next(s for s in hurt.steps if s.kind == "damage").board
    assert [c["damage"] for c in struck["cards"].values() if c["name"] == SENTINEL] == [1] and names(hurt, "foe", "graveyard") == [ELVES]
    if hurt.turn_of == "you" and may(hurt, "End turn"):
        do(hurt, "End turn")
    assert not card(hurt, SENTINEL).get("damage")

    def attacked(board: list, **you):
        return table({"board": board, **you}, {"board": [SENTINEL, CUB]}, active="foe", bot=lambda: Passer(["Attack with everything", "Attack with all", "Attack"]))
    match = attacked([ELVES, (WALL, {"tapped": True}), (CUB, {"sick": True})])
    blocks = [a for a in match.legal() if a.kind == "guard"]
    assert {match.board()["cards"][a.source]["name"] for a in blocks} == {ELVES, CUB}, "not the tapped one, and one that just came may"
    ours = [a.label for a in blocks if a.targets == blocks[0].targets]
    for label in ours:
        do(match, label)
    assert [len(l["blockers"]) for l in match.board()["combat"]["lanes"]].count(2) == 1
    assert set(match.board()["combat"]["result"]) >= {"you", "foe", "dies"}

    match = table({"board": [ELVES, "Mountain"]}, {"board": [CUB, "Mountain"], "hand": ["Shock"]}, active="foe",
                  bot=lambda: Passer(["Attack", f"Cast Shock on their {ELVES}"]))
    do(match, next(a.label for a in match.legal() if a.kind == "guard"))
    do(match, next(a.label for a in match.legal() if a.kind == "block"))
    kinds = [(s.kind, s.label) for s in match.steps]
    assert side(match)["life"] == 20 and names(match, "you", "graveyard") == [ELVES], kinds


def test_one_creature_is_not_asked_to_block_menace():
    """It was laid down before the attacker, and then no block could be declared (a match on a phone, 2026-12-25)."""
    mask = "Burnout Bashtronaut"
    assert may_block(mask, [SENTINEL]) == set() and may_block(mask, [SENTINEL, CUB]) == {SENTINEL, CUB}
    match = table({"board": [SENTINEL]}, {"board": [mask]}, active="foe", bot=lambda: Passer(["Attack"]))
    assert side(match)["life"] == 19 and not any(a.kind == "block" for a in match.legal()), "it went on by itself"
    both = table({"board": [SENTINEL]}, {"board": [mask, CUB]}, active="foe", bot=lambda: Passer([f"Attack with {mask} and"]))
    blocked = {both.board()["cards"][t]["name"] for a in both.legal() if a.kind == "guard" for t in a.targets}
    assert blocked == {CUB}


def may_block(attacker: str, board: list) -> set:
    match = table({"board": board}, {"board": [attacker]}, active="foe", bot=lambda: Passer(["Attack"]))
    return {match.board()["cards"][a.source]["name"] for a in match.legal() if a.kind == "guard"}


def test_what_people_ask_of_a_fight_is_so():
    """The answers of `src/wiki/magic_asks.py`, played with the cards of these decks."""
    bat, revenant, regent, spider = "Deep-Cavern Bat", "Qarsi Revenant", "Marang River Regent", "Spider Manifestation"
    sends = [l for l in labels(table({"board": [SENTINEL]}, {"board": [CUB, ELVES]})) if l.startswith("Attack")]
    assert sends and not any(CUB in l or ELVES in l for l in sends), "no creature is attacked"

    assert may_block(regent, [SENTINEL, bat, spider]) == {bat, spider}, "flying and reach block what flies"
    assert may_block(CUB, [SENTINEL, (ELVES, {"tapped": True})]) == {SENTINEL}

    mask = "Burnout Bashtronaut"
    match = table({"board": [SENTINEL, CUB]}, {"board": [mask]}, active="foe", bot=lambda: Passer(["Attack"]))
    do(match, f"{SENTINEL} blocks")
    assert not may(match, "Declare the blocks"), "menace takes two"
    do(match, f"{CUB} blocks")
    assert may(match, "Declare the blocks")
    match = table({"board": [CUB], "hand": ["Forest", ELVES]}, {"board": [CUB]}, bot=lambda: Passer(["Attack"]))
    do(match, f"Attack them with {CUB}"), do(match, "Declare the attack")
    assert may(match, "Play Forest"), "the second main phase"
    do(match, "Play Forest"), do(match, f"Cast {ELVES}"), do(match, "End turn")
    assert {match.board()["cards"][a.source]["name"] for a in match.legal() if a.kind == "guard"} == {ELVES}, "what attacked lies tapped in their turn"
    twice = table({"board": ["Mountain"] * 2, "hand": ["Shock"] * 2}, {"board": ["Mightform Harmonizer"]})
    for left in (["Mightform Harmonizer"], []):
        do(twice, next(l for l in labels(twice) if l.startswith("Cast Shock") and "Harmonizer" in l))
        assert names(twice, "foe", "creatures") == left, "two and two are four"

    poison = fight([revenant], [bat, regent, spider], revenant, wants=[f"{regent} blocks"])
    assert names(poison, "foe", "graveyard") == [regent] and side(poison)["life"] == 23, "deathtouch kills, lifelink heals"
    hoof = table({"board": ["Forest"] * 8 + [CUB], "hand": ["Craterhoof Behemoth"]}, {"board": [ELVES]}, bot=lambda: Passer([f"{ELVES} blocks"]))
    do(hoof, "Cast Craterhoof"), do(hoof, f"Attack them with {CUB}"), do(hoof, "Declare the attack")
    assert (side(hoof, "foe")["life"], card(hoof, CUB)["power"]) == (17, 4), "four damage, one for the blocker"
    do(hoof, "End turn")
    assert card(hoof, CUB)["power"] == 2, "until end of turn"

    warp = table({"board": ["Island"] * 2, "hand": ["Quantum Riddler"]}, {})
    do(warp, next(l for l in labels(warp) if "Quantum Riddler" in l))
    assert names(warp, "you", "creatures") == ["Quantum Riddler"]
    do(warp, "End turn")
    assert names(warp, "you", "creatures") == [] and names(warp, "you", "exile") == ["Quantum Riddler"]

    warded = table({"board": ["Mountain"], "hand": ["Shock"]}, {"board": ["Hexing Squelcher"]})
    do(warded, "Cast Shock on their Hexing Squelcher")
    assert not names(warded, "foe", "graveyard"), "ward asks first"
    do(warded, "Hexing Squelcher: Don't pay")
    assert names(warded, "foe", "creatures") == ["Hexing Squelcher"] and names(warded, "you", "graveyard") == ["Shock"]


def test_winning_as_the_wiki_tells_it():
    match = table({"board": ["Mountain"], "hand": ["Shock"]}, {"life": 2})
    do(match, "Cast Shock on them")
    assert match.ended and match.ended.winner == side(match)["id"]

    match = table({"board": ["Forest"], "hand": [ELVES]}, {"library": []})
    do(match, "End turn")
    assert match.ended and match.ended.winner == side(match)["id"], "they had to draw and could not"

    match = table({"board": ["Plains", "Mountain"], "hand": ["Lightning Helix"]}, {})
    do(match, "Cast Lightning Helix on them")
    assert side(match)["life"] == 23

    both = table({"board": ["Mountain"] * 4 + ["Steam Vents"], "hand": ["Sunspine Lynx"], "life": 1}, {"life": 1, "board": ["Steam Vents"]})
    do(both, "Cast Sunspine Lynx")
    assert both.ended and both.ended.winner is None


def test_the_signs_as_the_wiki_tells_it():
    """Every sign the table can draw stands in the chapter, and no other; and what it says of the numbers is so."""
    book = wiki.build()
    printed = "\n".join((c.rules_text or "").lower() for c in book.cards).replace("’", "'")
    here = {word for word in words() if re.search(rf"\b{word}\b(?! except)", printed)}
    assert "double strike" in here and "shadow" not in here
    assert told(book) == drawn("mtg", here)
    assert not marked_as_words(book)
    does = client_source("games/mtg/Signs.tsx").split("export const DOES")[1].split("}")[0]
    assert {f"does{key.capitalize()}" for key in re.findall(r"^  (\w+):", does, re.M)} <= told(book)
    beads = re.findall(r"step: '(\w+)'[^\n]*large: true", client_source("games/mtg/Cord.tsx"))
    assert set(beads) == set(re.findall(r"bead\('(\w+)'\)", client_source("games/mtg/manual.tsx")))
    # A counter is in the numbers already, damage is off them, and one that has just come waits.
    match = table({"board": [(ELVES, {"counters": {"+1/+1": 2}}), "Mountain"], "hand": ["Shock"]}, {})
    assert (card(match, ELVES)["power"], card(match, ELVES)["toughness"], card(match, ELVES)["base"]) == (3, 3, [1, 1])
    do(match, f"Cast Shock on your {ELVES}")
    assert (card(match, ELVES)["toughness"], card(match, ELVES)["damage"]) == (3, 2)
    match = table({"board": ["Forest"], "hand": [ELVES]}, {})
    do(match, f"Cast {ELVES}")
    assert card(match, ELVES)["sick"] and not may(match, "Attack")


def test_the_words_as_the_wiki_tells_them():
    page = wiki.build()
    terms = json.loads(client_source("magic/terms.json"))
    own = {render for render in ("Tap", "Token", "Exile", "Graveyard", "Sacrifice", "Counter target spell", "+1/+1 counter", "Mana value")}
    said = {g.term: g.sentence for g in page.glossary if g.term not in own}
    assert said == {t: terms[t] for t in said}, "a word means the same on the card and in the wiki"
    assert {t for t, _ in wiki.WORDS} <= set(said), "every word of these decks stands on one of their cards"


def test_every_manual_and_glossary_entry_names_a_collected_test():
    assert proof_faults(wiki.build()) == []


def test_every_card_of_the_decks_is_there_with_its_picture():
    page = wiki.build()
    shown = {c.key.name: c for c in page.cards}
    assert {e.key.name for deck in page.decks for e in deck.cards} == set(shown) and len(page.decks) == 8
    assert all(c.art.startswith("mtg/art/") and (c.rules_text or c.face.stats) and c.group for c in page.cards)


def test_a_card_does_from_the_graveyard_what_it_says_whichever_way_it_came_there():
    """Until 2026-12-24 only a Qarsi Revenant that had died offered its renew: thrown away, milled or put there from the top of
    the library, it lay there and did nothing."""
    revenant, lands = "Qarsi Revenant", [ELVES] + ["Swamp"] * 6 + ["Mountain"] * 3 + ["Forest"] * 3

    def lies_there(match) -> bool:
        assert revenant in names(match, "you", "graveyard")
        return may(match, f"{revenant} on")

    match = table({"board": lands, "hand": ["Bitter Triumph", revenant]}, {"board": [SENTINEL]})
    do(match, "Cast Bitter Triumph"), do(match, "Bitter Triumph: discard a card"), do(match, f"Choose your {revenant}")
    assert lies_there(match), "thrown away to pay for a spell"
    match = table({"board": lands, "hand": ["Tersa Lightshatter", revenant]}, {"board": [SENTINEL]})
    do(match, "Cast Tersa Lightshatter"), do(match, f"Choose your {revenant}")
    if may(match, "Done"):
        do(match, "Done")
    assert lies_there(match), "thrown away because a card says so"
    match = table({"board": lands, "hand": [SENTINEL], "library": [revenant] * 4}, {})
    do(match, f"Cast {SENTINEL}"), do(match, f"Map on your {SENTINEL}"), do(match, f"Map: Put {revenant} into your graveyard")
    assert lies_there(match), "explored"
    match = table({"board": [*lands, "Icetill Explorer"], "hand": ["Forest"], "library": [revenant] * 4}, {"board": [SENTINEL]})
    do(match, "Play Forest")
    assert lies_there(match), "milled"
    match = table({"board": lands, "hand": ["Undercity Sewers"], "library": [revenant] * 4}, {"board": [SENTINEL]})
    do(match, "Play Undercity Sewers")
    do(match, next(l for l in labels(match) if "graveyard" in l))
    assert lies_there(match), "surveil"
