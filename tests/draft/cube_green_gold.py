"""Green, two-colour and colourless cards of the cube, each played once."""
from src.engine import draft_core as D
from tests.draft.checks import card
from tests.draft.scene import Scene


@card("Llanowar Elves")
def _():
    assert Scene(hand=["Elvish Visionary"], mine=["Llanowar Elves"], lands=1, colours="G").cast("Elvish Visionary").count("Elvish Visionary")


@card("Experiment One")
def _():
    s = Scene(hand=["Doom Blade", "Elvish Visionary"], mine=["Experiment One+2"], colours="BG").use("Experiment One")
    s.cast("Doom Blade", "Experiment One")
    assert s.zone("Experiment One") == "bf" and s.obj("Experiment One").tapped and s.size("Experiment One") == (1, 1)


@card("Sakura-Tribe Elder")
def _():
    s = Scene(mine=["Sakura-Tribe Elder"], library=["Forest"], lands=2, colours="G").use("Sakura-Tribe Elder").pick("Forest")
    assert s.count("Forest") == 3 and s.zone("Sakura-Tribe Elder") == "grave"


@card("Satyr Wayfinder")
def _():
    s = Scene(hand=["Satyr Wayfinder"], library=["Island", "Opt", "Grave Titan", "Soul Warden"], colours="G")
    s.cast("Satyr Wayfinder").pick("Island")
    assert s.names("hand") == ["Island"] and len(s.names("grave")) == 3


@card("Elvish Visionary")
def _():
    assert Scene(hand=["Elvish Visionary"], colours="G").cast("Elvish Visionary").names("hand") == ["Plains"]


@card("Scavenging Ooze")
def _():
    s = Scene(mine=["Scavenging Ooze"], their_grave=["Grave Titan", "Opt"], colours="G").use("Scavenging Ooze", "Grave Titan")
    assert s.size("Scavenging Ooze") == (3, 3) and s.life[0] == 21 and s.zone("Grave Titan") == "exile"
    s.use("Scavenging Ooze", "Opt")
    assert s.size("Scavenging Ooze") == (3, 3)


@card("Strangleroot Geist")
def _():
    s = Scene(hand=["Doom Blade", "Doom Blade"], mine=["Strangleroot Geist"], colours="B").cast("Doom Blade", "Strangleroot Geist")
    assert s.size("Strangleroot Geist") == (3, 2)
    assert s.cast("Doom Blade", "Strangleroot Geist").zone("Strangleroot Geist") == "grave"


@card("Eternal Witness")
def _():
    s = Scene(hand=["Eternal Witness"], grave=["Opt", "Island"], colours="G").cast("Eternal Witness").pick("Opt")
    assert s.names("hand") == ["Opt"]


@card("Reclamation Sage")
def _():
    s = Scene(hand=["Reclamation Sage"], theirs=["Glorious Anthem", "Steel Leaf Champion"], colours="G").cast("Reclamation Sage")
    assert s.pick("Glorious Anthem").zone("Glorious Anthem") == "grave"


@card("Rishkar, Peema Renegade")
def _():
    s = Scene(hand=["Rishkar, Peema Renegade", "Steel Leaf Champion"], mine=["Soul Warden"], lands=3, colours="G")
    s.cast("Rishkar, Peema Renegade").pick("Rishkar, Peema Renegade", "Soul Warden")
    assert s.size("Rishkar, Peema Renegade") == (3, 3) and s.size("Soul Warden") == (2, 2)
    assert D.can_pay(s.g, 0, D.Cost.parse("{G}")) and not D.can_pay(s.g, 0, D.Cost.parse("{G}{G}"))   # Rishkar is new


@card("Splinterfright")
def _():
    s = Scene(mine=["Splinterfright"], grave=["Soul Warden", "Opt", "Grave Titan"])
    assert s.size("Splinterfright") == (2, 2)
    n = len(s.names("lib"))
    s.end().end()
    assert len(s.names("lib")) == n - 3      # two milled and one drawn


@card("Steel Leaf Champion")
def _():
    s = Scene(mine=["Steel Leaf Champion"], theirs=["Mogg Fanatic", "Penumbra Spider"]).attack("Steel Leaf Champion")
    assert s.life[1] == 15


@card("Penumbra Spider")
def _():
    s = Scene(hand=["Terminate"], mine=["Penumbra Spider"], colours="BR").cast("Terminate", "Penumbra Spider")
    assert s.size("Spider") == (2, 4) and s.has("Spider", "reach")


@card("Briarpack Alpha")
def _():
    s = Scene(hand=["Briarpack Alpha"], mine=["Soul Warden"], colours="G").cast("Briarpack Alpha").pick("Soul Warden")
    assert s.size("Soul Warden") == (3, 3)


