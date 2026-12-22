"""White and blue cards of the cube, each played once: what it prints is what it does."""
from tests.draft.checks import card
from tests.draft.scene import Scene


@card("Thraben Inspector")
def _():
    s = Scene(hand=["Thraben Inspector"]).cast("Thraben Inspector")
    assert s.count("Clue") == 1
    s.use("Clue")
    assert s.count("Clue") == 0 and s.names("hand") == ["Plains"]


@card("Soul Warden")
def _():
    s = Scene(hand=["Raise the Alarm", "Healer's Hawk"], mine=["Soul Warden"]).cast("Raise the Alarm")
    assert s.life == (22, 20)
    assert s.cast("Healer's Hawk").life == (23, 20)


@card("Healer's Hawk")
def _():
    s = Scene(mine=["Healer's Hawk"], theirs=["Mogg Fanatic"]).attack("Healer's Hawk")
    assert s.life == (21, 19)   # it flies over, and links


@card("Boros Elite")
def _():
    s = Scene(mine=["Boros Elite", "Soul Warden", "Llanowar Elves"], theirs=[])
    assert s.attack("Boros Elite", "Soul Warden", "Llanowar Elves").life[1] == 15
    assert Scene(mine=["Boros Elite", "Soul Warden"]).attack("Boros Elite", "Soul Warden").life[1] == 18


@card("Ajani's Pridemate")
def _():
    s = Scene(hand=["Healer's Hawk"], mine=["Ajani's Pridemate", "Soul Warden"]).cast("Healer's Hawk")
    assert s.size("Ajani's Pridemate") == (3, 3)


@card("Adanto Vanguard")
def _():
    s = Scene(mine=["Adanto Vanguard"], theirs=["Penumbra Spider"])
    s.use("Adanto Vanguard").attack("Adanto Vanguard").block(("Penumbra Spider", "Adanto Vanguard"))
    assert s.life == (16, 20) and s.zone("Adanto Vanguard") == "bf" and s.obj("Penumbra Spider").dmg == 3


@card("Kor Skyfisher")
def _():
    s = Scene(hand=["Kor Skyfisher"], mine=["Thraben Inspector"]).cast("Kor Skyfisher").pick("Thraben Inspector")
    assert s.zone("Thraben Inspector") == "hand" and s.size("Kor Skyfisher") == (2, 3)


@card("Selfless Spirit")
def _():
    s = Scene(mine=["Selfless Spirit", "Thraben Inspector"], hand=["Fumigate"]).use("Selfless Spirit").cast("Fumigate")
    assert s.zone("Thraben Inspector") == "bf" and s.zone("Selfless Spirit") == "grave" and s.life[0] == 20


@card("Charming Prince")
def _():
    s = Scene(hand=["Charming Prince"], mine=["Thraben Inspector"]).cast("Charming Prince").pick("Thraben Inspector")
    assert s.zone("Thraben Inspector") == "exile"
    s.end()
    assert s.count("Thraben Inspector") == 1 and s.count("Clue") == 1
    s = Scene(hand=["Charming Prince"], mine=["Thraben Inspector"]).cast("Charming Prince").pick(None, "Gain 3 life")
    assert s.life == (23, 20)
    s = Scene(hand=["Charming Prince"], library=["Island", "Swamp"]).cast("Charming Prince").pick("Scry 2", "bottom", "top")
    assert s.names("lib")[0] == "Swamp" and s.names("lib")[-1] == "Island"


@card("Flickerwisp")
def _():
    s = Scene(hand=["Flickerwisp"], theirs=["Steel Leaf Champion"]).cast("Flickerwisp").pick("Steel Leaf Champion")
    assert s.zone("Steel Leaf Champion") == "exile"
    s.end()
    assert s.count("Steel Leaf Champion", 1) == 1


@card("Blade Splicer")
def _():
    s = Scene(hand=["Blade Splicer"]).cast("Blade Splicer")
    assert s.size("Phyrexian Golem") == (3, 3) and s.has("Phyrexian Golem", "first strike")
    assert not s.has("Blade Splicer", "first strike")


