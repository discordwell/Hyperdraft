"""Magic's fight at the table: what the board shows is what comes, what is offered can be done, and it ends when it is over."""
from __future__ import annotations

import pytest

from scripts.table.foretold import mtg
from src.ai.core.fork import fork
from tests.table.mtg_table import Hard, Hitter, Passer, after, card, do, labels, may, names, side, table

SENTINEL = "Sentinel of the Nameless City"


def struck(match) -> dict:
    return next(s for s in match.steps if s.kind == "damage")


# 2026-12-24: 1 fight of 661 went otherwise than shown. In 280 a land that is a creature dies and comes back, and the two life its owner
# never paid were shown gone. An attack that is then blocked was shown as it ends if nobody blocks, and says so.
def test_what_is_shown_of_a_fight_is_what_comes():
    fights = [(seed, shown, came) for seed in (1, 280) for shown, came in mtg(seed, "random") if shown.view != "attack that was blocked"]
    assert len(fights) > 10 and [(seed, shown.view, said) for seed, shown, came in fights if (said := shown.against(*came))] == []


# 2026-12-22: whatever had been picked, the forecast stayed as the rules would have divided it; and the page counted those blows twice.
def test_the_attacker_says_whom_it_strikes_first_and_sees_what_comes_of_it():
    match = after({"board": [SENTINEL]}, {"board": ["Badgermole Cub", "Llanowar Elves", "Formidable Speaker"]}, f"Attack them with {SENTINEL}", "Declare the attack", bot=Hitter)
    first = [a for a in match.legal() if a.kind == "first"]
    assert len(first) == 3
    for move in first[:2]:
        then = match.preview(move.id)["board"]
        assert move.targets[0] in then["combat"]["result"]["dies"] and then["ask"]["picked"] == list(move.targets)
    # An AI that divides its damage was told nothing: the search broke there.
    lines = match.rules.lines(match.game, match.you, "golgari_midrange_netdeck", 1.0, 1)
    assert len(lines) == 3 and all(match.rules.try_line(match.game, match.you, line, 1) is not None for line in lines)
    for name in ("Badgermole Cub", "Llanowar Elves"):
        do(match, next(l for l in labels(match) if name in l))
    assert names(match, "foe", "graveyard") == ["Badgermole Cub", "Llanowar Elves"]
    before = match.steps[match.steps.index(struck(match)) - 1].board
    assert before["combat"]["stage"] == "blocked" and not any(c.get("damage") for c in before["cards"].values()), "nobody is hurt yet"


def test_their_attack_shows_how_it_ends_while_you_place_blockers():
    match = table({"board": ["Demon Wall"]}, {"board": [SENTINEL, "Llanowar Elves"]}, active="foe", bot=Hitter)
    then = match.preview(next(a for a in match.legal() if a.kind == "guard").id)["board"]
    assert then["combat"]["result"]["you"] > match.board()["combat"]["result"]["you"]


# 2026-12-22: it stood in the fight with no toughness left, and nothing said that it would die.
def test_a_land_that_comes_back_when_it_dies_is_shown_to_die():
    match = after({"board": ["Forest"] * 3, "hand": ["Badgermole Cub"]}, {"board": [SENTINEL]}, "Cast Badgermole Cub", "Choose your Forest (3 of 3)", "Attack them with Forest",
                  "Declare the attack", bot=Hitter)
    fight = next(s.board["combat"] for s in match.steps if s.board["combat"] and any(l["blockers"] for l in s.board["combat"]["lanes"]))
    assert fight["lanes"][0]["dies"]


# Reported 2026-12-24: at 0 by a Hired Claw's damage the first strike still fell, and the second: 0, -1, -4. And the first of three
# attackers was enough, and the other two struck after it, each as if it ended the match (2026-12-23).
def test_the_match_is_over_at_the_first_0():
    match = after({"board": ["Hired Claw", "Hired Claw", "Burnout Bashtronaut"]}, {"life": 1}, "Attack with everything", "Declare the attack")
    assert [s.kind for s in match.steps[-3:]] == ["trigger", "resolve", "over"] and side(match, "foe")["life"] == 0
    match = after({"board": ["Burnout Bashtronaut", "Demon Wall"]}, {"life": 1}, "Attack them with Burnout Bashtronaut", "Declare the attack")
    assert [s.kind for s in match.steps].count("damage") == 1 and match.ended, "nor does the second blow follow the first strike"
    match = after({"board": ["Llanowar Elves", "Craterhoof Behemoth", "Badgermole Cub"]}, {"life": 6}, "Attack with everything", "Declare the attack")
    assert [[n for _, _, n in b["blows"]] for b in struck(match).beats] == [[1], [2], [5]]
    match = after({"board": ["Llanowar Elves", "Craterhoof Behemoth", "Badgermole Cub"]}, {"life": 1}, "Attack with everything", "Declare the attack")
    assert len(struck(match).beats) == 1, "nobody strikes after the blow that was enough"


