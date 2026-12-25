"""The rules around the cards: who is asked, what an answer does to an attack, and what stays hidden."""
from __future__ import annotations

import random

import pytest

from src.ai.core.fork import fork_for_seat
from src.ai.yugioh import bot, win
from src.ai.yugioh.port import HAND, PORT, SEATS, DuelGame, new_game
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


def test_the_end_of_their_turn_does_not_stop_for_a_card_that_could_only_hit_your_own():
    """2026-12-24: "Their turn ends / Let it happen", for a Typhoon whose only target was the Snatch Steal of its own side."""
    def asked(**more) -> tuple:
        return Scene(theirs=["Sangan"], backs=["Mystical Space Typhoon"], up=["Snatch Steal"], first=1, **more).do("end").asked
    assert asked() == (0, "main")
    assert asked(their_backs=["Dark Hole"]) == (0, "respond")
    assert Scene(backs=["Mystical Space Typhoon"], up=["Snatch Steal"]).can("play", "Mystical Space Typhoon", "Snatch Steal"), "in your own turn it goes"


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


def test_the_table_says_which_moves_end_the_battle_for_monsters_that_could_still_attack():
    """Snatch Steal after the first of three attacks took the other two, and nothing had said so (2026-12-22)."""
    s = Scene(mine=["Sangan", "Luster Dragon"], theirs=["Spirit Reaper/def", "Kuriboh"], hand=["Snatch Steal", "Book of Moon", "Kuriboh"])

    def ends() -> list[str]:
        return GAME.board(DuelGame(s.d), "p1")["ends_battle"]
    assert ends() == []  # no battle is on
    s.do("attack", "Luster Dragon", "their Kuriboh")
    said = ends()
    assert "play:Snatch Steal:their Spirit Reaper" in said and "summon:Kuriboh:" in said
    assert not any(m.startswith(("play:Book of Moon", "attack", "end", "turn:Sangan")) for m in said)
    s.do("attack", "Sangan", "their Spirit Reaper")
    assert ends() == []  # nobody is left to attack


@pytest.mark.parametrize("scene, move", [
    (dict(mine=["Thousand-Eyes Restrict"], theirs=["Caius the Shadow Monarch"]), ("use", "Thousand-Eyes Restrict", "their Caius the Shadow Monarch")),
    (dict(hand=["Snatch Steal"], theirs=["Caius the Shadow Monarch"]), ("play", "Snatch Steal", "their Caius the Shadow Monarch")),
    (dict(hand=["Premature Burial"], grave=["Caius the Shadow Monarch"]), ("play", "Premature Burial", "Caius the Shadow Monarch")),
    (dict(backs=["Call of the Haunted"], grave=["Caius the Shadow Monarch"]), ("play", "Call of the Haunted", "Caius the Shadow Monarch")),
])
def test_a_card_that_holds_a_monster_says_what_holds_now(scene, move):
    """A swallowed monster still told what it does when it is summoned, and Call of the Haunted that it answers an attack (2026-12-23)."""
    s = Scene(**scene).do(*move)
    board = GAME.board(DuelGame(s.d), "p1")
    card, = (board["cards"][b] for b in board["you"]["backs"] if b)
    assert s.d.name[card["holds"]] in card["says"] and "{" not in card["says"]
    assert card["text"] == Y.CARDS[card["name"]].text  # by which it is known whether it has been read
    assert not card["answers"] and not card["tributes"]


def test_the_table_says_which_monsters_would_not_attack_this_turn():
    """After the last attack a king aimed at the field still read "Attack 2400" (2026-12-23)."""
    def late(s: Scene) -> list[str]:
        return GAME.board(DuelGame(s.d), "p1")["no_attack"]
    s = Scene(mine=["Luster Dragon"], theirs=["Sangan"], hand=["Mobius the Frost Monarch", "Kuriboh", "Book of Moon"])
    assert late(s) == []
    s.do("attack", "Luster Dragon", "their Sangan")
    assert late(s) == ["Mobius the Frost Monarch", "Kuriboh"]
    s.do("summon", "Mobius the Frost Monarch", "Luster Dragon")
    assert not s.moves("attack") and late(s) == ["Kuriboh"]
    assert late(Scene(hand=["Mobius the Frost Monarch", "Kuriboh"], up=["their Gravity Bind"])) == ["Mobius the Frost Monarch"]


