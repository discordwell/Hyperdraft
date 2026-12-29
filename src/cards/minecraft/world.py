"""The cards of the Minecraft table game, for ``src.engine.minecraft_core``: what each prints and what it does.

One definition a card. ``text`` is what the card says after its keywords, which the screen shows as icons
(``KEYWORDS``). A number a text names is written once: ``{n}`` is the card's ``n``, which its hooks read, ``{atk}`` and ``{hp}`` its attack and health, and
``{Zombie Child}`` is that token with its attack and health. A hook changes the world only through the core's helpers.

Asked for, 2026-12-22: what hangs on a turn says "When your turn begins" or "When your turn ends", never a word of the day.
Those ("at daybreak", "night") are for what hangs on the sun and the moon.
"""
from __future__ import annotations

import re

from src.engine import minecraft_core as C
from src.engine.minecraft_core import (
    ARMOR, BLOCK, BUILDING, EVENT, FOLK, FOREST, GEAR, HEALTH, MONSTER, TOOL, WEAPON, Card, Piece, World,
)

KEYWORDS = {
    "worker": ("Worker", "Mines the ground of its lane, instead of striking or stepping to another lane."),
    "quick": ("Quick", "May act the turn it comes."),
    "ranged": ("Ranged", "Takes no hit back when it strikes."),
    "reach": ("Reach", "Can guard against flying mobs."),
    "flies": ("Flies", "Only mobs that fly or have Reach can guard against it."),
    "climbs": ("Climbs", "Its hit passes over blocks."),
    "digs": ("Digs", "Destroys every block its hit meets, and goes on."),
    "oil": ("Oil", f"What reaches the player leaves as much oil. At {C.OIL} oil a player is compleated and loses, Bed or no Bed."),
    "burns": ("Burns", "Destroyed at daybreak if it stands in the light."),
    "glows": ("Glows", "Lights its square and the squares beside it at night."),
    "bed": ("Bed", f"When you would fall, you wake here at {HEALTH} health instead. You lose your gear, and the Bed is used up."),
}
# What a text means by the words above that it uses of something else than the card itself. The others are everyday words in
# a text: what "burns the first thing" does not have Burns.
SPOKEN = {
    "Worker": "A mob that can mine the ground of its lane, instead of striking or stepping to another lane.",
    "Oil": f"At {C.OIL} oil a player is compleated and loses, Bed or no Bed.",
    "Bed": KEYWORDS["bed"][1],
}


def _add(name: str, kind: str, price: str, atk: int = 0, hp: int = 0, keys: str = "", text: str = "", *,
         work: str = "", n: int = 0, **hooks) -> Card:
    def word(found: re.Match) -> str:
        if found[1] in ("n", "atk", "hp"):
            return str({"n": n, "atk": atk, "hp": hp}[found[1]])
        made = C.card(found[1])
        return f"{made.name} {made.atk}/{made.hp}"

    c = Card(name, kind, C.cost(price), atk, hp, frozenset(keys.split()) | ({"worker"} if work else set()),
             C.cost(work) if work else (0,) * 5, text=re.sub(r"\{([^}]+)\}", word, text), n=n, **hooks)
    C.CARDS[name] = c
    return c


def _n(name: str) -> int:
    return C.CARDS[name].n


def _foe_mobs(w: World, seat: int) -> list[str]:
    return [m.id for m in C.mobs(w, 1 - seat)]


def _any_mob(w: World, seat: int) -> list[str]:
    return _foe_mobs(w, seat) + [m.id for m in C.mobs(w, seat)]


def _foe_base(w: World, seat: int, *kinds: str) -> list[str]:
    """Pieces of the other side that stand in its base."""
    return [p for p in w.grid[1 - seat] if p and w.pieces[p].owner != seat and w.pieces[p].card.kind in (kinds or (BLOCK, BUILDING))]


def _roomy(w: World, seat: int, lit: bool | None = None) -> list[str]:
    return [f"lane{n}" for n in range(3) if C.room(w, seat, n) and (lit is None or C.lane_lit(w, n) == lit)]