# 2026-12-29, a filmer: the blow that won was struck in the same moment as two other fights, and nobody could say who had struck it.
def test_the_blow_that_ends_the_match_is_the_last_and_alone():
    match = after({"board": ["Craterhoof Behemoth", "Badgermole Cub", "Llanowar Elves"]}, {"board": ["Demon Wall"], "life": 3}, "Attack with everything", "Declare the attack", bot=Hitter)
    beats, them = struck(match).beats, side(match, "foe")["id"]
    assert match.ended and [[n for _, to, n in b["blows"] if to == them] for b in beats] == [[], [1], [2]]


def test_nobody_is_hurt_yet_when_a_side_says_it_does_not_block():
    match = after({"board": [SENTINEL]}, {"board": ["Llanowar Elves"]}, f"Attack them with {SENTINEL}", "Declare the attack")
    said = next(s for s in match.steps if s.label == "No blocks")
    assert (said.board["foe"]["life"], struck(match).board["foe"]["life"]) == (20, 17)


def attacked():
    """They attack with two, and an answer is in hand."""
    match = table({"board": ["Llanowar Elves", "Mountain", "Promising Vein", "Forest"], "hand": ["Shock"]}, {"board": ["Badgermole Cub", "Llanowar Elves"]}, active="foe", bot=Hitter)
    while match.ask() != "block":
        do(match, "Go on without")
    return match


def let_it_end(match) -> None:
    while match.board()["active"] == "foe":
        do(match, "Go on without")


# 2026-12-22: with an instant at hand every spell, ability and tap was refused, and the blocks were dropped and everything came through.
def test_whatever_is_offered_beside_the_blocks_can_be_done():
    match = attacked()
    offered = [a for a in match.legal() if not a.disabled_reason]
    assert {"cast", "act", "mana", "guard", "block"} <= {a.kind for a in offered}
    assert [m.label for m in offered if not match.rules.hand.apply(fork(match.game), m).ok] == []
    do(match, "Llanowar Elves blocks Badgermole Cub"), do(match, "Declare the blocks"), let_it_end(match)
    assert side(match)["life"] == 19 and names(match, "you", "graveyard") == ["Llanowar Elves"], "only their Elves got through"


# 2026-12-22: the dead attacker stood in its lane and could still be blocked, and a blocker placed before it stayed there.
def test_a_creature_killed_beside_the_blocks_is_out_of_the_fight():
    match = attacked()
    do(match, "Llanowar Elves blocks Badgermole Cub"), do(match, "Cast Shock on their Badgermole Cub")
    lane, = match.board()["combat"]["lanes"]
    assert lane["blockers"] == [] and not any("Badgermole Cub" in l for l in labels(match))
    do(match, "Llanowar Elves blocks Llanowar Elves"), do(match, "Declare the blocks"), let_it_end(match)
    assert side(match)["life"] == 20


# Critic, 2026-12-24: one sent and then killed by one's own Shock still attacked, and pressing it gave the turn's fight away for nothing.
def test_who_can_no_longer_attack_is_no_longer_sent():
    def sent(match) -> list[str]:
        return [match.board()["cards"][lane["attacker"]]["name"] for lane in (match.board()["combat"] or {"lanes": []})["lanes"]]
    you = {"board": ["Hired Claw", "Llanowar Elves", "Mountain"], "hand": ["Shock", "Llanowar Elves"]}
    match = after(you, {}, "Attack them with Hired Claw", "Attack them with Llanowar Elves", "Cast Shock on your Hired Claw")
    assert sent(match) == ["Llanowar Elves"] and may(match, "Declare the attack: Llanowar Elves")
    do(match, "Tap Llanowar Elves")
    assert sent(match) == [] and not may(match, "Declare the attack")
    match = after(you, {"board": [("Ral, Crackling Wit", {"counters": {"loyalty": 2}})]}, "Attack their Ral, Crackling Wit with Hired Claw", "Attack them with Llanowar Elves",
                  "Cast Shock on their Ral")
    assert sent(match) == ["Llanowar Elves"], "nor at a planeswalker that is gone"