def test_a_raised_card_shows_what_it_does_while_another_could_go_on_top():
    """Magic Cylinder showed no number under their life as long as Chain Strike lay there too (2026-12-23)."""
    def asked(what: str, *theirs: str) -> Scene:
        s = Scene(theirs=["Luster Dragon", "Sangan"], backs=["Magic Cylinder", "Just Desserts", "Chain Strike"], their_backs=theirs, first=1, plain=False)
        return s.do(what, "their Luster Dragon" if what == "attack" else "")

    def life(s: Scene, *line: str) -> tuple[int, bool, int]:
        """Their life after a line that is only looked at, whether that is sure, and how many answers are left to add to it."""
        game = fork_for_seat(DuelGame(s.d), "p1", HAND, random.Random(1))
        for card in line:
            move = next(m for m in HAND.legal(game, HAND.decision(game)) if m.source == card)
            result, sure = GAME.foresee(game, move, "p1")
            assert result.ok
        return GAME.board(game, "p1")["foe"]["life"], sure, sum(m.kind == "answer" for m in HAND.legal(game, HAND.decision(game)))
    s = asked("attack")
    assert life(s, "Magic Cylinder") == (8000 - 1900, True, 1)
    assert life(s, "Magic Cylinder", "Chain Strike")[0] == life(s.do("answer", "Magic Cylinder"), "Chain Strike")[0] == 8000 - 1900 - 800
    assert life(asked("end"), "Just Desserts") == (8000 - 1000, True, 1)
    assert life(asked("attack", "Seven Tools of the Bandit"), "Magic Cylinder") == (8000 - 1900, False, 1)  # they may have an answer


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


def turn_of_hard(s: Scene, seed: int, mind: bot.Mind = bot.HARD) -> Y.Duel:
    """The duel at the end of this turn: Hard has played it, and the other side let everything happen."""
    d, rng = s.d.copy(), random.Random(seed)
    while d.over is None and d.turn == s.d.turn and d.ask.seat == 0:
        Y.take(d, bot.think(d, 0, rng, mind))
        while d.over is None and d.turn == s.d.turn and d.ask.seat == 1:
            Y.take(d, next((m for m in Y.moves(d) if m == Y.PASS), Y.moves(d)[0]))
    return d


def test_hard_takes_a_win_that_needs_a_small_monster_to_clear_the_way():
    """Raiza would have won, but she struck the Serpent herself and nobody was left to strike the player (seen in a match, 2026-12-22)."""
    s = Scene(mine=["Raiza the Storm Monarch", "Treeborn Frog/def"], hand=["Spirit Reaper", "Torrential Tribute"], backs=["Brain Control"],
              theirs=["Sinister Serpent/set"], life=(8500, 2400), their_grave=["Man-Eater Bug", "Chaos Sorcerer"], plain=False)
    s.d.known = frozenset(["their Sinister Serpent"])
    assert [turn_of_hard(s, n).over for n in range(8)] == [(0, "life")] * 8


@pytest.mark.parametrize("mind", [bot.HARD, bot.REGULAR])
@pytest.mark.parametrize("more, spared", [
    (dict(hand=["Heavy Storm"], backs=["Ring of Destruction"]), "Ring of Destruction"),  # as it stood, and all was lost
    (dict(hand=["Heavy Storm"], backs=["Waboku"], life=(8000, 8000)), "Waboku"),
])
def test_the_computer_never_clears_away_only_its_own_cards(mind, more, spared):
    """1400 life, two monsters that will strike for more, and nothing of theirs among the spells: Hard laid Ring of Destruction and
    then played Heavy Storm on it, for where every move loses the first one listed was taken (the owner's critic, 2026-12-25)."""
    s = Scene(**{"theirs": ["Mystic Tomato", "Gravekeeper's Guard"], "life": (1400, 7700), "plain": False, **more})
    assert [turn_of_hard(s, n, mind).side(spared) for n in range(4)] == [0] * 4


