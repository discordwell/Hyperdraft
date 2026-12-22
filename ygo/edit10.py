p='src/cards/yugioh/core_cards.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
r('''trap("Gravity Bind", 85742772,''','''WHEEL = "Nightmare Wheel"


def _wheel(d: Duel, me: int, cid: str, picks: tuple) -> None:
    b, m = d.spell(cid), d.mon(picks[0])
    if m is None or m.pos == SET or d.side(m.id) == me:
        Y.destroy(d, [cid])
        return
    b.on, m.tired = m.id, Y.FOREVER
    if d.attack and d.attack[0] == m.id:
        d.attack[2] = False


def _wheel_off(d: Duel, seat: int, b: Back) -> None:
    m = d.mon(b.on) if b.on else None
    if m is not None:
        m.tired = 0


trap(WHEEL, 54704216, "continuous", "Bind 1 of their monsters: it can neither attack nor change how it stands, and costs "
     "them 500 at the start of each of your turns.", answers="attack end", own_turn=False, do=_wheel, gone=_wheel_off,
     picks=lambda d, me, cid: one_of([m.id for m in d.up(1 - me)]),
     lock=lambda d, side, seat, m: any(b.on == m.id and b.card.name == WHEEL for b in d.backs(side)),
     on={"start": lambda d, me, cid: Y.hurt(d, 1 - me, 500, cid) if d.spell(cid) and d.spell(cid).on else None})

trap("Gravity Bind", 85742772,''')
r('''monster("Lava Golem",''','''def _fires_one(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.spend(d, me, picks[0])
    Y.link(d, me, cid, "five_hundred", ())


@step
def five_hundred(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.hurt(d, 1 - me, 500, cid)


monster("Cannon Soldier", 11384280, 4, "DARK", "Machine", 1400, 1300,
        "Give up 1 of your monsters: they take 500. As often as you like.", each_turn=False,
        use=lambda d, me, m: one_of([x.id for x in d.mons(me)]), used=_fires_one)

monster("Lava Golem",''')
open(p,'w').write(s)
p='src/engine/yugioh_core.py'; s=open(p).read()
r('''    m.used, m.seen = 0, ()
    d.known |= {m.id}''','''    m.used, m.seen, m.tired = 0, (), 0
    d.known |= {m.id}''')
r('''STAYS = (''','''FOREVER = 1 << 20  # a turn that does not come
STAYS = (''')
open(p,'w').write(s)
p='src/ai/yugioh/port.py'; s=open(p).read()
r('''        if m.tired >= d.turn:
''','''        if m.tired == Y.FOREVER:
            return "Something holds it in place"
        if m.tired >= d.turn:
''')
open(p,'w').write(s)
p='src/ai/yugioh/sense.py'; s=open(p).read()
r('''    "Gravity Bind": _lock, "Stamping''','''    "Gravity Bind": _lock, "Nightmare Wheel": _bind, "Stamping''')
r('''def _attacker(d: Duel,''','''def _bind(d: Duel, me: int, cid: str, p: tuple) -> float:
    m = d.mon(p[0])
    return 0.7 * body(d, m) + _burns(d, me, 1000) + (_saved(d, me) if d.attack and p[0] == d.attack[0] else 0) - 0.95


def _attacker(d: Duel,''')
r('''    if name == "Stealth Bird":
        return 0.7
''','''    if name == "Stealth Bird":
        return 0.7
    if name == "Cannon Soldier":
        m = d.mon(p[0])
        return _burns(d, me, 500) - (_give_up(d, m) if p[0] != cid else body(d, m) + 0.3) - (0.3 if d.phase != "after" else 0)
''')
r('''             "Swords of Revealing Light": 0.9,''','''             "Swords of Revealing Light": 0.9, "Nightmare Wheel": 0.7,''')
r('''"Five-Headed Dragon": 0.8,''','''"Five-Headed Dragon": 0.8, "Cannon Soldier": 0.2,''')
open(p,'w').write(s)
p='tests/test_yugioh_core_cards.py'; s=open(p).read()
r('''@plays("D.D. Warrior Lady")
''','''@plays("Nightmare Wheel")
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
''')
open(p,'w').write(s)
p='src/cards/yugioh/core_decks.py'; s=open(p).read()
r('''        2 Poison of the Old Man
''','''        2 Cannon Soldier
''')
r('''        2 Secret Barrel
''','''        2 Nightmare Wheel
''')
open(p,'w').write(s)
