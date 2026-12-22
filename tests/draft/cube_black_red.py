"""Black and red cards of the cube, each played once."""
from tests.draft.checks import card
from tests.draft.scene import Scene


@card("Carrion Feeder")
def _():
    s = Scene(mine=["Carrion Feeder", "Mogg Fanatic"]).use("Carrion Feeder").pick("Mogg Fanatic")
    assert s.size("Carrion Feeder") == (2, 2) and s.zone("Mogg Fanatic") == "grave" and s.has("Carrion Feeder", "cannot block")


@card("Changeling Outcast")
def _():
    s = Scene(mine=["Changeling Outcast", "Ingenious Infiltrator"], theirs=["Penumbra Spider"]).attack("Changeling Outcast")
    assert s.life[1] == 19 and s.names("hand") == ["Plains"]      # it is a Ninja too


@card("Blood Artist")
def _():
    s = Scene(hand=["Doom Blade"], mine=["Blood Artist"], theirs=["Penumbra Spider", "Llanowar Elves"], colours="B")
    s.cast("Doom Blade", "Penumbra Spider").pick("them")
    assert s.life == (21, 19)


@card("Shambling Ghast")
def _():
    s = Scene(mine=["Shambling Ghast", "Carrion Feeder"], theirs=["Llanowar Elves"]).use("Carrion Feeder").pick("Shambling Ghast")
    assert s.pick("Llanowar Elves").zone("Llanowar Elves") == "grave"
    s = Scene(mine=["Shambling Ghast", "Carrion Feeder"], theirs=["Llanowar Elves"]).use("Carrion Feeder").pick("Shambling Ghast")
    assert s.pick(None).count("Treasure") == 1


@card("Reassembling Skeleton")
def _():
    s = Scene(grave=["Reassembling Skeleton"], colours="B").use("Reassembling Skeleton")
    assert s.zone("Reassembling Skeleton") == "bf" and s.obj("Reassembling Skeleton").tapped


@card("Vampire Nighthawk")
def _():
    s = Scene(mine=["Vampire Nighthawk"], theirs=["Penumbra Spider"]).attack("Vampire Nighthawk")
    s.block(("Penumbra Spider", "Vampire Nighthawk"))
    assert s.zone("Penumbra Spider") == "grave" and s.life == (22, 20) and s.obj("Vampire Nighthawk").dmg == 2


@card("Marauding Blight-Priest")
def _():
    s = Scene(hand=["Thragtusk"], mine=["Marauding Blight-Priest"], colours="G").cast("Thragtusk")
    assert s.life == (25, 19)


@card("Gorging Vulture")
def _():
    s = Scene(hand=["Gorging Vulture"], library=["Opt", "Soul Warden", "Mogg Fanatic", "Island"], colours="B").cast("Gorging Vulture")
    assert len(s.names("grave")) == 4 and s.life[0] == 22


@card("Midnight Reaper")
def _():
    s = Scene(mine=["Midnight Reaper", "Mogg Fanatic", "Carrion Feeder"]).use("Carrion Feeder").pick("Mogg Fanatic")
    assert s.life[0] == 19 and s.names("hand") == ["Plains"]


@card("Phyrexian Rager")
def _():
    s = Scene(hand=["Phyrexian Rager"], colours="B").cast("Phyrexian Rager")
    assert s.life[0] == 19 and s.names("hand") == ["Plains"]


@card("Gravedigger")
def _():
    s = Scene(hand=["Gravedigger"], grave=["Grave Titan", "Opt"], colours="B").cast("Gravedigger").pick("Grave Titan")
    assert s.names("hand") == ["Grave Titan"]


@card("Ravenous Chupacabra")
def _():
    s = Scene(hand=["Ravenous Chupacabra"], mine=["Soul Warden"], theirs=["Grave Titan"], colours="B").cast("Ravenous Chupacabra")
    assert s.zone("Grave Titan") == "grave"


@card("Disciple of Bolas")
def _():
    s = Scene(hand=["Disciple of Bolas"], mine=["Steel Leaf Champion", "Soul Warden"], colours="B").cast("Disciple of Bolas")
    s.pick("Steel Leaf Champion")
    assert len(s.names("hand")) == 5 and s.life[0] == 26      # 5, and 1 from Soul Warden


@card("Gray Merchant of Asphodel")
def _():
    s = Scene(hand=["Gray Merchant of Asphodel"], mine=["Vampire Nighthawk"], colours="B").cast("Gray Merchant of Asphodel")
    assert s.life == (24, 16)


