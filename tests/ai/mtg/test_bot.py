"""Magic's bot (`src/ai/mtg/bot.py`): it makes no mistake a person laughed at, knows only what it sees, and answers in time.

Each position was met in a match, except where the line above it says otherwise."""
from __future__ import annotations

import random

import pytest

from src.ai.core.fork import fork_for_seat, state_digest
from src.ai.mtg import combat, port
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
from src.ai.mtg.worth import SCORE, fight, life_value
from src.engine.combat import AttackDeclaration, CombatManager
from src.engine.turn import Phase, Step
from src.engine.types import PendingChoice
from tests.table.mtg_table import lay


def bot(seat: str, level: str = "hard") -> Bot:
    return Bot(seat, level, random.Random(1))


def says(you: dict, foe: dict, level: str = "hard", kind: str = "", they: str = "", mine: str = "", **how) -> str:
    """What the bot answers as ``you`` when it is asked for the first time, or for a ``kind`` of answer; ``they`` cast that first, or it made that move itself."""
    game, me, _ = lay(you, foe, **how)
    while (d := PORT.decision(game)).seat != me or kind and d.kind != kind:
        moves = PORT.legal(game, d)
        want = they if d.seat != me else mine
        assert PORT.apply(game, next((a for a in moves if want and a.label.startswith(want)), moves[-1] if d.kind == "attack" else moves[0])).ok
    return bot(me, level).decide(game, d, PORT).label


def turn(you: dict, foe: dict, level: str = "hard", **how):
    """(the game, its seat, what it did) with the turn over; the other side attacks if it can, and otherwise lets everything happen."""
    game, me, _ = lay(you, foe, **how)
    mind, did, whose = bot(me, level), [], game.state.active_player
    while (d := PORT.decision(game)) is not None and game.state.active_player == whose:
        move = mind.decide(game, d, PORT) if d.seat == me else max((a for a in PORT.legal(game, d) if a.kind == "attack" or a.id in ("pass", "block:")), key=lambda a: len(a.attackers))
        did += [move.label] * (d.seat == me)
        assert PORT.apply(game, move).ok
    return game, me, did


# ---------------------------------------------------------------- mistakes of its first matches (the players' notes, November 2026)

FOUNTAIN, RED = "Hallowed Fountain", ["Hired Claw", "Hexing Squelcher", "Sunspine Lynx"]


def test_it_throws_no_card_away():
    blue = {"board": ["Island", "Plains", FOUNTAIN]}
    assert says({"board": ["Mountain"] * 2 + [("Hexing Squelcher", {"sick": True})], "hand": ["Sear"]}, blue) == "Pass", "Sear at its own creature"
    claws = {"board": ["Mountain", "Hired Claw"]}
    assert says({"board": ["Mountain"] * 2 + ["Hired Claw"], "hand": ["Burst Lightning"]}, claws) == "Cast Burst Lightning → Hired Claw", "not their face at 20"
    assert says({"board": ["Mountain"] * 3, "hand": ["Burst Lightning"]}, {"life": 2, "board": ["Marang River Regent"]}) == "Cast Burst Lightning → Foe", "at 2 it is"


def test_it_counters_the_spell_that_matters():
    hold = {"board": ["Island", "Plains", FOUNTAIN], "hand": ["No More Lies"]}
    assert says(hold, {"board": ["Mountain"] * 4, "hand": ["Sunspine Lynx"]}, they="Cast Sunspine Lynx", active="foe")== "Cast No More Lies → Sunspine Lynx"
    assert says(hold, {"board": ["Mountain"] * 2, "hand": ["Hired Claw", "Sunspine Lynx"]}, they="Cast Hired Claw", active="foe") == "Pass"


def test_it_counts_its_life():
    you, foe = {"life": 7, "board": ["Island", "Plains"], "hand": [FOUNTAIN, "Marang River Regent"]}, {"life": 11, "board": ["Mountain"] * 5 + RED}
    assert says(you, foe, kind="choice", mine="Play Hallowed Fountain") != "Pay 2 life", "2 life for nothing it can cast, facing 8 power"
    assert "Sunspine Lynx" in says({"life": 4, "board": ["Island", "Marang River Regent"]}, foe, kind="block", active="foe", at="begin_combat"), "4 life, and 8 come"
    game, me, _ = turn({"board": ["Mountain"] * 6, "hand": ["Sunspine Lynx"]}, {"life": 3, "board": [FOUNTAIN, "Meticulous Archive", "Demolition Field"]})
    assert game.is_game_over() and game.get_winner() == me, "the Lynx into three nonbasics wins"


