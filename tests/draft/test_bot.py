"""What Hard does with an answer in its hand."""
from __future__ import annotations

import random

from src.ai.draft.player import Player
from src.engine import draft_core as D
from tests.draft.scene import Scene


def test_an_answer_is_not_spent_on_a_creature_that_only_does_something_as_it_enters():
    """Wall of Omens draws a card: with that still to come, Hard threw Valorous Stance on a creature nobody aimed at."""
    s = Scene(hand=("Wall of Omens",), their_hand=("Valorous Stance",), their_lands=3, their_life=10, colours="WU",
              mine=("Attended Knight", "Ajani's Pridemate", "Angel of Vitality", "Lone Missionary"),
              theirs=("Healer's Hawk", "Hangarback Walker+2"))
    for i in s.g.bf:
        if s.g.obj[i].card.name == "Island" and s.g.obj[i].ctl == 1:
            s.g.obj[i].card = D.card_named("Plains")
    D.apply(s.g, next(m for m in D.moves(s.g) if m[0] == "cast"))
    them = Player(1, "hard", random.Random(3))
    while s.g.stack:
        D.apply(s.g, them.move(s.g) if s.g.ask.seat == 1 else D.PASS)
    assert [s.g.obj[i].card.name for i in s.g.hand[1]] == ["Valorous Stance"]


def test_hard_does_not_attack_itself_into_a_deadly_answer():
    """It took for granted that every attack is blocked: at 16 life it sent creatures it needed at home at eight of
    theirs, who let them through and struck back for exactly 16. The Marauder can block nobody: it may go."""
    s = Scene(hand=("Gatekeeper of Malakir", "Vraska's Contempt"), colours="G", lands=4, life=16, their_life=12, their_hand=("Mountain",),
              mine=("Blood Artist", "Elvish Visionary", "Elvish Visionary", "Jadelight Ranger+1", "Armorcraft Judge", "Dauthi Marauder"),
              theirs=("Carrion Feeder", "Vampire Nighthawk", "Throat Slitter", "Flametongue Kavu", "Carrion Feeder",
                      "Gorging Vulture", "Young Pyromancer", "Solemn Simulacrum"))
    s.g.obj[s.id("Vampire Nighthawk")].tapped = True
    D.apply(s.g, D.PASS)
    assert Player(0, "hard", random.Random(3)).move(s.g) == ("attack", (s.id("Dauthi Marauder"),))
