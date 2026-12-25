"""Magic at the table: what is asked of a person, what happens by itself, and cards that once did not do what they print."""
from __future__ import annotations

import itertools
import random
import re
from types import SimpleNamespace

import pytest

from src.ai.core.fork import fork, fork_for_seat
from src.ai.core.port import Action
from src.ai.mtg import advice
from src.ai.mtg.port import PORT
from src.cards.mtg import CARDS
from src.engine.priority import parse_optional_cost
from src.engine.steady import steady
from src.engine.types import EventType, Interceptor, InterceptorPriority, ZoneType
from src.table.game import Setup, table_game
from src.table.games._as_cast import as_cast
from src.table.games._mtg_board import SAID
from src.table.games.mtg import _by_hand
from src.table.guest import Guest, Seat
from src.table.ids import Counter, counted
from tests.client import client_source
from tests.table.mtg_table import Hard, Passer, do, foe_moves, labels, names, table


def moves(match) -> list[str]:
    """What the person may do, without the settings and the taps by hand."""
    return [l for l in labels(match) if not l.startswith(("Tap ", "Stop at", "Do not stop", "Stop after"))]


def story(match, since: int = 0) -> list[tuple]:
    return [(s.by, s.kind) for s in match.steps[since:] if s.kind != "still"]


# ---------------------------------------------------------------------------
# When you are asked
# ---------------------------------------------------------------------------

def test_your_own_spell_happens_by_itself_and_can_be_taken_back():
    match = table({"board": ["Mountain"] * 2, "hand": ["Hexing Squelcher"]}, {})
    do(match, "Cast Hexing Squelcher")
    assert names(match, "you", "creatures") == ["Hexing Squelcher"]
    assert match.board()["stack"] == [] and match.turn_of == "you"
    assert match.undo() is None
    assert names(match, "you", "hand") == ["Hexing Squelcher"]


def test_you_are_asked_when_you_could_answer_and_only_then():
    foe = {"board": ["Forest"] * 3, "hand": ["Sentinel of the Nameless City"]}
    could = table({"board": ["Island"] * 2, "hand": ["Negate", "It'll Quench Ya!"]}, foe, active="foe",
                  bot=lambda: Passer(["Cast Sentinel"]))
    assert could.board()["ask"]["kind"] == "respond"
    assert [i["name"] for i in could.board()["stack"]] == ["Sentinel of the Nameless City"]
    assert any(l.startswith("Cast It'll Quench Ya!") for l in labels(could))
    assert not any(l.startswith("Cast Negate") for l in labels(could)), "it counters no creature spell"
    could_not = table({"board": ["Island"] * 2, "hand": ["Negate"]}, foe, active="foe", bot=lambda: Passer(["Cast Sentinel"]))
    assert could_not.board()["active"] == "you", "their whole turn went by with nothing to ask"
    assert ("foe", "cast") in story(could_not)


def test_one_of_several_cards_is_chosen_by_a_click_and_let_go_by_another():
    """A card of the hand was lifted by it, as if to be played, and nothing showed what was chosen (2026-12-22)."""
    match = table({"board": ["Mountain"] * 3, "hand": ["Tersa Lightshatter", "Shock", "Nova Hellkite"]}, {})
    do(match, "Cast Tersa")
    shock = next(m for m in match.legal() if "Shock" in m.label)
    assert (shock.kind, shock.source) == ("mark", None), "the page makes a move of this kind at the click on its target"
    assert match.act(shock.id) is None
    assert match.board()["ask"]["picked"] == list(shock.targets)
    do(match, "Do not choose")
    assert match.board()["ask"]["picked"] == []


def test_your_turn_ends_when_you_say_so():
    """With the last mana spent after the fight, or nothing left to play, the other side's turn began at once and what had
    been done could not be taken back (2026-12-22)."""
    match = table({"board": ["Llanowar Elves", "Mountain"], "hand": ["Shock"]}, {})
    do(match, "Attack them with Llanowar Elves")
    do(match, "Declare the attack")
    assert match.board()["active"] == "you" and match.board()["step"] == "main2"
    do(match, "Cast Shock on them")
    assert match.board()["active"] == "you" and match.board()["step"] == "main2"
    assert match.undo() is None and names(match, "you", "hand") == ["Shock"]
    do(match, "End turn")
    assert match.board()["turn"] > 9


def test_a_land_that_asks_as_it_enters_does_not_wait_on_the_stack():
    match = table({"hand": ["Steam Vents"]}, {"board": ["Island"] * 2, "hand": ["Spell Snare"]})
    do(match, "Play Steam Vents")
    assert match.board()["stack"] == [] and match.board()["ask"]["kind"] == "choice"
    do(match, "Steam Vents: Pay 2 life")
    assert match.board()["you"]["life"] == 18
    assert match.board()["you"]["mana"]["total"] == 1


def test_damage_among_blockers_is_divided_by_the_attacker():
    match = table({"board": ["Sentinel of the Nameless City"]}, {"board": ["Badgermole Cub", "Llanowar Elves", "Formidable Speaker"]},
                  bot=lambda: Passer(["Llanowar Elves", "Badgermole Cub blocks"]))
    match.bots[match.board()["foe"]["id"]].decide = _all_block(match)
    do(match, "Attack them with Sentinel")
    do(match, "Declare the attack")
    ask = match.board()["ask"]
    assert ask["kind"] == "divide" and len(ask["options"]) == 3
    do(match, next(l for l in labels(match) if "Badgermole Cub" in l))
    do(match, next(l for l in labels(match) if "Llanowar Elves" in l))
    assert names(match, "foe", "graveyard") == ["Badgermole Cub", "Llanowar Elves"]


@pytest.mark.parametrize("life, asked", [(2, False), (3, True)])
def test_an_attack_that_wins_as_it_stands_goes_on_by_itself(life, asked):
    """With one Burst Lightning in hand, "Go on" stood beside "Not here again" in the middle of the attack that had won already (2026-12-24)."""
    match = table({"board": ["Mountain", "Badgermole Cub", "Bear Cub"], "hand": ["Burst Lightning"]}, {"life": life, "board": ["Llanowar Elves"]})
    foe = match.board()["foe"]["id"]
    match.bots[foe].decide = lambda game, d, port: next(a for a in port.legal(game, d) if a.id == "pass" or d.kind == "block" and ">" in a.id)
    do(match, "Attack with everything")
    do(match, "Declare the attack")
    assert any(s.board["combat"] and any(lane["blockers"] for lane in s.board["combat"]["lanes"]) for s in match.steps)
    assert (match.board()["step"] == "blockers", bool(match.ended)) == (asked, not asked)


MOUNTAINS = ["Mountain"] * 2


@pytest.mark.parametrize("board, hand, asked", [
    (["Bear Cub", "Burnout Bashtronaut"], [], False),       # it stays home
    (["Bear Cub", "Restless Reef", "Mistrise Village"], [], False),     # nothing it does is of use in the middle of a fight
    (["Bear Cub", "Burnout Bashtronaut"], ["Shock"], True),
])
def test_your_attack_waits_only_for_what_could_turn_it(board, hand, asked):
    """+1/+0 for a creature that had stayed home stopped the person's own attack (2026-12-24)."""
    match = table({"board": [*MOUNTAINS, "Island", "Swamp", *board], "hand": hand}, {"board": ["Bear Cub"]})
    match.bots[match.board()["foe"]["id"]].decide = _all_block(match)
    do(match, "Attack them with Bear Cub")
    do(match, "Declare the attack")
    assert (match.board()["step"] == "blockers") == asked


@pytest.mark.parametrize("comes, lands, asked", [
    ("Bear Cub", 2, True),                          # with +1/+0 it takes the Cub along
    ("Sentinel of the Nameless City", 2, False),    # it dies either way, and the Sentinel in neither
    ("Sentinel of the Nameless City", 6, True),
])
def test_a_block_waits_for_a_larger_creature_only_where_that_changes_the_fight(comes, lands, asked):
    match = table({"board": ["Mountain"] * lands + ["Burnout Bashtronaut"]}, {"board": [comes]}, active="foe",
                  bot=lambda: Passer(["Attack with"]))
    do(match, "Go on")
    do(match, "Burnout Bashtronaut blocks")
    do(match, "Declare")
    assert (match.board()["step"] == "blockers" and match.board()["ask"]["kind"] == "respond") == asked


@pytest.mark.parametrize("board, hand, asked", [
    (["Burnout Bashtronaut"], [], False), (["Restless Reef", "Island", "Swamp"], [], False), ([], ["Shock"], True),
])
def test_their_trigger_waits_only_for_what_could_do_something_about_it(board, hand, asked):
    """Twice in their turn, before any attack, the same +1/+0 was offered against Ouroboroid's counters (2026-12-24)."""
    match = table({"board": [*MOUNTAINS, *board], "hand": hand}, {"board": ["Ouroboroid", "Llanowar Elves"]}, active="foe")
    do(match, "Go on")
    assert (match.board()["active"] == "foe" and [i["name"] for i in match.board()["stack"]] == ["Ouroboroid"]) == asked


@pytest.mark.parametrize("beside, asked", [("Ouroboroid", True), ("Llanowar Elves", False)])
def test_the_last_moment_before_their_combat_is_not_passed_by(beside, asked):
    """Once their combat begins Ouroboroid has done its work, dead or not."""
    match = table({"board": MOUNTAINS, "hand": ["Lightning Strike"]}, {"board": ["Forest"] * 3 + [beside], "hand": ["Sentinel of the Nameless City"]},
                  active="foe", bot=lambda: Passer(["Cast Sentinel"]))
    assert (match.board()["step"] == "main1" and [i["name"] for i in match.board()["stack"]] == ["Sentinel of the Nameless City"]) == asked


def test_what_you_strike_first_shows_in_how_the_fight_will_end():
    """The forecast stayed as the rules would have divided it, whatever had been picked (2026-12-22)."""
    match = table({"board": ["Sunspine Lynx"]}, {"board": ["Badgermole Cub", "Bear Cub", "Hired Claw", "Llanowar Elves"]})
    match.bots[match.board()["foe"]["id"]].decide = _all_block(match)
    do(match, "Attack them with Sunspine Lynx")
    do(match, "Declare the attack")
    moves = [a for a in match.legal() if a.kind == "first"]
    assert len(moves) == 4
    for move in moves:
        assert move.source is None, "the blocker is touched, not the attacker that asks"
        then = match.preview(move.id)["board"]
        assert then["ask"]["picked"] == list(move.targets) and "next" in then["ask"]["prompt"]
        assert move.targets[0] in then["combat"]["result"]["dies"]


