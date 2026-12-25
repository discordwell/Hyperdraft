"""Every card the five decks hold, played once and checked against what it says."""
from __future__ import annotations

import pytest

from src.cards.yugioh.core_decks import CARDS, DECKS
from tests.yugioh_scene import Scene

PLAYS: dict[str, list] = {}


def plays(*names: str):
    def keep(f):
        for name in names:
            assert name in CARDS, name
            PLAYS.setdefault(name, []).append(f)
        return f
    return keep


# ------------------------------------------------------------------------------------------------ monsters

@plays("Luster Dragon")
def _():
    s = Scene(hand=["Luster Dragon"], theirs=["Sangan"]).do("summon", "Luster Dragon").do("attack", "Luster Dragon", "their Sangan")
    assert s.life == (8000, 7100) and s.at("their Sangan") == "grave"


@plays("Blue-Eyes White Dragon", "Red-Eyes Black Dragon")
def _():
    for name, atk in (("Blue-Eyes White Dragon", 3000), ("Red-Eyes Black Dragon", 2400)):
        s = Scene(hand=[name], mine=["Sangan", "Kuriboh"], deck=["Kuriboh"])
        assert not s.can("summon", name, "Sangan") or all(len(m[2]) == 2 for m in s.moves("summon", name))
        s.do("summon", name, "Sangan", "Kuriboh")
        assert s.at(name) == "field" and s.atk(name) == atk


@plays("Black Luster Soldier - Envoy of the Beginning")
def _():
    him = "Black Luster Soldier - Envoy of the Beginning"
    s = Scene(hand=[him], mine=["Sangan", "Kuriboh"], grave=["Luster Dragon"])
    assert not s.can("call", him) and not s.can("summon", him)
    s = Scene(hand=[him], grave=["Marshmallon", "D.D. Warrior Lady", "Sangan"], theirs=["Vorse Raider", "Luster Dragon"])
    s.do("call", him)
    assert s.options == {"Marshmallon", "D.D. Warrior Lady"}
    s.pick("D.D. Warrior Lady")
    assert s.at("D.D. Warrior Lady") == s.at("Sangan") == "banished" and s.atk(him) == 3000
    s.do("attack", him, "their Vorse Raider").do("attack", him, "their Luster Dragon")
    assert s.life == (8000, 8000 - 1100 - 1100) and not s.can("attack", him)
    s = Scene(mine=[him], theirs=["Vorse Raider/set"]).do("use", him, "their Vorse Raider")
    assert s.at("their Vorse Raider") == "banished" and not s.can("attack", him)


@plays("Airknight Parshath")
def _():
    s = Scene(mine=["Airknight Parshath"], theirs=["Sangan/def"], deck=["Sangan"], their_deck=["Kuriboh"])
    s.do("attack", "Airknight Parshath", "their Sangan")
    assert s.life == (8000, 8000 - 1300) and s.held() == 1


@plays("Tribe-Infecting Virus")
def _():
    s = Scene(mine=["Tribe-Infecting Virus"], hand=["Sangan", "Kuriboh"], theirs=["Luster Dragon", "Spear Dragon", "Vorse Raider"])
    s.do("use", "Tribe-Infecting Virus", "Dragon")
    assert s.options == {"Sangan", "Kuriboh"}
    s.pick("Kuriboh")
    assert [m.card.name for m in s.d.mons(1)] == ["Vorse Raider"] and s.at("Kuriboh") == "grave"
    assert s.can("use", "Tribe-Infecting Virus")


@plays("Breaker the Magical Warrior")
def _():
    s = Scene(hand=["Breaker the Magical Warrior"], their_backs=["Mirror Force", "Waboku"]).do("summon", "Breaker the Magical Warrior")
    assert s.atk("Breaker the Magical Warrior") == 1900
    s.do("use", "Breaker the Magical Warrior", "their Mirror Force")
    assert s.at("their Mirror Force") == "grave" and s.at("their Waboku") == "their field"
    assert s.atk("Breaker the Magical Warrior") == 1600


@plays("Elemental HERO Wildheart")
def _():
    him = "Elemental HERO Wildheart"
    s = Scene(mine=[him, "Luster Dragon"], theirs=["Sangan"], up=["their Gravity Bind"], their_backs=["Mirror Force", "Ring of Destruction"])
    assert not s.can("attack", "Luster Dragon")
    s.do("attack", him, "their Sangan")
    assert not s.can("answer", "their Ring of Destruction", him)
    s.do("answer", "their Mirror Force").let()
    assert s.at(him) == "field" and s.at("Luster Dragon") == "grave" and s.life == (8000, 7500)


@plays("Amazoness Swords Woman")
def _():
    s = Scene(mine=["Amazoness Swords Woman"], theirs=["Luster Dragon"])
    s.do("attack", "Amazoness Swords Woman", "their Luster Dragon")
    assert s.life == (8000, 7600) and s.at("Amazoness Swords Woman") == "grave"


@plays("My Body as a Shield")
def _():
    assert not Scene(mine=["Luster Dragon"], hand=["My Body as a Shield"], backs=["My Body as a Shield"]).moves("play")
    s = Scene(mine=["Luster Dragon"], theirs=["Sangan"], backs=["My Body as a Shield"], their_backs=["Mirror Force"])
    s.do("attack", "Luster Dragon", "their Sangan").do("answer", "their Mirror Force")
    assert s.asked == (0, "respond")
    s.do("answer", "My Body as a Shield")
    assert s.at("Luster Dragon") == "field" and s.at("their Sangan") == "grave" and s.life == (6500, 7100)
    s = Scene(mine=["Luster Dragon"], theirs=["Sangan"], backs=["My Body as a Shield"], their_backs=["Compulsory Evacuation Device"])
    s.do("attack", "Luster Dragon", "their Sangan").do("answer", "their Compulsory Evacuation Device", "Luster Dragon")
    assert s.at("Luster Dragon") == "hand"  # nothing would be destroyed, so it is not asked


@plays("Black Dragon's Chick", "Kaibaman")
def _():
    for small, big in (("Black Dragon's Chick", "Red-Eyes Black Dragon"), ("Kaibaman", "Blue-Eyes White Dragon")):
        assert not Scene(mine=[small]).moves("use")
        s = Scene(mine=[small], hand=[big]).do("use", small)
        assert s.at(small) == "grave" and s.at(big) == "field" and s.can("attack", big)


@plays("Dragon's Mirror", "Five-Headed Dragon")
def _():
    dead = ["Luster Dragon", "Spear Dragon", "Masked Dragon", "Cave Dragon"]
    five = "Five-Headed Dragon"
    assert not Scene(hand=["Dragon's Mirror"], grave=dead, extra=[five]).moves("play")
    s = Scene(hand=["Dragon's Mirror"], mine=["Red-Eyes Black Dragon"], grave=dead, extra=[five], theirs=["Luster Dragon"])
    s.do("play", "Dragon's Mirror")
    assert s.at(five) == "field" and {s.at(c) for c in dead + ["Red-Eyes Black Dragon"]} == {"banished"}
    s.do("attack", five, "their Luster Dragon")
    assert s.life == (8000, 8000 - 3100)
    s = Scene(hand=["Dragon's Mirror"], mine=["Red-Eyes Black Dragon"], grave=dead + ["Luster Dragon"], extra=[five])
    s.do("play", "Dragon's Mirror")
    for name in dead + ["Luster Dragon 2"]:  # six to choose from: Red-Eyes is kept
        if s.asked == (0, "choice"):
            s.pick(name)
    assert s.at("Red-Eyes Black Dragon") == "field" and s.at(five) == "field"