# ---------------------------------------------------------------- and of later ones

@pytest.mark.parametrize("level", ["hard", "regular"])
def test_it_pays_for_an_untapped_land_when_it_has_something_to_cast_with_it(level):
    for card, life in (("Llanowar Elves", 18), ("Ouroboroid", 20)):
        game, me, _ = turn({"hand": ["Breeding Pool", card]}, {}, level)
        assert game.state.players[me].life == life


# Get Lost's Maps read like a gift, so the bot looked at its own enchantments first, and died with the answer in hand.
def test_removal_that_gives_them_something_still_goes_to_their_attacker():
    you = {"life": 6, "hand": ["Get Lost"], "board": [FOUNTAIN, FOUNTAIN, "Aang's Iceberg", "Seam Rip", "Seam Rip"]}
    foe = {"board": [("Mightform Harmonizer", {"counters": {"+1/+1": 6}})]}
    assert "Cast Get Lost → Mightform Harmonizer" in turn(you, foe, active="foe")[2]


# It passed with eight lands up and a card in hand that draws, because every line it saw was lost alike.
def test_with_death_a_turn_away_it_looks_for_the_card_that_saves_it():
    _, _, did = turn({"life": 4, "board": ["Island"] * 6, "hand": ["Consult the Star Charts"]}, {"board": ["Fecund Greenshell"] * 3})
    assert any("Consult the Star Charts" in move for move in did)


# 2026-12-22: in 154 matches Mistrise Village's second ability was there in 333 turns and never used.
def test_it_shelters_a_spell_that_could_be_countered():
    blue = {"board": ["Island"] * 3, "hand": ["No More Lies"], "library": ["No More Lies"] * 20}
    for lands, sheltered in ((7, True), (5, False)):    # with five there is no mana to spare
        assert ("can't be countered" in says({"board": ["Mistrise Village"] + ["Island"] * lands, "hand": ["Marang River Regent"]}, blue)) == sheltered


# At one life it sent its only creature to attack, and Soulstone Sanctuary killed it; and it counted on their flyer blocking its own.
def test_at_one_life_it_keeps_its_blockers_home():
    for land, stays in (("Soulstone Sanctuary", True), ("Mountain", False)):
        said = says({"life": 1, "board": ["Llanowar Elves"], "hand": []}, {"board": [land] + ["Mountain"] * 4, "life": 12}, kind="attack", at="begin_combat")
        assert (said == "No attack") == stays
    theirs = ["Restless Cottage", "Soulstone Sanctuary", "Swamp", "Forest", "Forest", "Swamp", "Blooming Marsh", "Swamp", "Qarsi Revenant"]
    assert says({"life": 1, "board": ["Quantum Riddler", "Gene Pollinator", "Llanowar Elves"], "hand": []}, {"life": 22, "board": theirs, "hand": ["Shoot the Sheriff"]},
                kind="attack", at="begin_combat") == "No attack"


# 2026-12-22: Multiversal Passage in black and green became an Island, the second of the numbered options, since 1 == True.
@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_land_that_becomes_any_type_becomes_one_its_deck_uses(level):
    you = {"hand": ["Multiversal Passage", "Llanowar Elves", "Shoot the Sheriff"], "board": ["Swamp", "Swamp", "Forest", "Forest"], "library": ["Shoot the Sheriff", "Llanowar Elves"] * 10}
    assert says(you, {}, level, kind="choice", mine="Play Multiversal Passage") in ("Swamp", "Forest")


# 2026-12-22: it gave itself credit for an instant kept for your turn, where it uses none, and died with two in hand.
def test_regular_uses_its_removal():
    for life, them in ((20, "Burnout Bashtronaut"), (1, "Hired Claw")):
        assert says({"life": life, "hand": ["Requiting Hex"], "board": ["Swamp"] * 2}, {"board": [them]}, "regular").startswith("Cast Requiting Hex")


