"""What `src/wiki/about/yugioh.py` says of the cards, played in a duel set up by hand (`tests/yugioh_scene.py`)."""
from __future__ import annotations

import pytest
from played import plays, unplayed

from src.ai.yugioh import bot
from src.cards.yugioh.core_decks import CARDS, DECKS
from src.engine import yugioh_core as Y
from src.wiki import about
from src.wiki.about import yugioh
from src.wiki.about.yugioh import _bound, _waiting
from tests.yugioh_scene import Scene

WAITING = [c.name for c in _waiting()]
STORM, TYPHOON, MOON = "Heavy Storm", "Mystical Space Typhoon", "Book of Moon"


def theirs(**more) -> Scene:
    """The other side's turn."""
    return Scene(first=1, **more)


def calm(s: Scene) -> Scene:
    """Whoever may answer lets it be, and what must be chosen is the first there is."""
    while s.asked and s.asked[1] != "main":
        verb, card, picks = next((m for m in s.moves() if m[0] == "pass"), s.moves()[0])
        s.do(verb, card, *picks)
    return s


# ------------------------------------------------------------------------------------------------ what beats each one

@plays("yugioh", *(f"How do I beat {name}?" for name in yugioh.beaten()))
def test_what_beats_each_monster():
    said = {a.card: a.answer for a in about.read("yugioh") if a.ask.startswith("How do I beat ")}
    three = "Blue-Eyes White Dragon"

    def falls(by: str, name: str, stands: str = "") -> bool:
        s = Scene(mine=[by], theirs=[name + stands], their_hand=["Luster Dragon"] * 3)
        assert s.atk(by) == CARDS[by].atk
        calm(s.do("attack", by, f"their {name}"))
        return s.at(f"their {name}") != "their field"

    for name in yugioh.beaten():
        card = CARDS[name]
        assert str(card.atk) in said[name] and str(card.df) in said[name], name
        for by in yugioh.stronger(name)[:3]:
            assert falls(by, name) and (card.atk < 1600 or card.sub == "flip" or by in said[name]), (by, name)
        assert falls(three, name, "/def")
        if card.atk < CARDS[three].atk:
            assert falls(three, name)
        weaker = next(n for n in ("Luster Dragon", "Vorse Raider", "Masked Dragon", "Gravekeeper's Guard", "Giant Germ", "Decoy Dragon", "Treeborn Frog") if CARDS[n].atk < card.atk or card.atk == 100)
        assert card.atk == 100 or not falls(weaker, name) or name in ("D.D. Warrior Lady",), (weaker, name)
        if "Sakuretsu Armor" in said[name]:
            for trap in ("Sakuretsu Armor", "Mirror Force"):
                s = theirs(mine=["Sangan"], theirs=[name], backs=[trap]).do("attack", f"their {name}", "Sangan").do("answer", trap)
                assert calm(s).at(f"their {name}") == "grave", (trap, name)
            assert Scene(theirs=[name], hand=["Smashing Ground"]).do("play", "Smashing Ground", f"their {name}").at(f"their {name}") == "grave"
        if card.sub == "flip":
            s = Scene(hand=["Nobleman of Crossout"], theirs=[f"{name}/set"]).do("play", "Nobleman of Crossout", f"their {name}")
            assert "Nobleman" in said[name] and s.at(f"their {name}") == "banished" and s.asked == (0, "main") and s.life == (8000, 8000), name


@plays("yugioh", "How do I beat a monster in defence?")
def test_a_monster_in_defence():
    name = "Gravekeeper's Spy"
    for by, dead, lost in (("Blue-Eyes White Dragon", True, (0, 0)), ("Luster Dragon", False, (100, 0))):
        s = calm(Scene(mine=[by], theirs=[f"{name}/def"]).do("attack", by, f"their {name}"))
        assert (s.at(f"their {name}") == "grave") == dead and s.life == (8000 - lost[0], 8000 - lost[1]) and s.at(by) == "field"
    s = calm(Scene(mine=["Spear Dragon"], theirs=["Masked Dragon/def"]).do("attack", "Spear Dragon", "their Masked Dragon"))
    assert s.life == (8000, 8000 - 800)


@plays("yugioh", "Can I save my monster from a card that is aimed at it?")
def test_what_answers_a_card_aimed_at_a_monster():
    """Every card of the decks that hits a monster, against every one that waits; Chain Strike may be piled on and saves nobody."""
    helps = {}
    for card in ("Smashing Ground", "Brain Control", "Dark Hole", "Lightning Vortex", "Enemy Controller", MOON, "Ring of Destruction", "Compulsory Evacuation Device", "Snatch Steal", "Nightmare Wheel"):
        for waits in WAITING:
            held = CARDS[card].kind == Y.SPELL and CARDS[card].sub != "quick"
            s = Scene(first=1, mine=["Sangan"], backs=[waits], hand=["Kuriboh"], theirs=["Masked Dragon"], their_hand=[card, "Kuriboh"] if held else [], their_backs=[] if held else [card])
            hit = [m for m in s.moves() if m[1] == f"their {card}" and (not m[2] or "Sangan" in m[2])]
            if not hit:  # Nightmare Wheel only answers
                s = Scene(mine=["Sangan"], backs=[waits], theirs=["Masked Dragon"], their_backs=[card]).do("attack", "Sangan", "their Masked Dragon")
                hit = [m for m in s.moves() if m[1] == f"their {card}"]
            s.do(*hit[0][:2], *hit[0][2])
            if s.asked == (0, "respond") and any(m[1] == waits for m in s.moves()):
                helps.setdefault(waits, set()).add(card)
    assert set(helps) == {TYPHOON, "Chain Strike"} and helps[TYPHOON] == {"Snatch Steal", "Nightmare Wheel"}
    s = Scene(first=1, mine=["Sangan"], backs=[TYPHOON], their_hand=["Snatch Steal"]).do("play", "their Snatch Steal", "Sangan")
    s.do(*next(m for m in s.moves() if m[1] == TYPHOON)[:2], "their Snatch Steal")
    assert calm(s).at("Sangan") == "field"


# ------------------------------------------------------------------------------------------------ what waits face-down

MOMENTS = {"attack": ("attack", "their Luster Dragon", "Sangan"), "summon": ("summon", "their Vorse Raider"), "end": ("end",),
           "stays": ("play", "their Messenger of Peace"), "hit": ("play", f"their {TYPHOON}")}


@plays("yugioh", *(f"When can I use {name}?" for name in WAITING), "Can I still use my card when Typhoon destroys it?")
@pytest.mark.parametrize("name", WAITING)
def test_a_card_that_waits_answers_what_the_wiki_says(name):
    card, lies = CARDS[name], dict(mine=["Sangan"], grave=["Kuriboh"], hand=["Sinister Serpent"], backs=[name])
    for moment, move in MOMENTS.items():
        s = theirs(theirs=["Luster Dragon"], their_hand=["Vorse Raider", "Messenger of Peace", TYPHOON], their_backs=["Mirror Force"], **lies)
        s.do(*move, *((name,) if moment == "hit" else ()))
        assert s.can("answer", name) == (moment in card.answers or "chain" in card.answers and moment in ("stays", "hit")), moment
    own = Scene(theirs=["Luster Dragon"], their_backs=["Waboku"], **lies)
    assert own.can("play", name) == ((card.kind == Y.SPELL or card.own_turn) and name != "Chain Strike")