# 2026-12-24: with one Burst Lightning in hand "Go on" was asked in the middle of the attack that had won already.
@pytest.mark.parametrize("life, asked", [(2, False), (3, True)])
def test_an_attack_that_wins_as_it_stands_goes_on_by_itself(life, asked):
    match = after({"board": ["Mountain", "Bear Cub", "Bear Cub"], "hand": ["Burst Lightning"]}, {"life": life, "board": ["Llanowar Elves"]}, "Attack with everything",
                  "Declare the attack", bot=Hitter)
    assert (match.board()["step"] == "blockers", bool(match.ended)) == (asked, not asked)


MOUNTAINS = ["Mountain"] * 2


# 2026-12-24, "asked for nothing": +1/+0 for a creature that had stayed home stopped the person's own attack.
@pytest.mark.parametrize("board, hand, asked", [(["Burnout Bashtronaut"], [], False), (["Restless Reef", "Mistrise Village"], [], False), ([], ["Shock"], True)])
def test_your_attack_waits_only_for_what_could_turn_it(board, hand, asked):
    match = after({"board": [*MOUNTAINS, "Island", "Swamp", "Bear Cub", *board], "hand": hand}, {"board": ["Bear Cub"]}, "Attack them with Bear Cub", "Declare the attack", bot=Hitter)
    assert (match.board()["step"] == "blockers") == asked


# With +1/+0 the blocker takes the Cub along; it dies to the Sentinel either way, and with two lands the Sentinel lives either way.
@pytest.mark.parametrize("comes, lands, asked", [("Bear Cub", 2, True), (SENTINEL, 2, False), (SENTINEL, 6, True)])
def test_a_block_waits_for_a_larger_creature_only_where_that_changes_the_fight(comes, lands, asked):
    match = after({"board": ["Mountain"] * lands + ["Burnout Bashtronaut"]}, {"board": [comes]}, "Go on", "Burnout Bashtronaut blocks", "Declare", active="foe", bot=Hitter)
    assert (match.board()["step"] == "blockers" and match.board()["ask"]["kind"] == "respond") == asked


# Twice in their turn, before any attack, the same +1/+0 was offered against Ouroboroid's counters.
@pytest.mark.parametrize("board, hand, asked", [(["Burnout Bashtronaut"], [], False), ([], ["Shock"], True)])
def test_their_trigger_waits_only_for_what_could_do_something_about_it(board, hand, asked):
    match = after({"board": [*MOUNTAINS, *board], "hand": hand}, {"board": ["Ouroboroid", "Llanowar Elves"]}, "Go on", active="foe")
    assert (match.board()["active"] == "foe" and [i["name"] for i in match.board()["stack"]] == ["Ouroboroid"]) == asked


# Once their combat begins Ouroboroid has done its work, dead or not: the last moment before it is asked for.
@pytest.mark.parametrize("beside, asked", [("Ouroboroid", True), ("Llanowar Elves", False)])
def test_the_last_moment_before_their_combat_is_not_passed_by(beside, asked):
    match = table({"board": MOUNTAINS, "hand": ["Lightning Strike"]}, {"board": ["Forest"] * 3 + [beside], "hand": [SENTINEL]}, active="foe", bot=lambda: Passer([f"Cast {SENTINEL}"]))
    assert (match.board()["step"] == "main1" and [i["name"] for i in match.board()["stack"]] == [SENTINEL]) == asked


# A match on a phone, 2026-12-25: one creature was laid down before an attacker with menace, and then no block could be declared.
def test_one_creature_is_not_asked_to_block_menace():
    match = table({"board": [SENTINEL]}, {"board": ["Burnout Bashtronaut"]}, active="foe", bot=Hitter)
    assert side(match)["life"] == 19 and match.board()["active"] == "you", "it went on by itself"
    match = table({"board": [SENTINEL]}, {"board": ["Burnout Bashtronaut", "Badgermole Cub"]}, active="foe", bot=Hitter)
    assert {match.board()["cards"][t]["name"] for a in match.legal() if a.kind == "guard" for t in a.targets} == {"Badgermole Cub"}


# With more ways to block than are ever listed, what the bot chose was not found, and one of the listed was made for it.
def test_a_bots_block_on_a_wide_board_is_made():
    match = after({"board": ["Grizzly Bears"] * 9}, {"board": ["Badgermole Cub"] * 9, "life": 9}, "Attack with everything", "Declare the attack", bot=Hard)
    assert not [s for s in match.steps if s.kind == "fault"] and side(match, "foe")["life"] > 0
