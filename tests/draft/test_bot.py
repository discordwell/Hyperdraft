"""What Hard does with an answer in its hand."""
from __future__ import annotations

import random
from itertools import count

import pytest

from src.ai.draft import combat, quick, registry, sure
from src.ai.draft.bot import LEVELS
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
    move = Player(0, "hard", random.Random(3)).move(s.g)
    assert move[0] == "attack" and s.id("Dauthi Marauder") in move[1]
    D.apply(s.g, move)
    while s.g.active == 0:
        D.apply(s.g, ("block", ()) if s.g.ask.kind == "block" else D.PASS)
    while s.g.ask.kind != "attack":
        D.apply(s.g, D.PASS)
    theirs = combat.units(s.g, D.can_attack(s.g, 1))
    assert combat.best_blocks(theirs, combat.ready_blockers(s.g, 0), s.g.life[0], s.g.life[1]).through < s.g.life[0]


def test_hard_counts_what_comes_with_a_blow_when_it_blocks():
    """Critic 9c, 2026-12-24: it let Ninja of the Deep Hours through four turns running, a card each time, with a Midnight
    Reaper standing there. Blocked, both die, and the Reaper's side draws."""
    s = Scene(hand=("Mortify", "Hero of Bladehold"), colours="WB", lands=4, life=21, their_life=16, theirs=("Ninja of the Deep Hours", "Pestermite+2"),
              mine=("Midnight Reaper", "Soul Warden", "Ayli, Eternal Pilgrim"), their_hand=("Island",) * 5)
    for name in ("Soul Warden", "Ayli, Eternal Pilgrim"):
        s.obj(name).tapped = True
    s.g.active, s.g.step, s.g.ask, s.g.passed = 1, "main1", None, 0
    D.advance(s.g)
    D.apply(s.g, D.PASS)
    ninja = s.id("Ninja of the Deep Hours")
    D.apply(s.g, ("attack", (ninja, s.id("Pestermite"))))
    while s.g.ask.kind != "block":
        D.apply(s.g, D.PASS)
    assert Player(0, "hard", random.Random(3)).move(s.g) == ("block", ((s.id("Midnight Reaper"), ninja),))


def _turn(s: Scene) -> None:
    """Hard plays your turn; the other side blocks as it does and answers nothing."""
    me, them = Player(0, "hard", random.Random(3)), Player(1, "hard", random.Random(4))
    while s.g.over is None and s.g.active == 0:
        D.apply(s.g, me.move(s.g) if s.g.ask.seat == 0 else them.move(s.g) if s.g.ask.kind == "block" else D.PASS)


def test_hard_takes_a_win_that_its_attack_on_paper_does_not_show():
    """Hellrider deals one for each of nine attackers, and Siege-Gang throws goblins: 18 life was within reach. It
    attacked with nobody and was dead on the next turn."""
    s = Scene(hand=("Plains",), colours="RW", lands=7, life=4, their_life=18,
              mine=("Goblin",) * 5 + ("Hellrider", "Siege-Gang Commander", "Soldier", "Soldier"), theirs=("Restoration Angel", "Loxodon Warhammer"))
    s.g.obj[s.id("Loxodon Warhammer")].att = s.id("Restoration Angel")
    _turn(s)
    assert s.g.over == 0


def test_hard_stays_home_when_its_attack_leaves_it_dead():
    """One life against two 8/8, one of which tramples: with Glorybringer at home the blocks hold, without it they do not."""
    s = Scene(colours="UR", lands=7, life=1, their_life=23, theirs=("Conclave Mentor+6", "Verdurous Gearhulk+4"),
              mine=("Glorybringer", "Goblin", "Kiln Fiend", "Pia and Kiran Nalaar", "Pteramander", "Thopter", "Thopter"))
    for i in s.g.bf:
        s.g.obj[i].tapped = s.g.obj[i].ctl == 1
    _turn(s)
    assert not s.g.obj[s.id("Glorybringer")].tapped


