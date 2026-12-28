"""The four fleets a person may take to sea: a Flagship and thirty cards, each a way of hunting or of hiding."""
from __future__ import annotations

from dataclasses import dataclass

from src.engine.depths_core import Card
from src.cards.depths.fleets import cards as C


@dataclass(frozen=True)
class Fleet:
    id: str
    name: str
    line: str
    across: str  # the same to whoever meets it (it stood under "Against" as if one played it, 2026-12-28)
    art: str
    flagship: Card
    list: tuple[tuple[Card, int], ...]

    @property
    def cards(self) -> list[Card]:
        return [card for card, n in self.list for _ in range(n)]


FLEETS: dict[str, Fleet] = {f.id: f for f in (
    Fleet("wolfpack", "Wolfpack", "Find one boat, then fire several of yours at it in one turn. Boats with Pack hit harder with each shot before their own.",
          "They find one of your boats, then fire several of theirs at it in one turn. Boats with Pack hit harder with each shot before their own.", f"{C.ART}pack_leader_u_99.png", C.WOLF_FLAG, (
        (C.WOLF_CUB, 3), (C.SEA_SCOUT, 3), (C.PACK_RUNNER, 2), (C.COASTAL_RAIDER, 2), (C.ECHO_REPEATER, 2),
        (C.OLD_CAMPAIGNER, 2), (C.PACK_LEADER, 2), (C.THE_ACE, 2), (C.HAMMERHEAD, 1), (C.LONG_HUNTER, 1),
        (C.WOLF_ADMIRAL, 2), (C.RELOAD, 2), (C.SATURATION_STRIKE, 2), (C.WOLFPACK_DOCTRINE, 2), (C.PERISCOPE_SWEEP, 2))),
    Fleet("silent", "Silent Hunter", "Fire from boats the enemy has not found: they hit harder. Then go dark again.",
          "They fire from boats you have not found: those hit harder. Then they go dark again.", C.PHANTOM.art, C.SILENT_FLAG, (
        (C.LISTENING_POST, 3), (C.STALKER, 3), (C.SNORKEL_BOAT, 2), (C.DIESEL_WHISPER, 3), (C.RUBBER_DECOY, 2),
        (C.JAMMER_BOAT, 2), (C.NIGHT_HUNTER, 3), (C.PHANTOM, 2), (C.WHISPER_BELOW, 1), (C.COLD_LAYER, 1),
        (C.BLACK_SEA, 2), (C.OPERATIONAL_BRIEF, 1), (C.MAGNETIC_MINE, 1), (C.NIGHTFALL, 2), (C.HEAVY_TORPEDO, 2))),
    Fleet("carrier", "Carrier", "Launch many small Drones and fire them all. Your other boats make them stronger.",
          "They launch many small Drones and fire them all. Their other boats make them stronger.", C.LIGHT_CARRIER.art, C.CARRIER_FLAG, (
        (C.RECON_DRONE, 2), (C.ESCORT_FRIGATE, 3), (C.PATROL_BOMBER, 1), (C.LIGHT_CARRIER, 2), (C.HUNTER_KILLER, 3),
        (C.FLEET_CARRIER, 2), (C.FLEET_ADMIRAL, 2), (C.CRASH_BOAT, 2), (C.STAR_SHELL, 2), (C.DAWN_SORTIE, 2),
        (C.DRONE_SWARM, 2), (C.DITCHING_RUN, 2), (C.AIR_COVER, 1), (C.CHART_PLOT, 2), (C.PERISCOPE_SWEEP, 2))),
    Fleet("deep", "Deep Strike", "Dive with a boat every turn. Each dive draws you cards, repairs your Flagship or damages theirs.",
          "One of their boats dives every turn. Each dive draws them cards, repairs their Flagship or damages yours.", C.TRITON.art, C.DEEP_FLAG, (
        (C.PRESSURE_PROBE, 3), (C.BATHYSCAPHE, 2), (C.DEEP_LURKER, 3), (C.SALVAGE_DIVER, 1), (C.PRESSURE_VETERAN, 3),
        (C.SHADOW_VECTOR, 2), (C.BLACK_DEMON, 2), (C.TRITON, 2), (C.CRUSH_DEPTH, 2), (C.TWIN_SCREWS, 1),
        (C.DIVE_ORDER, 2), (C.CHARGE_PATTERN, 3), (C.IMPLOSION, 1), (C.EMERGENCY_BLOW, 1), (C.RESUPPLY_RUN, 2))),
)}