@card("Armorcraft Judge")
def _():
    s = Scene(hand=["Armorcraft Judge"], mine=["Soul Warden+1", "Pteramander+4", "Llanowar Elves"], colours="G").cast("Armorcraft Judge")
    assert len(s.names("hand")) == 2


@card("Kessig Cagebreakers")
def _():
    s = Scene(mine=["Kessig Cagebreakers"], grave=["Soul Warden", "Grave Titan", "Opt"]).attack("Kessig Cagebreakers")
    assert s.count("Wolf") == 2 and s.life[1] == 13


@card("Thragtusk")
def _():
    s = Scene(hand=["Thragtusk", "Essence Flux"], colours="GU").cast("Thragtusk").cast("Essence Flux", "Thragtusk")
    assert s.life[0] == 30 and s.count("Beast") == 1 and s.count("Thragtusk") == 1


@card("Verdurous Gearhulk")
def _():
    s = Scene(hand=["Verdurous Gearhulk"], mine=["Soul Warden"], colours="G").cast("Verdurous Gearhulk")
    s.pick("Soul Warden", "Soul Warden", "Verdurous Gearhulk", "Soul Warden")
    assert s.size("Soul Warden") == (4, 4) and s.size("Verdurous Gearhulk") == (5, 5)


@card("Rancor")
def _():
    s = Scene(hand=["Rancor", "Doom Blade"], mine=["Soul Warden"], colours="GB").cast("Rancor", "Soul Warden")
    assert s.size("Soul Warden") == (3, 1) and s.has("Soul Warden", "trample")
    assert s.cast("Doom Blade", "Soul Warden").names("hand") == ["Rancor"]


@card("Prey Upon")
def _():
    s = Scene(hand=["Prey Upon"], mine=["Steel Leaf Champion"], theirs=["Penumbra Spider"], colours="G")
    s.cast("Prey Upon", "Steel Leaf Champion", "Penumbra Spider")
    assert s.zone("Penumbra Spider") == "grave" and s.obj("Steel Leaf Champion").dmg == 2


@card("Ram Through")
def _():
    s = Scene(hand=["Ram Through"], mine=["Charging Monstrosaur"], theirs=["Llanowar Elves"], colours="G")
    s.cast("Ram Through", "Charging Monstrosaur", "Llanowar Elves")
    assert s.zone("Llanowar Elves") == "grave" and s.life[1] == 16 and not s.obj("Charging Monstrosaur").dmg


@card("Blossoming Defense")
def _():
    s = Scene(hand=["Blossoming Defense"], mine=["Soul Warden"], colours="G").cast("Blossoming Defense", "Soul Warden")
    assert s.size("Soul Warden") == (3, 3) and s.has("Soul Warden", "hexproof")


@card("Travel Preparations")
def _():
    s = Scene(hand=["Travel Preparations"], mine=["Soul Warden", "Llanowar Elves"], colours="GW")
    s.cast("Travel Preparations", "Soul Warden", "Llanowar Elves").cast("Travel Preparations", "Soul Warden", None, how="flashback")
    assert s.size("Soul Warden") == (3, 3) and s.size("Llanowar Elves") == (2, 2)


@card("Cultivate")
def _():
    s = Scene(hand=["Cultivate"], library=["Forest", "Island"], colours="G", lands=3).cast("Cultivate").pick("Forest", "Island")
    assert s.count("Forest") == 4 and s.names("hand") == ["Island"]


@card("Overrun")
def _():
    s = Scene(hand=["Overrun"], mine=["Soul Warden", "Llanowar Elves"], colours="G").cast("Overrun")
    assert s.attack("Soul Warden", "Llanowar Elves").life[1] == 12


@card("Garruk's Uprising")
def _():
    s = Scene(hand=["Garruk's Uprising", "Steel Leaf Champion", "Elvish Visionary"], mine=["Steel Leaf Champion"], colours="G")
    s.cast("Garruk's Uprising")
    assert s.names("hand").count("Plains") == 1 and s.has("Steel Leaf Champion", "trample")
    s.cast("Steel Leaf Champion")
    assert s.names("hand").count("Plains") == 2


@card("Hardened Scales")
def _():
    s = Scene(hand=["Rhizome Lurcher"], mine=["Hardened Scales"], grave=["Soul Warden"], colours="BG").cast("Rhizome Lurcher")
    assert s.size("Rhizome Lurcher") == (4, 4)