def test_a_handful_of_ninjas_takes_a_fixed_number_of_positions(monkeypatch):
    """After each swap the next ninja may come, and the one sent home too: with five of them and fourteen lands one move
    took half a million copies of the game and forty seconds of the server that all matches share."""
    s = Scene(hand=("Ninja of the Deep Hours", "Prosperous Thief", "Moon-Circuit Hacker", "Moonsnare Specialist", "Mist-Syndicate Naga"),
              mine=("Faerie Seer", "Goblin", "Goblin+1", "Goblin+2", "Soldier", "Soldier+1", "Soldier+2", "Thopter"),
              theirs=("Penumbra Spider",), colours="UB", lands=14, their_life=30)
    copies, clone = [0], D.clone

    def counted(g: D.Game) -> D.Game:
        copies[0] += 1
        return clone(g)
    monkeypatch.setattr(D, "clone", counted)
    bot = Player(0, "regular", random.Random(3))
    bot.clock = lambda: 0.0         # nothing but the count holds it
    assert bot.move(s.g) in D.moves(s.g)
    assert copies[0] < 3 * LEVELS["regular"]["swaps"]


def test_the_look_for_a_win_ends_in_the_middle_of_a_long_list_of_moves(monkeypatch):
    """Two cards with two targets each are hundreds of moves among a dozen creatures, and each is followed by the best blocks
    against everybody. The clock was looked at once for the whole list: half a minute for one move."""
    s = Scene(hand=("Arc Trail", "Prey Upon"), mine=("Goblin", "Goblin+1", "Goblin+2", "Kiln Fiend", "Kiln Fiend+1", "Vorstclaw"),
              theirs=("Penumbra Spider", "Penumbra Spider+1", "Penumbra Spider+2", "Soldier", "Soldier+1", "Soldier+2"), colours="RG")
    assert len(D.moves(s.g)) > 80
    copies, clone = [0], D.clone

    def counted(g: D.Game) -> D.Game:
        copies[0] += 1
        return clone(g)
    monkeypatch.setattr(D, "clone", counted)
    assert sure.winning(s.g, 0, 10_000, lambda: copies[0] >= 20) is None
    assert copies[0] == 20


def test_with_no_time_left_hard_finishes_its_turn_and_does_not_give_it_away():
    """On a busy machine its time was up at the first look, and that is "end the turn": 18 turns of 43 in played matches (2026-12-24)."""
    seen = 0
    for seed in range(1, 9):
        dice = random.Random(seed)
        g = D.new_game((registry.deck_list("WG"), registry.deck_list("WU")), seed)
        g.log = None
        while g.over is None and not (g.turn > 6 and g.ask.kind == "main"):
            D.apply(g, quick.move(g, dice))
        if g.over is not None:
            continue
        hurried = Player(g.ask.seat, "hard", random.Random(1), count(0, 10).__next__)      # ten seconds have gone at every look
        if Player(g.ask.seat, "hard", random.Random(1), lambda: 0.0).move(D.clone(g)) != D.PASS:
            seen += 1
            assert hurried.move(D.clone(g)) != D.PASS, (seed, g.turn)
    assert seen >= 3


def _lands(s: Scene, seat: int, tapped: bool) -> None:
    for i in s.g.bf:
        if s.g.obj[i].ctl == seat and s.g.obj[i].card.land:
            s.g.obj[i].tapped = tapped


def test_ophiomancer_attacks_where_judith_shoots_whoever_blocks_it():
    """Critic 12b, 2026-12-24, on how Hard plays Sacrifice: a 3/2 went at two 4/4. It looks silly until one sees that Judith
    shoots 1 at a 4/4 that has blocked it. He liked it: it stays."""
    s = Scene(hand=("Gatekeeper of Malakir", "Hordeling Outburst", "Legion Warboss", "Beetleback Chief"), colours="BR", lands=4, life=16,
              their_life=20, their_lands=2, their_hand=("Managorger Hydra", "Blade Splicer", "Scavenging Ooze", "Swords to Plowshares", "Briarhorn"),
              mine=("Ophiomancer", "Snake", "Judith, the Scourge Diva", "Shambling Ghast"), theirs=("Luminarch Aspirant+3", "Conclave Mentor+2", "Charming Prince"))
    for name in ("Judith, the Scourge Diva", "Shambling Ghast"):
        s.obj(name).since = s.g.turn        # cast this turn
    for seat in (0, 1):
        _lands(s, seat, True)
    D.apply(s.g, D.PASS)
    move = Player(0, "hard", random.Random(3)).move(s.g)
    assert move[0] == "attack" and s.id("Ophiomancer") in move[1]