# ── what crafting makes ─────────────────────────────────────────────────────
_add("Torch", BLOCK, "", hp=1, keys="glows", text="One hit puts it out.", token=True)
_add("Wall", BLOCK, "", hp=4, token=True)
_add("Bed", BUILDING, "", hp=6, keys="bed", token=True)
_add("Iron Sword", GEAR, "", atk=3, slot=WEAPON, text="Your strike deals {atk}.", token=True)

# ── folk ────────────────────────────────────────────────────────────────────
# Its job: the first worker, which feeds everything else.
_add("Steve's Helper", FOLK, "1w", 1, 3, work="1w")


def _scout_come(w: World, m: Piece) -> None:
    if m.lane is not None and not w.torch[m.lane]:
        w.torch[m.lane] = True
        C.note(w, "torch", lane=m.lane)


# Opens a dark lane to your people, and works there at once.
_add("Alex's Scout", FOLK, "1w1s", 2, 1, "quick both", "Comes in the dark too. Lights her lane as she comes.", work="1s", come=_scout_come)


def _mason_ask(w: World, m: Piece) -> list[str]:
    return [f"sq{q}" for q in range(C.SQUARES) if not w.grid[m.owner][q]]


# A worker and a wall for the price of one, where you need it.
_add("Villager Mason", FOLK, "1w1s", 1, 3, "", "As he comes, he builds a Wall in your base.", work="1s",
     ask=_mason_ask, chosen=lambda w, m, sq: C.raise_token(w, m.owner, "Wall", sq))


def _panda(w: World, m: Piece, what: str, **f) -> None:
    if what == "mined" and f["seat"] == m.owner and f["lane"] == FOREST:
        C.heal(w, m.owner, m.card.n, by=m)


# Makes the forest, the poorest lane, worth going to when you are hurt.
_add("Panda Forager", FOLK, "2w", 2, 4, "", "When you mine the forest, you heal {n}.", n=1, work="1w", hears=_panda)


def _allay_come(w: World, m: Piece) -> None:
    s = w.seats[m.owner]
    found = next((c for c in s.library if w.card(c).kind == GEAR), None)
    if found and len(s.hand) < C.HAND_LIMIT:
        s.library = tuple(c for c in s.library if c != found)
        s.hand.append(found)
        C.note(w, "draw", seat=m.owner)


# Finds the sword.
_add("Allay Courier", FOLK, "1r", 1, 1, "flies", "As it comes, it fetches the next gear card from your deck.", work="1r", come=_allay_come)
# The reward for crowding one lane.
_add("Wolf Pack", FOLK, "1w1i", 2, 3, "quick", "+1 attack for each other mob of yours in its lane.",
     own=lambda w, m: len(C.mobs(w, m.owner, m.lane)) - 1 if m.lane is not None else 0)


def _snow(w: World, m: Piece, target: str, n: int) -> None:
    t = w.pieces.get(target)
    if t and t.card.mob:
        t.frozen = t.tired = True
        C.note(w, "frozen", id=t.id)


# Holds their biggest mob for a turn.
_add("Snow Golem", FOLK, "2s", 2, 5, "reach", "A mob it hits stays tired through its next turn.", struck=_snow)
# One guard at home, so that everybody else may strike.
_add("Iron Golem", FOLK, "1s2i", 5, 7, "sentinel", "Guards all three lanes.")
_add("Village Guard", FOLK, "", 2, 3, token=True)


def _reinforce(w: World, seat: int, lane: str) -> None:
    for _ in range(_n("Village Reinforcements")):
        if C.room(w, seat, int(lane[4:])):
            C.raise_token(w, seat, "Village Guard", lane)


# Fills a broken lane in one play.
_add("Village Reinforcements", EVENT, "2w1i", text="{n} guards come into one lit lane, each a {Village Guard}.", n=2,
     aim=lambda w, seat: _roomy(w, seat, True), does=_reinforce)

