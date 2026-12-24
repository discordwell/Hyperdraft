"""The cards that came to the cube with its second hundred and twenty, each played once."""
from src.engine import draft_core as D
from tests.draft.checks import card
from tests.draft.scene import Scene

BOLT = "Lightning Bolt"


# ---------------------------------------------------------------- white
@card("Seeker of the Way")
def _():
    s = Scene(hand=[BOLT], mine=["Seeker of the Way"], colours="RW").cast(BOLT, "them").attack("Seeker of the Way")
    assert s.life == (23, 14)


@card("Attended Knight")
def _():
    s = Scene(hand=["Attended Knight"]).cast("Attended Knight")
    assert s.count("Soldier") == 1 and s.has("Attended Knight", "first strike")


@card("Wall of Omens")
def _():
    s = Scene(hand=["Wall of Omens"], mine=["Soul Warden"]).cast("Wall of Omens")
    assert s.names("hand") == ["Plains"]
    s.end().end()
    assert s.g.obj[s.id("Wall of Omens")].id not in D.can_attack(s.g, 0)


@card("Luminarch Aspirant")
def _():
    s = Scene(mine=["Luminarch Aspirant", "Soul Warden"]).pass_().pick("Soul Warden").attack("Soul Warden", "Luminarch Aspirant")
    assert s.size("Soul Warden") == (2, 2) and s.life[1] == 17


@card("Swords to Plowshares")
def _():
    s = Scene(hand=["Swords to Plowshares"], theirs=["Vorstclaw"]).cast("Swords to Plowshares", "Vorstclaw")
    assert s.zone("Vorstclaw") == "exile" and s.life == (20, 27)


@card("Sunlance")
def _():
    s = Scene(hand=["Sunlance"], theirs=["Soul Warden", "Serendib Efreet", "Juggernaut"])
    assert {s.g.obj[m[3][0]].card.name for m in s.ways("Sunlance")} == {"Serendib Efreet", "Juggernaut"}
    assert s.cast("Sunlance", "Juggernaut").zone("Juggernaut") == "grave"


@card("Angel of Invention")
def _():
    s = Scene(hand=["Angel of Invention"], mine=["Soul Warden"]).cast("Angel of Invention").pick("Two Servos")
    assert s.count("Servo") == 2 and s.size("Servo") == (2, 2) and s.size("Angel of Invention") == (2, 1)
    s = Scene(hand=["Angel of Invention"]).cast("Angel of Invention").pick("Two +1/+1 counters")
    assert s.size("Angel of Invention") == (4, 3) and s.count("Servo") == 0


@card("Eyes in the Skies")
def _():
    s = Scene(hand=["Eyes in the Skies", "Raise the Alarm"], lands=6).cast("Eyes in the Skies")
    assert s.count("Bird") == 2 and s.has("Bird", "flying")


@card("Lone Missionary")
def _():
    assert Scene(hand=["Lone Missionary"]).cast("Lone Missionary").life[0] == 24


# ---------------------------------------------------------------- blue
@card("Cloudkin Seer")
def _():
    s = Scene(hand=["Cloudkin Seer"]).cast("Cloudkin Seer")
    assert s.names("hand") == ["Plains"] and s.has("Cloudkin Seer", "flying")


@card("Spectral Sailor")
def _():
    s = Scene(mine=["Spectral Sailor"], lands=8).use("Spectral Sailor").use("Spectral Sailor")
    assert len(s.names("hand")) == 2


@card("Moon-Circuit Hacker")
def _():
    s = Scene(hand=["Moon-Circuit Hacker"], mine=["Slither Blade"], lands=1, colours="U").attack("Slither Blade")
    s.use("Moon-Circuit Hacker", "Slither Blade").pick(True)
    assert sorted(s.names("hand")) == ["Plains", "Slither Blade"] and s.life[1] == 18      # new this turn: nothing goes
    s = Scene(hand=["Island"], mine=["Moon-Circuit Hacker"]).attack("Moon-Circuit Hacker").pick(True, "Island")
    assert s.names("hand") == ["Plains"] and s.names("grave") == ["Island"]


@card("Moonsnare Specialist")
def _():
    s = Scene(hand=["Moonsnare Specialist"], theirs=["Vorstclaw"]).cast("Moonsnare Specialist").pick("Vorstclaw")
    assert s.zone("Vorstclaw") == "hand"


