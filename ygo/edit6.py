p='src/cards/yugioh/core_cards.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
# ---- cards that destroy monsters say which, so that the table can show it and a card can answer it
r('''def destroy_picks(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.destroy(d, picks)
''','''def destroy_picks(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.destroy(d, picks)


def destroys(which: Callable[[Duel, int], list[Mon]]) -> dict[str, Any]:
    """The hooks of a card that destroys all of these monsters: what it hits, that it is worth playing, what it does."""
    def ids(d: Duel, me: int) -> tuple:
        return tuple(m.id for m in which(d, me) if not Y.past_traps(d, m))
    return {"hits": lambda d, me, cid, p: ids(d, me), "picks": lambda d, me, cid: [()] if ids(d, me) else [],
            "do": lambda d, me, cid, p: Y.destroy(d, ids(d, me)), "tags": "kills"}
''')
r('''      picks=lambda d, me, cid: [()] if d.mons(0) or d.mons(1) else [],
      do=lambda d, me, cid, p: Y.destroy(d, [m.id for s in (0, 1) for m in d.mons(s)]))
''','''      **destroys(lambda d, me: d.mons(0) + d.mons(1)))
''')
r('''_most(d, d.up(1 - me), Y.defence_of), do=destroy_picks, hits=lambda d, me, cid, p: ())''','''_most(d, d.up(1 - me), Y.defence_of), do=destroy_picks, tags="kills")''')
r('''      discard=lambda d, me: d.hand[me], picks=lambda d, me, cid: [()] if d.up(1 - me) else [],
      do=lambda d, me, cid, p: Y.destroy(d, [m.id for m in d.up(1 - me)]))
''','''      discard=lambda d, me: d.hand[me], **destroys(lambda d, me: d.up(1 - me)))
''')
r('''     answers="attack", own_turn=False,
     do=lambda d, me, cid, p: Y.destroy(d, [m.id for m in d.up(1 - me) if m.pos == ATK]))


def _strike_attacker(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = attacker(d)
    if m is not None:
        Y.destroy(d, [m.id])


trap("Sakuretsu Armor", 56120475, "normal", "When they attack: destroy the attacker.", answers="attack",
     own_turn=False, do=_strike_attacker)


def _cylinder(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = attacker(d)
    if m is not None:
''','''     answers="attack", own_turn=False, **destroys(lambda d, me: [m for m in d.up(1 - me) if m.pos == ATK]))

trap("Sakuretsu Armor", 56120475, "normal", "When they attack: destroy the attacker.", answers="attack",
     own_turn=False, **destroys(lambda d, me: [m for m in d.up(1 - me) if m is attacker(d)]))


def _cylinder(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = attacker(d)
    if m is not None and not Y.past_traps(d, m):
''')
r('''     answers="attack", own_turn=False, do=_cylinder)
''','''     answers="attack", own_turn=False, do=_cylinder,
     picks=lambda d, me, cid: [()] if attacker(d) and not Y.past_traps(d, attacker(d)) else [])
''')
r('''     answers="summon", own_turn=False,
     do=lambda d, me, cid, p: Y.destroy(d, [m.id for s in (0, 1) for m in d.mons(s)]))
''','''     answers="summon", own_turn=False, **destroys(lambda d, me: d.mons(0) + d.mons(1)))
''')
r('''     answers="attack summon hit", picks=any_up, do=_ring)
''','''     answers="attack summon hit", picks=any_up, do=_ring, tags="kills")
''')
r('''answers="attack summon end hit",
     discard=lambda d, me: d.hand[me], do=destroy_picks,
''','''answers="attack summon end hit",
     discard=lambda d, me: d.hand[me], do=destroy_picks, tags="kills",
''')
r('''give=_breath_gives, hits=lambda d, me, cid, p: (),
     do=lambda d, me, cid, p: Y.destroy(d, [m.id for m in ups(d, 0, 1) if Y.defence_of(d, m) <= int(p[0])]))
''','''give=_breath_gives, tags="kills",
     hits=lambda d, me, cid, p: _scorched(d, p), do=lambda d, me, cid, p: Y.destroy(d, _scorched(d, p)))
''')
r('''trap("Burst Breath",''','''def _scorched(d: Duel, picks: tuple) -> tuple:
    return tuple(m.id for m in ups(d, 0, 1) if Y.defence_of(d, m) <= int(picks[0]) and not Y.past_traps(d, m))


trap("Burst Breath",''')
r('''     lock=lambda d, side, seat, m: m.card.level >= 4,
     do=lambda d, me, cid, p: _halt(d))
''','''     lock=lambda d, side, seat, m: m.card.level >= 4 and not Y.past_traps(d, m),
     do=lambda d, me, cid, p: _halt(d))
''')
r('''    if m is not None and m.card.level >= 4:
        d.attack[2] = False


def _ceasefire''','''    if m is not None and m.card.level >= 4 and not Y.past_traps(d, m):
        d.attack[2] = False


def _ceasefire''')
r('''    big = [d.mon(c) for c in d.moment[2] if d.side(c) == 1 - me]
    return [()] if any(m.pos != SET and Y.attack_of(d, m) >= 1500 for m in big) else []
''','''    big = [d.mon(c) for c in d.moment[2] if d.side(c) == 1 - me]
    return [()] if any(m.pos != SET and Y.attack_of(d, m) >= 1500 and not Y.past_traps(d, m) for m in big) else []
''')
r('''m.pos != SET and Y.attack_of(d, m) >= 1500:
            Y.banish(d, c)''','''m.pos != SET and Y.attack_of(d, m) >= 1500 and not Y.past_traps(d, m):
            Y.banish(d, c)''')
