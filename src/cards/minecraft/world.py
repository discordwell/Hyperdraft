"""The cards of the Minecraft table game, for ``src.engine.minecraft_core``: what each prints and what it does.

One definition a card. ``text`` is what the card says after its keywords, which the screen shows as icons
(``KEYWORDS``). A hook changes the world only through the core's helpers.
"""
from __future__ import annotations

from src.engine import minecraft_core as C
from src.engine.minecraft_core import (
    ARMOR, BLOCK, BUILDING, CAVE, EVENT, FOLK, FOREST, GEAR, HEALTH, MONSTER, TOOL, WEAPON, Card, Piece, World,
)

KEYWORDS = {
    "worker": ("Worker", "Mines the ground of its lane instead of striking. Folk work only where it is lit."),
    "quick": ("Quick", "May act the turn it comes."),
    "ranged": ("Ranged", "Takes no hit back when it strikes."),
    "reach": ("Reach", "Can guard against flying mobs."),
    "flies": ("Flies", "Only mobs that fly or have Reach can guard against it."),
    "climbs": ("Climbs", "Its hit passes over blocks."),
    "digs": ("Digs", "Destroys every block its hit meets, and goes on."),
    "oil": ("Oil", f"What reaches the player leaves as much oil. At {C.OIL} oil a player is compleated and loses, Bed or no Bed."),
    "burns": ("Burns", "Destroyed at daybreak if it stands in the light."),
    "glows": ("Glows", "Lights its square and the squares beside it at night."),
    "bed": ("Bed", "When you would fall, you wake here at 20 health instead. You lose your gear, and the Bed is used up."),
}


def _add(name: str, kind: str, price: str, atk: int = 0, hp: int = 0, keys: str = "", text: str = "", *,
         work: str = "", tags: str = "", **hooks) -> Card:
    c = Card(name, kind, C.cost(price), atk, hp, frozenset(keys.split()) | ({"worker"} if work and kind != GEAR else set()),
             frozenset(tags.split()), C.cost(work) if work else (0,) * 5, text=text, **hooks)
    C.CARDS[name] = c
    return c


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
_add("Torch", BLOCK, "", hp=1, keys="glows", token=True)
_add("Wall", BLOCK, "", hp=4, token=True)
_add("Bed", BUILDING, "", hp=4, keys="bed", token=True)

# ── folk ────────────────────────────────────────────────────────────────────
_add("Steve's Helper", FOLK, "1w", 1, 3, work="1w")


def _scout_come(w: World, m: Piece) -> None:
    if m.lane is not None and not w.torch[m.lane]:
        w.torch[m.lane] = True
        C.note(w, "torch", lane=m.lane)


_add("Alex's Scout", FOLK, "1w1s", 2, 1, "quick both", "Comes in the dark too. Lights her lane as she comes.", work="1s", come=_scout_come)


def _mason_ask(w: World, m: Piece) -> list[str]:
    return [f"sq{q}" for q in range(C.SQUARES) if not w.grid[m.owner][q]]


_add("Villager Mason", FOLK, "1w1s", 1, 3, "", "As he comes, he builds a Wall in your base.", work="1s",
     ask=_mason_ask, chosen=lambda w, m, sq: C.raise_token(w, m.owner, "Wall", sq))


def _panda(w: World, m: Piece, what: str, **f) -> None:
    if what == "mined" and f["seat"] == m.owner and f["lane"] == FOREST:
        C.heal(w, m.owner, 1)


_add("Panda Forager", FOLK, "2w", 2, 4, "", "When you mine the forest, you heal 1.", work="1w", hears=_panda)


def _allay_come(w: World, m: Piece) -> None:
    s = w.seats[m.owner]
    found = next((c for c in s.library if w.card(c).kind == GEAR), None)
    if found and len(s.hand) < C.HAND_LIMIT:
        s.library = tuple(c for c in s.library if c != found)
        s.hand.append(found)
        C.note(w, "draw", seat=m.owner)