def test_what_mirror_force_and_the_other_answers_to_an_attack_do():
    lies = dict(mine=["Sangan"], theirs=["Luster Dragon", "Vorse Raider", "Goblin Attack Force/def"])
    s = theirs(backs=["Mirror Force"], **lies).do("attack", "their Luster Dragon", "Sangan").do("answer", "Mirror Force")
    assert [m.card.name for m in s.d.mons(1)] == ["Goblin Attack Force"]
    s = theirs(backs=["Sakuretsu Armor"], **lies).do("attack", "their Luster Dragon", "Sangan").do("answer", "Sakuretsu Armor")
    assert len(s.d.mons(1)) == 2 and s.at("Sangan") == "field"
    s = theirs(backs=["Magic Cylinder"], **lies).do("attack", "their Luster Dragon", "Sangan").do("answer", "Magic Cylinder")
    assert s.life == (8000, 8000 - 1900) and len(s.d.mons(1)) == 3
    s = theirs(backs=["Dimension Wall"], **lies).do("attack", "their Luster Dragon", "Sangan").do("answer", "Dimension Wall")
    assert s.life == (8000, 8000 - 900) and s.at("Sangan") == "grave"
    s = theirs(backs=["Nightmare Wheel"], **lies).do("attack", "their Luster Dragon", "Sangan").do("answer", "Nightmare Wheel", "their Luster Dragon")
    assert s.life == (8000, 8000) and s.at("Sangan") == "field"
    s = theirs(backs=["Gravity Bind"], **lies).do("attack", "their Luster Dragon", "Sangan").do("answer", "Gravity Bind")
    assert s.life == (8000, 8000) and not s.can("attack", "their Vorse Raider")


def test_waboku_stops_battle_and_nothing_else():
    s = theirs(mine=["Sangan"], theirs=["Luster Dragon", "Solar Flare Dragon", "Cannon Soldier"], backs=["Waboku"])
    s.do("attack", "their Luster Dragon", "Sangan").do("answer", "Waboku").do("attack", "their Solar Flare Dragon", "Sangan")
    assert s.life[0] == 8000 and s.at("Sangan") == "field"
    calm(s.do("use", "their Cannon Soldier", "their Cannon Soldier"))
    s.do("end")
    assert s.life[0] == 8000 - 500 - 500


def test_what_counts_as_summoned():
    up = dict(mine=["Sangan"], backs=["Torrential Tribute", "Bottomless Trap Hole"])
    assert not Scene(hand=["Luster Dragon"], backs=["Torrential Tribute"]).do("summon", "Luster Dragon").can("answer", "Torrential Tribute")
    s = theirs(theirs=["Luster Dragon/set"], **up).do("flip", "their Luster Dragon")
    assert s.can("answer", "Torrential Tribute") and s.can("answer", "Bottomless Trap Hole")
    s.do("answer", "Bottomless Trap Hole")
    assert s.at("their Luster Dragon") == "banished"
    s = theirs(their_hand=["Ancient Rules", "Blue-Eyes White Dragon"], **up).do("play", "their Ancient Rules", "their Blue-Eyes White Dragon")
    assert s.can("answer", "Bottomless Trap Hole")
    s.do("answer", "Torrential Tribute")
    assert not s.d.mons(0) + s.d.mons(1)
    s = theirs(their_hand=["Luster Dragon"], **up).do("set", "their Luster Dragon")
    assert s.asked == (1, "main")
    s = theirs(their_hand=["Solar Flare Dragon"], **up).do("summon", "their Solar Flare Dragon")
    assert s.can("answer", "Bottomless Trap Hole")  # 1500 is enough
    assert not theirs(their_hand=["Sangan"], **up).do("summon", "their Sangan").can("answer", "Bottomless Trap Hole")


def test_the_ring_takes_both_lives():
    s = Scene(mine=["Sangan"], backs=["Ring of Destruction"], theirs=["Luster Dragon"], life=(1000, 1000)).do("play", "Ring of Destruction", "their Luster Dragon")
    assert s.d.over == (None, "life")
    assert Scene(mine=["Sangan"], backs=["Ring of Destruction"]).do("play", "Ring of Destruction", "Sangan").life == (7000, 7000)


def test_call_of_the_haunted_at_the_end_of_their_turn():
    s = theirs(grave=["Luster Dragon"], backs=["Call of the Haunted"], theirs=["Kuriboh"]).do("end").do("answer", "Call of the Haunted", "Luster Dragon")
    assert s.asked == (0, "main") and s.can("attack", "Luster Dragon", "their Kuriboh")
    s = Scene(grave=["Luster Dragon"], backs=["Call of the Haunted"], hand=[MOON]).do("play", "Call of the Haunted", "Luster Dragon").do("play", MOON, "Luster Dragon")
    assert s.at("Luster Dragon") == "field" and s.at("Call of the Haunted") == "grave"


def test_what_is_sent_back():
    s = Scene(theirs=["Thousand-Eyes Restrict", "Sheep Token"], mine=["Luster Dragon"], backs=["Compulsory Evacuation Device"] * 3)
    s.do("play", "Compulsory Evacuation Device", "their Thousand-Eyes Restrict").do("play", "Compulsory Evacuation Device 2", "their Sheep Token")
    s.do("play", "Compulsory Evacuation Device 3", "Luster Dragon")
    assert s.at("their Thousand-Eyes Restrict") == "extra" and s.at("their Sheep Token") == "nowhere" and s.at("Luster Dragon") == "hand"


def test_what_the_burning_cards_count():
    s = Scene(theirs=["Sheep Token"], their_hand=["Sangan", "Kuriboh"], their_backs=["Waboku"], backs=["Ojama Trio", "Just Desserts", "Secret Barrel"])
    s.do("play", "Secret Barrel")
    assert s.life[1] == 8000 - 200 * 4
    s.do("play", "Ojama Trio").do("play", "Just Desserts")
    assert s.life[1] == 8000 - 800 - 500 * 4
    full = Scene(theirs=["Sangan", "Kuriboh", "Luster Dragon"], backs=["Ojama Trio"])
    assert not full.can("play", "Ojama Trio")
    s = theirs(theirs=["Ojama Token"], their_hand=["Mobius the Frost Monarch"])
    assert not s.can("summon", "their Mobius the Frost Monarch")
    s = Scene(theirs=["Man-Eater Bug/set", "Luster Dragon"], mine=["Sangan"], backs=["Ceasefire"]).do("play", "Ceasefire")
    assert s.life == (8000, 7000) and s.at("Sangan") == "field" and s.stands("their Man-Eater Bug") == Y.DEF
    s = theirs(their_hand=[TYPHOON], backs=["Waboku", "Poison of the Old Man", "Chain Strike"]).do("play", f"their {TYPHOON}", "Waboku")
    s.do("answer", "Poison of the Old Man", "hurt") if s.can("answer", "Poison of the Old Man") else s.do("answer", "Chain Strike")
    assert s.life[1] == 8000 - 800
    s = Scene(hand=["Poison of the Old Man", "Chain Strike"]).do("play", "Poison of the Old Man", "hurt").do("answer", "Chain Strike")
    assert s.life[1] == 8000 - 800 - 800


def test_scapegoat_and_the_summon():
    s = Scene(hand=["Scapegoat", "Luster Dragon"]).do("play", "Scapegoat")
    assert not s.can("summon", "Luster Dragon") and s.can("set", "Luster Dragon")
    assert not Scene(hand=["Scapegoat", "Luster Dragon"]).do("summon", "Luster Dragon").can("play", "Scapegoat")
    assert not Scene(hand=["Scapegoat"], mine=["Sangan", "Kuriboh"]).can("play", "Scapegoat")
    s = theirs(mine=["Sangan"], theirs=["Luster Dragon"], backs=["Scapegoat"]).do("attack", "their Luster Dragon", "Sangan").do("answer", "Scapegoat")
    assert s.at("Sangan") == "grave" and s.life[0] == 7100 and len(s.tokens(0, "Sheep Token")) == 4


def test_an_attacker_that_is_turned():
    for name, picks in ((MOON, ("their Luster Dragon",)), ("Enemy Controller", ("their Luster Dragon",))):
        s = theirs(mine=["Sangan"], theirs=["Luster Dragon"], backs=[name]).do("attack", "their Luster Dragon", "Sangan").do("answer", name, *picks)
        assert s.at("Sangan") == "field" and s.life == (8000, 8000) and not s.can("attack", "their Luster Dragon")
    s = Scene(mine=["Sangan", "Kuriboh"], theirs=["Luster Dragon"], hand=["Enemy Controller", "Mobius the Frost Monarch"]).do("play", "Enemy Controller", "Kuriboh", "their Luster Dragon")
    assert s.can("attack", "their Luster Dragon") and s.can("summon", "Mobius the Frost Monarch", "their Luster Dragon")
    s = Scene(mine=["Dekoichi the Battlechanted Locomotive"], hand=[MOON]).do("play", MOON, "Dekoichi the Battlechanted Locomotive")
    held = s.held()
    calm(calm(s.do("end")).do("end")).do("flip", "Dekoichi the Battlechanted Locomotive")
    assert s.held() == held + 2  # the card of the turn, and his


