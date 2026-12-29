"""Magic as its wiki tells it (`src/wiki/mtg.py`), played: what a person reads there is so. Every section of the manual names its test here."""
from __future__ import annotations

from src.table.game import Setup
from src.table.games.mtg import MagicTable
from src.table.match import Match
from src.wiki import mtg as wiki
from tests.table.mtg_table import Hitter, Passer, after, card, do, foe_moves, labels, may, names, side, table

ELVES, SENTINEL, CUB, WALL = "Llanowar Elves", "Sentinel of the Nameless City", "Badgermole Cub", "Demon Wall"  # 1/1; 3/3 vigilance; 2/2; 3/3


def fight(you: list, foe: list, attacker: str, wants=()):
    """My attacker against theirs, who block as ``wants`` says."""
    return after({"board": you}, {"board": foe}, f"Attack them with {attacker}", "Declare the attack", bot=lambda: Passer(wants))


def may_block(attacker: str, board: list) -> set:
    match = table({"board": board}, {"board": [attacker]}, active="foe", bot=Hitter)
    return {match.board()["cards"][a.source]["name"] for a in match.legal() if a.kind == "guard"}


def dealt(first: int) -> Match:
    match = Match("rules", Setup("mtg", ("golgari_midrange_netdeck", "simic_ouroboroid_netdeck"), first, "regular", 1), MagicTable())
    foe_moves(match)
    return match


def test_the_start_as_the_wiki_tells_it():
    for first in (0, 1):
        match = dealt(first)
        assert (side(match)["life"], len(side(match)["hand"]), side(match)["library"]) == (20, 7, 53)
        assert match.board()["active"] == ("you", "foe")[first], "who begins is seen before the first hand is kept (it always said you, 2026-12-23)"
        do(match, "Keep")
        while match.board()["ask"]["kind"] != "main" or match.board()["active"] != "you":
            do(match, next(l for l in labels(match) if l.startswith(("Let", "No blocks"))))
        assert side(match)["library"] == 53 - first, "whoever begins does not draw"
    match = dealt(0)
    do(match, next(l for l in labels(match) if not l.startswith("Keep"))), do(match, "Keep")
    assert len(side(match)["hand"]) == 7 and match.board()["ask"]["kind"] == "choice", "seven new cards, and one of them goes under the library"


def test_lands_as_the_wiki_tells_it():
    match = after({"board": ["Forest", "Mountain", "Mountain"], "hand": [SENTINEL, "Swamp", "Swamp"]}, {}, "Play Swamp")
    assert not may(match, "Play Swamp"), "one land a turn"
    do(match, f"Cast {SENTINEL}")
    assert side(match)["mana"]["total"] == 1, "a green one and two others are tapped by themselves"
    assert not may(table({"board": ["Mountain"] * 3, "hand": [SENTINEL]}, {}), "Cast"), "the green sign needs green"
    assert may(table({"board": ["Mountain"] * 2, "hand": ["Spider Manifestation"]}, {}), "Cast Spider"), "{R/G}: either pays"
    match = after({"board": ["Mountain", "Swamp"], "hand": ["Hired Claw"]}, {}, "Tap Mountain")
    assert side(match)["pool"] == {"R": 1} and match.undo() is None and side(match)["pool"] == {}
    do(match, "Tap Mountain"), do(match, "Tap Swamp"), do(match, "Cast Hired Claw")
    assert side(match)["pool"] == {"B": 1}
    do(match, "End turn")
    assert side(match)["pool"] == {}, "what is left is gone"
    assert side(after({"hand": ["Breeding Pool"]}, {}, "Play Breeding Pool", "Breeding Pool: Pay 2 life"))["life"] == 18
    for lands, ready in ((3, 3), (2, 3)):
        assert side(after({"board": ["Forest"] * lands, "hand": ["Blooming Marsh"]}, {}, "Play Blooming Marsh"))["mana"]["total"] == ready
    match = after({"board": ["Mountain"] * 6 + ["Soulstone Sanctuary"], "hand": ["Lightning Strike"]}, {}, "Soulstone Sanctuary", "Cast Lightning Strike on your Soulstone Sanctuary")
    assert "Soulstone Sanctuary" in names(match, "you", "graveyard"), "a land that is a creature can be killed"