@card("Slither Blade")
def _():
    s = Scene(mine=["Slither Blade"], theirs=["Vorstclaw"]).attack("Slither Blade")
    assert not D.block_pairs(s.g) and s.life[1] == 19


@card("Whirler Rogue")
def _():
    s = Scene(hand=["Whirler Rogue"], mine=["Vorstclaw"], theirs=["Vorstclaw"]).cast("Whirler Rogue")
    assert s.count("Thopter") == 2
    s.use("Whirler Rogue", "Vorstclaw").attack("Vorstclaw")
    assert s.life[1] == 13 and all(s.obj(t).tapped for t in ("Thopter", "Thopter#2"))


@card("Control Magic")
def _():
    s = Scene(hand=["Control Magic"], mine=["Thrashing Brontodon"], theirs=["Vorstclaw"], colours="UG").cast("Control Magic", "Vorstclaw")
    assert s.count("Vorstclaw") == 1 and s.count("Vorstclaw", 1) == 0
    s.use("Thrashing Brontodon", "Control Magic")
    assert s.count("Vorstclaw") == 0 and s.count("Vorstclaw", 1) == 1


@card("Serendib Efreet")
def _():
    assert Scene(mine=["Serendib Efreet"]).end().end().life[0] == 19


@card("Frost Lynx")
def _():
    s = Scene(hand=["Frost Lynx"], theirs=["Vorstclaw", "Soul Warden"]).cast("Frost Lynx").pick("Vorstclaw")
    assert s.obj("Vorstclaw").tapped
    assert s.end().obj("Vorstclaw").tapped and not s.end().end().obj("Vorstclaw").tapped


@card("Mist-Syndicate Naga")
def _():
    s = Scene(mine=["Mist-Syndicate Naga"]).attack("Mist-Syndicate Naga")
    assert s.count("Mist-Syndicate Naga") == 2 and s.size("Mist-Syndicate Naga#2") == (3, 1)


@card("Cloudreader Sphinx")
def _():
    s = Scene(hand=["Cloudreader Sphinx"], library=["Island", "Swamp"]).cast("Cloudreader Sphinx").scry("Swamp")
    assert s.names("lib")[0] == "Swamp" and s.names("lib")[-1] == "Island"


@card("Treasure Cruise")
def _():
    s = Scene(hand=["Treasure Cruise"], grave=["Island"] * 7, lands=1, colours="U").cast("Treasure Cruise")
    assert len(s.names("hand")) == 3 and s.names("grave") == ["Treasure Cruise"]


@card("Tetsuko Umezawa, Fugitive")
def _():
    s = Scene(mine=["Tetsuko Umezawa, Fugitive", "Soul Warden", "Vorstclaw"], theirs=["Vorstclaw"])
    s.attack("Tetsuko Umezawa, Fugitive", "Soul Warden", "Vorstclaw")
    assert D.block_pairs(s.g) == [(s.g.obj[[i for i in s.g.bf if s.g.obj[i].ctl][0]].id, s.id("Vorstclaw", ("bf",)))]


# ---------------------------------------------------------------- black
@card("Dauthi Marauder")
def _():
    s = Scene(mine=["Dauthi Marauder"], theirs=["Vorstclaw"], colours="B").attack("Dauthi Marauder")
    assert not D.block_pairs(s.g) and s.life[1] == 17


@card("Dokuchi Silencer")
def _():
    s = Scene(hand=["Dokuchi Silencer", "Soul Warden", BOLT], mine=["Slither Blade"], theirs=["Vorstclaw"], colours="B", lands=2)
    s.attack("Slither Blade").use("Dokuchi Silencer", "Slither Blade").pick("Soul Warden")
    assert s.zone("Vorstclaw") == "grave" and s.names("grave") == ["Soul Warden"]


@card("Typhoid Rats")
def _():
    s = Scene(mine=["Vorstclaw"], theirs=["Typhoid Rats"]).attack("Vorstclaw").block(("Typhoid Rats", "Vorstclaw"))
    assert s.zone("Vorstclaw") == "grave" and s.zone("Typhoid Rats") == "grave"


@card("Stitcher's Supplier")
def _():
    s = Scene(hand=["Stitcher's Supplier", "Village Rites"], colours="B").cast("Stitcher's Supplier")
    assert len(s.names("grave")) == 3
    assert len(s.cast("Village Rites").names("grave")) == 8