def test_typhoon_and_what_is_turned_up_already():
    lies = dict(mine=["Sangan"], theirs=["Luster Dragon"], their_hand=[TYPHOON])
    s = theirs(backs=["Sakuretsu Armor"], **lies).do("attack", "their Luster Dragon", "Sangan").do("answer", "Sakuretsu Armor")
    assert s.at("their Luster Dragon") == "grave" and s.asked == (1, "main")  # Typhoon had no chance
    s = theirs(backs=["Gravity Bind"], **lies).do("attack", "their Luster Dragon", "Sangan").do("answer", "Gravity Bind").do("answer", f"their {TYPHOON}", "Gravity Bind")
    assert s.at("Sangan") == "grave"
    s = theirs(backs=["Raigeki Break"], hand=["Kuriboh"], **lies).do("play", f"their {TYPHOON}", "Raigeki Break").do("answer", "Raigeki Break", "their Luster Dragon")
    assert s.at("their Luster Dragon") == "grave" and s.held() == 0
    s = Scene(theirs=["Sangan"], their_backs=["Mirror Force"], hand=[TYPHOON])
    assert s.do("play", TYPHOON, "their Mirror Force").at("their Mirror Force") == "grave"
    new = theirs(their_hand=[TYPHOON, "Kuriboh"], backs=["Raigeki Break"], hand=["Kuriboh"])
    new.d.spell("Raigeki Break").born = new.d.turn
    assert not new.do("play", f"their {TYPHOON}", "Raigeki Break").can("answer", "Raigeki Break")  # laid this very turn


# ------------------------------------------------------------------------------------------------ Warriors

@plays("yugioh", "Two Marauding Captains, and I cannot attack anything. What now?", "Whom can Marauding Captain bring?")
def test_marauding_captain():
    captain, two = "Marauding Captain", ["Marauding Captain", "Marauding Captain"]
    s = Scene(mine=["Luster Dragon"], hand=["Smashing Ground", MOON], theirs=two)
    assert not s.can("attack")
    assert Scene(mine=["Luster Dragon"], hand=[MOON], theirs=two).do("play", MOON, f"their {captain}").can("attack", "Luster Dragon", f"their {captain} 2")
    assert s.do("play", "Smashing Ground", f"their {captain}").can("attack", "Luster Dragon", f"their {captain} 2")
    mixed = Scene(mine=["Luster Dragon"], theirs=[*two, "Breaker the Magical Warrior"])
    assert [m[2] for m in mixed.moves("attack")] == [("their Breaker the Magical Warrior",)]
    s = Scene(hand=[captain, "Breaker the Magical Warrior", captain, "Elemental HERO Stratos", "Sangan"], theirs=["Kuriboh"], deck=["Elemental HERO Wildheart"])
    s.do("summon", captain).pick("Breaker the Magical Warrior")
    assert s.atk("Breaker the Magical Warrior") == 1600 and s.asked == (0, "main") and s.can("attack", "Breaker the Magical Warrior")
    s = Scene(hand=[captain, captain, "Sangan"]).do("summon", captain).pick(f"{captain} 2")
    assert s.asked == (0, "main") and s.held() == 1
    s = Scene(hand=[captain, "Elemental HERO Stratos"], deck=["Elemental HERO Wildheart"]).do("summon", captain).pick("Elemental HERO Stratos")
    assert "Elemental HERO Wildheart" in s.options


@plays("yugioh", "Does Command Knight make herself stronger?")
def test_command_knight():
    s = Scene(mine=["Luster Dragon"], theirs=["Command Knight"])
    assert s.atk("their Command Knight") == 1600 and s.can("attack", "Luster Dragon", "their Command Knight")
    s = Scene(mine=["Luster Dragon"], theirs=["Command Knight", "Command Knight"])
    assert s.atk("their Command Knight") == 2000 and not s.can("attack")


@plays("yugioh", "When can Goblin Attack Force attack again?")
def test_the_goblins_lie_a_whole_turn():
    him = "Goblin Attack Force"
    s = calm(Scene(mine=[him], theirs=["Sangan"]).do("attack", him, "their Sangan"))
    for again in (False, True):
        calm(s.do("end")), calm(s.do("end"))
        assert s.can("turn", him) == again
    assert s.do("turn", him).can("attack", him)
    s = theirs(mine=[f"{him}/def"], theirs=["Sangan"]).do("attack", "their Sangan", him)
    assert s.at(him) == "grave" and s.life[0] == 8000


@plays("yugioh", "Why has Breaker no 300 more?")
def test_breaker_and_his_three_hundred():
    him = "Breaker the Magical Warrior"
    s = Scene(hand=["Monster Reborn"], grave=[him], their_backs=["Waboku"]).do("play", "Monster Reborn", him, Y.ATK)
    assert s.atk(him) == 1600 and not s.can("use", him)
    s = Scene(hand=[him], their_backs=["Waboku"]).do("summon", him)
    assert s.atk(him) == 1900 and s.do("use", him, "their Waboku").at("their Waboku") == "grave"


@plays("yugioh", "Can D.D. Warrior Lady take a stronger monster with her?")
def test_the_warrior_lady_takes_a_stronger_one():
    her = "D.D. Warrior Lady"
    s = Scene(mine=[her], theirs=["Blue-Eyes White Dragon"]).do("attack", her, "their Blue-Eyes White Dragon")
    assert s.life[0] == 8000 - 1500 and s.pick("their Blue-Eyes White Dragon").at("their Blue-Eyes White Dragon") == s.at(her) == "banished"
    s = theirs(mine=[her], theirs=["Blue-Eyes White Dragon"]).do("attack", "their Blue-Eyes White Dragon", her)
    assert s.asked == (0, "choice")


@plays("yugioh", "What stops Elemental HERO Wildheart?")
def test_traps_and_wildheart():
    him = "Elemental HERO Wildheart"
    for trap in ("Mirror Force", "Sakuretsu Armor"):
        s = theirs(mine=["Sangan"], theirs=[him, "Luster Dragon"], backs=[trap]).do("attack", f"their {him}", "Sangan")
        assert calm(s.do("answer", trap) if s.can("answer", trap) else s).at(f"their {him}") == "their field" and s.at("Sangan") == "grave"
    assert not theirs(their_hand=[him], backs=["Bottomless Trap Hole"]).do("summon", f"their {him}").can("answer", "Bottomless Trap Hole")
    s = theirs(their_hand=[him], mine=["Sangan"], backs=["Torrential Tribute"]).do("summon", f"their {him}").do("answer", "Torrential Tribute")
    assert s.at(f"their {him}") == "their field" and s.at("Sangan") == "grave"
    assert not Scene(theirs=[him], backs=["Ring of Destruction"]).can("play", "Ring of Destruction")
    assert Scene(mine=[him], theirs=["Kuriboh"], up=["their Gravity Bind"]).can("attack", him)
    assert Scene(theirs=[him], hand=["Smashing Ground"]).do("play", "Smashing Ground", f"their {him}").at(f"their {him}") == "grave"


@plays("yugioh", "Whom should Warrior Lady of the Wasteland bring?")
def test_who_comes_for_the_lady_of_the_wasteland():
    her, main = "Warrior Lady of the Wasteland", list(dict.fromkeys(DECKS["warrior"].main))
    s = theirs(mine=[her], theirs=["Luster Dragon"], deck=main).do("attack", "their Luster Dragon", her)
    said = {"Marauding Captain", "Elemental HERO Wildheart", her + " 2", "Amazoness Swords Woman", "Exiled Force"}
    assert s.options == said | {None}
    s.pick("Marauding Captain")
    assert s.asked == (1, "main")