@card("Okiba-Gang Shinobi")
def _():
    s = Scene(hand=["Okiba-Gang Shinobi"], mine=["Changeling Outcast"], their_hand=["Opt", "Mogg Fanatic", "Island"],
              colours="B").attack("Changeling Outcast").use("Okiba-Gang Shinobi", "Changeling Outcast")
    assert s.ask.seat == 1
    s.pick("Opt", "Island")
    assert s.names("hand", 1) == ["Mogg Fanatic"] and s.names("hand") == ["Changeling Outcast"]


@card("Throat Slitter")
def _():
    s = Scene(hand=["Throat Slitter"], mine=["Changeling Outcast"], theirs=["Steel Leaf Champion", "Blood Artist"], colours="B")
    s.attack("Changeling Outcast").use("Throat Slitter", "Changeling Outcast")
    if s.ask.kind == "target":
        s.pick("them")
    assert s.zone("Steel Leaf Champion") == "grave" and s.life[1] <= 18


@card("Gurmag Angler")
def _():
    s = Scene(hand=["Gurmag Angler"], grave=["Opt", "Soul Warden", "Think Twice", "Island"], lands=4, colours="B")
    s.cast("Gurmag Angler").pick("Opt", "Island", "Think Twice").pick(None)
    assert s.size("Gurmag Angler") == (5, 5) and s.names("grave") == ["Soul Warden"]


@card("Grave Titan")
def _():
    s = Scene(hand=["Grave Titan"], colours="B").cast("Grave Titan")
    assert s.count("Zombie") == 2 and s.size("Zombie") == (2, 2)
    assert Scene(mine=["Grave Titan"]).attack("Grave Titan").count("Zombie") == 2


@card("Fatal Push")
def _():
    s = Scene(hand=["Fatal Push"], mine=["Mogg Fanatic"], theirs=["Ajani's Pridemate", "Ravenous Chupacabra"], colours="B")
    assert len(s.ways("Fatal Push")) == 2
    s.use("Mogg Fanatic", "them").cast("Fatal Push", "Ravenous Chupacabra")
    assert s.zone("Ravenous Chupacabra") == "grave"


@card("Tragic Slip")
def _():
    s = Scene(hand=["Tragic Slip"], theirs=["Grave Titan"], colours="B").cast("Tragic Slip", "Grave Titan")
    assert s.size("Grave Titan") == (5, 5)
    s = Scene(hand=["Tragic Slip"], mine=["Mogg Fanatic"], theirs=["Grave Titan"], colours="B").use("Mogg Fanatic", "them")
    assert s.cast("Tragic Slip", "Grave Titan").zone("Grave Titan") == "grave"


@card("Village Rites")
def _():
    s = Scene(hand=["Village Rites"], mine=["Mogg Fanatic", "Soul Warden"], colours="B").cast("Village Rites").pick("Mogg Fanatic")
    assert len(s.names("hand")) == 2 and s.zone("Mogg Fanatic") == "grave"
    assert not Scene(hand=["Village Rites"], colours="B").ways("Village Rites")


@card("Dead Weight")
def _():
    s = Scene(hand=["Dead Weight"], theirs=["Penumbra Spider"], colours="B").cast("Dead Weight", "Penumbra Spider")
    assert s.size("Penumbra Spider") == (0, 2)


@card("Doom Blade")
def _():
    s = Scene(hand=["Doom Blade"], theirs=["Grave Titan", "Steel Leaf Champion"], colours="B")
    assert len(s.ways("Doom Blade")) == 1
    assert s.cast("Doom Blade", "Steel Leaf Champion").zone("Steel Leaf Champion") == "grave"


@card("Vicious Offering")
def _():
    s = Scene(hand=["Vicious Offering"], mine=["Mogg Fanatic"], theirs=["Phantasmal Dragon", "Gurmag Angler"], colours="B")
    s.cast("Vicious Offering", "Gurmag Angler", kick=True)
    assert s.zone("Gurmag Angler") == "grave" and s.zone("Mogg Fanatic") == "grave"
    s = Scene(hand=["Vicious Offering"], theirs=["Gurmag Angler"], colours="B").cast("Vicious Offering", "Gurmag Angler")
    assert s.size("Gurmag Angler") == (3, 3)


@card("Unearth")
def _():
    s = Scene(hand=["Unearth"], grave=["Phyrexian Rager", "Grave Titan"], colours="B").cast("Unearth", "Phyrexian Rager")
    assert s.zone("Phyrexian Rager") == "bf" and s.life[0] == 19
    s = Scene(hand=["Unearth"], colours="B").use("Unearth")
    assert s.names("hand") == ["Plains"] and s.names("grave") == ["Unearth"]