@pytest.mark.parametrize("mind", [bot.HARD, bot.REGULAR])
def test_the_computer_lets_a_blow_be_that_would_find_only_its_own_cards(mind):
    s = Scene(hand=["Raiza the Storm Monarch"], mine=["Kuriboh"], backs=["Waboku"], plain=False).do("summon", "Raiza the Storm Monarch", "Kuriboh")
    assert [bot.think(s.d, 0, random.Random(n), mind)[2] for n in range(4)] == [()] * 4


def test_hard_does_not_end_its_turn_dead_to_what_lies_open():
    """The Cannon had a charge and would have two: 2000 of its 1700 life, with Heavy Storm in hand (seen in a match, 2026-12-22)."""
    s = Scene(mine=["Lava Golem", "Ojama Token/def", "Ojama Token/def", "Ojama Token/def", "Elemental HERO Wildheart"], up=["The A. Forces", "their Wave-Motion Cannon"],
              hand=["Marauding Captain", "Marauding Captain", "Warrior Lady of the Wasteland", "Heavy Storm", "D.D. Warrior Lady", "Ring of Destruction"],
              theirs=["Spirit Reaper/def", "Giant Germ/set"], their_hand=["Stealth Bird"], their_deck=["Giant Germ", "Giant Germ", "Solar Flare Dragon"],
              grave=["Exiled Force", "Command Knight"], their_grave=["Des Koala", "Des Koala", "Marshmallon"], life=(1700, 6500), plain=False)
    s.d.spell("their Wave-Motion Cannon").mark = 1
    assert ["their Wave-Motion Cannon" in turn_of_hard(s, n).grave[1] for n in range(4)] == [True] * 4


@pytest.mark.parametrize("lies, elsewhere, sure", [("Trade-In", "Pot of Greed", True), ("Trade-In", "Mirror Force", False), ("Mirror Force", "Trade-In", False)])
def test_a_win_is_sure_only_when_no_card_of_their_deck_could_stop_it(lies, elsewhere, sure):
    """And what truly lies face-down makes no difference: nobody has seen it."""
    s = Scene(mine=["Luster Dragon"], their_backs=[lies], their_deck=[elsewhere], life=(8000, 1900), plain=False)
    assert (win.winning(s.d, 2000)[0] is not None) is sure


def test_the_search_for_a_win_stops_when_its_moves_or_the_seconds_are_used_up():
    """Four attackers before four face-down cards: one attack led to more positions than the memory held (seen in a match,
    2026-12-23). Here it is 7,477 without the bound."""
    s = Scene(mine=["Elemental HERO Stratos", "Elemental HERO Wildheart", "Elemental HERO Stratos", "Command Knight"], theirs=["Gravekeeper's Spy/set"],
              their_backs=["Torrential Tribute", "Book of Moon", "Compulsory Evacuation Device", "Brain Control"], their_deck=["Enemy Controller"] * 3,
              life=(8000, 3000), plain=False)
    line, tried = win.winning(s.d, 2000)
    assert line is None and tried < 2100
    open_field = Scene(mine=["Luster Dragon"], life=(8000, 1900), plain=False).d
    assert win.winning(open_field, 2000)[0] and win.winning(open_field, 2000, lambda: True)[0] is None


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