@plays("yugioh", "Should I attack a stronger monster with Amazoness Swords Woman?")
def test_amazoness():
    her = "Amazoness Swords Woman"
    s = Scene(mine=[her], theirs=["Blue-Eyes White Dragon"]).do("attack", her, "their Blue-Eyes White Dragon")
    assert s.life == (8000, 6500) and s.at(her) == "grave"
    s = Scene(mine=[her], theirs=["Gravekeeper's Spy/def"]).do("attack", her, "their Gravekeeper's Spy")
    assert s.life == (8000, 7500) and s.at(her) == "field"


@plays("yugioh", "When can I use Exiled Force?")
def test_exiled_force():
    s = Scene(hand=["Exiled Force"], theirs=["Spirit Reaper/set"]).do("summon", "Exiled Force").do("use", "Exiled Force", "their Spirit Reaper")
    assert s.at("their Spirit Reaper") == "grave" == s.at("Exiled Force")
    assert not theirs(mine=["Exiled Force"], theirs=["Luster Dragon"]).do("attack", "their Luster Dragon", "Exiled Force").can("use", "Exiled Force")


@plays("yugioh", "Don Zaloog: their hand, or the top 2 of their deck?")
def test_don_zaloog():
    s = Scene(mine=["Don Zaloog"], their_hand=["Sangan"]).do("attack", "Don Zaloog")
    assert s.options == {"hand", "deck"} and s.pick("hand").held(1) == 0
    assert len(Scene(mine=["Don Zaloog"]).do("attack", "Don Zaloog").d.grave[1]) == 2
    assert theirs(mine=["Don Zaloog"], theirs=["Sangan"], their_hand=["Kuriboh"]).do("attack", "their Sangan", "Don Zaloog").asked == (0, "choice")


@plays("yugioh", "Fetch a HERO or destroy a card with Stratos?")
def test_stratos():
    him, deck = "Elemental HERO Stratos", ["Elemental HERO Wildheart", "Elemental HERO Stratos"]
    assert Scene(hand=[him], deck=deck, their_backs=["Waboku"]).do("summon", him).options == {"Elemental HERO Wildheart", him + " 2", None}
    s = Scene(hand=["Monster Reborn"], grave=[him], mine=["Elemental HERO Wildheart"], deck=deck, their_backs=["Waboku", "Mirror Force"]).do("play", "Monster Reborn", him, Y.ATK)
    assert "their Waboku" in s.options and s.pick("their Waboku").asked == (0, "main")


@plays("yugioh", "Whom should I fetch with Reinforcement of the Army?", "How much do The A. Forces give?")
def test_the_army():
    main = list(dict.fromkeys(DECKS["warrior"].main))
    s = Scene(hand=["Reinforcement of the Army"], deck=main).do("play", "Reinforcement of the Army")
    assert {"Marauding Captain", "Elemental HERO Stratos", "Exiled Force"} <= s.options and "Breaker the Magical Warrior" not in s.options
    three = ["Exiled Force", "Don Zaloog", "Marauding Captain"]
    assert Scene(mine=three, up=["The A. Forces"]).atk("Exiled Force") == 1600 and Scene(mine=three, up=["The A. Forces"] * 2).atk("Exiled Force") == 2200
    assert Scene(mine=[*three[:2], "Marauding Captain/set"], up=["The A. Forces"]).atk("Exiled Force") == 1400


@plays("yugioh", "Can I choose what Smashing Ground destroys?")
def test_smashing_ground():
    s = Scene(hand=["Smashing Ground"], theirs=["Blue-Eyes White Dragon", "Command Knight/def", "Des Koala", "Gravekeeper's Spy/set"])
    assert [m[2] for m in s.moves("play")] == [("their Blue-Eyes White Dragon",)]
    s = Scene(mine=["Exiled Force"], theirs=["Blue-Eyes White Dragon", "Command Knight/def", "Gravekeeper's Spy/set"])
    assert all(s.can("use", "Exiled Force", f"their {name}") for name in ("Blue-Eyes White Dragon", "Command Knight", "Gravekeeper's Spy"))


@plays("yugioh", "Why are all my copies gone from the deck?", "When should I play Nobleman of Crossout?")
def test_nobleman():
    name = "Dekoichi the Battlechanted Locomotive"
    s = Scene(hand=["Nobleman of Crossout"], theirs=[f"{name}/set", "Luster Dragon"], their_deck=[name], their_hand=[name], deck=[name])
    assert len(s.moves("play")) == 1
    s.do("play", "Nobleman of Crossout", f"their {name}")
    assert s.at(f"their {name}") == s.at(name) == "banished" and s.held(1) == 1 and not [c for c in s.d.deck[1] if s.d.name[c] == name]


@plays("yugioh", "They took my monster with Snatch Steal. How do I get it back?", "What can I do with a monster I took with Snatch Steal?")
def test_snatch_steal():
    def stolen(**more) -> Scene:
        return Scene(theirs=["Luster Dragon"], hand=["Snatch Steal", "Mobius the Frost Monarch", MOON], **more).do("play", "Snatch Steal", "their Luster Dragon")
    s = stolen(their_hand=[TYPHOON])
    assert s.can("attack", "their Luster Dragon") and s.can("summon", "Mobius the Frost Monarch", "their Luster Dragon")
    calm(s.do("end"))
    assert s.life[1] == 9000 and s.do("play", f"their {TYPHOON}", "Snatch Steal").at("their Luster Dragon") == "their field"
    s = stolen().do("play", MOON, "their Luster Dragon")
    assert s.at("their Luster Dragon") == "field" and s.at("Snatch Steal") == "grave" and calm(s.do("end")).life[1] == 8000
    s = stolen()
    calm(s.do("summon", "Mobius the Frost Monarch", "their Luster Dragon"))
    assert s.at("their Luster Dragon") == "grave"


@plays("yugioh", "What happens to the monster when Premature Burial goes?")
def test_premature_burial():
    lies = dict(grave=["Luster Dragon", "Black Luster Soldier - Envoy of the Beginning"], hand=["Premature Burial", MOON, TYPHOON])
    s = Scene(**lies)
    assert [m[2] for m in s.moves("play", "Premature Burial")] == [("Luster Dragon",)]
    assert s.do("play", "Premature Burial", "Luster Dragon").do("play", TYPHOON, "Premature Burial").at("Luster Dragon") == "grave"
    s = Scene(**lies).do("play", "Premature Burial", "Luster Dragon").do("play", MOON, "Luster Dragon")
    assert s.at("Premature Burial") == "grave" and s.at("Luster Dragon") == "field"


@plays("yugioh", "Play Heavy Storm now or keep it?")
def test_heavy_storm():
    s = Scene(hand=[STORM], backs=["Waboku"], their_backs=["Mirror Force", "Secret Barrel"]).do("play", STORM)
    assert s.can("answer", "their Secret Barrel") and not s.can("answer", "their Mirror Force")
    s.do("answer", "their Secret Barrel")
    assert not s.d.backs(0) + s.d.backs(1) and s.life[0] < 8000


# ------------------------------------------------------------------------------------------------ Goat Control

@plays("yugioh", "How do I bring out Black Luster Soldier?", "Banish a monster with Black Luster Soldier, or attack?")
def test_black_luster_soldier():
    him = "Black Luster Soldier - Envoy of the Beginning"
    s = Scene(hand=[him, "Sangan", "Monster Reborn"], grave=["D.D. Warrior Lady", "Kuriboh"], theirs=["Luster Dragon"]).do("call", him)
    assert s.at("D.D. Warrior Lady") == s.at("Kuriboh") == "banished" and s.can("summon", "Sangan") and s.can("attack", him)
    assert not Scene(hand=["Monster Reborn"], grave=[him]).can("play", "Monster Reborn")
    s = Scene(mine=[him], theirs=["Luster Dragon"]).do("attack", him, "their Luster Dragon")
    assert not s.can("use", him) and s.do("attack", him).life[1] == 8000 - 1100 - 3000
    assert not Scene(mine=[him], theirs=["Luster Dragon", "Sangan/set"]).do("use", him, "their Sangan").can("attack", him)


