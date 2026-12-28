"""Every card of the four fleets: what is printed on it and what it does.

One card, one job: no two cards here do the same thing at another size. An effect is a small function of the ``Sea``;
``Card.on`` says when it runs. A number stands once: ``n`` fills ``{n}`` in the text and is given to the effect.
``worth`` is what the bots add to a card's plain size.

"When you fire it" is said of everything that a boat does with a shot of its own turn (the moments fire, kill and hit
flagship, Ram, and sinking when spent): what it fires back as a guard does none of that.
"""
from __future__ import annotations

from functools import partial
from typing import Callable, Optional

from src.engine.depths_core import (AMBUSH, BOAT, CRUSH, DEEP, HAND_FULL, MID, MINE, ORDER, PERISCOPE, RAID, STANDING,
                                    SURFACE, Boat, Card, Sea)

ART = "card/depths/submarine_fleet/"

# What a keyword does, for the card's hover and the wiki. It is read on boats of either side, so nobody is "you" in it.
KEYWORDS = {
    "pack": ("Pack", "+1 power for each shot its side has already fired this turn."),
    "silent": ("Silent", "For 1 Sonar it stays dark as it fires: nobody can guard before it has been found."),
    "homing": ("Homing", "Its torpedo loses nothing to distance."),
    "ambush": ("Ambush", f"+{AMBUSH} power while it is dark."),
    "quick": ("Quick", "Fires on the turn it is launched."),
    "ram": ("Ram", "When it is fired and sinks a boat, the damage left over hits the other side's Flagship."),
    "escort": ("Escort", "Guarding does not use up its torpedo."),
    "tether": ("Cover", "Guards against any shot, whatever depths it crosses."),
    "aircraft": ("Aircraft", "Cannot guard."),
    "pressure": ("Pressure", "+1 power for each depth it lies below the Surface."),
}


def _keys(words: str) -> frozenset[str]:
    return frozenset(k.strip() for k in words.split(",") if k.strip())


def _card(name: str, kind: str, torpedoes: int, sonar: int, text: str, *, art: str, n: Optional[int] = None,
          keys: str = "", on: Optional[dict[str, Callable[..., None]]] = None, aura=None, across: str = "", **more) -> Card:
    given = {} if n is None else {"n": n}
    return Card(name, kind, torpedoes, sonar, keys=_keys(keys), text=text.format(**given), across=across.format(**given), art=f"{ART}{art}.png",
                on={moment: partial(effect, **given) for moment, effect in (on or {}).items()},
                aura=partial(aura, **given) if aura else None, n=n or 0, **more)


def _boat(name: str, torpedoes: int, power: int, hull: int, text: str = "", *, sonar: int = 0, top: int = SURFACE,
          floor: int = DEEP, **more) -> Card:
    return _card(name, BOAT, torpedoes, sonar, text, power=power, hull=hull, top=top, floor=floor, **more)


def _order(name: str, torpedoes: int, sonar: int, text: str, play, **more) -> Card:
    return _card(name, ORDER, torpedoes, sonar, text, on={"play": play}, **more)


def _standing(name: str, torpedoes: int, sonar: int, text: str, **more) -> Card:
    return _card(name, STANDING, torpedoes, sonar, text, **more)


def _foe(boat: Boat) -> int:
    return 1 - boat.side


def _dark(sea: Sea, side: int) -> int:
    return sum(1 for b in sea.of(side) if b.card.kind == BOAT and not sea.seen(b))


# ---------------------------------------------------------------- more than one fleet
def _sweep(sea, me, target):
    sea.find(sea.boats[target])
    sea.draw(me)


PERISCOPE_SWEEP = _order("Periscope Sweep", 0, 1, "Find a dark boat. Draw a card.", _sweep,
                         art="periscope_sweep", aim="dark enemy")
CHART_PLOT = _order("Chart Plot", 1, 0, "Draw a card for each depth at which you have a boat.",
                    lambda sea, me: sea.draw(me, len({b.depth for b in sea.of(me)})), art="chart_plot")

# ---------------------------------------------------------------- Wolfpack: find one, and everybody fires
WOLF_CUB = _boat("Wolf Cub", 1, 1, 2, keys="pack", art="u_boat_wolf_cub")


