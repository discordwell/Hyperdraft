"""What a card prints, where a match puts it: answered, come back, taken, or beside a card that minds."""
from __future__ import annotations

import random

from src.ai.draft.player import Player
from src.ai.draft.port import PORT
from src.engine import draft_core as D
from src.table.games.draft import GAME
from tests.draft.scene import Scene
from tests.draft.test_table import Table


def their_answer(s: Scene, name: str, at: str) -> None:
    """The other side uses this before what is on the stack happens."""
    D.apply(s.g, next(m for m in D.moves(s.g) if m[0] == "act" and m[1] == s.id(name) and m[3] == (s.id(at),)))


def test_the_soldiers_of_hero_of_bladehold_are_there_for_the_battle_cry():
    s = Scene(mine=["Hero of Bladehold"])
    t = Table(s)
    t.do("Hero of Bladehold attacks")
    t.do("go:attack")
    assert s.life[1] == 20 - 3 - 2 * 2


def test_an_aura_that_comes_back_goes_on_a_creature():
    """Control Magic blinked by Brago lay on the table on nothing, and the creature stayed with its owner."""
    s = Scene(hand=["Control Magic"], mine=["Brago, King Eternal"], theirs=["Vorstclaw", "Grave Titan"], colours="U")
    s.cast("Control Magic", "Vorstclaw").attack("Brago, King Eternal").pick("Control Magic", None)
    Table(s).do("Control Magic goes on: their Grave Titan")
    assert (s.obj("Grave Titan").ctl, s.obj("Vorstclaw").ctl) == (0, 1)
    s = Scene(hand=["Flickerwisp", "Rancor"], mine=["Soul Warden"], colours="WG").cast("Rancor", "Soul Warden").cast("Flickerwisp")
    s.pick("Rancor").pass_().do(("attack", ())).pass_()
    assert s.pick("Flickerwisp").size("Flickerwisp") == (5, 1)


def test_brago_aims_at_what_he_sends_away():
    s = Scene(mine=["Brago, King Eternal", "Phantasmal Dragon", "Thraben Inspector"]).attack("Brago, King Eternal")
    s.pick("Phantasmal Dragon", "Thraben Inspector", None)
    assert s.zone("Phantasmal Dragon") == "grave" and s.count("Clue") == 1


def test_charming_prince_takes_back_your_creature():
    s = Scene(hand=["Charming Prince"], mine=["Vorstclaw"], theirs=["Sower of Temptation"])
    D.take_control(s.g, s.id("Vorstclaw"), 1, s.id("Sower of Temptation"))
    s.cast("Charming Prince").pick("Vorstclaw").end()
    assert s.obj("Vorstclaw").ctl == 0


def test_a_changeling_is_no_swamp():
    t = Table(Scene(grave=["Jarad, Golgari Lich Lord"], mine=["Changeling Outcast"], colours="G"))
    assert not [a for a in t.moves().values() if a.label.startswith("Jarad")]


def test_burning_suns_avatar_hits_them_though_the_creature_is_gone():
    s = Scene(hand=["Burning Sun's Avatar"], theirs=["Mogg Fanatic"], colours="R").cast("Burning Sun's Avatar")
    D.apply(s.g, D.PASS)
    D.apply(s.g, ("pick", s.id("Mogg Fanatic")))
    their_answer(s, "Mogg Fanatic", "me")
    assert s.life == (19, 17)


def test_an_exerted_dragon_stays_tapped_though_its_target_is_gone():
    s = Scene(mine=["Glorybringer"], theirs=["Mogg Fanatic"], colours="R").attack("Glorybringer")
    D.apply(s.g, ("pick", s.id("Mogg Fanatic")))
    their_answer(s, "Mogg Fanatic", "me")
    s.end().end()
    assert s.obj("Glorybringer").tapped


def test_counters_dealt_out_together_are_one_more_for_each_creature():
    s = Scene(hand=["Verdurous Gearhulk"], mine=["Conclave Mentor"], colours="G").cast("Verdurous Gearhulk")
    s.pick("Verdurous Gearhulk", "Verdurous Gearhulk", "Verdurous Gearhulk", "Conclave Mentor")
    assert s.size("Verdurous Gearhulk") == (8, 8) and s.size("Conclave Mentor") == (4, 4)


def test_an_evoked_creature_can_be_saved():
    """You were never asked once its sacrifice was on the way, and that came before the two cards."""
    t = Table(Scene(hand=["Mulldrifter", "Ephemerate"], colours="WU", lands=4))
    t.do(next(a.label for a in t.moves().values() if a.placement == "use:evoke"))
    assert len(t.board["you"]["hand"]) == 3 and '["pass"]' in t.moves()
    t.do("Cast Ephemerate → your Mulldrifter")
    assert len(t.board["you"]["hand"]) == 4 and len(t.board["you"]["creatures"]) == 1


def test_ragavan_can_be_given_up_before_he_leaves():
    s = Scene(mine=["Kari Zev, Skyship Raider", "Goblin Bombardment"], colours="R").attack("Kari Zev, Skyship Raider")
    while s.ask.window == "blocks":
        s.pass_()
    assert s.life[1] == 17
    s.use("Goblin Bombardment", "them").pick("Ragavan")
    assert s.life[1] == 16 and s.ask.kind == "main"


