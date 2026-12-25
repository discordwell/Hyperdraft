"""What the opponent in Nine Fires, and the lines a visiting AI is given, must not do. Above each test: what a player saw, and when (December 2026)."""
from __future__ import annotations

import random
from math import inf

import pytest

from src.ai.hearthstone.bot import Bot
from src.ai.hearthstone.port import HAND, Hearth, move_id
from src.ai.hearthstone.win import Eyes
from src.engine.hearthstone_core import CARDS, LIFE, Card, Game, Stone
from src.table.games.hearthstone import GAME
from src.table.guest import Guest, Seat, new_code
from src.table.thinking import look_twice, think, weigh
from tests.table.nine_fires import hold, lay, legal, make, seated, stand, table


def plays(game: Hearth, level: str, seed: int = 1) -> tuple[Game, Game, list[str]]:
    """Its turn on a copy: the game as the turn ends, just before that, and its moves."""
    game = game.copied()
    g, line = game.core, []
    bot, turn, before = Bot(g.active, level, random.Random(seed)), g.turn, g
    while not g.over and g.turn == turn:
        before = g.clone()
        line.append(move_id(bot.move(g)))
        make(game, line[-1])
    return g, before, line


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_bot_takes_what_lies_open(level):
    """One turn in twenty-five ended with a minion idle before an open hero; the Warrior never swung a fresh sword; Molten Steel, which asks which
    stone, was not played at all (22nd)."""
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana, game.core.sides[me].tended = 0, "burn"
    stand(game, me, *["retainer"] * 4)
    game.core.equip(me, game.core.make("ember_blade"))
    assert plays(game, level)[0].sides[foe].life == LIFE - 4 * CARDS["retainer"].atk - CARDS["ember_blade"].atk

    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana, game.core.sides[foe].life = 2, 10
    lay(game, me, "coal_thrower", "old_river", "lantern_goblin")
    hold(game, me, "pour", *["anvil_brute"] * 3)
    assert plays(game, level)[0].winner == me


@pytest.mark.parametrize("level", ["regular", "hard"])
@pytest.mark.parametrize("cls, key", [("Priest", "last_rites"), ("Warrior", "hammer_ring")])
def test_a_bot_burns_for_the_mana_and_spares_its_own(cls, key, level):
    """The only minion its Ember could hit was its own, so it never burned the card (22nd)."""
    game, me, _ = table(cls)
    goblin, (burned, guardian) = stand(game, me, "lantern_goblin"), hold(game, me, key, "temple_guardian")
    game.core.sides[me].mana = CARDS["temple_guardian"].cost - 1
    _, before, line = plays(game, level)
    assert {f"burn:{burned}", f"play:{guardian}"} <= set(line) and goblin in [m.id for m in before.sides[me].board]


def test_hard_takes_the_win_on_the_table():
    """22 life and nothing in the way: the five strike for 17, the Dagger for 1, and Red Cut deals 4 after another card. Hard struck first and had
    no other card left for it; it missed two sure wins in five (22nd). And a visiting AI is told the same win."""
    game, me, foe = table("Rogue", "Priest")
    s, f = game.core.sides
    s.life, s.mana, f.life, game.core.turn = 27, 4, 22, 16
    stand(game, me, "night_smuggler", "throat_cutter", "ashborn_falconer", "grandmaster", "ashborn_falconer")
    s.weapon, s.blade = game.core.make("dagger"), [1, 1]
    hold(game, me, "red_cut", "lantern_goblin")
    lay(game, me, "first_strike", "lone_shadow", "red_cut", "strike_force", "smoke_bomb", "twin_knives")
    stand(game, foe, "smoke_drinker")
    lay(game, foe, "temple_guardian", "whisper", "call_back", "last_rites")
    assert all(plays(game, "hard", seed)[0].winner == me for seed in range(2))
    for move in GAME.sure(game, "p1", 5.0, 1):
        assert HAND.apply(game, move).ok
    assert game.core.winner == me


