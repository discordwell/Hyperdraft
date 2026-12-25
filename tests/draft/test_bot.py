"""What a person saw Hard do wrong in a draft's match, and that it moves in time."""
from __future__ import annotations

import random
from itertools import count

from src.ai.draft import combat, quick, registry, sure
from src.ai.draft.bot import LEVELS
from src.ai.draft.player import Player
from src.engine import draft_core as D
from tests.draft.scene import Scene


def hard(seat: int = 0, level: str = "hard") -> Player:
    return Player(seat, level, random.Random(3))


def turn(s: Scene, them: Player | None = None, me: Player | None = None) -> Scene:
    """The turn to its end: who has no bot lets everything happen."""
    g, now = s.g, s.g.turn
    while g.over is None and g.turn == now:
        bot = (me, them)[g.ask.seat]
        D.apply(g, bot.move(g) if bot else ("block", ()) if g.ask.kind == "block" else D.PASS)
    return s


# ---------------------------------------------------------------- the attack

# At 16 life it sent creatures it needed at home at eight of theirs, who let them through and struck back for exactly 16.
def test_hard_does_not_attack_itself_into_a_deadly_answer():
    s = Scene(hand=["Gatekeeper of Malakir", "Vraska's Contempt"], colours="G", lands=4, life=16, their_life=12, their_hand=["Mountain"],
              mine=["Blood Artist", "Elvish Visionary", "Elvish Visionary", "Jadelight Ranger+1", "Armorcraft Judge", "Dauthi Marauder"],
              theirs=["Carrion Feeder", "Vampire Nighthawk", "Throat Slitter", "Flametongue Kavu", "Carrion Feeder", "Gorging Vulture", "Young Pyromancer", "Solemn Simulacrum"])
    s.g.obj[s.id("Vampire Nighthawk")].tapped = True
    turn(s, me=hard())
    D.apply(s.g, D.PASS)
    theirs = combat.units(s.g, D.can_attack(s.g, 1))
    assert s.g.life[1] < 12, "the Marauder can block nobody: it may go"
    assert combat.best_blocks(theirs, combat.ready_blockers(s.g, 0), s.g.life[0], s.g.life[1]).through < s.g.life[0]


# One life against two 8/8: with Glorybringer at home the blocks hold, without it they do not.
def test_hard_stays_home_when_its_attack_leaves_it_dead():
    s = Scene(colours="UR", lands=7, life=1, their_life=23, theirs=["Conclave Mentor+6", "Verdurous Gearhulk+4"],
              mine=["Glorybringer", "Goblin", "Kiln Fiend", "Pia and Kiran Nalaar", "Pteramander", "Thopter", "Thopter"])
    for i in s.g.bf:
        s.g.obj[i].tapped = s.g.obj[i].ctl == 1
    assert not turn(s, me=hard()).g.obj[s.id("Glorybringer")].tapped


# Hellrider deals one for each of nine attackers, and Siege-Gang throws goblins: 18 life was within reach, and it attacked with nobody.
def test_hard_takes_a_win_that_its_attack_on_paper_does_not_show():
    s = Scene(hand=["Plains"], colours="RW", lands=7, life=4, their_life=18,
              mine=["Goblin"] * 5 + ["Hellrider", "Siege-Gang Commander", "Soldier", "Soldier"], theirs=["Restoration Angel", "Loxodon Warhammer"])
    s.g.obj[s.id("Loxodon Warhammer")].att = s.id("Restoration Angel")
    assert turn(s, them=hard(1), me=hard()).g.over == 0


def test_the_bot_keeps_the_myr_home_for_the_battlesphere():
    s, me = Scene(mine=["Myr Battlesphere", "Myr", "Myr", "Myr", "Myr"], colours="W"), hard()
    assert turn(s, me=me).g.life[1] == 20 - 8 - 4


# A critic, 2026-12-24: it let Ninja of the Deep Hours through four turns running, a card each time, with a Midnight Reaper standing there.
def test_hard_counts_what_comes_with_a_blow_when_it_blocks():
    s = Scene(hand=["Mortify", "Hero of Bladehold"], colours="WB", lands=4, life=21, their_life=16, theirs=["Ninja of the Deep Hours", "Pestermite+2"],
              mine=["Midnight Reaper", "Soul Warden", "Ayli, Eternal Pilgrim"], their_hand=["Island"] * 5)
    for name in ("Soul Warden", "Ayli, Eternal Pilgrim"):
        s.obj(name).tapped = True
    s.their_turn("Ninja of the Deep Hours", "Pestermite")
    while s.g.ask.kind != "block":
        D.apply(s.g, D.PASS)
    assert hard().move(s.g) == ("block", ((s.id("Midnight Reaper"), s.id("Ninja of the Deep Hours")),))


# ---------------------------------------------------------------- what it spends and what it answers

# Wall of Omens draws a card as it enters: with that still to come, Hard threw Valorous Stance on a creature nobody aimed at.
def test_an_answer_is_not_spent_on_a_creature_that_only_does_something_as_it_enters():
    s = Scene(hand=["Wall of Omens"], their_hand=["Valorous Stance"], their_lands=3, their_life=10, theirs=["Healer's Hawk", "Hangarback Walker+2"],
              mine=["Attended Knight", "Ajani's Pridemate", "Angel of Vitality", "Lone Missionary"])
    for i in s.g.bf:
        if s.g.obj[i].card.name == "Island" and s.g.obj[i].ctl == 1:
            s.g.obj[i].card = D.card_named("Plains")
    D.apply(s.g, next(m for m in D.moves(s.g) if m[0] == "cast"))
    them = hard(1)
    while s.g.stack:
        D.apply(s.g, them.move(s.g) if s.g.ask.seat == 1 else D.PASS)
    assert [s.g.obj[i].card.name for i in s.g.hand[1]] == ["Valorous Stance"]