def test_an_ai_that_divides_its_damage_is_told_how_each_way_fares():
    """Our search broke there, and it was told nothing (2026-12-22)."""
    match = table({"board": ["Sentinel of the Nameless City"]}, {"board": ["Badgermole Cub", "Llanowar Elves", "Formidable Speaker"]})
    match.bots[match.board()["foe"]["id"]].decide = _all_block(match)
    do(match, "Attack them with Sentinel")
    do(match, "Declare the attack")
    lines = match.rules.lines(match.game, match.you, "golgari_midrange_netdeck", 1.0, 1)
    assert [line[0].kind for line in lines] == ["first"] * 3
    assert all(match.rules.try_line(match.game, match.you, line, 1) is not None for line in lines)


def _all_block(match):
    passer = Passer()

    def decide(game, d, port):
        if d.kind != "block":
            return passer.decide(game, d, port)
        return max(port.legal(game, d), key=lambda a: len(a.blocks))
    return decide


def test_the_foes_attack_shows_how_it_ends_while_you_place_blockers():
    match = table({"board": ["Demon Wall"]}, {"board": ["Sentinel of the Nameless City", "Llanowar Elves"]}, active="foe",
                  bot=lambda: Passer(["Attack you with", "Attack with"]))
    if match.board()["combat"] is None:
        return  # the other side saw no attack
    before = match.board()["combat"]["result"]
    block = next(a for a in match.legal() if a.kind == "guard")
    after = match.preview(block.id)["board"]["combat"]["result"]
    assert after["you"] > before["you"]


def test_a_land_that_comes_back_when_it_dies_is_shown_to_die():
    """A land made a creature stood in the fight with no toughness left, and nothing said that it would die (2026-12-22)."""
    match = table({"board": ["Forest"] * 3, "hand": ["Badgermole Cub"]}, {"board": ["Sentinel of the Nameless City"]})
    match.bots[match.board()["foe"]["id"]].decide = _all_block(match)
    do(match, "Cast Badgermole Cub")
    do(match, "Choose your Forest (3 of 3)")
    do(match, "Attack them with Forest")
    do(match, "Declare the attack")
    fight = next(s.board["combat"] for s in match.steps if s.board["combat"] and any(l["blockers"] for l in s.board["combat"]["lanes"]))
    assert fight["lanes"][0]["dies"]


def test_what_is_shown_of_a_fight_is_what_comes():
    """Each attack nobody blocked and each block of some matches, as it was shown and as it went. In 280 a land that was a
    creature dies and comes back, and the two life its owner never paid were shown gone (2026-12-24)."""
    from scripts.table.foretold import mtg
    fights, wrong = 0, []
    for seed in (*range(1, 13), 280):
        for shown, came in mtg(seed, "random"):
            if shown.view != "attack that was blocked":    # shown as it ends if nobody blocks, and said so
                fights += 1
                wrong += [(seed, shown.view, said)] if (said := shown.against(*came)) else []
    assert fights > 50 and wrong == []


@pytest.mark.parametrize("holder, taken", [("Deep-Cavern Bat", "hand"), ("Seam Rip", "board")])
def test_a_card_they_hold_in_exile_says_who_holds_it(holder, taken):
    """Their Bat took a card, and in the pile it read like any other (2026-12-24)."""
    lands = ["Swamp", "Swamp", "Plains"]
    match = table({"board": lands, "hand": [holder]}, {taken: ["Llanowar Elves"]})
    do(match, f"Cast {holder}")
    if match.board()["ask"]["kind"] != "main":
        do(match, next(l for l in labels(match) if "Llanowar Elves" in l))
    assert names(match, "foe", "exile") == ["Llanowar Elves"]
    assert next(c for c in match.board()["cards"].values() if c["name"] == "Llanowar Elves")["held_by"] == holder


def test_combat_damage_tells_each_attackers_blows_and_what_strikes_back():
    match = table({"board": ["Sentinel of the Nameless City", "Llanowar Elves"]}, {"board": ["Demon Wall"]})
    do(match, "Attack with everything")
    do(match, "Declare the attack")
    damage = next(s for s in match.steps if s.kind == "damage")
    assert [len(b["blows"]) for b in damage.beats] == [1, 1]
    assert sum(n for b in damage.beats for _, _, n in b["blows"]) == 20 - damage.board["foe"]["life"]


def test_nobody_strikes_a_dead_player_one_by_one():
    """The first of three attackers was enough, and the other two struck after it, each as if it ended the match (2026-12-23)."""
    match = table({"board": ["Llanowar Elves", "Craterhoof Behemoth", "Badgermole Cub"]}, {"life": 6, "board": ["Forest"]})
    do(match, "Attack with everything")
    do(match, "Declare the attack")
    damage = next(s for s in match.steps if s.kind == "damage")
    assert damage.board["foe"]["life"] <= 0 and [[n for _, _, n in b["blows"]] for b in damage.beats] == [[1], [5, 2]]


def test_the_match_is_over_at_the_first_0():
    """Reported 2026-12-24: at 0 by a Hired Claw's damage the first strike still fell, and the second: 0, -1, -4."""
    match = table({"board": ["Hired Claw", "Hired Claw", "Burnout Bashtronaut"]}, {"life": 1})
    do(match, "Attack with everything")
    do(match, "Declare the attack")
    assert match.ended.winner == match.board()["you"]["id"]
    assert [s.kind for s in match.steps[-3:]] == ["trigger", "resolve", "over"] and match.board()["foe"]["life"] == 0
    # And between the first strike and the rest.
    match = table({"board": ["Burnout Bashtronaut", "Demon Wall"]}, {"life": 1})
    do(match, "Attack them with Burnout Bashtronaut")
    do(match, "Declare the attack")
    assert [s.kind for s in match.steps].count("damage") == 1 and match.board()["foe"]["life"] <= 0 and match.ended


def test_nobody_is_hurt_yet_when_you_have_said_whom_it_strikes_first():
    """The page counted those blows twice (2026-12-22)."""
    match = table({"board": ["Sentinel of the Nameless City"]}, {"board": ["Badgermole Cub", "Llanowar Elves", "Formidable Speaker"]})
    match.bots[match.board()["foe"]["id"]].decide = _all_block(match)
    do(match, "Attack them with Sentinel")
    do(match, "Declare the attack")
    while (first := next((a for a in match.legal() if a.kind == "first"), None)) is not None:
        assert match.act(first.id) is None
    at = next(i for i, s in enumerate(match.steps) if s.kind == "damage")
    before = match.steps[at - 1].board
    assert before["combat"]["stage"] == "blocked" and not any(c.get("damage") for c in before["cards"].values())


def test_nobody_is_hurt_yet_when_a_side_says_it_does_not_block():
    match = table({"board": ["Sentinel of the Nameless City"]}, {"board": ["Llanowar Elves"]})
    do(match, "Attack them with Sentinel")
    do(match, "Declare the attack")
    said = next(s for s in match.steps if s.label == "No blocks")
    assert said.board["foe"]["life"] == 20 and len(said.board["combat"]["lanes"]) == 1
    assert next(s for s in match.steps if s.kind == "damage").board["foe"]["life"] == 17


class _Hitter(Passer):
    """Attacks with everything it has."""

    def decide(self, game, d, port):
        return max(port.legal(game, d), key=lambda a: len(a.attackers)) if d.kind == "attack" else super().decide(game, d, port)


def _attacked_with_an_answer_in_hand():
    match = table({"board": ["Llanowar Elves", "Mountain", "Promising Vein", "Forest"], "hand": ["Shock"]},
                  {"board": ["Badgermole Cub", "Llanowar Elves"]}, active="foe", bot=_Hitter)
    while match.ask() != "block":
        do(match, "Go on without")
    return match


def test_whatever_is_offered_beside_the_blocks_can_be_done():
    """With an instant or an ability at hand as they attacked, every spell, ability and tap was refused (2026-12-22)."""
    match = _attacked_with_an_answer_in_hand()
    offered = [a for a in match.legal() if not a.disabled_reason]
    assert {"cast", "act", "mana", "guard", "block"} <= {a.kind for a in offered}
    for move in offered:
        result = match.rules.hand.apply(fork(match.game), move)
        assert result.ok, f"{move.label}: {result.reason}"
    do(match, "Cast Shock on their Badgermole Cub")
    assert names(match, "foe", "graveyard") == ["Badgermole Cub"] and match.ask() == "block"


def _sent(match) -> list[str]:
    board = match.board()
    return sorted(board["cards"][lane["attacker"]]["name"] for lane in (board["combat"] or {"lanes": []})["lanes"])


def test_who_can_no_longer_attack_is_no_longer_sent():
    """A creature sent and then killed by one's own Shock stood in the attack: the button still said Attack, and pressing it
    gave the turn's fight away for nothing (tutorial-mtg, 2026-12-24)."""
    match = table({"board": ["Hired Claw", "Llanowar Elves", "Mountain"], "hand": ["Shock", "Llanowar Elves"]}, {})
    without = {a.kind for a in match.legal()}
    do(match, "Attack them with Hired Claw")
    do(match, "Attack them with Llanowar Elves")
    do(match, "Cast Shock on your Hired Claw")
    assert _sent(match) == ["Llanowar Elves"] and "Declare the attack: Llanowar Elves" in labels(match)
    do(match, "Tap Llanowar Elves")
    assert _sent(match) == [] and {a.kind for a in match.legal()} <= without
    assert not any(a.kind in ("attack", "home") for a in match.legal())


def test_nobody_is_sent_at_a_planeswalker_that_is_gone():
    match = table({"board": ["Hired Claw", "Llanowar Elves", "Mountain"], "hand": ["Shock"]},
                  {"board": [("Ral, Crackling Wit", {"counters": {"loyalty": 2}})]})
    do(match, "Attack their Ral, Crackling Wit with Hired Claw")
    do(match, "Attack them with Llanowar Elves")
    do(match, "Cast Shock on their Ral")
    assert _sent(match) == ["Llanowar Elves"] and "Declare the attack: Llanowar Elves" in labels(match)


def test_a_creature_killed_beside_the_blocks_is_out_of_the_fight():
    """The dead attacker stood in its lane and could still be blocked, and a blocker placed before it stayed there (2026-12-22)."""
    match = _attacked_with_an_answer_in_hand()
    do(match, "Llanowar Elves blocks Badgermole Cub")
    do(match, "Cast Shock on their Badgermole Cub")
    fight = match.board()["combat"]
    assert [match.board()["cards"][lane["attacker"]]["name"] for lane in fight["lanes"]] == ["Llanowar Elves"]
    assert fight["lanes"][0]["blockers"] == [] and not any("Badgermole Cub" in a.label for a in match.legal())
    do(match, "Llanowar Elves blocks Llanowar Elves")
    do(match, "Declare the blocks")
    while match.board()["active"] == "foe":
        do(match, "Go on without")
    assert match.board()["you"]["life"] == 20