@card("Read the Bones")
def _():
    s = Scene(hand=["Read the Bones"], library=["Island", "Swamp", "Forest", "Mountain"], colours="B").cast("Read the Bones")
    s.pick("bottom", "bottom")
    assert s.names("hand") == ["Forest", "Mountain"] and s.life[0] == 18


@card("Victimize")
def _():
    s = Scene(hand=["Victimize"], mine=["Mogg Fanatic"], grave=["Grave Titan", "Steel Leaf Champion"], colours="B")
    s.cast("Victimize", "Grave Titan", "Steel Leaf Champion")
    assert s.zone("Grave Titan") == "bf" and s.obj("Steel Leaf Champion").tapped and s.zone("Mogg Fanatic") == "grave"


@card("Vraska's Contempt")
def _():
    s = Scene(hand=["Vraska's Contempt"], theirs=["Grave Titan"], colours="B").cast("Vraska's Contempt", "Grave Titan")
    assert s.zone("Grave Titan") == "exile" and s.life == (22, 20)


@card("Monastery Swiftspear")
def _():
    s = Scene(hand=["Monastery Swiftspear", "Opt"], colours="RU").cast("Monastery Swiftspear").cast("Opt").pick("top")
    assert s.attack("Monastery Swiftspear").life[1] == 18


@card("Mogg Fanatic")
def _():
    s = Scene(mine=["Mogg Fanatic"], theirs=["Llanowar Elves"]).use("Mogg Fanatic", "Llanowar Elves")
    assert s.zone("Llanowar Elves") == "grave" and s.zone("Mogg Fanatic") == "grave"


@card("Goblin Bushwhacker")
def _():
    s = Scene(hand=["Goblin Bushwhacker"], mine=["Soul Warden"], colours="R").cast("Goblin Bushwhacker", kick=True)
    assert s.attack("Goblin Bushwhacker", "Soul Warden").life[1] == 16
    assert Scene(hand=["Goblin Bushwhacker"], colours="R").cast("Goblin Bushwhacker").size("Goblin Bushwhacker") == (1, 1)


@card("Young Pyromancer")
def _():
    s = Scene(hand=["Raise the Alarm"], mine=["Young Pyromancer"]).cast("Raise the Alarm")
    assert s.count("Elemental") == 1


@card("Electrostatic Infantry")
def _():
    s = Scene(hand=["Raise the Alarm"], mine=["Electrostatic Infantry"]).cast("Raise the Alarm")
    assert s.size("Electrostatic Infantry") == (2, 3) and s.has("Electrostatic Infantry", "trample")


@card("Kari Zev, Skyship Raider")
def _():
    s = Scene(mine=["Kari Zev, Skyship Raider"]).attack("Kari Zev, Skyship Raider")
    assert s.life[1] == 17 and s.count("Ragavan") == 0


@card("Bloodrage Brawler")
def _():
    s = Scene(hand=["Bloodrage Brawler", "Opt", "Island"], colours="R").cast("Bloodrage Brawler").pick("Island")
    assert s.names("hand") == ["Opt"] and s.size("Bloodrage Brawler") == (4, 3)


@card("Viashino Pyromancer")
def _():
    assert Scene(hand=["Viashino Pyromancer"], colours="R").cast("Viashino Pyromancer").pick("them").life[1] == 18


@card("Legion Warboss")
def _():
    s = Scene(mine=["Legion Warboss"]).pass_()
    goblin = s.id("Goblin")
    assert all(goblin in m[1] for m in __import__("src.engine.draft_core", fromlist=["x"]).moves(s.g))   # it has to go
    s.attack("Legion Warboss", "Goblin")
    assert s.life[1] == 16 and s.obj("Goblin").plus == 1


@card("Guttersnipe")
def _():
    assert Scene(hand=["Raise the Alarm"], mine=["Guttersnipe"]).cast("Raise the Alarm").life[1] == 18


@card("Keldon Raider")
def _():
    s = Scene(hand=["Keldon Raider", "Island"], colours="R").cast("Keldon Raider").pick("Island")
    assert s.names("hand") == ["Plains"] and s.names("grave") == ["Island"]


@card("Flametongue Kavu")
def _():
    s = Scene(hand=["Flametongue Kavu"], theirs=["Penumbra Spider"], colours="R").cast("Flametongue Kavu").pick("Penumbra Spider")
    assert s.zone("Penumbra Spider") == "grave"
    assert Scene(hand=["Flametongue Kavu"], colours="R").cast("Flametongue Kavu").zone("Flametongue Kavu") == "grave"