def _launch_look(sea, boat, target=None):
    if target is not None:
        sea.find(sea.boats[target])


SEA_SCOUT = _boat("Sea Scout", 1, 1, 1, "When launched, find a dark boat.", art="sea_wolf_scout",
                  aim="dark enemy", on={"launch": _launch_look})
PACK_RUNNER = _boat("Pack Runner", 2, 2, 2, keys="quick, pack", art="pack_runner")
COASTAL_RAIDER = _boat("Coastal Raider", 2, 2, 3, f"+{RAID} power at the Surface.", floor=PERISCOPE, keys="raider",
                       art="coastal_raider")


def _startle(sea, boat, prey):
    prey.loaded = False


ECHO_REPEATER = _boat("Echo Repeater", 2, 1, 4, "A boat you find loses its torpedo until its next turn.",
                      on={"finds": _startle}, art="echo_repeater", worth=1.0)
OLD_CAMPAIGNER = _boat("Old Campaigner", 3, 3, 4, "When you fire it, gain {n} Torpedo.", n=1,
                       art="type_vii_veteran", worth=1.0,
                       on={"fire": lambda sea, boat, target, n: sea.gain(boat.side, torpedoes=n)})
PACK_LEADER = _boat("Pack Leader", 3, 2, 4, "Your other boats at its depth have +{n} power.", n=1,
                    art="diesel_electric_sub", worth=1.5,
                    aura=lambda sea, source, boat, n: n if source.depth == boat.depth else 0)
THE_ACE = _boat("The Ace", 4, 5, 3, "When you fire it and it sinks a boat, it loads again.", art="iron_coffin_veteran",
                on={"kill": lambda sea, boat: sea.load(boat)}, worth=1.5)
HAMMERHEAD = _boat("Hammerhead", 4, 4, 5, keys="ram", art="frogman_squad", worth=0.5)
LONG_HUNTER = _boat("Long Hunter", 5, 5, 5, "When you fire it and it hits the Flagship, draw {n} cards.", n=2, keys="homing", art="type_ix_long_hunter",
                    on={"hit flagship": lambda sea, boat, n: sea.draw(boat.side, n)}, worth=1.5)


def _load_all(sea, boat, target):  # once a turn: two Admirals would load each other without end
    if boat.called:
        return
    boat.called = True
    for other in sea.of(boat.side):
        if other is not boat:
            sea.load(other)


# "Wolfpack that takes a whole hull in one turn, found by new players in their first match: that is one trick, not yet earned. It may stay as great as it is,
# but it asks for more: boats that have to live a turn at one depth first, or a sign one turn before it strikes so that the other side can do something" (the
# owner, 2026-12-28). So the Admiral, who came out of the hand and loaded a pack that had just fired, lies in the water for a turn of theirs first; and the
# Flagship, which nobody has to bring there, is not fired three times in one turn.
WOLF_ADMIRAL = _boat("Wolf Admiral", 4, 3, 4, "The first time you fire it in a turn, load all your other boats.",
                     art="scuba_saboteur", keys="pack", on={"fire": _load_all})
RELOAD = _order("Quick Reload", 1, 0, "Load one of your boats, not the Flagship.", lambda sea, me, target: sea.load(sea.boats[target]),
                art="loaded_tubes", aim="own empty boat")


def _no_guards(sea, me):
    sea.sides[me].unanswerable = True


SATURATION_STRIKE = _order("Saturation Strike", 0, 1, "This turn nobody can guard against your shots.", _no_guards,
                           art="torpedo_spread",
                           idle=lambda sea, me: "Nobody can guard this turn as it is" if sea.sides[me].unanswerable else "")


def _from_next_turn(sea, me):
    sea.sides[me].pending += 1


# It counted at once, and the shots before it as well. Now it is the sign that the owner asked for (2026-12-28, above): it lies there for a turn of theirs first.
WOLFPACK_DOCTRINE = _standing("Wolfpack Doctrine", 3, 0, "From your next turn on, all your boats have Pack. One that has it already gets 1 more for each shot.",
                              keys="all pack", art="pack_mind_officer", worth=2.0, on={"play": _from_next_turn})

# ---------------------------------------------------------------- Silent Hunter: wait in the dark, strike, be gone
def _listen(sea, post, boat):
    if boat.fresh:
        boat.loaded = False
    sea.find(boat)