def test_blocks_declared_with_an_answer_in_hand_are_made():
    """They were dropped, and everything came through."""
    match = _attacked_with_an_answer_in_hand()
    do(match, "Llanowar Elves blocks Badgermole Cub")
    do(match, "Declare the blocks")
    while match.board()["active"] == "foe":
        do(match, "Go on without")
    assert match.board()["you"]["life"] == 19, "only the Elves got through"
    assert names(match, "you", "graveyard") == ["Llanowar Elves"]


# ---------------------------------------------------------------------------
# Cards that do what they print
# ---------------------------------------------------------------------------

def test_restless_lands_become_creatures_and_attack():
    match = table({"board": ["Overgrown Tomb"] * 4 + ["Restless Cottage"]}, {"graveyard": ["Shock"]})
    for start in ("Restless Cottage", "Attack them with Restless Cottage", "Declare the attack", "Choose their Shock"):
        do(match, start)
    assert match.board()["foe"]["life"] == 16
    assert names(match, "foe", "exile") == ["Shock"] and names(match, "you", "others") == ["Food"]

    match = table({"board": ["Watery Grave"] * 4 + ["Restless Reef"]}, {})
    for start in ("Restless Reef", "Attack them with Restless Reef", "Declare the attack", "Choose them"):
        do(match, start)
    assert match.board()["foe"]["life"] == 16 and len(names(match, "foe", "graveyard")) == 4

    match = table({"board": ["Hallowed Fountain"] * 3 + ["Restless Anchorage"]}, {"board": ["Sentinel of the Nameless City"]})
    for start in ("Restless Anchorage", "Attack them with Restless Anchorage", "Declare the attack"):
        do(match, start)
    assert match.board()["foe"]["life"] == 18 and names(match, "you", "others") == ["Map"]


def test_the_tokens_every_set_makes_do_what_such_a_token_does():
    """Sentinel's Map and Cottage's Food came as blank artifacts."""
    match = table({"board": ["Forest"] * 4, "hand": ["Sentinel of the Nameless City"], "library": ["Swamp"] * 9}, {})
    do(match, "Cast Sentinel")
    do(match, "Map")
    assert names(match, "you", "hand") == ["Swamp"] and not names(match, "you", "others")

    match = table({"board": ["Overgrown Tomb"] * 6 + ["Restless Cottage"]}, {})
    for start in ("Restless Cottage", "Attack them with Restless Cottage", "Declare the attack", "Food"):
        do(match, start)
    assert match.board()["you"]["life"] == 23 and not names(match, "you", "others")


def test_a_card_that_exploring_turned_up_cannot_be_forgotten():
    """A Map read the top card of the library, and the move could be taken back."""
    match = table({"board": ["Forest"] * 4, "hand": ["Sentinel of the Nameless City"], "library": ["Shock"] * 9}, {})
    do(match, "Cast Sentinel")
    assert match.undo_refusal is None
    do(match, "Map")
    assert "Map: Leave Shock on top" in [a.label for a in match.legal()] and match.undo_refusal is not None


def test_mistrise_village_shields_a_spell_while_an_ability_waits():
    """The spell its ability shields stopped the match when a triggered ability was waiting too."""
    match = table({"board": ["Hallowed Fountain"] * 8 + ["Mistrise Village", "Artist's Talent"],
                   "hand": ["Consult the Star Charts"] * 2}, {})
    for start in ("Stop after your own spells", "Cast Consult", "Mistrise Village: ", "Let Mistrise Village's", "Cast Consult"):
        do(match, start)
    assert not match.faults and any(step.kind == "resolve" and step.label.startswith("Consult the Star Charts") for step in match.steps)


def test_soulstone_sanctuary_stays_a_creature_of_every_type():
    match = table({"board": ["Mountain"] * 4 + ["Soulstone Sanctuary", "Hired Claw"]}, {})
    for start in ("Soulstone Sanctuary", "Attack them with Soulstone Sanctuary", "Declare the attack"):
        do(match, start)
    assert match.board()["foe"]["life"] == 16, "3 from the land and 1 from Hired Claw, which sees a Lizard attack"
    assert match.board()["active"] == "you" and "Soulstone Sanctuary" in names(match, "you", "creatures")


@pytest.mark.parametrize("spell", ["Day of Judgment", "Deadly Cover-Up", "Ultima", "Requiting Hex", "Harvester of Misery"])
def test_a_land_that_is_a_creature_counts_as_one(spell):
    """These once read what the card is printed as, so a land that had become a creature lived through all of them."""
    lands = ["Plains", "Swamp"] * 5
    match = table({"board": [*lands, "Soulstone Sanctuary", ("Llanowar Elves", {"counters": {"+1/+1": 5}})], "hand": [spell]}, {})
    do(match, "Soulstone Sanctuary")
    do(match, next(l for l in labels(match) if l.startswith(f"Cast {spell}") and "Elves" not in l))
    sanctuary = [c for c in match.board()["cards"].values() if c["name"] == "Soulstone Sanctuary"]
    assert "Soulstone Sanctuary" not in names(match, "you", "creatures") or sanctuary[0]["toughness"] == 1


def test_ouroboroid_makes_your_animated_lands_grow_too():
    match = table({"board": ["Forest"] * 4 + ["Soulstone Sanctuary", "Ouroboroid"]}, {"board": ["Llanowar Elves"]})
    for start in ("Soulstone Sanctuary", "Attack them with Soulstone Sanctuary", "Declare the attack"):
        do(match, start)
    assert match.board()["ask"]["kind"] == "attack", "they have grown since: the attack is asked again"
    do(match, "Declare the attack")
    assert match.board()["foe"]["life"] == 16


def test_demolition_field_gives_each_player_a_basic_land():
    match = table({"board": ["Mountain"] * 2 + ["Demolition Field"], "library": ["Plains", "Swamp"] * 3},
                  {"board": ["Steam Vents"], "library": ["Island"] * 3}, bot=lambda: Passer(["Choose a card"]))
    do(match, "Demolition Field on their Steam Vents")
    do(match, "Choose your Plains")
    assert names(match, "you", "lands") == ["Mountain", "Mountain", "Plains"]
    assert names(match, "foe", "lands") == ["Island"]


def test_a_search_with_one_kind_to_find_takes_it():
    """Reported 2026-12-24: a library with only Forests to fetch still opened, four times in a match."""
    you = {"board": ["Escape Tunnel", "Sazh's Chocobo"], "library": ["Forest", "Shock"] * 4}
    match = table(you, {})
    do(match, "Escape Tunnel: Search")
    assert names(match, "you", "lands") == ["Forest"] and match.board()["ask"]["options"] == []
    assert [s.label for s in match.steps[2:]] == [
        "Escape Tunnel's ability: your Forest comes into play", "Sazh's Chocobo's ability goes off",
        "Sazh's Chocobo's ability: a +1/+1 counter on your Sazh's Chocobo"], "what it found is told once, by what it did"
    match = table(you | {"library": ["Forest", "Swamp"] * 4}, {})
    do(match, "Escape Tunnel: Search")
    assert {"Choose your Forest in the library", "Choose your Swamp in the library", "Take none"} <= set(moves(match))


def test_a_creature_nobody_cast_is_held_up_before_it_stands_there():
    """Reported 2026-12-24 (match 8e8c1b66505942d8): the Craterhoof that Nature's Rhythm found stood in the back row 0.6 s later and
    had made all of them 11/11, and nobody had seen its card. One that is cast has been read as a spell."""
    forest, comes = {"board": ["Forest"] * 11 + ["Llanowar Elves"], "hand": ["Nature's Rhythm"], "library": ["Craterhoof Behemoth", "Shock"] * 3}, []
    match = table({}, forest, active="foe", bot=lambda: Passer(["Cast Nature's Rhythm with X = 8", "Choose a card"]))
    for step in match.steps:
        comes += [(step.kind, step.board["cards"][b["shows"]]["name"], b["shows"] in step.board["foe"]["creatures"]) for b in step.beats if b["kind"] == "comes"]
    assert comes == [("choose", "Craterhoof Behemoth", True)]
    assert [s.kind for s in match.steps[4:6]] == ["trigger", "resolve"], "what it does as it comes is told after it"
    mine = table({"board": ["Forest"] * 6, "hand": ["Nature's Rhythm", "Llanowar Elves"], "library": ["Badgermole Cub", "Llanowar Elves"] * 3}, {})
    do(mine, "Cast Llanowar Elves")
    assert not any(s.beats for s in mine.steps)
    do(mine, "Cast Nature's Rhythm with X = 2")
    do(mine, "Choose your Badgermole Cub")
    assert [b["kind"] for s in mine.steps for b in s.beats] == ["comes"]


def test_each_part_of_a_spell_of_several_is_a_step_of_its_own():
    """Reported 2026-12-24: five things in 0.9 s (Jeskai Revelation). Only the first step has words, and they say it all."""
    you = {"board": ["Island"] * 5 + ["Mountain", "Plains"], "hand": ["Jeskai Revelation"], "library": ["Negate"] * 9}
    foe = {"board": ["Llanowar Elves", "Grizzly Bears"]}
    match = table(you, foe)
    do(match, "Cast Jeskai Revelation on their Grizzly Bears and their Llanowar Elves")
    steps = match.steps[2:]
    assert [(s.kind, bool(s.label), len(s.beats)) for s in steps] == [("resolve", True, 0), ("part", False, 1), ("part", False, 1), ("part", False, 1)]
    came = [[len(s.board["foe"]["creatures"]), len(s.board["you"]["creatures"]), s.board["you"]["hand_size"], s.board["you"]["life"]] for s in steps]
    assert came == [[0, 0, 0, 20], [0, 2, 0, 20], [0, 2, 2, 20], [0, 2, 2, 24]], "what it is aimed at, two Monks, two cards, 4 life"
    assert all(s.board["cards"][i]["name"] == "Jeskai Revelation" for s in steps for i in s.board["you"]["graveyard"])
    assert [len(s.board["foe"]["graveyard"]) for s in steps] == [1] * 4, "whom it kills falls as it is struck"
    assert steps[-1].board == match.board() | {"ask": steps[-1].board["ask"]}
    match = table(you, foe | {"life": 4})
    do(match, "Cast Jeskai Revelation on their Grizzly Bears and them")
    assert [s.kind for s in match.steps[2:]] == ["resolve", "over"], "nothing goes on after the blow that wins"
    match = table({"board": ["Plains", "Mountain"], "hand": ["Lightning Helix"]}, foe)
    do(match, "Cast Lightning Helix on their Grizzly Bears")
    assert [s.kind for s in match.steps[2:]] == ["resolve"], "two parts are one moment"


def test_a_question_says_which_card_it_is_about():
    """Reported 2026-12-24: the box asked where Promising Vein goes, and showed the Greenshell."""
    match = table({"board": ["Forest"] * 6, "hand": ["Fecund Greenshell"], "library": ["Promising Vein"] * 8}, {})
    do(match, "Cast Fecund Greenshell")
    board = match.board()
    assert board["cards"][board["ask"]["about"]]["name"] == "Promising Vein"