# Their life at three, twelve lands, Jeskai Revelation in hand (four damage to any target): it kept it for their end step.
@pytest.mark.parametrize("level", ["regular", "hard"])
def test_it_takes_the_win_that_lies_in_its_hand(level):
    you = {"board": [FOUNTAIN, "Steam Vents", "Elegant Parlor", "Floodfarm Verge", "Mountain"] * 2, "hand": ["Jeskai Revelation", "Get Lost", "Consult the Star Charts"]}
    game, me, _ = turn(you, {"life": 3, "board": ["Demolition Field", FOUNTAIN, "Seam Rip"]}, level)
    assert game.is_game_over() and game.get_winner() == me


# Neither card did it alone, so both looked worthless: the flyer deals three, and Unholy Annex takes two beside a Demon; Six life against
# a flyer with six power; three life against one that grows by one for every two lands.
def test_it_counts_what_two_cards_do_together():
    hand = ["Bitter Triumph", "Unholy Annex", "Requiting Hex", "Unholy Annex", "Requiting Hex", "Demon Wall", "Ouroboroid"]
    game, me, did = turn({"board": ["Blooming Marsh", "Blooming Marsh", "Forest", "Forest", "Swamp", "Qarsi Revenant"], "hand": hand},
                         {"life": 5, "board": [("Harvester of Misery", {"sick": True})]})
    assert game.is_game_over() and game.get_winner() == me, did
    you = {"life": 6, "hand": ["Firebending Lesson", "Iroh's Demonstration", "Iroh's Demonstration", "Island"],
           "board": ["Agna Qel'a", "Artist's Talent", "Island", "Island", "Mountain", "Steam Vents", "Steam Vents", "Stormchaser's Talent"]}
    game, _, did = turn(you, {"life": 11, "board": ["Doomsday Excruciator"] + ["Swamp"] * 6})
    assert not any(game.state.objects[o].name == "Doomsday Excruciator" for o in game.state.zones["battlefield"].objects), did
    you = {"life": 3, "hand": ["Shoot the Sheriff"] * 2, "board": ["Blooming Marsh", "Forest", "Overgrown Tomb", "Swamp", "Swamp"]}
    _, _, did = turn(you, {"board": ["Burnout Bashtronaut", "Nova Hellkite"] + ["Mountain"] * 5})
    assert sum("Shoot the Sheriff" in move for move in did) == 2


# ---------------------------------------------------------------- it knows only what its seat sees

def test_it_chooses_by_what_it_sees_and_changes_nothing_by_thinking():
    def view(theirs: list, library: str):
        game, me, _ = lay({"board": ["Mountain"] * 2 + ["Hired Claw"], "hand": ["Hexing Squelcher", "Shock"]}, {"board": ["Island"] * 3, "hand": theirs, "library": [library] * 20})
        before = state_digest(game, PORT.facts(game))
        said = bot(me).decide(game, PORT.decision(game), PORT).label
        assert state_digest(game, PORT.facts(game)) == before
        return said
    assert view(["No More Lies", "Negate"], "Island") == view(["Island", "Ouroboroid"], "Shock")


# In every world it thinks ahead in, what Duress showed it is still in their hand, and what it kept on top is still on top.
def test_what_it_was_shown_it_still_knows():
    def made(game, *moves: str) -> None:
        for start in moves:
            assert PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.label.startswith(start))).ok
    game, me, foe = lay({"board": ["Swamp"], "hand": ["Duress"]}, {"hand": ["Forest", "Ouroboroid", "Shock", "Negate"]})
    shown = set(game.state.zones[f"hand_{foe}"].objects)
    made(game, "Cast Duress", "Shock")
    shown &= set(game.state.zones[f"hand_{foe}"].objects)
    assert len(shown) == 3 and all(shown <= set(fork_for_seat(game, me, PORT, random.Random(s)).state.zones[f"hand_{foe}"].objects) for s in range(8))
    game, me, _ = lay({"hand": ["Meticulous Archive"], "library": ["Shock", *["Island", "Plains"] * 9]}, {})
    made(game, "Play Meticulous Archive", "")
    tops = [w.state.objects[w.state.zones[f"library_{me}"].objects[0]].name for s in range(8) for w in [fork_for_seat(game, me, PORT, random.Random(s))]]
    assert set(tops) == {"Shock"}


