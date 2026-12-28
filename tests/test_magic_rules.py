"""Rules of Magic that the engine once had wrong, played on the table a visitor plays on.

What the cards of the decks do is shown in `tests/table/test_mtg_cards.py`, a turn and its questions in the others of `tests/table/test_mtg*.py`, and what
pays for a spell in `test_magic_mana.py`. Here is the engine under them: one test for each kind of fault that a match had, with
creatures made for it where no card of the decks shows it alone."""
from __future__ import annotations

import pytest

from src.ai.core.fork import fork
from src.ai.core.port import Action
from src.ai.mtg.port import PORT
from src.engine import Event, EventType, ZoneType, make_creature
from src.engine.bending import earthbend
from src.engine.cost_query import get_effective_mana_cost
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.wiki import mtg as wiki
from tests.mtg_small_cards import CARDS
from tests.table.mtg_table import Passer, do, labels, lay, names, table

DECKS = sorted({name for deck in wiki._lists().values() for name in deck})


@pytest.fixture
def made(monkeypatch):
    """A creature of a size and with a text, by the name it is given: made("4/4", "Trample, deathtouch")."""
    def make(size: str, text: str = "") -> str:
        name, (power, toughness) = f"{text or 'Plain'} {size}", map(int, size.split("/"))
        monkeypatch.setitem(CARDS, name, make_creature(name=name, power=power, toughness=toughness, mana_cost="{1}", colors=set(), text=text))
        return name
    return make


class Blocks:
    """The other side: attacks with all it has, or blocks one attacker with all it has; nothing else."""

    def decide(self, game, d, port):
        actions = port.legal(game, d)
        if d.kind in ("attack", "block"):
            return max(actions, key=lambda a: a.id.count(">"))
        return next((a for a in actions if a.id == "pass"), actions[0])


def attack(match, *attackers: str, at: str = "them"):
    for name in attackers:
        do(match, f"Attack {at} with {name}")
    do(match, "Declare the attack")
    return match


# Wrong until 2026-12-13: a blocked trampler dealt nothing past a 1/1, deathtouch and lifelink were read only from a list that
# printed cards do not fill, and a double striker struck the player once its blocker was dead.
@pytest.mark.parametrize("attacker, blockers, life, dead", [
    (("5/5", ""), ["1/1"], (20, 20), (0, 1)),
    (("5/5", "Trample"), ["1/1"], (20, 16), (0, 1)),
    (("5/5", "Trample"), ["3/6"], (20, 20), (0, 0)),
    (("6/6", "Trample"), ["2/2", "1/1"], (20, 17), (0, 2)),
    (("5/5", "Trample, deathtouch"), ["3/4"], (20, 16), (0, 1)),
    (("2/3", "Trample, double strike"), ["1/3"], (20, 19), (0, 1)),   # what the first blow left on it counts
    (("5/5", "Trample, double strike"), ["1/1"], (20, 11), (0, 1)),
    (("3/3", "Double strike"), ["2/2"], (20, 20), (0, 1)),
    (("1/1", "Deathtouch"), ["2/9"], (20, 20), (1, 1)),
    (("4/4", ""), ["1/1 Deathtouch"], (20, 20), (1, 1)),
    (("4/4", "Double strike, lifelink"), [], (28, 12), (0, 0)),
    (("3/3", "Lifelink"), ["0/5"], (23, 20), (0, 0)),
    (("4/4", ""), ["2/2 Indestructible"], (20, 20), (0, 0)),
])
def test_damage_goes_where_the_words_on_the_creatures_send_it(made, attacker, blockers, life, dead):
    mine, theirs = made(*attacker), [made(*block.split(" ", 1)) for block in blockers]
    match = attack(table({"board": [mine]}, {"board": theirs}, bot=Blocks), mine)
    board = match.board()
    assert (board["you"]["life"], board["foe"]["life"]) == life
    assert (len(names(match, "you", "graveyard")), len(names(match, "foe", "graveyard"))) == dead