r('''# ================================================================================================ traps

''','''# ---- an answer to an answer

spell("My Body as a Shield", 69279219, "quick", "When a card would destroy your monsters: pay 1500 to undo it.",
      answers="saves", pay=lambda d, me: 1500, do=lambda d, me, cid, p: Y.negate(d, me))

# ================================================================================================ traps

''')
r('''# ---- Warriors
''','''

def _calls(name: str) -> dict[str, Any]:
    """The hooks of a monster that gives itself up to bring ``name`` from the hand."""
    def used(d: Duel, me: int, cid: str, picks: tuple) -> None:
        Y.spend(d, me, cid)
        Y.link(d, me, cid, "named_from_hand", (name,))
    return {"use": lambda d, me, m: [()] if any(d.name[c] == name for c in d.hand[me]) else [], "used": used}


@step
def named_from_hand(d: Duel, me: int, cid: str, picks: tuple) -> None:
    held = sorted(c for c in d.hand[me] if d.name[c] == picks[0])
    if held:
        Y.summon(d, me, held[0], ATK)


monster("Black Dragon's Chick", 36262024, 1, "DARK", "Dragon", 800, 500,
        "Give it up: summon Red-Eyes Black Dragon from your hand.", **_calls("Red-Eyes Black Dragon"))

monster("Kaibaman", 34627841, 3, "LIGHT", "Warrior", 200, 700,
        "Give it up: summon Blue-Eyes White Dragon from your hand.", **_calls("Blue-Eyes White Dragon"))

monster("Five-Headed Dragon", 99267150, 12, "DARK", "Dragon", 5000, 5000,
        "Only a LIGHT monster can destroy it in battle.", sub="fusion", tags="fears_light no_special")


def _dragons(d: Duel, me: int) -> list[str]:
    return [m.id for m in d.mons(me) if m.card.race == "Dragon"] + by_id(d, monsters_in(
        d, d.grave[me], lambda c: c.race == "Dragon"))


def by_id(d: Duel, cids: list[str]) -> list[str]:
    return sorted(cids, key=lambda c: (d.name[c], c))


def _mirror_picks(d: Duel, me: int, cid: str) -> list[tuple]:
    return [()] if len(_dragons(d, me)) >= 5 and any(d.name[x] == "Five-Headed Dragon" for x in d.extra[me]) else []


@step
def five_heads(d: Duel, me: int, cid: str, left: int, pick: Optional[str]) -> None:
    """``pick`` goes, and ``left`` more after it; then the five are one."""
    if pick is not None:
        Y.banish(d, pick)
    if left:
        rest = _dragons(d, me)
        if len(rest) < left:
            return
        if len(rest) == left:
            for c in rest:
                Y.banish(d, c)
        else:
            Y.choose(d, me, cid, "banish", rest, "five_heads", me, cid, left - 1)
            return
    form = next((x for x in d.extra[me] if d.name[x] == "Five-Headed Dragon"), None)
    if form is not None:
        Y.summon(d, me, form, ATK)


spell("Dragon's Mirror", 71490127, "normal", "Banish 5 Dragons from your side and your graveyard: Five-Headed Dragon comes "
      "from your extra deck.", picks=_mirror_picks, do=lambda d, me, cid, p: Y.later(d, "five_heads", me, cid, 5, None))

# ---- Warriors
''')
r('''def _exile_used(''','''monster("Elemental HERO Wildheart", 86188410, 4, "EARTH", "Warrior", 1500, 1600, "Traps do nothing to it.",
        tags="past_traps")

monster("Amazoness Swords Woman", 94004268, 4, "EARTH", "Warrior", 1500, 1600,
        "They take the battle damage you would take from its battles.", tags="turns_pain")


def _exile_used(''')
r('''    m = d.mon(picks[0])
    if m is None or m.pos == SET:
        return
    n = Y.attack_of(d, m)
    Y.destroy(d, picks)
    Y.hurt_both(d, n, cid)
''','''    m = d.mon(picks[0])
    if m is not None and m.pos != SET:
        n = Y.attack_of(d, m)
        Y.destroy(d, picks)
        Y.hurt_both(d, n, cid)
''')
open(p,'w').write(s)

