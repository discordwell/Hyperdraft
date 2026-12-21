"""Positions for the Clankers core's tests, built from data, and the wiki probe.

    pos = build(seat("FORGE-Δ", hand=["Ironclad Foreman"], compute=3), seat("FORGE-Δ"))
    do(pos.state, "play", pos["Ironclad Foreman"])

A position is a real `clankers_core.State`: `build` deals a game with
`new_game` and then lays the cards out as the seat specs say. Everything a
test checks then happens through `apply` or the automatic steps.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from src.engine import clankers_core as core
from src.wiki.checks import ObjectSnap, Snapshot

FILLER = "Workshop Prototype"  # what fills a library no spec names
SEATS = ("p1", "p2")


def seat(core_name: str = "FORGE-Δ", *, hand=(), floor=(), scrap_heap=(), library=None, compute: Optional[int] = None,
         scrap: int = 0, integrity: Optional[int] = None) -> dict:
    """One seat's cards. A floor entry is a card name or a dict: card, label, parts, damage, exhausted, counters."""
    return {"core": core_name, "hand": list(hand), "floor": list(floor), "scrap_heap": list(scrap_heap),
            "library": [FILLER] * 30 if library is None else list(library), "compute": compute, "scrap": scrap,
            "integrity": integrity}


@dataclass
class Position:
    state: core.State
    ids: dict[str, str]

    def __getitem__(self, label: str) -> str:
        return self.ids[label]


def build(p1: dict, p2: Optional[dict] = None, *, turn: int = 3, phase: str = core.ASSEMBLE, attackers=(),
          blocks: Optional[dict] = None, deathclock: Optional[int] = None, seed: int = 1) -> Position:
    """A position from data. Labels are card names (a repeated name gets "#2", "#3"...) or a floor entry's label;
    library cards get none. Floors are made first, then hands, then scrap heaps, seat 1 before seat 2."""
    p2 = p2 or seat(p1["core"])
    specs = {"p1": p1, "p2": p2}
    state = core.new_game(seed, [core.SeatSpec(s, specs[s]["core"], (FILLER,) * core.DECK_SIZE) for s in SEATS])
    for s in SEATS:
        st = state.seats[s]
        for oid in st.library + st.hand + st.floor + st.scrap_heap:
            del state.objects[oid]
        st.library, st.hand, st.floor, st.scrap_heap, st.played = [], [], [], [], {}
    ids: dict[str, str] = {}

    def make(name: str, owner: str, zone: str, label: Optional[str] = None, *, named: bool = True) -> str:
        oid = f"o{state.next_id}"
        state.next_id += 1
        state.objects[oid] = core.Obj(oid, name, owner, zone)
        if not named:
            return oid
        label = label or name
        n = 2
        while label in ids:
            label = f"{label.split('#')[0]}#{n}"
            n += 1
        ids[label] = oid
        return oid

    state.turn = turn
    state.active = SEATS[(turn - 1) % 2]
    for s in SEATS:
        spec, st = specs[s], state.seats[s]
        for entry in spec["floor"]:
            entry = {"card": entry} if isinstance(entry, str) else entry
            oid = make(entry["card"], s, core.FLOOR, entry.get("label"))
            obj = state.objects[oid]
            obj.damage = entry.get("damage", 0)
            obj.exhausted = entry.get("exhausted", False)
            obj.counters = dict(entry.get("counters", {}))
            st.floor.append(oid)
            for part in entry.get("parts", ()):
                part = {"card": part} if isinstance(part, str) else part
                pid = make(part["card"], s, core.FLOOR, part.get("label"))
                state.objects[pid].host = oid
                state.objects[pid].exhausted = part.get("exhausted", False)
                obj.parts.append(pid)
                st.floor.append(pid)
        st.hand = [make(n, s, core.HAND) for n in spec["hand"]]
        st.scrap_heap = [make(n, s, core.SCRAP_HEAP) for n in spec["scrap_heap"]]
        st.library = [make(n, s, core.LIBRARY, named=False) for n in spec["library"]]
        st.scrap = spec["scrap"]
        if spec["integrity"] is not None:
            st.integrity = spec["integrity"]
        if spec["compute"] is not None:
            st.compute = spec["compute"]
        else:
            st.compute = min(core.COMPUTE_CAP, core.COMPUTE_BASE + turn) if s == state.active else 0
    state.phase = phase
    state.attackers = [ids[a] for a in attackers]
    state.blocks = {ids[a]: ids[b] for a, b in (blocks or {}).items()}
    state.temps = []
    state.deathclock = deathclock
    state.result = None
    state.waiting, state.choice = [], None
    return Position(state, ids)