def test_accumulate_wisdom_lets_you_choose():
    match = table({"board": ["Island"] * 2, "hand": ["Accumulate Wisdom"], "library": ["Forest", "Shock", "Plains", "Swamp"]}, {})
    do(match, "Cast Accumulate Wisdom")
    do(match, "Choose your Plains")
    assert names(match, "you", "hand") == ["Plains"]


def test_ultima_ends_the_turn():
    match = table({"board": ["Plains"] * 5, "hand": ["Ultima"] + ["Plains"] * 8}, {"board": ["Llanowar Elves"]})
    do(match, "Cast Ultima")
    assert match.board()["step"] == "cleanup" and match.board()["ask"]["kind"] == "choice", "down to seven cards"
    assert names(match, "you", "exile") == ["Ultima"] and names(match, "foe", "graveyard") == ["Llanowar Elves"]


def test_monument_to_endurance_waits_on_the_stack():
    match = table({"board": ["Mountain"] * 3 + ["Monument to Endurance"], "hand": ["Tersa Lightshatter", "Shock"]}, {})
    for start in ("Cast Tersa", "Choose your Shock"):
        do(match, start)
    assert story(match)[-2:] == [("you", "trigger"), ("you", "resolve")], "Monument, after Tersa's own"
    do(match, "Monument to Endurance: Each opponent loses 3 life")
    assert match.board()["foe"]["life"] == 17


def test_what_triggers_as_you_discard_to_seven_happens_in_that_turn():
    match = table({"board": ["Monument to Endurance"], "hand": ["Shock"] + ["Mountain"] * 7}, {}, at="main2")
    for start in ("End turn", "Choose your Shock"):
        do(match, start)
    assert (match.board()["active"], match.board()["step"]) == ("you", "cleanup")
    do(match, "Monument to Endurance: Each opponent loses 3 life")
    assert match.board()["foe"]["life"] == 17 and match.board()["turn"] > 9, "and then the turn passed"


def test_ugins_exile_waits_on_the_stack_above_him():
    match = table({"board": ["Mountain"] * 7, "hand": ["Ugin, Eye of the Storms"]},
                  {"board": ["Llanowar Elves"]})
    do(match, "Cast Ugin")
    since = len(match.steps)
    do(match, "Choose their Llanowar Elves")
    assert [s.kind for s in match.steps[since:]] == ["choose", "trigger", "resolve", "resolve"]
    assert names(match, "foe", "exile") == ["Llanowar Elves"] and names(match, "you", "others") == ["Ugin, Eye of the Storms"]


def test_badgermole_cub_makes_the_land_you_choose_a_creature():
    match = table({"board": ["Forest", "Island"], "hand": ["Badgermole Cub"]}, {})
    do(match, "Cast Badgermole Cub")
    assert story(match)[-2:] == [("you", "trigger"), ("you", "resolve")]
    do(match, "Choose your Island")
    board = match.board()
    island = next(c for c in board["cards"].values() if c["name"] == "Island")
    assert (island["power"], island["toughness"]) == (1, 1) and "haste" in island["keywords"]
    assert "Island" in names(match, "you", "creatures")


def test_an_effect_that_trips_is_skipped_and_the_player_is_told_which_card(monkeypatch):
    """The move stands, the game goes on, and a step names the card. In a test the same card raises."""
    match = table({"board": ["Mountain"] * 2 + ["Llanowar Elves"], "hand": ["Hexing Squelcher"]}, {})
    state = match.game.state
    elves = next(o for o in state.objects.values() if o.name == "Llanowar Elves")
    state.interceptors["broken"] = Interceptor(
        id="broken", source=elves.id, controller=match.you, priority=InterceptorPriority.REACT, duration="forever",
        filter=lambda event, state: event.type == EventType.CAST, handler=lambda event, state: 1 / 0)
    with pytest.raises(ZeroDivisionError):
        do(match, "Cast Hexing Squelcher")
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")
    do(match, "Cast Hexing Squelcher")
    told = [s for s in match.steps if s.kind == "fault"]
    assert len(told) == 1 and "Llanowar Elves" in told[0].label and "ZeroDivisionError" in match.faults[0]["trace"]
    assert "Hexing Squelcher" in names(match, "you", "creatures")


def test_cards_exiled_face_down_are_a_number_and_a_preview_keeps_them_so():
    """A copy dealt anew put other cards there, face up: the preview told what lay in exile."""
    match = table({"board": ["Swamp"] * 6, "hand": ["Doomsday Excruciator", "Duress"], "library": ["Swamp"] * 9},
                  {"hand": ["Shock"], "library": ["Shock", "Mountain"] * 6})
    do(match, "Cast Doomsday Excruciator")
    for side, n in (("you", 3), ("foe", 6)):
        assert match.board()[side]["exile_face_down"] == n and not match.board()[side]["exile"]
    shown = match.preview("go:end")["board"]
    assert not shown["foe"]["exile"]


def test_badgermole_cub_pays_with_the_mana_it_adds():
    match = table({"board": ["Forest"] * 3 + ["Spider Manifestation", "Llanowar Elves"] + ["Badgermole Cub"] * 2,
                   "hand": ["Nature's Rhythm"]}, {})
    assert match.board()["you"]["mana"]["total"] == 9
    assert "Cast Nature's Rhythm with X = 7" in labels(match)
    do(match, "Cast Nature's Rhythm with X = 7")
    you = match.board()["you"]
    assert (you["mana"]["total"], you["pool"]) == (3, {})   # a spell of mana value 9 has untapped the Spider Manifestation


def test_a_land_too_many_is_not_tapped():
    """One Llanowar Elves pays for two beside a Badgermole Cub: the land stays for the next card."""
    match = table({"board": ["Forest", "Llanowar Elves", "Badgermole Cub"], "hand": ["Bear Cub", "Llanowar Elves"]}, {})
    do(match, "Cast Bear Cub")
    assert "Cast Llanowar Elves" in labels(match)


def test_a_creature_tapped_for_what_another_adds_still_gives_its_own_mana():
    match = table({"board": ["Forest", "Swamp", "Swamp"], "hand": ["Badgermole Cub", "Llanowar Elves"]}, {})
    do(match, "Cast Badgermole Cub")
    board = match.board()
    awake = next(i for i, land in enumerate(board["you"]["lands"]) if not board["cards"][land].get("tapped"))
    do(match, f"Choose your Swamp ({awake} of 2)")
    do(match, "Cast Llanowar Elves")
    assert names(match, "you", "creatures") == ["Badgermole Cub", "Llanowar Elves", "Swamp"]
    assert match.board()["you"]["pool"] == {"B": 1}, "the {G} the Cub adds paid for the Elves, and the Swamp's own {B} is left"


def test_a_copy_made_while_the_moves_are_listed_does_not_take_the_answers_along():
    """What was worked out for one listing stayed in a match that was copied meanwhile: spells could be cast there
    without the mana from then on, and the match could not be loaded again."""
    game = table({"board": ["Forest"], "hand": ["Llanowar Elves"]}, {}).game

    def may_cast(game) -> bool:
        return any(a.label.startswith("Cast Llanowar Elves") for a in PORT.legal(game, PORT.decision(game)))

    with steady(game.state):
        assert may_cast(game)
        copy = fork(game)
        next(o for o in copy.state.objects.values() if o.name == "Forest" and o.zone == ZoneType.BATTLEFIELD).state.tapped = True
        assert may_cast(game) and not may_cast(copy)


def test_a_card_you_may_cast_from_the_top_of_your_library_lies_there_to_be_seen():
    match = table({"board": ["Island", "Mountain", "Mountain", "Johann, Apprentice Sorcerer"], "library": ["Shock", "Island"]}, {})
    shock = next(m for m in match.legal() if m.label.startswith("Cast Shock (from the top of your library)"))
    assert match.board()["you"]["top"] == [shock.source] and match.board()["cards"][shock.source]["name"] == "Shock"
    do(match, "Cast Shock (from the top of your library) on them")
    assert match.board()["foe"]["life"] == 18
    assert names(match, "you", "top") == ["Island"]


def test_the_board_says_how_fast_a_side_is_and_how_far_a_class_or_a_room_has_come():
    match = table({"board": ["Mountain"] * 6 + ["Artist's Talent"], "hand": ["Burnout Bashtronaut", "Shock"]}, {})
    assert match.board()["you"]["speed"] == 0
    do(match, "Cast Burnout Bashtronaut")
    assert match.board()["you"]["speed"] == 1
    do(match, "Cast Shock on them")
    assert match.board()["you"]["speed"] == 2
    do(match, "Artist's Talent: {2}{R}: Level 2")
    assert [c.get("level") for c in match.board()["cards"].values() if c["name"] == "Artist's Talent"] == [2]


def test_every_word_of_a_creature_has_its_sign():
    """Burnout Bashtronaut at full speed struck twice, and no sign said so: the board called it "double_strike"."""
    match = table({"board": ["Burnout Bashtronaut"]}, {})
    match.game.state.players[match.game.state.active_player].speed = 4
    bashtronaut, = (c for c in match.board()["cards"].values() if c["name"] == "Burnout Bashtronaut")
    assert {"double strike", "menace"} <= set(bashtronaut["keywords"])
    signs = set(re.findall(r"""^  (?:'([^']+)'|"([^"]+)"|(\w+)): 'M""", client_source("magic/signs.tsx"), re.M))
    drawn = {word for found in signs for word in found if word}
    assert set(SAID.values()) - drawn == {"flash", "hexproof"}, "flash is of no use on the table, and no card of the decks gives hexproof"


def test_a_copy_of_a_card_has_the_cards_picture():
    match = table({"board": ["Island"] * 4 + ["Llanowar Elves"], "hand": ["Three Steps Ahead"]}, {})
    do(match, "Cast Three Steps Ahead on your Llanowar Elves")
    arts = [c["art"] for c in match.board()["cards"].values() if c["name"].startswith("Llanowar Elves")]
    assert len(arts) == 2 and len(set(arts)) == 1


def test_a_rooms_second_door_opens_once():
    """It could be paid for again and again, a 6/6 Demon each time (seen in a match of Jeskai against Golgari)."""
    match = table({"board": ["Unholy Annex"] + ["Swamp"] * 10}, {})
    door = next(l for l in labels(match) if "Ritual Chamber" in l)
    do(match, door)
    assert names(match, "you", "creatures") == ["Demon"] and not any("Unlock Ritual Chamber" in l for l in labels(match))


