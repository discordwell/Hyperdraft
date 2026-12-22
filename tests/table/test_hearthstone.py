"""Hearthstone's own rules, played through its port: the hearth, what works there, and what the other seat may know."""
from __future__ import annotations

import json
import random

import pytest

from src.ai.hearthstone.bot import Bot
from src.ai.hearthstone.port import HAND, PORT, Hearth, deal, move_id
from src.cards.hearth.decks import CLASSES
from src.engine.hearthstone_core import CARDS, FIRE, HEARTH_MAX, Card, Minion, Move, Stone
from src.table.games.hearthstone import GAME


def table(mine: str = "Mage", theirs: str = "Warrior") -> tuple[Hearth, int, int]:
    """A match past the mulligan with empty hands and hearths, ``mine`` to move: the match, its seat, the other."""
    game = next(m for m in (deal(mine, theirs, seed) for seed in range(99)) if m.core.first == 0)
    g = game.core
    while g.phase == "mulligan":
        g.do(Move("done"))
    for s in g.sides:
        s.hand, s.hearth = [], []
    return game, 0, 1


def hold(game: Hearth, seat: int, *keys: str) -> list[int]:
    cards = [game.core.make(k) for k in keys]
    game.core.sides[seat].hand += cards
    return [c.id for c in cards]


def lay(game: Hearth, seat: int, *keys: str, down: bool = False) -> list[int]:
    stones = [Stone(game.core.make(k), down) for k in keys]
    game.core.sides[seat].hearth += stones
    return [s.id for s in stones]


def stand(game: Hearth, seat: int, key: str) -> int:
    m = Minion(game.core.new_id(), CARDS[key])
    m.sick = False
    game.core.sides[seat].board.append(m)
    return m.id


def make(game: Hearth, id: str) -> None:
    listed = {a.id: a for a in HAND.legal(game, HAND.decision(game))}
    done = HAND.apply(game, listed[id])
    assert done.ok, done.reason


def refused(game: Hearth, id: str) -> str | None:
    return next((a.disabled_reason for a in HAND.legal(game, HAND.decision(game)) if a.id == id), None)


def test_a_burned_card_is_mana_now_and_every_turn_after():
    game, me, foe = table()
    s = game.core.sides[me]
    first, second = hold(game, me, "ember_mountain", "old_river")
    before = s.mana
    make(game, f"burn:{first}")
    assert s.mana == before + 1
    assert refused(game, f"burn:{second}") and refused(game, f"take:{first}"), "the hearth is tended once a turn"
    make(game, "end")
    make(game, "end")
    assert s.mana == FIRE + 1
    make(game, f"take:{first}")
    assert [c.id for c in s.hand if c.id == first] and not s.hearth and s.mana == FIRE
    assert refused(game, f"burn:{second}")


def test_a_trap_waits_face_down_springs_once_and_stays_as_a_stone():
    game, me, foe = table("Hunter", "Hunter")
    keg = hold(game, me, "powder_keg")[0]
    make(game, f"burn:{keg}")
    make(game, "end")
    wolf = stand(game, foe, "pack_mother")
    hero = game.core.sides[me].hero_id
    make(game, f"attack:{wolf}:{hero}")
    health = lambda: game.core.minion(wolf)[1].hp
    assert health() == CARDS["pack_mother"].hp - 2
    assert [(s.id, s.down) for s in game.core.sides[me].hearth] == [(keg, False)]
    make(game, "end")
    make(game, "end")
    make(game, f"attack:{wolf}:{hero}")
    assert health() == CARDS["pack_mother"].hp - 2


def test_nothing_of_the_enemys_hidden_cards_reaches_the_player():
    """Neither the board, the words of a step, its beats nor a preview says what was burned face down or is held."""
    game, foe, me = table("Hunter", "Mage")
    seat = ("p1", "p2")[me]
    game.core.sides[foe].deck = [c for c in game.core.sides[foe].deck if c.key != "jaws"]
    game.core.sides[me].deck = [c for c in game.core.sides[me].deck if c.key != "jaws"]
    jaws, other = hold(game, foe, "jaws", "jaws")
    burn = next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == f"burn:{jaws}")
    before = Hearth(game.core.clone())
    PORT.apply(game, burn)
    seen = [burn.label, GAME.board(game, seat), GAME.beats(before, game, burn, seat), GAME.tell(GAME.board(game, seat)),
            GAME.heard(before, burn)]
    assert "Jaws" not in json.dumps(seen)
    assert str(other) not in GAME.board(game, seat)["cards"]