def test_two_fives_go_together_or_not_at_all():
    """Critic 12b, 2026-12-24: Hard sent its two best into four guards who could take both, and had nobody left. Asked with
    numbers it was right: played on 60 times each from there, Hard against Hard, it wins 12 with both, 2 with nobody and none
    with one alone, for they cost the other side its four guards."""
    s = Scene(hand=("Swamp",), colours="UB", lands=7, life=17, their_life=18, their_hand=("Archangel of Thune", "Boros Elite", "Mountain"), their_lands=5,
              mine=("Gurmag Angler", "Fallen Shinobi", "Gorging Vulture"),
              theirs=("Kor Skyfisher", "Glorious Anthem", "Siege-Gang Commander", "Goblin", "Goblin", "Goblin"))
    s.obj("Kor Skyfisher").tapped = True
    _lands(s, 1, True)
    D.apply(s.g, D.PASS)
    both = {s.id("Gurmag Angler"), s.id("Fallen Shinobi")}
    for seed in (1, 2, 3):
        move = Player(0, "hard", random.Random(seed)).move(s.g)
        assert move[0] == "attack" and len(both & set(move[1])) != 1


def test_no_body_is_given_up_for_life_that_is_not_needed_yet():
    """Seen by a critic on 2026-12-24: at 9 life Hard gave up Ravenous Chupacabra, who was about to hit for 2, and then its
    unhurt Baloth for 4 life each. The Baloth can do that on the day it is needed; from there, waiting won twice as often."""
    s = Scene(mine=("Restoration Angel", "Loxodon Warhammer"), theirs=("Ravenous Chupacabra", "Ravenous Baloth", "Tireless Tracker"), life=23, their_life=9)
    angel, hammer = s.id("Restoration Angel"), s.id("Loxodon Warhammer")
    s.g.obj[hammer].att, s.g.obj[angel].tapped = angel, True
    s.g.active, s.g.step, s.g.ask, s.g.passed = 1, "main1", None, 0
    D.advance(s.g)
    D.apply(s.g, D.PASS)
    D.apply(s.g, ("attack", (s.id("Ravenous Chupacabra"), s.id("Ravenous Baloth"))))
    s.waits = False
    them = Player(1, "hard", random.Random(3))
    while s.g.active == 1:
        D.apply(s.g, them.move(s.g) if s.g.ask.seat == 1 else ("block", ()) if s.g.ask.kind == "block" else D.PASS)
    assert s.g.life == [17, 9] and s.zone("Ravenous Baloth") == s.zone("Ravenous Chupacabra") == "bf"


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_body_is_given_up_for_life_when_that_saves_the_match_or_the_body_is_lost_anyway(level):
    """Six fly in at 5 life: the Baloth buys the turn. And the Gnomes that die in a fight give their life first."""
    s = Scene(mine=("Keiga, the Tide Star+1",), theirs=("Ravenous Baloth",), their_life=5)
    D.apply(s.g, D.PASS)
    D.apply(s.g, ("attack", (s.id("Keiga, the Tide Star"),)))
    them = Player(1, level, random.Random(3))
    while s.g.over is None and s.g.active == 0:
        D.apply(s.g, them.move(s.g) if s.g.ask.seat == 1 else D.PASS)
    assert s.g.over is None and s.g.life[1] == 3
    s = Scene(mine=("Vorstclaw",), theirs=("Bottle Gnomes",), their_life=20)
    D.apply(s.g, D.PASS)
    D.apply(s.g, ("attack", (s.id("Vorstclaw"),)))
    D.apply(s.g, ("block", ((s.id("Bottle Gnomes"), s.id("Vorstclaw")),)))
    while s.g.over is None and s.g.active == 0:
        D.apply(s.g, them.move(s.g) if s.g.ask.seat == 1 else D.PASS)
    assert s.g.life[1] == 23