LISTENING_POST = _boat("Listening Post", 0, 0, 3, "An enemy boat that comes to its depth is found. One launched there has "
                       "no torpedo until its next turn.", sonar=1, art="bottom_crawler_probe",
                       across="A boat of yours that comes to its depth is found. One launched there has no torpedo until its next turn.",
                       on={"visitor": _listen}, worth=1.5)
STALKER = _boat("Stalker", 2, 3, 3, keys="silent", art="stalker_sub", worth=0.5)
SNORKEL_BOAT = _boat("Snorkel Boat", 2, 2, 3, keys="ambush", art="snorkel_stalker", worth=1.0)
DIESEL_WHISPER = _boat("Diesel Whisper", 2, 2, 3, "When it is found, draw {n} cards.", n=2, art="diesel_whisper",
                       on={"found": lambda sea, boat, n: sea.draw(boat.side, n)}, worth=1.0)


def _burst_decoy(sea, boat, n):
    sea.gain(_foe(boat), sonar=-n)
    sea.draw(boat.side)
    sea.sink(boat)


RUBBER_DECOY = _boat("Rubber Decoy", 1, 0, 1, "When it is found, it is gone: the enemy loses {n} Sonar and you draw a card.", n=2,
                     across="When it is found, it is gone: you lose {n} Sonar and they draw a card.",
                     floor=CRUSH, art="decoy_buoy", on={"found": _burst_decoy}, worth=1.0)
JAMMER_BOAT = _boat("Jammer Boat", 2, 2, 4, "Looking at your other boats costs 1 Sonar more. Enemy aircraft have 1 less power.", keys="jammer",
                    across="Looking at their other boats costs 1 Sonar more. Your aircraft have 1 less power.", art="pilot_cadet", worth=1.0)
NIGHT_HUNTER = _boat("Night Hunter", 3, 4, 3, "When you fire it and it sinks a boat, it goes dark.", art="u_class_stalker",
                     on={"kill": lambda sea, boat: sea.hide(boat)}, worth=1.0)


def _grow(sea, boat, n):
    if not sea.seen(boat):
        boat.extra += n


PHANTOM = _boat("Phantom", 4, 3, 4, "At the end of your turn, if it is dark, it gains {n} power for good.", n=1,
                keys="silent, secret", art="type_xxi_phantom", on={"end": _grow}, worth=2.0)


def _whisper(sea, me):
    for boat in sea.of(me):
        sea.hide(boat)


WHISPER_BELOW = _order("Whisper Below", 0, 2, "All your boats go dark.", _whisper, art="whisper_below",
                       idle=lambda sea, me: "" if any(b.found for b in sea.of(me)) else "They have found none of your boats")


def _cold(sea, me, depth):
    sea.cold += ((depth, me),)
    sea.relight()


COLD_LAYER = _standing("Cold Layer", 1, 0, "Choose a depth. The light does not show your boats there, and looking at "
                       "them costs the enemy 2 Sonar more.", art="deep_pulse_bomb",
                       across="They choose a depth. The light does not show their boats there, and looking at them costs you 2 Sonar more.",
                       aim="depth", on={"play": _cold}, worth=1.0)
BLACK_SEA = _standing("Black Sea Doctrine", 3, 0,
                      "At the end of your turn, 1 damage to the enemy Flagship for each of your dark boats.",
                      across="At the end of their turn, 1 damage to your Flagship for each of their dark boats.",
                      art="black_sea_doctrine", worth=2.0,
                      on={"end": lambda sea, me: sea.hurt(sea.flagship(1 - me), _dark(sea, me), "Black Sea Doctrine")})
OPERATIONAL_BRIEF = _order("Operational Brief", 2, 0, "Draw a card for each of your dark boats.",
                           lambda sea, me: sea.draw(me, _dark(sea, me)), art="operational_brief",
                           idle=lambda sea, me: "" if _dark(sea, me) else "None of your boats is dark")
HEAVY_TORPEDO = _order("Heavy Torpedo", 2, 0, "{n} damage to a boat you can see.",
                       lambda sea, me, target, n: sea.hurt(sea.boats[target], n, "Heavy Torpedo"), n=4,
                       art="wire_guided_spread", aim="seen enemy")