@card("Ophiomancer")
def _():
    s = Scene(mine=["Ophiomancer"], colours="B").end()
    assert s.count("Snake") == 1 and s.has("Snake", "deathtouch")
    assert s.end().count("Snake") == 1


@card("Liliana's Specter")
def _():
    s = Scene(hand=["Liliana's Specter"], their_hand=["Island", BOLT], colours="B").cast("Liliana's Specter")
    assert s.ask.seat == 1
    assert s.pick("Island").names("hand", 1) == [BOLT]


@card("Reanimate")
def _():
    s = Scene(hand=["Reanimate"], their_grave=["Vorstclaw", BOLT], colours="B").cast("Reanimate", "Vorstclaw")
    assert s.count("Vorstclaw") == 1 and s.life[0] == 14


@card("Bone Splinters")
def _():
    s = Scene(hand=["Bone Splinters"], mine=["Soul Warden"], theirs=["Vorstclaw"], colours="B").cast("Bone Splinters", "Vorstclaw")
    assert s.zone("Vorstclaw") == "grave" and s.zone("Soul Warden") == "grave"
    assert not Scene(hand=["Bone Splinters"], theirs=["Vorstclaw"], colours="B").ways("Bone Splinters")


@card("Kokusho, the Evening Star")
def _():
    s = Scene(hand=["Vraska's Contempt", "Bone Splinters"], mine=["Kokusho, the Evening Star", "Soul Warden"], theirs=["Vorstclaw"],
              colours="B").cast("Bone Splinters", "Vorstclaw").pick("Kokusho, the Evening Star")
    assert s.life == (25, 15)


# ---------------------------------------------------------------- red
@card("Goblin Instigator")
def _():
    assert Scene(hand=["Goblin Instigator"], colours="R").cast("Goblin Instigator").count("Goblin") == 1


@card("Thermo-Alchemist")
def _():
    s = Scene(hand=[BOLT], mine=["Thermo-Alchemist"], colours="R").use("Thermo-Alchemist").cast(BOLT, "them").use("Thermo-Alchemist")
    assert s.life[1] == 15 and s.obj("Thermo-Alchemist").tapped


@card("Lightning Bolt")
def _():
    s = Scene(hand=[BOLT, BOLT], theirs=["Serendib Efreet", "Frost Lynx"], colours="R").cast(BOLT, "Frost Lynx").cast(BOLT, "them")
    assert s.zone("Frost Lynx") == "grave" and s.life[1] == 17


@card("Fiery Cannonade")
def _():
    s = Scene(hand=["Fiery Cannonade"], mine=["Soul Warden", "Spectral Sailor"], theirs=["Frost Lynx", "Vorstclaw"], colours="R")
    s.cast("Fiery Cannonade")
    assert [s.zone(n) for n in ("Soul Warden", "Spectral Sailor", "Frost Lynx", "Vorstclaw")] == ["grave", "bf", "grave", "bf"]


@card("Pia and Kiran Nalaar")
def _():
    s = Scene(hand=["Pia and Kiran Nalaar"], colours="R", lands=7).cast("Pia and Kiran Nalaar").use("Pia and Kiran Nalaar", "them")
    assert s.count("Thopter") == 1 and s.life[1] == 18
    # A Treasure that makes some of the mana is not there any more to be sacrificed (found 2026-12-24).
    for lands, may in ((2, False), (3, True)):
        s = Scene(mine=["Pia and Kiran Nalaar", "Treasure"], colours="R", lands=lands)
        assert any(m[0] == "act" for m in D.moves(s.g)) == may


@card("Hellrider")
def _():
    s = Scene(hand=["Hellrider"], mine=["Soul Warden"], colours="R").cast("Hellrider").attack("Hellrider", "Soul Warden")
    assert s.life[1] == 20 - 3 - 1 - 2


@card("Kiln Fiend")
def _():
    s = Scene(hand=[BOLT], mine=["Kiln Fiend"], colours="R").cast(BOLT, "them")
    assert s.size("Kiln Fiend") == (4, 2)


@card("Burning Sun's Avatar")
def _():
    s = Scene(hand=["Burning Sun's Avatar"], theirs=["Seeker of the Way"], colours="R").cast("Burning Sun's Avatar").pick("Seeker of the Way")
    assert s.life == (20, 17) and s.zone("Seeker of the Way") == "grave"
    assert Scene(hand=["Burning Sun's Avatar"], colours="R").cast("Burning Sun's Avatar").pick(None).life == (20, 17)