@plays("Nightmare Wheel")
def _():
    s = Scene(mine=["Luster Dragon", "Spear Dragon"], theirs=["Sangan"], their_backs=["Nightmare Wheel"])
    s.do("attack", "Luster Dragon", "their Sangan").do("answer", "their Nightmare Wheel", "Luster Dragon")
    assert s.at("their Sangan") == "their field" and not s.can("attack", "Luster Dragon") and s.can("attack", "Spear Dragon")
    s.do("end").do("end")
    assert s.life == (7500, 8000) and not s.can("attack", "Luster Dragon") and not s.can("turn", "Luster Dragon")


@plays("Cannon Soldier")
def _():
    s = Scene(mine=["Cannon Soldier", "Sangan"], deck=["Kuriboh"]).do("use", "Cannon Soldier", "Sangan")
    assert s.life == (8000, 7500) and s.at("Kuriboh") == "hand"
    s.do("use", "Cannon Soldier", "Cannon Soldier")
    assert s.life == (8000, 7000) and s.at("Cannon Soldier") == "grave"


@plays("D.D. Warrior Lady")
def _():
    for yes in (True, False):
        s = Scene(mine=["D.D. Warrior Lady"], theirs=["Luster Dragon"]).do("attack", "D.D. Warrior Lady", "their Luster Dragon")
        assert s.asked == (0, "choice") and s.life == (7600, 8000)
        s.pick("their Luster Dragon") if yes else s.pick()
        assert (s.at("D.D. Warrior Lady"), s.at("their Luster Dragon")) == (("banished",) * 2 if yes else ("grave", "their field"))


@plays("Magician of Faith")
def _():
    s = Scene(mine=["Magician of Faith/set"], grave=["Pot of Greed", "Heavy Storm", "Sangan"]).do("flip", "Magician of Faith")
    assert s.options == {"Pot of Greed", "Heavy Storm"}
    assert s.pick("Pot of Greed").at("Pot of Greed") == "hand"


@plays("Sangan")
def _():
    s = Scene(mine=["Sangan"], hand=["Dark Hole"], deck=["Kuriboh", "Luster Dragon", "Spirit Reaper"]).do("play", "Dark Hole")
    assert s.options == {"Kuriboh", "Spirit Reaper"}
    assert s.pick("Kuriboh").at("Kuriboh") == "hand"


@plays("The White Stone of Legend")
def _():
    s = Scene(mine=["The White Stone of Legend"], hand=["Dark Hole"], deck=["Kuriboh", "Blue-Eyes White Dragon"]).do("play", "Dark Hole")
    assert s.at("Blue-Eyes White Dragon") == "hand" and s.at("The White Stone of Legend") == "grave"
    s = Scene(hand=["Lightning Vortex", "The White Stone of Legend"], theirs=["Luster Dragon"], deck=["Blue-Eyes White Dragon"])
    assert s.do("play", "Lightning Vortex").at("Blue-Eyes White Dragon") == "hand"  # a discard is enough
    s = Scene(hand=["Lightning Vortex", "The White Stone of Legend"], theirs=["Luster Dragon"], deck=["Kuriboh"])
    assert s.do("play", "Lightning Vortex").at("Kuriboh") == "deck"


@plays("Sinister Serpent")
def _():
    assert Scene(grave=["Sinister Serpent"], first=1).do("end").pick("yes").at("Sinister Serpent") == "hand"
    s = Scene(grave=["Sinister Serpent"], first=1).do("end").pick()
    assert s.at("Sinister Serpent") == "grave" and s.asked == (0, "main")


@plays("Spirit Reaper")
def _():
    s = Scene(mine=["Spirit Reaper"], their_hand=["Sangan"]).do("attack", "Spirit Reaper")
    assert s.held(1) == 0 and s.at("their Sangan") == "grave"
    s = Scene(mine=["Luster Dragon"], theirs=["Spirit Reaper"]).do("attack", "Luster Dragon", "their Spirit Reaper")
    assert s.at("their Spirit Reaper") == "their field" and s.life == (8000, 6400)
    s = Scene(hand=["Book of Moon"], theirs=["Spirit Reaper"]).do("play", "Book of Moon", "their Spirit Reaper")
    assert s.at("their Spirit Reaper") == "grave"


@plays("Tsukuyomi")
def _():
    s = Scene(hand=["Tsukuyomi"], theirs=["Goblin Attack Force", "Luster Dragon"], their_hand=["Sangan"]).do("summon", "Tsukuyomi")
    assert s.options == {"their Goblin Attack Force", "their Luster Dragon", "Tsukuyomi"}
    s.pick("their Goblin Attack Force")
    assert s.stands("their Goblin Attack Force") == "set"
    s.do("attack", "Tsukuyomi", "their Goblin Attack Force").do("end")
    assert s.at("their Goblin Attack Force") == "grave" and s.at("Tsukuyomi") == "hand"


@plays("Dekoichi the Battlechanted Locomotive")
def _():
    s = Scene(mine=["Dekoichi the Battlechanted Locomotive/set"]).do("flip", "Dekoichi the Battlechanted Locomotive")
    assert s.held() == 1


@plays("Man-Eater Bug")
def _():
    s = Scene(mine=["Luster Dragon", "Vorse Raider"], theirs=["Man-Eater Bug/set"])
    s.do("attack", "Luster Dragon", "their Man-Eater Bug")
    assert s.asked == (1, "choice") and s.options == {"Luster Dragon", "Vorse Raider"}
    assert s.pick("Vorse Raider").at("Vorse Raider") == "grave" and s.at("their Man-Eater Bug") == "grave"


@plays("Metamorphosis", "Thousand-Eyes Restrict", "Dark Balter the Terrible")
def _():
    eyes = "Thousand-Eyes Restrict"
    s = Scene(hand=["Metamorphosis"], mine=["Kuriboh", "Vorse Raider"], extra=[eyes], theirs=["Blue-Eyes White Dragon", "Luster Dragon"])
    s.do("play", "Metamorphosis", "Kuriboh", eyes).do("use", eyes, "their Blue-Eyes White Dragon")
    assert s.atk(eyes) == 3000 and s.at("their Blue-Eyes White Dragon") == "field"
    assert not s.can("attack", "Vorse Raider") and not s.can("turn", "Vorse Raider")
    s.do("attack", eyes, "their Luster Dragon")
    assert s.life == (8000, 6900)
    s = Scene(mine=["Cyber Dragon"], theirs=["Thousand-Eyes Restrict/def"], backs=[], hand=["Metamorphosis"], extra=["Dark Balter the Terrible"])
    s.do("play", "Metamorphosis", "Cyber Dragon", "Dark Balter the Terrible")
    assert s.atk("Dark Balter the Terrible") == 2000


@plays("Thousand-Eyes Restrict")
def _():
    s = Scene(mine=["Blue-Eyes White Dragon"], theirs=["Thousand-Eyes Restrict"], hand=["Mystical Space Typhoon"], first=1)
    s.do("use", "their Thousand-Eyes Restrict", "Blue-Eyes White Dragon").do("end")
    assert s.atk("their Thousand-Eyes Restrict") == 3000
    s.do("play", "Mystical Space Typhoon", "Blue-Eyes White Dragon")
    assert s.atk("their Thousand-Eyes Restrict") == 0 and s.at("Blue-Eyes White Dragon") == "grave"
    s = Scene(mine=["Thousand-Eyes Restrict", "Luster Dragon"], theirs=["Sangan"])
    assert {m[1] for m in s.moves("attack")} == {"Thousand-Eyes Restrict"}
    assert not Scene(mine=["Thousand-Eyes Restrict", "Thousand-Eyes Restrict"], theirs=["Sangan"]).moves("attack")