# ── buildings and blocks ────────────────────────────────────────────────────
_add("Crafting Table", BUILDING, "1w", hp=3, keys="masonry", text="The Walls you craft cost 1 stone less and have {n} more health. Your Iron Sword costs 1 iron less and deals {n} more. A second one adds nothing.", n=C.MASONRY)


def _smelt(w: World, m: Piece, what: str, **f) -> None:
    if what == "mined" and f["seat"] == m.owner:
        C.gain(w, m.owner, (0, 0, m.card.n, 0, 0))


# Pays a village at work in all three lanes, and a Strip Mine.
_add("Furnace", BUILDING, "2s", hp=4, keys="glows", text="Each time you or a worker of yours mines a lane, you get {n} iron more.", n=1, hears=_smelt)


def _harvest(w: World, m: Piece) -> None:
    C.heal(w, m.owner, m.card.n, by=m)
    for o in C.mobs(w, m.owner):
        C.mend(w, o, m.card.n)


_add("Farm Plot", BUILDING, "1w1s", hp=4, text="When your turn begins, you and your mobs heal {n}.", n=2, turn_begins=_harvest)
_add("Chest", BUILDING, "2w", hp=3, text="When your turn begins, you draw a card.", turn_begins=lambda w, m: C.draw(w, m.owner))


def _along(w: World, m: Piece, lane: int) -> None:
    """Every enemy mob in a lane, and in the column of ``m``'s own base behind it, takes what ``m`` deals."""
    hit = [e for e in C.mobs(w, 1 - m.owner) if (e.sq % 3 if e.lane is None else e.lane) == lane]
    if hit:
        C.note(w, "shoots", id=m.id, target=hit[0].id, n=m.card.n)
    for e in hit:
        C.damage(w, e.id, m.card.n, m.owner)


def _tower(w: World, m: Piece) -> None:
    _along(w, m, m.sq % 3)


# Keeps one lane free of small mobs, from its ground to your back wall. Which lane is the question.
_add("Village Watchtower", BUILDING, "1w2s", hp=5, text="When your turn ends, it hits every enemy mob in its lane, and on the three squares of your base behind that lane, for {n}.", n=2, turn_ends=_tower)
# One column nothing gets past, however big it is.
_add("Iron Door", BLOCK, "1s1i", hp=8, keys="holds stops", text="A strike at it goes no further. Mobs that climb or dig must break it like any other.")
# Turns the village into an army, day and night.
_add("Beacon", BUILDING, "2i1r", hp=6, keys="glows beams", text="Your folk have +{n} attack, and all three lanes are lit for them.", n=1,
     lead=lambda w, m, other: m.card.n if other.card.kind == FOLK else 0)
_add("Enchanting Table", BUILDING, "2s1r", hp=4, keys="enchants", text="Your own strikes deal {n} more. A second one adds nothing.", n=C.ENCHANTED)


def _spawner(w: World, m: Piece) -> None:
    lane, base = m.sq % 3, 1 - m.owner
    dark = [q for q in (lane, lane + 3, lane + 6) if not w.grid[base][q] and not C.square_lit(w, base, q)]
    if dark:
        C.raise_token(w, m.owner, "Zombie Child", f"foe{dark[-1]}")
    elif not C.lane_lit(w, lane) and C.room(w, m.owner, lane):
        C.raise_token(w, m.owner, "Zombie Child", f"lane{lane}")


_add("Zombie Child", MONSTER, "", 2, 1, "burns", token=True)
# Behind the cave it pays by day as well; at night they must light the column it looks at.
_add("Monster Spawner", BUILDING, "2s", hp=3,
     text="When your turn ends, a {Zombie Child} comes onto a dark square of the other base behind its lane, or else into the lane, if that is dark.", turn_ends=_spawner)

# ── digging and gear ────────────────────────────────────────────────────────
_add("Explore Map", EVENT, "1w", text="Dig one lane one deeper. Draw a card.",
     aim=lambda w, seat: [f"lane{n}" for n in range(3) if w.seats[seat].depth[n] < C.DEEPEST],
     does=lambda w, seat, lane: (C.deepen(w, seat, int(lane[4:])), C.draw(w, seat)))