@card("Beetleback Chief")
def _():
    assert Scene(hand=["Beetleback Chief"], colours="R").cast("Beetleback Chief").count("Goblin") == 2


@card("Siege-Gang Commander")
def _():
    s = Scene(hand=["Siege-Gang Commander"], colours="R").cast("Siege-Gang Commander")
    assert s.count("Goblin") == 3
    s.use("Siege-Gang Commander", "them").pick("Goblin")
    assert s.life[1] == 18 and s.count("Goblin") == 2


@card("Charging Monstrosaur")
def _():
    s = Scene(hand=["Charging Monstrosaur"], theirs=["Llanowar Elves"], colours="R").cast("Charging Monstrosaur")
    s.attack("Charging Monstrosaur").block(("Llanowar Elves", "Charging Monstrosaur"))
    assert s.life[1] == 16


@card("Zealous Conscripts")
def _():
    s = Scene(hand=["Zealous Conscripts"], theirs=["Steel Leaf Champion"], colours="R").cast("Zealous Conscripts")
    s.pick("Steel Leaf Champion").attack("Zealous Conscripts", "Steel Leaf Champion")
    assert s.life[1] == 12
    assert s.end().count("Steel Leaf Champion", 1) == 1


@card("Glorybringer")
def _():
    s = Scene(mine=["Glorybringer"], theirs=["Penumbra Spider"]).attack("Glorybringer").pick("Penumbra Spider")
    assert s.zone("Penumbra Spider") == "grave" and "stays tapped" in s.obj("Glorybringer").marks
    s.end().end()
    assert s.obj("Glorybringer").tapped


@card("Burst Lightning")
def _():
    s = Scene(hand=["Burst Lightning"], colours="R").cast("Burst Lightning", "them", kick=True)
    assert s.life[1] == 16
    assert Scene(hand=["Burst Lightning"], colours="R").cast("Burst Lightning", "them").life[1] == 18


@card("Flame Slash")
def _():
    s = Scene(hand=["Flame Slash"], theirs=["Penumbra Spider"], colours="R").cast("Flame Slash", "Penumbra Spider")
    assert s.zone("Penumbra Spider") == "grave"


@card("Arc Trail")
def _():
    s = Scene(hand=["Arc Trail"], theirs=["Llanowar Elves", "Soul Warden"], colours="R").cast("Arc Trail", "them", "Llanowar Elves")
    assert s.life[1] == 18 and s.zone("Llanowar Elves") == "grave"


@card("Fling")
def _():
    s = Scene(hand=["Fling"], mine=["Steel Leaf Champion", "Soul Warden"], colours="R").cast("Fling", "them").pick("Steel Leaf Champion")
    assert s.life[1] == 15


@card("Claim the Firstborn")
def _():
    s = Scene(hand=["Claim the Firstborn"], theirs=["Steel Leaf Champion", "Grave Titan"], colours="R")
    assert len(s.ways("Claim the Firstborn")) == 1
    s.cast("Claim the Firstborn", "Steel Leaf Champion").attack("Steel Leaf Champion")
    assert s.life[1] == 15


@card("Hordeling Outburst")
def _():
    assert Scene(hand=["Hordeling Outburst"], colours="R").cast("Hordeling Outburst").count("Goblin") == 3


@card("Faithless Looting")
def _():
    s = Scene(hand=["Faithless Looting", "Opt", "Grave Titan"], colours="R").cast("Faithless Looting").pick("Opt", "Grave Titan")
    assert s.names("hand") == ["Plains", "Plains"]
    assert s.ways("Faithless Looting", "flashback")


@card("Goblin Bombardment")
def _():
    s = Scene(mine=["Goblin Bombardment", "Soul Warden"]).use("Goblin Bombardment", "them")
    assert s.life[1] == 19 and s.zone("Soul Warden") == "grave"


@card("Temur Battle Rage")
def _():
    s = Scene(hand=["Temur Battle Rage"], mine=["Leafkin Avenger"], theirs=["Penumbra Spider"], colours="R")
    s.attack("Leafkin Avenger").block(("Penumbra Spider", "Leafkin Avenger")).cast("Temur Battle Rage", "Leafkin Avenger")
    assert s.life[1] == 16 and s.zone("Leafkin Avenger") == "bf"      # the first 4 kill it, the next 4 trample over


@card("Banefire")
def _():
    assert Scene(hand=["Banefire"], colours="R").cast("Banefire", "them", x=7).life[1] == 13


@card("Impact Tremors")
def _():
    assert Scene(hand=["Hordeling Outburst"], mine=["Impact Tremors"], colours="R").cast("Hordeling Outburst").life[1] == 17