def test_dealing_the_unseen_again_keeps_all_that_is_known():
    game, foe, me = table("Hunter", "Mage")
    seat = ("p1", "p2")[me]
    keys = {"jaws", "snare", "ambush", "powder_keg"}
    trap = next(c for c in game.core.sides[foe].deck if c.key in keys)
    game.core.sides[foe].deck.remove(trap)
    game.core.sides[foe].hearth.append(Stone(trap, True))
    game.core.draw(foe, 4)
    held = lambda g: sorted(c.key for s in (g.sides[foe],) for c in [*s.deck, *s.hand, *(x.card for x in s.hearth)])
    seen, was, guesses = GAME.board(game, seat), held(game.core), set()
    for i in range(20):
        fork = Hearth(game.core.clone())
        PORT.redeal(fork, seat, random.Random(i))
        assert GAME.board(fork, seat) == seen
        assert held(fork.core) == was
        guesses.add(fork.core.sides[foe].hearth[0].card.key)
        assert guesses <= keys, "a face-down stone is some trap"
    assert len(guesses) > 1


def test_a_card_that_melts_a_stone_asks_which():
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana = 5
    dear, cheap = lay(game, me, "old_river", "coal_thrower")
    pour = hold(game, me, "pour")[0]
    hero = game.core.sides[foe].hero_id
    make(game, f"play:{pour}:{hero}")
    assert HAND.decision(game).kind == "choice"
    assert {a.targets for a in HAND.legal(game, HAND.decision(game))} == {(str(dear),), (str(cheap),)}
    make(game, f"pick:{dear}")
    assert game.core.sides[foe].life == 20
    assert [s.id for s in game.core.sides[me].hearth] == [cheap]


def test_a_question_moves_no_card_on_the_board():
    """The page takes the first place a card is named in for where it stands."""
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana = 5
    lay(game, me, "old_river", "coal_thrower")
    before = {id: at for at, id in enumerate_places(GAME.board(game, "p1"))}
    make(game, f"play:{hold(game, me, 'pour')[0]}:{game.core.sides[foe].hero_id}")
    board = GAME.board(game, "p1")
    assert board["ask"]["cards"]
    after = {id: at for at, id in enumerate_places(board)}
    assert {id: after[id] for id in before} == before


def enumerate_places(board: dict) -> list[tuple[str, str]]:
    """Every place and the card named there, the last place first."""
    out = []

    def walk(value, path):
        if isinstance(value, str) and value in board["cards"]:
            out.append((path, value))
        elif isinstance(value, list):
            for v in value:
                walk(v, path)
        elif isinstance(value, dict):
            for key, v in value.items():
                if key != "cards" or path:
                    walk(v, f"{path}.{key}")

    walk(board, "")
    return out[::-1]


def test_a_stone_played_from_the_hearth_is_taken_back_and_played():
    game, me, foe = table()
    s = game.core.sides[me]
    [stone] = lay(game, me, "ember_mountain")
    lay(game, me, *["old_river"] * 8)
    s.mana = 9
    by_steps = game.copied()
    make(by_steps, f"take:{stone}")
    straight = [a for a in HAND.legal(game, HAND.decision(game)) if a.id.startswith("back+") and a.source == str(stone)]
    after = {a.id: a for a in HAND.legal(by_steps, HAND.decision(by_steps)) if a.kind == "play" and a.source == str(stone)
             and not a.disabled_reason}
    assert straight and {a.id for a in straight} == {f"back+{id}" for id in after}
    make(game, straight[0].id)
    make(by_steps, straight[0].id.removeprefix("back+"))
    assert HAND.facts(game) == HAND.facts(by_steps)


def test_one_of_two_like_stones_played_at_once_is_named_once():
    """It read "Take back Five Stars no. 1 and play itPlay Five Stars" (2026-12-22)."""
    game, me, foe = table("Shaman")
    lay(game, me, *["five_stars"] * 2, *["old_river"] * 6)
    game.core.sides[me].mana = 9
    said = [a.label for a in HAND.legal(game, HAND.decision(game)) if a.id.startswith("back+") and "Five Stars" in a.label]
    assert said == ["Take back Five Stars no. 1 and play it", "Take back Five Stars no. 2 and play it"]


