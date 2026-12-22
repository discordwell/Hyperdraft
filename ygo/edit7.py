p='src/engine/yugioh_core.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
r('''(m := d.mon(p[0])) is None or d.side(p[0]) == seat or not past_traps(d, m)]''','''(m := d.mon(p[0])) is None or not past_traps(d, m)]''')
open(p,'w').write(s)
p='src/cards/yugioh/core_decks.py'; s=open(p).read()
r('''        2 Mataza the Zapper
        2 Blade Knight
        2 D.D. Warrior Lady
        1 Zombyra the Dark
        1 Exiled Force
''','''        2 Mataza the Zapper
        1 Blade Knight
        2 D.D. Warrior Lady
        2 Elemental HERO Wildheart
        1 Amazoness Swords Woman
        1 Exiled Force
''')
r('''        2 Rush Recklessly
        1 Axe of Despair
''','''        1 Rush Recklessly
        2 My Body as a Shield
        1 Axe of Despair
''')
r('''        2 Sakuretsu Armor
        1 Torrential Tribute
        1 Ring of Destruction
        1 Call of the Haunted
        2 Waboku
''','''        2 Sakuretsu Armor
        1 Ring of Destruction
        1 Call of the Haunted
        1 Waboku
''')
a=s.index("        2 Blue-Eyes White Dragon\n"); b=s.index('    """)),\n)}',a)
s=s[:a]+'''        2 Blue-Eyes White Dragon
        2 Red-Eyes Black Dragon
        2 Kaibaman
        2 Black Dragon's Chick
        2 Armed Dragon LV3
        1 Armed Dragon LV5
        1 Armed Dragon LV7
        3 Luster Dragon
        2 Spear Dragon
        3 Masked Dragon
        1 Twin-Headed Behemoth
        2 Dragon's Mirror
        2 Stamping Destruction
        1 Mountain
        1 Trade-In
        1 Pot of Greed
        1 Graceful Charity
        1 Heavy Storm
        1 Lightning Vortex
        1 Monster Reborn
        1 Premature Burial
        1 Snatch Steal
        1 Mirror Force
        1 Torrential Tribute
        1 Ring of Destruction
        1 Burst Breath
        2 Call of the Haunted
    """), ("Five-Headed Dragon",)),
)}'''+s[b+len('    """)),\n)}'):]
open(p,'w').write(s)
p='tests/test_yugioh_core_cards.py'; s=open(p).read()
r('''@plays("D.D. Warrior Lady")
''','''@plays("Elemental HERO Wildheart")
def _():
    him = "Elemental HERO Wildheart"
    s = Scene(mine=[him, "Luster Dragon"], theirs=["Sangan"], up=["their Gravity Bind"], their_backs=["Mirror Force", "Ring of Destruction"])
    assert not s.can("attack", "Luster Dragon")
    s.do("attack", him, "their Sangan")
    assert not s.can("answer", "their Ring of Destruction", him)
    s.do("answer", "their Mirror Force")
    assert s.at(him) == "field" and s.at("Luster Dragon") == "grave" and s.life == (8000, 7500)


@plays("Amazoness Swords Woman")
def _():
    s = Scene(mine=["Amazoness Swords Woman"], theirs=["Luster Dragon"])
    s.do("attack", "Amazoness Swords Woman", "their Luster Dragon")
    assert s.life == (8000, 7600) and s.at("Amazoness Swords Woman") == "grave"


@plays("My Body as a Shield")
def _():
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


@plays("D.D. Warrior Lady")
''')
open(p,'w').write(s)
