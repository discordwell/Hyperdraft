"""How the computer plays Yu-Gi-Oh!, and what a visiting AI is advised: mostly positions out of matches in which it went wrong, each with its day in December 2026."""
from __future__ import annotations

import random
from dataclasses import replace
from typing import Callable

import pytest

from src.ai.yugioh import bot, win
from src.ai.yugioh.port import HAND, SEATS, DuelGame
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
from src.table.game import Setup
from src.table.games.yugioh import GAME
from src.table.guest import Guest, Seat
from src.table.match import Match
from src.table.thinking import best, think
from tests.yugioh_scene import Scene

LEVELS = pytest.mark.parametrize("mind", [bot.HARD, bot.REGULAR], ids=["hard", "regular"])
PEACE = "Messenger of Peace"


def turn_of(s: Scene, seed: int, mind: bot.Mind = bot.HARD) -> Y.Duel:
    """The duel at the end of this turn: the computer has played it, and the other side let everything happen."""
    d, rng = s.d.copy(), random.Random(seed)
    while d.over is None and d.turn == s.d.turn and d.ask.seat == 0:
        Y.take(d, bot.think(d, 0, rng, mind))
        while d.over is None and d.turn == s.d.turn and d.ask.seat == 1:
            Y.take(d, next((m for m in Y.moves(d) if m == Y.PASS), Y.moves(d)[0]))
    return d


def first_moves(s: Scene, mind: bot.Mind = bot.HARD) -> set:
    return {bot.think(s.d.copy(), 0, random.Random(n), mind) for n in range(2)}


def weighed(s: Scene) -> set:
    """The moves that the computer thinks about at all."""
    return {*bot.worth_trying(s.d, 0, s.moves())}


def left(deck: str, *out: str) -> list[str]:
    """The cards of a deck without these."""
    cards = list(DECKS[deck].main)
    for name in out:
        cards.remove(name)
    return cards


# ---- winning, and not losing to what lies open

# 22: Raiza would have won, but she struck the Serpent herself, and nobody was left to strike the player. The Germs bring one another, and the Cannon Soldier
# strikes last: six moves that only a search finds.
@pytest.mark.parametrize("scene, known", [
    (dict(mine=["Raiza the Storm Monarch", "Treeborn Frog/def"], hand=["Spirit Reaper", "Torrential Tribute"], backs=["Brain Control"],
          theirs=["Sinister Serpent/set"], life=(8500, 2400), their_grave=["Man-Eater Bug", "Chaos Sorcerer"], plain=False), ["their Sinister Serpent"]),
    (dict(mine=["Cannon Soldier"], hand=["Giant Germ"], deck=["Giant Germ"] * 2, theirs=["Cannon Soldier", "Magician of Faith/def"], life=(8000, 1900)), []),
])
def test_hard_takes_a_win_that_needs_a_small_monster_to_clear_the_way(scene, known):
    s = Scene(**scene)
    s.d.known = frozenset(known)
    assert [turn_of(s, n).over for n in range(3)] == [(0, "life")] * 3


# 22, the promise: a win is told as sure only when no card of their deck could stop it, and what truly lies there makes no difference.
@pytest.mark.parametrize("lies, elsewhere, sure", [("Trade-In", "Pot of Greed", True), ("Trade-In", "Mirror Force", False), ("Mirror Force", "Trade-In", False)])
def test_a_win_is_sure_only_when_no_card_of_their_deck_could_stop_it(lies, elsewhere, sure):
    s = Scene(mine=["Luster Dragon"], their_backs=[lies], their_deck=[elsewhere], life=(8000, 1900), plain=False)
    assert (win.winning(s.d, 2000)[0] is not None) is sure


# 23: four attackers before four face-down cards: one move of a match took 12 GB.
def test_the_search_for_a_win_stops_when_its_moves_or_the_seconds_are_used_up():
    s = Scene(mine=["Elemental HERO Stratos", "Elemental HERO Wildheart", "Elemental HERO Stratos", "Command Knight"], theirs=["Gravekeeper's Spy/set"],
              their_backs=["Torrential Tribute", "Book of Moon", "Compulsory Evacuation Device", "Brain Control"], their_deck=["Enemy Controller"] * 3, life=(8000, 3000), plain=False)
    assert win.winning(s.d, 500)[1] < 600
    assert win.winning(Scene(mine=["Luster Dragon"], life=(8000, 1900), plain=False).d, 2000, lambda: True)[0] is None