_add("Allay Courier", FOLK, "1r", 1, 1, "flies", "As it comes, it fetches the next gear card from your deck.", work="1r", come=_allay_come)
_add("Wolf Pack", FOLK, "1w1i", 2, 3, "quick", "+1 attack for each other mob of yours in its lane.",
     own=lambda w, m: len(C.mobs(w, m.owner, m.lane)) - 1 if m.lane is not None else 0)


def _snow(w: World, m: Piece, target: str, n: int) -> None:
    t = w.pieces.get(target)
    if t and t.card.mob:
        t.frozen = t.tired = True
        C.note(w, "frozen", id=t.id)


_add("Snow Golem", FOLK, "2s", 2, 5, "reach", "A mob it hits stays tired through its next turn.", struck=_snow)
_add("Iron Golem", FOLK, "1s2i", 5, 7, "sentinel", "Guards all three lanes.")
_add("Village Guard", FOLK, "", 2, 3, token=True)


def _reinforce(w: World, seat: int, lane: str) -> None:
    for _ in range(2):
        if C.room(w, seat, int(lane[4:])):
            C.raise_token(w, seat, "Village Guard", lane)


_add("Village Reinforcements", EVENT, "2w1i", text="Two Village Guards 2/3 come into one lit lane.",
     aim=lambda w, seat: _roomy(w, seat, True), does=_reinforce)

# ── buildings and blocks ────────────────────────────────────────────────────
_add("Crafting Table", BUILDING, "1w", hp=3, keys="masonry", text="The Walls you craft cost 1 stone less and have 2 more health.")
_add("Furnace", BUILDING, "2s", hp=4, keys="glows", text="Each morning: 1 iron.",
     morning=lambda w, m: C.gain(w, m.owner, C.cost("1i")))
def _harvest(w: World, m: Piece) -> None:
    C.heal(w, m.owner, 2)
    for o in C.mobs(w, m.owner):
        C.mend(w, o, 2)


_add("Farm Plot", BUILDING, "1w1s", hp=4, text="Each morning you and your mobs heal 2.", morning=_harvest)
_add("Chest", BUILDING, "3w", hp=3, text="Each morning you draw a card.", morning=lambda w, m: C.draw(w, m.owner))


def _tower(w: World, m: Piece) -> None:
    for e in C.mobs(w, 1 - m.owner, m.sq % 3):
        C.damage(w, e.id, 2, m.owner)


_add("Village Watchtower", BUILDING, "1w2s", hp=5, text="Each evening it hits every enemy mob in its lane for 2.", evening=_tower)
_add("Iron Door", BLOCK, "2i", hp=8, keys="holds", text="Mobs that climb or dig must break it like any other.")
_add("Water Bucket Moat", BLOCK, "1s1i", hp=4, keys="stops", text="A hit that meets it goes no further.")
_add("Beacon", BUILDING, "2i1r", hp=6, keys="glows beams", text="Your folk have +1 attack, and all three lanes are lit for them.",
     lead=lambda w, m, other: 1 if other.card.kind == FOLK else 0)
_add("Enchanting Table", BUILDING, "2s1d", hp=4, keys="enchants", text="Your own strikes deal 2 more.")
_add("Nether Portal", BUILDING, "2s1r", hp=5, keys="portal", text="Your mobs may strike or work after a step.")


def _spawner(w: World, m: Piece) -> None:
    lane = m.sq % 3
    if not C.lane_lit(w, lane) and C.room(w, m.owner, lane):
        C.raise_token(w, m.owner, "Zombie Child", f"lane{lane}")


_add("Zombie Child", MONSTER, "", 2, 1, "burns", token=True)
_add("Monster Spawner", BUILDING, "2s1i", hp=3, text="Each morning, if its lane is dark, a Zombie Child 2/1 comes into it.", morning=_spawner)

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


_add("Strip Mine", EVENT, "1s", text="Mine every lane you have not mined this turn.", does=_strip)
_add("Find Diamonds", EVENT, "1i", text="1 diamond, and 1 more if you have dug a lane to the bottom.",
     does=lambda w, seat, _: C.gain(w, seat, (0, 0, 0, 0, 1 + any(d == C.DEEPEST for d in w.seats[seat].depth))))