def test_hard_wins_by_the_blow_it_has_and_not_by_the_empty_deck_after_it():
    """Against 1 life with an empty deck it ended its turn with ten Attack standing there: the deck would kill as well (24th)."""
    game, me, foe = table("Priest", "Paladin")
    s, f = game.core.sides
    s.mana, f.life, f.deck, game.core.turn = 2, 1, [], 30
    stand(game, me, "retainer", "retainer", "ash_gleaner", "banner_bearer")
    hold(game, me, "ash_reader", "ash_reader", "bell_ringer", "temple_guardian", "coal_thrower")
    lay(game, me, "candle_priestess")
    stand(game, foe, "wandering_healer")
    end, _, _ = plays(game, "hard")
    assert (end.winner, f.life > 0) == (me, True) and end.sides[foe].life == 0


def test_no_turn_ends_open_to_a_win_in_plain_sight():
    """The Hunter's five strike for 11, and the Spirit Steed in its hearth brings 5 more, enough for the Rogue's 16 life. Hard melted a sprung trap
    and left the Steed; and a guest who asked about ending the turn there was told of a win (22nd)."""
    game, me, foe = table("Rogue", "Hunter")
    s, f = game.core.sides
    s.life, s.mana, f.life, game.core.turn = 16, 5, 3, 13
    hold(game, me, "roof_runner", "twin_knives")
    lay(game, me, "night_smuggler", "ashborn_falconer", "ashborn_falconer", "stone_breaker")
    stand(game, foe, "pack_leader", "trapper", "hearth_keeper", "hound")
    lay(game, foe, "jaws", "spirit_steed", "ashborn_falconer", "pack_mother")
    lay(game, foe, "powder_keg", "ambush", down=True)
    dies = lambda g: (eyes := Eyes(g)).dies(eyes.world, 4000)  # whether what lies open kills the side to move if it ends its turn here
    assert dies(game.core) and not dies(plays(game, "hard")[1])

    end = (legal(game)["end"],)
    assert GAME.at_risk(game, "p1")
    [w] = look_twice(GAME, game, "p1", weigh(GAME, game, "p1", [end], 1, tries=12), 1, own=[end], deals=12)
    assert w.won > 0 and w.struck == w.looked > 0 and w.mean == 0
    chair = Seat(seated(game, guest=0), Guest(new_code()))
    assert any("They then win at once" in think(chair, seconds, [end]) for seconds in (2.0, 25.0)), "a busy machine plays too few deals in two"


def test_a_sure_win_counts_on_nothing_hidden():
    """Promise: the dragon's 7 are enough, but not where the stone that lies face down may be a Snare; nor does a card still to be drawn count."""
    game, me, foe = table("Mage", "Hunter")
    game.core.sides[foe].life, game.core.sides[me].mana = 7, 2
    stand(game, me, "red_sky_dragon")
    assert Eyes(game.core).winning(2000)
    for trap in ("snare", "ambush"):
        look = game.copied()
        lay(look, foe, trap, down=True)
        assert Eyes(look.core).winning(2000) is None
    game.core.sides[foe].life, game.core.sides[me].mana = 13, 5
    hold(game, me, "lantern_goblin")
    game.core.sides[me].deck[-1] = Card(9002, "falling_star")
    assert Eyes(game.core).winning(2000) is None
    hold(game, me, "falling_star")
    assert Eyes(game.core).winning(2000)


def test_the_lines_for_a_guest_do_not_hang_on_the_hidden():
    """They were found in a deal of the hidden cards and then spelled out in the true match, where a face-down trap may be another: it broke, or would
    have told which trap it is (22nd)."""
    def seen(trap: str, seed: int) -> list[list[str]]:
        game, me, foe = table("Warrior", "Hunter")
        stand(game, me, "red_mask", "anvil_brute", "forge_maiden")
        stand(game, foe, "pack_leader")
        s = game.core.sides[foe]
        first, second = (next(c for c in s.deck if c.key == key) for key in ("snare", "powder_keg"))
        # The same cards, only which of them lies in the hearth differs.
        s.deck = [c for c in s.deck if c.key not in ("snare", "powder_keg")] + [second._replace(key="powder_keg" if trap == "snare" else "snare")]
        s.hearth.append(Stone(first._replace(key=trap), True))
        return [[a.label for a in line] for line in GAME.lines(game, "p1", "Warrior", inf, seed)]  # no clock: one that runs out leaves only "End turn"

    assert all(seen("snare", seed) == seen("powder_keg", seed) for seed in range(6))