# 22: the Cannon had a charge and would have two, all of its life, and Heavy Storm stayed in its hand.
def test_hard_does_not_end_its_turn_dead_to_what_lies_open():
    cannon = "their Wave-Motion Cannon"
    s = Scene(mine=["Lava Golem", "Ojama Token/def", "Elemental HERO Wildheart"], up=["The A. Forces", cannon], hand=["Marauding Captain", "Heavy Storm", "D.D. Warrior Lady"],
              theirs=["Spirit Reaper/def", "Giant Germ/set"], their_hand=["Stealth Bird"], their_deck=["Giant Germ", "Solar Flare Dragon"], life=(1700, 6500), plain=False)
    s.d.spell(cannon).mark = 1
    assert [cannon in turn_of(s, n).grave[1] for n in range(2)] == [True] * 2


# ---- giving nothing away

# 22: ending the turn was looked at a turn longer than playing on, so Cannon Soldier shot itself on turn 1.
def test_hard_does_not_throw_its_monster_away_to_end_the_turn_sooner():
    s = Scene(mine=["Cannon Soldier"], backs=["Ring of Destruction", "Just Desserts", "Nightmare Wheel"], hand=["Stealth Bird"], deck=DECKS["burn"].main[:30],
              their_hand=["Luster Dragon", "Masked Dragon", "Masked Dragon", "Armed Dragon LV7", "Lightning Vortex"], their_deck=DECKS["dragon"].main[:30], turn=1, plain=False)
    s.d.summoned = True
    assert s.can("use", "Cannon Soldier", "Cannon Soldier") and first_moves(s) == {Y.moves(s.d)[-1]} == {("end", "", ())}


# 25: with 1400 life before two attackers it laid Ring of Destruction and played Heavy Storm on it: where every move loses, the first one listed was taken.
# And Raiza need not put her own side's trap back. Such a move is not even weighed.
@LEVELS
def test_the_computer_never_clears_away_only_its_own_cards(mind):
    s = Scene(theirs=["Mystic Tomato", "Gravekeeper's Guard"], life=(1400, 7700), hand=["Heavy Storm"], backs=["Ring of Destruction"], plain=False)
    assert {*s.moves("play", "Heavy Storm")} == {*s.moves("play")} - weighed(s)
    assert [turn_of(s, n, mind).side("Ring of Destruction") for n in range(3)] == [0] * 3


# 27: whoever ends a turn with more than six cards throws some away, and nobody's card asks for that: the computer broke there, and the table took the last card listed.
@LEVELS
def test_the_computer_can_throw_away_what_is_too_much_in_its_hand(mind):
    s = Scene(hand=["Blue-Eyes White Dragon"] * 3 + ["Luster Dragon"] * 5, theirs=["Gravekeeper's Guard/def"]).do("end")
    assert s.asked == (0, "choice") and first_moves(s, mind) <= {*s.moves("pick")}
    s = Scene(hand=["Raiza the Storm Monarch"], mine=["Kuriboh"], backs=["Waboku"], plain=False).do("summon", "Raiza the Storm Monarch", "Kuriboh")
    assert {m[2] for m in first_moves(s, mind)} == {()}


# 22: Hard was seen banishing its own Sheep with Chaos Sorcerer.
def test_a_sorcerer_does_not_banish_a_sheep_of_his_own():
    s = Scene(mine=["Chaos Sorcerer", "Sheep Token/def"], theirs=["Luster Dragon"])
    assert {*s.moves("use")} - weighed(s) == {("use", "Chaos Sorcerer", ("Sheep Token",))}


# ---- who stands and who lies: each was seen in a match against Hard

# 23: a Sheep that was stood up stayed so at 0 and took 2400.
def test_a_sheep_that_was_stood_up_lies_down_before_a_king():
    s = Scene(mine=["Sheep Token/atk", "Sheep Token/def", "Sheep Token/def"], theirs=["Mobius the Frost Monarch", "Gravekeeper's Spy"], hand=["Spirit Reaper", "Chaos Sorcerer"],
              their_hand=["Gravekeeper's Guard", "Treeborn Frog"], deck=DECKS["goat"].main[:25], their_deck=DECKS["monarch"].main[:25])
    s.d.summoned = True
    assert first_moves(s) == {("turn", "Sheep Token", ())}