# ---------------------------------------------------------------- green
@card("Thornweald Archer")
def _():
    s = Scene(mine=["Serendib Efreet"], theirs=["Thornweald Archer"]).attack("Serendib Efreet")
    assert s.block(("Thornweald Archer", "Serendib Efreet")).zone("Serendib Efreet") == "grave"


@card("Merfolk Branchwalker")
def _():
    s = Scene(hand=["Merfolk Branchwalker"], library=["Forest"], colours="G").cast("Merfolk Branchwalker")
    assert s.names("hand") == ["Forest"] and s.size("Merfolk Branchwalker") == (2, 1)
    s = Scene(hand=["Merfolk Branchwalker"], library=["Vorstclaw"], colours="G").cast("Merfolk Branchwalker").pick("grave")
    assert s.size("Merfolk Branchwalker") == (3, 2) and s.names("grave") == ["Vorstclaw"]


@card("Jadelight Ranger")
def _():
    s = Scene(hand=["Jadelight Ranger"], library=["Vorstclaw", "Forest"], colours="G").cast("Jadelight Ranger").pick("grave")
    assert s.size("Jadelight Ranger") == (3, 2) and s.names("hand") == ["Forest"]


@card("Renegade Krasis")
def _():
    s = Scene(hand=["Vorstclaw"], mine=["Renegade Krasis", "Crocanura+1", "Soul Warden"], colours="G").cast("Vorstclaw")
    assert s.size("Renegade Krasis") == (4, 3) and s.size("Soul Warden") == (1, 1)
    assert s.size("Crocanura") == (4, 6)        # its own evolving and the Krasis's


@card("Crocanura")
def _():
    s = Scene(hand=["Soul Warden", "Vorstclaw"], mine=["Crocanura"], colours="GW").cast("Soul Warden")
    assert s.size("Crocanura") == (1, 3) and s.cast("Vorstclaw").size("Crocanura") == (2, 4)


@card("Elephant Guide")
def _():
    s = Scene(hand=["Elephant Guide", "Doom Blade"], mine=["Soul Warden"], colours="GB").cast("Elephant Guide", "Soul Warden")
    assert s.size("Soul Warden") == (4, 4)
    assert s.cast("Doom Blade", "Soul Warden").count("Elephant") == 1


@card("Tireless Tracker")
def _():
    s = Scene(hand=["Forest"], mine=["Tireless Tracker"], colours="G", lands=2)
    s.do(("land", s.id("Forest", ("hand",))))
    assert s.count("Clue") == 1
    assert s.use("Clue").size("Tireless Tracker") == (4, 3) and s.names("hand") == ["Plains"]


@card("Affectionate Indrik")
def _():
    s = Scene(hand=["Affectionate Indrik"], theirs=["Soul Warden", "Vorstclaw"], colours="G").cast("Affectionate Indrik").pick("Soul Warden")
    assert s.zone("Soul Warden") == "grave" and s.obj("Affectionate Indrik").dmg == 1
    s = Scene(hand=["Affectionate Indrik"], theirs=["Vorstclaw"], colours="G").cast("Affectionate Indrik").pick(None)
    assert s.obj("Vorstclaw").dmg == 0


# ---------------------------------------------------------------- two colours
@card("Reflector Mage")
def _():
    s = Scene(hand=["Reflector Mage"], theirs=["Cloudkin Seer"], their_lands=3).cast("Reflector Mage")
    assert s.zone("Cloudkin Seer") == "hand"
    s.end()
    assert s.g.active == 1 and not [m for m in D.moves(s.g) if m[0] == "cast"]
    s.end().end()
    assert s.g.active == 1 and [m for m in D.moves(s.g) if m[0] == "cast"]


@card("Silver-Fur Master")
def _():
    s = Scene(hand=["Mist-Syndicate Naga"], mine=["Silver-Fur Master", "Slither Blade"], colours="U", lands=2)
    assert s.size("Slither Blade") == (2, 3) and s.size("Silver-Fur Master") == (2, 2)
    s.attack("Slither Blade").use("Mist-Syndicate Naga", "Slither Blade")
    assert s.life[1] == 16