def test_a_sheep_that_was_stood_up_lies_down_before_a_king():
    """Hard left it standing at 0 and took 2400 (2026-12-23): it knew from standing Sheep up that turning one is bad."""
    s = Scene(mine=["Sheep Token/atk", "Sheep Token/def", "Sheep Token/def"], theirs=["Mobius the Frost Monarch", "Gravekeeper's Spy"],
              hand=["Spirit Reaper", "Chaos Sorcerer"], their_hand=["Gravekeeper's Guard", "Treeborn Frog"],
              deck=DECKS["goat"].main[:25], their_deck=DECKS["monarch"].main[:25])
    s.d.summoned = True
    assert [bot.think(s.d, 0, random.Random(n), bot.HARD) for n in range(4)] == [("turn", "Sheep Token", ())] * 4


@pytest.mark.parametrize("hand", [["Luster Dragon", "The White Stone of Legend", "Stamping Destruction", "Snatch Steal", "Blizzard Dragon"],
                                  ["Luster Dragon", "Torrential Tribute", "Ancient Rules", "The White Stone of Legend", "Blue-Eyes White Dragon"]])
def test_hard_does_not_end_its_turn_with_a_weak_monster_before_a_king(hand):
    """It ended the turn at once, with The White Stone at 300 before 2400 and five cards in hand (a match on 2026-12-24): the quick
    player would have gone on after any other move and spoiled something."""
    s = Scene(mine=["Blue-Eyes White Dragon/def", "The White Stone of Legend"], theirs=["Mobius the Frost Monarch"], hand=hand, grave=["Masked Dragon", "Mirror Force", "Trade-In"],
              their_hand=["Brain Control", "Lightning Vortex", "Treeborn Frog", "Sangan"], deck=DECKS["dragon"].main[:25], their_deck=DECKS["monarch"].main[:25], life=(7200, 8000))
    s.d.phase, s.d.mon("Blue-Eyes White Dragon").moved = "battle", s.d.turn
    for n in range(3):
        d = turn_of_hard(s, n)
        kings = [m for m in d.mons(1) if m.card.name.startswith("Mobius")]
        assert not kings or all(m.pos != Y.ATK or m.card.name != "The White Stone of Legend" for m in d.mons(0))


def test_hard_keeps_a_monster_between_itself_and_the_blow_even_when_it_is_losing():
    """At 2100 before two attackers it spent its summon on Exiled Force and stood there with an empty field (a match on 2026-12-24): what is
    usually done counted for as much as in an open match, and no move could make up for it any more."""
    hand, spent = ["Command Knight", "Exiled Force", "Don Zaloog", "Don Zaloog"], ["Elemental HERO Wildheart", "Premature Burial", "Reinforcement of the Army"]
    s = Scene(hand=hand, theirs=["Dekoichi the Battlechanted Locomotive", "Blade Knight"], their_hand=["Sangan"], their_backs=["Mystical Space Typhoon", "Snatch Steal"],
              grave=spent, their_grave=["Heavy Storm", "Book of Moon"], deck=[n for n in DECKS["warrior"].main if n not in hand + spent], their_deck=DECKS["goat"].main[5:],
              life=(2100, 8000), turn=9, plain=False)
    assert sum(bool(turn_of_hard(s, n).mons(0)) for n in range(8)) >= 6  # it was 0


def reaper_before_a_dragon() -> Scene:
    """Turn 6 of a match against Hard (2026-12-24), from its own side."""
    hand, backs, spent = ["Premature Burial"], ["Nobleman of Crossout", "Mirror Force", "Mystical Space Typhoon"], ["Ring of Destruction", "Sakuretsu Armor"]
    out = hand + backs + spent + ["Spirit Reaper", "Dekoichi the Battlechanted Locomotive"]
    return Scene(mine=["Spirit Reaper", "Dekoichi the Battlechanted Locomotive"], theirs=["Masked Dragon"], hand=hand, backs=backs, grave=spent,
                 their_hand=["Blue-Eyes White Dragon", "Cards of Consonance"], their_grave=["Blizzard Dragon", "Luster Dragon", "Call of the Haunted"],
                 deck=[n for n in DECKS["goat"].main if n not in out], their_deck=DECKS["dragon"].main[7:], life=(5100, 4500), turn=6, plain=False)


