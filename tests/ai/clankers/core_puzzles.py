"""The combat positions of `puzzles.yaml` built on the Clankers core, through the port (not a test file).

`puzzle_setup.py` builds the same positions on the old engine and stays until
CLK-7 deletes that engine. This loader reads the YAML alone and builds a core
state with `tests.cards.clankers.core_setup.build`:

- each seat's deck Core, integrity, compute, floor (a YAML `tapped` is the
  core's `exhausted`), hand and scrap heap;
- the hidden hand and the library dealt from the deck's rest as the old loader
  deals them: the rest sorted by name and shuffled with a fresh
  `random.Random(seed)` per seat, p1 then p2; `hand_random` takes the first
  cards, the library is the listed cards on top, then the others;
- `phase: combat` is the core's attack; the prelude's `declare_attackers` is
  applied through the port as its steps and the confirm, so a block position
  stands at the defender's `block` decision.

`declaration` asks a solver for the seat's whole declaration: it plays the
solver's steps on a fork up to the confirm, and normalizes them to PUZ-schema's
action (`{kind: declare_attackers, attackers: frozenset}` or
`{kind: declare_blockers, blocks: {blocker: attacker}}`, engine ids).
`matches` checks a pattern against it with labels and card names resolved.
"""
from __future__ import annotations

import random
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable

import yaml

from src.ai.clankers.port import PORT, ClankersGame
from src.ai.core.fork import fork
from src.ai.core.port import Action, Decision
from src.engine import clankers_core as core
from tests.ai.clankers.seeded import deck
from tests.cards.clankers import core_setup

PUZZLES = Path(__file__).with_name("puzzles.yaml")
SEATS = ("p1", "p2")
COMBAT = ("attack", "block")


def load_positions() -> list[dict]:
    return yaml.safe_load(PUZZLES.read_text())["positions"]


def combat_positions() -> list[dict]:
    return [p for p in load_positions() if p["decision"] in COMBAT]


@dataclass
class Built:
    game: ClankersGame
    ids: dict[str, str]  # label or card name -> object id, as core_setup names them
    seat: str
    decision: str
    names: dict[str, list[str]]  # card name -> ids of the cards the setup listed by name


def _entry(item: Any) -> dict:
    return {"card": item} if isinstance(item, str) else dict(item)


def _floor(entry: Any) -> dict:
    e = _entry(entry)
    out = {"card": e["card"], "damage": e.get("damage", 0), "exhausted": bool(e.get("tapped", False))}
    if "label" in e:
        out["label"] = e["label"]
    out["parts"] = []
    for part in e.get("parts", ()):
        p = _entry(part)
        out["parts"].append({"card": p["card"], "exhausted": bool(p.get("tapped", False)),
                             **({"label": p["label"]} if "label" in p else {})})
    return out


def _seat(spec: dict, seed: int) -> dict:
    core_name, cards = deck(spec["deck"])
    if spec.get("core", core_name) != core_name:
        raise ValueError(f"{spec['core']!r} is not {spec['deck']}'s Core")
    floor = [_floor(e) for e in spec.get("floor", [])]
    placed = Counter(spec.get("hand", [])) + Counter(spec.get("scrap_heap", [])) + Counter(
        [f["card"] for f in floor] + [p["card"] for f in floor for p in f["parts"]]) + Counter(
        _entry(e)["card"] for e in spec.get("library", []))
    left = Counter(cards)
    left.subtract(placed)
    if min(left.values()) < 0:
        raise ValueError(f"{spec['deck']} has too few of {sorted(n for n, k in left.items() if k < 0)}")
    rest = sorted(left.elements())
    random.Random(seed).shuffle(rest)
    dealt = int(spec.get("hand_random", 0))
    library = [_entry(e)["card"] for e in spec.get("library", [])] + rest[dealt:]
    return core_setup.seat(core_name, hand=list(spec.get("hand", [])) + rest[:dealt], floor=floor,
                           scrap_heap=list(spec.get("scrap_heap", [])), library=library,
                           compute=spec.get("compute"), scrap=spec.get("scrap", 0), integrity=spec.get("integrity"))


