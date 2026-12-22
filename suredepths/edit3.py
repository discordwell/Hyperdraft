p='src/ai/depths/win.py'; s=open(p).read()
i=s.index("def most(sea: Sea) -> int:")
s=s[:i]+'''def most(sea: Sea) -> int:
    """No turn of the side to move takes more than this off the enemy Flagship: every boat has the best of all depths and
    nobody in its way, and every card it could pay for is played as if it were the only one. A card that can hurt the
    Flagship, load a boat or make it stronger has to be counted here."""
    me, side = sea.active, sea.sides[sea.active]
    flag = sea.boats[FLAG_IDS[1 - me]]
    boats = [b for b in sea.boats.values() if b.side == me and b.card.kind == BOAT and b.card.name[0] != "?"]
    water = [b.card.name for b in boats]
    purse = (side.torpedoes + 4 * water.count("Pressure Probe") + 3 * water.count("Old Campaigner")
             + len([b for b in boats if "drone" in b.card.keys]) + 2 * len([h for h in side.hand if h.card.name == "Resupply Run"]))
    cards = [h.card for h in side.hand if h.card.torpedoes <= purse and h.card.sonar <= side.sonar]
    hand = [c.name for c in cards]
    ours, force = water + hand, [h.card.name for h in side.standing] + hand
    seen = sea.seen(flag)
    sight = seen or side.sonar >= sea.price(flag) or any([name in hand for name in SHOWS_IT])

    order, blow, dark = hand.count("Dive Order"), hand.count("Emergency Blow"), "Whisper Below" in hand
    leaders, doctrine = ours.count("Pack Leader"), force.count("Wolfpack Doctrine")
    late = side.shots * hand.count("Wolfpack Doctrine")  # it counts the shots before it too
    wing = ours.count("Fleet Carrier") + (sea.light + hand.count("Dawn Sortie")) * ours.count("Fleet Admiral")
    total = force.count("Black Sea Doctrine") * (len(boats) + len([c for c in cards if c.kind == BOAT]))

    shots: list[tuple[int, bool]] = []  # what each torpedo does to the Flagship (less than 0: it cannot reach it), and whether it is a Pack's
    empty = [(NONE, False)]  # the same of the boats that would have to be loaded first
    kills = 0  # shots of The Ace at others
    lit = sea.lit
    if "Nightfall" in hand or "Cold Layer" in hand:
        sea.lit = ((False,) * 5,) * 2
    for boat in boats:
        card, moving, depths = boat.card, not boat.fresh and not boat.moved, {boat.depth}
        if moving:
            depths |= {max(card.top, boat.depth - 1), min(card.floor, boat.depth + 1)}
        if blow:
            depths.add(SURFACE)
        dives = min(order + int(moving), card.floor - min(depths))
        total += dives * (force.count("Crush-Depth Doctrine") + (3 + 3 * force.count("Twin Screws") if card.name == "Black Demon" else 0))
        if not _may_fire(boat):
            continue
        for _ in range(order):
            depths |= {min(card.floor, d + 1) for d in depths}
        more = leaders + (wing if "drone" in card.keys else 0)
        hit = _strongest(sea, boat, depths, flag.depth, dark) + more if sight else 2 if card.name == "Triton" else NONE
        if "ram" in card.keys:  # what is left over after a kill hits the Flagship wherever it is
            hit = max(hit, sea.power(boat) + more)
        times = hand.count("Wolf Admiral") + int(boat.loaded) + int(card.name == "Shadow Vector" and moving)
        if card.name == "The Ace":
            kills += times * (len(sea.boats) - len(boats))
        (shots if times else empty).extend([(hit, "pack" in card.keys)] * max(1, times))
    sea.lit = lit
    if sight:
        shots += [(c.power + leaders + side.shots * (1 + doctrine), "pack" in c.keys) for c in cards if "quick" in c.keys]
        shots += [(1 + wing, False)] * (3 * hand.count("Drone Swarm") + 2 * hand.count("Fleet Carrier"))
        total += 4 * hand.count("Heavy Torpedo") + 4 * hand.count("Ditching Run")
    again = max(shots + empty)[0], any([pack for _, pack in shots + empty])
    shots += [again] * (hand.count("Quick Reload") + blow)
    fired = len(shots) + kills
    for hit, pack in sorted(shots, key=lambda s: (not s[1], -s[0])):
        fired -= 1
        if hit >= 0:
            total += hit + late + fired * (doctrine + int(pack))
    if not seen:
        total += 2 * ours.count("Hunter-Killer")
    if flag.depth > SURFACE:
        total += 3 * hand.count("Charge Pattern")
    if "Implosion" in hand:
        total += max([b.left for b in boats if not b.is_flag and b.card.floor == CRUSH] + [c.hull for c in cards if c.floor == CRUSH] + [0])
    return total
'''
s=s.replace("NEVER = 1000000\n","NEVER = 1000000\nNONE = -99\n")
open(p,'w').write(s)
