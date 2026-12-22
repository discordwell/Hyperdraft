"""The rules around the cards: who is asked, what an answer does to an attack, and what stays hidden."""
from __future__ import annotations

import random

import pytest

from src.ai.core.fork import fork_for_seat
from src.ai.yugioh import bot
from src.ai.yugioh.port import HAND, PORT, SEATS, new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
from src.table.game import Setup
from src.table.games.yugioh import GAME
from src.table.match import Match
from tests.yugioh_scene import Scene


def test_a_face_down_card_is_asked_about_when_it_could_answer_whatever_it_is():
    """The other side must not learn from being kept waiting, or not, what lies there."""
    def struck(lies: str, other: str) -> Scene:
        return Scene(mine=["Luster Dragon"], theirs=["Sangan"], their_backs=[lies], their_deck=[other], plain=False).do(
            "attack", "Luster Dragon", "their Sangan")

    trap, dud = struck("Mirror Force", "Trade-In"), struck("Trade-In", "Mirror Force")
    assert trap.asked == dud.asked == (1, "respond")
    assert [m[0] for m in trap.moves()] == ["answer", "pass"] and [m[0] for m in dud.moves()] == ["pass"]
    assert struck("Trade-In", "Pot of Greed").asked == (0, "main")  # nothing in that deck answers an attack


def test_a_card_answers_from_the_turn_after_it_was_set():
    s = Scene(hand=["Sakuretsu Armor"], theirs=["Luster Dragon"], mine=["Sangan"], their_deck=["Kuriboh"], deck=["Kuriboh"])
    s.do("set", "Sakuretsu Armor").do("end").do("attack", "their Luster Dragon", "Sangan")
    assert s.asked == (0, "respond")
    s.do("answer", "Sakuretsu Armor", *next(m[2] for m in s.moves("answer")))
    assert s.at("their Luster Dragon") == "grave" and s.at("Sangan") == "field" and s.life == (8000, 8000)


def test_an_answer_can_be_answered():
    s = Scene(mine=["Luster Dragon"], theirs=["Sangan"], backs=["Seven Tools of the Bandit"], their_backs=["Mirror Force"])
    s.do("attack", "Luster Dragon", "their Sangan").do("answer", "their Mirror Force")
    assert s.asked == (0, "respond")
    s.do("answer", "Seven Tools of the Bandit")
    assert s.at("Luster Dragon") == "field" and s.at("their Sangan") == "grave" and s.life == (7000, 7100)


def test_an_attacker_whose_target_is_gone_may_attack_again():
    s = Scene(mine=["Luster Dragon"], theirs=["Sheep Token/def", "Sangan"], their_backs=["Enemy Controller"])
    s.do("attack", "Luster Dragon", "their Sheep Token")
    give_up = next(m for m in s.moves("answer") if len(m[2]) == 2 and m[2][0] == "their Sheep Token")
    s.do("answer", "their Enemy Controller", *give_up[2])
    assert s.at("Luster Dragon") == "their field"
    s = Scene(mine=["Luster Dragon", "Spear Dragon"], theirs=["Sangan", "Kuriboh"], their_backs=["Ring of Destruction"])
    s.do("attack", "Luster Dragon", "their Sangan").do("answer", "their Ring of Destruction", "their Sangan")
    while s.asked[1] == "choice":
        s.pick(*s.moves("pick")[0][2])
    assert s.can("attack", "Luster Dragon", "their Kuriboh")


def test_a_summon_closes_the_battle_and_a_quick_card_does_not():
    s = Scene(mine=["Luster Dragon", "Spear Dragon"], theirs=["Sangan", "Kuriboh"], hand=["Rush Recklessly", "Mystic Tomato"])
    s.do("attack", "Luster Dragon", "their Sangan").do("play", "Rush Recklessly", "Luster Dragon")
    assert s.can("attack", "Spear Dragon")
    s.do("summon", "Mystic Tomato")
    assert not s.moves("attack")