p='src/engine/yugioh_core.py'; s=open(p).read()
r('''    if t_falls and ("tough" in t.card.tags or d.flag("safe", foe)):
        t_falls = False
    if a_falls and ("tough" in a.card.tags or d.flag("safe", seat)):
        a_falls = False
''','''    if t_falls and (d.flag("safe", foe) or _stands_firm(t, a)):
        t_falls = False
    if a_falls and (d.flag("safe", seat) or _stands_firm(a, t)):
        a_falls = False
    if "turns_pain" in a.card.tags:
        mine, theirs = 0, theirs + mine
    if "turns_pain" in t.card.tags:
        mine, theirs = mine + theirs, 0
''')
r('''def coming(d: Duel) -> Optional[Clash]:''','''def _stands_firm(m: Mon, other: Mon) -> bool:
    """Battle with ``other`` cannot destroy it."""
    return "tough" in m.card.tags or ("fears_light" in m.card.tags and other.card.attribute != "LIGHT")


def past_traps(d: Duel, m: Mon) -> bool:
    """Whether traps do nothing to this monster."""
    return "past_traps" in m.card.tags and m.pos != SET


def coming(d: Duel) -> Optional[Clash]:''')
r('''        if "hit" in on and any(''','''        if "saves" in on and top[1] != seat and top[4] and _kills(d, top) and any(
                d.side(c) == seat and d.mon(c) is not None for c in top[5]):
            return True
        if "hit" in on and any(''')
r('''def answers(d: Duel, seat: int) -> list[Move]:''','''def _kills(d: Duel, link: list) -> bool:
    """Whether this link of the chain is about to destroy what it hits."""
    return link[2] == "destroy_picks" or link[2] == "do" and "kills" in CARDS[d.name[link[0]]].tags


def answers(d: Duel, seat: int) -> list[Move]:''')
r('''    return card.picks(d, seat, cid) if card.picks is not None else [()]
''','''    listed = card.picks(d, seat, cid) if card.picks is not None else [()]
    if card.kind == TRAP and listed and listed[0]:
        listed = [p for p in listed if (m := d.mon(p[0])) is None or d.side(p[0]) == seat or not past_traps(d, m)]
    return listed
''')
r('''    # hit itself), chain (any card is being played).
''','''    # hit itself), saves (its owner's monsters are about to be destroyed), chain (any card is being played).
''')
open(p,'w').write(s)

p='src/ai/yugioh/sense.py'; s=open(p).read()
r('''def _solemn(d: Duel, me: int, cid: str, p: tuple) -> float:''','''def _body_shield(d: Duel, me: int, cid: str, p: tuple) -> float:
    return sum(_hit(d, 1 - me, c) for c in d.chain[-1][5] if d.side(c) == me) + 0.1 - pain(d.lp[me], 1500)


def _solemn(d: Duel, me: int, cid: str, p: tuple) -> float:''')
r('''    "Solemn Judgment": _solemn,
''','''    "Solemn Judgment": _solemn, "My Body as a Shield": _body_shield, "Dragon's Mirror": lambda *a: 1.9,
''')
r('''    if name == "Stealth Bird":
        return 0.7
''','''    if name == "Stealth Bird":
        return 0.7
    if name in ("Kaibaman", "Black Dragon's Chick"):
        return 1.3 + (0.4 if d.phase == "main" and d.turn > 1 else 0)
''')
r('''         "Red-Eyes Darkness Dragon": 0.4, "Giant Germ": 0.8,''','''         "Red-Eyes Darkness Dragon": 0.4, "Giant Germ": 0.8, "Kaibaman": 0.9, "Black Dragon's Chick": 0.9,
         "Dragon's Mirror": 1.1,''')
r('''"Black Luster Soldier - Envoy of the Beginning": 0.8, "Stealth Bird": 0.6}''','''"Black Luster Soldier - Envoy of the Beginning": 0.8, "Stealth Bird": 0.6, "Elemental HERO Wildheart": 0.2,
          "Amazoness Swords Woman": 0.25, "Five-Headed Dragon": 0.8, "Kaibaman": 0.3, "Black Dragon's Chick": 0.2}''')
open(p,'w').write(s)