def test_a_room_is_cast_as_either_door():
    """Unholy Annex could not be cast from the hand as Ritual Chamber for {3}{B}{B} (2026-12-22)."""
    match = table({"board": ["Swamp"] * 8, "hand": ["Unholy Annex"], "library": ["Swamp"] * 9}, {})
    do(match, "Cast Ritual Chamber")
    assert names(match, "you", "creatures") == ["Demon"] and names(match, "you", "others") == ["Ritual Chamber"]
    assert not any("Unlock Ritual Chamber" in l for l in labels(match))
    do(match, "Ritual Chamber: {2}{B}: Unlock Unholy Annex")
    assert names(match, "you", "others") == ["Unholy Annex // Ritual Chamber"]
    do(match, "End turn")
    assert names(match, "you", "hand") == ["Swamp"] * 2 and match.board()["you"]["life"] == 22 and match.board()["foe"]["life"] == 18


@pytest.mark.parametrize("door, end", [("Unholy Annex", (2, 18)), ("Ritual Chamber", (1, 20))])
def test_only_the_open_door_of_a_room_does_something(door, end):
    match = table({"board": ["Swamp"] * 5, "hand": ["Unholy Annex"], "library": ["Swamp"] * 9}, {})
    do(match, f"Cast {door}")
    do(match, "End turn")
    side = match.board()["you"]
    assert (len(side["hand"]), side["life"]) == end


def test_a_door_opens_before_anybody_can_answer():
    """Unlocking waited on the stack: with the room gone in answer to it, no Demon came."""
    match = table({"board": ["Unholy Annex"] + ["Swamp"] * 5}, {"board": ["Plains"] * 2, "hand": ["Get Lost"]}, bot=lambda: Passer(["Cast Get Lost"]))
    do(match, "Unholy Annex: {3}{B}{B}: Unlock Ritual Chamber")
    assert names(match, "you", "creatures") == ["Demon"]


@pytest.mark.parametrize("door, stopped", [("Unholy Annex", False), ("Ritual Chamber", True)])
def test_a_rooms_mana_value_is_that_of_its_door(door, stopped):
    """Disdainful Stroke counters a spell with mana value 4 or more."""
    match = table({"board": ["Swamp"] * 5, "hand": ["Unholy Annex"]}, {"board": ["Island"] * 2, "hand": ["Disdainful Stroke"]},
                  bot=lambda: Passer(["Cast Disdainful Stroke"]))
    do(match, f"Cast {door}")
    assert (names(match, "you", "graveyard") == ["Unholy Annex"]) is stopped


def test_a_bot_opens_the_door_the_turn_asks_for():
    """Nothing on its side against a 5/4 and at eight life, the Demon; a turn earlier it has mana for the Annex alone."""
    side = {"board": ["Swamp"] * 5, "hand": ["Unholy Annex"], "life": 8, "library": ["Swamp"] * 30}
    match = table({"library": ["Forest"] * 30, "board": ["Forest"] * 4 + ["Harvester of Misery"]}, side, bot=Hard, active="foe")
    assert "Demon" in names(match, "foe", "creatures")


def test_a_bots_block_on_a_wide_board_is_made():
    """With more ways to block than are ever listed, what the bot chose was not found and one of the listed was made for it."""
    match = table({"board": ["Grizzly Bears"] * 9, "library": ["Forest"] * 30}, {"board": ["Badgermole Cub"] * 9, "life": 9, "library": ["Forest"] * 30},
                  bot=Hard)
    do(match, "Attack with everything")
    do(match, "Declare the attack")
    assert not [s for s in match.steps if s.kind == "fault"] and match.board()["foe"]["life"] > 0


def test_a_token_that_leaves_the_battlefield_is_gone():
    """Returned to a hand, a Demon stayed there as a card."""
    match = table({"board": ["Unholy Annex", "Island"] + ["Swamp"] * 5, "hand": ["Boomerang Basics"]}, {})
    do(match, next(l for l in labels(match) if "Ritual Chamber" in l))
    do(match, "Cast Boomerang Basics on your Demon")
    assert not names(match, "you", "creatures") and "Demon" not in names(match, "you", "hand")
    assert names(match, "you", "graveyard") == ["Boomerang Basics"]


def test_a_choice_is_told_once_with_the_cards_it_took():
    """"Choose Llanowar Elves: Llanowar Elves into your hand" stood twice in the record, each name in it again."""
    match = table({"board": ["Forest"] * 6, "hand": ["Nature's Rhythm"], "library": ["Llanowar Elves", "Badgermole Cub"] + ["Forest"] * 9}, {})
    do(match, "Cast Nature's Rhythm with X = 2")
    since = len(match.steps)
    do(match, "Choose your Llanowar Elves")
    told = [s.label for s in match.steps[since:] if "Llanowar Elves" in s.label]
    assert len(told) == 1 and told[0].count("Llanowar Elves") == 1, told


def test_what_is_chosen_in_their_turn_is_told_in_that_turn():
    """A choice after which the turn went on carried the board of where it all ended: the record went to the next turn and back, and told an exile twice."""
    match = table({"board": ["Island", "Plains", "Island"], "hand": ["Aang's Iceberg"]}, {"board": ["Badgermole Cub", "Llanowar Elves"]},
                  active="foe", bot=lambda: Passer(["Attack with"]))
    do(match, "Cast Aang's Iceberg")
    do(match, "Choose their Badgermole Cub")
    turns = [s.board["turn"] for s in match.steps]
    assert turns == sorted(turns) and turns[-1] > turns[0]
    there = [any(s.board["cards"][i]["name"] == "Badgermole Cub" for i in s.board["foe"]["creatures"]) for s in match.steps]
    assert "exiled" in match.steps[there.index(False)].label, "it is gone from the board where the record says so, and not before"


def test_a_warped_card_says_what_it_was_paid_and_that_it_leaves():
    """Warp said nowhere that the creature leaves at end of turn, nor what it cost."""
    match = table({"board": ["Mountain"] * 3, "hand": ["Nova Hellkite"]}, {})
    dragon = match.board()["you"]["hand"][0]
    assert match.board()["cards"][dragon]["also"] == [{"how": "warp", "cost": "{2}{R}"}]
    do(match, "Cast Nova Hellkite")
    assert names(match, "you", "creatures") == ["Nova Hellkite"] and match.board()["cards"][match.board()["you"]["creatures"][0]]["warped"] == "{2}{R}"
    do(match, "End turn")
    assert names(match, "you", "creatures") == [] and names(match, "you", "exile") == ["Nova Hellkite"]


def test_the_second_way_to_cast_a_card_has_a_place_beside_it():
    """Held over the table, a card that could be warped or cast whole showed neither what it taps nor where it will stand (2026-12-24)."""
    def ways(lands, card):
        match = table({"board": lands, "hand": [card]}, {})
        return {m.label.partition(card)[2]: m.placement for m in match.legal() if m.source in match.board()["you"]["hand"]}
    assert ways(["Forest"] * 6, "Mightform Harmonizer") == {"": None, " (warp {2}{G})": "use:warp"}
    assert ways(["Forest"] * 3, "Mightform Harmonizer") == {" (warp {2}{G})": None}, "the one way there is goes on the table"
    assert set(ways(["Island"] * 5, "Consult the Star Charts").values()) == {None, "use:kicker"}
    assert set(ways(["Mountain"] * 6, "Burst Lightning").values()) == {None}, "what is aimed is asked where it is let go"


def test_a_spell_with_modes_does_what_was_chosen_though_the_other_side_could_answer():
    """Between the cast and what comes of it lay a step for the other side, and every step is a copy of the game: there the
    spell no longer knew its card, and Iroh's Demonstration did nothing at all."""
    match = table({"hand": ["Iroh's Demonstration"], "board": ["Mountain"] * 2},
                  {"hand": ["Shock"], "board": ["Mountain", "Quantum Riddler"]})
    do(match, next(label for label in labels(match) if label.startswith("Cast Iroh's Demonstration") and "Quantum Riddler" in label))
    riddler = next(o for o in match.now.game.state.objects.values() if o.name == "Quantum Riddler")
    assert riddler.state.damage == 4


def test_a_drawn_card_can_do_what_it_does_from_the_hand():
    """Nobody could cast Coil and Catch, or discard Harvester of Misery, unless the card had been returned to the hand: a card
    that was drawn could not do it (2026-12-22)."""
    match = table({"board": ["Island"] * 4 + ["Swamp"] * 3, "hand": ["Stock Up"], "library": ["Marang River Regent", "Harvester of Misery"] * 5},
                  {"board": ["Grizzly Bears"]})
    do(match, "Cast Stock Up")
    for start in ("Choose Marang River Regent", "Choose Harvester of Misery", "Done"):
        do(match, start)
    assert names(match, "you", "hand") == ["Harvester of Misery", "Marang River Regent"]
    assert any("Coil and Catch" in l for l in labels(match))
    assert any(l.startswith("Harvester of Misery") for l in labels(match))


def test_a_card_found_in_the_library_comes_with_all_it_does():
    """Ugin, taken with Stock Up, came into play without loyalty and died; a Hellkite found that way and warped did no damage
    (2026-12-22)."""
    match = table({"board": ["Island"] * 10, "hand": ["Stock Up"], "library": ["Ugin, Eye of the Storms"] + ["Island"] * 9}, {})
    for start in ("Cast Stock Up", "Choose Ugin", "Choose Island", "Done", "Cast Ugin"):
        do(match, start)
    assert next(c for c in match.board()["cards"].values() if c["name"].startswith("Ugin"))["loyalty"] == 7


def test_a_warped_creature_cast_again_from_exile_enters_as_it_did():
    match = table({"board": ["Mountain"] * 5, "hand": ["Nova Hellkite"]}, {"board": ["Demon Wall"], "library": ["Island"] * 20})
    do(match, "Cast Nova Hellkite (warp")
    do(match, "Choose their Demon Wall")
    do(match, "End turn")
    while match.board()["active"] == "foe":
        do(match, "Go on" if "Go on without doing anything" in labels(match) else "No blocks")
    do(match, "Cast Nova Hellkite")
    do(match, "Choose their Demon Wall")
    assert next(c for c in match.board()["cards"].values() if c["name"] == "Demon Wall")["damage"] == 1


def test_a_class_that_comes_back_begins_at_its_first_level():
    match = table({"board": ["Island"] * 11, "hand": ["Stormchaser's Talent", "Boomerang Basics"]}, {})
    for start in ("Cast Stormchaser's Talent", "Stormchaser's Talent: {3}{U}", "Cast Boomerang Basics on your Stormchaser's Talent",
                  "Cast Stormchaser's Talent", "Stormchaser's Talent: {3}{U}", "Choose your Boomerang Basics in the graveyard"):
        do(match, start)
    assert names(match, "you", "hand") == ["Boomerang Basics", "Mountain"]