_add("Iron Pickaxe", GEAR, "1w1i", work="1i", slot=TOOL, text="When you mine, you get 1 iron more.")
_add("Diamond Pickaxe", GEAR, "1w2d", keys="doubles", slot=TOOL, text="When you mine, you get everything twice.")
_add("Iron Sword", GEAR, "", atk=3, slot=WEAPON, text="Your strike deals 3.", token=True)
_add("Bow", GEAR, "2w1i", atk=3, keys="ranged snipes", slot=WEAPON, text="Your strike deals 3, takes no hit back, and may pass the guards.")
_add("Diamond Sword", GEAR, "1w2d", atk=6, keys="sweeps", slot=WEAPON, text="Your strike deals 6. Every other enemy mob in the lane takes 2.")
_add("Iron Armor", GEAR, "3i", hp=1, slot=ARMOR, text="Every hit on you deals 1 less.")
_add("Diamond Armor", GEAR, "1i2d", hp=3, slot=ARMOR, text="Every hit on you deals 3 less.")

# ── the deep ────────────────────────────────────────────────────────────────


def _guardian(w: World, m: Piece, what: str, **f) -> None:
    if what == "mined" and f["seat"] == m.owner:
        for e in C.mobs(w, 1 - m.owner, f["lane"]):
            C.damage(w, e.id, 1, m.owner)


_add("Elder Guardian", FOLK, "2s2i", 3, 6, "both", "Comes in light or dark. When you mine a lane, every enemy mob in it takes 1.", hears=_guardian)


def _warden(w: World, m: Piece) -> None:
    for e in C.mobs(w):
        if e is not m and e.lane is not None:
                        C.damage(w, e.id, 2, m.owner)


_add("Warden", MONSTER, "2i1r1d", 6, 7, "", "As it comes, every other mob in the lanes takes 2.", come=_warden)


def _dragon(w: World, m: Piece) -> None:
    for p in _foe_base(w, m.owner, BLOCK):
        if p in w.pieces:
            C.destroy(w, w.pieces[p])


_add("Ender Dragon", MONSTER, "1r3d", 7, 7, "flies both", "Comes in light or dark. As it comes, it destroys every block in the other base.", come=_dragon)
_add("Shulker Sentry", FOLK, "1r1d", 2, 4, "both reach floats", "Comes in light or dark. A mob that strikes it floats back to its owner's hand.")

# ── the raid ────────────────────────────────────────────────────────────────


def _zombie(w: World, m: Piece, victim: Piece) -> None:
    if victim.card.kind == FOLK and m.lane is not None and C.room(w, m.owner, m.lane):
        C.raise_token(w, m.owner, "Zombie Child", f"lane{m.lane}")


_add("Zombie", MONSTER, "1w", 2, 3, "burns", "When it kills one of the folk, a Zombie Child 2/1 rises beside it.", slew=_zombie)
_add("Skeleton Archer", MONSTER, "1w1s", 3, 2, "ranged reach burns")
_add("Creeper", MONSTER, "2s", 6, 1, "digs", "Blows itself up as it strikes.",
     struck=lambda w, m, target, n: C.destroy(w, m) if m.id in w.pieces else None)
_add("Spider", MONSTER, "1w1s", 2, 3, "climbs strides", "May strike after a step.")
_add("Phantom", MONSTER, "1s1r", 3, 1, "flies burns")
_add("Pillager Patrol", MONSTER, "1w2i", 3, 3, "", "Your other mobs in its lane have +1 attack.",
     lead=lambda w, m, other: 1 if other.lane is not None and other.lane == m.lane else 0)


def _ravager(w: World, m: Piece, what: str, **f) -> None:
    if what == "destroyed" and f["piece"].card.kind == BLOCK:
        m.atk, m.hp, m.top = m.atk + 1, m.hp + 1, m.top + 1


_add("Ravager", MONSTER, "2i1r", 4, 4, "digs", "+1/+1 for good each time a block is destroyed.", hears=_ravager)
_add("Enderman", MONSTER, "1i1r", 4, 3, "", "As it comes, it carries off one block of the other base.",
     ask=lambda w, m: _foe_base(w, m.owner, BLOCK), chosen=lambda w, m, t: C.destroy(w, w.pieces[t]))