@card("Banisher Priest")
def _():
    s = Scene(hand=["Banisher Priest", "Fumigate"], theirs=["Steel Leaf Champion"], lands=9).cast("Banisher Priest")
    assert s.zone("Steel Leaf Champion") == "exile"
    s.cast("Fumigate")
    assert s.count("Steel Leaf Champion", 1) == 1 and s.zone("Banisher Priest") == "grave"


@card("Angel of Vitality")
def _():
    s = Scene(hand=["Soul Warden", "Healer's Hawk"], mine=["Angel of Vitality", "Soul Warden"], life=23)
    assert s.size("Angel of Vitality") == (2, 2)
    s.cast("Healer's Hawk")
    assert s.life[0] == 25 and s.size("Angel of Vitality") == (4, 4)


@card("Abzan Falconer")
def _():
    s = Scene(mine=["Abzan Falconer", "Ajani's Pridemate+1", "Soul Warden"])
    assert s.has("Ajani's Pridemate", "flying") and not s.has("Soul Warden", "flying")
    s.use("Abzan Falconer")
    assert s.size("Abzan Falconer") == (3, 4) and s.has("Abzan Falconer", "flying") and s.obj("Abzan Falconer").tapped


@card("Inspiring Overseer")
def _():
    s = Scene(hand=["Inspiring Overseer"]).cast("Inspiring Overseer")
    assert s.life[0] == 21 and s.names("hand") == ["Plains"]


@card("Restoration Angel")
def _():
    s = Scene(hand=["Restoration Angel"], mine=["Banisher Priest"], theirs=["Mulldrifter"]).cast("Restoration Angel")
    s.pick("Banisher Priest")
    assert s.zone("Mulldrifter") == "exile" and s.size("Restoration Angel") == (3, 4)


@card("Hero of Bladehold")
def _():
    s = Scene(mine=["Hero of Bladehold"]).attack("Hero of Bladehold")
    assert s.life[1] in (15, 13) and s.count("Soldier") == 2


@card("Cloudgoat Ranger")
def _():
    s = Scene(hand=["Cloudgoat Ranger"]).cast("Cloudgoat Ranger")
    assert s.count("Kithkin Soldier") == 3
    s.use("Cloudgoat Ranger").pick("Kithkin Soldier", "Kithkin Soldier")
    assert s.size("Cloudgoat Ranger") == (5, 3) and s.has("Cloudgoat Ranger", "flying")


@card("Archangel of Thune")
def _():
    s = Scene(mine=["Archangel of Thune", "Soul Warden"]).attack("Archangel of Thune")
    assert s.life == (23, 17) and s.size("Archangel of Thune") == (4, 5) and s.size("Soul Warden") == (2, 2)


@card("Condemn")
def _():
    s = Scene(hand=["Condemn"], theirs=["Steel Leaf Champion"], colours="W").end()
    s.pass_().do(("attack", (s.id("Steel Leaf Champion"),))).cast("Condemn", "Steel Leaf Champion")
    assert s.names("lib", 1)[-1] == "Steel Leaf Champion" and s.life == (20, 24)


@card("Ephemerate")
def _():
    s = Scene(hand=["Ephemerate"], mine=["Phyrexian Rager"], colours="W").cast("Ephemerate", "Phyrexian Rager")
    assert s.life[0] == 19 and len(s.names("hand")) == 1 and s.zone("Ephemerate") == "exile"
    s.end()
    while s.ask.kind != "choice":
        s.pass_()
    s.pick("Ephemerate")      # rebound: free, at your next upkeep
    assert s.life[0] == 18


@card("Gods Willing")
def _():
    s = Scene(hand=["Gods Willing"], mine=["Soul Warden"], library=["Island"]).cast("Gods Willing", "Soul Warden")
    s.pick("R", "bottom")
    assert s.has("Soul Warden", "protection from R") and s.names("lib")[-1] == "Island"


