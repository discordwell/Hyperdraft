"""The Yu-Gi-Oh! cards the table plays, for ``src/engine/yugioh_core.py``: each card once, with what it does beside
the words that say so. The words follow the game's own; a card's moments (``answers``) are drawn as signs.

``tests/table/test_yugioh_cards.py`` plays every one that a deck holds and checks the board against its text.
"""
from __future__ import annotations

from typing import Any, Callable, Optional

from src.engine import yugioh_core as Y
from src.engine.yugioh_core import ATK, DEF, SET, Back, Card, Duel, Mon, step

OPPOSITE = {ATK: DEF, DEF: ATK}


def card(name: str, kind: str, sub: str, text: str, art: int, **more: Any) -> Card:
    if name in Y.CARDS:
        raise ValueError(f"{name} is written twice")
    for key in ("answers", "tags"):
        if key in more:
            more[key] = frozenset(more[key].split())
    c = Y.CARDS[name] = Card(name, kind, sub, text, art=art, **more)
    return c


def monster(name: str, art: int, level: int, attribute: str, race: str, atk: int, df: int, text: str = "",
            sub: str = "effect", **more: Any) -> Card:
    return card(name, "monster", sub, text, art, level=level, attribute=attribute, race=race, atk=atk, df=df, **more)


def spell(name: str, art: int, sub: str, text: str, **more: Any) -> Card:
    return card(name, "spell", sub, text, art, **more)


def trap(name: str, art: int, sub: str, text: str, **more: Any) -> Card:
    return card(name, "trap", sub, text, art, **more)


# ---- who may be picked

def ups(d: Duel, *seats: int) -> list[Mon]:
    return [m for s in seats for m in d.up(s)]


def one_of(ids: list[str]) -> list[tuple]:
    return [(i,) for i in ids]


def any_up(d: Duel, me: int, cid: str) -> list[tuple]:
    return [(m.id,) for m in (*d.up(1 - me), *d.up(me))]


def any_monster(d: Duel, me: int, cid: str) -> list[tuple]:
    return [(m.id,) for m in (*d.mons(1 - me), *d.mons(me)) if m.id != cid]


def any_back(d: Duel, me: int, cid: str) -> list[tuple]:
    return [(b.id,) for b in (*d.backs(1 - me), *d.backs(me)) if b.id != cid]


def backs_hit(d: Duel, me: int, cid: str, picks: tuple) -> tuple:
    return tuple(b.id for s in (0, 1) for b in d.backs(s) if b.id != cid)


def by_name(d: Duel, cids: list[str]) -> list[str]:
    """One of each name, by name: a deck is looked through, not read in order."""
    first: dict[str, str] = {}
    for c in sorted(cids):
        first.setdefault(d.name[c], c)
    return [first[n] for n in sorted(first)]


def monsters_in(d: Duel, cids: list[str], want: Callable[[Card], bool] = lambda c: True) -> list[str]:
    return [c for c in cids if d.card(c).kind == "monster" and want(d.card(c))]


def small(c: Card) -> bool:
    return c.atk <= 1500


def warrior(c: Card) -> bool:
    return c.race == "Warrior"


def eighth(c: Card) -> bool:
    return c.level == 8


def risable(d: Duel, cids: list[str]) -> list[str]:
    """Monsters that may be special summoned from a graveyard."""
    return monsters_in(d, cids, lambda c: "no_special" not in c.tags)


def shy(d: Duel, cid: str) -> None:
    """Aimed at by a card, some monsters fall."""
    m = d.mon(cid)
    if m is not None and m.pos != SET and "shy" in m.card.tags:
        Y.destroy(d, [cid])


# ================================================================================================ monsters

def _plain(name: str, art: int, level: int, attribute: str, race: str, atk: int, df: int, text: str) -> None:
    monster(name, art, level, attribute, race, atk, df, text, sub="normal")


_plain("Luster Dragon", 11091375, 4, "WIND", "Dragon", 1900, 1600, "")
_plain("Blue-Eyes White Dragon", 89631139, 8, "LIGHT", "Dragon", 3000, 2500, "")
_plain("Red-Eyes Black Dragon", 74677422, 7, "DARK", "Dragon", 2400, 2000, "")
_plain("Vorse Raider", 14898066, 4, "DARK", "Beast-Warrior", 1900, 1200, "")

# ---- Goat


def _envoy_call(d: Duel, me: int, cid: str) -> bool:
    light = [c for c in monsters_in(d, d.grave[me]) if d.card(c).attribute == "LIGHT"]
    dark = [c for c in monsters_in(d, d.grave[me]) if d.card(c).attribute == "DARK"]
    return bool(light and dark and d.may_come(me))


def _envoy_called(d: Duel, me: int, cid: str) -> None:
    Y.choose(d, me, cid, "banish", monsters_in(d, d.grave[me], lambda c: c.attribute == "LIGHT"), "envoy_dark", me, cid)


@step
def envoy_dark(d: Duel, me: int, cid: str, light: str) -> None:
    Y.banish(d, light)
    Y.choose(d, me, cid, "banish", monsters_in(d, d.grave[me], lambda c: c.attribute == "DARK"), "envoy_lands", me, cid)


@step
def envoy_lands(d: Duel, me: int, cid: str, dark: str) -> None:
    Y.banish(d, dark)
    Y.summon(d, me, cid, ATK)


def _envoy_use(d: Duel, me: int, m: Mon) -> list[tuple]:
    return any_monster(d, me, m.id) if m.hits == 0 else []


def _envoy_used(d: Duel, me: int, cid: str, picks: tuple) -> None:
    d.flags[("held", cid)] = d.turn
    Y.link(d, me, cid, "banish_picks", picks, picks)


@step
def banish_picks(d: Duel, me: int, cid: str, picks: tuple) -> None:
    for p in picks:
        if d.side(p) >= 0:
            Y.banish(d, p)


def _envoy_killed(d: Duel, me: int, cid: str, fallen: str) -> None:
    m = d.mon(cid)
    if m is not None and d.active == me and m.hits == 1:
        m.mark = -1  # one more attack this turn


monster("Black Luster Soldier - Envoy of the Beginning", 72989439, 8, "LIGHT", "Warrior", 3000, 2500,
        "Summon it only by banishing 1 LIGHT and 1 DARK monster from your graveyard. Once a turn: banish 1 monster "
        "instead of attacking. When it destroys a monster on your turn, it may attack once more.",
        tags="no_normal no_special again", call=_envoy_call, called=_envoy_called, use=_envoy_use, used=_envoy_used,
        on={"killed": _envoy_killed})


def _sorcerer_use(d: Duel, me: int, m: Mon) -> list[tuple]:
    return [(x.id,) for x in ups(d, 1 - me, me) if x.id != m.id] if m.hits == 0 else []


monster("Chaos Sorcerer", 9596126, 6, "DARK", "Spellcaster", 2300, 2000,
        "Summon it only by banishing 1 LIGHT and 1 DARK monster from your graveyard. Once a turn: banish 1 face-up "
        "monster instead of attacking.", tags="no_normal no_special", call=_envoy_call, called=_envoy_called,
        use=_sorcerer_use, used=_envoy_used)

monster("Airknight Parshath", 18036057, 5, "LIGHT", "Fairy", 1900, 1400,
        "Pierces defence. When it deals battle damage, draw 1 card.", tags="pierce",
        on={"hurt": lambda d, me, cid, direct: Y.draw(d, me)})


def _virus_use(d: Duel, me: int, m: Mon) -> list[tuple]:
    if not d.hand[me]:
        return []
    return [(race,) for race in (*sorted({x.card.race for x in ups(d, 1 - me, me)}), Y.NO_ONE)]