# A critic, 2026-12-24: at 9 life Hard gave up a Chupacabra who was about to hit, and then its unhurt Baloth, for 4 life each.
def test_a_body_is_given_up_for_life_when_that_saves_the_match_and_not_before():
    s = Scene(mine=["Restoration Angel+1"], theirs=["Ravenous Chupacabra", "Ravenous Baloth", "Tireless Tracker"], life=23, their_life=9)
    s.obj("Restoration Angel").tapped = True
    turn(s.their_turn("Ravenous Chupacabra", "Ravenous Baloth"), them=hard(1))
    assert s.zone("Ravenous Baloth") == s.zone("Ravenous Chupacabra") == "bf"
    s = Scene(mine=["Keiga, the Tide Star+1"], theirs=["Ravenous Baloth"], their_life=5)
    D.apply(s.g, D.PASS), D.apply(s.g, ("attack", (s.id("Keiga, the Tide Star"),)))
    assert turn(s, them=hard(1)).g.over is None and s.g.life[1] == 3


# As printed, 2026-12-22. With a land in its plan Hard answered every question of its main phase with that land: a fault at the
# table. With the options worth the same it took the first: +2/+2 on their creature, 3 damage on its own Avatar.
def test_the_bot_answers_what_it_is_asked_and_for_its_own_side():
    s = Scene(hand=["Merfolk Branchwalker", "Forest", "Thragtusk"], library=["Vorstclaw"], colours="G", lands=2).cast("Merfolk Branchwalker")
    assert s.ask.prompt == "Explore" and hard().move(s.g) in D.moves(s.g)
    s = Scene(hand=["Faerie Seer"], library=["Plains", "Mulldrifter"], colours="WU", lands=7).cast("Faerie Seer")
    assert s.do(hard().move(s.g)).names("lib")[0] == "Mulldrifter", "no eighth land on top"
    s = Scene(hand=["Briarpack Alpha"], theirs=["Monastery Swiftspear"], colours="G").cast("Briarpack Alpha")
    assert s.ask and hard().move(s.g)[1] == s.id("Briarpack Alpha")
    s = Scene(hand=["Burning Sun's Avatar"], colours="R").cast("Burning Sun's Avatar")
    assert s.ask and hard().move(s.g)[1] is None


# ---------------------------------------------------------------- in time

# After each swap the next ninja may come, and the one sent home too: with five of them and fourteen lands one move took half a
# million copies of the game and forty seconds of the server that all matches share.
def test_a_handful_of_ninjas_takes_a_fixed_number_of_positions(monkeypatch):
    s = Scene(hand=["Ninja of the Deep Hours", "Prosperous Thief", "Moon-Circuit Hacker", "Moonsnare Specialist", "Mist-Syndicate Naga"],
              mine=["Faerie Seer", "Goblin", "Goblin+1", "Goblin+2", "Soldier", "Soldier+1", "Soldier+2", "Thopter"],
              theirs=["Penumbra Spider"], colours="UB", lands=14, their_life=30)
    monkeypatch.setitem(LEVELS, "regular", {**LEVELS["regular"], "swaps": 60})
    copies, clone = [], D.clone
    monkeypatch.setattr(D, "clone", lambda g: copies.append(1) or clone(g))
    bot = hard(level="regular")
    bot.clock = lambda: 0.0         # nothing but the count holds it
    assert bot.move(s.g) in D.moves(s.g) and len(copies) < 1500


# Two cards with two targets each are hundreds of moves among a dozen creatures. The clock was looked at once for the whole list:
# half a minute for one move.
def test_the_look_for_a_win_ends_in_the_middle_of_a_long_list_of_moves(monkeypatch):
    s = Scene(hand=["Arc Trail", "Prey Upon"], mine=["Goblin", "Goblin+1", "Goblin+2", "Kiln Fiend", "Kiln Fiend+1", "Vorstclaw"],
              theirs=["Penumbra Spider", "Penumbra Spider+1", "Penumbra Spider+2", "Soldier", "Soldier+1", "Soldier+2"], colours="RG")
    copies, clone = [], D.clone
    monkeypatch.setattr(D, "clone", lambda g: copies.append(1) or clone(g))
    assert sure.winning(s.g, 0, 10_000, lambda: len(copies) >= 20) is None and len(copies) == 20


# On a busy machine its time was up at the first look, and that is "end the turn": 18 turns of 43 in played matches (2026-12-24).
def test_with_no_time_left_hard_finishes_its_turn_and_does_not_give_it_away():
    seen = 0
    for seed in range(1, 5):
        dice = random.Random(seed)
        g = D.new_game((registry.deck_list("WG"), registry.deck_list("WU")), seed)
        g.log = None
        while g.over is None and not (g.turn > 6 and g.ask.kind == "main"):
            D.apply(g, quick.move(g, dice))
        if g.over is None and Player(g.ask.seat, "hard", random.Random(1), lambda: 0.0).move(D.clone(g)) != D.PASS:
            seen += 1       # ten seconds have gone at every look
            assert Player(g.ask.seat, "hard", random.Random(1), count(0, 10).__next__).move(g) != D.PASS, seed
    assert seen >= 2