def test_ward_is_asked_for_an_ability_that_goes_off():
    """Seam Rip took Hexing Squelcher without the 2 life: what an entering card aims at was chosen as it happened (2026-12-22)."""
    seam_rip = {"board": ["Plains"], "hand": ["Seam Rip"]}
    for answer, exiled, life in (("Pay 2 life", ["Hexing Squelcher"], 18), ("Don't pay", [], 20)):
        match = table(seam_rip, {"board": ["Hexing Squelcher"]})
        do(match, "Cast Seam Rip")
        do(match, "Choose their Hexing Squelcher")
        assert match.board()["ask"]["prompt"] == "Pay 2 life? Otherwise Seam Rip's ability is countered"
        do(match, f"Hexing Squelcher: {answer}")
        assert (names(match, "foe", "exile"), match.board()["you"]["life"]) == (exiled, life)
    assert match.steps[-1].label == "Hexing Squelcher: the ability of your Seam Rip countered"


def test_what_an_entering_card_aims_at_is_seen_before_it_happens():
    match = table({"board": ["Mountain", "Demon Wall", "Hired Claw"], "hand": ["Shock"]}, {"board": ["Mountain"] * 5, "hand": ["Nova Hellkite"]},
                  bot=lambda: Passer(["Cast Nova Hellkite", "Choose your Hired Claw"]))
    do(match, "End turn")
    aimed = next(item for s in match.steps for item in s.board["stack"] if item["kind"] == "trigger")
    assert [match.board()["cards"][t]["name"] for t in aimed["targets"]] == ["Hired Claw"]


def _waits(cast: str, land: str = "Mountain", foe=("Bear Cub",), **mine) -> tuple[dict, dict, dict]:
    """(what waits on the stack, its card, the board after it) of a spell cast with six lands of one kind and more."""
    match = table({"board": [land] * 6 + ["Forest"], **mine}, {"board": list(foe)})
    since = len(match.steps)
    do(match, cast)
    board = next(s.board for s in match.steps[since:] if s.kind == "cast")
    return board["stack"][0], board["cards"][board["stack"][0]["card"]], match.board()


def test_a_spell_on_the_stack_says_all_that_was_chosen_as_it_was_cast():
    """Reported 2026-12-24: the X of a Nature's Rhythm that waited for an answer stood nowhere; nor did a kicker."""
    item, card, _ = _waits("Cast Nature's Rhythm with X = 2", "Forest", hand=["Nature's Rhythm"], library=["Bear Cub", "Forest"])
    assert (item["x"], card["cost"], card["printed"]) == (2, "{2}{G}{G}", "{X}{G}{G}")
    assert "mana value 2 or less" in card["text"] and "mana value 2 or less" in item["text"]
    for name in ("Burst Lightning", "Firebending Lesson"):
        for how, cost in (("", "{R}"), (" (kicker {4})", "{4}{R}")):
            item, card, after = _waits(f"Cast {name}{how} on their Rune-Scarred Demon", hand=[name], foe=["Rune-Scarred Demon"])
            hurt = next(c for c in after["cards"].values() if c["name"] == "Rune-Scarred Demon")["damage"]
            assert (card["cost"], re.search(r"deals (\d+) damage", item["text"])[1]) == (cost, str(hurt)), name + how
            assert item["text"] == card["text"] and "kick" not in card["text"].lower()
    item, card, _ = _waits("Cast Three Steps Ahead: Draw two", "Island", hand=["Three Steps Ahead"])
    assert (card["cost"], card["text"]) == ("{2}{U}", "Draw two cards, then discard a card.")


def test_no_card_on_the_stack_leaves_open_what_was_chosen_as_it_was_cast():
    offers = [c for c in CARDS.values() if parse_optional_cost(c.text) is not None]
    assert {"Burst Lightning", "Requiting Hex", "Analyze the Pollen", "Deadly Cover-Up"} <= {c.name for c in offers}
    for card in offers:
        paid, not_paid = (as_cast(card.text, None, was) for was in (True, False))
        assert paid != not_paid and not re.search(r"[Kk]ick|\bif (evidence|this spell)|you may pay|instead", paid + not_paid, re.I), card.name
    for card in CARDS.values():
        if "{X}" in (card.mana_cost or ""):
            assert not re.search(r"(?<!\{)\bX\b", as_cast(card.text, 3)), card.name


def test_one_attack_with_two_lizards_goes_off_once_for_each_claw():
    match = table({"board": ["Hired Claw", "Hired Claw"]}, {})
    do(match, "Attack with everything")
    since = len(match.steps)
    do(match, "Declare the attack")
    assert sum(step.label == "Hired Claw's ability goes off" for step in match.steps[since:]) == 2
    assert match.board()["foe"]["life"] == 16


def test_coil_and_catch_is_a_spell():
    """It was an ability: nothing could counter it and no "whenever you cast" saw it (2026-12-22)."""
    mine = {"board": ["Island"] * 4 + ["Artist's Talent"], "hand": ["Marang River Regent", "Shock"], "library": ["Island"] * 9}
    coil = "Marang River Regent: Coil and Catch"
    match = table(mine, {})
    do(match, coil)
    assert [(i["name"], i["kind"]) for i in match.board()["stack"]] == [("Coil and Catch", "spell")]
    do(match, "Artist's Talent: Don't discard")
    do(match, "Choose your Shock")
    assert names(match, "you", "hand") == ["Island"] * 3 and names(match, "you", "graveyard") == ["Shock"]
    assert match.board()["you"]["library"] == 7
    match = table(mine, {"board": ["Plains", "Island"], "hand": ["No More Lies"]}, bot=lambda: Passer(["Cast No More Lies on"]))
    do(match, coil)
    do(match, "Artist's Talent: Don't discard")
    assert names(match, "you", "exile") == ["Marang River Regent"] and names(match, "you", "hand") == ["Shock"]
    assert next(c for c in match.board()["cards"].values() if c["name"] == "Marang River Regent")["power"] == 6


def test_a_spell_cast_from_exile_can_be_kicked():
    match = table({"board": ["Mountain"] * 6 + ["Tersa Lightshatter"], "hand": ["Mountain"], "graveyard": ["Burst Lightning"] * 7}, {})
    do(match, "Attack them with Tersa Lightshatter")
    do(match, "Declare the attack")
    while match.board()["ask"]["kind"] != "main":
        do(match, "Go on")
    do(match, "Cast Burst Lightning (from exile, kicker {4}) on them")
    assert match.board()["foe"]["life"] == 13


def test_the_log_says_what_a_spell_did_and_not_what_was_prevented():
    match = table({"board": ["Mountain", "Plains"], "hand": ["Lightning Helix"]}, {"board": ["Sunspine Lynx"]})
    do(match, "Cast Lightning Helix on them")
    assert match.steps[-1].label == "Lightning Helix: 3 damage to them"
    match = table({"board": ["Mountain"] * 2, "hand": ["Sear"]}, {"board": [("Vivien Reid", {"counters": {"loyalty": 5}})]})
    do(match, "Cast Sear on their Vivien Reid")
    assert match.steps[-1].label == "Sear: 4 damage to their Vivien Reid"
    match = table({"board": ["Mistrise Village", "Island", "Mountain"], "hand": ["Shock"]}, {"board": ["Plains", "Island"], "hand": ["No More Lies"]},
                  bot=lambda: Passer(["Cast No More Lies on"]))
    do(match, "Mistrise Village")
    do(match, "Cast Shock on them")
    assert [step.label for step in match.steps[-2:]] == ["No More Lies happens", "Shock: 2 damage to them"]
    match = table({"board": ["Island"] * 3 + ["Plains", "Hired Claw"], "hand": ["Three Steps Ahead"]}, {})
    do(match, "Cast Three Steps Ahead on your Hired Claw")
    assert match.steps[-1].label == "Three Steps Ahead: you make Hired Claw"


def test_a_spell_whose_targets_are_all_gone_does_nothing_at_all():
    """Lightning Helix still gave three life, Jeskai Revelation its cards, its Monks and its life (as-printed, 2026-12-22)."""
    match = table({"board": ["Mountain", "Plains"], "hand": ["Lightning Helix"]}, {"board": ["Mountain", "Hired Claw"], "hand": ["Shock"]},
                  bot=lambda: Passer(["Cast Shock on their Hired Claw"]))
    do(match, "Cast Lightning Helix on their Hired Claw")
    assert match.steps[-1].label == "Lightning Helix: nothing left to aim at"
    assert match.board()["you"]["life"] == 20


def test_of_two_legends_with_one_name_the_player_keeps_the_one_they_choose():
    """The newest stayed, unasked: a second Gran-Gran sent the one that could have attacked to the graveyard (as-printed, 2026-12-22)."""
    match = table({"board": ["Island", "Gran-Gran"], "hand": ["Gran-Gran"]}, {})
    ready = match.board()["you"]["creatures"]
    do(match, "Cast Gran-Gran")
    assert match.board()["ask"]["prompt"] == "You may have only one Gran-Gran: choose which stays"
    do(match, "Choose your Gran-Gran (1 of 2)")
    assert match.board()["you"]["creatures"] == ready and "Attack them with Gran-Gran" in labels(match)


def test_the_unagi_counts_the_cards_drawn_before_it_came():
    """It counted from its own arrival: flashed in after their draw, the next card they drew was their first (as-printed, 2026-12-22)."""
    match = table({"board": ["Island"] * 5, "hand": ["The Unagi of Kyoshi Island"]}, {"board": ["Island"] * 5, "hand": ["Quantum Riddler"]},
                  active="foe", at="draw", bot=lambda: Passer(["Cast Quantum Riddler"]))
    do(match, "Cast The Unagi of Kyoshi Island")
    assert len(names(match, "you", "hand")) == 3, "its two, and the one of your own next turn"
    said = next(s.board["stack"][0]["text"] for s in match.steps if s.kind == "trigger" and s.label.startswith("The Unagi"))
    assert said.startswith("Whenever an opponent draws their second card"), "it was told as ward"


def test_tersas_attack_goes_off_with_seven_cards_in_the_graveyard():
    """With fewer the ability went off all the same, and did nothing (as-printed, 2026-12-22)."""
    def told(buried):
        match = table({"board": ["Mountain", ("Tersa Lightshatter", {})], "graveyard": ["Shock"] * buried}, {})
        do(match, "Attack them with Tersa Lightshatter"), do(match, "Declare the attack")
        return [s.label for s in match.steps if s.kind == "trigger"]
    assert (told(6), told(7)) == ([], ["Tersa Lightshatter's ability goes off"])


def test_a_land_that_is_a_creature_can_be_copied():
    match = table({"board": ["Island"] * 7 + ["Plains", "Restless Anchorage"], "hand": ["Three Steps Ahead"]}, {})
    do(match, "Restless Anchorage: {1}{W}{U}")
    do(match, "Cast Three Steps Ahead on your Restless Anchorage")
    assert names(match, "you", "lands").count("Restless Anchorage") == 1 and names(match, "you", "creatures") == ["Restless Anchorage"]


def test_what_jeskai_revelation_returns_takes_no_damage_in_the_hand():
    match = table({"board": ["Island", "Mountain", "Plains"] * 3, "hand": ["Jeskai Revelation"]}, {"board": ["Demon Wall"]})
    do(match, "Cast Jeskai Revelation on their Demon Wall")
    held = [o for o in match.game.state.objects.values() if o.name == "Demon Wall"]
    assert [(o.zone.name, o.state.damage) for o in held] == [("HAND", 0)]