@card("Journey to Nowhere")
def _():
    s = Scene(hand=["Journey to Nowhere", "Into the Roil"], theirs=["Grave Titan"]).cast("Journey to Nowhere")
    assert s.zone("Grave Titan") == "exile"
    s.cast("Into the Roil", "Journey to Nowhere")
    assert s.count("Grave Titan", 1) == 1 and s.count("Zombie", 1) == 2


@card("Raise the Alarm")
def _():
    assert Scene(hand=["Raise the Alarm"]).cast("Raise the Alarm").count("Soldier") == 2


@card("Valorous Stance")
def _():
    s = Scene(hand=["Valorous Stance", "Valorous Stance"], mine=["Soul Warden"], theirs=["Penumbra Spider", "Mogg Fanatic"])
    assert [s.g.obj[m[3][0]].card.name for m in s.ways("Valorous Stance") if m[6] == 1][:1] == ["Penumbra Spider"]
    s.cast("Valorous Stance", "Penumbra Spider", mode=1).cast("Valorous Stance", "Soul Warden")
    assert s.count("Spider", 1) == 1 and s.has("Soul Warden", "indestructible")


@card("Glorious Anthem")
def _():
    s = Scene(hand=["Glorious Anthem"], mine=["Soul Warden"], theirs=["Mogg Fanatic"]).cast("Glorious Anthem")
    assert s.size("Soul Warden") == (2, 2) and s.size("Mogg Fanatic") == (1, 1)


@card("Unbreakable Formation")
def _():
    s = Scene(hand=["Unbreakable Formation"], mine=["Soul Warden"]).cast("Unbreakable Formation")
    assert s.size("Soul Warden") == (2, 2) and s.has("Soul Warden", "vigilance") and s.has("Soul Warden", "indestructible")
    s = Scene(hand=["Unbreakable Formation"], mine=["Soul Warden"], theirs=["Mogg Fanatic"]).attack("Soul Warden")
    s.block(("Mogg Fanatic", "Soul Warden")).cast("Unbreakable Formation")
    assert s.zone("Soul Warden") == "bf" and s.obj("Soul Warden").plus == 0 and s.zone("Mogg Fanatic") == "grave"


@card("Fumigate")
def _():
    s = Scene(hand=["Fumigate"], mine=["Soul Warden"], theirs=["Mogg Fanatic", "Llanowar Elves"]).cast("Fumigate")
    assert s.life == (23, 20) and not s.count("Mogg Fanatic", 1)


@card("Faerie Seer")
def _():
    s = Scene(hand=["Faerie Seer"], library=["Island", "Swamp"]).cast("Faerie Seer").pick("top", "top", "Swamp")
    assert s.names("lib")[:2] == ["Swamp", "Island"]


@card("Cloudfin Raptor")
def _():
    s = Scene(hand=["Man-o'-War", "Faerie Seer"], mine=["Cloudfin Raptor"], theirs=["Mogg Fanatic"])
    s.cast("Man-o'-War").pick("Mogg Fanatic")
    assert s.size("Cloudfin Raptor") == (1, 2)
    s.cast("Faerie Seer")
    assert s.obj("Cloudfin Raptor").plus == 1


@card("Pteramander")
def _():
    s = Scene(mine=["Pteramander"], grave=["Opt", "Think Twice"], lands=6).use("Pteramander")
    assert s.size("Pteramander") == (5, 5) and not [m for m in s.ways("Pteramander")]


@card("Looter il-Kor")
def _():
    s = Scene(mine=["Looter il-Kor"], theirs=["Llanowar Elves"], hand=["Opt"]).attack("Looter il-Kor")
    assert s.life[1] == 19      # nobody without shadow blocks it
    s.pick("Opt")
    assert s.names("hand") == ["Plains"] and s.names("grave") == ["Opt"]


@card("Thrummingbird")
def _():
    s = Scene(mine=["Thrummingbird", "Ajani's Pridemate+2"]).attack("Thrummingbird")
    assert s.size("Ajani's Pridemate") == (5, 5) and s.obj("Thrummingbird").plus == 0