@pytest.mark.parametrize("decks", [("goat", "warrior"), ("burn", "monarch"), ("dragon", "goat")])
def test_what_a_side_sees_is_the_same_whatever_the_hidden_cards_are(decks):
    """Deal everything a side cannot see anew: its board, its moves and the words it hears must not change."""
    rng = random.Random(4)
    game = new_game(*(DECKS[k] for k in decks), 11)
    for _ in range(160):
        d = PORT.decision(game)
        if d is None:
            break
        for seat in SEATS:
            dealt = fork_for_seat(game, seat, PORT, rng)
            assert GAME.board(dealt, seat) == GAME.board(game, seat)
            assert GAME.unseen(dealt, seat, SEATS[1 - SEATS.index(seat)]) == GAME.unseen(game, seat, SEATS[1 - SEATS.index(seat)])
            if seat == d.seat and d.kind != "choice":
                assert [(a.id, a.label, a.disabled_reason) for a in HAND.legal(dealt, d)] == [
                    (a.id, a.label, a.disabled_reason) for a in HAND.legal(game, d)]
        move = rng.choice(PORT.legal(game, d))
        other = SEATS[1 - SEATS.index(d.seat)]
        if move.kind == "set":  # what was given up for it is named, and may be another of the same
            assert GAME.heard(game, move).count(game.duel.name[move.source]) <= sum(
                game.duel.name[t] == game.duel.name[move.source] for t in move.targets)
        assert PORT.apply(game, move).ok, other


def test_a_card_that_fails_to_reach_the_field_is_no_monster_on_it():
    """Solemn Judgment undoes a summon: the monster was never there, so what it does when summoned does not happen."""
    s = Scene(hand=["Breaker the Magical Warrior"], their_backs=["Solemn Judgment", "Mirror Force"])
    s.do("summon", "Breaker the Magical Warrior").do("answer", "their Solemn Judgment")
    assert s.at("Breaker the Magical Warrior") == "grave" and s.life == (8000, 4000) and not s.moves("use")


def test_running_out_of_cards_loses():
    s = Scene(their_deck=[])
    s.d.deck[1] = []
    s.do("end")
    assert s.d.over is not None and s.d.over[0] == 0 and Y.moves(s.d) == []


def test_a_guess_at_a_card_that_let_something_pass():
    """Right: the card is destroyed. Wrong: it stays, still hidden, and the guess costs life. Once a turn."""
    def watched(*backs: str) -> Scene:
        s = Scene(mine=["Luster Dragon", "Spear Dragon"], theirs=["Sangan"], their_backs=backs)
        assert not s.moves("guess")  # it has seen nothing yet
        s.do("attack", "Luster Dragon", "their Sangan")
        return s.let() if s.asked == (1, "respond") else s

    s = watched("Mirror Force", "Trade-In")
    assert {m[2][0] for m in s.moves("guess", "their Mirror Force")} == {"attack", "summon", "neither"}
    s.do("guess", "their Mirror Force", "summon")
    assert s.at("their Mirror Force") == "their field" and "their Mirror Force" not in s.d.known and s.life[0] == 8000 - Y.GUESS_COST
    assert not s.moves("guess") and s.can("attack", "Spear Dragon")  # the battle goes on
    s.do("end").do("end")
    assert {m[2][0] for m in s.moves("guess", "their Mirror Force")} == {"attack", "neither"}  # what is known now is not asked
    s = watched("Mirror Force").do("guess", "their Mirror Force", "attack")
    assert s.at("their Mirror Force") == "grave" and s.life[0] == 8000
    s = watched("Trade-In", "Mirror Force").do("guess", "their Trade-In", "neither")
    assert s.at("their Trade-In") == "grave"
    s = watched("Ring of Destruction").do("guess", "their Ring of Destruction", "summon")  # it answers both
    assert s.at("their Ring of Destruction") == "grave"