def test_deathtouch_and_lifelink_work_outside_a_fight_too(made):
    """Lifelink counts for damage to a planeswalker as well, and once for each time it deals damage (2026-12-13)."""
    game, you, foe = lay({"board": [made("2/2", "Deathtouch, lifelink")]}, {"board": [made("6/6"), ("Vivien Reid", {"counters": {"loyalty": 5}})]})
    (snake,), (giant, vivien) = on_table(game, you), on_table(game, foe)
    for target in (giant, vivien):
        game.emit(Event(type=EventType.DAMAGE, source=snake.id, payload={"target": target.id, "amount": 2, "source": snake.id}))
    game.check_state_based_actions()
    assert (game.state.players[you].life, giant.zone, vivien.state.counters["loyalty"]) == (24, ZoneType.GRAVEYARD, 3)


def on_table(game, player: str) -> list:
    return [o for i in game.state.zones["battlefield"].objects if (o := game.state.objects[i]).controller == player]


def test_whatever_a_page_sends_a_creature_blocks_one_attacker_and_only_one_it_can_reach(made):
    """One creature blocked two attackers and struck both; a lone blocker stood before menace (2026-12-13)."""
    walks, flies, two = made("2/2"), made("2/2", "Flying"), made("2/2", "Menace")
    match = table({"board": [made("1/4"), made("1/5", "Reach")]}, {"board": [walks, flies, two]}, active="foe", bot=Blocks)
    game, cards = match.game, {o.name: o.id for i in match.game.state.zones["battlefield"].objects if (o := match.game.state.objects[i])}
    d, wall, spider = PORT.decision(game), cards["Plain 1/4"], cards["Reach 1/5"]
    assert d.kind == "block"

    def taken(*pairs) -> bool:
        sent = Action("block:" + ",".join(f"{b}>{cards[a]}" for b, a in pairs), "", "block")
        return PORT.apply(fork(game), sent).ok
    assert taken((wall, walks)) and taken((spider, flies)) and taken((wall, two), (spider, two))
    assert not taken((wall, walks), (wall, two)) and not taken((wall, flies)) and not taken((wall, two))


def test_a_planeswalker_is_defended_and_dies_once(made):
    """Struck to 0 by the first of two, she took the second blow all the same, and died of each (2026-12-14). Whose she is was
    not asked to block for her."""
    vivien = ("Vivien Reid", {"counters": {"loyalty": 3}})
    first, second, wall = made("3/3"), made("2/2", "Lifelink"), made("0/6")
    match = attack(table({"board": [first, second]}, {"board": [vivien]}), first, second, at="their Vivien Reid")
    assert names(match, "foe", "graveyard") == ["Vivien Reid"]
    assert (match.board()["you"]["life"], match.board()["foe"]["life"]) == (22, 20)

    held = attack(table({"board": [first]}, {"board": [vivien, wall]}, bot=Blocks), first, at="their Vivien Reid")
    assert not names(held, "foe", "graveyard")


def test_indestructible_is_not_destroyed_and_dies_of_no_toughness(made):
    """A creature that cannot be destroyed was told dead and stood there still (2026-12-13)."""
    golem = made("2/2", "Indestructible")
    match = table({"board": ["Swamp"] * 5, "hand": ["Shoot the Sheriff", "Harvester of Misery"]}, {"board": [golem]})
    do(match, "Cast Shoot the Sheriff")
    assert not names(match, "foe", "graveyard")
    match = table({"board": ["Swamp"] * 5, "hand": ["Harvester of Misery"]}, {"board": [golem]})
    do(match, "Cast Harvester of Misery")
    assert names(match, "foe", "graveyard") == [golem]