@card("Call of the Herd")
def _():
    s = Scene(hand=["Call of the Herd"], colours="G").cast("Call of the Herd").cast("Call of the Herd", how="flashback")
    assert s.count("Elephant") == 2 and s.zone("Call of the Herd") == "exile"


@card("Soulherder")
def _():
    s = Scene(mine=["Soulherder", "Thraben Inspector"]).pass_()
    while s.ask.kind != "target":
        s.do(("attack", ())) if s.ask.kind == "attack" else s.pass_()
    s.pick("Thraben Inspector")
    assert s.size("Soulherder") == (2, 2) and s.count("Clue") == 1


@card("Cloudblazer")
def _():
    s = Scene(hand=["Cloudblazer"]).cast("Cloudblazer")
    assert s.life[0] == 22 and len(s.names("hand")) == 2


@card("Brago, King Eternal")
def _():
    s = Scene(mine=["Brago, King Eternal", "Thraben Inspector", "Elvish Visionary"]).attack("Brago, King Eternal")
    s.pick("Thraben Inspector", "Elvish Visionary").pick(None)
    assert s.life[1] == 18 and s.count("Clue") == 1 and len(s.names("hand")) == 1


@card("Ingenious Infiltrator")
def _():
    s = Scene(hand=["Ingenious Infiltrator"], mine=["Changeling Outcast"], colours="UB").attack("Changeling Outcast")
    s.use("Ingenious Infiltrator", "Changeling Outcast")
    assert s.life[1] == 18 and s.names("hand") == ["Changeling Outcast", "Plains"]


@card("Baleful Strix")
def _():
    s = Scene(hand=["Baleful Strix"], colours="UB").cast("Baleful Strix")
    assert s.names("hand") == ["Plains"] and s.has("Baleful Strix", "deathtouch")


@card("Fallen Shinobi")
def _():
    s = Scene(mine=["Fallen Shinobi"], colours="UB", lands=0)
    top = s.g.lib[1][0]
    s.g.obj[top] = D.Obj(top, D.card_named("Grave Titan"), 1, "lib")
    s.attack("Fallen Shinobi").cast("Grave Titan", how="free")
    assert s.life[1] == 15 and s.count("Zombie") == 2 and s.count("Grave Titan") == 1
    assert any(m[0] == "land" for m in D.moves(s.g))


@card("Mayhem Devil")
def _():
    s = Scene(mine=["Mayhem Devil", "Clue"]).use("Clue").pick("them")
    assert s.life[1] == 19


@card("Judith, the Scourge Diva")
def _():
    s = Scene(mine=["Judith, the Scourge Diva", "Mogg Fanatic"], theirs=["Llanowar Elves"])
    assert s.size("Mogg Fanatic") == (2, 1) and s.size("Judith, the Scourge Diva") == (2, 2)
    s.use("Mogg Fanatic", "them").pick("Llanowar Elves")
    assert s.zone("Llanowar Elves") == "grave" and s.life[1] == 19


@card("Terminate")
def _():
    s = Scene(hand=["Terminate"], theirs=["Experiment One+2"], colours="BR").cast("Terminate", "Experiment One")
    if s.ask.kind == "respond":
        s.use("Experiment One")
    assert s.zone("Experiment One") == "grave"


@card("Leafkin Avenger")
def _():
    s = Scene(hand=["Charging Monstrosaur"], mine=["Leafkin Avenger", "Steel Leaf Champion"], lands=3, colours="R")
    s.do(("mana", s.id("Leafkin Avenger"), 0))
    assert s.g.pool[0] == "GG"
    assert s.cast("Charging Monstrosaur").count("Charging Monstrosaur") == 1
    assert Scene(mine=["Leafkin Avenger"], colours="R").use("Leafkin Avenger", "them", n=1).life[1] == 16


@card("Bloodbraid Elf")
def _():
    s = Scene(hand=["Bloodbraid Elf"], library=["Island", "Grave Titan", "Hordeling Outburst"], colours="RG").cast("Bloodbraid Elf")
    s.pick("Hordeling Outburst")
    assert s.count("Goblin") == 3 and s.count("Bloodbraid Elf") == 1 and set(s.names("lib")[-2:]) == {"Island", "Grave Titan"}


@card("Rhythm of the Wild")
def _():
    s = Scene(hand=["Soul Warden", "Llanowar Elves"], mine=["Rhythm of the Wild"], colours="GW").cast("Soul Warden").pick("counter")
    assert s.size("Soul Warden") == (2, 2)
    s.cast("Llanowar Elves").pick("haste")
    assert s.has("Llanowar Elves", "haste")