@plays("yugioh", "Can Chaos Sorcerer attack after he has banished a monster?")
def test_chaos_sorcerer():
    s = Scene(hand=["Chaos Sorcerer", "Sangan"], grave=["D.D. Warrior Lady", "Kuriboh"], theirs=["Luster Dragon", "Man-Eater Bug/set"]).do("call", "Chaos Sorcerer")
    assert s.can("summon", "Sangan") and not s.can("use", "Chaos Sorcerer", "their Man-Eater Bug")
    assert not s.do("use", "Chaos Sorcerer", "their Luster Dragon").can("attack", "Chaos Sorcerer") and s.at("their Luster Dragon") == "banished"


@plays("yugioh", "When does Airknight Parshath draw a card?")
def test_airknight():
    for target, drawn in ((None, 1), ("Sangan", 1), ("Dekoichi the Battlechanted Locomotive/def", 1), ("Gravekeeper's Spy/def", 0)):
        s = Scene(mine=["Airknight Parshath"], theirs=[target] if target else [])
        s.do("attack", "Airknight Parshath", *([f"their {target.split('/')[0]}"] if target else []))
        assert calm(s).held() == drawn


@plays("yugioh", "Does Tribe-Infecting Virus hit my own monsters?")
def test_the_virus():
    s = Scene(mine=["Tribe-Infecting Virus", "Sheep Token"], hand=["Sinister Serpent", "Kuriboh"], theirs=["Sheep Token", "Luster Dragon", "Spear Dragon/set"])
    s.do("use", "Tribe-Infecting Virus", "Beast").pick("Sinister Serpent")
    assert not s.tokens(0, "Sheep Token") + s.tokens(1, "Sheep Token")
    s.do("use", "Tribe-Infecting Virus", "Dragon")
    assert [m.card.name for m in s.d.mons(1)] == ["Spear Dragon"]


@plays("yugioh", "When does Blade Knight have 2000 ATK?")
def test_blade_knight():
    s = Scene(mine=["Blade Knight"], hand=["Waboku", "Sangan"])
    assert s.atk("Blade Knight") == 1600 and s.do("set", "Waboku").atk("Blade Knight") == 2000


@plays("yugioh", "How do I get rid of the Ojamas on my side?")
def test_the_ojamas():
    s = Scene(mine=["Cannon Soldier", "Ojama Token", "Ojama Token"], theirs=["Luster Dragon"], hand=["Enemy Controller", "Mobius the Frost Monarch"])
    s.do("use", "Cannon Soldier", "Ojama Token")
    assert s.life == (8000, 7500), "given up is not destroyed"
    s.do("play", "Enemy Controller", "Ojama Token 2", "their Luster Dragon")
    assert s.at("Luster Dragon") == "field" or s.at("their Luster Dragon") == "field"
    s = theirs(mine=["Ojama Token"], theirs=["Luster Dragon"])
    s.do("attack", "their Luster Dragon", "Ojama Token")
    assert s.life[0] in (8000 - 300, 8000 - 300 - 1900)


@plays("yugioh", "Whom can I give up to Cannon Soldier?")
def test_cannon_soldier():
    s = Scene(mine=["Cannon Soldier", "Sheep Token", "Luster Dragon"], theirs=["Vorse Raider"], hand=["Snatch Steal"]).do("play", "Snatch Steal", "their Vorse Raider")
    s.do("use", "Cannon Soldier", "their Vorse Raider").do("attack", "Luster Dragon").do("use", "Cannon Soldier", "Luster Dragon")
    s.do("use", "Cannon Soldier", "Sheep Token").do("use", "Cannon Soldier", "Cannon Soldier")
    assert s.life[1] == 8000 - 1900 - 4 * 500 and s.at("their Vorse Raider") == "grave"


@plays("yugioh", "Which spell should I take back with Magician of Faith?")
def test_magician_of_faith():
    s = theirs(mine=["Magician of Faith/set"], theirs=["Luster Dragon"], grave=["Graceful Charity", "Snatch Steal", "Waboku"])
    s.do("attack", "their Luster Dragon", "Magician of Faith")
    assert s.at("Magician of Faith") == "grave" and s.options == {"Graceful Charity", "Snatch Steal"}


@plays("yugioh", "Does Sangan work when I give it up?")
def test_sangan():
    s = Scene(mine=["Sangan"], hand=["Cyber Dragon"], deck=["Kuriboh", "Spirit Reaper"]).do("summon", "Cyber Dragon", "Sangan")
    assert s.asked == (0, "choice")
    s = Scene(hand=["Lightning Vortex", "Sangan"], theirs=["Kuriboh"], deck=["Kuriboh", "Spirit Reaper"]).do("play", "Lightning Vortex")
    assert s.at("Sangan") == "grave" and s.asked == (0, "main")


@plays("yugioh", "What is Sinister Serpent good for?")
def test_sinister_serpent():
    s = theirs(grave=["Sinister Serpent"])
    s.do("end")
    assert s.asked == (0, "choice") and s.pick("yes").at("Sinister Serpent") == "hand"


@plays("yugioh", "How do I get rid of Spirit Reaper?")
def test_spirit_reaper():
    him = "their Spirit Reaper"
    for name, picks in ((MOON, (him,)), ("Enemy Controller", (him,)), ("Snatch Steal", (him,)), ("Brain Control", (him,))):
        assert Scene(hand=[name], theirs=["Spirit Reaper"]).do("play", name, *picks).at(him) == "grave", name
    assert Scene(mine=["Blizzard Dragon"], theirs=["Spirit Reaper"]).do("use", "Blizzard Dragon", him).at(him) == "grave"
    s = Scene(mine=["Luster Dragon"], theirs=["Spirit Reaper"]).do("attack", "Luster Dragon", him)
    assert s.at(him) == "their field" and s.life[1] == 8000 - 1600


@plays("yugioh", "How do I draw with Dekoichi?")
def test_dekoichi():
    him = "Dekoichi the Battlechanted Locomotive"
    assert theirs(mine=[f"{him}/set"], theirs=["Luster Dragon"]).do("attack", "their Luster Dragon", him).held() == 1
    assert Scene(hand=[him]).do("summon", him).held() == 0 and Scene(mine=[f"{him}/set"]).do("flip", him).held() == 1


@plays("yugioh", "I destroyed Man-Eater Bug. Does it still destroy my monster?", "Can Man-Eater Bug hit my own monster?")
def test_man_eater_bug():
    s = Scene(mine=["Luster Dragon", "Vorse Raider"], theirs=["Man-Eater Bug/set"]).do("attack", "Luster Dragon", "their Man-Eater Bug")
    assert s.asked == (1, "choice") and s.at("their Man-Eater Bug") == "grave" and s.options == {"Luster Dragon", "Vorse Raider"}
    s = Scene(mine=["Man-Eater Bug/set"]).do("flip", "Man-Eater Bug")
    assert s.asked == (0, "choice") and s.pick("Man-Eater Bug").at("Man-Eater Bug") == "grave"  # nobody else was there
    s = Scene(mine=["Man-Eater Bug/set"]).do("flip", "Man-Eater Bug")
    assert s.pick().at("Man-Eater Bug") == "field"  # and it may be let be (2026-12-25)
    assert Scene(hand=["Man-Eater Bug"], theirs=["Luster Dragon"]).do("summon", "Man-Eater Bug").at("their Luster Dragon") == "their field"


@plays("yugioh", "Which monster can I use for Metamorphosis?", "How do I get Dark Balter?", "Can I give up a sheep for a Tribute Summon?")
def test_metamorphosis_and_the_sheep():
    extra = list(DECKS["goat"].extra)
    monsters = [n for n in dict.fromkeys(DECKS["goat"].main) if CARDS[n].kind == Y.MONSTER]
    can = {n for n in monsters if Scene(mine=[n], hand=["Metamorphosis"], extra=extra).can("play", "Metamorphosis")}
    assert can == {"Magician of Faith", "Sinister Serpent", "Airknight Parshath"}
    s = Scene(mine=["Sheep Token"], hand=["Metamorphosis", "Airknight Parshath"], extra=extra)
    assert not s.can("summon", "Airknight Parshath") and s.do("play", "Metamorphosis", "Sheep Token", "Thousand-Eyes Restrict").at("Thousand-Eyes Restrict") == "field"
    s = Scene(theirs=["Airknight Parshath"], hand=["Snatch Steal", "Metamorphosis"], extra=extra).do("play", "Snatch Steal", "their Airknight Parshath")
    assert s.do("play", "Metamorphosis", "their Airknight Parshath", "Dark Balter the Terrible").at("Dark Balter the Terrible") == "field"
    s = Scene(mine=["Sheep Token"], theirs=["Luster Dragon"], hand=["Enemy Controller"])
    assert s.can("play", "Enemy Controller", "Sheep Token", "their Luster Dragon")
    s = theirs(mine=["Sheep Token/def"], theirs=["Luster Dragon"]).do("attack", "their Luster Dragon", "Sheep Token")
    assert s.life[0] == 8000 and not s.d.mons(0)