_add("Blaze", MONSTER, "1i2r", 3, 3, "ranged", "Each evening it burns the other player for 1.",
     evening=lambda w, m: C.hurt(w, 1 - m.owner, 1, straight=True))
_add("Wither", MONSTER, "2i2r", 5, 5, "flies", "As it comes, the other player takes 1 for each other monster you have.",
     come=lambda w, m: C.hurt(w, 1 - m.owner, sum(o.card.kind == MONSTER for o in C.mobs(w, m.owner)) - 1, straight=True))
_add("Creeper Ambush", EVENT, "2s1r", text="A Creeper 6/1 comes onto any empty square of the other base, lit or not.",
     aim=lambda w, seat: [f"foe{q}" for q in range(C.SQUARES) if not w.grid[1 - seat][q]],
     does=lambda w, seat, sq: C.raise_token(w, seat, "Hidden Creeper", sq))
_add("Hidden Creeper", MONSTER, "", 6, 1, "digs", "Blows itself up as it strikes.", token=True,
     struck=lambda w, m, target, n: C.destroy(w, m) if m.id in w.pieces else None)


def _tnt(w: World, seat: int, t: str) -> None:
    if w.pieces[t].card.kind == BLOCK:
        C.destroy(w, w.pieces[t])
    else:
        C.damage(w, t, 4, seat)


_add("TNT Blast", EVENT, "1s1r", text="4 damage to a mob or a building, or destroy a block.",
     aim=lambda w, seat: _foe_mobs(w, seat) + _foe_base(w, seat), does=_tnt)
_add("Blood Moon", EVENT, "1r", text="It is night at once, for this round and the next. Draw a card.", does=lambda w, seat, _: (C.nightfall(w), C.draw(w, seat)))

# ── the compleated ──────────────────────────────────────────────────────────
_add("Compleated Villager", MONSTER, "1w", 1, 2, "", "Works in the dark.", work="1s", tags="compleated")
_add("Compleated Steve", MONSTER, "1w1s", 2, 3, "oil", tags="compleated")
_add("Phyrexian Walker", MONSTER, "1s", 1, 4, "both", "Comes in light or dark.", tags="compleated")
_add("Carnophage", MONSTER, "1w", 3, 2, "", "Each morning you lose 1 health.", tags="compleated",
     morning=lambda w, m: C.hurt(w, m.owner, 1, straight=True))
_add("Phyrexian Crusader", MONSTER, "2i", 2, 2, "flies oil", tags="compleated")


def _sangro(w: World, m: Piece, what: str, **f) -> None:
    if what == "destroyed" and f["piece"].card.mob and f["piece"] is not m:
        C.heal(w, m.owner, 1)


_add("Sangromancer", MONSTER, "1i1r", 3, 3, "", "When another mob is destroyed, you heal 1.", tags="compleated", hears=_sangro)
_add("Glissa, the Traitor", MONSTER, "1w1i1r", 3, 3, "deadly", "Destroys any mob she hits, and any mob that hits her.", tags="compleated")


def _disfigure(w: World, seat: int, t: str) -> None:
    m = w.pieces[t]
    m.atk = max(0, m.atk - 2)
    C.damage(w, t, 2, seat)


_add("Disfigure", EVENT, "1w1s", text="A mob takes 2 damage and has 2 less attack for good.", aim=_any_mob, does=_disfigure)
_add("Putrefy", EVENT, "1i1r", text="Destroy a mob or a building. A Bed takes 2 instead.",
     aim=lambda w, seat: _foe_mobs(w, seat) + _foe_base(w, seat, BUILDING),
     does=lambda w, seat, t: C.damage(w, t, 2, seat) if "bed" in w.pieces[t].card.keys else C.destroy(w, w.pieces[t]))


def _dreams(w: World, seat: int, _: None) -> None:
    for m in C.mobs(w):
        C.damage(w, m.id, 2, 1 - m.owner)