# ---------------------------------------------------------------- no board stops it or makes a move take minutes

def test_what_cannot_be_weighed_does_not_stop_the_match():
    assert life_value(-9000) <= life_value(0) < life_value(1), "Ouroboroid's board hits for thousands"
    # An earthbent land that attacked and was destroyed comes back as a plain land.
    game, _, foe = lay({"board": ["Badgermole Cub", "Forest"]}, {})
    board, state = game.state.zones["battlefield"].objects, game.turn_manager.turn_state
    state.phase, state.step = Phase.COMBAT, Step.DECLARE_BLOCKERS
    fighting = game.combat_manager.combat_state
    fighting.attackers, fighting.blocked_attackers = [AttackDeclaration(oid, foe) for oid in board], set(board)
    fight(game)


def counted(monkeypatch, where, what: str) -> list:
    looked, does = [], getattr(where, what)
    monkeypatch.setattr(where, what, lambda *a, **k: looked.append(1) or does(*a, **k))
    return looked


# 2026-12-23: four flyers and a creature on the ground attacking seven creatures of the bot's took it 25 seconds, and ten an hour and
# more, inside the server that every other match runs in.
@pytest.mark.parametrize("attackers", [["Deep-Cavern Bat"] * 3 + ["Qarsi Revenant", "Mightform Harmonizer"], ["Burnout Bashtronaut"] * 4 + ["Harvester of Misery"] * 2])
def test_the_ways_to_block_are_listed_without_trying_them_all(monkeypatch, attackers):
    ground = ["Llanowar Elves", "Badgermole Cub", "Keen-Eyed Curator", "Formidable Speaker", "Ouroboroid", "Gene Pollinator", "Mightform Harmonizer", "Icetill Explorer",
              "Sentinel of the Nameless City", "Bristly Bill, Spine Sower"]
    game, _, foe = lay({"board": attackers}, {"board": ground}, at="begin_combat")
    while (d := PORT.decision(game)).kind != "block":
        everybody = "attack:" + ",".join(f"{a}>{foe}" for a in game.combat_manager._get_legal_attackers(d.seat))
        assert PORT.apply(game, PORT.named(game, everybody) if d.kind == "attack" else PORT.legal(game, d)[0]).ok
    tried = counted(monkeypatch, CombatManager, "check_blocks")
    assert PORT.legal(game, d)[0].id == "block:" and len(tried) <= port.MAX_TRIED


# The same, of the piles of a graveyard that could be collected as evidence.
def test_evidence_out_of_a_full_graveyard_is_found_without_trying_every_pile(monkeypatch):
    game, *_ = lay({"board": ["Swamp"] * 4 + ["Forest"] * 3, "hand": ["Analyze the Pollen"], "graveyard": ["Swamp"] * 40 + ["Badgermole Cub"] * 4}, {})
    assert PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if "collect evidence" in a.label)).ok
    tried = counted(monkeypatch, PendingChoice, "validate_selection")
    moves = PORT.legal(game, PORT.decision(game))
    assert len(tried) <= 2 * port.MAX_TRIED and PORT.apply(game, moves[-1]).ok


# Every attack of theirs was solved to its best blocks: a minute for one position of the hundred that a decision looks at.
def test_ten_creatures_a_side_take_a_fixed_number_of_fights(monkeypatch):
    units = [combat.Unit(f"{seat}{i}", seat, 1 + i * m % 9, 1 + i * n % 9, 0, frozenset(), seat == "A", True, 1.0 + i * m % 7)
             for seat, m, n in (("A", 1, 5), ("D", 2, 7)) for i in range(10)]
    snapshot = combat.Snapshot("A", "D", tuple(units), (("A", 20), ("D", 20)), (("pwD", "D", 4), ("pwA", "A", 4)))
    monkeypatch.setattr(combat, "MOST", 10_000)     # without a bound this board takes 50,873
    fights = counted(monkeypatch, combat, "_compose")
    assert combat.attack_is_legal(snapshot, combat.plan_attack(snapshot, SCORE).attacks) and len(fights) < 3 * combat.MOST