@plays("Mobius the Frost Monarch")
def _():
    name = "Mobius the Frost Monarch"
    s = Scene(hand=[name], mine=["Kuriboh"], their_backs=["Mirror Force", "Waboku", "Pot of Greed"], backs=["Call of the Haunted"])
    s.do("summon", name, "Kuriboh").pick("their Mirror Force").pick("their Waboku")
    assert s.at("their Mirror Force") == s.at("their Waboku") == "grave" and s.at("their Pot of Greed") == "their field"
    s = Scene(hand=[name], mine=["Kuriboh"], their_backs=["Mirror Force"]).do("summon", name, "Kuriboh").pick()
    assert s.at("their Mirror Force") == "their field"


@plays("Thestalos the Firestorm Monarch")
def _():
    name = "Thestalos the Firestorm Monarch"
    s = Scene(hand=[name], mine=["Kuriboh"], their_hand=["Cyber Dragon"]).do("summon", name, "Kuriboh")
    assert s.at("their Cyber Dragon") == "grave" and s.life == (8000, 7500)


@plays("Caius the Shadow Monarch")
def _():
    name = "Caius the Shadow Monarch"
    s = Scene(hand=[name], mine=["Kuriboh"], theirs=["Vorse Raider"], their_backs=["Waboku"]).do("summon", name, "Kuriboh")
    assert s.options == {"their Vorse Raider", "their Waboku"}
    s.pick("their Vorse Raider")
    assert s.at("their Vorse Raider") == "banished" and s.life == (8000, 7000)


@plays("Raiza the Storm Monarch")
def _():
    name = "Raiza the Storm Monarch"
    s = Scene(hand=[name], mine=["Kuriboh"], theirs=["Vorse Raider", "Sangan"]).do("summon", name, "Kuriboh").pick("their Vorse Raider")
    assert s.d.deck[1][-1] == "their Vorse Raider"


@plays("Treeborn Frog")
def _():
    s = Scene(grave=["Treeborn Frog"]).do("call", "Treeborn Frog")
    assert s.at("Treeborn Frog") == "field"
    assert not Scene(grave=["Treeborn Frog"], backs=["Waboku"]).can("call", "Treeborn Frog")


@plays("Cyber Dragon")
def _():
    assert not Scene(hand=["Cyber Dragon"]).can("call", "Cyber Dragon")
    assert not Scene(hand=["Cyber Dragon"], theirs=["Sangan"], mine=["Kuriboh"]).can("call", "Cyber Dragon")
    s = Scene(hand=["Cyber Dragon", "Sangan"], theirs=["Sangan"]).do("call", "Cyber Dragon").do("summon", "Sangan")
    assert s.atk("Cyber Dragon") == 2100


@plays("Gravekeeper's Spy", "Gravekeeper's Guard")
def _():
    s = Scene(mine=["Gravekeeper's Spy/set"], deck=["Gravekeeper's Guard", "Luster Dragon"], theirs=["Vorse Raider"])
    s.do("flip", "Gravekeeper's Spy")
    assert s.stands("Gravekeeper's Guard") == "def"
    s = Scene(mine=["Gravekeeper's Guard/set"], theirs=["Vorse Raider", "Sangan"]).do("flip", "Gravekeeper's Guard")
    assert s.pick("their Vorse Raider").at("their Vorse Raider") == "hand"


@plays("Mystic Tomato", "Masked Dragon")
def _():
    for name, good, bad in (("Mystic Tomato", ["Sangan", "Spirit Reaper"], ["Vorse Raider", "Marshmallon"]),
                            ("Masked Dragon", ["Armed Dragon LV3", "Masked Dragon"], ["Luster Dragon", "Sangan"])):
        s = Scene(mine=[name], theirs=["Blue-Eyes White Dragon"], deck=good + bad).do("attack", name, "their Blue-Eyes White Dragon")
        assert {s.d.name[c] for c in s.options - {None}} == set(good) and None in s.options
        first = sorted(s.options - {None})[0]
        assert s.pick(first).stands(first) == "atk"
        assert Scene(mine=[name], hand=["Dark Hole"], deck=good).do("play", "Dark Hole").asked == (0, "main")


@plays("Elemental HERO Stratos")
def _():
    him, wild = "Elemental HERO Stratos", "Elemental HERO Wildheart"
    s = Scene(hand=[him], deck=[wild, "Don Zaloog"], their_backs=["Mirror Force"]).do("summon", him)
    assert s.options == {wild, None} and s.pick(wild).at(wild) == "hand"
    s = Scene(hand=["Marauding Captain", him], mine=[wild], deck=["Don Zaloog"], their_backs=["Mirror Force", "Trade-In"])
    s.do("summon", "Marauding Captain").pick(him)
    assert s.options == {"their Mirror Force", "their Trade-In", None}  # one other HERO, one card
    assert s.pick("their Mirror Force").at("their Mirror Force") == "grave" and s.asked == (0, "main")


@plays("Warrior Lady of the Wasteland")
def _():
    lady = "Warrior Lady of the Wasteland"
    s = Scene(mine=[lady], theirs=["Luster Dragon"], deck=["Obnoxious Celtic Guard", lady, "Don Zaloog", "Goblin Attack Force"])
    s.do("attack", lady, "their Luster Dragon")
    assert {s.d.name[c] for c in s.options - {None}} == {"Obnoxious Celtic Guard", lady}  # earth, and 1500 or less
    assert s.pick("Obnoxious Celtic Guard").stands("Obnoxious Celtic Guard") == "atk"


@plays("Obnoxious Celtic Guard")
def _():
    him = "Obnoxious Celtic Guard"
    s = Scene(mine=[him], theirs=["Luster Dragon"]).do("attack", him, "their Luster Dragon")
    assert s.at(him) == "field" and s.life == (7500, 8000)
    s = Scene(mine=[him], theirs=["Airknight Parshath/def", "Breaker the Magical Warrior"])
    assert s.do("attack", him, "their Breaker the Magical Warrior").at(him) == "grave"  # 1600 is not enough to be shrugged off


@plays("Decoy Dragon")
def _():
    him, big, foe = "Decoy Dragon", "Blue-Eyes White Dragon", "their Raiza the Storm Monarch"
    s = Scene(mine=[him], theirs=["Raiza the Storm Monarch"], grave=[big, "Red-Eyes Black Dragon"], first=1).do("attack", foe, him)
    assert s.at(big) == "field" == s.at(him) and s.at(foe) == "grave" and s.life == (8000, 7400)
    s = Scene(mine=[him], theirs=["Raiza the Storm Monarch"], grave=["Luster Dragon"], first=1).do("attack", foe, him)
    assert s.at(him) == "grave" and s.life == (5900, 8000)  # nobody of level 7 to step in
    s = Scene(mine=[him + "/set"], theirs=["Raiza the Storm Monarch"], grave=[big], first=1).do("attack", foe, him)
    assert s.at(big) == "grave"  # face-down it calls nobody
    s = Scene(mine=[him], theirs=["Raiza the Storm Monarch"], their_backs=["Torrential Tribute"], grave=[big], first=1)
    s.do("attack", foe, him).do("answer", "their Torrential Tribute")
    assert {s.at(c) for c in (him, big, foe)} == {"grave"} and s.life == (8000, 8000) and s.asked == (1, "main")
    s = Scene(mine=[him], theirs=["Blue-Eyes White Dragon"], backs=["Mirror Force"], grave=[big], first=1)
    s.do("attack", "their Blue-Eyes White Dragon", him).do("answer", "Mirror Force")
    assert s.at(big) == "field" and s.at("their Blue-Eyes White Dragon") == "grave"