def test_creatures_that_die_together_die_as_they_stood():
    for mine in (["Angel of Invention", "Conclave Mentor"], ["Conclave Mentor", "Angel of Invention"]):
        assert Scene(hand=["Fumigate"], mine=mine).cast("Fumigate").life[0] == 20 + 2 + 3


def test_a_spell_cast_free_can_be_kicked():
    s = Scene(hand=["Shardless Agent"], library=["Into the Roil"], theirs=["Vorstclaw"], colours="UG", lands=5).cast("Shardless Agent")
    labels = [a.label for a in Table(s).moves().values()]
    assert "Cast Into the Roil free with kicker → their Vorstclaw" in labels and "Cast Into the Roil free → their Vorstclaw" in labels


def test_boros_charm_saves_what_is_no_creature():
    s = Scene(hand=["Boros Charm"], mine=["Loxodon Warhammer"], theirs=["Thrashing Brontodon"], their_lands=1, colours="RW")
    s.g.active, s.g.step, s.g.ask, s.g.passed = 1, "main1", None, 0
    D.advance(s.g)
    their_answer(s, "Thrashing Brontodon", "Loxodon Warhammer")
    s.cast("Boros Charm", mode=1)
    assert s.zone("Loxodon Warhammer") == "bf"


def test_the_bot_answers_what_it_is_asked():
    """With a land in its plan Hard answered every question of its main phase with that land: a fault at the table, and
    then the last option was taken, the card on top into the graveyard."""
    s = Scene(hand=["Merfolk Branchwalker", "Forest", "Thragtusk"], library=["Vorstclaw"], colours="G", lands=2)
    s.cast("Merfolk Branchwalker")
    assert s.ask.prompt == "Explore"
    assert Player(0, "hard", random.Random(1)).move(s.g) in D.moves(s.g)


def test_the_bot_does_not_keep_an_eighth_land_on_top():
    s = Scene(hand=["Faerie Seer"], library=["Plains", "Mulldrifter"], colours="WU", lands=7).cast("Faerie Seer")
    bot = Player(0, "hard", random.Random(1))
    assert bot.move(s.g)[1][0] == "bottom"
    assert bot.move(s.do(bot.move(s.g)).g)[1][0] == "top"


def test_the_bot_helps_its_own_side():
    """With the options worth the same at the end of the turn it took the first: +2/+2 on their creature, 3 damage on
    its own Avatar."""
    def answer(s: Scene) -> str | None:
        return Player(0, "hard", random.Random(1)).move(s.g)[1]
    s = Scene(hand=["Briarpack Alpha"], theirs=["Monastery Swiftspear"], colours="G").cast("Briarpack Alpha")
    assert answer(s) == s.id("Briarpack Alpha")
    assert answer(Scene(hand=["Burning Sun's Avatar"], colours="R").cast("Burning Sun's Avatar")) is None
    s = Scene(hand=["Pestermite"], theirs=["Wall of Omens"], their_lands=1, colours="U", lands=3).cast("Pestermite")
    assert s.g.obj[answer(s)].tapped and s.g.obj[answer(s)].ctl == 0, "a land of its own, for one more mana"


def test_the_bot_keeps_the_myr_home_for_the_battlesphere():
    s, bot = Scene(mine=["Myr Battlesphere", "Myr", "Myr", "Myr", "Myr"], colours="W"), Player(0, "hard", random.Random(1))
    while s.g.ask.kind != "main" or s.g.step == "main1":
        D.apply(s.g, bot.move(s.g))
    assert s.g.life[1] == 20 - 8 - 4


def test_what_is_an_instant_is_asked_for_at_the_end_of_their_turn():
    """Cycling Unearth and Scavenging Ooze's meal were offered in one's own main phases only, unless "ask me" was on."""
    for how in ({"hand": ["Unearth"]}, {"mine": ["Scavenging Ooze"], "their_grave": ["Vorstclaw"]}):
        s = Scene(colours="BG", lands=2, **how)
        s.end()
        D.apply(s.g, D.PASS)
        assert (s.g.ask.seat, s.g.ask.window) == (0, "end") and len(D.moves(s.g)) > 1, how


def test_who_destroys_journey_to_nowhere_too_soon_loses_the_creature_for_good():
    s = Scene(hand=["Journey to Nowhere"], theirs=["Vorstclaw", "Thrashing Brontodon"], their_lands=1, colours="W")
    s.cast("Journey to Nowhere").pick("Vorstclaw")
    their_answer(s, "Thrashing Brontodon", "Journey to Nowhere")
    assert s.zone("Journey to Nowhere") == "grave" and s.zone("Vorstclaw") == "exile"


def test_who_wants_to_be_asked_can_answer_before_the_attack():
    """Pestermite could not tap an attacker, nor Swords to Plowshares meet Hero of Bladehold before her Soldiers did."""
    s = Scene(hand=["Swords to Plowshares"], theirs=["Hero of Bladehold"], colours="WU").end()
    t = Table(s)
    t.game.g.wary = 1
    assert GAME.port.apply(t.game, next(a for a in PORT.legal(t.game, PORT.decision(t.game)) if a.id == '["pass"]')).ok
    assert t.game.g.ask.seat == 0 and "Let them attack" in [a.label for a in t.moves().values()]
    t.do("Cast Swords to Plowshares → their Hero of Bladehold")
    assert t.game.g.life == [20, 23] and s.count("Soldier", 1) == 0