# 24: it ended its turn with The White Stone at 300 before 2400 and five cards in hand.
def test_hard_does_not_end_its_turn_with_a_weak_monster_before_a_king():
    s = Scene(mine=["Blue-Eyes White Dragon/def", "The White Stone of Legend"], theirs=["Mobius the Frost Monarch"], grave=["Masked Dragon", "Mirror Force", "Trade-In"],
              hand=["Luster Dragon", "The White Stone of Legend", "Stamping Destruction", "Snatch Steal", "Blizzard Dragon"], life=(7200, 8000),
              their_hand=["Brain Control", "Lightning Vortex", "Treeborn Frog", "Sangan"], deck=DECKS["dragon"].main[:25], their_deck=DECKS["monarch"].main[:25])
    s.d.phase, s.d.mon("Blue-Eyes White Dragon").moved = "battle", s.d.turn
    for n in range(2):
        d = turn_of(s, n)
        assert not [m for m in d.mons(1) if m.card.name.startswith("Mobius")] or all(m.pos != Y.ATK or m.card.name != "The White Stone of Legend" for m in d.mons(0))


# 24: at 2100 before two attackers it spent its summon on Exiled Force and stood there with an empty field.
def test_hard_keeps_a_monster_between_itself_and_the_blow_even_when_it_is_losing():
    hand, spent = ["Command Knight", "Exiled Force", "Don Zaloog", "Don Zaloog"], ["Elemental HERO Wildheart", "Premature Burial", "Reinforcement of the Army"]
    s = Scene(hand=hand, theirs=["Dekoichi the Battlechanted Locomotive", "Blade Knight"], their_hand=["Sangan"], their_backs=["Mystical Space Typhoon", "Snatch Steal"],
              grave=spent, their_grave=["Heavy Storm", "Book of Moon"], deck=[n for n in DECKS["warrior"].main if n not in hand + spent], their_deck=DECKS["goat"].main[5:],
              life=(2100, 8000), turn=9, plain=False)
    assert sum(bool(turn_of(s, n).mons(0)) for n in range(6)) >= 4  # it was 0


# 24: nothing can hurt Spirit Reaper lying down; it stood there at 300 before Masked Dragon two turns running.
def test_hard_lays_down_what_only_loses_life_standing():
    hand, backs, spent = ["Premature Burial"], ["Nobleman of Crossout", "Mirror Force", "Mystical Space Typhoon"], ["Ring of Destruction", "Sakuretsu Armor"]
    mine = ["Spirit Reaper", "Dekoichi the Battlechanted Locomotive"]
    s = Scene(mine=mine, theirs=["Masked Dragon"], hand=hand, backs=backs, grave=spent, deck=[n for n in DECKS["goat"].main if n not in mine + hand + backs + spent],
              their_hand=["Blue-Eyes White Dragon", "Cards of Consonance"], their_grave=["Blizzard Dragon", "Luster Dragon", "Call of the Haunted"],
              their_deck=DECKS["dragon"].main[7:], life=(5100, 4500), turn=6, plain=False)
    for n in range(2):
        d = turn_of(s, n)
        assert not d.mons(1) or all(m.pos == Y.DEF for m in d.mons(0) if m.card.name == "Spirit Reaper")


def serpent_before_two_warriors() -> Scene:
    spent = ["Premature Burial", "Metamorphosis", "Chaos Sorcerer", "Nobleman of Crossout", "Book of Moon", "Nobleman of Crossout", "Sakuretsu Armor", "Man-Eater Bug",
             "Metamorphosis", "Call of the Haunted", "Scapegoat", "Bottomless Trap Hole"]
    theirs, held, down = ["Marauding Captain", "D.D. Warrior Lady"], ["Don Zaloog", "Warrior Lady of the Wasteland"], ["Bottomless Trap Hole"]
    s = Scene(mine=["Sinister Serpent/set"], hand=["Tribe-Infecting Virus"], theirs=theirs, their_hand=held, their_backs=down, grave=spent,
              deck=left("goat", *spent, "Sinister Serpent", "Tribe-Infecting Virus", "Magician of Faith", "Sangan", "Blade Knight"), their_deck=left("warrior", *theirs, *held, *down),
              life=(2200, 3700), turn=23, plain=False)
    return s.do("set", "Tribe-Infecting Virus")