def test_a_spell_cast_over_a_waiting_trigger_can_be_countered():
    """The counter took the trigger for its target, nothing came of either, and the match hung (2026-12-14)."""
    quench = "It'll Quench Ya!"
    match = table({"board": ["Sapling Nursery", "Mountain"], "hand": ["Forest", "Shock"]}, {"board": ["Island"] * 2, "hand": [quench]},
                  bot=lambda: Passer([f"Cast {quench}"]))
    do(match, "Stop after your own spells too")
    do(match, "Play Forest")
    assert len(match.board()["stack"]) == 1
    do(match, "Cast Shock on them")
    while match.board()["stack"]:
        do(match, next(l for l in labels(match) if l.startswith(("Let", "Go on"))))
    assert (names(match, "foe", "graveyard"), names(match, "you", "graveyard")) == ([quench], ["Shock"])
    assert match.board()["foe"]["life"] == 20 and names(match, "you", "creatures") == ["Treefolk"]


@pytest.mark.parametrize("to", [ZoneType.HAND, ZoneType.LIBRARY])
def test_a_card_that_left_the_table_is_a_new_one(to):
    """Reported 2026-12-24: a land that had been a creature lay in the hand as "Forest 3/3" with haste, and played again it died of
    its toughness 0 and came back tapped: one Forest, two landfalls."""
    game, you, _ = lay({"board": [("Forest", {"tapped": True})]}, {})
    forest, = on_table(game, you)
    earthbend(forest, game.state, 2)
    if game.state.pending_choice is not None:
        game.submit_choice(game.state.pending_choice.id, you, [forest.id])
    assert is_creature(forest, game.state)

    def goes(zone):
        game.emit(Event(type=EventType.ZONE_CHANGE, source=forest.id,
                        payload={"object_id": forest.id, "from_zone_type": forest.zone, "to_zone_type": zone}))
        game.check_state_based_actions()
    goes(to)
    assert not is_creature(forest, game.state) and not has_ability(forest, "haste", game.state)
    goes(ZoneType.BATTLEFIELD)
    assert not is_creature(forest, game.state) and not forest.state.tapped and not forest.state.counters
    goes(ZoneType.GRAVEYARD)
    assert forest.zone == ZoneType.GRAVEYARD, "what brought it back was laid on the land that it was"


def test_a_land_made_a_creature_gets_what_all_your_creatures_get():
    """A Forest made a 0/0 with a counter stayed 1/1 under Fecund Greenshell, which had been there first: what it became
    was said after the +2/+2 and wiped it out (2026-12-28)."""
    game, you, _ = lay({"board": ["Fecund Greenshell", *["Forest"] * 10]}, {})
    _, forest, *_ = on_table(game, you)
    assert earthbend(forest, game.state, 1) == []
    game.submit_choice(game.state.pending_choice.id, you, [forest.id])
    assert (get_power(forest, game.state), get_toughness(forest, game.state)) == (3, 3)


def test_no_card_does_from_the_library_the_hand_or_the_graveyard_what_it_does_in_play(made):
    """Bonuses were given, and costs lowered, by cards that still lay in the library (2026-12-13)."""
    def seen(**elsewhere):
        game, you, _ = lay({"board": [made("2/2"), *["Forest"] * 10], "hand": ["Negate"], **elsewhere}, {})
        bear, negate = on_table(game, you)[0], next(o for o in game.state.objects.values() if o.name == "Negate")
        words = [w for w in ("flying", "trample", "haste", "ward", "reach", "lifelink") if has_ability(bear, w, game.state)]
        return get_power(bear, game.state), get_toughness(bear, game.state), words, str(get_effective_mana_cost(negate, you, game.state))
    assert seen(library=DECKS, graveyard=DECKS * 2, hand=["Negate", *DECKS]) == seen()


def test_a_land_that_woke_the_turn_it_came_does_not_attack():
    """It is as sick as any creature that has just come (2026-12-13); one that lay there already is not."""
    for how, may in (({"sick": True}, False), ({}, True)):
        match = table({"board": [("Soulstone Sanctuary", how), *["Forest"] * 4]}, {})
        do(match, "Soulstone Sanctuary")
        assert names(match, "you", "creatures") == ["Soulstone Sanctuary"]
        assert any(l.startswith("Attack them with Soulstone") for l in labels(match)) == may