# ---------------------------------------------------------------------------
# A visiting AI's seat
# ---------------------------------------------------------------------------

def chair(you: dict, foe: dict, **how) -> Seat:
    return Seat(table(you, foe, guest=True, **how), Guest("BCDF-2345"))


def test_a_guests_line_goes_on_when_they_only_let_it_happen():
    """It stopped after every spell that they could have answered: "your turn ended before ..." (2026-12-22)."""
    armed = {"board": ["Island"] * 2, "hand": ["It'll Quench Ya!"], "life": 9}
    seat = chair({"board": ["Mountain", "Mountain", "Hired Claw"], "hand": ["Shock", "Burst Lightning"]}, armed)
    line = ["Cast Shock on them", "Cast Burst Lightning on them", "End turn"]
    played, stopped = seat.make(line)
    assert (played, stopped, seat.rest) == (line[:1], None, line[1:])
    foe_moves(seat.match)
    played, stopped = seat.answered()
    assert (played, stopped, seat.rest) == (line[1:2], None, line[2:])
    foe_moves(seat.match)
    assert seat.answered() == (["End turn"], None)
    assert seat.match.board(seat=seat.seat)["foe"]["life"] == 5


def test_a_guests_line_waits_when_they_answer_it():
    seat = chair({"board": ["Mountain"], "hand": ["Shock"]}, {"board": ["Island"] * 2, "hand": ["It'll Quench Ya!"]},
                 bot=lambda: Passer(["Cast It'll Quench Ya!"]))
    seat.make(["Cast Shock on them", "End turn"])
    foe_moves(seat.match)
    played, stopped = seat.answered()
    assert played == [] and "they answered" in stopped and seat.mine


def test_a_guest_is_told_whole_turns_that_differ():
    """Its lines ended before the attack, and at a block or an opening hand there was one and nothing to compare (2026-12-22)."""
    rules = table_game("mtg")

    def offered(match) -> list[tuple[str, ...]]:
        lines = rules.lines(match.game, match.guest, "mono_red_netdeck", 1.0, 1)
        assert all(rules.play_line(fork(match.game), match.guest, line) for line in lines)
        return [tuple(a.id.split(":")[0] for a in line) for line in lines]

    turn = offered(table({"board": ["Mountain"] * 2 + ["Hired Claw"], "hand": ["Hexing Squelcher"]}, {}, guest=True))
    assert turn[0][-1] == "go" and {"send", "cast"} <= set(turn[0]), "Hard's own turn with its attack, to its end"
    assert any("send" not in line for line in turn) and any("cast" not in line for line in turn)
    block = offered(table({"board": ["Hexing Squelcher"]}, {"board": ["Hired Claw"]}, guest=True, active="foe",
                          bot=lambda: Passer(["Attack"])))
    assert sorted(block) == [("go",), ("guard", "go")]
    hand = table_game("mtg").deal(Setup("mtg", ("mono_red_netdeck",) * 2, None, "hard", 1, guest=0))
    assert len(rules.lines(hand.game, hand.seats[0], "mono_red_netdeck", 1.0, 1)) == 2


def test_a_seat_that_can_only_end_its_turn_has_nothing_to_think_about():
    """The settings of the table and the lands tapped by hand counted as moves, and its search was asked about nothing."""
    seat = chair({"board": ["Mountain"], "library": ["Nova Hellkite"] * 9}, {}, at="main2")
    assert len([m for m in seat.match.legal(seat.seat) if not m.disabled_reason]) > 2
    assert not seat.worth_thinking()


def test_a_guest_is_not_asked_only_to_end_its_turn_after_a_look():
    """"That turned something up: look again", and "End turn" was all it could do: 21 calls of 644 (2026-12-22)."""
    seat = chair({"board": ["Island"] * 5, "hand": ["Quantum Riddler"], "library": ["Ugin, Eye of the Storms"] * 9}, {})
    played, stopped = seat.make(["Cast Quantum Riddler", "End turn"])
    assert played[-1] == "End turn" and stopped is None and not seat.mine


def test_ward_counts_only_what_is_in_play():
    """Three more Hexing Squelchers in the library made it "ward 2 life and 2 life and 2 life" (2026-12-22)."""
    foe = {"board": ["Hexing Squelcher", "Hired Claw"], "library": ["Hexing Squelcher"] * 3 + ["Mountain"] * 9}
    cards = table({}, foe).board()["cards"].values()
    assert {c["name"]: c.get("ward") for c in cards if c["name"] in ("Hexing Squelcher", "Hired Claw")} == {
        "Hexing Squelcher": "2 life", "Hired Claw": "2 life"}
    alone = table({}, {**foe, "board": ["Hired Claw"]}).board()["cards"].values()
    assert [c.get("ward") for c in alone if c["name"] == "Hired Claw"] == [None]


# ---------------------------------------------------------------------------
# Printed lines that did nothing (every card read against its text, 2026-12-22)
# ---------------------------------------------------------------------------

def test_quantum_riddler_draws_one_more_with_a_short_hand():
    match = table({"board": ["Island"] * 5, "hand": ["Quantum Riddler"]}, {})
    do(match, "Cast Quantum Riddler")
    assert match.board()["you"]["hand_size"] == 2, "one card for entering, and one more: the hand was empty"
    do(match, "End turn")
    assert match.board()["you"]["hand_size"] == 3, "with two cards in hand a draw is one card"
    match = table({"board": ["Island"] * 5 + ["Quantum Riddler"], "hand": ["Quantum Riddler", "Negate"]}, {})
    do(match, "Cast Quantum Riddler")
    assert match.board()["you"]["hand_size"] == 4, "each of the two adds one"


def test_harmonize_may_tap_a_creature_for_its_power():
    you = {"board": ["Forest"] * 4 + ["Llanowar Elves", ("Ouroboroid", {"counters": {"+1/+1": 3}}), ("Badgermole Cub", {"sick": True})],
           "graveyard": ["Nature's Rhythm"], "library": ["Craterhoof Behemoth", "Badgermole Cub", "Ouroboroid"] * 5}
    match = table(you, {})
    told = [l for l in moves(match) if "Rhythm" in l]
    alone = [l for l in told if "tapping" not in l]
    assert [l[-1] for l in alone] == ["0", "1", "2"], "four lands and the Elves with the Cub: six mana"
    helped = [l for l in told if "tapping a creature" in l]
    assert [l[-1] for l in helped] == ["1", "2", "3", "4", "5", "6"], "and Ouroboroid's power of 4"
    do(match, "Cast Nature's Rhythm (harmonize, tapping a creature) with X = 1")
    assert match.board()["ask"]["prompt"] == "Nature's Rhythm: tap a creature; its power comes off the cost"
    do(match, "Choose your Badgermole Cub")
    tapped = [c["name"] for c in match.board()["cards"].values() if c.get("tapped")]
    assert "Badgermole Cub" in tapped and "Ouroboroid" not in tapped
    match = table(you, {})
    do(match, helped[-1])
    assert match.board()["ask"]["prompt"].startswith("Nature's Rhythm: search"), "one creature is enough for X = 6: nothing to ask"
    assert "Nature's Rhythm" in names(match, "you", "exile")


@pytest.mark.parametrize("card, land", [("Harvester of Misery", "Swamp"), ("Marang River Regent", "Island")])
def test_what_a_card_does_from_the_hand_it_does_not_do_in_play(card, land):
    match = table({"board": [land] * 10, "hand": [card]}, {"board": ["Ouroboroid"]})
    assert any(l.startswith(f"{card}") for l in moves(match)), "from the hand it does"
    do(match, f"Cast {card}")
    assert card in names(match, "you", "creatures")
    assert not [l for l in moves(match) if l.startswith(card)], "three cards a turn from the Regent in play"


def test_harmonize_without_x_may_tap_a_creature_too():
    match = table({"board": ["Island"] * 3 + ["Quantum Riddler"], "graveyard": ["Winternight Stories"], "library": ["Negate"] * 9}, {})
    assert "Cast Winternight Stories (harmonize)" not in moves(match), "five mana, and there are three lands"
    do(match, "Cast Winternight Stories (harmonize, tapping a creature)")
    do(match, "Choose your Negate")
    board = match.board()
    assert [c["name"] for c in board["cards"].values() if c.get("tapped")].count("Island") == 1, "{4}{U} less the Riddler's 4"


def test_insatiable_avarice_draws_the_card_it_put_on_top():
    match = table({"board": ["Swamp"] * 5, "hand": ["Insatiable Avarice"], "library": ["Negate"] * 9 + ["Ouroboroid"]}, {})
    do(match, "Cast Insatiable Avarice on you: Search")
    assert match.board()["you"]["life"] == 20 and not names(match, "you", "hand"), "first the search, then the draw"
    assert "Take none" not in moves(match), "a search for a card finds one"
    do(match, "Choose your Ouroboroid")
    assert match.board()["you"]["life"] == 17 and "Ouroboroid" in names(match, "you", "hand")


def test_a_card_looked_at_says_where_it_goes_either_way():
    match = table({"board": ["Island"], "hand": ["Meticulous Archive"], "library": ["Hallowed Fountain", "Island"]}, {})
    do(match, "Play Meticulous Archive")
    assert {(a.label, a.placement) for a in match.legal()} == {
        ("Keep Hallowed Fountain on top", "top"), ("Put Hallowed Fountain into your graveyard", "grave")}
    do(match, "Keep Hallowed Fountain")
    assert not names(match, "you", "graveyard")
    match.undo()
    do(match, "Put Hallowed Fountain")
    assert names(match, "you", "graveyard") == ["Hallowed Fountain"]


@pytest.mark.parametrize("you, foe, first, said", [
    ({"board": ["Island"] * 4 + ["Aang's Iceberg"], "library": ["Negate", "Island"]}, {}, "Aang's Iceberg: W", "Keep both on top"),
    ({"board": ["Island", "Plains", "Island"], "hand": ["Aang's Iceberg"]}, {"board": ["Llanowar Elves"]}, "Cast Aang", "Exile nothing"),
    ({"board": ["Forest"] * 6, "hand": ["Nature's Rhythm"], "library": ["Llanowar Elves", "Bear Cub"]}, {}, "Cast Nature's Rhythm with X = 3", "Take none"),
])
def test_to_choose_nothing_says_what_then_is(you, foe, first, said):
    match = table(you, foe)
    do(match, first)
    assert said in moves(match)


@pytest.mark.parametrize("land", ["Watery Grave", "Multiversal Passage"])
def test_nobody_pays_life_they_do_not_have_for_a_land(land):
    match = table({"hand": [land], "life": 1}, {})
    do(match, f"Play {land}")
    if land == "Multiversal Passage":
        do(match, "Multiversal Passage: Swamp")
    assert match.board()["ask"]["kind"] == "main" and match.board()["you"]["life"] == 1
    assert [c["tapped"] for c in match.board()["cards"].values() if c["name"] == land] == [True]