def _blast(sea, mine, n):
    near = [b for b in sea.of(_foe(mine)) if b.depth == mine.depth]
    if near:
        prey = max(near, key=lambda b: (b.left, -b.contact))
        mine.known = True
        sea.tell("mine", target=mine.id, by=prey.id)
        sea.take_out(mine)
        sea.hurt(prey, n, "Magnetic Mine", out_of=mine)


MAGNETIC_MINE = _card("Magnetic Mine", MINE, 1, 0, "At the start of your turn it takes the enemy boat with the most hull at "
                      "its depth: {n} damage, and the mine is gone.", n=5, hull=1, floor=DEEP, keys="secret",
                      across="At the start of their turn it takes your boat with the most hull at its depth: {n} damage, and the mine is gone.",
                      on={"start": _blast}, art="sonar_buoy")


def _light(sea, me, n):
    sea.shift += n
    sea.relight()
    sea.draw(me)


NIGHTFALL = _order("Nightfall", 0, 1, "The light goes back up one depth. Draw a card.", partial(_light, n=-1),
                   art="acoustic_decoy")

# ---------------------------------------------------------------- Carrier: everything in the light, theirs too
DRONE = _boat("Drone", 0, 1, 1, floor=SURFACE, keys="drone, token, quick, homing, aircraft", art="saber_strike_drone")


def _drones(sea, side, n):
    for _ in range(n):
        sea.put(side, DRONE, SURFACE)


def _scan(sea, boat):
    dark = [b for b in sea.of(_foe(boat)) if b.depth <= PERISCOPE and not sea.seen(b)]
    if dark:
        sea.find(min(dark, key=lambda b: (b.depth, b.contact)))


RECON_DRONE = _boat("Recon Drone", 1, 1, 1, "At the start of your turn, it finds the shallowest dark boat at the Surface or Periscope.",
                    floor=SURFACE, keys="drone, homing, aircraft", art="recon_drone", on={"start": _scan}, worth=1.5)
ESCORT_FRIGATE = _boat("Escort Frigate", 2, 1, 5, floor=SURFACE, keys="tether, homing", art="escort_frigate", worth=1.0)
PATROL_BOMBER = _boat("Patrol Bomber", 2, 3, 1, "When you fire it, the enemy loses {n} Sonar.", n=1, floor=SURFACE,
                      across="When they fire it, you lose {n} Sonar.", keys="homing, aircraft", art="patrol_bomber", worth=0.5,
                      on={"fire": lambda sea, boat, target, n: sea.gain(_foe(boat), sonar=-n)})
LIGHT_CARRIER = _boat("Light Carrier", 3, 1, 5, "At the start of your turn, launch a Quick Drone.", floor=SURFACE,
                      art="light_carrier_shoho", on={"start": lambda sea, boat: _drones(sea, boat.side, 1)}, worth=3.0)
HUNTER_KILLER = _boat("Hunter-Killer", 4, 4, 5, "When you find a boat, it takes {n} damage.", n=2, floor=SURFACE,
                      keys="homing", art="heavy_cruiser_escort", worth=1.5,
                      on={"finds": lambda sea, boat, prey, n: sea.hurt(prey, n, "Hunter-Killer", out_of=boat)})
FLEET_CARRIER = _boat("Fleet Carrier", 5, 2, 7, "When launched, launch {n} Quick Drones. Your Drones have +1 power.", n=2,
                      floor=SURFACE, art="fleet_carrier_hiryu", worth=2.5,
                      on={"launch": lambda sea, boat, n: _drones(sea, boat.side, n)},
                      aura=lambda sea, source, boat, n: 1 if "drone" in boat.card.keys else 0)
FLEET_ADMIRAL = _boat("Fleet Admiral", 5, 3, 7, "Your Drones have +1 power for each depth the light has sunk.",
                      floor=SURFACE, art="coastguard_cutter", worth=3.0,
                      aura=lambda sea, source, boat: sea.light if "drone" in boat.card.keys else 0)
CRASH_BOAT = _boat("Crash Boat", 1, 4, 1, "Sinks after you fire it.", floor=PERISCOPE, keys="spent", art="crash_boat_pilot")


def _flare(sea, me, depth):
    dark = [b for b in sea.of(1 - me) if b.depth == depth and not sea.seen(b)]
    sea.flares += ((depth, me),)
    sea.relight()
    sea.draw(me, sum(1 for b in dark if sea.seen(b)))