@plays("yugioh", "Thousand-Eyes swallowed my monster. How do I get it back?", "How do I get rid of Thousand-Eyes Restrict?")
def test_thousand_eyes():
    eyes = "Thousand-Eyes Restrict"
    s = theirs(mine=["Blue-Eyes White Dragon", "Luster Dragon"], theirs=[eyes], hand=[MOON, "Monster Reborn"]).do("use", f"their {eyes}", "Blue-Eyes White Dragon")
    assert s.atk(f"their {eyes}") == 3000
    calm(s.do("end"))
    assert not s.can("attack")
    s.do("play", MOON, f"their {eyes}")
    assert s.at("Blue-Eyes White Dragon") == "grave" and s.can("play", "Monster Reborn", "Blue-Eyes White Dragon")
    s.do("attack", "Luster Dragon", f"their {eyes}")
    assert s.at(f"their {eyes}") == "grave"
    assert Scene(theirs=[eyes], hand=["Smashing Ground"]).do("play", "Smashing Ground", f"their {eyes}").at(f"their {eyes}") == "grave"
    s = Scene(theirs=[eyes], mine=["Luster Dragon"], hand=["Snatch Steal"]).do("play", "Snatch Steal", f"their {eyes}")
    assert s.at(f"their {eyes}") == "field"
    s = Scene(mine=[eyes], theirs=["Luster Dragon", "Blue-Eyes White Dragon"]).do("use", eyes, "their Luster Dragon").do("attack", eyes, "their Blue-Eyes White Dragon")
    assert s.at(eyes) == "field" and s.at("their Luster Dragon") == "grave"


# ------------------------------------------------------------------------------------------------ Monarchs

@plays("yugioh", "Must Mobius destroy two cards?", "Which card does Thestalos take?", "What should Caius banish?", "What does Raiza do to their next draw?")
def test_the_monarchs():
    mobius, caius, raiza, thestalos = ("Mobius the Frost Monarch", "Caius the Shadow Monarch", "Raiza the Storm Monarch", "Thestalos the Firestorm Monarch")
    s = Scene(mine=["Kuriboh"], hand=[mobius], backs=["Waboku"], their_backs=["Mirror Force"]).do("summon", mobius, "Kuriboh")
    assert s.options == {"Waboku", "their Mirror Force", None}
    for monarch in (mobius, caius, raiza, thestalos):
        s = Scene(grave=[monarch], hand=["Monster Reborn"], theirs=["Luster Dragon"], their_backs=["Waboku"], their_hand=["Sangan"]).do("play", "Monster Reborn", monarch, Y.ATK)
        assert s.asked == (0, "main") and s.held(1) == 1 and len(s.d.mons(1)) == len(s.d.backs(1)) == 1
    s = Scene(mine=["Kuriboh"], hand=[mobius], their_backs=["Bottomless Trap Hole", "Waboku"]).do("summon", mobius, "Kuriboh").do("answer", "their Bottomless Trap Hole")
    assert s.at(mobius) == "banished" and "their Waboku" in s.options
    s = Scene(mine=["Kuriboh"], hand=[thestalos], their_hand=["Sangan"]).do("summon", thestalos, "Kuriboh")
    assert s.life[1] == 8000 - 300 and s.held(1) == 0
    s = Scene(mine=["Kuriboh"], hand=[caius], theirs=["Vorse Raider/set"], their_backs=["Waboku"]).do("summon", caius, "Kuriboh").pick("their Vorse Raider")
    assert s.life[1] == 7000 and s.at("their Vorse Raider") == "banished"
    assert Scene(mine=["Kuriboh"], hand=[caius]).do("summon", caius, "Kuriboh").at(caius) == "field"
    s = Scene(mine=["Kuriboh"], hand=[raiza], theirs=["Blue-Eyes White Dragon", "Sheep Token"]).do("summon", raiza, "Kuriboh").pick("their Blue-Eyes White Dragon")
    calm(s.do("end"))
    assert s.at("their Blue-Eyes White Dragon") == "hand" and s.held(1) == 1


@plays("yugioh", "Why does Treeborn Frog stay in the graveyard?")
def test_treeborn_frog():
    frog = "Treeborn Frog"
    assert not Scene(grave=[frog], backs=["Waboku"]).can("call", frog) and not Scene(grave=[frog, frog], mine=[frog]).can("call")
    s = Scene(grave=[frog], hand=["Mobius the Frost Monarch"], theirs=["Kuriboh"]).do("call", frog).do("summon", "Mobius the Frost Monarch", frog)
    assert not s.can("call", frog)


@plays("yugioh", "When can I summon Cyber Dragon for free?")
def test_cyber_dragon():
    him = "Cyber Dragon"
    assert not Scene(hand=[him]).can("call", him) and not Scene(hand=[him], mine=["Sangan"], theirs=["Sangan"]).can("call", him)
    s = Scene(hand=[him, "Mobius the Frost Monarch", "Sangan"], theirs=["Sangan"]).do("call", him)
    assert s.can("summon", "Mobius the Frost Monarch", him) and s.can("summon", "Sangan")


@plays("yugioh", "Whom does Gravekeeper’s Spy bring?", "What if Gravekeeper’s Guard sends a monster back?")
def test_the_gravekeepers():
    spy, guard = "Gravekeeper's Spy", "Gravekeeper's Guard"
    s = theirs(mine=[f"{spy}/set"], theirs=["Luster Dragon"], deck=[spy, guard]).do("attack", "their Luster Dragon", spy)
    assert s.options == {f"{spy} 2", guard} and s.pick(guard).stands(guard) == Y.DEF and s.at("their Luster Dragon") == "their field"
    s = Scene(mine=[f"{guard}/set"], theirs=["Dark Balter the Terrible"]).do("flip", guard)
    assert s.at("their Dark Balter the Terrible") == "extra"
    assert Scene(mine=[f"{guard}/set"], theirs=["Blue-Eyes White Dragon"]).do("flip", guard).at("their Blue-Eyes White Dragon") == "hand"


@plays("yugioh", "Whom should Mystic Tomato bring?")
def test_mystic_tomato():
    main = list(dict.fromkeys(DECKS["monarch"].main))
    s = theirs(mine=["Mystic Tomato"], theirs=["Luster Dragon", "Vorse Raider"], deck=main).do("attack", "their Luster Dragon", "Mystic Tomato")
    assert {"Sangan", "Spirit Reaper", "Mystic Tomato 2"} <= s.options
    was = s.pick("Spirit Reaper").life[0]
    assert s.do("attack", "their Vorse Raider", "Spirit Reaper").life[0] == was - 1600 and s.at("Spirit Reaper") == "field"
    assert Scene(mine=["Mystic Tomato", "Sangan"], hand=["Dark Hole"], deck=main).do("play", "Dark Hole").at("Mystic Tomato 2") == "deck"


@plays("yugioh", "How do I use Kuriboh?")
def test_kuriboh():
    s = theirs(mine=["Sangan"], hand=["Kuriboh"], theirs=["Luster Dragon"]).do("attack", "their Luster Dragon", "Sangan").do("answer", "Kuriboh")
    assert s.life[0] == 8000 and s.at("Sangan") == "grave" and [c.name for c in CARDS.values() if c.from_hand] == ["Kuriboh"]