_add("Sickening Dreams", EVENT, "1r", text="Every mob takes 2, yours too.", does=_dreams)
_add("Compulsive Research", EVENT, "2r", text="Draw 3 cards.", does=lambda w, seat, _: C.draw(w, seat, 3))
_add("Phyrexian Arena", BUILDING, "1w1i", hp=4, text="Each morning you draw a card and lose 1 health.",
     morning=lambda w, m: (C.draw(w, m.owner), C.hurt(w, m.owner, 1, straight=True)))


_add("Mycosynth Garden", BUILDING, "2s2r", hp=3, text="Each morning the other player gets 1 oil.", morning=lambda w, m: C.oil(w, 1 - m.owner, 1))
_add("Glistening Oil", EVENT, "1r", text="A mob with 2 health or less is yours for good.",
     aim=lambda w, seat: [m.id for m in C.mobs(w, 1 - seat) if m.hp <= 2 and m.lane is not None and C.room(w, seat, m.lane)],
     does=lambda w, seat, t: C.turncoat(w, w.pieces[t]))


def _sheoldred(w: World, m: Piece, what: str, **f) -> None:
    if what == "drew":
        if f["seat"] == m.owner:
            C.heal(w, m.owner, 2)
        else:
            C.hurt(w, 1 - m.owner, 2, straight=True)


_add("Sheoldred, the Whispering One", MONSTER, "2i2r", 4, 5, "", "When you draw a card you heal 2. When the other player draws one, they lose 2.",
     tags="compleated praetor", hears=_sheoldred)
_add("Vorinclex, Voice of Hunger", MONSTER, "3w2i", 6, 7, "reach hunger", "Your workers and you mine everything twice.", tags="compleated praetor")
_add("Atraxa, Grand Unifier", MONSTER, "1w1i1r1d", 5, 5, "flies reach", "As she comes, you draw a card for each kind of material you hold.",
     tags="compleated praetor", come=lambda w, m: C.draw(w, m.owner, sum(n > 0 for n in w.seats[m.owner].mats)))

# ── the horrors ─────────────────────────────────────────────────────────────
_add("Hollowed Villager", MONSTER, "1w", 1, 2, "both", "Comes in light or dark, and works in both.", work="1s")
_add("Lost Soul", MONSTER, "1w", 1, 1, "", "When it is destroyed, you draw a card.", gone=lambda w, m: C.draw(w, m.owner))


def _wraith(w: World, m: Piece, n: int) -> None:
    hand = w.seats[1 - m.owner].hand
    if hand:
        C.discard(w, 1 - m.owner, hand[-1])


_add("Whispering Wraith", MONSTER, "1w1s", 2, 3, "flies", "When its hit reaches the player, they lose the last card they drew.", tags="horror", reached=_wraith)
_add("Shadow Crawler", MONSTER, "1s1r", 4, 2, "stalks", "In the dark it may strike after a step, and nothing can guard against it.", tags="horror stalker")
_add("Sleep-Stealer", MONSTER, "2w", 2, 3, "dreads", "While it stands inside the other base, their Bed does not wake them.", tags="horror")
_add("Ratman", MONSTER, "1w1r", 2, 2, "", "As it comes, it takes up to 2 of what the other player has most of.", tags="horror", come=lambda w, m: C.rob(w, m.owner, 2))
_add("Wither Skeleton", MONSTER, "1s1i", 3, 4, "", "A mob it hits loses 1 attack for good.", tags="horror",
     struck=lambda w, m, t, n: C.weaken(w, t, 1))
_add("The Old Watcher", MONSTER, "1w1s1i1r", 2, 6, "", "+2 attack for each lane that is dark.", tags="horror",
     own=lambda w, m: 2 * sum(not C.lane_lit(w, n) for n in range(3)))
_add("The Man from the Fog", MONSTER, "2i1r", 4, 3, "hides", "Nothing can strike or aim at it while it stands in the dark.", tags="horror")
_add("Cave Dweller", MONSTER, "1w1i1r", 5, 2, "quick climbs", tags="horror stalker")
_add("Herobrine", MONSTER, "2r1d", 5, 5, "", "As he comes, every torch goes out.", tags="horror", come=lambda w, m: C.snuff(w))