@card("Augur of Bolas")
def _():
    s = Scene(hand=["Augur of Bolas"], library=["Island", "Opt", "Soul Warden"]).cast("Augur of Bolas").pick("Opt")
    assert s.names("hand") == ["Opt"] and set(s.names("lib")[-2:]) == {"Island", "Soul Warden"}


@card("Ninja of the Deep Hours")
def _():
    s = Scene(hand=["Ninja of the Deep Hours"], mine=["Faerie Seer"], theirs=["Penumbra Spider"], library=["Island"])
    s.attack("Faerie Seer").block().use("Ninja of the Deep Hours", "Faerie Seer")
    assert s.zone("Faerie Seer") == "hand" and s.life[1] == 18 and s.obj("Ninja of the Deep Hours").tapped
    assert "Island" in s.pick(True).names("hand")


@card("Prosperous Thief")
def _():
    s = Scene(mine=["Prosperous Thief", "Changeling Outcast"]).attack("Prosperous Thief", "Changeling Outcast")
    assert s.count("Treasure") == 1 and s.life[1] == 16


@card("Man-o'-War")
def _():
    s = Scene(hand=["Man-o'-War"], theirs=["Steel Leaf Champion"]).cast("Man-o'-War").pick("Steel Leaf Champion")
    assert s.names("hand", 1) == ["Steel Leaf Champion"]


@card("Pestermite")
def _():
    s = Scene(hand=["Pestermite"], theirs=["Steel Leaf Champion"]).cast("Pestermite").pick("Steel Leaf Champion")
    assert s.obj("Steel Leaf Champion").tapped


@card("Archaeomancer")
def _():
    s = Scene(hand=["Archaeomancer"], grave=["Opt", "Soul Warden"]).cast("Archaeomancer")
    assert s.names("hand") == ["Opt"]


@card("Murmuring Mystic")
def _():
    s = Scene(hand=["Raise the Alarm", "Soul Warden"], mine=["Murmuring Mystic"]).cast("Raise the Alarm").cast("Soul Warden")
    assert s.count("Bird Illusion") == 1 and s.has("Bird Illusion", "flying")


@card("Phantasmal Dragon")
def _():
    s = Scene(hand=["Essence Flux"], mine=["Phantasmal Dragon"]).cast("Essence Flux", "Phantasmal Dragon")
    assert s.zone("Phantasmal Dragon") == "grave" and s.zone("Essence Flux") == "grave"


@card("Sower of Temptation")
def _():
    s = Scene(hand=["Sower of Temptation", "Into the Roil"], theirs=["Steel Leaf Champion"]).cast("Sower of Temptation")
    s.pick("Steel Leaf Champion")
    assert s.count("Steel Leaf Champion") == 1
    s.cast("Into the Roil", "Sower of Temptation")
    assert s.count("Steel Leaf Champion", 1) == 1


@card("Mulldrifter")
def _():
    s = Scene(hand=["Mulldrifter"], lands=3, colours="U").cast("Mulldrifter", how="evoke")
    assert len(s.names("hand")) == 2 and s.zone("Mulldrifter") == "grave"


@card("Tolarian Terror")
def _():
    s = Scene(hand=["Tolarian Terror"], grave=["Opt"] * 4, lands=3, colours="U").cast("Tolarian Terror")
    assert s.size("Tolarian Terror") == (5, 5)
    s = Scene(hand=["Doom Blade"], theirs=["Tolarian Terror"], colours="B", lands=2).cast("Doom Blade", "Tolarian Terror")
    assert s.zone("Tolarian Terror") == "bf" and s.zone("Doom Blade") == "grave"      # ward: two more to pay
    s = Scene(hand=["Doom Blade"], theirs=["Tolarian Terror"], colours="B", lands=4).cast("Doom Blade", "Tolarian Terror")
    assert s.pick(True).zone("Tolarian Terror") == "grave"