def _strip(w: World, seat: int, _: None) -> None:
    s = w.seats[seat]
    for lane in range(3):
        if not s.mined[lane]:
            s.mined[lane] = True
            C.gain(w, seat, C.GROUND[lane, s.depth[lane]])
            C.tell(w, "mined", seat=seat, lane=lane, by=None)
    for m in C.mobs(w, seat):
        m.tired = True


# Income for safety: nobody stands guard after it.
_add("Strip Mine", EVENT, "1s", text="Mine every lane you have not mined this turn. All your mobs are tired.", does=_strip)


def _vein(w: World, seat: int, lane: str) -> None:
    for _ in range(C.DEEPEST):
        C.deepen(w, seat, int(lane[4:]))
    C.gain(w, seat, C.cost("1d"))


# Which lane feeds the rest of the match.
_add("Find Diamonds", EVENT, "1w1i", text="Dig one lane to the bottom. You find 1 diamond.",
     aim=lambda w, seat: [f"lane{n}" for n in range(3)], does=_vein)
# To fight and dig with one trip: where you strike is then a question of what lies there.
_add("Iron Pickaxe", GEAR, "1i", keys="tunnels", slot=TOOL, text="When you strike in a lane, you mine it as well. Not when you strike a monster inside your base.")
_add("Diamond Sword", GEAR, "1w2d", atk=6, keys="sweeps", slot=WEAPON, text="Your strike deals {atk}. Every other enemy mob in the lane takes {n}.",
     n=C.SWEEP)
_add("Diamond Armor", GEAR, "1i2d", hp=3, slot=ARMOR, text="Every hit on you deals {hp} less.")

# ── the deep ────────────────────────────────────────────────────────────────


def _guardian(w: World, m: Piece, what: str, **f) -> None:
    if what == "mined" and f["seat"] == m.owner:
        _along(w, m, f["lane"])


# Makes your mining trip a strike.
_add("Elder Guardian", FOLK, "2s2i", 3, 6, "both", "Comes in light or dark. When you mine a lane, every enemy mob in it, and on the three squares of your base behind it, takes {n}.", n=1, hears=_guardian)


def _warden(w: World, m: Piece) -> None:
    for e in C.mobs(w):
        if e is not m and e.lane is not None:
            C.damage(w, e.id, m.card.n, m.owner)


# For the turn they have three small mobs out and you have none.
_add("Warden", MONSTER, "2i1r1d", 6, 6, "", "As it comes, every other mob in the lanes takes {n}.", n=2, come=_warden)


def _dragon(w: World, m: Piece) -> None:
    for p in _foe_base(w, m.owner, BLOCK):
        if p in w.pieces:
            C.destroy(w, w.pieces[p])


# For the turn their walls hold you up.
_add("Ender Dragon", MONSTER, "1i1r2d", 7, 7, "flies both", "Comes in light or dark. As it comes, it destroys every block in the other base; buildings stay.", come=_dragon)


def _lift(w: World, m: Piece, target: str, n: int) -> None:
    e = w.pieces.get(target)
    if e and e.card.mob:
        C.send_home(w, e)


# Takes their dearest mob off the table for a turn, and nobody dies of it: it may well come back with something new.
_add("Shulker Sentry", FOLK, "1r1d", 2, 4, "both reach floats", "Comes in light or dark. A mob that strikes it, or that it strikes, floats back to its owner's hand.",
     struck=_lift)

# ── the raid ────────────────────────────────────────────────────────────────
# The raiders' and the horrors' worker: no torch needed.
_add("Hollowed Villager", MONSTER, "1w", 1, 2, "both", "Comes in light or dark, and works in both.", work="1s")


def _zombie(w: World, m: Piece, victim: Piece) -> None:
    if m.lane is not None and C.room(w, m.owner, m.lane):
        C.raise_token(w, m.owner, "Zombie Child", f"lane{m.lane}")


_add("Zombie", MONSTER, "1w", 2, 3, "burns", "When its strike destroys a mob and it survives, a {Zombie Child} rises beside it.", slew=_zombie)
# Picks out the one behind the guard.
_add("Skeleton Archer", MONSTER, "1w1s", 3, 2, "ranged reach aims", "May strike any mob in its lane, guard or no guard.")