STAR_SHELL = _order("Star Shell", 0, 1, "Light one depth until your next turn. Draw a card for each boat it shows you.",
                    _flare, art="magnetic_mine", aim="depth")
DAWN_SORTIE = _order("Dawn Sortie", 0, 1, "The light sinks one depth. Draw a card.", partial(_light, n=1),
                     art="strike_group_bonsai")
DRONE_SWARM = _order("Drone Swarm", 3, 0, "Launch {n} Quick Drones.", lambda sea, me, n: _drones(sea, me, n), n=3,
                     art="skipjack_drone",
                     idle=lambda sea, me: "" if sea.has_room(me, SURFACE) else "There is no room at the Surface")


def _ditch(sea, me, mine, theirs, n):
    boat = sea.boats[mine]
    sea.sink(boat)
    sea.hurt(sea.boats[theirs], n, "Ditching Run", out_of=boat)


DITCHING_RUN = _order("Ditching Run", 1, 0, "Sink one of your boats: {n} damage to a boat you can see.", _ditch, n=4,
                      art="kamikaze_run", aim="own boat, seen enemy")
AIR_COVER = _standing("Air Cover", 3, 0, "Nobody can guard against your Drones.", keys="air cover", art="hangar_tech",
                      worth=2.0, idle=lambda sea, me: "It is in force already" if sea.standing(me, "air cover") else "")

# ---------------------------------------------------------------- Deep Strike: the harder it dives, the harder it hits
PRESSURE_PROBE = _boat("Pressure Probe", 1, 1, 2, "When it dives, gain {n} Torpedo.", n=1, floor=CRUSH,
                       art="anti_sub_drone", worth=1.0,
                       on={"dive": lambda sea, boat, n: sea.gain(boat.side, torpedoes=n)})
BATHYSCAPHE = _boat("Bathyscaphe", 0, 0, 5, sonar=1, floor=CRUSH, keys="escort", art="bathyscaphe_mite")
DEEP_LURKER = _boat("Deep Lurker", 2, 1, 3, floor=CRUSH, keys="pressure", art="deep_lurker", worth=0.5)


def _salvage(sea, boat):
    side = sea.sides[boat.side]
    lost = [h for h in side.wreck if h.card.kind == BOAT]
    if boat.depth == CRUSH and lost and len(side.hand) < HAND_FULL:
        side.wreck.remove(lost[-1])
        side.hand.append(lost[-1])


SALVAGE_DIVER = _boat("Salvage Diver", 2, 2, 3, "When it dives to Crush, take back the last boat you lost.", floor=CRUSH,
                      art="salvage_diver", on={"dive": _salvage}, worth=1.0)
PRESSURE_VETERAN = _boat("Pressure Hull Veteran", 3, 2, 5, "When it dives, draw a card.", floor=CRUSH,
                         art="submersion_veteran", on={"dive": lambda sea, boat: sea.draw(boat.side)}, worth=1.5)
SHADOW_VECTOR = _boat("Shadow Vector", 4, 4, 4, "When it rises, it loads again.", floor=CRUSH, art="black_sea_veteran",
                      on={"rise": lambda sea, boat: sea.load(boat)}, worth=2.0)
BLACK_DEMON = _boat("Black Demon", 6, 5, 6, "When it dives, {n} damage to the enemy Flagship.", n=3, floor=CRUSH,
                    across="When it dives, {n} damage to your Flagship.", art="steam_pinnace", worth=3.0,
                    on={"dive": lambda sea, boat, n: sea.hurt(sea.flagship(_foe(boat)), n, "Black Demon", out_of=boat)})


def _wave(sea, boat, target, n):
    for other in sea.of(_foe(boat)):
        if other is not target and other.depth == target.depth:
            sea.hurt(other, n, "Triton", out_of=boat)


TRITON = _boat("Triton", 6, 6, 8, "When you fire it, every other boat at the target's depth takes {n} damage.", n=2,
               floor=CRUSH, art="triton_class", on={"fire": _wave}, worth=1.5)