def kuriboh_before_nobody() -> Scene:
    s = Scene(mine=["Mystic Tomato", "Kuriboh/set"], hand=["Gravekeeper's Guard"], backs=["Soul Exchange", "Compulsory Evacuation Device"], turn=3, plain=False,
              their_hand=["Blade Knight", "Dekoichi the Battlechanted Locomotive", "D.D. Warrior Lady", "Snatch Steal", "Premature Burial"], their_grave=["Breaker the Magical Warrior"])
    s.d.phase, s.d.summoned = "after", True
    return s


# 24: it turned the Serpent (300) up before two attackers and ended its turn, and Kuriboh (300) before whoever would come next from their hand.
@pytest.mark.parametrize("scene, weak", [(serpent_before_two_warriors, "Sinister Serpent"), (kuriboh_before_nobody, "Kuriboh")])
def test_hard_turns_nothing_up_only_to_be_struck(scene: Callable[[], Scene], weak):
    s = scene()
    assert s.can("flip", weak) and first_moves(s) == {bot.END}


# ---- a visiting AI, and what may be refused

def at_the_table(s: Scene) -> tuple[Match, Seat]:
    """A match that stands as the scene does, with a guest in seat 0 and Hard across."""
    match = Match("0" * 16, Setup("yugioh", ("warrior", "goat"), None, "hard", 1, guest=0))
    s.d.plain, s.d.silent = False, frozenset((0,))
    game = DuelGame(s.d)
    match._game = game
    match.now = replace(match.now, game=game, mover=SEATS[s.d.ask.seat], moves=HAND.legal(game, HAND.decision(game)))
    match._listed = match.now.moves
    return match, Seat(match, Guest("BCDF-2345"))


def advised(s: Scene) -> list[list[str]]:
    """The lines a guest is given, as the ids of their moves."""
    match, chair = at_the_table(s)
    return [[a.id for a in line] for line in GAME.lines(match.game, chair.seat, "", 5.0, 1)]


# 22 (ADDENDUM-40, what has a drawback can be refused): 100 a turn were taken without a word, also from who wanted to be rid of it and strike.
@pytest.mark.parametrize("level", ["regular", "hard"])
def test_messenger_of_peace_is_paid_for_or_let_go(level):
    turn = lambda **scene: at_the_table(Scene(up=[PEACE], first=1, **scene).do("end"))[0]
    match = turn(mine=["Vorse Raider"], theirs=["Luster Dragon"], life=(8000, 5000))
    pay, let_go = match.legal(SEATS[0])
    assert (pay.label, let_go.label) == (f"Pay 100 for {PEACE}", f"Let {PEACE} go")
    after = [match.preview(m.id, SEATS[0])["board"]["you"] for m in (pay, let_go)]
    assert after[0]["life"] < after[1]["life"] and [PEACE in b["grave"] for b in after] == [False, True]
    assert {line[0].id for line in GAME.lines(match.game, SEATS[0], "burn", 2.0, 3)} == {pay.id, let_go.id}, "a guest is told of both"
    for scene, pays in (({"mine": ["Blue-Eyes White Dragon"], "life": (8000, 2500)}, False), ({"theirs": ["Vorse Raider", "Luster Dragon"], "life": (1500, 8000)}, True)):
        game = turn(**scene).game
        assert GAME.bot(SEATS[0], "burn", level, 1).decide(game, HAND.decision(game), GAME.port).id == (pay if pays else let_go).id