@card("Domri's Ambush")
def _():
    s = Scene(hand=["Domri's Ambush"], mine=["Frost Lynx"], theirs=["Serendib Efreet", "Vampire Nighthawk"], colours="RG")
    s.cast("Domri's Ambush", "Frost Lynx", "Vampire Nighthawk")
    assert s.size("Frost Lynx") == (3, 3) and s.zone("Vampire Nighthawk") == "grave" and s.life[1] == 20


@card("Conclave Mentor")
def _():
    s = Scene(hand=["Travel Preparations", "Doom Blade"], mine=["Conclave Mentor", "Soul Warden"], colours="GB")
    s.cast("Travel Preparations", "Conclave Mentor", "Soul Warden")
    assert s.size("Conclave Mentor") == (4, 4) and s.size("Soul Warden") == (3, 3)
    assert s.cast("Doom Blade", "Conclave Mentor").life[0] == 24


@card("Cruel Celebrant")
def _():
    s = Scene(hand=["Fumigate"], mine=["Cruel Celebrant", "Vorstclaw"], theirs=["Soul Warden"], colours="WB").cast("Fumigate")
    assert s.life == (20 + 3 + 2, 18)


@card("Sprite Dragon")
def _():
    s = Scene(hand=["Sprite Dragon", BOLT, "Claustrophobia"], theirs=["Vorstclaw"], colours="UR").cast("Sprite Dragon")
    s.cast(BOLT, "them").cast("Claustrophobia", "Vorstclaw").attack("Sprite Dragon")
    assert s.life[1] == 14


@card("Putrefy")
def _():
    s = Scene(hand=["Putrefy"], theirs=["Bonesplitter", "Vorstclaw", "Glorious Anthem"], colours="BG")
    assert len(s.ways("Putrefy")) == 2 and s.cast("Putrefy", "Vorstclaw").zone("Vorstclaw") == "grave"


@card("Master Biomancer")
def _():
    s = Scene(hand=["Soul Warden", "Raise the Alarm"], mine=["Master Biomancer"]).cast("Soul Warden").cast("Raise the Alarm")
    assert s.size("Soul Warden") == (3, 3) and s.size("Soldier") == (3, 3)


# ---------------------------------------------------------------- no colour
@card("Ornithopter")
def _():
    s = Scene(hand=["Ornithopter"], lands=0).cast("Ornithopter")
    assert s.size("Ornithopter") == (0, 2) and s.has("Ornithopter", "flying")


@card("Pilgrim's Eye")
def _():
    s = Scene(hand=["Pilgrim's Eye"], library=["Forest", "Island"]).cast("Pilgrim's Eye").pick(True, "Island")
    assert s.names("hand") == ["Island"]


@card("Filigree Familiar")
def _():
    s = Scene(hand=["Filigree Familiar", "Village Rites"], colours="B").cast("Filigree Familiar")
    assert s.life[0] == 22 and len(s.cast("Village Rites").names("hand")) == 3


@card("Alloy Myr")
def _():
    s = Scene(hand=["Lightning Helix"], mine=["Alloy Myr"], lands=1, colours="W").cast("Lightning Helix", "them")
    assert s.life == (23, 17)


@card("Vulshok Morningstar")
def _():
    s = Scene(hand=["Vulshok Morningstar"], mine=["Soul Warden"]).cast("Vulshok Morningstar").use("Vulshok Morningstar", "Soul Warden")
    assert s.size("Soul Warden") == (3, 3)


@card("Sylvok Lifestaff")
def _():
    s = Scene(hand=["Doom Blade"], mine=["Sylvok Lifestaff", "Soul Warden"], colours="B").use("Sylvok Lifestaff", "Soul Warden")
    assert s.size("Soul Warden") == (2, 1) and s.cast("Doom Blade", "Soul Warden").life[0] == 23


@card("Walking Ballista")
def _():
    s = Scene(hand=["Walking Ballista"]).cast("Walking Ballista", x=2).use("Walking Ballista", "them", n=0)
    assert s.size("Walking Ballista") == (1, 1) and s.life[1] == 19
    assert s.use("Walking Ballista", n=1).size("Walking Ballista") == (2, 2)


@card("Juggernaut")
def _():
    s = Scene(mine=["Juggernaut"], theirs=["Wall of Omens"]).pass_()
    assert D.check_attack(s.g, ()) and s.attack("Juggernaut").life[1] == 15


@card("Burnished Hart")
def _():
    s = Scene(mine=["Burnished Hart"], library=["Forest", "Island"], lands=3).use("Burnished Hart").pick("Forest", "Island")
    assert s.count("Forest") == 1 and s.count("Island") == 2 and s.obj("Forest").tapped