@plays("Exploder Dragon")
def _():
    him = "Exploder Dragon"
    s = Scene(mine=[him], theirs=["Blue-Eyes White Dragon"]).do("attack", him, "their Blue-Eyes White Dragon")
    assert s.at(him) == s.at("their Blue-Eyes White Dragon") == "grave" and s.life == (8000, 8000)
    s = Scene(mine=[him], theirs=["Raiza the Storm Monarch"], first=1).do("attack", "their Raiza the Storm Monarch", him)
    assert s.at("their Raiza the Storm Monarch") == "grave" and s.life == (6600, 8000)
    assert Scene(mine=[him]).do("attack", him).life == (8000, 8000)
    s = Scene(mine=[him], theirs=["Sangan"], hand=["Dark Hole"]).do("play", "Dark Hole")
    assert s.at(him) == "grave"


@plays("Blizzard Dragon")
def _():
    him, foe = "Blizzard Dragon", "their Blue-Eyes White Dragon"
    s = Scene(mine=[him], theirs=["Blue-Eyes White Dragon", "Luster Dragon"]).do("use", him, foe)
    assert not s.can("use", him)
    s.do("end")
    assert s.d.active == 1 and not s.can("attack", foe) and not s.can("turn", foe) and s.can("attack", "their Luster Dragon")
    s = Scene(mine=[him], theirs=["Man-Eater Bug/set"]).do("use", him, "their Man-Eater Bug").do("end")
    assert s.d.active == 1 and not s.can("flip", "their Man-Eater Bug")
    s = Scene(mine=[him], theirs=["Spirit Reaper"]).do("use", him, "their Spirit Reaper")
    assert s.at("their Spirit Reaper") == "grave"  # aimed at


def test_a_frozen_monster_that_comes_back_is_free():
    s = Scene(mine=["Blizzard Dragon"], theirs=["Luster Dragon"], backs=["Compulsory Evacuation Device"])
    s.do("use", "Blizzard Dragon", "their Luster Dragon").do("play", "Compulsory Evacuation Device", "their Luster Dragon")
    s.do("end")
    assert s.do("summon", "their Luster Dragon").can("attack", "their Luster Dragon", "Blizzard Dragon")


@plays("Ancient Rules")
def _():
    rules, big = "Ancient Rules", "Blue-Eyes White Dragon"
    assert not Scene(hand=[rules, "Luster Dragon", "Raiza the Storm Monarch"]).moves("play", rules)
    s = Scene(hand=[rules, big, "Sangan"]).do("play", rules, big)
    assert s.at(big) == "field" and s.can("attack", big) and s.can("summon", "Sangan")  # it was no Normal Summon


@plays("Cards of Consonance")
def _():
    cards, stone, big = "Cards of Consonance", "The White Stone of Legend", "Blue-Eyes White Dragon"
    assert not Scene(hand=[cards, "Masked Dragon", "Sangan"]).moves("play", cards)
    s = Scene(hand=[cards, stone], deck=["Sangan", "Kuriboh", big]).do("play", cards)
    assert s.at(stone) == "grave" and s.at(big) == "hand" and s.held() == 3  # two drawn, and the stone brings the third


@plays("Burst Stream of Destruction")
def _():
    burst, big = "Burst Stream of Destruction", "Blue-Eyes White Dragon"
    assert not Scene(hand=[burst], mine=["Red-Eyes Black Dragon"], theirs=["Sangan"]).moves("play", burst)
    s = Scene(hand=[burst], mine=[big, "Luster Dragon"], theirs=["Raiza the Storm Monarch", "Sangan/set"]).do("play", burst)
    assert {s.at(c) for c in ("their Raiza the Storm Monarch", "their Sangan")} == {"grave"}
    assert not s.can("attack", big) and s.can("attack", "Luster Dragon")
    s = Scene(hand=[burst], mine=[big], theirs=["Sangan", "Kuriboh"]).do("attack", big, "their Sangan")
    assert not s.moves("play", burst)  # it has attacked


@plays("A Wingbeat of Giant Dragon")
def _():
    beat, big = "A Wingbeat of Giant Dragon", "Red-Eyes Black Dragon"
    assert not Scene(hand=[beat], mine=["Luster Dragon"], their_backs=["Mirror Force"]).moves("play", beat)
    s = Scene(hand=[beat], mine=[big], their_backs=["Mirror Force", "Trade-In"], up=["Mountain", "their Gravity Bind"])
    s.do("play", beat, big)
    assert s.at(big) == "hand" and {s.at(c) for c in ("Mountain", "their Mirror Force", "their Gravity Bind")} == {"grave"}


@plays("Chaos Sorcerer")
def _():
    him = "Chaos Sorcerer"
    assert not Scene(hand=[him], grave=["Sangan"]).can("call", him)
    s = Scene(hand=[him], grave=["Sangan", "Marshmallon"], theirs=["Luster Dragon", "Sangan/set"]).do("call", him)
    assert s.atk(him) == 2300 and {m[2][0] for m in s.moves("use", him)} == {"their Luster Dragon"}  # only what is face-up
    s.do("use", him, "their Luster Dragon")
    assert s.at("their Luster Dragon") == "banished" and not s.can("attack", him)


@plays("Dust Tornado")
def _():
    s = Scene(backs=["Dust Tornado"], hand=["Mirror Force", "Sangan"], theirs=["Sangan"], up=["their Gravity Bind"], first=1)
    s.do("end").do("answer", "Dust Tornado", "their Gravity Bind")
    assert s.at("their Gravity Bind") == "grave" and s.options == {"Mirror Force", None}
    s.pick("Mirror Force")
    assert s.at("Mirror Force") == "field" and s.at("Sangan") == "hand"


@plays("Kuriboh")
def _():
    s = Scene(theirs=["Luster Dragon", "Vorse Raider"], hand=["Kuriboh"], first=1).do("attack", "their Luster Dragon")
    s.do("answer", "Kuriboh")
    assert s.life == (8000, 8000) and s.at("Kuriboh") == "grave"
    assert s.do("attack", "their Vorse Raider").life == (6100, 8000)


@plays("Stealth Bird")
def _():
    s = Scene(mine=["Stealth Bird/set"]).do("flip", "Stealth Bird")
    assert s.life == (8000, 7000)
    s.do("use", "Stealth Bird")
    assert s.stands("Stealth Bird") == "set" and not s.can("flip", "Stealth Bird")
    s.do("end").do("end").do("flip", "Stealth Bird")
    assert s.life == (8000, 6000)


@plays("Des Koala")
def _():
    s = Scene(mine=["Des Koala/set"], their_hand=["Sangan", "Kuriboh", "Waboku"]).do("flip", "Des Koala")
    assert s.life == (8000, 6800)


@plays("Giant Germ")
def _():
    s = Scene(mine=["Giant Germ"], theirs=["Luster Dragon"], deck=["Giant Germ", "Giant Germ", "Sangan"]).do("attack", "Giant Germ", "their Luster Dragon")
    while s.asked[1] == "choice":
        s.pick(*s.moves("pick")[0][2])
    assert s.life == (7100, 7500) and len(s.d.up(0)) == 2


@plays("Lava Golem")
def _():
    s = Scene(hand=["Lava Golem"], theirs=["Vorse Raider", "Luster Dragon", "Sangan"], their_deck=["Kuriboh"]).do("call", "Lava Golem")
    s.pick("their Vorse Raider").pick("their Luster Dragon")
    assert s.at("Lava Golem") == "their field" and s.at("their Sangan") == "their field" and s.at("their Vorse Raider") == "grave"
    assert s.do("end").life == (8000, 7000)
    assert not Scene(hand=["Lava Golem"], theirs=["Vorse Raider"]).can("call", "Lava Golem")