def test_hard_lays_down_what_only_loses_life_standing():
    """Nothing can hurt Spirit Reaper lying down; it stood there at 300 before Masked Dragon two turns running, and that cost 2200 life."""
    for n in range(3):
        d = turn_of_hard(reaper_before_a_dragon(), n)
        stands = {m.card.name: m.pos for m in d.mons(0)}
        assert stands.get("Spirit Reaper") == Y.DEF or not d.mons(1), stands


@pytest.mark.parametrize("mine, theirs, up, lies", [
    ("Spirit Reaper", "Masked Dragon", [], True),
    ("Marshmallon", "Luster Dragon", [], True),
    ("Dekoichi the Battlechanted Locomotive", "Luster Dragon", [], True),  # it falls either way, and 500 life with it
    ("Dekoichi the Battlechanted Locomotive", "Masked Dragon", [], False),
    ("Luster Dragon", "Masked Dragon", [], False),
    ("Giant Germ", "Luster Dragon", [], False),  # it is there to be struck down
    ("Spirit Reaper", "Luster Dragon", ["Gravity Bind"], False),  # level 4 may not attack: nothing is spared
])
def test_what_is_better_laid_down_before_the_turn_ends(mine, theirs, up, lies):
    s = Scene(mine=[mine], theirs=[theirs], up=up)
    s.d.summoned = True
    assert bot.lies_down(s.d, 0) == (("turn", mine, ()) if lies else None)


def serpent_before_two_warriors() -> Scene:
    """Turn 23 of a match by hand against Hard (2026-12-24), from its own side: Tribe-Infecting Virus has just been laid down."""
    def left(deck: str, out: list) -> list:
        cards = list(DECKS[deck].main)
        for name in out:
            cards.remove(name)
        return cards

    warriors, held, down = ["Marauding Captain", "D.D. Warrior Lady"], ["Don Zaloog", "Warrior Lady of the Wasteland"], ["Bottomless Trap Hole"]
    spent = ["Premature Burial", "Metamorphosis", "Chaos Sorcerer", "Nobleman of Crossout", "Book of Moon", "Nobleman of Crossout", "Sakuretsu Armor", "Man-Eater Bug",
             "Metamorphosis", "Call of the Haunted", "Scapegoat", "Bottomless Trap Hole"]
    lost = [*["Reinforcement of the Army"] * 3, *["Elemental HERO Stratos"] * 2, *["Elemental HERO Wildheart"] * 2, "Mystical Space Typhoon", "Smashing Ground", "Premature Burial",
            "Exiled Force", "Command Knight", "Mirror Force"]
    s = Scene(mine=["Sinister Serpent/set"], hand=["Tribe-Infecting Virus"], theirs=warriors, their_hand=held, their_backs=down, grave=spent, their_grave=lost,
              deck=left("goat", [*spent, "Sinister Serpent", "Tribe-Infecting Virus", "Magician of Faith", "Sangan", "Blade Knight"]),
              their_deck=left("warrior", [*lost, *warriors, *held, *down, "Breaker the Magical Warrior", "D.D. Warrior Lady", "Amazoness Swords Woman"]),
              life=(2200, 3700), turn=23, plain=False)
    return s.do("set", "Tribe-Infecting Virus")


def test_hard_turns_nothing_up_only_to_be_struck():
    """It turned the Serpent (300) up before 1200 and 1500, ended the turn, and 1200 of its last 2200 life could be taken through it."""
    s = serpent_before_two_warriors()
    assert s.can("flip", "Sinister Serpent")
    for n in range(4):
        assert bot.think(s.d.copy(), 0, random.Random(n), bot.HARD) == bot.END