@card("Keiga, the Tide Star")
def _():
    s = Scene(hand=["Fumigate", "Doom Blade"], mine=["Keiga, the Tide Star"], theirs=["Steel Leaf Champion", "Llanowar Elves"],
              colours="B").cast("Doom Blade", "Keiga, the Tide Star").pick("Steel Leaf Champion")
    assert s.count("Steel Leaf Champion") == 1


@card("Opt")
def _():
    s = Scene(hand=["Opt"], library=["Island", "Swamp"]).cast("Opt").pick("bottom")
    assert s.names("hand") == ["Swamp"] and s.names("lib")[-1] == "Island"


@card("Slip Through Space")
def _():
    s = Scene(hand=["Slip Through Space"], mine=["Soul Warden"], theirs=["Mogg Fanatic"]).cast("Slip Through Space", "Soul Warden")
    assert s.attack("Soul Warden").life[1] == 19 and s.names("hand") == ["Plains"]


@card("Essence Flux")
def _():
    s = Scene(hand=["Essence Flux"], mine=["Selfless Spirit"]).cast("Essence Flux", "Selfless Spirit")
    assert s.size("Selfless Spirit") == (3, 2)


@card("Rapid Hybridization")
def _():
    s = Scene(hand=["Rapid Hybridization"], theirs=["Grave Titan"]).cast("Rapid Hybridization", "Grave Titan")
    assert s.zone("Grave Titan") == "grave" and s.count("Frog Lizard", 1) == 1


def _they_cast(answer: str, their: str, their_lands: int, **more) -> Scene:
    """Their turn: they cast ``their`` and you hold ``answer``."""
    s = Scene(hand=[answer], their_hand=[their], their_lands=their_lands, colours="U", **more).end()
    return s.cast(their)


@card("Mana Leak")
def _():
    s = _they_cast("Mana Leak", "Man-o'-War", 5)
    s.cast("Mana Leak", s.g.stack[0].id)
    assert s.zone("Man-o'-War") == "grave"
    s = _they_cast("Mana Leak", "Phantasmal Dragon", 7)
    s.cast("Mana Leak", s.g.stack[0].id)
    assert s.ask.options == (True, False) and s.pick(True).zone("Phantasmal Dragon") == "bf"


@card("Into the Roil")
def _():
    s = Scene(hand=["Into the Roil"], theirs=["Glorious Anthem"]).cast("Into the Roil", "Glorious Anthem", kick=True)
    assert s.names("hand", 1) == ["Glorious Anthem"] and s.names("hand") == ["Plains"]


@card("Exclude")
def _():
    s = _they_cast("Exclude", "Phantasmal Dragon", 4)
    s.cast("Exclude", s.g.stack[0].id)
    assert s.zone("Phantasmal Dragon") == "grave" and len(s.names("hand")) == 1


@card("Claustrophobia")
def _():
    s = Scene(hand=["Claustrophobia"], theirs=["Steel Leaf Champion"]).cast("Claustrophobia", "Steel Leaf Champion")
    assert s.obj("Steel Leaf Champion").tapped and s.end().obj("Steel Leaf Champion").tapped


@card("Chart a Course")
def _():
    s = Scene(hand=["Chart a Course", "Opt"]).cast("Chart a Course").pick("Opt")
    assert s.names("hand") == ["Plains"] * 2
    s = Scene(hand=["Chart a Course", "Opt"], mine=["Soul Warden"]).attack("Soul Warden").cast("Chart a Course")
    assert len(s.names("hand")) == 3


@card("Think Twice")
def _():
    s = Scene(hand=["Think Twice"]).cast("Think Twice").cast("Think Twice", how="flashback")
    assert len(s.names("hand")) == 2 and s.zone("Think Twice") == "exile"


@card("Curiosity")
def _():
    s = Scene(hand=["Curiosity"], mine=["Healer's Hawk"]).cast("Curiosity", "Healer's Hawk").attack("Healer's Hawk").pick(True)
    assert s.names("hand") == ["Plains"]