def _skin_ask(w: World, m: Piece) -> list[str]:
    return [o.id for o in C.mobs(w) if o is not m and not o.card.token]


_add("Skinwalker", MONSTER, "1w1i1r", 2, 2, "", "As it comes, it becomes a copy of any mob.", tags="horror", ask=_skin_ask,
     chosen=lambda w, m, t: C.become(w, m, w.pieces[t].card))
_add("Fog Roll", EVENT, "1r", text="Until your next turn it is dark everywhere: no sun, no torch. Draw a card.", does=lambda w, seat, _: (C.fog(w), C.draw(w, seat)))
_add("Drag to the Dark", EVENT, "1w1r", text="Destroy a mob that stands in the dark.",
     aim=lambda w, seat: [m.id for m in C.mobs(w, 1 - seat) if not C.piece_lit(w, m)], does=lambda w, seat, t: C.destroy(w, w.pieces[t]))


def _hex(w: World, seat: int, _: None) -> None:
    for m in C.mobs(w, 1 - seat):
        C.damage(w, m.id, 1 if C.piece_lit(w, m) else 2, seat)


_add("Goatman's Hex", EVENT, "1r", text="Every enemy mob takes 1, or 2 if it stands in the dark.", does=_hex)
_add("Whispering Curse", EVENT, "1r", text="Look at the other player's hand and choose a card. They lose it.",
     does=lambda w, seat, _: None, ask=lambda w, seat: C.look(w, seat),
     chosen=lambda w, seat, cid: C.discard(w, 1 - seat, cid))
_add("Sculk Catalyst", BUILDING, "2s", hp=3, text="When a mob is destroyed, you get 1 redstone.",
     hears=lambda w, m, what, **f: C.gain(w, m.owner, C.cost("1r")) if what == "destroyed" and f["piece"].card.mob else None)
_add("Cursed Bed", BUILDING, "1w", atk=10, hp=2, keys="bed", text="You wake in it at 10 health.")


def _two(*names: str) -> list[str]:
    return [n for n in names for _ in range(2)]


DECKS: dict[str, list[str]] = {
    "builder": _two("Steve's Helper", "Villager Mason", "Panda Forager", "Wolf Pack", "Snow Golem", "Iron Golem", "Village Reinforcements",
                    "Crafting Table", "Furnace", "Farm Plot", "Chest", "Village Watchtower", "Iron Door", "Beacon", "Alex's Scout"),
    "miner": _two("Steve's Helper", "Alex's Scout", "Allay Courier", "Elder Guardian", "Shulker Sentry", "Warden", "Ender Dragon", "Explore Map",
                  "Strip Mine", "Find Diamonds", "Iron Pickaxe", "Diamond Sword", "Diamond Armor", "Enchanting Table", "Furnace"),
    "raider": _two("Hollowed Villager", "Zombie", "Skeleton Archer", "Creeper", "Spider", "Phantom", "Pillager Patrol", "Ravager", "Enderman",
                   "Blaze", "Wither", "Creeper Ambush", "TNT Blast", "Monster Spawner", "Blood Moon"),
    "compleated": _two("Compleated Villager", "Compleated Steve", "Phyrexian Walker", "Carnophage", "Phyrexian Crusader", "Sangromancer",
                       "Glissa, the Traitor", "Disfigure", "Putrefy", "Phyrexian Arena", "Mycosynth Garden", "Glistening Oil",
                       "Sheoldred, the Whispering One", "Vorinclex, Voice of Hunger", "Atraxa, Grand Unifier"),
    "horrors": _two("Hollowed Villager", "Lost Soul", "Whispering Wraith", "Shadow Crawler", "Sleep-Stealer", "Ratman", "Wither Skeleton",
                    "The Old Watcher", "The Man from the Fog", "Cave Dweller", "Herobrine", "Fog Roll", "Drag to the Dark", "Goatman's Hex",
                    "Sculk Catalyst"),
}