def test_a_turn_as_the_wiki_tells_it():
    match = after({"board": [("Forest", {"tapped": True}), "Forest", SENTINEL], "hand": ["Swamp", ELVES]}, {}, "Play Swamp", "Attack them with", "Declare the attack")
    assert match.board()["step"] == "main2" and not may(match, "Attack"), "one attack a turn"
    do(match, f"Cast {ELVES}"), do(match, "End turn")
    assert match.board()["active"] == "you" and len(side(match)["hand"]) == 1, "one card drawn"
    assert not any(c.get("tapped") for c in match.board()["cards"].values())
    assert after({"hand": ["Forest"] * 9}, {}, "End turn", at="main2").board()["ask"]["least"] == 2, "down to seven"


def test_the_cards_as_the_wiki_tells_it():
    match = after({"board": ["Plains", "Mountain", "Swamp"], "hand": ["Lightning Helix", "Soul-Guide Lantern"]}, {}, "Cast Soul-Guide Lantern", "Cast Lightning Helix on them")
    assert names(match, "you", "others") == ["Soul-Guide Lantern"] and names(match, "you", "graveyard") == ["Lightning Helix"]
    match = table({"board": [("Vivien Reid", {"counters": {"loyalty": 5}})]}, {"board": ["Qarsi Revenant"]})
    do(match, next(l for l in labels(match) if "Destroy target" in l))
    assert card(match, "Vivien Reid")["loyalty"] == 2 and names(match, "foe", "creatures") == [] and not may(match, "Vivien Reid"), "once in a turn"
    match = after({"board": [SENTINEL]}, {"board": [("Vivien Reid", {"counters": {"loyalty": 3}})]}, "Attack their Vivien Reid", "Declare the attack")
    assert names(match, "foe", "others") == [] and side(match, "foe")["life"] == 20
    grown = (SENTINEL, {"counters": {"+1/+1": 2}})
    match = after({"board": [grown, "Island"] + ["Forest"] * 3, "hand": ["Boomerang Basics"]}, {}, "Cast Boomerang Basics on your Sentinel", f"Cast {SENTINEL}")
    assert card(match, SENTINEL)["power"] == 3 and not may(match, "Attack them") and names(match, "you", "others") == ["Map"], "it is new, and enters again"
    match = table({"board": ["Island"] * 5, "graveyard": ["Winternight Stories", "Stock Up"]}, {})
    assert may(match, "Cast Winternight Stories") or any("Winternight" in l for l in labels(match))
    assert not any("Stock Up" in l for l in labels(match)), "only what says so is cast from the graveyard"


def test_casting_as_the_wiki_tells_it():
    theirs = {"board": ["Forest"] * 3, "hand": [SENTINEL]}
    match = table({"board": ["Island", "Mountain", "Forest"], "hand": ["Shock", ELVES, "It'll Quench Ya!", "Forest"]}, theirs, active="foe", bot=lambda: Passer(["Cast Sentinel"]))
    assert may(match, "Cast Shock") and not may(match, f"Cast {ELVES}") and not may(match, "Play"), "in answer only what is instant, and no land over a spell"
    do(match, "Cast It'll Quench Ya!")
    assert names(match, "foe", "graveyard") == [SENTINEL] and not any(s.board["foe"]["creatures"] for s in match.steps), "it never came"
    match = after({"board": [ELVES, "Mountain"], "hand": ["Shock"]}, {"board": ["Mountain"], "hand": ["Shock"]}, "Cast Shock on them", bot=lambda: Passer(["Cast Shock"]))
    assert [s.by for s in match.steps if s.kind == "resolve"] == ["foe", "you"], "the answer happens first"
    match = table({"board": ["Island"] * 2, "hand": ["Negate"]}, {"hand": ["Forest"]}, active="foe", bot=lambda: Passer(["Play Forest"]))
    assert names(match, "foe", "lands") == ["Forest"] and not any(s.board["stack"] for s in match.steps), "a land is not answered"
    match = after({"board": ["Forest", "Mountain"], "hand": [ELVES, "Shock"]}, {}, "Stop after your own spells", f"Cast {ELVES}")
    assert match.board()["stack"], "asked after one's own spells too"