def _burst(w: World, m: Piece, target: str, n: int) -> None:
    lane = m.lane if m.lane is not None else m.sq % 3
    if m.id in w.pieces:
        C.destroy(w, m)
    for e in C.mobs(w, 1 - m.owner, lane):
        if e.id != target:
            C.damage(w, e.id, m.card.n, m.owner)


# The hole in the wall, and in a crowd.
_add("Creeper", MONSTER, "2s", 6, 1, "digs bursts", "Blows itself up as it strikes: every other enemy mob in its lane takes {n}.", n=2, struck=_burst)
_add("Spider", MONSTER, "1w1s", 2, 3, "climbs strides", "May strike after a step.")
# Every night again, and worse for those who have nowhere to sleep.
_add("Phantom", MONSTER, "1w1r", 3, 1, "flies roosts", "+{n} attack while the other player has no Bed. At daybreak, if it stands in the light, it flies back to the cave.", n=2,
     own=lambda w, m: 0 if C.bed(w, 1 - m.owner) else m.card.n)


def _loot(w: World, m: Piece) -> None:
    inside = sum(o.inside for o in C.mobs(w, m.owner))
    if inside:
        C.rob(w, m, inside)


# Pays for holding ground in their base.
_add("Pillager Patrol", MONSTER, "1w1s", 2, 3, "", "When your turn ends, for each mob of yours inside the other base, you take 1 of what the other player has most of.", turn_ends=_loot)


def _ravager(w: World, m: Piece, what: str, **f) -> None:
    if what == "destroyed" and f["piece"].owner != m.owner:
        m.atk, m.hp, m.top = m.atk + 1, m.hp + 1, m.top + 1


_add("Ravager", MONSTER, "2i1r", 4, 4, "digs", "+1/+1 for good each time something of the other player's is destroyed.", hears=_ravager)


def _carry(w: World, m: Piece, t: str) -> None:
    block = w.pieces[t]
    sq, name, hp, top = block.sq, block.card.name, block.hp, block.top
    free = not w.grid[m.owner][sq]
    if free:
        C.note(w, "carry", id=block.id, by=m.id)
    C.destroy(w, block)
    if free:
        put = C.raise_token(w, m.owner, name, f"sq{sq}")
        put.hp, put.top = hp, top


# Their wall is your wall.
_add("Enderman", MONSTER, "1i1r", 4, 3, "", "As it comes, it carries one block of the other base to the same square of yours, if that is free.",
     ask=lambda w, m: _foe_base(w, m.owner, BLOCK), chosen=_carry)


def _burn_down(w: World, m: Piece) -> None:
    first = C.column(w, 1 - m.owner, m.lane if m.lane is not None else m.sq % 3)
    C.note(w, "shoots", id=m.id, target=first[0].id if first else "you", n=m.card.n)
    if first:
        C.damage(w, first[0].id, m.card.n, m.owner)
    else:
        C.hurt(w, 1 - m.owner, m.card.n)


# Lays siege while it stands guard.
_add("Blaze", MONSTER, "1i2r", 3, 3, "ranged", "When your turn ends, it burns the first thing in the other base behind its lane for {n}, or the player if nothing stands there.",
     n=2, turn_ends=_burn_down)
_add("Wither", MONSTER, "2i2r", 5, 5, "flies", "As it comes, the other player takes {n} for each other monster you have.", n=1,
     come=lambda w, m: C.hurt(w, 1 - m.owner, m.card.n * (sum(o.card.kind == MONSTER for o in C.mobs(w, m.owner)) - 1), by=m))
_add("Hidden Creeper", MONSTER, "", 6, 1, "digs bursts", "Blows itself up as it strikes: every other enemy mob in the lane before it takes {n}.", n=2,
     token=True, struck=_burst)