@pytest.mark.parametrize("cls", CLASSES)
def test_every_move_of_every_deck_can_be_made_and_is_told_apart(cls):
    """Whole matches of any legal moves: no card fails, no two moves read the same, no card is lost or doubled."""
    rng = random.Random(CLASSES.index(cls))
    for seed in range(4):
        game = deal(cls, rng.choice(CLASSES), seed)
        g = game.core
        for _ in range(500):
            if g.over:
                break
            listed = [a for a in HAND.legal(game, HAND.decision(game)) if a.disabled_reason is None]
            labels = [a.label for a in listed]
            assert len(set(labels)) == len(labels), sorted(labels)
            done = HAND.apply(game, rng.choice(listed))
            assert done.ok, done.reason
            for s in g.sides:
                assert s.mana >= 0 and len(s.hearth) <= HEARTH_MAX
            ids = [c.id for s in g.sides for c in (*s.deck, *s.hand, *s.grave, *(x.card for x in s.hearth), *s.board)]
            assert len(set(ids)) == len(ids)
        assert g.over


def test_the_lines_weighed_for_a_visiting_ai_do_not_hang_on_what_it_cannot_see():
    """They were found in a deal of the hidden cards and then spelled out in the true match, where a face-down trap may
    be another: it broke, or would have told which trap it is (2026-12-22)."""
    def seen(trap: str, seed: int) -> list[list[str]]:
        game, me, foe = table("Warrior", "Hunter")
        for key in ("red_mask", "anvil_brute", "forge_maiden"):
            stand(game, me, key)
        stand(game, foe, "pack_leader")
        # The same cards, only which of them lies in the hearth differs.
        kept = [c for c in game.core.sides[foe].deck if c.key not in ("snare", "powder_keg")]
        other = "powder_keg" if trap == "snare" else "snare"
        first = next(c for c in game.core.sides[foe].deck if c.key == "snare")
        second = next(c for c in game.core.sides[foe].deck if c.key == "powder_keg")
        game.core.sides[foe].deck = kept + [second._replace(key=other)]
        game.core.sides[foe].hearth.append(Stone(first._replace(key=trap), True))
        return [[a.label for a in line] for line in GAME.lines(game, "p1", "Warrior", 5.0, seed)]

    for seed in range(12):
        assert seen("snare", seed) == seen("powder_keg", seed)


def test_a_hearth_keeper_gives_the_second_burn_however_it_comes_into_play():
    """Called out of the hearth it gave none in that turn; played from the hand it did (a player's match, 2026-12-22)."""
    game, me, foe = table("Warlock", "Mage")
    s = game.core.sides[me]
    s.mana = 9
    first, second, lord = hold(game, me, "coal_thrower", "old_river", "demon_gate")
    make(game, f"burn:{first}:{game.core.sides[foe].hero_id}")
    [keeper] = lay(game, me, "hearth_keeper")
    assert refused(game, f"burn:{second}")
    make(game, f"play:{lord}")
    make(game, f"pick:{keeper}")
    assert not refused(game, f"burn:{second}")


def test_life_stops_at_nothing():
    """Heroes ended on -1 and -2 (a player's match, 2026-12-22)."""
    game, me, foe = table("Hunter", "Mage")
    game.core.sides[foe].life = 1
    make(game, f"attack:{stand(game, me, 'horned_king')}:{game.core.sides[foe].hero_id}")
    assert game.core.over and game.core.sides[foe].life == 0


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_bot_plays_a_card_that_asks_something_first(level):
    """Halfway through, before the stone is chosen, Molten Steel has done nothing, and the search dropped it there."""
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana, game.core.sides[foe].life = 2, 10
    lay(game, me, "coal_thrower", "old_river", "lantern_goblin")
    hold(game, me, "pour", *["anvil_brute"] * 3)
    bot = Bot(me, level, random.Random(1))
    while not game.core.over and game.core.active == me:
        make(game, move_id(bot.move(game.core)))
    assert game.core.winner == me


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_bot_does_not_forget_a_blow_that_costs_nothing(level):
    """On Hard one turn in twenty-five ended with a minion idle before an open hero (forty matches, 2026-12-22)."""
    game, me, foe = table("Paladin", "Mage")
    game.core.sides[me].mana = 0
    game.core.sides[me].tended = True
    for _ in range(5):
        stand(game, me, "retainer")
    bot = Bot(me, level, random.Random(2))
    while game.core.active == me:
        make(game, move_id(bot.move(game.core)))
    assert game.core.sides[foe].life == 25