def test_the_fight_as_the_wiki_tells_it():
    match = table({"board": [CUB, (ELVES, {"sick": True})]}, {"board": [ELVES]})
    assert [l for l in labels(match) if l.startswith("Attack")] == [f"Attack them with {CUB}"], "no creature is attacked, and one that just came waits"
    do(match, f"Attack them with {CUB}"), do(match, "Declare the attack")
    assert side(match, "foe")["life"] == 18 and card(match, CUB)["tapped"]
    met = fight([CUB], [CUB], CUB, [f"{CUB} blocks"])
    assert names(met, "you", "graveyard") == names(met, "foe", "graveyard") == [CUB] and side(met, "foe")["life"] == 20, "both strike at the same moment"
    hurt = fight([SENTINEL], [ELVES], SENTINEL, [f"{ELVES} blocks"])
    assert card(hurt, SENTINEL)["damage"] == 1
    do(hurt, "End turn")
    assert not card(hurt, SENTINEL).get("damage")
    match = table({"board": [ELVES, (WALL, {"tapped": True}), (CUB, {"sick": True})]}, {"board": [SENTINEL, CUB]}, active="foe", bot=Hitter)
    blocks = [a for a in match.legal() if a.kind == "guard"]
    assert {match.board()["cards"][a.source]["name"] for a in blocks} == {ELVES, CUB}, "not the tapped one, and one that just came may"
    for label in [a.label for a in blocks if a.targets == blocks[0].targets]:
        do(match, label)
    assert sorted(len(l["blockers"]) for l in match.board()["combat"]["lanes"]) == [0, 2]


# The answers of `src/wiki/magic_asks.py`.
def test_the_words_as_the_wiki_tells_them():
    bat, revenant, regent, spider, mask = "Deep-Cavern Bat", "Qarsi Revenant", "Marang River Regent", "Spider Manifestation", "Burnout Bashtronaut"
    assert may_block(regent, [SENTINEL, bat, spider]) == {bat, spider}, "flying and reach block what flies"
    match = after({"board": [SENTINEL, CUB]}, {"board": [mask]}, f"{SENTINEL} blocks", active="foe", bot=Hitter)
    assert not may(match, "Declare the blocks"), "menace takes two"
    do(match, f"{CUB} blocks")
    assert may(match, "Declare the blocks")
    poison = fight([revenant], [bat, regent, spider], revenant, [f"{regent} blocks"])
    assert names(poison, "foe", "graveyard") == [regent] and side(poison)["life"] == 23, "deathtouch kills, lifelink heals"
    hoof = after({"board": ["Forest"] * 8 + [CUB], "hand": ["Craterhoof Behemoth"]}, {"board": [ELVES]}, "Cast Craterhoof", f"Attack them with {CUB}", "Declare the attack",
                 bot=lambda: Passer([f"{ELVES} blocks"]))
    assert (side(hoof, "foe")["life"], card(hoof, CUB)["power"]) == (17, 4), "trample: four damage, one for the blocker"
    do(hoof, "End turn")
    assert card(hoof, CUB)["power"] == 2, "until end of turn"
    warded = after({"board": ["Mountain"], "hand": ["Shock"]}, {"board": ["Hexing Squelcher"]}, "Cast Shock on their Hexing Squelcher", "Hexing Squelcher: Don't pay")
    assert names(warded, "foe", "creatures") == ["Hexing Squelcher"] and names(warded, "you", "graveyard") == ["Shock"]


def test_winning_as_the_wiki_tells_it():
    for match, winner in ((after({"board": ["Mountain"], "hand": ["Shock"]}, {"life": 2}, "Cast Shock on them"), "you"),
                          (table({}, {"library": []}), "you"),   # they had to draw and could not
                          (after({"board": ["Mountain"] * 4 + ["Steam Vents"], "hand": ["Sunspine Lynx"], "life": 1}, {"life": 1, "board": ["Steam Vents"]}, "Cast Sunspine Lynx"), None)):
        assert match.ended and match.ended.winner == (winner and side(match, winner)["id"])