_add("Creeper Ambush", EVENT, "1s1r", text="A {Hidden Creeper} comes onto any empty square of the other base, lit or not.",
     aim=lambda w, seat: [f"foe{q}" for q in range(C.SQUARES) if not w.grid[1 - seat][q]],
     does=lambda w, seat, sq: C.raise_token(w, seat, "Hidden Creeper", sq))


def _tnt(w: World, seat: int, t: str) -> None:
    if w.pieces[t].card.kind == BLOCK:
        C.destroy(w, w.pieces[t])
    else:
        C.damage(w, t, _n("TNT Blast"), seat)


_add("TNT Blast", EVENT, "1s1r", text="{n} damage to an enemy mob or building, or destroy an enemy block.", n=4,
     aim=lambda w, seat: _foe_mobs(w, seat) + _foe_base(w, seat), does=_tnt)


def _blood_moon(w: World, seat: int, _: None) -> None:
    C.nightfall(w)
    w.rush = w.turn


# The one big turn: which monsters you have saved up for it.
_add("Blood Moon", EVENT, "1r", text="It is night at once, for this round and the next. Monsters you play this turn may act at once.", does=_blood_moon)

# ── the compleated ──────────────────────────────────────────────────────────


def _taint(w: World, m: Piece) -> None:
    C.oil(w, 1 - m.owner, m.card.n, by=m)


# A worker they would rather not kill.
_add("Compleated Villager", MONSTER, "1w", 1, 2, "", "Comes in the dark, and works in light too. When it is destroyed, the other player gets {n} oil.", n=1,
     work="1s", gone=_taint)