def test_hard_turns_nothing_up_to_be_struck_by_whoever_comes_next():
    """Match 849b613fb2b34b80, step 13 (2026-12-24): with nobody on the other side it turned Kuriboh (300) up after its battle, and lost 1200 through it."""
    s = Scene(mine=["Mystic Tomato", "Kuriboh/set"], hand=["Gravekeeper's Guard"], backs=["Soul Exchange", "Compulsory Evacuation Device"],
              their_hand=["Blade Knight", "Dekoichi the Battlechanted Locomotive", "D.D. Warrior Lady", "Snatch Steal", "Premature Burial"],
              their_grave=["Breaker the Magical Warrior"], turn=3, plain=False)
    s.d.phase, s.d.summoned = "after", True
    assert s.can("flip", "Kuriboh")
    for n in range(4):
        assert bot.think(s.d.copy(), 0, random.Random(n), bot.HARD) == bot.END


@pytest.mark.parametrize("scene, move, open_", [
    (dict(hand=["Kuriboh"], their_hand=["Sangan"], turn=1), "summon", True),  # nobody there yet, and nobody attacks on the first turn
    (dict(hand=["Kuriboh"], turn=1), "summon", False),  # nobody who could come
    (dict(hand=["Kuriboh"], their_hand=["Sangan"]), "summon", False),  # it can strike their life
    (dict(hand=["Luster Dragon"], their_hand=["Sangan"], turn=1), "summon", False),
    (dict(hand=["Sangan"], theirs=["Luster Dragon"]), "summon", True),
    (dict(hand=["Sangan"], theirs=["Luster Dragon"]), "set", False),
    (dict(hand=["Sangan"], theirs=["Luster Dragon"], their_backs=["Mirror Force"]), "summon", True),
    (dict(hand=["Sangan"], theirs=["Luster Dragon", "Spirit Reaper"]), "summon", False),  # it can strike the Reaper
    (dict(hand=["Sangan"], theirs=["Luster Dragon", "Stealth Bird/set"]), "summon", False),
    (dict(hand=["Sangan"], theirs=["Masked Dragon"]), "summon", False),  # 400 life
    (dict(hand=["Mystic Tomato"], theirs=["Blue-Eyes White Dragon"]), "summon", False),  # it is there to be struck down
    (dict(hand=["Breaker the Magical Warrior"], theirs=["Blue-Eyes White Dragon"]), "summon", False),  # it breaks a card
    (dict(hand=["Command Knight"], theirs=["Blue-Eyes White Dragon"]), "summon", False),  # it makes the others stronger
    (dict(mine=["Magician of Faith/set"], theirs=["Luster Dragon"]), "flip", False),  # it brings a spell back
    (dict(mine=["Magician of Faith/def"], theirs=["Luster Dragon"]), "turn", True),
])
def test_what_would_stand_there_only_to_be_struck(scene, move, open_):
    s = Scene(**scene)
    card = (scene.get("hand") or [scene["mine"][0].split("/")[0]])[0]
    assert bot.stands_open(s.d, 0, (move, card, ())) is open_


def test_a_monster_that_struck_on_its_own_turn_may_strike_for_whoever_takes_it():
    """Taken by Snatch Steal after it had attacked, it was refused: "It has attacked"."""
    s = Scene(theirs=["Luster Dragon"], hand=["Snatch Steal"], first=1).do("attack", "their Luster Dragon").do("end")
    s.do("play", "Snatch Steal", "their Luster Dragon")
    assert s.can("attack", "their Luster Dragon")
    s = Scene(mine=["Luster Dragon"], their_hand=["Snatch Steal"], hand=["Heavy Storm"]).do("attack", "Luster Dragon").do("end")
    s.do("play", "their Snatch Steal", "Luster Dragon").do("end").do("play", "Heavy Storm")
    assert s.at("Luster Dragon") == "field" and s.can("attack", "Luster Dragon")