BAT = {"board": ["Swamp"] * 2, "hand": ["Deep-Cavern Bat"]}


def test_what_the_bat_exiled_comes_back_however_the_bat_dies():
    foe = {"board": ["Swamp"] * 5, "hand": ["Ouroboroid", "Harvester of Misery"]}
    match = table(BAT, foe, bot=lambda: Passer(["Cast Harvester"]))
    do(match, "Cast Deep-Cavern Bat")
    do(match, "Choose their Ouroboroid")
    assert names(match, "foe", "exile") == ["Ouroboroid"]
    do(match, "End turn")
    assert names(match, "you", "graveyard") == ["Deep-Cavern Bat"], "-2/-2 killed it, which no spell or damage did"
    assert names(match, "foe", "exile") == []


def test_a_bat_that_died_first_exiles_nothing():
    class Answers(Passer):
        def decide(self, game, d, port):
            waits = any(getattr(i, "card_id", None) is None for i in game.stack.items)
            return super().decide(game, d, port) if waits or d.kind != "respond" else next(a for a in port.legal(game, d) if a.id == "pass")

    foe = {"board": ["Swamp"] * 2, "hand": ["Ouroboroid", "Shoot the Sheriff", "Forest"]}
    match = table(BAT, foe, bot=lambda: Answers(["Cast Shoot the Sheriff"]))
    do(match, "Cast Deep-Cavern Bat")
    assert names(match, "you", "graveyard") == ["Deep-Cavern Bat"]
    assert names(match, "foe", "exile") == [] and match.board()["ask"]["kind"] == "main"
    assert names(match, "foe", "hand") == ["Forest", "Ouroboroid"], "the hand was seen, its land too"


def test_duress_shows_the_whole_hand():
    match = table({"board": ["Swamp"], "hand": ["Duress"]}, {"hand": ["Forest", "Ouroboroid"]})
    do(match, "Cast Duress")
    assert names(match, "foe", "hand") == ["Forest", "Ouroboroid"], "nothing in it may be taken, and it is seen"


def test_shoot_the_sheriff_hits_a_land_that_is_a_creature_now():
    you = {"board": ["Swamp"] * 7 + ["Forest", "Restless Cottage", "Soulstone Sanctuary"], "hand": ["Shoot the Sheriff"]}
    match = table(you, {})
    do(match, "Restless Cottage:")
    do(match, "Soulstone Sanctuary:")
    assert [l for l in moves(match) if "Sheriff" in l] == ["Cast Shoot the Sheriff on your Restless Cottage"], "the Sanctuary is every type, a Rogue too"


def test_a_land_of_every_type_is_a_demon_for_unholy_annex():
    match = table({"board": ["Swamp"] * 7 + ["Soulstone Sanctuary"], "hand": ["Unholy Annex"]}, {})
    do(match, "Cast Unholy Annex")
    do(match, "Soulstone Sanctuary:")
    do(match, "End turn")
    assert (match.board()["you"]["life"], match.board()["foe"]["life"]) == (22, 18)


def test_escape_tunnel_lets_a_small_creature_through():
    you = {"board": ["Escape Tunnel", "Llanowar Elves", "Demon Wall"]}
    match = table(you, {"board": ["Demon Wall"]}, bot=Hard)
    assert [l for l in moves(match) if l.startswith("Escape Tunnel on")] == [
        "Escape Tunnel on your Llanowar Elves: Target creature with power 2 or less can't be blocked this turn"]
    do(match, "Escape Tunnel on your Llanowar Elves")
    do(match, "Attack them with Llanowar Elves")
    do(match, "Declare the attack")
    assert match.board()["foe"]["life"] == 19


def test_fecund_greenshell_sees_a_token_enter():
    you = {"board": ["Fecund Greenshell", "Sapling Nursery"], "hand": ["Forest"], "library": ["Swamp"] * 9}
    match = table(you, {})
    do(match, "Play Forest")
    do(match, "Fecund Greenshell: Onto the battlefield, tapped")
    assert names(match, "you", "lands").count("Swamp") == 1
    assert names(match, "you", "creatures").count("Treefolk") == 2, "the Swamp is a land that enters, too"


def test_a_creature_leaves_its_counters_on_the_battlefield():
    you = {"board": ["Island"] * 6 + ["Llanowar Elves", ("Ouroboroid", {"counters": {"+1/+1": 3}})], "hand": ["Marang River Regent"]}
    match = table(you, {})
    do(match, "Cast Marang River Regent")
    do(match, "Choose your Ouroboroid")
    do(match, "Done")
    card = next(c for c in match.board()["cards"].values() if c["name"] == "Ouroboroid")
    assert (card["power"], card["toughness"]) == (1, 3)


def _hands_swapped(match, card: str):
    """The match's position, and one that looks the same to the guest: ``card`` in the other hand changed for the top of that library."""
    game, twin = match.game, fork(match.game)
    foe, state = next(s for s in match.seats if s != match.guest), twin.state
    hand, library = state.zones[f"hand_{foe}"].objects, state.zones[f"library_{foe}"].objects
    n = next(i for i, o in enumerate(hand) if state.objects[o].name == card)
    hand[n], library[0] = library[0], hand[n]
    state.objects[hand[n]].zone, state.objects[library[0]].zone = ZoneType.HAND, ZoneType.LIBRARY
    state.objects[library[0]].state.activated_abilities = []
    assert match.board(game, match.guest) == match.board(twin, match.guest)
    return game, twin, foe


@pytest.mark.parametrize("card, land", [("Harvester of Misery", "Swamp"), ("Marang River Regent", "Island")])
def test_what_a_card_does_from_the_other_hand_does_not_say_that_it_lies_there(card, land):
    """In a deal of the other hand only the card that truly lay there could do what it does from a hand, and to list its moves
    counted an id, which the next token's handle then told (2026-12-22)."""
    match = table({"board": ["Mountain", "Grizzly Bears"]}, {"board": [land] * 4, "hand": [card, "Island"], "library": ["Island"] * 4 + [card] * 3}, guest=True)
    *twins, foe = _hands_swapped(match, card)

    def may(game, seed: int) -> list[str]:
        world = fork_for_seat(game, match.guest, match.rules.port, random.Random(seed))
        world.priority_system.priority_player = foe
        return sorted(a.source_id for a in world.priority_system.get_legal_actions(foe) if (a.ability_id or "").startswith("activated"))
    dealt = [[may(game, seed) for seed in range(20)] for game in twins]
    assert dealt[0] == dealt[1] and any(dealt[0])
    counters = [Counter(), Counter()]
    for game, counter in zip(twins, counters):
        world = fork(game)
        world.priority_system._zone_abilities, world.priority_system.priority_player = {}, foe
        with counted(counter):
            world.priority_system.get_legal_actions(foe)
    assert counters[0].n == counters[1].n


def test_a_match_with_fecund_greenshell_goes_on_from_a_position_written_before():
    """Its rule about ten lands held one thing more than when those matches were written down: none of them could go on
    (2026-12-22)."""
    match = table({"board": ["Forest"] * 3, "hand": ["Fecund Greenshell"]}, {})
    assert '"fecund_greenshell_setup.<locals>.ten_lands",0,["obj"]' in match.written()[1]["position"].replace(", ", ",")


def test_no_other_way_is_looked_at_once_the_time_is_over(monkeypatch):
    """With twenty creatures a side the ways through a turn took nine seconds of the 2.4 they were given (2026-12-22)."""
    now = itertools.count(0, 10)
    monkeypatch.setattr(advice, "time", SimpleNamespace(monotonic=lambda: next(now)))
    match = table({"board": ["Mountain"] * 2 + ["Hired Claw"], "hand": ["Hexing Squelcher"]}, {}, guest=True)
    assert len(advice.ways(match.game, match.guest, "mono_red_netdeck", 1.0, 1, 7)) == 1


def test_a_guest_halfway_through_a_choice_of_several_is_still_told_a_line():
    """The bot's choice was spelled as cards to pick, and one that was picked already cannot be picked again (2026-12-22)."""
    match = table({"board": ["Island"] * 2 + ["Swamp"], "hand": ["Stock Up"], "library": ["Harvester of Misery", "Island"] * 6}, {}, guest=True)
    do(match, "Cast Stock Up")
    rules, seat = match.rules, match.guest
    first = rules.lines(match.game, seat, "", 1.0, 1)[0]
    for made in range(len(first)):
        line = rules.lines(match.game, seat, "", 1.0, 1)[0]
        assert [a.id for a in line] and line[-1].id == "done"
        assert match.act(first[made].id, seat) is None


def test_a_turn_after_which_only_a_card_is_discarded_is_a_line():
    """Hard did nothing more and let a card go at the end of its turn: nothing at all was told (2026-12-22)."""
    done = [("main", _pass()), ("main", _pass()), ("choice", Action('choose:["c1"]', "", "choose"))]
    assert [a.id for a in _by_hand(done, {})] == ["go:end"]


def _pass() -> Action:
    return Action("pass", "Pass", "pass")


def test_a_cost_that_only_creatures_can_pay_does_not_hold_up_the_board(caplog):
    """With an attacker sent, the fight that the board shows was played out with the same refused answer five thousand times: every
    move took seconds (2026-12-22)."""
    match = table({"board": ["Island", "Aang's Iceberg", "Grizzly Bears", "Hired Claw", "Hexing Squelcher"]}, {})
    do(match, "Attack them with Grizzly Bears")
    do(match, "Aang's Iceberg: Waterbend")
    assert match.now.game.state.pending_choice is not None and "iteration cap" not in caplog.text


def test_who_keeps_a_card_in_exile_shows_it_and_what_lies_there_face_down_is_counted():
    match = table({"board": ["Plains"], "hand": ["Seam Rip"]}, {"board": ["Llanowar Elves"]})
    do(match, "Cast Seam Rip")
    if match.board()["ask"]["kind"] != "main":
        do(match, next(m.label for m in match.legal() if "Llanowar Elves" in m.label))
    board = match.board()
    rip = next(c for c in board["cards"].values() if c["name"] == "Seam Rip")
    assert rip["held"] == board["foe"]["exile"] and board["cards"][rip["held"][0]]["held_by"] == "Seam Rip"
    match = table({"board": ["Swamp"] * 6, "hand": ["Doomsday Excruciator"], "library": ["Island"] * 9}, {"library": ["Island"] * 8})
    do(match, "Cast Doomsday Excruciator")
    assert [match.board()[side]["exile_face_down"] for side in ("you", "foe")] == [3, 2]
    assert not match.board()["you"]["exile"] and not match.board()["foe"]["exile"], "nobody is told which"