@card("Good-Fortune Unicorn")
def _():
    s = Scene(hand=["Raise the Alarm"], mine=["Good-Fortune Unicorn"]).cast("Raise the Alarm")
    assert s.size("Soldier") == (2, 2) and s.size("Soldier#2") == (2, 2) and s.size("Good-Fortune Unicorn") == (2, 2)


@card("Selesnya Charm")
def _():
    s = Scene(hand=["Selesnya Charm"] * 3, mine=["Soul Warden"], theirs=["Steel Leaf Champion", "Penumbra Spider"], colours="GW")
    s.cast("Selesnya Charm", "Soul Warden").cast("Selesnya Charm", "Steel Leaf Champion", mode=1).cast("Selesnya Charm", mode=2)
    assert s.size("Soul Warden") == (3, 3) and s.zone("Steel Leaf Champion") == "exile" and s.has("Knight", "vigilance")


@card("Armadillo Cloak")
def _():
    s = Scene(hand=["Armadillo Cloak"], mine=["Soul Warden"], colours="GW").cast("Armadillo Cloak", "Soul Warden").attack("Soul Warden")
    assert s.life == (23, 17)


@card("Indulging Patrician")
def _():
    s = Scene(hand=["Lightning Helix"], mine=["Indulging Patrician"], colours="RW").cast("Lightning Helix", "them").end()
    assert s.life[1] == 14


@card("Mortify")
def _():
    s = Scene(hand=["Mortify"], theirs=["Glorious Anthem"], colours="WB").cast("Mortify", "Glorious Anthem")
    assert s.zone("Glorious Anthem") == "grave"


@card("Ayli, Eternal Pilgrim")
def _():
    s = Scene(mine=["Ayli, Eternal Pilgrim", "Steel Leaf Champion", "Soul Warden"], theirs=["Grave Titan"], colours="WB", life=26)
    s.use("Ayli, Eternal Pilgrim").pick("Steel Leaf Champion")
    assert s.life[0] == 30
    s.use("Ayli, Eternal Pilgrim", "Grave Titan", n=1)
    assert s.zone("Grave Titan") == "exile"


@card("Crackling Drake")
def _():
    s = Scene(hand=["Crackling Drake"], grave=["Opt", "Fling", "Island"], colours="UR").cast("Crackling Drake")
    assert s.size("Crackling Drake") == (2, 4) and s.names("hand") == ["Plains"]


@card("Balmor, Battlemage Captain")
def _():
    s = Scene(hand=["Raise the Alarm"], mine=["Balmor, Battlemage Captain", "Soul Warden"]).cast("Raise the Alarm")
    assert s.size("Balmor, Battlemage Captain") == (2, 3) and s.has("Soul Warden", "trample")


@card("Electrolyze")
def _():
    s = Scene(hand=["Electrolyze"], theirs=["Llanowar Elves", "Mogg Fanatic"], colours="UR")
    s.cast("Electrolyze", "Llanowar Elves", "Mogg Fanatic", mode=1)
    if s.ask.kind == "respond":
        s.pass_()
    assert s.zone("Llanowar Elves") == "grave" == s.zone("Mogg Fanatic") and s.names("hand") == ["Plains"]


@card("Rhizome Lurcher")
def _():
    s = Scene(hand=["Rhizome Lurcher"], grave=["Soul Warden", "Grave Titan", "Opt"], colours="BG").cast("Rhizome Lurcher")
    assert s.size("Rhizome Lurcher") == (4, 4)


@card("Grisly Salvage")
def _():
    s = Scene(hand=["Grisly Salvage"], library=["Island", "Opt", "Grave Titan", "Soul Warden", "Fling"], colours="BG")
    s.cast("Grisly Salvage").pick("Grave Titan")
    assert s.names("hand") == ["Grave Titan"] and len(s.names("grave")) == 5


@card("Izoni, Thousand-Eyed")
def _():
    s = Scene(hand=["Izoni, Thousand-Eyed"], grave=["Soul Warden", "Grave Titan"], colours="BG").cast("Izoni, Thousand-Eyed")
    assert s.count("Insect") == 2
    s.use("Izoni, Thousand-Eyed").pick("Insect")
    assert s.life[0] == 21 and s.names("hand") == ["Plains"]


@card("Heroic Reinforcements")
def _():
    s = Scene(hand=["Heroic Reinforcements"], mine=["Soul Warden"], colours="RW").cast("Heroic Reinforcements")
    assert s.attack("Soul Warden", "Soldier", "Soldier#2").life[1] == 14


@card("Lightning Helix")
def _():
    assert Scene(hand=["Lightning Helix"], colours="RW").cast("Lightning Helix", "them").life == (23, 17)