def test_whoever_is_attacked_may_call_nobody():
    """Mystic Tomato fell while a 5000 had not struck yet, and every monster it could bring was the end."""
    s = Scene(mine=["Mystic Tomato/def"], theirs=["Luster Dragon", "Five-Headed Dragon"], deck=["Sangan"], life=(2700, 8000), first=1)
    s.do("attack", "their Luster Dragon", "Mystic Tomato")
    assert s.options == {"Sangan", None}
    assert s.pick().at("Sangan") == "deck" and s.asked == (1, "main")
    s = Scene(mine=["Giant Germ"], theirs=["Luster Dragon", "Spear Dragon"], deck=["Giant Germ", "Giant Germ"], first=1)
    s.do("attack", "their Luster Dragon", "Giant Germ").pick(*s.moves("pick")[0][2])
    assert len(s.d.mons(0)) == 1 and None in s.options  # one came, and the next is asked for by itself
    assert len(s.pick().d.mons(0)) == 1


def test_an_empty_field_is_a_place_to_attack():
    """So a monster dragged to their side strikes there, and is not asked whether it was to turn to defence."""
    game = DuelGame(Scene(mine=["Luster Dragon"]).d)
    moves = {m.kind: m.placement for m in HAND.legal(game, HAND.decision(game)) if m.source}
    assert moves == {"attack": "foe", "turn": "turn"}


def test_a_monster_lands_where_the_table_says():
    """The place for attack always lies left of the place for face-down, and that is where the card goes."""
    for standing in range(5):
        row = ["Sangan", "Kuriboh", "Luster Dragon", "Spear Dragon"][:standing]
        up, down = Y.next_places(Scene(mine=row, hand=["Mataza the Zapper"]).d.field[0])
        assert Y.COLUMNS[up] < Y.COLUMNS[down] or standing == 4 and up == down
        for verb, at in (("summon", up), ("set", down)):
            assert Scene(mine=row, hand=["Mataza the Zapper"]).do(verb, "Mataza the Zapper").d.field[0][at].card.name == "Mataza the Zapper"
        s = Scene(mine=["Sangan"], up=["The A. Forces"] * standing, hand=["The A. Forces"])
        up, down = Y.next_places(s.d.back[0][:Y.SLOTS])
        assert Y.COLUMNS[up] < Y.COLUMNS[down] or standing == 4 and up == down
        new = s.d.hand[0][0]
        assert s.do("play" if standing % 2 else "set", new).d.back[0][up if standing % 2 else down].id == new
    # The first card up from the hand comes to the middle: a monster to attack, and a spell to be played and not to lie face-down (2026-12-24).
    assert Y.COLUMNS[Y.next_places([None] * Y.SLOTS)[0]] == 2
    # Where a face-down card lies does not say what it is.
    assert [Scene(hand=[name]).do("set", name).d.back[0].index(None) for name in ("Mirror Force", "Pot of Greed")] == [0, 0]


@pytest.mark.parametrize("mine, theirs, up, most", [
    (["Sangan"], ["Luster Dragon", "Spear Dragon"], [], 900 + 1900),  # one falls, the other goes through
    (["Sangan/def"], ["Luster Dragon", "Spear Dragon"], [], 1900 - 600 + 1900),  # the piercing one goes first
    (["Marshmallon/set"], ["Luster Dragon"], [], 0),
    ([], ["Mataza the Zapper", "Sangan/def", "Kuriboh/set"], [], 2 * 1300 + 1000),  # one that lies face-down is not known
    ([], ["Goblin Attack Force", "Command Knight"], ["their The A. Forces"], 2300 + 1200 + 2 * 400 + 4 * 200),
    ([], ["Luster Dragon"], ["Gravity Bind"], 0),
    (["Sangan", "Sangan"], ["Black Luster Soldier - Envoy of the Beginning"], [], 4000),  # it strikes once more when one falls
])
def test_the_number_beside_a_life_is_what_the_attacks_then_do(mine, theirs, up, most):
    """What the table says can be lost in battle, against every order of attacks played on the core."""
    s = Scene(mine=mine, theirs=theirs, up=up)
    assert GAME.board(DuelGame(s.d), "p1")["you"]["can_lose"] == most

    def played(d: Y.Duel) -> int:
        while d.ask is not None and d.ask.kind == "choice":
            Y.take(d, d.ask.moves[-1])
        best = 0 if d.over is None else 8000
        for m in Y.moves(d) if d.over is None else ():
            if m[0] == "attack" or m[0] == "turn" and d.mon(m[1]).pos == Y.DEF:
                n = d.copy()
                Y.take(n, m)
                best = max(best, d.lp[0] - n.lp[0] + played(n))
        return best

    s.do("end")
    s.d.plain = True
    assert played(s.d) == most