def _virus_used(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.choose(d, me, cid, "discard", list(d.hand[me]), "virus_spreads", me, cid, picks[0])


@step
def virus_spreads(d: Duel, me: int, cid: str, race: str, paid: str) -> None:
    Y.discard(d, me, paid)
    Y.link(d, me, cid, "destroy_race", (race,))


@step
def destroy_race(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.destroy(d, [m.id for m in ups(d, 0, 1) if m.card.race == picks[0]])


monster("Tribe-Infecting Virus", 33184167, 4, "WATER", "Aqua", 1600, 1000,
        "Discard 1 card and name a type: destroy every face-up monster of that type. As often as you like.",
        use=_virus_use, used=_virus_used, each_turn=False)


def _breaker_summon(d: Duel, me: int, cid: str) -> None:
    m = d.mon(cid)
    if m is not None:
        m.mark, m.plus = 1, m.plus + 300


def _breaker_used(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = d.mon(cid)
    m.mark, m.plus = 0, m.plus - 300
    Y.link(d, me, cid, "destroy_picks", picks, picks)


@step
def destroy_picks(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.destroy(d, picks)


def destroys(which: Callable[[Duel, int], list[Mon]]) -> dict[str, Any]:
    """The hooks of a card that destroys all of these monsters: what it hits, that it is worth playing, what it does."""
    def ids(d: Duel, me: int) -> tuple:
        return tuple(m.id for m in which(d, me) if not Y.past_traps(d, m))
    return {"hits": lambda d, me, cid, p: ids(d, me), "picks": lambda d, me, cid: [()] if ids(d, me) else [],
            "do": lambda d, me, cid, p: Y.destroy(d, ids(d, me)), "tags": "kills"}


monster("Breaker the Magical Warrior", 71413901, 4, "DARK", "Spellcaster", 1600, 1000,
        "When you Normal Summon it: +300 ATK. Give that up to destroy 1 spell or trap.",
        on={"normal": _breaker_summon}, used=_breaker_used,
        use=lambda d, me, m: any_back(d, me, m.id) if m.mark == 1 else [])


def _lady_fought(d: Duel, me: int, cid: str, other: str, won: bool = False) -> None:
    if won and d.card(other).sub == "token":
        return  # it falls all the same and leaves nothing behind: nobody gives her up for that
    if d.side(cid) >= 0 and d.side(other) >= 0:
        Y.choose(d, me, cid, "banish both", [other], "lady_takes", cid, may=True)


@step
def lady_takes(d: Duel, cid: str, other: Optional[str]) -> None:
    if other is not None:
        for c in (cid, other):
            if d.side(c) >= 0:
                Y.banish(d, c)


monster("D.D. Warrior Lady", 7572887, 4, "LIGHT", "Warrior", 1500, 1600,
        "When it battles a monster, you may banish them both.", on={"fought": _lady_fought})


@step
def to_your_hand(d: Duel, me: int, cid: str, picks: tuple) -> None:
    for p in picks:
        if p in d.grave[me]:
            d.grave[me].remove(p)
            Y.to_hand(d, me, p)


monster("Magician of Faith", 31560081, 1, "LIGHT", "Spellcaster", 300, 400,
        "Flip: take 1 spell from your graveyard.", sub="flip",
        on={"flip": lambda d, me, cid: Y.choose(
            d, me, cid, "take", by_name(d, [c for c in d.grave[me] if d.card(c).kind == "spell"]), "take_one", me)})


@step
def take_one(d: Duel, me: int, pick: str) -> None:
    to_your_hand(d, me, "", (pick,))


@step
def from_deck(d: Duel, me: int, pick: str) -> None:
    d.deck[me].remove(pick)
    Y.to_hand(d, me, pick)
    Y.shuffle(d, d.deck[me])


monster("Sangan", 26202165, 3, "DARK", "Fiend", 1000, 600,
        "When it goes from the field to the graveyard, take 1 monster with 1500 ATK or less from your deck.",
        on={"sent": lambda d, me, cid: Y.choose(
            d, me, cid, "take", by_name(d, monsters_in(d, d.deck[me], small)), "from_deck", me)})


def _serpent_asks(d: Duel, me: int, cid: str) -> None:
    if cid in d.grave[me]:
        Y.choose(d, me, cid, "take back", ["yes"], "serpent_returns", me, cid, may=True)


@step
def serpent_returns(d: Duel, me: int, cid: str, yes: Optional[str]) -> None:
    if yes is not None and cid in d.grave[me]:
        d.grave[me].remove(cid)
        Y.to_hand(d, me, cid)


monster("Sinister Serpent", 8131171, 1, "WATER", "Reptile", 300, 250,
        "At the start of your turn you may take it back from your graveyard to your hand.", on={"start_in_grave": _serpent_asks})


def _reaper_hurt(d: Duel, me: int, cid: str, direct: bool) -> None:
    if direct:
        Y.discard_blind(d, 1 - me)


monster("Spirit Reaper", 23205979, 3, "DARK", "Zombie", 300, 200,
        "Battle cannot destroy it. Aimed at by a card, it is destroyed. When it hits the other player directly, they "
        "lose a random card from their hand.", tags="tough shy", on={"hurt": _reaper_hurt})


@step
def moon(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = d.mon(picks[0])
    if m is not None and m.pos != SET and m.card.sub != "token":
        if "shy" in m.card.tags:
            Y.destroy(d, picks)
        else:
            Y.turn_down(d, m)


def _tsukuyomi(d: Duel, me: int, cid: str) -> None:
    Y.aim(d, me, cid, "turn down", [m.id for m in ups(d, 1 - me, me) if m.card.sub != "token"], "moon")


monster("Tsukuyomi", 34853266, 4, "DARK", "Spellcaster", 1100, 1400,
        "When summoned or flipped: turn 1 face-up monster face-down in defence. It returns to your hand at the end of "
        "your turn.", tags="no_special spirit",
        on={"normal": _tsukuyomi, "flip": _tsukuyomi, "end": lambda d, me, cid: Y.bounce(d, cid)})

monster("Dekoichi the Battlechanted Locomotive", 87621407, 4, "DARK", "Machine", 1400, 1000,
        "Flip: draw 1 card.", sub="flip", on={"flip": lambda d, me, cid: Y.draw(d, me)})


def _eyes_use(d: Duel, me: int, m: Mon) -> list[tuple]:
    if not d.back_room(me) or any(b.on == m.id and b.card.kind == "monster" for b in d.backs(me)):
        return []
    return one_of([x.id for x in d.mons(1 - me)])


def _eyes_used(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.link(d, me, cid, "swallow", picks, picks)


@step
def swallow(d: Duel, me: int, cid: str, picks: tuple) -> None:
    eater, prey = d.mon(cid), d.mon(picks[0])
    if eater is None or prey is None or not d.back_room(me):
        return
    if "shy" in prey.card.tags and prey.pos != SET:
        Y.destroy(d, picks)
        return
    if prey.pos == SET:
        d.shown = True
    Y.leave(d, prey.id)
    Y.forget(d, prey.id)
    d.say("swallow", me, cid, prey.id)
    if prey.card.sub == "token":
        eater.base = (0, 0)
        return
    held = Back(prey.id, prey.card, prey.owner, True, d.turn)
    held.on = cid
    row = d.back[me]
    row[row.index(None)] = held
    eater.base = (prey.card.atk, prey.card.df)


monster("Thousand-Eyes Restrict", 63519819, 1, "DARK", "Spellcaster", 0, 0,
        "Metamorphosis makes it of a level 1 monster. Once a turn: swallow 1 of their monsters and take on its ATK and DEF; "
        "it falls in this one's place. No other monster can attack or change how it stands.", sub="fusion", tags="eats freeze", use=_eyes_use, used=_eyes_used,
        lock=lambda d, side, seat, m: True)

monster("Dark Balter the Terrible", 80071763, 5, "DARK", "Fiend", 2000, 1200,
        "The strong body Metamorphosis makes of a level 5 monster.", sub="fusion")

monster("Sheep Token", 73915052, 1, "EARTH", "Beast", 0, 0, "It cannot be tributed for a Tribute Summon.",
        sub="token", tags="no_tribute")

monster("Man-Eater Bug", 54652250, 2, "EARTH", "Insect", 450, 600, "Flip: destroy 1 monster.", sub="flip",
        on={"flip": lambda d, me, cid: Y.aim(
            d, me, cid, "destroy", [p[0] for p in any_monster(d, me, "")], "destroy_picks")})

# ---- Monarchs


def _mobius(d: Duel, me: int, cid: str) -> None:
    Y.choose(d, me, cid, "destroy", [p[0] for p in any_back(d, me, cid)], "mobius_second", me, cid, may=True)


@step
def mobius_second(d: Duel, me: int, cid: str, one: Optional[str]) -> None:
    if one is not None:
        rest = [p[0] for p in any_back(d, me, cid) if p[0] != one]
        if rest:
            Y.choose(d, me, cid, "destroy", rest, "mobius_strikes", me, cid, one, may=True)
        else:
            mobius_strikes(d, me, cid, one, None)


@step
def mobius_strikes(d: Duel, me: int, cid: str, one: str, two: Optional[str]) -> None:
    picks = (one,) if two is None else (one, two)
    d.say("aim", me, cid, *picks)
    Y.link(d, me, cid, "destroy_picks", picks, picks)


monster("Mobius the Frost Monarch", 4929256, 6, "WATER", "Aqua", 2400, 1000,
        "When Tribute Summoned: destroy up to 2 spells and traps.", on={"tribute": _mobius})


def _thestalos(d: Duel, me: int, cid: str) -> None:
    lost = Y.discard_blind(d, 1 - me)
    if lost is not None and d.card(lost).kind == "monster":
        Y.hurt(d, 1 - me, 100 * d.card(lost).level, cid)


monster("Thestalos the Firestorm Monarch", 26205777, 6, "FIRE", "Pyro", 2400, 1000,
        "When Tribute Summoned: they lose a random card from their hand. If it is a monster, they take 100 for each "
        "of its levels.", on={"tribute": _thestalos})


def _caius(d: Duel, me: int, cid: str) -> None:
    every = [p[0] for p in (*any_monster(d, me, cid), *any_back(d, me, cid))]
    Y.aim(d, me, cid, "banish", every, "caius_strikes")


@step
def caius_strikes(d: Duel, me: int, cid: str, picks: tuple) -> None:
    if d.side(picks[0]) < 0:
        return
    dark = d.card(picks[0]).kind == "monster" and d.card(picks[0]).attribute == "DARK"
    Y.banish(d, picks[0])
    if dark:
        Y.hurt(d, 1 - me, 1000, cid)


monster("Caius the Shadow Monarch", 9748752, 6, "DARK", "Fiend", 2400, 1000,
        "When Tribute Summoned: banish 1 card. If it is a DARK monster, they take 1000.", on={"tribute": _caius})


@step
def to_deck_top(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.bounce(d, picks[0], on_deck=True)


monster("Raiza the Storm Monarch", 73125233, 6, "WIND", "Winged Beast", 2400, 1000,
        "When Tribute Summoned: put 1 card on the field on top of its owner's deck.",
        on={"tribute": lambda d, me, cid: Y.aim(
            d, me, cid, "send back", [p[0] for p in (*any_monster(d, me, cid), *any_back(d, me, cid))], "to_deck_top")})

monster("Treeborn Frog", 12538374, 1, "WATER", "Aqua", 100, 100,
        "Once a turn, on your turn, while you control no spell or trap: summon it from your graveyard.",
        tags="from_grave",
        call=lambda d, me, cid: cid in d.grave[me] and not d.backs(me) and d.may_come(me) > 0
        and not any(m.card.name == "Treeborn Frog" for m in d.up(me)) and not d.flag("frog", me),
        called=lambda d, me, cid: _frog(d, me, cid))


def _frog(d: Duel, me: int, cid: str) -> None:
    d.flags[("frog", me)] = d.turn
    Y.summon(d, me, cid, DEF)


monster("Cyber Dragon", 70095154, 5, "LIGHT", "Machine", 2100, 1600,
        "While they have a monster and you have none, you may summon it from your hand without a tribute.",
        call=lambda d, me, cid: not d.mons(me) and bool(d.mons(1 - me)),
        called=lambda d, me, cid: Y.summon(d, me, cid, ATK))


@step
def summon_atk(d: Duel, me: int, pick: Optional[str]) -> None:
    if pick is not None:
        Y.summon(d, me, pick, ATK)
        Y.shuffle(d, d.deck[me])


@step
def summon_def(d: Duel, me: int, pick: str) -> None:
    Y.summon(d, me, pick, DEF)
    Y.shuffle(d, d.deck[me])


def recruit(want: Callable[[Card], bool], how: str = "summon_atk", may: bool = True) -> Callable[..., None]:
    def hook(d: Duel, me: int, cid: str, *_: Any) -> None:
        if d.may_come(me):
            Y.choose(d, me, cid, "summon", by_name(d, monsters_in(d, d.deck[me], want)), how, me, may=may)
    return hook


monster("Gravekeeper's Spy", 63695531, 4, "DARK", "Spellcaster", 1200, 2000,
        "Flip: summon a Gravekeeper with 1500 ATK or less from your deck, in defence.", sub="flip",
        on={"flip": recruit(lambda c: c.name.startswith("Gravekeeper's") and c.atk <= 1500, "summon_def", may=False)})

monster("Gravekeeper's Guard", 37101832, 4, "DARK", "Spellcaster", 1000, 1900,
        "Flip: return 1 of their monsters to the hand.", sub="flip",
        on={"flip": lambda d, me, cid: Y.aim(d, me, cid, "send back", [m.id for m in d.mons(1 - me)], "bounce_picks")})


@step
def bounce_picks(d: Duel, me: int, cid: str, picks: tuple) -> None:
    for p in picks:
        Y.bounce(d, p)


monster("Mystic Tomato", 83011278, 4, "DARK", "Plant", 1400, 1100,
        "When battle destroys it: you may summon a DARK monster with 1500 ATK or less from your deck, in attack.",
        on={"slain": recruit(lambda c: c.attribute == "DARK" and c.atk <= 1500 and "no_special" not in c.tags)})


def shield(how: str) -> Callable[..., None]:
    """The attack goes on, but what it would do to your life points changes."""
    def do(d: Duel, me: int, cid: str, picks: tuple) -> None:
        if d.attack is not None:
            d.attack[3] = how
    return do


monster("Kuriboh", 40640057, 1, "DARK", "Fiend", 300, 200,
        "Discard it from your hand when they attack: you take no damage from that attack.",
        answers="attack", from_hand=True, do=shield("spared"))

# ---- Burn


def _bird_use(d: Duel, me: int, m: Mon) -> list[tuple]:
    return [()]


def _bird_used(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = d.mon(cid)
    Y.turn_down(d, m)
    m.used = m.moved = d.turn


monster("Stealth Bird", 3510565, 3, "DARK", "Winged Beast", 700, 1700,
        "Flip: they take 1000. Once a turn it may turn itself face-down.", sub="flip",
        on={"flip": lambda d, me, cid: Y.hurt(d, 1 - me, 1000, cid)}, use=_bird_use, used=_bird_used)

monster("Des Koala", 69579761, 3, "DARK", "Beast", 1100, 1800,
        "Flip: they take 400 for each card in their hand.", sub="flip",
        on={"flip": lambda d, me, cid: Y.hurt(d, 1 - me, 400 * len(d.hand[1 - me]), cid)})


def _germ(d: Duel, me: int, cid: str) -> None:
    Y.hurt(d, 1 - me, 500, cid)
    if d.over is None:
        _next_germ(d, me, cid)


def _next_germ(d: Duel, me: int, cid: str) -> None:
    if d.may_come(me):
        Y.choose(d, me, cid, "summon", by_name(d, monsters_in(d, d.deck[me], lambda c: c.name == "Giant Germ")), "germ_spreads",
                 me, cid, may=True)


@step
def germ_spreads(d: Duel, me: int, cid: str, pick: Optional[str]) -> None:
    if pick is not None:
        Y.later(d, "germ_again", me, cid)
        summon_atk(d, me, pick)


@step
def germ_again(d: Duel, me: int, cid: str) -> None:
    _next_germ(d, me, cid)


monster("Giant Germ", 95178994, 2, "DARK", "Fiend", 1000, 100,
        "When battle destroys it: they take 500, and you may summon the other Giant Germs from your deck, in attack.",
        on={"slain": _germ})


def _golem_call(d: Duel, me: int, cid: str) -> bool:
    return not d.summoned and len([m for m in d.mons(1 - me) if m.card.sub != "token"]) >= 2


def _golem_called(d: Duel, me: int, cid: str) -> None:
    prey = [m.id for m in d.mons(1 - me) if m.card.sub != "token"]
    Y.choose(d, me, cid, "tribute", prey, "golem_second", me, cid)


@step
def golem_second(d: Duel, me: int, cid: str, one: str) -> None:
    prey = [m.id for m in d.mons(1 - me) if m.card.sub != "token" and m.id != one]
    Y.choose(d, me, cid, "tribute", prey, "golem_lands", me, cid, one)


@step
def golem_lands(d: Duel, me: int, cid: str, one: str, two: str) -> None:
    d.summoned = True
    for c in (one, two):
        Y.spend(d, 1 - me, c)
    d.hand[me].remove(cid)
    Y.land(d, 1 - me, cid, ATK, "special")


def _fires_one(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.spend(d, me, picks[0])
    Y.link(d, me, cid, "five_hundred", ())


@step
def five_hundred(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.hurt(d, 1 - me, 500, cid)


monster("Cannon Soldier", 11384280, 4, "DARK", "Machine", 1400, 1300,
        "Give up 1 of your monsters: they take 500. As often as you like.", each_turn=False,
        use=lambda d, me, m: one_of([x.id for x in d.mons(me)]), used=_fires_one)

monster("Lava Golem", 102380, 8, "FIRE", "Fiend", 3000, 2500,
        "Tribute 2 of their monsters to give it to them, in place of your Normal Summon. Whoever controls it takes 1000 "
        "at the start of their turn.", tags="no_normal no_special", call=_golem_call, called=_golem_called,
        on={"start": lambda d, me, cid: Y.hurt(d, me, 1000, cid)})

monster("Marshmallon", 31305911, 3, "LIGHT", "Fairy", 300, 500,
        "Battle cannot destroy it. Attacked while face-down, it deals them 1000.", tags="tough",
        on={"flip": lambda d, me, cid: Y.hurt(d, 1 - me, 1000, cid) if d.active != me else None})


def _flare_guard(d: Duel, seat: int, me: Mon, m: Mon) -> bool:
    return m.id == me.id and any(x.id != me.id and x.card.race == "Pyro" for x in d.up(seat))


monster("Solar Flare Dragon", 45985838, 4, "FIRE", "Pyro", 1500, 1000,
        "At the end of your turn they take 500. It cannot be attacked while you have another Pyro monster.",
        on={"end": lambda d, me, cid: Y.hurt(d, 1 - me, 500, cid)}, guard=_flare_guard)


def _ojama_fell(d: Duel, side: int, cid: str) -> None:
    Y.hurt(d, side, 300, cid)


monster("Ojama Token", 29843092, 2, "LIGHT", "Beast", 0, 1000,
        "It cannot be tributed for a Tribute Summon. When it is destroyed, its side takes 300.", sub="token",
        tags="no_tribute", on={"fell": _ojama_fell})

# ---- Dragons


def _darkness_call(d: Duel, me: int, cid: str) -> bool:
    return any(m.card.name == "Red-Eyes Black Dragon" for m in d.up(me))


def _darkness_called(d: Duel, me: int, cid: str) -> None:
    Y.choose(d, me, cid, "tribute", [m.id for m in d.up(me) if m.card.name == "Red-Eyes Black Dragon"],
             "darkness_lands", me, cid)


@step
def darkness_lands(d: Duel, me: int, cid: str, old: str) -> None:
    Y.spend(d, me, old)
    Y.summon(d, me, cid, ATK)


monster("Red-Eyes Darkness Dragon", 96561011, 9, "DARK", "Dragon", 2400, 2000,
        "Summon it only by tributing your Red-Eyes Black Dragon. +300 ATK for each Dragon in your graveyard.",
        tags="no_normal no_special", call=_darkness_call, called=_darkness_called,
        strength=lambda d, seat, m: 300 * sum(1 for c in d.grave[seat] if d.card(c).race == "Dragon"))


def grows(into: str) -> Callable[..., None]:
    """It goes to the graveyard and the next one comes from the hand or deck."""
    def hook(d: Duel, me: int, cid: str, *_: Any) -> None:
        if [c for c in d.hand[me] + d.deck[me] if d.name[c] == into]:
            Y.choose(d, me, cid, "grow", [cid], "grown", me, into, may=True)
    return hook


@step
def grown(d: Duel, me: int, into: str, cid: Optional[str]) -> None:
    if cid is None or d.mon(cid) is None:
        return
    Y.spend(d, me, cid)
    found = sorted(c for c in d.hand[me] if d.name[c] == into) + sorted(c for c in d.deck[me] if d.name[c] == into)
    if found:
        summon_atk(d, me, found[0])


def _armed_use(d: Duel, me: int, m: Mon) -> list[tuple]:
    fuel = [d.card(c).atk for c in monsters_in(d, d.hand[me])]
    best = max(fuel, default=-1)
    return one_of([x.id for x in d.up(1 - me) if Y.attack_of(d, x) <= best])


def _armed_used(d: Duel, me: int, cid: str, picks: tuple) -> None:
    need = Y.attack_of(d, d.mon(picks[0]))
    fuel = [c for c in monsters_in(d, d.hand[me]) if d.card(c).atk >= need]
    Y.choose(d, me, cid, "discard", by_name(d, fuel), "armed_strikes", me, cid, picks)


@step
def armed_strikes(d: Duel, me: int, cid: str, picks: tuple, fuel: str) -> None:
    Y.discard(d, me, fuel)
    Y.link(d, me, cid, "destroy_picks", picks, picks)


def _armed_killed(d: Duel, me: int, cid: str, fallen: str) -> None:
    m = d.mon(cid)
    if m is not None and d.active == me:
        m.mark = 1


def _armed_end(d: Duel, me: int, cid: str) -> None:
    m = d.mon(cid)
    if m is not None and m.mark == 1:
        m.mark = 0
        grows("Armed Dragon LV7")(d, me, cid)


monster("Armed Dragon LV3", 980973, 3, "WIND", "Dragon", 1200, 900,
        "At the start of your turn it may grow into Armed Dragon LV5, from your hand or deck.",
        on={"start": grows("Armed Dragon LV5")})
monster("Armed Dragon LV5", 46384672, 5, "WIND", "Dragon", 2400, 1700,
        "Once a turn, discard a monster: destroy 1 of their face-up monsters with that much ATK or less. At the end of "
        "your turn, if it destroyed a monster in battle, it may grow into Armed Dragon LV7.",
        use=_armed_use, used=_armed_used, on={"killed": _armed_killed, "end": _armed_end})


def _lv7_use(d: Duel, me: int, m: Mon) -> list[tuple]:
    if not d.up(1 - me):
        return []
    least = min(Y.attack_of(d, x) for x in d.up(1 - me))
    return one_of(by_name(d, monsters_in(d, d.hand[me], lambda c: c.atk >= least)))


def _lv7_used(d: Duel, me: int, cid: str, picks: tuple) -> None:
    most = d.card(picks[0]).atk
    Y.discard(d, me, picks[0])
    Y.link(d, me, cid, "destroy_weaker", (str(most),))


@step
def destroy_weaker(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.destroy(d, [m.id for m in d.up(1 - me) if Y.attack_of(d, m) <= int(picks[0])])


monster("Armed Dragon LV7", 73879377, 7, "WIND", "Dragon", 2800, 1000,
        "Only Armed Dragon LV5 brings it out. Once a turn, discard a monster: destroy all their face-up monsters with "
        "that much ATK or less.", tags="no_normal no_special", use=_lv7_use, used=_lv7_used)


monster("Spear Dragon", 31553716, 4, "WIND", "Dragon", 1900, 0,
        "Pierces defence. After it attacks, it turns to defence.", tags="pierce kneels")

monster("Cave Dragon", 93220472, 4, "WIND", "Dragon", 2000, 100, "It cannot attack unless you have another Dragon.",
        tags="own_lock", lock=lambda d, side, seat, m: sum(1 for x in d.up(seat) if x.card.race == "Dragon") < 2)

monster("Masked Dragon", 39191307, 3, "FIRE", "Dragon", 1400, 1100,
        "When battle destroys it: you may summon a Dragon with 1500 ATK or less from your deck, in attack.",
        on={"slain": recruit(lambda c: c.race == "Dragon" and c.atk <= 1500 and "no_special" not in c.tags)})


monster("Decoy Dragon", 2732323, 2, "FIRE", "Dragon", 300, 200,
        "When they attack it: your strongest Dragon of level 7 or higher comes out of your graveyard, and the attack goes "
        "at that one instead.", tags="decoy")

monster("Exploder Dragon", 20586572, 3, "EARTH", "Dragon", 1000, 0,
        "When battle destroys it, the monster that did it falls too. Nobody takes damage when it attacks.",
        tags="painless takes_along")


@step
def freeze(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = d.mon(picks[0])
    if m is None:
        return
    if "shy" in m.card.tags and m.pos != SET:
        Y.destroy(d, picks)
        return
    m.tired = d.flags[("held", m.id)] = d.turn + 1


monster("Blizzard Dragon", 61802346, 4, "WATER", "Dragon", 1800, 1000,
        "Once a turn: 1 of their monsters can neither attack nor change how it stands through their next turn.",
        use=lambda d, me, m: one_of([x.id for x in d.mons(1 - me) if d.flags.get(("held", x.id), -1) <= d.turn]),
        used=lambda d, me, cid, picks: Y.link(d, me, cid, "freeze", picks, picks))


def _behemoth_sent(d: Duel, me: int, cid: str) -> None:
    if ("risen", cid) not in d.flags:
        d.flags[("rises", cid)] = d.turn


def _behemoth_rises(d: Duel, me: int, cid: str) -> None:
    d.flags.pop(("rises", cid), None)
    if cid in d.grave[me] and d.may_come(me):
        d.flags[("risen", cid)] = -1  # for the rest of the match
        m = Y.summon(d, me, cid, DEF)
        if m is not None:
            m.base = (1000, 1000)


monster("Twin-Headed Behemoth", 43586926, 3, "WIND", "Dragon", 1500, 1200,
        "Once a match, when it is destroyed it comes back at the end of the turn, in defence, with 1000 ATK and DEF.",
        on={"fell": _behemoth_sent, "end_in_grave": _behemoth_rises})



def _calls(name: str) -> dict[str, Any]:
    """The hooks of a monster that gives itself up to bring ``name`` from the hand."""
    def used(d: Duel, me: int, cid: str, picks: tuple) -> None:
        Y.spend(d, me, cid)
        Y.link(d, me, cid, "named_from_hand", (name,))
    return {"use": lambda d, me, m: [()] if not d.flag("no_summon", me) and any(d.name[c] == name for c in d.hand[me]) else [], "used": used}


@step
def named_from_hand(d: Duel, me: int, cid: str, picks: tuple) -> None:
    held = sorted(c for c in d.hand[me] if d.name[c] == picks[0])
    if held:
        Y.summon(d, me, held[0], ATK)


monster("Black Dragon's Chick", 36262024, 1, "DARK", "Dragon", 800, 500,
        "Give it up: summon Red-Eyes Black Dragon from your hand.", **_calls("Red-Eyes Black Dragon"))

monster("Kaibaman", 34627841, 3, "LIGHT", "Warrior", 200, 700,
        "Give it up: summon Blue-Eyes White Dragon from your hand.", **_calls("Blue-Eyes White Dragon"))


def _stone_calls(d: Duel, me: int, cid: str) -> None:
    for big in by_name(d, monsters_in(d, d.deck[me], lambda c: c.name == "Blue-Eyes White Dragon"))[:1]:
        Y.later(d, "from_deck", me, big)


monster("The White Stone of Legend", 79814787, 1, "LIGHT", "Dragon", 300, 250,
        "When it goes to the graveyard, from wherever it was: take Blue-Eyes White Dragon from your deck.",
        on={"buried": _stone_calls})

monster("Five-Headed Dragon", 99267150, 12, "DARK", "Dragon", 5000, 5000,
        "Dragon's Mirror makes it of 5 Dragons. Only a LIGHT monster can destroy it in battle.", sub="fusion", tags="fears_light no_special")


def _dragons(d: Duel, me: int) -> list[str]:
    return [m.id for m in d.mons(me) if m.card.race == "Dragon"] + by_id(d, monsters_in(
        d, d.grave[me], lambda c: c.race == "Dragon"))


def by_id(d: Duel, cids: list[str]) -> list[str]:
    return sorted(cids, key=lambda c: (d.name[c], c))


def _mirror_picks(d: Duel, me: int, cid: str) -> list[tuple]:
    return [()] if not d.flag("no_summon", me) and len(_dragons(d, me)) >= 5 and any(d.name[x] == "Five-Headed Dragon" for x in d.extra[me]) else []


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


def _captain(d: Duel, me: int, cid: str) -> None:
    if d.may_come(me):
        Y.choose(d, me, cid, "summon", by_name(d, monsters_in(
            d, d.hand[me], lambda c: c.level <= 4 and "no_special" not in c.tags)), "from_hand_atk", me, may=True)


@step
def from_hand_atk(d: Duel, me: int, pick: Optional[str]) -> None:
    if pick is not None:
        Y.summon(d, me, pick, ATK)


monster("Marauding Captain", 2460565, 3, "EARTH", "Warrior", 1200, 400,
        "When you Normal Summon it, summon a level 4 or lower monster from your hand. Your other Warriors cannot be "
        "attacked.", on={"normal": _captain},
        guard=lambda d, seat, me, m: m.id != me.id and m.pos != SET and m.card.race == "Warrior")


monster("Elemental HERO Wildheart", 86188410, 4, "EARTH", "Warrior", 1500, 1600, "Traps do nothing to it.",
        tags="past_traps")


def hero(c: Card) -> bool:
    return "HERO" in c.name


def _stratos(d: Duel, me: int, cid: str) -> None:
    others = sum(1 for m in d.up(me) if hero(m.card) and m.id != cid)
    backs = [p[0] for p in any_back(d, me, cid)] if others else []
    Y.choose(d, me, cid, "hero", backs + by_name(d, monsters_in(d, d.deck[me], hero)), "stratos_calls", me, cid, others, may=True)


@step
def stratos_calls(d: Duel, me: int, cid: str, left: int, pick: Optional[str]) -> None:
    if pick is None:
        return
    if pick in d.deck[me]:
        from_deck(d, me, pick)
        return
    Y.destroy(d, [pick])
    if left > 1:
        Y.choose(d, me, cid, "destroy", [p[0] for p in any_back(d, me, cid)], "stratos_calls", me, cid, left - 1, may=True)


monster("Elemental HERO Stratos", 40044918, 4, "WIND", "Warrior", 1800, 300,
        "When summoned: take a HERO from your deck, or destroy 1 spell or trap for each other HERO you have.",
        on={"normal": _stratos, "special": _stratos})

monster("Amazoness Swords Woman", 94004268, 4, "EARTH", "Warrior", 1500, 1600,
        "They take the battle damage you would take from its battles.", tags="turns_pain")


monster("Warrior Lady of the Wasteland", 5438492, 4, "EARTH", "Warrior", 1100, 1200,
        "When battle destroys it: you may summon an EARTH Warrior with 1500 ATK or less from your deck, in attack.",
        on={"slain": recruit(lambda c: c.race == "Warrior" and c.attribute == "EARTH" and c.atk <= 1500
                             and "no_special" not in c.tags)})

monster("Obnoxious Celtic Guard", 52077741, 4, "EARTH", "Warrior", 1400, 1200,
        "Battle with a monster of 1900 ATK or more cannot destroy it.", tags="stubborn")


def _exile_used(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.spend(d, me, cid)
    Y.link(d, me, cid, "destroy_picks", picks, picks)


monster("Exiled Force", 74131780, 4, "EARTH", "Warrior", 1000, 1000,
        "Give it up: destroy 1 monster.", use=lambda d, me, m: any_monster(d, me, m.id), used=_exile_used)


def _zaloog(d: Duel, me: int, cid: str, direct: bool) -> None:
    if d.hand[1 - me]:
        Y.choose(d, me, cid, "steal", ["hand", "deck"], "zaloog_steals", me)
    else:
        zaloog_steals(d, me, "deck")


@step
def zaloog_steals(d: Duel, me: int, where: str) -> None:
    foe = 1 - me
    if where == "hand":
        Y.discard_blind(d, foe)
        return
    for _ in range(2):
        if d.deck[foe]:
            cid = d.deck[foe].pop()
            d.shown = True
            Y.bury(d, cid)
            d.say("mill", foe, cid)


monster("Don Zaloog", 76922029, 4, "DARK", "Warrior", 1400, 1500,
        "When it deals battle damage: they lose a random card from their hand, or the top 2 of their deck.",
        on={"hurt": _zaloog})

monster("Mataza the Zapper", 22609617, 3, "DARK", "Warrior", 1300, 800, "It attacks twice each turn.", tags="twice")

monster("Mystic Swordsman LV2", 47507260, 2, "EARTH", "Warrior", 900, 0,
        "It destroys a face-down monster it attacks without turning it up.", tags="quiet_kill")

monster("Command Knight", 10375182, 4, "FIRE", "Warrior", 1200, 1900,
        "Your Warriors have +400 ATK. It cannot be attacked while you have another monster.",
        aura=lambda d, side, seat, m: 400 if side == seat and m.card.race == "Warrior" else 0,
        guard=lambda d, seat, me, m: m.id == me.id and len(d.mons(seat)) > 1)

monster("Goblin Attack Force", 78658564, 4, "EARTH", "Warrior", 2300, 0,
        "After it attacks it turns to defence, and stays so through your next turn.", tags="tires")

monster("Blade Knight", 39507162, 4, "LIGHT", "Warrior", 1600, 1000,
        "+400 ATK while you hold 1 card or none.",
        strength=lambda d, seat, m: 400 if len(d.hand[seat]) <= 1 else 0)


def _zombyra(d: Duel, me: int, cid: str, fallen: str) -> None:
    m = d.mon(cid)
    if m is not None:
        m.plus -= 200


monster("Zombyra the Dark", 88472456, 4, "DARK", "Warrior", 2100, 500,
        "It cannot attack directly. It loses 200 ATK each time it destroys a monster in battle.",
        tags="no_direct", on={"killed": _zombyra})

# ================================================================================================ spells

spell("Pot of Greed", 55144522, "normal", "Draw 2 cards.", do=lambda d, me, cid, p: Y.draw(d, me, 2))


def _charity(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.draw(d, me, 3)
    if d.over is None:
        Y.choose(d, me, cid, "discard", list(d.hand[me]), "charity_second", me, cid)


@step
def charity_second(d: Duel, me: int, cid: str, one: str) -> None:
    Y.discard(d, me, one)
    Y.choose(d, me, cid, "discard", list(d.hand[me]), "pay_card", me)


spell("Graceful Charity", 79571449, "normal", "Draw 3 cards, then discard 2.", do=_charity)

spell("Heavy Storm", 19613556, "normal", "Destroy every spell and trap on the field.",
      picks=lambda d, me, cid: [()] if any_back(d, me, cid) else [], hits=backs_hit,
      do=lambda d, me, cid, p: Y.destroy(d, backs_hit(d, me, cid, ())))

spell("Mystical Space Typhoon", 5318639, "quick", "Destroy 1 spell or trap.", answers="stays end hit",
      picks=any_back, do=destroy_picks)

spell("Dark Hole", 53129443, "normal", "Destroy every monster on the field.",
      **destroys(lambda d, me: d.mons(0) + d.mons(1)))

spell("Smashing Ground", 97169186, "normal", "Destroy their face-up monster with the highest DEF.",
      picks=lambda d, me, cid: _most(d, d.up(1 - me), Y.defence_of), do=destroy_picks, tags="kills")


def _most(d: Duel, mons: list[Mon], what: Callable[[Duel, Mon], int]) -> list[tuple]:
    best = max((what(d, m) for m in mons), default=0)
    return one_of([m.id for m in mons if what(d, m) == best])


spell("Lightning Vortex", 69162969, "normal", "Discard 1 card: destroy all their face-up monsters.",
      discard=lambda d, me: d.hand[me], **destroys(lambda d, me: d.up(1 - me)))


def _rise_picks(d: Duel, me: int, cid: str) -> list[tuple]:
    if not d.may_come(me):
        return []
    dead = by_name(d, risable(d, d.grave[me])) + by_name(d, risable(d, d.grave[1 - me]))
    return [(c, pos) for c in dead for pos in (ATK, DEF)]


def _reborn(d: Duel, me: int, cid: str, picks: tuple) -> None:
    if any(picks[0] in g for g in d.grave):
        Y.summon(d, me, picks[0], picks[1])


spell("Monster Reborn", 83764719, "normal", "Summon 1 monster from either graveyard, in attack or defence.",
      picks=_rise_picks, do=_reborn)


def _own_dead(d: Duel, me: int, cid: str) -> list[tuple]:
    return one_of(by_name(d, risable(d, d.grave[me]))) if d.may_come(me) else []


def _raise_held(d: Duel, me: int, cid: str, picks: tuple) -> None:
    b = d.spell(cid)
    if picks[0] in d.grave[me] and b is not None and Y.summon(d, me, picks[0], ATK) is not None:
        b.on = picks[0]


def _falls_with(d: Duel, seat: int, b: Back) -> None:
    if b.on:
        mon, b.on = b.on, ""
        Y.destroy(d, [mon])


spell("Premature Burial", 70828912, "equip", "Pay 800: summon 1 monster from your graveyard in attack. If this card "
      "goes, so does the monster.", pay=lambda d, me: 800, picks=_own_dead, do=_raise_held, gone=_falls_with,
      held="It brought back {it}: if this card goes, so does the monster.")


def _steal(d: Duel, me: int, cid: str, picks: tuple) -> None:
    b, m = d.spell(cid), d.mon(picks[0])
    if m is None or m.pos == SET:
        return
    if "shy" in m.card.tags:
        Y.destroy(d, picks)
    elif Y.give(d, m.id, me):
        b.on = m.id


def _steal_over(d: Duel, seat: int, b: Back) -> None:
    if b.on:
        mon, b.on = b.on, ""
        if not Y.give(d, mon, 1 - seat):
            Y.destroy(d, [mon])


spell("Snatch Steal", 45986603, "equip", "Take 1 of their face-up monsters while this card stays. They gain 1000 at "
      "the start of each of their turns.", picks=lambda d, me, cid: one_of([m.id for m in d.up(1 - me)]) if d.room(me)
      else [], do=_steal, gone=_steal_over,
      held="It holds {it}: when this card goes, the monster goes back. They gain 1000 at the start of each of their turns.",
      on={"their_start": lambda d, me, cid: Y.heal(d, 1 - me, 1000, cid)})


def _crossout(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = d.mon(picks[0])
    if m is None or m.pos != SET:
        return
    name, flips = d.name[m.id], m.card.sub == "flip"
    Y.banish(d, m.id)
    if flips:
        for seat in (0, 1):
            for c in [c for c in d.deck[seat] if d.name[c] == name]:
                Y.banish(d, c)


spell("Nobleman of Crossout", 71044499, "normal", "Banish 1 face-down monster. If it has a flip effect, every copy in "
      "both decks is banished too.", do=_crossout,
      picks=lambda d, me, cid: one_of([m.id for s in (1 - me, me) for m in d.mons(s) if m.pos == SET]))


def _meta_picks(d: Duel, me: int, cid: str) -> list[tuple]:
    if d.flag("no_summon", me):
        return []
    forms = {}
    for x in d.extra[me]:
        forms.setdefault(d.card(x).level, x)
    return [(m.id, forms[m.card.level]) for m in d.mons(me) if m.card.level in forms]


def _metamorphosis(d: Duel, me: int, cid: str, picks: tuple) -> None:
    if picks[0] in d.extra[me]:
        Y.summon(d, me, picks[0], ATK)


def _give_first(d: Duel, me: int, cid: str, picks: tuple) -> tuple:
    Y.spend(d, me, picks[0])
    return picks[1:]


spell("Metamorphosis", 46411259, "normal", "Give up 1 of your monsters: a fusion monster of the same level comes from "
      "your extra deck.", picks=_meta_picks, give=_give_first, do=_metamorphosis, hits=lambda d, me, cid, p: ())


def _goats(d: Duel, me: int, cid: str, picks: tuple) -> None:
    d.flags[("no_summon", me)] = d.turn
    made = [Y.token(d, me, "Sheep Token", DEF) for _ in range(min(4, d.room(me)))]
    Y.arrive(d, me, tuple(m.id for m in made if m), "special")


spell("Scapegoat", 73915051, "quick", "Four Sheep (0/0) come to your side in defence. On the turn you play it you summon "
      "no other monster; you may still set one.", answers="attack end hit", tags="dusk", do=_goats,
      picks=lambda d, me, cid: [()] if d.room(me) >= 4 and not d.flag("came", me) else [])

spell("Book of Moon", 14087893, "quick", "Turn 1 face-up monster face-down in defence.", answers="attack summon hit",
      picks=lambda d, me, cid: [(m.id,) for m in ups(d, 1 - me, me) if m.card.sub != "token"], do=moon)


def _swords(d: Duel, me: int, cid: str, picks: tuple) -> None:
    b = d.spell(cid)
    b.mark = 3
    for m in d.mons(1 - me):
        if m.pos == SET:
            Y.turn_up(d, m, DEF)
            Y.fire(d, 1 - me, m.id, "flip")


def _swords_fade(d: Duel, me: int, cid: str) -> None:
    b = d.spell(cid)
    if b is not None:
        b.mark -= 1
        if b.mark <= 0:
            Y.destroy(d, [cid])


spell("Swords of Revealing Light", 72302403, "continuous", "Turn all their monsters face-up. They cannot attack for 3 "
      "of their turns.", do=_swords, lock=lambda d, side, seat, m: seat != side, on={"their_end": _swords_fade})


def _exchange(d: Duel, me: int, cid: str, picks: tuple) -> None:
    d.flags[("lent", me)] = d.flags[("lent", picks[0])] = d.flags[("no_battle", me)] = d.turn


spell("Soul Exchange", 68005187, "normal", "This turn you may tribute 1 of their monsters as if it were yours. You "
      "cannot attack this turn.", do=_exchange,
      picks=lambda d, me, cid: one_of([m.id for m in d.mons(1 - me) if "no_tribute" not in m.card.tags])
      if d.phase == "main" and not d.summoned else [])


def _borrow(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = d.mon(picks[-1])
    if m is None or d.side(m.id) == me or m.pos == SET:
        return
    if "shy" in m.card.tags:
        Y.destroy(d, [m.id])
    elif Y.give(d, m.id, me):
        m.home = 1 - me


spell("Brain Control", 87910978, "normal", "Pay 800: take 1 of their face-up monsters until the end of the turn.",
      pay=lambda d, me: 800, picks=lambda d, me, cid: one_of([m.id for m in d.up(1 - me)]) if d.room(me) else [],
      do=_borrow)


def _controller_picks(d: Duel, me: int, cid: str) -> list[tuple]:
    out = [(m.id,) for m in d.up(1 - me) if not (m.pos == DEF and Y.held_down(d, m))]
    out += [(mine.id, m.id) for mine in d.mons(me) for m in d.up(1 - me)]
    return out


def _controller_gives(d: Duel, me: int, cid: str, picks: tuple) -> tuple:
    if len(picks) == 1:
        return picks
    Y.spend(d, me, picks[0])
    return ("take", picks[1])


def _controller(d: Duel, me: int, cid: str, picks: tuple) -> None:
    if picks[0] == "take":
        _borrow(d, me, cid, picks)
        return
    m = d.mon(picks[0])
    if m is None or m.pos == SET:
        return
    if "shy" in m.card.tags:
        Y.destroy(d, picks)
        return
    m.pos = OPPOSITE[m.pos]
    d.say("turn", d.side(m.id), m.id, m.pos)


spell("Enemy Controller", 98045062, "quick", "Change how 1 of their face-up monsters stands. Or give up 1 of your "
      "monsters: take 1 of theirs until the end of the turn.", answers="attack hit", picks=_controller_picks,
      give=_controller_gives, do=_controller, hits=lambda d, me, cid, p: p[-1:])


def _poison(d: Duel, me: int, cid: str, picks: tuple) -> None:
    if picks[0] == "heal":
        Y.heal(d, me, 1200, cid)
    else:
        Y.hurt(d, 1 - me, 800, cid)


spell("Poison of the Old Man", 8842266, "quick", "Gain 1200, or they take 800.", answers="attack end hit",
      picks=lambda d, me, cid: [("hurt",), ("heal",)], do=_poison)


def _strike(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.hurt(d, 1 - me, 400 * (len(d.chain) + 1), cid)


spell("Chain Strike", 91623717, "quick", "Play it on top of a chain: they take 400 for each card in the chain, this one "
      "too.", answers="chain", do=_strike, picks=lambda d, me, cid: [()] if d.chain else [])


def _cannon_grows(d: Duel, me: int, cid: str) -> None:
    b = d.spell(cid)
    if b is not None:
        b.mark += 1


def _cannon_fires(d: Duel, me: int, cid: str, picks: tuple) -> None:
    b = d.spell(cid)
    n = b.mark
    Y.leave(d, cid)
    Y.bury(d, cid)
    Y.hurt(d, 1 - me, 1000 * n, cid)


spell("Wave-Motion Cannon", 38992735, "continuous", "It charges at the start of each of your turns. Give it up: they "
      "take 1000 for each charge.", on={"start": _cannon_grows}, use=lambda d, me, b: [()] if b.mark else [],
      used=_cannon_fires)


PEACE = 100


def _peace_asks(d: Duel, me: int, cid: str) -> None:
    if d.lp[me] > PEACE:
        Y.choose(d, me, cid, f"pay {PEACE}", ["yes"], "peace_paid", me, cid, may=True)
    else:
        Y.destroy(d, [cid])


@step
def peace_paid(d: Duel, me: int, cid: str, yes: Optional[str]) -> None:
    if yes is None:
        Y.destroy(d, [cid])
    else:
        d.lp[me] -= PEACE
        d.say("pay", me, PEACE, cid)


spell("Messenger of Peace", 44656491, "continuous", "Monsters with 1500 ATK or more cannot attack. At the start of your "
      f"turn pay {PEACE} or it is destroyed.", lock=lambda d, side, seat, m: Y.attack_of(d, m) >= 1500, on={"start": _peace_asks})


def _kneel_all(d: Duel, me: int, cid: str, picks: tuple) -> None:
    for m in ups(d, 0, 1):
        if m.pos == ATK and Y.held_down(d, m):
            m.pos = DEF
            d.say("turn", d.side(m.id), m.id, DEF)


spell("Level Limit - Area B", 3136426, "continuous", "Face-up monsters of level 4 and up stand in defence.",
      tags="kneel", aura=lambda d, side, seat, m: 0, do=_kneel_all)


def _stamp_picks(d: Duel, me: int, cid: str) -> list[tuple]:
    return any_back(d, me, cid) if any(m.card.race == "Dragon" for m in d.up(me)) else []


def _stamp(d: Duel, me: int, cid: str, picks: tuple) -> None:
    side = d.side(picks[0])
    if Y.destroy(d, picks):
        Y.hurt(d, side, 500, cid)


spell("Stamping Destruction", 81385346, "normal", "While you have a Dragon: destroy 1 spell or trap, and its side takes "
      "500.", picks=_stamp_picks, do=_stamp)

spell("Cards of Consonance", 39701395, "normal", "Discard a Dragon with 1000 ATK or less: draw 2 cards.",
      discard=lambda d, me: monsters_in(d, d.hand[me], lambda c: c.race == "Dragon" and c.atk <= 1000),
      do=lambda d, me, cid, p: Y.draw(d, me, 2))


def _blues(d: Duel, me: int) -> list[Mon]:
    return [m for m in d.up(me) if m.card.name == "Blue-Eyes White Dragon" and m.hits == 0]


def _burst(d: Duel, me: int, cid: str, picks: tuple) -> None:
    for m in _blues(d, me):
        d.flags[("held", m.id)] = d.turn
    Y.destroy(d, [m.id for m in d.mons(1 - me)])


spell("Burst Stream of Destruction", 17655904, "normal", "Blue-Eyes White Dragon destroys all their monsters instead of "
      "attacking this turn.", do=_burst, tags="kills", hits=lambda d, me, cid, p: tuple(m.id for m in d.mons(1 - me)),
      picks=lambda d, me, cid: [()] if _blues(d, me) and d.mons(1 - me) else [])

spell("Ancient Rules", 10667321, "normal", "Summon a monster of level 5 or higher that has no effect from your hand.",
      picks=lambda d, me, cid: one_of(by_name(d, monsters_in(d, d.hand[me], lambda c: c.sub == "normal" and c.level >= 5)))
      if d.may_come(me) else [], do=lambda d, me, cid, p: Y.summon(d, me, p[0], ATK) if p[0] in d.hand[me] else None)


def _wingbeat(d: Duel, me: int, cid: str, picks: tuple) -> None:
    if d.side(picks[0]) == me:
        Y.bounce(d, picks[0])
        Y.destroy(d, backs_hit(d, me, cid, ()))


spell("A Wingbeat of Giant Dragon", 28596933, "normal", "Return 1 of your Dragons of level 5 or higher to your hand: "
      "destroy every spell and trap on the field.", do=_wingbeat, hits=backs_hit,
      picks=lambda d, me, cid: one_of([m.id for m in d.up(me) if m.card.race == "Dragon" and m.card.level >= 5])
      if any_back(d, me, cid) else [])

spell("Mountain", 50913601, "field", "Dragons, Winged Beasts and Thunder monsters have +200 ATK.",
      aura=lambda d, side, seat, m: 200 if m.card.race in ("Dragon", "Winged Beast", "Thunder") else 0)

spell("Trade-In", 38120068, "normal", "Discard a level 8 monster: draw 2 cards.",
      discard=lambda d, me: monsters_in(d, d.hand[me], eighth), do=lambda d, me, cid, p: Y.draw(d, me, 2))


def _army(d: Duel, me: int, cid: str, picks: tuple) -> None:
    Y.choose(d, me, cid, "take", by_name(d, monsters_in(
        d, d.deck[me], lambda c: c.race == "Warrior" and c.level <= 4)), "from_deck", me)


spell("Reinforcement of the Army", 32807846, "normal", "Take a level 4 or lower Warrior from your deck.", do=_army)


spell("The Warrior Returning Alive", 95281259, "normal", "Take a Warrior from your graveyard.", do=to_your_hand,
      picks=lambda d, me, cid: one_of(by_name(d, monsters_in(d, d.grave[me], warrior))))

spell("The A. Forces", 403847, "continuous", "Your Warriors have +200 ATK for each Warrior you have.",
      aura=lambda d, side, seat, m: 200 * sum(1 for x in d.up(seat) if x.card.race == "Warrior")
      if side == seat and m.card.race == "Warrior" else 0)


def _rush(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = d.mon(picks[0])
    if m is not None and m.pos != SET:
        m.temp += 700


spell("Rush Recklessly", 70046172, "quick", "1 monster gains 700 ATK until the end of the turn.", answers="attack",
      picks=any_up, do=_rush)


def _axe(d: Duel, me: int, cid: str, picks: tuple) -> None:
    b, m = d.spell(cid), d.mon(picks[0])
    if m is not None and m.pos != SET:
        b.on, m.plus = m.id, m.plus + 1000


def _axe_off(d: Duel, seat: int, b: Back) -> None:
    m = d.mon(b.on) if b.on else None
    if m is not None:
        m.plus -= 1000


spell("Axe of Despair", 40619825, "equip", "1 of your monsters has +1000 ATK.", do=_axe, gone=_axe_off,
      picks=lambda d, me, cid: one_of([m.id for m in d.up(me)]))

# ---- an answer to an answer

spell("My Body as a Shield", 69279219, "quick", "When a card would destroy your monsters: pay 1500 to undo it.",
      answers="saves", pay=lambda d, me: 1500, picks=lambda d, me, cid: [()] if d.chain else [], do=lambda d, me, cid, p: Y.negate(d, me))

# ================================================================================================ traps


def attacker(d: Duel) -> Optional[Mon]:
    return d.mon(d.attack[0]) if d.attack else None


trap("Mirror Force", 44095762, "normal", "When they attack: destroy all their monsters that stand in attack.",
     answers="attack", own_turn=False, **destroys(lambda d, me: [m for m in d.up(1 - me) if m.pos == ATK]))

trap("Sakuretsu Armor", 56120475, "normal", "When they attack: destroy the attacker.", answers="attack",
     own_turn=False, **destroys(lambda d, me: [m for m in d.up(1 - me) if m is attacker(d)]))


def _cylinder(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = attacker(d)
    if m is not None and not Y.past_traps(d, m):
        d.attack[2] = False
        Y.hurt(d, 1 - me, Y.attack_of(d, m), cid)


trap("Magic Cylinder", 62279055, "normal", "When they attack: stop the attack, and they take the attacker's ATK.",
     answers="attack", own_turn=False, do=_cylinder,
     picks=lambda d, me, cid: [()] if attacker(d) and not Y.past_traps(d, attacker(d)) else [])


trap("Dimension Wall", 67095270, "normal", "When they attack: they take the battle damage you would take.",
     answers="attack", own_turn=False, do=shield("turned"))


def _waboku(d: Duel, me: int, cid: str, picks: tuple) -> None:
    d.flags[("unhurt", me)] = d.flags[("safe", me)] = d.turn


trap("Waboku", 12607053, "normal", "This turn battle cannot destroy your monsters or hurt you.", answers="attack",
     own_turn=False, do=_waboku)

trap("Torrential Tribute", 53582587, "normal", "When a monster is summoned: destroy every monster on the field.",
     answers="summon", own_turn=False, **destroys(lambda d, me: d.mons(0) + d.mons(1)))


def _hole_picks(d: Duel, me: int, cid: str) -> list[tuple]:
    if d.moment is None:
        return []
    big = [d.mon(c) for c in d.moment[2] if d.side(c) == 1 - me]
    return [()] if any(m.pos != SET and Y.attack_of(d, m) >= 1500 and not Y.past_traps(d, m) for m in big) else []


def _hole(d: Duel, me: int, cid: str, picks: tuple) -> None:
    for c in d.moment[2] if d.moment else ():
        m = d.mon(c)
        if m is not None and d.side(c) == 1 - me and m.pos != SET and Y.attack_of(d, m) >= 1500 and not Y.past_traps(d, m):
            Y.banish(d, c)


trap("Bottomless Trap Hole", 29401950, "normal", "When they summon a monster with 1500 ATK or more: banish it.",
     answers="summon", own_turn=False, picks=_hole_picks, do=_hole)


def _ring(d: Duel, me: int, cid: str, picks: tuple) -> None:
    m = d.mon(picks[0])
    if m is not None and m.pos != SET:
        n = Y.attack_of(d, m)
        Y.destroy(d, picks)
        Y.hurt_both(d, n, cid)


trap("Ring of Destruction", 83555666, "normal", "Destroy 1 face-up monster. Both players take its ATK.",
     answers="attack summon hit", picks=any_up, do=_ring, tags="kills")

trap("Call of the Haunted", 97077563, "continuous", "Summon 1 monster from your graveyard in attack. If this card goes, "
     "so does the monster, and the other way round.", answers="attack end", picks=_own_dead, do=_raise_held,
     gone=_falls_with, held="It brought back {it}: if one of the two goes, so does the other.")


def _solemn_picks(d: Duel, me: int, cid: str) -> list[tuple]:
    if d.chain:
        return [()] if d.chain[-1][1] != me else []
    return [()] if d.moment is not None and d.moment[0] == "summon" else []


def _solemn(d: Duel, me: int, cid: str, picks: tuple) -> None:
    if d.chain:
        Y.negate(d, me)
    elif d.moment is not None:
        for c in d.moment[2]:
            d.flags[("mute", c)] = d.turn
        Y.destroy(d, d.moment[2])


trap("Solemn Judgment", 41420027, "counter", "Pay half your life points: undo a summon, a spell or a trap, and destroy "
     "it.", answers="summon spell trap", own_turn=False, pay=lambda d, me: d.lp[me] // 2, picks=_solemn_picks, do=_solemn)

trap("Seven Tools of the Bandit", 3819470, "counter", "Pay 1000: undo a trap and destroy it.", answers="trap",
     own_turn=False, pay=lambda d, me: 1000, do=lambda d, me, cid, p: Y.negate(d, me))

trap("Compulsory Evacuation Device", 94192409, "normal", "Return 1 monster to its owner's hand.",
     answers="attack summon hit", picks=any_monster, do=bounce_picks)


def _dust(d: Duel, me: int, cid: str, picks: tuple) -> None:
    if Y.destroy(d, picks) and d.back_room(me):
        Y.choose(d, me, cid, "lay", [c for c in d.hand[me] if d.card(c).kind != "monster" and d.card(c).sub != "field"],
                 "laid_down", me, may=True)


@step
def laid_down(d: Duel, me: int, pick: Optional[str]) -> None:
    if pick is not None:
        d.hand[me].remove(pick)
        Y.lay(d, me, pick)


trap("Dust Tornado", 60082869, "normal", "Destroy 1 of their spells or traps. Then you may lay a spell or trap from your "
     "hand face-down.", answers="stays end hit", do=_dust, picks=lambda d, me, cid: one_of([b.id for b in d.backs(1 - me)]))

trap("Raigeki Break", 4178474, "normal", "Discard 1 card: destroy 1 card on the field.", answers="attack summon end hit",
     discard=lambda d, me: d.hand[me], do=destroy_picks, tags="kills",
     picks=lambda d, me, cid: any_monster(d, me, cid) + any_back(d, me, cid))


def _breath_picks(d: Duel, me: int, cid: str) -> list[tuple]:
    return one_of([m.id for m in d.mons(me) if m.card.race == "Dragon"]) if d.up(1 - me) else []


def _breath_gives(d: Duel, me: int, cid: str, picks: tuple) -> tuple:
    n = Y.attack_of(d, d.mon(picks[0]))
    Y.spend(d, me, picks[0])
    return (str(n),)


def _scorched(d: Duel, picks: tuple) -> tuple:
    return tuple(m.id for m in ups(d, 0, 1) if Y.defence_of(d, m) <= int(picks[0]) and not Y.past_traps(d, m))


trap("Burst Breath", 80163754, "normal", "Give up 1 of your Dragons: destroy every face-up monster whose DEF is no more "
     "than its ATK.", answers="attack summon hit", picks=_breath_picks, give=_breath_gives, tags="kills",
     hits=lambda d, me, cid, p: _scorched(d, p), do=lambda d, me, cid, p: Y.destroy(d, _scorched(d, p)))

trap("Just Desserts", 24068492, "normal", "They take 500 for each monster they have.", answers="end hit",
     picks=lambda d, me, cid: [()] if d.mons(1 - me) else [],
     do=lambda d, me, cid, p: Y.hurt(d, 1 - me, 500 * len(d.mons(1 - me)), cid))


def _barrel(d: Duel, me: int, cid: str, picks: tuple) -> None:
    foe = 1 - me
    Y.hurt(d, foe, 200 * (len(d.hand[foe]) + len(d.mons(foe)) + len(d.backs(foe))), cid)


trap("Secret Barrel", 27053506, "normal", "They take 200 for each card in their hand and on their side.",
     answers="end hit", do=_barrel)


def _ojamas(d: Duel, me: int, cid: str, picks: tuple) -> None:
    for _ in range(min(3, d.room(1 - me))):
        Y.token(d, 1 - me, "Ojama Token", DEF)


trap("Ojama Trio", 29843091, "normal", "Three Ojamas (0/1000) crowd onto their side in defence.", answers="end hit",
     picks=lambda d, me, cid: [()] if d.room(1 - me) >= 3 else [], do=_ojamas)

WHEEL = "Nightmare Wheel"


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
     held="It binds {it}, which can neither attack nor change how it stands, and costs them 500 at the start of each of your turns.",
     picks=lambda d, me, cid: one_of([m.id for m in d.up(1 - me)]),
     lock=lambda d, side, seat, m: any(b.on == m.id and b.card.name == WHEEL for b in d.backs(side)),
     on={"start": lambda d, me, cid: Y.hurt(d, 1 - me, 500, cid) if d.spell(cid) and d.spell(cid).on else None})

trap("Gravity Bind", 85742772, "continuous", "Monsters of level 4 and up cannot attack.", answers="attack",
     lock=lambda d, side, seat, m: m.card.level >= 4 and not Y.past_traps(d, m),
     do=lambda d, me, cid, p: _halt(d))


def _halt(d: Duel) -> None:
    m = attacker(d)
    if m is not None and m.card.level >= 4 and not Y.past_traps(d, m):
        d.attack[2] = False


def _ceasefire(d: Duel, me: int, cid: str, picks: tuple) -> None:
    n = 0
    for s in (0, 1):
        for m in d.mons(s):
            if m.pos == SET:
                Y.turn_up(d, m, DEF)
            if m.card.sub in ("effect", "flip", "fusion"):
                n += 1
    Y.hurt(d, 1 - me, 500 * n, cid)


trap("Ceasefire", 36468556, "normal", "Turn every monster face-up, without its flip effect. They take 500 for each "
     "monster with an effect.", answers="summon end hit", do=_ceasefire,
     picks=lambda d, me, cid: [()] if any(m.card.sub in ("effect", "flip", "fusion") for m in d.mons(0) + d.mons(1))
     else [])