@plays("Marshmallon")
def _():
    s = Scene(mine=["Luster Dragon"], theirs=["Marshmallon/set"]).do("attack", "Luster Dragon", "their Marshmallon")
    assert s.life == (7000, 8000) and s.at("their Marshmallon") == "their field"


@plays("Solar Flare Dragon")
def _():
    s = Scene(theirs=["Vorse Raider"], mine=["Solar Flare Dragon", "Solar Flare Dragon"]).do("end")
    assert s.life == (8000, 7000)
    assert not s.can("attack", "their Vorse Raider")
    assert Scene(theirs=["Vorse Raider"], mine=["Solar Flare Dragon"], first=1).can("attack", "their Vorse Raider", "Solar Flare Dragon")


@plays("Red-Eyes Darkness Dragon")
def _():
    name = "Red-Eyes Darkness Dragon"
    s = Scene(hand=[name], mine=["Red-Eyes Black Dragon"], grave=["Luster Dragon"]).do("call", name)
    assert s.atk(name) == 2400 + 600 and s.at("Red-Eyes Black Dragon") == "grave"


@plays("Armed Dragon LV3", "Armed Dragon LV5", "Armed Dragon LV7")
def _():
    s = Scene(mine=["Armed Dragon LV3"], deck=["Luster Dragon", "Armed Dragon LV5"], first=1).do("end")
    assert s.asked == (0, "choice")
    s.pick("Armed Dragon LV3")
    assert s.at("Armed Dragon LV5") == "field" and s.at("Armed Dragon LV3") == "grave"
    s = Scene(mine=["Armed Dragon LV5"], hand=["Spear Dragon", "Kuriboh"], theirs=["Vorse Raider", "Cyber Dragon"], deck=["Armed Dragon LV7"])
    assert not s.can("use", "Armed Dragon LV5", "their Cyber Dragon")
    s.do("use", "Armed Dragon LV5", "their Vorse Raider")
    assert s.at("their Vorse Raider") == "grave" and s.at("Spear Dragon") == "grave" and s.at("Kuriboh") == "hand"
    s.do("attack", "Armed Dragon LV5", "their Cyber Dragon").do("end").pick("Armed Dragon LV5")
    assert s.at("Armed Dragon LV7") == "field"
    s = Scene(mine=["Armed Dragon LV7"], hand=["Spear Dragon"], theirs=["Vorse Raider", "Sangan", "Cyber Dragon"], their_deck=["Kuriboh"])
    s.do("use", "Armed Dragon LV7", "Spear Dragon")
    if s.asked[1] == "choice":
        s.pick(sorted(s.options, key=str)[0])
    assert [m.card.name for m in s.d.mons(1)] == ["Cyber Dragon"]


@plays("Spear Dragon")
def _():
    s = Scene(mine=["Spear Dragon"], theirs=["Mystic Tomato/def"]).do("attack", "Spear Dragon", "their Mystic Tomato")
    assert s.life == (8000, 7200) and s.stands("Spear Dragon") == "def"


@plays("Cave Dragon")
def _():
    assert not Scene(mine=["Cave Dragon"]).can("attack", "Cave Dragon")
    assert Scene(mine=["Cave Dragon", "Masked Dragon"]).can("attack", "Cave Dragon")


@plays("Twin-Headed Behemoth")
def _():
    name = "Twin-Headed Behemoth"
    s = Scene(mine=[name], hand=["Dark Hole"]).do("play", "Dark Hole")
    assert s.at(name) == "grave"
    s.do("end")
    assert s.at(name) == "field" and s.atk(name) == 1000 and s.stands(name) == "def"
    s = Scene(mine=[name], theirs=["Luster Dragon", "Luster Dragon"], hand=["Dark Hole", "Dark Hole"]).do("play", "Dark Hole").do("end").do("end")
    s.do("play", "Dark Hole 2").do("end")
    assert s.at(name) == "grave"


@plays("Marauding Captain")
def _():
    s = Scene(hand=["Marauding Captain", "Blade Knight", "Cyber Dragon"], theirs=["Vorse Raider"]).do("summon", "Marauding Captain")
    assert s.options == {"Blade Knight", None}
    s.pick("Blade Knight").do("end")
    assert s.can("attack", "their Vorse Raider", "Marauding Captain") and not s.can("attack", "their Vorse Raider", "Blade Knight")


@plays("Exiled Force")
def _():
    s = Scene(hand=["Exiled Force"], theirs=["Blue-Eyes White Dragon", "Sangan"]).do("summon", "Exiled Force")
    s.do("use", "Exiled Force", "their Blue-Eyes White Dragon")
    assert s.at("their Blue-Eyes White Dragon") == "grave" and s.at("Exiled Force") == "grave"


@plays("Don Zaloog")
def _():
    s = Scene(mine=["Don Zaloog"], their_hand=["Sangan"]).do("attack", "Don Zaloog")
    assert s.options == {"hand", "deck"}
    s.pick("deck")
    assert len(s.d.grave[1]) == 2 and s.held(1) == 1
    s = Scene(mine=["Don Zaloog"], their_hand=["Sangan"]).do("attack", "Don Zaloog").pick("hand")
    assert s.held(1) == 0


@plays("Mataza the Zapper")
def _():
    s = Scene(mine=["Mataza the Zapper"]).do("attack", "Mataza the Zapper").do("attack", "Mataza the Zapper")
    assert s.life == (8000, 5400) and not s.can("attack", "Mataza the Zapper")


@plays("Mystic Swordsman LV2")
def _():
    s = Scene(mine=["Mystic Swordsman LV2"], theirs=["Gravekeeper's Spy/set"], their_deck=["Gravekeeper's Guard"])
    s.do("attack", "Mystic Swordsman LV2", "their Gravekeeper's Spy")
    assert s.at("their Gravekeeper's Spy") == "grave" and s.life == (8000, 8000) and not s.d.mons(1)


@plays("Command Knight")
def _():
    s = Scene(theirs=["Vorse Raider"], mine=["Command Knight", "Blade Knight"], hand=["Sangan", "Kuriboh"], first=1)
    assert s.atk("Blade Knight") == 2000 and s.atk("Command Knight") == 1600
    assert not s.can("attack", "their Vorse Raider", "Command Knight") and s.can("attack", "their Vorse Raider", "Blade Knight")


@plays("Goblin Attack Force")
def _():
    s = Scene(mine=["Goblin Attack Force"]).do("attack", "Goblin Attack Force")
    assert s.life == (8000, 5700) and s.stands("Goblin Attack Force") == "def"
    s.do("end").do("end")
    assert not s.can("turn", "Goblin Attack Force")
    assert s.do("end").do("end").can("turn", "Goblin Attack Force")


@plays("Blade Knight")
def _():
    assert Scene(mine=["Blade Knight"], hand=["Sangan"]).atk("Blade Knight") == 2000
    assert Scene(mine=["Blade Knight"], hand=["Sangan", "Kuriboh"]).atk("Blade Knight") == 1600


@plays("Zombyra the Dark")
def _():
    s = Scene(mine=["Zombyra the Dark"], theirs=["Vorse Raider"]).do("attack", "Zombyra the Dark", "their Vorse Raider")
    assert s.atk("Zombyra the Dark") == 1900
    assert not Scene(mine=["Zombyra the Dark"]).can("attack", "Zombyra the Dark")


# ------------------------------------------------------------------------------------------------ spells

@plays("Pot of Greed")
def _():
    assert Scene(hand=["Pot of Greed"]).do("play", "Pot of Greed").held() == 2


