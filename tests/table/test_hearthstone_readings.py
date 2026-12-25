"""On a card across the table "you" is the one who reads it. Their Old Fox said "Your other Beasts have +1 Attack" and meant
theirs, and "Jaws: When the enemy plays a minion" in the list of what their trap can be meant the reader (a critic, 2026-12-23)."""
from __future__ import annotations

from src.engine.hearthstone_core import CARDS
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