CRUSH_DEPTH = _standing("Crush-Depth Doctrine", 3, 0, "Your boats dive without Sonar. When one dives, {n} damage to the enemy Flagship.",
                        across="Their boats dive without Sonar. When one dives, {n} damage to your Flagship.", n=1, keys="free dives", art="crush_capacitor", worth=3.0,
                        on={"own dive": lambda sea, me, boat, n: sea.hurt(sea.flagship(1 - me), n, "Crush-Depth Doctrine", out_of=boat)})
TWIN_SCREWS = _standing("Twin Screws", 2, 1, "What your boats do when they dive, they do twice.", keys="dive twice",
                        across="What their boats do when they dive, they do twice.",
                        art="cold_water_engineer", worth=1.5)


def _can_dive(sea, boat):
    return boat.card.kind == BOAT and boat.depth < boat.card.floor and sea.has_room(boat.side, boat.depth + 1)


def _all_dive(sea, me):
    for boat in sorted(sea.of(me), key=lambda b: -b.depth):
        if boat.id in sea.boats and _can_dive(sea, boat):
            sea.shift_to(boat, boat.depth + 1)


DIVE_ORDER = _order("Dive Order", 0, 2, "All your boats dive a depth.", _all_dive, art="dive_order",
                    idle=lambda sea, me: "" if any(_can_dive(sea, b) for b in sea.of(me)) else "None of your boats can dive")
RESUPPLY_RUN = _order("Resupply Run", 0, 2, "Gain {n} Torpedoes and draw a card.",
                      lambda sea, me, n: (sea.gain(me, torpedoes=n), sea.draw(me)), n=2, art="reload_at_dock")


def _pattern(sea, me, depth, n):
    for boat in sea.of(1 - me):
        if boat.depth == depth:
            sea.hurt(boat, n, "Charge Pattern")


CHARGE_PATTERN = _order("Charge Pattern", 1, 1, "Choose a depth below the Surface. {n} damage to every enemy boat there, seen or not.", _pattern,
                        across="They choose a depth below the Surface. {n} damage to every boat of yours there, seen or not.", n=4, art="pressure_wave", aim="enemy depth below")


def _implode(sea, me, target):
    boat = sea.boats[target]
    left = boat.left
    sea.sink(boat)
    sea.hurt(sea.flagship(1 - me), left, "Implosion", out_of=boat)


IMPLOSION = _order("Implosion", 3, 0, "Sink one of your boats at Crush. The enemy Flagship takes the hull it had left.",
                   _implode, across="They sink one of their boats at Crush. Your Flagship takes the hull it had left.", art="crush_depth_charges", aim="own boat at Crush")


def _blow(sea, me, target):
    boat = sea.boats[target]
    if boat.depth > SURFACE and sea.has_room(me, SURFACE):
        sea.shift_to(boat, SURFACE)
    if target in sea.boats:
        sea.load(boat)


EMERGENCY_BLOW = _order("Emergency Blow", 1, 0, "One of your boats, not the Flagship, rises to the Surface and loads.", _blow,
                        art="final_surge", aim="own boat below or empty")


# ---------------------------------------------------------------- the four Flagships
def _flagship(name: str, text: str = "", *, keys: str = "", **more) -> Card:
    return _boat(name, 0, 2, 25, text, keys="flagship, " + keys, **more)


WOLF_FLAG = _flagship("Flagship Fenris", keys="pack", art="shadow_vector")
SILENT_FLAG = _flagship("Flagship Umbra", "Your other boats have +{n} power while they are dark.", n=2, keys="silent",
                        across="Their other boats have +{n} power while they are dark.",
                        art="pressure_hull_veteran", aura=lambda sea, source, boat, n: 0 if sea.seen(boat) else n)
CARRIER_FLAG = _flagship("Flagship Aurora", "When one of your Drones is lost, gain {n} Torpedo.", n=1, art="wolf_at_the_door",
                         on={"loss": lambda sea, flag, boat, n: sea.gain(flag.side, torpedoes=n) if "drone" in boat.card.keys else None})
DEEP_FLAG = _flagship("Flagship Leviathan", "When it dives, repair {n} of its hull.", n=2, floor=CRUSH, art="coelacanth_class",
                      on={"dive": lambda sea, flag, n: sea.mend(flag, n)})

CARDS: dict[str, Card] = {c.name: c for c in list(globals().values()) if isinstance(c, Card)}