@card("Myr Battlesphere")
def _():
    s = Scene(hand=["Myr Battlesphere"]).cast("Myr Battlesphere")
    assert s.count("Myr") == 4
    s = Scene(mine=["Myr Battlesphere", "Alloy Myr"]).attack("Myr Battlesphere")
    assert s.pick("1 Myr tapped").life[1] == 20 - 4 - 2


@card("Meteor Golem")
def _():
    s = Scene(hand=["Meteor Golem"], theirs=["Glorious Anthem"]).cast("Meteor Golem")
    assert s.zone("Glorious Anthem") == "grave"


@card("Imperious Perfect")
def _():
    s = Scene(mine=["Imperious Perfect", "Llanowar Elves"], colours="G").use("Imperious Perfect")
    assert s.size("Elf Warrior") == (2, 2) == s.size("Llanowar Elves") and s.size("Imperious Perfect") == (2, 2)


@card("Thrashing Brontodon")
def _():
    s = Scene(mine=["Thrashing Brontodon"], theirs=["Glorious Anthem", "Vorstclaw"], colours="G")
    assert {m[3][0] for m in D.moves(s.g) if m[0] == "act"} == {s.id("Glorious Anthem")}
    s.use("Thrashing Brontodon", "Glorious Anthem")
    assert s.zone("Glorious Anthem") == "grave" == s.zone("Thrashing Brontodon")


@card("Briarhorn")
def _():
    s = Scene(hand=["Briarhorn"], mine=["Soul Warden"], colours="G").cast("Briarhorn").pick("Soul Warden")
    assert s.size("Soul Warden") == (4, 4) and s.count("Briarhorn") == 1
    s = Scene(hand=["Briarhorn"], mine=["Soul Warden"], colours="G", lands=2).cast("Briarhorn", how="evoke").pick("Soul Warden")
    assert s.size("Soul Warden") == (4, 4) and s.zone("Briarhorn") == "grave"


@card("Ravenous Baloth")
def _():
    s = Scene(mine=["Ravenous Baloth", "Soul Warden", "Beast"], colours="G").use("Ravenous Baloth").pick("Beast")
    assert s.life[0] == 24 and s.count("Ravenous Baloth") == 1 and s.count("Beast") == 0


@card("Managorger Hydra")
def _():
    s = Scene(hand=[BOLT, "Llanowar Elves"], mine=["Managorger Hydra"], their_hand=[BOLT], their_lands=0, colours="RG")
    s.cast(BOLT, "them").cast("Llanowar Elves")
    assert s.size("Managorger Hydra") == (3, 3)


@card("Deadbridge Goliath")
def _():
    s = Scene(mine=["Soul Warden"], grave=["Deadbridge Goliath"], colours="G").use("Deadbridge Goliath", "Soul Warden")
    assert s.size("Soul Warden") == (6, 6) and s.zone("Deadbridge Goliath") == "exile"


@card("Epic Confrontation")
def _():
    s = Scene(hand=["Epic Confrontation"], mine=["Imperious Perfect"], theirs=["Steel Leaf Champion"], colours="G")
    s.cast("Epic Confrontation", "Imperious Perfect", "Steel Leaf Champion")
    assert s.zone("Imperious Perfect") == "grave" and s.obj("Steel Leaf Champion").dmg == 3


@card("Lotleth Troll")
def _():
    s = Scene(hand=["Grave Titan", BOLT, BOLT], mine=["Lotleth Troll"], colours="BR").use("Lotleth Troll")
    assert s.size("Lotleth Troll") == (3, 2) and s.zone("Grave Titan") == "grave" and s.names("hand") == [BOLT, BOLT]
    s.use("Lotleth Troll", n=1).cast(BOLT, "Lotleth Troll")
    assert s.zone("Lotleth Troll") == "bf"
    assert s.cast(BOLT, "Lotleth Troll").zone("Lotleth Troll") == "grave"


@card("Dreg Mangler")
def _():
    s = Scene(hand=["Dreg Mangler"], colours="BG").cast("Dreg Mangler").attack("Dreg Mangler")
    assert s.life[1] == 17
    s = Scene(mine=["Soul Warden"], grave=["Dreg Mangler"], colours="BG").use("Dreg Mangler", "Soul Warden")
    assert s.size("Soul Warden") == (4, 4) and s.zone("Dreg Mangler") == "exile"