def test_the_signs_as_the_wiki_tells_it():
    match = table({"board": [(ELVES, {"counters": {"+1/+1": 2}}), "Mountain"], "hand": ["Shock"]}, {})
    assert (card(match, ELVES)["power"], card(match, ELVES)["toughness"], card(match, ELVES)["base"]) == (3, 3, [1, 1]), "a counter is in the numbers already"
    do(match, f"Cast Shock on your {ELVES}")
    assert (card(match, ELVES)["toughness"], card(match, ELVES)["damage"]) == (3, 2), "damage is off them"


def test_the_wiki_shows_every_card_and_names_a_test_for_what_it_tells():
    page = wiki.build()
    assert {e.proof for e in [*page.manual, *page.glossary]} <= {f"tests/table/test_mtg_rules.py::{name}" for name in globals()}
    assert {e.key.name for deck in page.decks for e in deck.cards} == {c.key.name for c in page.cards} and len(page.decks) >= 8
    assert all(c.art.startswith("mtg/art/") and (c.rules_text or c.face.stats) for c in page.cards)


def test_a_spell_gets_there_before_anybody_is_hurt():
    """2026-12-29, two filmers: a number fell, and a plate was gone, a third of a second before the bolt."""
    def struck(match) -> list:
        """For each part of a spell whom it strikes, by name, and whether all of them still stood unhurt on the board before it."""
        out = []
        for was, now in zip(match.steps, match.steps[1:]):
            for beat in (b for b in now.beats if b["kind"] == "falls"):
                cards = was.board["cards"]
                out.append(([cards[t]["name"] if t in cards else t for t in beat["targets"]], all(not cards[t].get("damage") for t in beat["targets"] if t in cards)))
        return out

    bolt = after({"board": ["Mountain"], "hand": ["Shock"]}, {"board": [ELVES]}, f"Cast Shock on their {ELVES}")
    assert struck(bolt) == [([ELVES], True)] and names(bolt, "foe", "creatures") == []
    burn = after({"board": ["Mountain"], "hand": ["Shock"]}, {}, "Cast Shock on them")
    assert struck(burn) == [([side(burn, "foe")["id"]], True)] and side(burn, "foe")["life"] == 18
    assert struck(after({"board": ["Forest"], "hand": [ELVES]}, {}, f"Cast {ELVES}")) == [], "nobody is struck by what only comes"
    sweep = after({"board": ["Plains"] * 4, "hand": ["Day of Judgment"]}, {"board": [ELVES, SENTINEL]}, "Cast Day of Judgment")
    assert [set(who) for who, _ in struck(sweep)] == [{ELVES, SENTINEL}]
    # 2026-12-29: of two gifts of one land the one that is answered as it happens turned 6/8 into 7/9 from one picture to the next.
    gifts = after({"board": ["Forest"] * 5 + ["Bristly Bill, Spine Sower", ELVES, ("Earthbender Ascension", {"counters": {"quest": 3}})], "hand": ["Forest"]}, {}, "Play Forest")
    for _ in range(2):
        do(gifts, f"Choose your {ELVES}")
    assert [who for who, _ in struck(gifts)] == [[ELVES], [ELVES]] and card(gifts, ELVES)["counters"] == {"+1/+1": 2}
    # 2026-12-29: one damage to each of three was a gash across the whole cloth, and no number stood anywhere: who is hurt and lives was not named.
    little = after({"board": ["Mountain"] * 2, "hand": ["Iroh's Demonstration"]}, {"board": [ELVES, SENTINEL]}, "Cast Iroh's Demonstration")
    assert [set(who) for who, _ in struck(little)] == [{ELVES, SENTINEL}]


def test_a_spell_that_still_asks_its_price_shows_what_it_does_in_any_case():
    """2026-12-29, a filmer: with two creatures of one's own to choose from for the counter, Requiting Hex showed no death at its target, and not that it brings life."""
    match = table({"board": ["Swamp"] * 4 + [ELVES, SENTINEL], "hand": ["Requiting Hex"]}, {"board": [ELVES]})
    paid = next(a for a in match.legal() if a.label == f"Cast Requiting Hex (blight 1) on their {ELVES}")
    then = match.preview(paid.id)["board"]
    assert (then["foe"]["creatures"], then["you"]["life"], len(match.board()["foe"]["creatures"])) == ([], 22, 1)