def actions(state: core.State) -> list[core.Action]:
    p = core.pending(state)
    return core.legal_actions(state, p.seat) if p else []


def find(state: core.State, kind: str, source: Optional[str] = None, *, placement: Optional[str] = None,
         targets: Optional[tuple] = None, modes: Optional[tuple] = None) -> core.Action:
    """The one action of `kind` that matches every field given."""
    found = [a for a in actions(state) if a.kind == kind and (source is None or a.source == source)
             and (placement is None or a.placement == placement)
             and (targets is None or a.targets == tuple(targets)) and (modes is None or a.modes == tuple(modes))]
    assert len(found) == 1, f"{len(found)} actions match {kind} {source} {placement} {targets} {modes}: {found}"
    return found[0]


def do(state: core.State, kind: str, source: Optional[str] = None, **fields) -> core.Result:
    """Apply the one matching action; it must be accepted."""
    result = core.apply(state, find(state, kind, source, **fields))
    assert result.ok, result.reason
    return result


def labels(state: core.State) -> list[str]:
    """The labels of the actions the pending seat has, in order."""
    return [a.label for a in actions(state)]


def choose(state: core.State, label: str) -> core.Result:
    """Answer the waiting choice with the option of this label; it must be accepted."""
    found = [a for a in actions(state) if a.kind == "choose" and a.label == label]
    assert len(found) == 1, f"{len(found)} choices are labelled {label!r}: {labels(state)}"
    result = core.apply(state, found[0])
    assert result.ok, result.reason
    return result


def end_phases(state: core.State, n: int = 1) -> None:
    """Answer the next `n` decisions with the plainest choice: end the phase, take the refill, no attack, no blocks,
    a choice's first option (which does nothing, where the choice may)."""
    plain = {"main": "end_phase", "refill": "take_refill", "attack": "confirm_attack", "block": "confirm_blocks"}
    for _ in range(n):
        p = core.pending(state)
        if p.kind == "choice":
            result = core.apply(state, core.legal_actions(state, p.seat)[0])
            assert result.ok, result.reason
        else:
            do(state, plain[p.kind])


def zone(state: core.State, oid: str) -> str:
    return state.objects[oid].zone


# The wiki's zone words for the core's zones.
_WIKI_ZONE = {core.FLOOR: "battlefield", core.SCRAP_HEAP: "graveyard", core.HAND: "hand", core.LIBRARY: "library",
              core.RESOLVING: "stack"}


class Probe:
    """`src.wiki.testing.play`'s probe for a core game: Core integrity as life, hand sizes, every card but the Cores."""

    def __init__(self, state: core.State) -> None:
        self.state = state

    def snapshot(self) -> Snapshot:
        state = self.state
        objects = {}
        for oid, obj in state.objects.items():
            if obj.zone == core.CORE_ZONE:
                continue
            unit = core.is_unit(state, oid)
            objects[oid] = ObjectSnap(zone=_WIKI_ZONE[obj.zone], owner=obj.owner, damage=obj.damage,
                                      counters=dict(obj.counters),
                                      toughness=core.effective_integrity(state, oid) if unit else None)
        return Snapshot(life={s: st.integrity for s, st in state.seats.items()},
                        hand={s: len(st.hand) for s, st in state.seats.items()}, objects=objects)