@card("Figure of Destiny")
def _():
    s = Scene(mine=["Figure of Destiny"], colours="RW", lands=10).use("Figure of Destiny")
    assert s.size("Figure of Destiny") == (2, 2)
    s.use("Figure of Destiny", n=1)
    assert s.size("Figure of Destiny") == (4, 4)
    s.use("Figure of Destiny", n=2)
    assert s.size("Figure of Destiny") == (8, 8) and s.has("Figure of Destiny", "flying")


@card("Shambleshark")
def _():
    s = Scene(hand=["Man-o'-War"], mine=["Shambleshark"], theirs=["Llanowar Elves"], colours="UG").cast("Man-o'-War").pick("Llanowar Elves")
    assert s.size("Shambleshark") == (3, 2)


@card("Fathom Mage")
def _():
    s = Scene(hand=["Travel Preparations"], mine=["Fathom Mage"], colours="G").cast("Travel Preparations", "Fathom Mage", None).pick(True)
    assert s.size("Fathom Mage") == (2, 2) and s.names("hand") == ["Plains"]


@card("Zegana, Utopian Speaker")
def _():
    s = Scene(hand=["Zegana, Utopian Speaker"], mine=["Soul Warden+1"], colours="UG", lands=10).cast("Zegana, Utopian Speaker")
    assert s.names("hand") == ["Plains"] and s.has("Soul Warden", "trample") and not s.has("Zegana, Utopian Speaker", "trample")
    s.use("Zegana, Utopian Speaker")
    assert s.size("Zegana, Utopian Speaker") == (8, 8)


@card("Bonesplitter")
def _():
    s = Scene(hand=["Bonesplitter"], mine=["Soul Warden", "Llanowar Elves"]).cast("Bonesplitter").use("Bonesplitter", "Soul Warden")
    assert s.size("Soul Warden") == (3, 1)
    s.use("Bonesplitter", "Llanowar Elves")
    assert s.size("Soul Warden") == (1, 1) and s.size("Llanowar Elves") == (3, 1)


@card("Skullclamp")
def _():
    s = Scene(mine=["Skullclamp", "Soul Warden"]).use("Skullclamp", "Soul Warden")
    assert s.zone("Soul Warden") == "grave" and len(s.names("hand")) == 2 and s.obj("Skullclamp").att is None


@card("Loxodon Warhammer")
def _():
    s = Scene(mine=["Loxodon Warhammer", "Soul Warden"], theirs=["Llanowar Elves"]).use("Loxodon Warhammer", "Soul Warden")
    s.attack("Soul Warden").block(("Llanowar Elves", "Soul Warden"))
    assert s.life == (24, 17)


@card("Mind Stone")
def _():
    s = Scene(mine=["Mind Stone"], hand=["Cloudblazer"], lands=4).cast("Cloudblazer")
    assert s.obj("Mind Stone").tapped
    assert Scene(mine=["Mind Stone"]).use("Mind Stone").names("hand") == ["Plains"]


@card("Bottle Gnomes")
def _():
    s = Scene(mine=["Bottle Gnomes"]).use("Bottle Gnomes")
    assert s.life[0] == 23 and s.zone("Bottle Gnomes") == "grave"


@card("Perilous Myr")
def _():
    s = Scene(hand=["Doom Blade"], mine=["Perilous Myr"], colours="B").cast("Doom Blade", "Perilous Myr").pick("them")
    assert s.life[1] == 18


@card("Solemn Simulacrum")
def _():
    s = Scene(hand=["Solemn Simulacrum", "Doom Blade"], library=["Swamp"], colours="B").cast("Solemn Simulacrum").pick(True, "Swamp")
    assert s.count("Swamp") == 9
    assert s.cast("Doom Blade", "Solemn Simulacrum").pick(True).names("hand") == ["Plains"]


@card("Hangarback Walker")
def _():
    s = Scene(hand=["Hangarback Walker", "Doom Blade"], colours="B").cast("Hangarback Walker", x=3)
    assert s.size("Hangarback Walker") == (3, 3)
    assert s.cast("Doom Blade", "Hangarback Walker").count("Thopter") == 3


@card("Triskelion")
def _():
    s = Scene(hand=["Triskelion"]).cast("Triskelion").use("Triskelion", "them").use("Triskelion", "them")
    assert s.life[1] == 18 and s.size("Triskelion") == (2, 2)


@card("Smuggler's Copter")
def _():
    s = Scene(mine=["Smuggler's Copter", "Soul Warden"], hand=["Opt"]).use("Smuggler's Copter")
    assert s.obj("Soul Warden").tapped
    s.attack("Smuggler's Copter").pick(True, "Opt")
    assert s.life[1] == 17 and s.names("hand") == ["Plains"]