@plays("yugioh", "Can I give up their monster with Soul Exchange?", "Can I give up a monster I took with Brain Control?")
def test_their_monster_for_my_monarch():
    monarch = "Raiza the Storm Monarch"
    s = Scene(hand=["Soul Exchange", monarch], theirs=["Luster Dragon/set", "Sheep Token"])
    assert not s.can("play", "Soul Exchange", "their Sheep Token")
    s.do("play", "Soul Exchange", "their Luster Dragon")
    calm(s.do("summon", monarch, "their Luster Dragon"))
    assert s.at("their Luster Dragon") == "grave" and not s.can("attack")
    s = Scene(hand=["Brain Control", monarch], theirs=["Luster Dragon", "Sangan/set"]).do("play", "Brain Control", "their Luster Dragon")
    assert s.can("attack", "their Luster Dragon") and calm(s.do("summon", monarch, "their Luster Dragon")).at("their Luster Dragon") == "grave"
    assert not Scene(hand=["Brain Control"], theirs=["Sangan/set"]).can("play")
    assert not Scene(hand=["Soul Exchange", "Sangan"], theirs=["Luster Dragon"]).do("summon", "Sangan").can("play", "Soul Exchange")


@plays("yugioh", "Which monsters does Lightning Vortex destroy?", "Does Dark Hole destroy my own monsters?")
def test_the_vortex_and_the_hole():
    s = Scene(hand=["Lightning Vortex", "Kuriboh"], mine=["Sangan"], theirs=["Luster Dragon", "Vorse Raider/def", "Man-Eater Bug/set"]).do("play", "Lightning Vortex")
    assert [m.card.name for m in s.d.mons(1)] == ["Man-Eater Bug"] and s.at("Sangan") == "field" and s.held() == 0
    s = Scene(hand=["Dark Hole"], mine=["Cyber Dragon"], theirs=["Luster Dragon", "Man-Eater Bug/set"]).do("play", "Dark Hole")
    assert not s.d.mons(0) + s.d.mons(1)


@plays("yugioh", "Whom can I bring back with Monster Reborn?", "Which two cards should I discard for Graceful Charity?")
def test_the_graveyard_gives_back():
    grave = ["Black Luster Soldier - Envoy of the Beginning", "Lava Golem", "Five-Headed Dragon"]
    s = Scene(hand=["Monster Reborn"], grave=grave, their_grave=["Luster Dragon"])
    assert {m[2][0] for m in s.moves("play")} == {"their Luster Dragon"} and s.do("play", "Monster Reborn", "their Luster Dragon", Y.DEF).at("their Luster Dragon") == "field"
    s = Scene(hand=["Graceful Charity", "The White Stone of Legend", "Blue-Eyes White Dragon"], deck=["Kuriboh"] * 3 + ["Blue-Eyes White Dragon"]).do("play", "Graceful Charity")
    s.pick("The White Stone of Legend").pick("Blue-Eyes White Dragon")
    assert s.at("Blue-Eyes White Dragon 2") == "hand"


# ------------------------------------------------------------------------------------------------ Burn

@plays("yugioh", "How often does Stealth Bird do its 1000?")
def test_stealth_bird():
    bird = "Stealth Bird"
    s = Scene(mine=[f"{bird}/set"])
    for n in (1, 2):
        s.do("flip", bird).do("use", bird)
        assert s.life[1] == 8000 - 1000 * n and s.stands(bird) == Y.SET and not s.can("flip", bird)
        calm(s.do("end")), calm(s.do("end"))
    assert theirs(mine=[f"{bird}/set"], theirs=["Vorse Raider"]).do("attack", "their Vorse Raider", bird).life[1] == 7000


@plays("yugioh", "How do I lose less life to Des Koala?", "How do I get rid of Marshmallon?")
def test_the_koala_and_the_marshmallon():
    s = Scene(mine=["Luster Dragon"], hand=["Kuriboh", "Sangan"], theirs=["Des Koala/set"]).do("attack", "Luster Dragon", "their Des Koala")
    assert s.life[0] == 8000 - 800
    s = Scene(mine=["Luster Dragon", "Spear Dragon"], theirs=["Marshmallon/set"]).do("attack", "Luster Dragon", "their Marshmallon")
    assert s.life == (7000, 8000) and s.at("their Marshmallon") == "their field"
    assert s.do("attack", "Spear Dragon", "their Marshmallon").life == (7000, 8000 - 1400) and s.at("their Marshmallon") == "their field"
    assert Scene(theirs=["Marshmallon"], hand=["Smashing Ground"]).do("play", "Smashing Ground", "their Marshmallon").at("their Marshmallon") == "grave"


@plays("yugioh", "Should I attack Giant Germ?")
def test_giant_germ():
    germ = "Giant Germ"
    s = Scene(mine=["Luster Dragon"], theirs=[germ], their_deck=[germ, germ]).do("attack", "Luster Dragon", f"their {germ}")
    assert s.life[0] == 7500
    while s.asked == (1, "choice"):
        s.pick(next(o for o in s.options if o))
    assert len(s.d.mons(1)) == 2
    s = Scene(hand=["Smashing Ground"], theirs=[germ], their_deck=[germ]).do("play", "Smashing Ground", f"their {germ}")
    assert s.life[0] == 8000 and not s.d.mons(1)


@plays("yugioh", "They gave me a Lava Golem. What do I do with it?", "When can I play Lava Golem?")
def test_lava_golem():
    assert not Scene(hand=["Lava Golem"], theirs=["Luster Dragon", "Sheep Token"]).can("call", "Lava Golem")
    s = Scene(hand=["Lava Golem", "Sangan"], theirs=["Luster Dragon", "Vorse Raider"], their_hand=["Mobius the Frost Monarch", "Enemy Controller"], mine=["Kuriboh"]).do("call", "Lava Golem")
    calm(s)
    assert s.d.mons(1)[0].card.name == "Lava Golem" and not s.can("summon", "Sangan") and s.at("their Luster Dragon") == "grave"
    calm(s.do("end"))
    assert s.life[1] == 7000 and s.can("attack", "Lava Golem", "Kuriboh") and s.can("summon", "their Mobius the Frost Monarch", "Lava Golem")
    assert s.can("play", "their Enemy Controller", "Lava Golem", "Kuriboh")


@plays("yugioh", "Why can’t I attack Solar Flare Dragon?")
def test_solar_flare():
    s = Scene(mine=["Luster Dragon"], hand=["Smashing Ground"], theirs=["Solar Flare Dragon", "Solar Flare Dragon"])
    assert not s.can("attack") and s.do("play", "Smashing Ground", "their Solar Flare Dragon").can("attack", "Luster Dragon", "their Solar Flare Dragon 2")
    assert theirs(theirs=["Solar Flare Dragon"] * 2).do("end").life[0] == 7000


@plays("yugioh", "Who can still attack with Messenger of Peace there?", "How can I still attack with Gravity Bind there?")
def test_who_attacks_all_the_same():
    s = Scene(mine=["Sangan", "Luster Dragon", "Elemental HERO Wildheart"], up=["Messenger of Peace"])
    assert {m[1] for m in s.moves("attack")} == {"Sangan"}
    s = Scene(mine=["Sangan", "Luster Dragon", "Elemental HERO Wildheart", "Marauding Captain", "Masked Dragon"], up=["their Gravity Bind"], theirs=["Kuriboh"])
    assert {m[1] for m in s.moves("attack")} == {"Sangan", "Elemental HERO Wildheart", "Marauding Captain", "Masked Dragon"}
    assert _bound() == "Marauding Captain, Masked Dragon and Sangan" and Scene(mine=["Thousand-Eyes Restrict"], up=["their Gravity Bind"]).can("attack", "Thousand-Eyes Restrict")


@plays("yugioh", "How long do the Swords of Revealing Light last?")
def test_the_swords():
    s = Scene(hand=["Swords of Revealing Light"], mine=["Luster Dragon"], theirs=["Dekoichi the Battlechanted Locomotive/set", "Vorse Raider"]).do("play", "Swords of Revealing Light")
    assert s.held(1) == 1 and s.can("attack", "Luster Dragon", "their Vorse Raider")
    for turn in range(3):
        calm(s.do("end"))
        assert not s.can("attack")
        calm(s.do("end"))
    assert s.at("Swords of Revealing Light") == "grave" and calm(s.do("end")).can("attack", "their Vorse Raider")