@plays("Graceful Charity")
def _():
    s = Scene(hand=["Graceful Charity", "Sangan"], deck=["Kuriboh", "Waboku", "Luster Dragon"]).do("play", "Graceful Charity")
    assert s.options == {"Sangan", "Kuriboh", "Waboku", "Luster Dragon"}
    s.pick("Sangan").pick("Kuriboh")
    assert set(s.d.hand[0]) == {"Waboku", "Luster Dragon"}


@plays("Heavy Storm")
def _():
    s = Scene(hand=["Heavy Storm"], backs=["Waboku"], their_backs=["Mirror Force"], up=["their Gravity Bind"]).do("play", "Heavy Storm")
    assert not s.d.backs(0) and not s.d.backs(1)


@plays("Mystical Space Typhoon")
def _():
    s = Scene(hand=["Mystical Space Typhoon"], their_backs=["Mirror Force", "Waboku"]).do("play", "Mystical Space Typhoon", "their Waboku")
    assert s.at("their Waboku") == "grave" and s.at("their Mirror Force") == "their field"
    s = Scene(their_hand=["Snatch Steal"], mine=["Luster Dragon"], backs=["Mystical Space Typhoon"], first=1)
    s.do("play", "their Snatch Steal", "Luster Dragon").do("answer", "Mystical Space Typhoon", "their Snatch Steal")
    assert s.at("Luster Dragon") == "field" and s.at("their Snatch Steal") == "grave"


@plays("Dark Hole")
def _():
    s = Scene(hand=["Dark Hole"], mine=["Vorse Raider"], theirs=["Luster Dragon", "Dekoichi the Battlechanted Locomotive/set"]).do("play", "Dark Hole")
    assert not s.d.mons(0) and not s.d.mons(1)


@plays("Smashing Ground")
def _():
    s = Scene(hand=["Smashing Ground"], theirs=["Vorse Raider", "Blue-Eyes White Dragon", "Goblin Attack Force"])
    assert [m[2] for m in s.moves("play")] == [("their Blue-Eyes White Dragon",)]
    assert s.do("play", "Smashing Ground", "their Blue-Eyes White Dragon").at("their Blue-Eyes White Dragon") == "grave"


@plays("Lightning Vortex")
def _():
    s = Scene(hand=["Lightning Vortex", "Sangan", "Kuriboh"], theirs=["Vorse Raider", "Luster Dragon/def", "Sangan/set"])
    s.do("play", "Lightning Vortex").pick("Kuriboh")
    assert [m.id for m in s.d.mons(1)] == ["their Sangan"] and s.at("Kuriboh") == "grave" and s.at("Sangan") == "hand"


@plays("Monster Reborn")
def _():
    s = Scene(hand=["Monster Reborn"], grave=["Sangan"], their_grave=["Blue-Eyes White Dragon", "Lava Golem"])
    assert not s.can("play", "Monster Reborn", "their Lava Golem")
    s.do("play", "Monster Reborn", "their Blue-Eyes White Dragon", "def")
    assert s.at("their Blue-Eyes White Dragon") == "field" and s.stands("their Blue-Eyes White Dragon") == "def"


@plays("Premature Burial")
def _():
    s = Scene(hand=["Premature Burial"], grave=["Luster Dragon"], their_hand=["Mystical Space Typhoon"]).do("play", "Premature Burial", "Luster Dragon")
    assert s.life == (7200, 8000) and s.stands("Luster Dragon") == "atk"
    s.do("end").do("play", "their Mystical Space Typhoon", "Premature Burial")
    assert s.at("Luster Dragon") == "grave"


@plays("Snatch Steal")
def _():
    s = Scene(hand=["Snatch Steal"], theirs=["Luster Dragon"], their_hand=["Mystical Space Typhoon"]).do("play", "Snatch Steal", "their Luster Dragon")
    assert s.at("their Luster Dragon") == "field"
    s.do("end")
    assert s.life == (8000, 9000)
    s.do("play", "their Mystical Space Typhoon", "Snatch Steal")
    assert s.at("their Luster Dragon") == "their field"


@plays("Nobleman of Crossout")
def _():
    s = Scene(hand=["Nobleman of Crossout"], theirs=["Dekoichi the Battlechanted Locomotive/set"], deck=["Dekoichi the Battlechanted Locomotive"],
              their_deck=["Dekoichi the Battlechanted Locomotive"])
    s.do("play", "Nobleman of Crossout", "their Dekoichi the Battlechanted Locomotive")
    assert len(s.d.gone[1]) == 2 and len(s.d.gone[0]) == 1


@plays("Scapegoat", "Sheep Token")
def _():
    s = Scene(backs=["Scapegoat"], hand=["Caius the Shadow Monarch"], first=1).do("end").do("answer", "Scapegoat")
    sheep = s.tokens(0, "Sheep Token")
    assert len(sheep) == 4 and all(m.pos == "def" for m in sheep) and not s.can("summon", "Caius the Shadow Monarch")
    # Metamorphosis made a sheep into Thousand-Eyes Restrict in the same turn, against the printed card (2026-12-22).
    assert not Scene(mine=["Sangan/set"], hand=["Scapegoat"]).do("play", "Scapegoat").moves("flip")
    s = Scene(hand=["Scapegoat", "Caius the Shadow Monarch", "Marauding Captain", "Metamorphosis", "Monster Reborn"],
              extra=["Thousand-Eyes Restrict"], grave=["Luster Dragon", "Treeborn Frog"], turn=4).do("play", "Scapegoat")
    assert not s.moves("summon") and not s.moves("call") and not s.moves("play")
    assert s.do("set", "Marauding Captain").stands("Marauding Captain") == "set"
    s.do("end").do("end")
    assert s.can("play", "Metamorphosis") and s.can("flip", "Marauding Captain")
    s = Scene(hand=["Scapegoat", "Monster Reborn"], grave=["Luster Dragon"])
    s.do("play", "Monster Reborn", "Luster Dragon", "atk")
    assert not s.can("play", "Scapegoat")  # nor after any summon in that turn


def test_nobody_comes_out_of_the_deck_on_the_turn_of_a_scapegoat():
    s = Scene(mine=["Mystic Tomato"], backs=["Scapegoat"], theirs=["Luster Dragon", "Spear Dragon"], deck=["Sangan"], first=1)
    s.do("attack", "their Luster Dragon", "Mystic Tomato").do("answer", "Scapegoat")
    assert s.d.mon("Mystic Tomato") is None and len(s.tokens(0, "Sheep Token")) == 4 and s.asked == (1, "main")


@plays("Book of Moon")
def _():
    s = Scene(theirs=["Luster Dragon"], mine=["Sangan"], backs=["Book of Moon"], first=1).do("attack", "their Luster Dragon", "Sangan")
    s.do("answer", "Book of Moon", "their Luster Dragon")
    assert s.at("Sangan") == "field" and s.stands("their Luster Dragon") == "set" and s.life == (8000, 8000)


@plays("Swords of Revealing Light")
def _():
    s = Scene(hand=["Swords of Revealing Light"], theirs=["Vorse Raider", "Dekoichi the Battlechanted Locomotive/set"]).do("play", "Swords of Revealing Light")
    assert s.stands("their Dekoichi the Battlechanted Locomotive") == "def" and s.held(1) == 1
    for _ in range(3):
        s.do("end")
        assert not s.can("attack", "their Vorse Raider")
        s.do("end")
    assert s.at("Swords of Revealing Light") == "grave"
    assert s.do("end").can("attack", "their Vorse Raider")


