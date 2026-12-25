"""On a card across the table "you" is the one who reads it. Their Old Fox said "Your other Beasts have +1 Attack" and meant
theirs, and "Jaws: When the enemy plays a minion" in the list of what their trap can be meant the reader (a critic, 2026-12-23)."""
from __future__ import annotations

import pytest

from src.engine.hearthstone_core import CARDS, LIFE, Move
from src.table.games.hearthstone import GAME, printed
from tests.table.test_hearthstone import hold, lay, stand, table


def test_every_card_says_what_burning_it_does():
    """Echo dealt 1 damage as it was burned and did not say so."""
    for d in CARDS.values():
        for across in (False, True):
            said = printed(d, across=across)
            assert (said["ember"] is not None, said["glow"] is not None, said["trap"] is not None) == (
                d.ember is not None, d.glow is not None or d.glow_aura is not None, d.is_trap), (d.name, across)


def said(game, seat: str) -> dict[str, str]:
    """What each card in sight says to whoever sits at ``seat``."""
    return {c["name"]: c.get("across", c["text"]) for c in GAME.board(game, seat)["cards"].values()}


def test_you_is_whoever_reads_a_card_and_only_what_is_theirs_is_turned():
    game, me, foe = table("Warlock", "Hunter")
    g = game.core
    stand(game, me, "banner_bearer"), stand(game, foe, "pack_leader")
    lay(game, me, "coal_thrower"), lay(game, foe, "stone_breaker"), hold(game, me, "oath"), hold(game, foe, "ambush")
    g.sides[foe].weapon, g.sides[foe].blade = g.make("ember_blade"), [2, 2]
    g.sides[me].grave.append(g.make("pit_lord")), g.sides[foe].grave.append(g.make("last_rites"))
    [snare] = lay(game, foe, "snare", down=True)
    mine, theirs = said(game, "p1"), said(game, "p2")
    for name in ("Banner Bearer", "Coal Thrower", "Golden Oath", "Pit Lord", "Dark Bargain", "Enma the Unburnt"):
        d = next(d for d in CARDS.values() if d.name == name)
        assert mine[name] == printed(d)["text"] and theirs.get(name, d.across) == d.across, name
    assert mine["Old Fox"] == "Beast. Their other Beasts have +1 Attack."
    assert mine["Stone Breaker"] == "When played: They melt a stone in your hearth."
    assert mine["Arrow"] == "They deal 2 damage to your hero."
    assert mine["Inuo the Houndmaster"] == "They burn traps, which go off when you attack or play a minion. They attack with beasts every turn."
    assert mine["Ember Blade"] == "When played: +1 Attack for each stone they have melted this match."
    assert mine["Last Rites"] == "They destroy a minion. Ember: They may deal 2 damage to a minion."
    assert theirs["Old Fox"] == "Beast. Your other Beasts have +1 Attack." and theirs["Ambush"] == printed(CARDS["ambush"])["text"]
    unseen = {t["name"]: t["across"] for t in GAME.board(game, "p1")["foe"]["traps_unseen"]}
    assert unseen["Jaws"] == "When you play a minion, they deal 4 damage to it."
    assert str(snare) not in GAME.board(game, "p1")["cards"] and theirs["Snare"] == printed(CARDS["snare"])["text"]


def test_what_burns_over_there_is_told_to_who_reads():
    game, me, foe = table()
    [night, fire] = lay(game, foe, "falling_star", "petal_beast")
    cards = GAME.board(game, "p1")["cards"]
    assert cards[str(night)]["ember_across"] == "They deal 2 damage to your hero." and cards[str(night)]["ember"] == "Deal 2 damage to the enemy hero."
    assert cards[str(fire)]["ember_across"] is None
    assert "ember_across" not in GAME.board(game, "p2")["cards"][str(night)]


def test_a_minion_that_changes_sides_speaks_for_its_new_owner():
    game, me, foe = table("Priest", "Hunter")
    fox, [whisper] = stand(game, foe, "pack_leader"), hold(game, me, "whisper")
    game.core.sides[me].mana = 9
    assert said(game, "p1")["Old Fox"] == CARDS["pack_leader"].across
    game.core.do(Move("play", whisper, fox))
    assert said(game, "p1")["Old Fox"] == CARDS["pack_leader"].text and said(game, "p2")["Old Fox"] == CARDS["pack_leader"].across


def test_one_of_their_dead_that_comes_to_you_speaks_for_you():
    game, me, foe = table("Priest", "Hunter")
    g = game.core
    g.sides[foe].grave.append(g.make("pack_leader"))
    [call] = hold(game, me, "call_back")
    g.sides[me].mana = 9
    assert said(game, "p1")["Old Fox"] == CARDS["pack_leader"].across
    g.do(Move("play", call))
    board = GAME.board(game, "p1")
    assert [board["cards"][i]["name"] for i in board["ask"]["cards"]] == ["Old Fox"] and said(game, "p1")["Old Fox"] == CARDS["pack_leader"].text


@pytest.mark.parametrize("key", ["jaws", "stone_breaker", "Hunter"])
def test_what_the_other_reading_says_comes_true(key):
    """The three the critic read: whose minion, whose stone and whose hero it is."""
    game, me, foe = table("Hunter", "Mage")
    g, theirs = game.core, game.core.sides[foe]
    if key == "jaws":  # "When you play a minion, they deal 4 damage to it."
        lay(game, me, key, down=True)
        g.do(Move("end"))
        [mine] = hold(game, foe, "old_river")
        theirs.mana = 10
        g.do(Move("play", mine))
        assert g.minion(mine)[1].hp == CARDS["old_river"].hp - 4
    elif key == "stone_breaker":  # "They melt a stone in your hearth."
        [stone], [breaker] = lay(game, foe, "echo"), hold(game, me, key)
        g.sides[me].mana = 9
        g.do(Move("play", breaker, stone))
        assert not theirs.hearth
    else:  # "They deal 2 damage to your hero."
        g.sides[me].mana = 9
        g.do(g.powers(me)[0])
        assert theirs.life == LIFE - 2