def test_a_card_that_brings_a_monster_back_asks_which_one_then_how_it_stands():
    """On the page the monster touched always came back in defence: only a card out of the hand has a place it is put in."""
    game = new_game(DECKS["goat"], DECKS["warrior"], 1)
    game.duel = Scene(hand=["Monster Reborn", "Sangan"], grave=["Luster Dragon"], theirs=["Kuriboh"]).d
    moves = HAND.legal(game, PORT.decision(game))
    back = [m for m in moves if m.kind == "play" and m.source == "Monster Reborn"]
    assert [(m.placement, m.targets) for m in back] == [(None, ("Luster Dragon",))] * 2
    assert len({m.modes for m in back}) == 2 and {m.label.rsplit(", ", 1)[1] for m in back} == {"in attack", "in defence"}
    assert {m.placement for m in moves if m.source == "Sangan"} == {"atk", "set"}


def test_a_look_ahead_shows_the_attack_through():
    """Resting on an attack shows what comes of it when it is let happen, unsure where the other side may answer."""
    match = Match("6" * 16, Setup("yugioh", ("goat", "warrior"), 0, "regular", 9))
    d = match.game.duel = Scene(mine=["Luster Dragon"], theirs=["Sangan", "Kuriboh/set"], their_backs=["Trade-In"],
                                their_deck=["Mirror Force"], plain=False).d
    match._settle([])  # the match lists the moves of the position it was handed
    match._publish()
    assert d.ask.seat == 0
    seen = match.preview("attack:Luster Dragon:their Sangan")
    assert not seen["sure"] and seen["board"]["foe"]["life"] == 7100
    seen = match.preview("attack:Luster Dragon:their Kuriboh")
    assert not seen["sure"] and seen["board"]["you"]["life"] in (8000, {"unsure": True})


def test_a_bot_does_not_throw_its_monster_away_to_end_the_turn_sooner():
    """Ending the turn was looked at a turn longer than playing on, so Cannon Soldier shot itself on turn 1."""
    traps = ["Ring of Destruction", "Just Desserts", "Nightmare Wheel"]
    s = Scene(mine=["Cannon Soldier"], backs=traps, hand=["Stealth Bird"], deck=DECKS["burn"].main[:30],
              their_hand=["Luster Dragon", "Masked Dragon", "Masked Dragon", "Armed Dragon LV7", "Lightning Vortex"],
              their_deck=DECKS["dragon"].main[:30], turn=1, plain=False)
    s.d.summoned = True
    assert s.can("use", "Cannon Soldier", "Cannon Soldier")
    assert [bot.think(s.d, 0, random.Random(n), bot.HARD)[0] for n in range(3)] == ["end"] * 3


def test_what_wrong_guesses_ruled_out_still_leaves_a_spell_or_trap():
    """With nothing left that fitted, a face-down card was dealt as any card at all, and a Kuriboh there broke the match."""
    s = Scene(mine=["Luster Dragon"], their_backs=["Mirror Force", "Trade-In"], their_hand=["Kuriboh"] * 3, plain=False)

    def dealt() -> set[tuple[str, str]]:
        out = set()
        for n in range(30):
            d = s.d.copy()
            Y.redeal(d, 0, random.Random(n))
            out.add((d.name["their Mirror Force"], d.name["their Trade-In"]))
        return out

    s.d.spell("their Trade-In").seen = (("attack", 1900), (Y.NOT, "attack"))
    assert dealt() == {("Mirror Force", "Trade-In")}
    s.d.spell("their Trade-In").seen = tuple((Y.NOT, what) for what in Y.GUESSES)  # nothing fits
    assert dealt() == {("Mirror Force", "Trade-In"), ("Trade-In", "Mirror Force")}


def test_a_sorcerer_does_not_banish_a_sheep_of_his_own():
    """The learned judge counts a Sheep a little below nothing, and Hard was seen banishing its own."""
    s = Scene(mine=["Chaos Sorcerer", "Sheep Token/def"], theirs=["Luster Dragon"])
    assert s.can("use", "Chaos Sorcerer", "Sheep Token")
    tried = [m[2] for m in bot.worth_trying(s.d, 0, s.moves()) if m[0] == "use"]
    assert tried == [("their Luster Dragon",)]