@plays("Soul Exchange")
def _():
    s = Scene(hand=["Soul Exchange", "Raiza the Storm Monarch"], mine=["Vorse Raider"], theirs=["Blue-Eyes White Dragon"])
    s.do("play", "Soul Exchange", "their Blue-Eyes White Dragon").do("summon", "Raiza the Storm Monarch", "their Blue-Eyes White Dragon")
    assert s.at("their Blue-Eyes White Dragon") == "grave"
    assert not s.pick().can("attack")


@plays("Brain Control")
def _():
    s = Scene(hand=["Brain Control"], theirs=["Vorse Raider"]).do("play", "Brain Control", "their Vorse Raider")
    assert s.life == (7200, 8000)
    s.do("attack", "their Vorse Raider")
    assert s.life == (7200, 6100)
    assert s.do("end").at("their Vorse Raider") == "their field"


@plays("Enemy Controller")
def _():
    s = Scene(theirs=["Goblin Attack Force"], mine=["Sangan"], backs=["Enemy Controller"], first=1)
    s.do("attack", "their Goblin Attack Force", "Sangan").do("answer", "Enemy Controller", "their Goblin Attack Force")
    assert s.stands("their Goblin Attack Force") == "def" and s.at("Sangan") == "field"
    s = Scene(hand=["Enemy Controller"], mine=["Kuriboh"], theirs=["Vorse Raider"]).do("play", "Enemy Controller", "Kuriboh", "their Vorse Raider")
    assert s.at("their Vorse Raider") == "field" and s.at("Kuriboh") == "grave"
    assert s.do("end").at("their Vorse Raider") == "their field"


@plays("Poison of the Old Man")
def _():
    assert Scene(hand=["Poison of the Old Man"]).do("play", "Poison of the Old Man", "hurt").life == (8000, 7200)
    assert Scene(hand=["Poison of the Old Man"]).do("play", "Poison of the Old Man", "heal").life == (9200, 8000)


@plays("Chain Strike")
def _():
    s = Scene(hand=["Chain Strike", "Pot of Greed"])
    assert not s.can("play", "Chain Strike")
    s.do("play", "Pot of Greed").do("answer", "Chain Strike")
    assert s.life == (8000, 7200) and s.held() == 2


@plays("Wave-Motion Cannon")
def _():
    s = Scene(hand=["Wave-Motion Cannon"]).do("play", "Wave-Motion Cannon")
    assert not s.can("use", "Wave-Motion Cannon")
    s.do("end").do("end").do("end").do("end").do("use", "Wave-Motion Cannon")
    assert s.life == (8000, 6000) and s.at("Wave-Motion Cannon") == "grave"


@plays("Messenger of Peace")
def _():
    s = Scene(hand=["Messenger of Peace"], theirs=["Vorse Raider", "Sangan"]).do("play", "Messenger of Peace").do("end")
    assert not s.can("attack", "their Vorse Raider") and s.can("attack", "their Sangan")
    assert s.do("end").pick("yes").life == (7900, 8000) and s.at("Messenger of Peace") == "field"
    s.do("end").do("end").pick()
    assert s.life == (7900, 8000) and s.at("Messenger of Peace") == "grave" and s.asked == (0, "main")
    s = Scene(up=["Messenger of Peace"], life=(100, 8000), first=1).do("end")
    assert s.at("Messenger of Peace") == "grave" and s.life[0] == 100  # it cannot be paid for: nothing is asked


@plays("Level Limit - Area B")
def _():
    s = Scene(hand=["Level Limit - Area B"], theirs=["Vorse Raider", "Sangan"]).do("play", "Level Limit - Area B")
    assert s.stands("their Vorse Raider") == "def" and s.stands("their Sangan") == "atk"
    assert not s.do("end").can("turn", "their Vorse Raider")


@plays("Stamping Destruction")
def _():
    assert not Scene(hand=["Stamping Destruction"], mine=["Sangan"], their_backs=["Waboku"]).can("play", "Stamping Destruction")
    s = Scene(hand=["Stamping Destruction"], mine=["Spear Dragon"], their_backs=["Waboku"]).do("play", "Stamping Destruction", "their Waboku")
    assert s.at("their Waboku") == "grave" and s.life == (8000, 7500)


@plays("Mountain")
def _():
    s = Scene(hand=["Mountain"], mine=["Spear Dragon", "Sangan"]).do("play", "Mountain")
    assert s.atk("Spear Dragon") == 2100 and s.atk("Sangan") == 1000


@plays("Trade-In")
def _():
    assert not Scene(hand=["Trade-In", "Luster Dragon"]).can("play", "Trade-In")
    s = Scene(hand=["Trade-In", "Blue-Eyes White Dragon"]).do("play", "Trade-In")
    assert s.at("Blue-Eyes White Dragon") == "grave" and s.held() == 2


@plays("Reinforcement of the Army")
def _():
    s = Scene(hand=["Reinforcement of the Army"], deck=["Blade Knight", "Sangan", "Exiled Force"]).do("play", "Reinforcement of the Army")
    assert s.options == {"Blade Knight", "Exiled Force"}
    assert s.pick("Exiled Force").at("Exiled Force") == "hand"


@plays("The Warrior Returning Alive")
def _():
    s = Scene(hand=["The Warrior Returning Alive"], grave=["Blade Knight", "Sangan"]).do("play", "The Warrior Returning Alive", "Blade Knight")
    assert s.at("Blade Knight") == "hand"


@plays("The A. Forces")
def _():
    s = Scene(hand=["The A. Forces", "Sangan"], mine=["Exiled Force", "Don Zaloog", "Sangan"]).do("play", "The A. Forces")
    assert s.atk("Exiled Force") == 1400 and s.atk("Sangan") == 1000


@plays("Rush Recklessly")
def _():
    s = Scene(theirs=["Vorse Raider"], mine=["Don Zaloog"], backs=["Rush Recklessly"], first=1).do("attack", "their Vorse Raider", "Don Zaloog")
    s.do("answer", "Rush Recklessly", "Don Zaloog")
    assert s.at("their Vorse Raider") == "grave" and s.at("Don Zaloog") == "field"
    assert s.do("end").atk("Don Zaloog") == 1400


@plays("Axe of Despair")
def _():
    s = Scene(hand=["Axe of Despair"], mine=["Mataza the Zapper"], their_hand=["Mystical Space Typhoon"]).do("play", "Axe of Despair", "Mataza the Zapper")
    assert s.atk("Mataza the Zapper") == 2300
    s.do("end").do("play", "their Mystical Space Typhoon", "Axe of Despair")
    assert s.atk("Mataza the Zapper") == 1300


# ------------------------------------------------------------------------------------------------ traps

def attacked(trap: str, attackers=("Vorse Raider", "Luster Dragon"), **more) -> Scene:
    """Their first attacker goes for my first monster, or for me, with ``trap`` face-down."""
    s = Scene(theirs=attackers, backs=[trap], first=1, **more)
    mine = s.d.mons(0)
    return s.do("attack", f"their {attackers[0]}", *([mine[0].id] if mine else []))


@plays("Mirror Force")
def _():
    s = attacked("Mirror Force", ("Vorse Raider", "Luster Dragon", "Sangan/def")).do("answer", "Mirror Force")
    assert [m.id for m in s.d.mons(1)] == ["their Sangan"] and s.life == (8000, 8000)
    assert not Scene(backs=["Mirror Force"], theirs=["Vorse Raider"]).can("play", "Mirror Force")


@plays("Sakuretsu Armor")
def _():
    s = attacked("Sakuretsu Armor").do("answer", "Sakuretsu Armor")
    assert s.at("their Vorse Raider") == "grave" and s.at("their Luster Dragon") == "their field" and s.life == (8000, 8000)