# Small until the oil is in, then it finishes.
_add("Compleated Steve", MONSTER, "1w1s", 2, 3, "oil", "+1 attack for every {n} oil the other player has.", n=2,
     own=lambda w, m: w.seats[1 - m.owner].oil // m.card.n)
# The guard nothing goes through.
_add("Phyrexian Walker", MONSTER, "1s", 1, 4, "both stops", "Comes in light or dark. A strike at it goes no further.")
_add("Carnophage", MONSTER, "1w", 3, 2, "", "When your turn begins, you lose {n} health.", n=1,
     turn_begins=lambda w, m: C.hurt(w, m.owner, m.card.n, by=m))
# Walks through a village, and only a blow in the open stops it.
_add("Phyrexian Crusader", MONSTER, "1w1i", 2, 3, "oil scorns", "Folk cannot guard against it. The other player's events cannot be aimed at it.")


def _sangro(w: World, m: Piece, what: str, **f) -> None:
    if what == "destroyed" and f["piece"].card.mob and f["piece"] is not m:
        C.heal(w, m.owner, m.card.n, by=m)


_add("Sangromancer", MONSTER, "1i1r", 3, 3, "", "When another mob is destroyed, you heal {n}.", n=1, hears=_sangro)
_add("Glissa, the Traitor", MONSTER, "1w1i1r", 3, 3, "deadly", "Destroys any mob she hits, and any mob that hits her.")


def _disfigure(w: World, seat: int, t: str) -> None:
    C.weaken(w, t, _n("Disfigure"))
    C.damage(w, t, _n("Disfigure"), seat)


_add("Disfigure", EVENT, "1w1s", text="A mob takes {n} damage and has {n} less attack for good.", n=2, aim=_any_mob, does=_disfigure)
_add("Putrefy", EVENT, "1i1r", text="Destroy an enemy mob or building. A Bed takes {n} instead.", n=2,
     aim=lambda w, seat: _foe_mobs(w, seat) + _foe_base(w, seat, BUILDING),
     does=lambda w, seat, t: C.damage(w, t, _n("Putrefy"), seat) if "bed" in w.pieces[t].card.keys else C.destroy(w, w.pieces[t]))


def _arena(w: World, m: Piece) -> None:
    C.gain(w, m.owner, tuple(int(not n) for n in w.seats[m.owner].mats))
    C.hurt(w, m.owner, m.card.n, by=m)


# Blood for goods: it fills what you ran out of, so what you spend first is the question.
_add("Phyrexian Arena", BUILDING, "1w1i", hp=4, text="When your turn begins, you lose {n} health and get 1 of every material you have none of.", n=2, turn_begins=_arena)


def _garden(w: World, m: Piece, what: str, **f) -> None:
    if what == "destroyed" and f["piece"].card.mob:
        C.oil(w, 1 - m.owner, m.card.n, by=m)


# Every trade is poison, whoever comes off better.
_add("Mycosynth Garden", BUILDING, "2s1r", hp=4, text="When a mob is destroyed, yours or theirs, the other player gets {n} oil.", n=1, hears=_garden)
_add("Glistening Oil", EVENT, "1w1r", text="An enemy mob in a lane with {n} health or less is yours for good.", n=2,
     aim=lambda w, seat: [m.id for m in C.mobs(w, 1 - seat) if m.hp <= _n("Glistening Oil") and m.lane is not None and C.room(w, seat, m.lane)],
     does=lambda w, seat, t: C.turncoat(w, w.pieces[t]))


def _sheoldred(w: World, m: Piece, what: str, **f) -> None:
    if what == "drew":
        if f["seat"] == m.owner:
            C.heal(w, m.owner, m.card.n, by=m)
        else:
            C.hurt(w, 1 - m.owner, m.card.n, by=m)


_add("Sheoldred, the Whispering One", MONSTER, "2i2r", 4, 5, "", "When you draw a card you heal {n}. When the other player draws one, they lose {n}.",
     n=2, hears=_sheoldred)
_add("Vorinclex, Voice of Hunger", MONSTER, "2w2i", 5, 6, "reach hunger", "Your workers and you mine everything twice.")
_add("Atraxa, Grand Unifier", MONSTER, "1w1i1r1d", 5, 5, "flies reach", "As she comes, you draw a card for each kind of material you hold.", come=lambda w, m: C.draw(w, m.owner, sum(n > 0 for n in w.seats[m.owner].mats)))

# ── the horrors ─────────────────────────────────────────────────────────────
def _soul_come(w: World, m: Piece) -> None:
    if m.lane is not None and w.torch[m.lane]:
        C.note(w, "gust", id=m.id)
        w.torch[m.lane] = False
        C.note(w, "torch_out", lane=m.lane)


# Opens a lane they keep lit, guard or no guard.
_add("Lost Soul", MONSTER, "1w", 1, 1, "both", "Comes in the light too. As it comes, it puts out the torch that stands out in its lane, not one inside a base. When it is destroyed, you draw a card.",
     come=_soul_come, gone=lambda w, m: C.draw(w, m.owner))


def _wraith(w: World, m: Piece, n: int) -> None:
    hand = w.seats[1 - m.owner].hand
    if hand:
        C.discard(w, 1 - m.owner, hand[-1], m)


_add("Whispering Wraith", MONSTER, "1w1s", 2, 3, "flies", "When its hit reaches the player, they lose the last card they drew.", reached=_wraith)
_add("Shadow Crawler", MONSTER, "1s1r", 4, 2, "stalks", "In the dark it may strike after a step, and nothing can guard against it.")
_add("Sleep-Stealer", MONSTER, "2w", 2, 3, "dreads", "While it stands inside the other base, their Bed does not wake them.")
_add("Ratman", MONSTER, "1w1r", 2, 2, "", "As it comes, it takes up to {n} of what the other player has most of.", n=2,
     come=lambda w, m: C.rob(w, m, m.card.n))
_add("Wither Skeleton", MONSTER, "1s1i", 3, 4, "", "A mob it hits loses {n} attack for good.", n=1,
     struck=lambda w, m, t, n: C.weaken(w, t, m.card.n))
_add("The Old Watcher", MONSTER, "1w1s1i1r", 2, 6, "", "+{n} attack for each lane that is dark.", n=2,
     own=lambda w, m: m.card.n * sum(not C.lane_lit(w, lane) for lane in range(3)))
_add("The Man from the Fog", MONSTER, "2i1r", 4, 3, "hides", "Nothing can strike or aim at it while it stands in the dark.")
# Kills and is gone again.
_add("Cave Dweller", MONSTER, "1w1i1r", 5, 2, "quick runs", "When its strike kills a mob, it takes no hit back and returns to your hand.")
_add("Herobrine", MONSTER, "2i2r", 5, 5, "", "As he comes, every torch goes out, and everything else that glows is destroyed.", come=C.snuff)


def _skin_ask(w: World, m: Piece) -> list[str]:
    others = [o.id for o in C.mobs(w) if o.card is not m.card and not o.card.token]
    return [*others, m.id] if others else []  # its own id: it stays what it is


_add("Skinwalker", MONSTER, "1i1r", 2, 2, "", "As it comes, it may become a fresh copy of any mob on the table that was played as a card, but does not do what that one does as it comes.", ask=_skin_ask,
     chosen=lambda w, m, t: t != m.id and C.become(w, m, w.pieces[t].card))
_add("Fog Roll", EVENT, "1r", text="Until your next turn it is dark everywhere: no sun, no torch. Draw a card.", does=lambda w, seat, _: (C.fog(w), C.draw(w, seat)))
_add("Drag to the Dark", EVENT, "1i1r", text="Destroy an enemy mob that stands in the dark.",
     aim=lambda w, seat: [m.id for m in C.mobs(w, 1 - seat) if not C.piece_lit(w, m)], does=lambda w, seat, t: C.destroy(w, w.pieces[t]))


def _hex(w: World, seat: int, _: None) -> None:
    for m in C.mobs(w, 1 - seat):
        C.damage(w, m.id, _n("Goatman's Hex") * (1 if C.piece_lit(w, m) else 2), seat)


_add("Goatman's Hex", EVENT, "1s1r", text="Every enemy mob takes {n}, or twice that if it stands in the dark.", n=1, does=_hex)


def _two(*names: str) -> list[str]:
    return [n for n in names for _ in range(2)]


# How many of each a deck holds was settled by matches of Hard against itself and of Regular against itself: no pairing worse than 60 to 40 on either
# (2026-12-24; the closest to that line: Hard, the builder 59 against the horrors; Regular, the horrors 60 against the miner).
DECKS: dict[str, list[str]] = {
    "builder": [*_two("Steve's Helper", "Villager Mason", "Panda Forager", "Wolf Pack", "Village Reinforcements", "Crafting Table",
                      "Farm Plot", "Chest", "Village Watchtower", "Iron Door", "Beacon"),
                "Furnace", "Snow Golem", *["Alex's Scout"] * 3, *["Iron Golem"] * 3],
    "miner": [*_two("Steve's Helper", "Alex's Scout", "Allay Courier", "Elder Guardian", "Shulker Sentry", "Warden", "Ender Dragon", "Explore Map",
                    "Find Diamonds", "Iron Pickaxe", "Diamond Sword", "Diamond Armor", "Enchanting Table"),
              "Furnace", *["Strip Mine"] * 3],
    "raider": _two("Hollowed Villager", "Zombie", "Skeleton Archer", "Creeper", "Spider", "Phantom", "Pillager Patrol", "Ravager", "Enderman",
                   "Blaze", "Wither", "Creeper Ambush", "TNT Blast", "Monster Spawner", "Blood Moon"),
    "compleated": [*_two("Compleated Villager", "Compleated Steve", "Phyrexian Walker", "Carnophage", "Phyrexian Crusader", "Glissa, the Traitor",
                         "Phyrexian Arena", "Mycosynth Garden", "Putrefy", "Vorinclex, Voice of Hunger", "Atraxa, Grand Unifier"),
                   "Sheoldred, the Whispering One", "Glistening Oil", *["Disfigure"] * 3, *["Sangromancer"] * 3],
    "horrors": [*_two("Hollowed Villager", "Shadow Crawler", "Sleep-Stealer", "Ratman", "Cave Dweller", "The Man from the Fog", "Herobrine",
                      "Fog Roll", "Drag to the Dark", "Goatman's Hex", "Creeper Ambush"),
                "Whispering Wraith", "Wither Skeleton", *["Skinwalker"] * 3, *["Lost Soul"] * 3],
}