def build(position: dict) -> Built:
    setup = position["setup"]
    if position["decision"] not in COMBAT or setup["phase"] != "combat":
        raise ValueError(f"{position['id']}: not a combat position")
    specs = [_seat(setup["players"][s], setup["seed"]) for s in SEATS]
    pos = core_setup.build(specs[0], specs[1], turn=setup["turn"], phase=core.ATTACK)
    state = pos.state
    if state.active != setup["active"]:
        raise ValueError(f"{position['id']}: turn {setup['turn']} is {state.active}'s, not {setup['active']}'s")
    names: dict[str, list[str]] = {}
    for label, oid in pos.ids.items():
        names.setdefault(state.objects[oid].card, []).append(oid)
    built = Built(ClankersGame(state), dict(pos.ids), position["seat"], position["decision"], names)
    for step in setup.get("prelude") or []:
        if step["kind"] != "declare_attackers":
            raise ValueError(f"{position['id']}: the core loader applies no prelude {step['kind']!r}")
        for ref in step["attackers"]:
            _apply(built.game, "declare_attacker", resolve(built, ref))
        _apply(built.game, "confirm_attack")
    d = PORT.decision(built.game)
    if d != Decision(built.seat, built.decision):
        raise ValueError(f"{position['id']}: the position stands at {d}, not {built.seat}'s {built.decision}")
    return built


def _apply(g: ClankersGame, kind: str, source: str | None = None) -> None:
    d = PORT.decision(g)
    action = next(a for a in PORT.legal(g, d) if a.kind == kind and (source is None or a.source == source))
    result = PORT.apply(g, action)
    assert result.ok, result.reason


def resolve(built: Built, ref: str) -> str:
    """A label, or a card name exactly one listed card has."""
    if ref in built.ids and not (ref in built.names and len(built.names[ref]) > 1):
        return built.ids[ref]
    found = built.names.get(ref, [])
    if len(found) != 1:
        raise ValueError(f"{ref!r} names {len(found)} cards")
    return found[0]


Chooser = Callable[[ClankersGame, Decision], Action]


def declaration(built: Built, choose: Chooser) -> dict:
    """The whole declaration `choose` makes at the position, played step by step on a fork, normalized."""
    g = fork(built.game)
    d = PORT.decision(g)
    attackers, blocks = set(g.state.attackers), {}
    while True:
        action = choose(g, d)
        result = PORT.apply(g, action)
        assert result.ok, result.reason
        if action.kind in ("confirm_attack", "confirm_blocks"):
            break
        if action.kind == "declare_attacker":
            attackers.add(action.source)
        else:
            blocks[action.source] = action.targets[0]
        assert PORT.decision(g) == d, "a declaration step passed the decision on"
    if built.decision == "attack":
        return {"kind": "declare_attackers", "attackers": frozenset(attackers)}
    return {"kind": "declare_blockers", "blocks": blocks}


def matches(pattern: dict, action: dict, built: Built) -> bool:
    """PUZ-schema's pattern keys for a combat declaration."""
    def refs(values) -> set[str]:
        return {resolve(built, v) for v in values}

    for key, want in pattern.items():
        if key == "kind":
            ok = action["kind"] == want
        elif key == "attackers":
            ok = set(action["attackers"]) == refs(want)
        elif key == "attackers_include":
            ok = refs(want) <= set(action["attackers"])
        elif key == "attackers_exclude":
            ok = not refs(want) & set(action["attackers"])
        elif key in ("blocks", "blocks_include"):
            pairs = {resolve(built, b): resolve(built, a) for b, a in want.items()}
            ok = action["blocks"] == pairs if key == "blocks" else pairs.items() <= action["blocks"].items()
        else:
            raise ValueError(f"no combat pattern key {key!r}")
        if not ok:
            return False
    return True


def passes(position: dict, action: dict, built: Built) -> bool:
    """PUZ-schema's rule for one position: an `expect` matched (when there is one) and no `avoid` matched."""
    expect, avoid = position.get("expect"), position.get("avoid") or []
    return ((not expect or any(matches(p, action, built) for p in expect))
            and not any(matches(p, action, built) for p in avoid))


def labelled(action: dict, built: Built) -> dict:
    """The declaration with ids written as their labels, for reports and the twin check."""
    label = {oid: name for name, oid in built.ids.items()}
    if "attackers" in action:
        return {"kind": action["kind"], "attackers": sorted(label[a] for a in action["attackers"])}
    return {"kind": action["kind"], "blocks": {label[b]: label[a] for b, a in sorted(action["blocks"].items())}}