@plays("Magic Cylinder")
def _():
    s = attacked("Magic Cylinder").do("answer", "Magic Cylinder")
    assert s.life == (8000, 6100) and s.at("their Vorse Raider") == "their field"


@plays("Dimension Wall")
def _():
    assert attacked("Dimension Wall").do("answer", "Dimension Wall").life == (8000, 6100)


@plays("Waboku")
def _():
    s = attacked("Waboku", mine=["Mataza the Zapper"]).do("answer", "Waboku")
    s.do("attack", "their Luster Dragon", "Mataza the Zapper")
    assert s.life == (8000, 8000) and s.at("Mataza the Zapper") == "field"


@plays("Torrential Tribute")
def _():
    s = Scene(their_hand=["Vorse Raider"], theirs=["Luster Dragon"], mine=["Mataza the Zapper"], backs=["Torrential Tribute"], first=1)
    s.do("summon", "their Vorse Raider").do("answer", "Torrential Tribute")
    assert not s.d.mons(0) and not s.d.mons(1)


@plays("Bottomless Trap Hole")
def _():
    s = Scene(their_hand=["Vorse Raider"], backs=["Bottomless Trap Hole"], first=1).do("summon", "their Vorse Raider").do("answer", "Bottomless Trap Hole")
    assert s.at("their Vorse Raider") == "banished"
    assert Scene(their_hand=["Sangan"], backs=["Bottomless Trap Hole"], first=1).do("summon", "their Sangan").asked == (1, "main")


@plays("Ring of Destruction")
def _():
    s = attacked("Ring of Destruction").do("answer", "Ring of Destruction", "their Luster Dragon")
    assert s.at("their Luster Dragon") == "grave" and s.life == (8000 - 1900 - 1900, 8000 - 1900)
    s = Scene(backs=["Ring of Destruction"], theirs=["Blue-Eyes White Dragon"], life=(3000, 3000)).do("play", "Ring of Destruction", "their Blue-Eyes White Dragon")
    assert s.d.over == (None, "life")


@plays("Call of the Haunted")
def _():
    s = Scene(backs=["Call of the Haunted"], grave=["Luster Dragon"], their_hand=["Mystical Space Typhoon"]).do("play", "Call of the Haunted", "Luster Dragon")
    assert s.stands("Luster Dragon") == "atk"
    s.do("end").do("play", "their Mystical Space Typhoon", "Call of the Haunted")
    assert s.at("Luster Dragon") == "grave"


@plays("Solemn Judgment")
def _():
    s = Scene(their_hand=["Breaker the Magical Warrior"], backs=["Solemn Judgment"], first=1).do("summon", "their Breaker the Magical Warrior")
    s.do("answer", "Solemn Judgment")
    assert s.life == (4000, 8000) and s.at("their Breaker the Magical Warrior") == "grave"
    s = Scene(their_hand=["Pot of Greed"], backs=["Solemn Judgment"], first=1).do("play", "their Pot of Greed").do("answer", "Solemn Judgment")
    assert s.held(1) == 0 and s.at("their Pot of Greed") == "grave"


@plays("Compulsory Evacuation Device")
def _():
    s = attacked("Compulsory Evacuation Device").do("answer", "Compulsory Evacuation Device", "their Luster Dragon")
    assert s.at("their Luster Dragon") == "hand" and s.life == (6100, 8000)


@plays("Raigeki Break")
def _():
    s = attacked("Raigeki Break", hand=["Sangan", "Kuriboh"]).do("answer", "Raigeki Break", "their Vorse Raider").pick("Sangan")
    assert s.at("their Vorse Raider") == "grave" and s.at("Sangan") == "grave" and s.life == (8000, 8000)


@plays("Burst Breath")
def _():
    s = attacked("Burst Breath", ("Vorse Raider", "Cyber Dragon"), mine=["Armed Dragon LV3", "Sangan"], deck=[]).do("answer", "Burst Breath", "Armed Dragon LV3")
    assert s.at("their Vorse Raider") == "grave" and s.at("their Cyber Dragon") == "their field" and s.at("Sangan") == "grave"


@plays("Just Desserts")
def _():
    s = Scene(backs=["Just Desserts"], theirs=["Vorse Raider", "Sangan/set"], first=1).do("end").do("answer", "Just Desserts")
    assert s.life == (8000, 7000)


@plays("Secret Barrel")
def _():
    s = Scene(backs=["Secret Barrel"], theirs=["Vorse Raider"], their_hand=["Sangan", "Kuriboh"], their_backs=["Waboku"]).do("play", "Secret Barrel")
    assert s.life == (8000, 7200)


@plays("Ojama Trio", "Ojama Token")
def _():
    s = Scene(backs=["Ojama Trio"], hand=["Dark Hole"]).do("play", "Ojama Trio")
    assert len(s.tokens(1, "Ojama Token")) == 3
    assert s.do("play", "Dark Hole").life == (8000, 7100)


@plays("Gravity Bind")
def _():
    s = attacked("Gravity Bind").do("answer", "Gravity Bind")
    assert s.life == (8000, 8000) and not s.can("attack", "their Luster Dragon")
    assert Scene(theirs=["Mataza the Zapper"], up=["Gravity Bind"], first=1).can("attack", "their Mataza the Zapper")


@plays("Ceasefire")
def _():
    s = Scene(backs=["Ceasefire"], theirs=["Dekoichi the Battlechanted Locomotive/set", "Luster Dragon"], mine=["Sangan"]).do("play", "Ceasefire")
    assert s.life == (8000, 7000) and s.held(1) == 0 and s.stands("their Dekoichi the Battlechanted Locomotive") == "def"


@plays("Seven Tools of the Bandit")
def _():
    s = Scene(theirs=["Vorse Raider"], backs=["Sakuretsu Armor"], their_backs=["Seven Tools of the Bandit"], first=1)
    s.do("attack", "their Vorse Raider").do("answer", "Sakuretsu Armor").do("answer", "their Seven Tools of the Bandit")
    assert s.life == (6100, 7000) and s.at("their Vorse Raider") == "their field" and s.at("Sakuretsu Armor") == "grave"


@pytest.mark.parametrize("summon, hand, mine, backs, own", [
    ("Raiza the Storm Monarch", "Raiza the Storm Monarch", ["Kuriboh"], ["Waboku"], ["Waboku"]),
    ("Raiza the Storm Monarch", "Raiza the Storm Monarch", ["Kuriboh", "Sangan"], ["Waboku"], ["Sangan", "Waboku"]),
    ("Caius the Shadow Monarch", "Caius the Shadow Monarch", ["Kuriboh"], ["Waboku"], ["Waboku"]),
    ("Tsukuyomi", "Tsukuyomi", [], [], ["Tsukuyomi"]),
    ("Man-Eater Bug", "", ["Man-Eater Bug/set"], [], ["Man-Eater Bug"]),
])
def test_an_effect_that_finds_only_ones_own_cards_may_let_them_be(summon, hand, mine, backs, own):
    """Raiza put his player's own card on the deck and nobody had been asked (the owner's critic, 2026-12-25)."""
    s = Scene(hand=[hand] if hand else [], mine=mine, backs=backs)
    s.do("summon", summon, *(["Kuriboh"] if "Kuriboh" in mine else [])) if hand else s.do("flip", summon)
    assert s.options == {*own, None}
    s.pick()
    assert s.asked == (0, "main") and [s.at(c) for c in own] == ["field"] * len(own) and s.stands(summon) != "set"


@pytest.mark.parametrize("name", sorted({n for d in DECKS.values() for n in (*d.main, *d.extra)} | set(PLAYS)))
def test_it_does_what_it_says(name):
    assert name in PLAYS, f"nobody plays {name} here"
    for play in PLAYS[name]:
        play()