@plays("yugioh", "When should I fire Wave-Motion Cannon?")
def test_the_cannon():
    s = Scene(hand=["Wave-Motion Cannon"]).do("play", "Wave-Motion Cannon")
    assert not s.can("use", "Wave-Motion Cannon")
    for _ in range(2):
        calm(s.do("end")), calm(s.do("end"))
    assert s.do("use", "Wave-Motion Cannon").life[1] == 6000


@plays("yugioh", "How do I get Nightmare Wheel off my monster?")
def test_the_wheel_comes_off():
    def held() -> Scene:
        s = Scene(mine=["Luster Dragon"], hand=[TYPHOON, MOON, "Raiza the Storm Monarch"], first=0, their_backs=["Nightmare Wheel"], theirs=["Kuriboh"])
        return calm(s.do("attack", "Luster Dragon", "their Kuriboh").do("answer", "their Nightmare Wheel", "Luster Dragon"))
    s = held()
    calm(s.do("end"))
    assert s.life[0] == 7500
    calm(s.do("end"))
    assert not s.can("attack") and not s.can("turn", "Luster Dragon") and s.can("summon", "Raiza the Storm Monarch", "Luster Dragon")
    assert s.do("play", TYPHOON, "their Nightmare Wheel").can("attack", "Luster Dragon")
    assert held().do("play", MOON, "Luster Dragon").at("their Nightmare Wheel") == "grave"


# ------------------------------------------------------------------------------------------------ Dragons

@plays("yugioh", "How do I get Blue-Eyes White Dragon out?", "Which monster can I summon with Ancient Rules?", "What can I discard for Trade-In?",
       "What can I discard for Cards of Consonance?", "When does The White Stone of Legend work?")
def test_blue_eyes_and_what_helps_it():
    big, stone, main = "Blue-Eyes White Dragon", "The White Stone of Legend", list(dict.fromkeys(DECKS["dragon"].main))
    s = Scene(hand=["Ancient Rules", big, "Luster Dragon"])
    assert [m[2] for m in s.moves("play")] == [(big,)] and s.do("play", "Ancient Rules", big).can("summon", "Luster Dragon")
    s = Scene(hand=["Trade-In", big, "Monster Reborn"]).do("play", "Trade-In")
    assert s.held() == 3 and s.can("play", "Monster Reborn", big)
    assert [n for n in main if CARDS[n].kind == Y.MONSTER and CARDS[n].level == 8] == [big]
    assert {n for n in main if Scene(hand=["Cards of Consonance", n]).can("play", "Cards of Consonance")} == {stone, "Decoy Dragon"}
    s = Scene(hand=["Cards of Consonance", stone], deck=["Kuriboh", "Sangan", big]).do("play", "Cards of Consonance")
    assert s.at(big) == "hand" and s.held() == 3
    assert Scene(mine=[stone], hand=["Dark Hole"], deck=[big]).do("play", "Dark Hole").at(big) == "hand"


@plays("yugioh", "What does Blizzard Dragon stop?")
def test_blizzard_dragon():
    him = "Blizzard Dragon"
    s = Scene(mine=[him], theirs=["Luster Dragon", "Stealth Bird/set"], their_hand=["Mobius the Frost Monarch"]).do("use", him, "their Luster Dragon")
    assert s.can("attack", him)
    calm(s.do("end"))
    assert not s.can("attack", "their Luster Dragon") and not s.can("turn", "their Luster Dragon") and s.can("summon", "their Mobius the Frost Monarch", "their Luster Dragon")
    s = Scene(mine=[him], theirs=["Stealth Bird/set"]).do("use", him, "their Stealth Bird")
    assert not calm(s.do("end")).can("flip", "their Stealth Bird")


@plays("yugioh", "What about Spear Dragon after its attack?")
def test_spear_dragon():
    him = "Spear Dragon"
    s = Scene(mine=[him]).do("attack", him)
    assert s.stands(him) == Y.DEF
    calm(s.do("end")), calm(s.do("end"))
    assert s.do("turn", him).can("attack", him)


@plays("yugioh", "Whom should Masked Dragon bring?", "When does Decoy Dragon work?")
def test_masked_and_decoy():
    main = list(dict.fromkeys(DECKS["dragon"].main))
    s = theirs(mine=["Masked Dragon"], theirs=["Vorse Raider"], deck=main).do("attack", "their Vorse Raider", "Masked Dragon")
    assert s.options == {"Masked Dragon 2", "Decoy Dragon", "The White Stone of Legend", None}
    big = "Blue-Eyes White Dragon"
    s = theirs(mine=["Decoy Dragon"], theirs=["Vorse Raider"], grave=[big]).do("attack", "their Vorse Raider", "Decoy Dragon")
    assert s.at(big) == "field" and s.at("their Vorse Raider") == "grave" and s.at("Decoy Dragon") == "field"
    s = theirs(mine=["Decoy Dragon/set"], theirs=["Vorse Raider"], grave=[big]).do("attack", "their Vorse Raider", "Decoy Dragon")
    assert s.at(big) == "grave"
    assert theirs(mine=["Decoy Dragon"], theirs=["Vorse Raider"], grave=["Five-Headed Dragon"]).do("attack", "their Vorse Raider", "Decoy Dragon").at("Decoy Dragon") == "grave"


@plays("yugioh", "How do I get Five-Headed Dragon?", "How do I beat Five-Headed Dragon?")
def test_five_headed_dragon():
    five, dragons = "Five-Headed Dragon", ["Luster Dragon", "Spear Dragon", "Masked Dragon"]
    assert not Scene(hand=["Dragon's Mirror"], grave=dragons, mine=["Decoy Dragon"], extra=[five]).can("play", "Dragon's Mirror")
    s = calm(Scene(hand=["Dragon's Mirror"], grave=dragons, mine=["Decoy Dragon", "Blizzard Dragon"], extra=[five]).do("play", "Dragon's Mirror"))
    assert s.at(five) == "field" and s.atk(five) == 5000 and s.at("Decoy Dragon") == "banished"
    assert Scene(theirs=[five], hand=["Smashing Ground"]).do("play", "Smashing Ground", f"their {five}").at(f"their {five}") == "grave"
    assert max(c.atk for d in DECKS.values() for c in map(CARDS.get, d.main) if c.attribute == "LIGHT") < 5000
    assert not Scene(hand=["Monster Reborn"], grave=[five]).can("play")


@plays("yugioh", "Why can’t I play Stamping Destruction?")
def test_stamping_destruction():
    name = "Stamping Destruction"
    assert not Scene(hand=[name], mine=["Luster Dragon/set"], their_backs=["Waboku"]).can("play", name)
    s = Scene(hand=[name], mine=["Luster Dragon"], backs=["Mirror Force"], their_backs=["Waboku"])
    assert s.can("play", name, "Mirror Force") and s.do("play", name, "their Waboku").life == (8000, 7500)


@plays("yugioh", "Does the computer guess at my face-down cards too?")
def test_the_computer_guesses_too(monkeypatch):
    """At a card that has let something pass, when it is at least half sure; with little life left, all but certain."""
    def tries(sure: float, life: int, passed: bool = True) -> set[str]:
        s = Scene(theirs=["Luster Dragon"], backs=["Mirror Force"], first=1, life=(Y.START_LP, life))
        s.d.spell("Mirror Force").born = 0
        s.d.spell("Mirror Force").seen = (("attack", 1900),) * passed
        monkeypatch.setattr(bot.sense, "odds", lambda *_: {"attack": 0.0, "summon": 1 - sure, "neither": sure})
        return {m[2][0] for m in bot.worth_trying(s.d, 1, s.moves()) if m[0] == "guess"}

    assert tries(0.6, Y.START_LP) == {"neither"} and not tries(0.6, Y.START_LP, passed=False)
    assert not tries(0.6, 2 * Y.GUESS_COST) and tries(0.97, 2 * Y.GUESS_COST) == {"neither"}


def test_every_card_with_an_effect_has_its_question_and_all_are_played():
    assert unplayed("yugioh") == ([], [])
    served = {n for d in DECKS.values() for n in d.main + d.extra}
    assert {n for n in served if CARDS[n].text} <= {a.card for a in about.read("yugioh")}