def test_a_person_is_not_asked_about_a_card_of_their_own_on_their_own_turn():
    """Critic, 2026-12-24: with Chain Strike lying there every card one played oneself was followed by "Let it happen"."""
    def scene(**more) -> Scene:
        s = Scene(**{"hand": ["Poison of the Old Man", "Pot of Greed"], "backs": ["Chain Strike"], "plain": False, **more})
        s.d.silent = s.d.spared = frozenset((0,))
        return s
    s = scene().do("play", "Poison of the Old Man", "hurt")
    assert s.asked == (0, "main") and s.life == (8000, 7200) and s.d.spell("Chain Strike").seen == (), "nor does it say that it let something pass"
    s = scene(life=(8000, 1600)).do("play", "Poison of the Old Man", "hurt")
    assert s.asked == (0, "respond") and s.do("answer", "Chain Strike").d.over[0] == 0, "but where that wins"
    assert scene(hand=["Heavy Storm"]).do("play", "Heavy Storm").can("answer", "Chain Strike"), "and where it would be lost with the rest"
    s = scene(their_backs=["Solemn Judgment"]).do("play", "Pot of Greed").do("answer", "their Solemn Judgment")
    assert s.can("answer", "Chain Strike"), "what they do is asked about"
    s = scene(hand=[], backs=["Poison of the Old Man", "Chain Strike"], theirs=["Luster Dragon"], first=1).do("attack", "their Luster Dragon").do("answer", "Poison of the Old Man", "hurt")
    assert s.can("answer", "Chain Strike"), "and on their turn one's own card counts"
    s = Scene(hand=["Pot of Greed"], backs=["Chain Strike"], plain=False).do("play", "Pot of Greed")
    assert s.asked == (0, "respond"), "a bot is asked as ever"


def test_a_person_is_asked_at_the_end_of_their_turn_only_about_what_is_new():
    """Critic 14h, 2026-12-25: "Their turn ends: let it happen?" came turn after turn for the same Typhoon and the same two cards."""
    def scene(*backs: str, **more) -> Scene:
        s = Scene(backs=backs, their_backs=["Mirror Force"], their_hand=["Waboku", "Luster Dragon", "Mountain"], first=1, plain=False, **more)
        s.d.silent = s.d.spared = frozenset((0,))
        return s

    def next_end(s: Scene) -> Scene:
        while s.d.active == 0:  # your own turn goes by, and nothing is asked of them
            s.do("end") if s.asked == (0, "main") else s.let()
        return s
    s = scene("Mystical Space Typhoon").do("end")
    assert s.asked == (0, "respond") and s.can("answer", "Mystical Space Typhoon", "their Mirror Force")
    s = next_end(s.let())
    assert s.d.copy().active == 1 and s.do("end").asked == (0, "main"), "the same card lies there as before"
    s = next_end(s).do("set", "their Waboku").do("end")
    assert s.asked == (0, "respond") and s.can("answer", "Mystical Space Typhoon", "their Mirror Force"), "a new one lies there, and then all may be hit"
    s = scene("Poison of the Old Man", "Secret Barrel").do("end").do("answer", "Poison of the Old Man", "hurt")
    assert s.asked == (0, "respond") and s.can("answer", "Secret Barrel"), "who answers may go on"
    s = scene("Scapegoat").do("end")
    s = next_end(s.let()).do("end")
    assert s.can("answer", "Scapegoat"), "on one's own turn the goats cost the summon: they are offered every time"