# 22: with one card of theirs face-down every move of a guest's turn was a call of its own; and after they had answered, its line went on as if they had not.
def test_a_guests_line_goes_on_when_they_let_it_happen_and_waits_when_something_was_seen():
    match, chair = at_the_table(Scene(mine=["Luster Dragon"], hand=["Mirror Force", "Marauding Captain"], their_backs=["Pot of Greed"], their_deck=["Bottomless Trap Hole", "Mirror Force"]))
    played, stopped = chair.make(["summon:Marauding Captain:", "attack:Luster Dragon:", "attack:Marauding Captain:", "set:Mirror Force:", "end::"])
    while match.mover != chair.seat and chair.rest:
        assert match.foe_step()
        more, stopped = chair.answered()
        played += more
    assert len(played) == 5 and stopped is None

    match, chair = at_the_table(Scene(mine=["Luster Dragon", "Marauding Captain"], theirs=["Man-Eater Bug/set", "Sangan/set"], their_backs=["Pot of Greed"], their_deck=["Mirror Force"]))
    played, _ = chair.make(["attack:Luster Dragon:their Sangan", "attack:Marauding Captain:their Man-Eater Bug"])
    while match.mover != chair.seat:
        assert match.foe_step()
    more, stopped = chair.answered()
    assert len(played + more) == 1 and stopped, "a face-down monster was turned up"

    match, chair = at_the_table(Scene(mine=["Luster Dragon"], hand=["Marauding Captain"], their_backs=["Dimension Wall", "Waboku"], their_deck=["Pot of Greed"]))
    played, _ = chair.make(["attack:Luster Dragon:", "end::"])
    assert match.act(next(m.id for m in match.legal(match.mover) if "Dimension Wall" in m.label), match.mover) is None
    while match.mover != chair.seat:
        assert match.act("pass::", match.mover) is None
    more, stopped = chair.answered()
    assert len(played) == 1 and more == [] and stopped, "they answered, and then let the next one happen"


# 24: which two of two Lava Golem takes is asked of nobody, and a line that said it stopped there.
def test_a_line_leaves_out_what_the_table_answers_by_itself():
    scene = dict(theirs=["Sangan", "Luster Dragon"], hand=["Lava Golem", "Trade-In"])
    line = next(line for line in advised(Scene(**scene)) if line[0].startswith("call") and len(line) > 1)
    match, chair = at_the_table(Scene(**scene))
    played, stopped = chair.make(line)
    while match.mover not in (chair.seat, None) and chair.rest and match.foe_step():
        more, stopped = chair.answered()
        played += more
    assert len(played) == len(line) and stopped is None


# 22, the promise: a win that is sure is told first.
def test_a_sure_win_is_told_first():
    match, chair = at_the_table(Scene(mine=["Luster Dragon"], hand=["Smashing Ground"], theirs=["Spirit Reaper"], their_backs=["Trade-In"], their_deck=["Trade-In"], life=(8000, 1900)))
    first = best(GAME, match.game, chair.seat, chair.deck, 1.0, 1)[0]
    assert first.sure and first.line[0].id == "play:Smashing Ground:their Spirit Reaper"
    assert "1. WINS THIS TURN" in think(chair, 1.0)


# 22: the lines a guest was given left a win open that anybody could see; offered nothing between doing nothing and laying down the whole hand;
# and kept Pot of Greed for later.
def test_the_lines_for_a_guest_leave_no_win_open_offer_one_thing_and_draw_first():
    cannon = "their Wave-Motion Cannon"
    s = Scene(mine=["Lava Golem"], up=[cannon], hand=["Mystical Space Typhoon", "Marauding Captain"], life=(1700, 6500))
    s.d.spell(cannon).mark = 1
    lines = advised(s)
    assert lines and all(f"play:Mystical Space Typhoon:{cannon}" in line for line in lines if line[-1] == "end::")

    s = Scene(theirs=["Thousand-Eyes Restrict", "Breaker the Magical Warrior", "Man-Eater Bug"], life=(3800, 5500), their_backs=["Dust Tornado", "Scapegoat"],
              hand=[PEACE, "Chain Strike", "Compulsory Evacuation Device", "Giant Germ", "Ring of Destruction"], their_hand=["Sinister Serpent", "Sangan", "Heavy Storm"])
    assert any(len(line) == 2 and line[0].startswith("set:") and line[1] == "end::" for line in advised(s))

    s = Scene(mine=["Dekoichi the Battlechanted Locomotive"], theirs=["Sangan/set"], hand=["Mirror Force", "Gravekeeper's Spy", "Pot of Greed"], their_deck=["Heavy Storm"])
    assert advised(s) == [["play:Pot of Greed:"]]