@card("Shardless Agent")
def _():
    s = Scene(hand=["Shardless Agent"], library=["Island", "Grave Titan", "Baleful Strix"], colours="UG").cast("Shardless Agent").pick("Baleful Strix")
    assert s.count("Baleful Strix") == 1 == s.count("Shardless Agent")


@card("Hypnotic Specter")
def _():
    s = Scene(mine=["Hypnotic Specter"], their_hand=["Island", BOLT], colours="B").attack("Hypnotic Specter").end()
    assert s.life[1] == 18 and len(s.names("grave", 1)) == 1 and len(s.names("hand", 1)) == 2


@card("Cemetery Reaper")
def _():
    s = Scene(mine=["Cemetery Reaper"], grave=[BOLT], their_grave=["Vorstclaw"], colours="B").use("Cemetery Reaper", "Vorstclaw")
    assert s.zone("Vorstclaw") == "exile" and s.size("Zombie") == (3, 3) and s.size("Cemetery Reaper") == (2, 2)


@card("Gatekeeper of Malakir")
def _():
    s = Scene(hand=["Gatekeeper of Malakir"], theirs=["Vorstclaw", "Soul Warden"], colours="B").cast("Gatekeeper of Malakir", kick=True)
    s.pick("them")
    assert s.g.ask.seat == 1, "they choose which"
    D.apply(s.g, ("pick", s.id("Soul Warden")))
    assert s.zone("Soul Warden") == "grave" and s.zone("Vorstclaw") == "bf"
    s = Scene(hand=["Gatekeeper of Malakir"], theirs=["Soul Warden"], colours="B").cast("Gatekeeper of Malakir")
    assert s.zone("Soul Warden") == "bf" and s.count("Gatekeeper of Malakir") == 1


@card("Night's Whisper")
def _():
    s = Scene(hand=["Night's Whisper"], colours="B").cast("Night's Whisper")
    assert len(s.names("hand")) == 2 and s.life == (18, 20)


@card("Jarad, Golgari Lich Lord")
def _():
    s = Scene(mine=["Jarad, Golgari Lich Lord", "Vorstclaw"], grave=["Soul Warden", BOLT], colours="BG")
    assert s.size("Jarad, Golgari Lich Lord") == (3, 3)
    assert s.use("Jarad, Golgari Lich Lord").life[1] == 13 and s.size("Jarad, Golgari Lich Lord") == (4, 4)
    s = Scene(grave=["Jarad, Golgari Lich Lord"], colours="BG", lands=4).use("Jarad, Golgari Lich Lord", n=1)
    assert s.names("hand") == ["Jarad, Golgari Lich Lord"] and s.count("Swamp") == 1 == s.count("Forest")


@card("Ghor-Clan Rampager")
def _():
    s = Scene(hand=["Ghor-Clan Rampager"], mine=["Soul Warden"], theirs=["Wall of Omens"], colours="RG")
    s.attack("Soul Warden").block(("Wall of Omens", "Soul Warden")).use("Ghor-Clan Rampager", "Soul Warden")
    s.pass_()
    assert s.life[1] == 19 and s.zone("Wall of Omens") == "grave" == s.zone("Ghor-Clan Rampager")


@card("Falkenrath Aristocrat")
def _():
    s = Scene(hand=["Falkenrath Aristocrat", BOLT], mine=["Soul Warden", "Ornithopter"], colours="BR").cast("Falkenrath Aristocrat")
    s.use("Falkenrath Aristocrat").pick("Soul Warden")
    assert s.size("Falkenrath Aristocrat") == (5, 2)
    s.use("Falkenrath Aristocrat").pick("Ornithopter").cast(BOLT, "Falkenrath Aristocrat")
    assert s.size("Falkenrath Aristocrat") == (5, 2)
    assert s.attack("Falkenrath Aristocrat").end().life[1] == 15


@card("Boros Charm")
def _():
    s = Scene(hand=["Boros Charm"] * 3, mine=["Soul Warden"], theirs=["Penumbra Spider"], colours="WR").cast("Boros Charm", "them")
    assert s.life[1] == 16
    s.cast("Boros Charm", mode=1).cast("Boros Charm", "Soul Warden", mode=2)
    assert s.has("Soul Warden", "indestructible") and s.has("Soul Warden", "double strike") and not s.has("Penumbra Spider", "indestructible")
