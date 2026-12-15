"""What one seat believes about the other's deck: which served list it plays, from the seat's view alone.

A seat sees the other seat's identity and every card of it that is face up: its discard, its rig, its
rezzed layers and its contained anomalies (``scp.card_hidden_from``, ``scp.public_board``). It never
sees a card in a hand or a library, or a face-down card. A card seen once and hidden again (an anomaly
Containment Recovery takes from the discard back into a cell, face down) is no longer counted: the
view cannot tell which face-down card it is.

The prior is uniform over the other faction's served lists with that identity (Site-19 Command 2,
Overseer Council 4, Black Queen Cell 2, Sarkic Cult 1, Black Lodge Cell 1). A list's weight is the
chance that a deal of its 40 cards shows the seen cards, up to a factor every list shares: the product
over the seen names of C(copies, seen), the multivariate hypergeometric. It is zero when a name is seen
more often than the list holds it, and when the list's unseen cards cannot fill the face-down slots by
kind (more face-down layers than unseen layers, and so on).

The weights are integers, so ``sample_list`` draws exactly; lists go in name order, never by id.
Every function reads only what the viewer may see, so two true states with one view give one belief.
When no list of the identity holds the seen cards (a position no served game reaches), the belief is
empty: ``posterior`` returns ``{}`` and ``sample_list`` raises ``ValueError``.
"""
from __future__ import annotations

import functools
import math
import random
from collections import Counter
from typing import Any

from src.cards.scp import decks as D
from src.engine import scp
from src.engine.types import CardDefinition, CardType

SLOT_KINDS = {"anomaly": CardType.SCP_ANOMALY, "layer": CardType.SCP_LAYER, "asset": CardType.SCP_ASSET}


@functools.lru_cache(maxsize=None)
def _lists(faction: str) -> dict[str, tuple[str, Counter, dict[str, CardDefinition]]]:
    """Each served deck of ``faction``: its identity's name, its cards by name, and each name's definition."""
    decks = D.SCP_FOUNDATION_DECKS if faction == scp.FOUNDATION else D.SCP_INSURGENCY_DECKS
    out = {}
    for key in sorted(decks):
        identity, build = decks[key]
        cards = build()
        out[key] = (identity.name, Counter(cd.name for cd in cards), {cd.name: cd for cd in cards})
    return out


def definitions(deck: str) -> dict[str, CardDefinition]:
    """Each card name of a served deck, and its definition."""
    faction = scp.FOUNDATION if deck in D.SCP_FOUNDATION_DECKS else scp.INSURGENCY
    return _lists(faction)[deck][2]


def seen(game: Any, viewer: str) -> Counter:
    """The other seat's cards ``viewer`` sees, by name: its discard and its face-up installed cards."""
    state = game.state
    other = scp.opponent_of(state, viewer)
    out = Counter(state.objects[oid].name for oid in scp.discard_ids(state, other))
    battlefield = state.zones.get("battlefield")
    for oid in battlefield.objects if battlefield else ():
        obj = state.objects[oid]
        if obj.owner != other or getattr(obj.state, "scp_role", None) == "identity":
            continue
        if not scp.card_hidden_from(state, obj, viewer):
            out[obj.name] += 1
    return out


def face_down_slots(game: Any, viewer: str) -> list[tuple[str, str]]:
    """The other seat's face-down cards as (object id, slot kind), in the deal's order: the cells by id, each
    cell's anomaly then its layers in install order; then the centrals in ``scp.CENTRALS`` order; then the
    assets. The kind is the slot's, read from the record, never from the card."""
    state = game.state
    other = scp.opponent_of(state, viewer)
    rec = scp.ensure_scp_state(state, other)

    def hidden(oid: str) -> bool:
        obj = state.objects.get(oid)
        return obj is not None and scp.card_hidden_from(state, obj, viewer)

    slots = []
    for cell in sorted(rec["cells"], key=lambda c: c["id"]):
        if cell.get("anomaly") and hidden(cell["anomaly"]):
            slots.append((cell["anomaly"], "anomaly"))
        slots.extend((lid, "layer") for lid in cell["layers"] if hidden(lid))
    for name in scp.CENTRALS:
        slots.extend((lid, "layer") for lid in rec["centrals"].get(name, []) if hidden(lid))
    slots.extend((aid, "asset") for aid in rec["assets"] if hidden(aid))
    return slots


def _identity(game: Any, viewer: str) -> tuple[str, str]:
    """The other seat's faction and its identity's name."""
    state = game.state
    rec = scp.ensure_scp_state(state, scp.opponent_of(state, viewer))
    ident = state.objects.get(rec.get("identity") or "")
    return rec["faction"], ident.name if ident is not None else ""


def unseen(deck: str, seen_cards: Counter) -> list[str]:
    """A list's cards less the seen ones, as names sorted, one per copy."""
    faction = scp.FOUNDATION if deck in D.SCP_FOUNDATION_DECKS else scp.INSURGENCY
    return sorted((_lists(faction)[deck][1] - seen_cards).elements())


def weights(game: Any, viewer: str) -> dict[str, int]:
    """Each list of the other identity, and its weight (an integer; 0 for a list the view rules out)."""
    faction, identity = _identity(game, viewer)
    seen_cards = seen(game, viewer)
    need = Counter(kind for _oid, kind in face_down_slots(game, viewer))
    out = {}
    for key, (ident, counts, defs) in _lists(faction).items():
        if ident != identity:
            continue
        if any(n > counts[name] for name, n in seen_cards.items()):
            out[key] = 0
            continue
        left = Counter(defs[name].scp_kind for name in (counts - seen_cards).elements())
        if any(left[SLOT_KINDS[kind]] < n for kind, n in need.items()):
            out[key] = 0
            continue
        out[key] = math.prod(math.comb(counts[name], n) for name, n in seen_cards.items())
    return out


def posterior(game: Any, viewer: str) -> dict[str, float]:
    """The other faction's deck key -> probability, over the lists of its identity; ``{}`` if none fits."""
    w = weights(game, viewer)
    total = sum(w.values())
    return {key: n / total for key, n in w.items()} if total else {}


def sample_list(game: Any, viewer: str, rng: random.Random) -> str:
    """One deck key drawn from the posterior with ``rng``, the lists in name order."""
    w = weights(game, viewer)
    total = sum(w.values())
    if not total:
        _faction, identity = _identity(game, viewer)
        raise ValueError(f"no served list of {identity} holds the seen cards {sorted(seen(game, viewer).elements())} "
                         f"and fills {len(face_down_slots(game, viewer))} face-down slots")
    pick = rng.randrange(total)
    for key in sorted(w):
        if pick < w[key]:
            return key
        pick -= w[key]
    raise AssertionError("unreachable: the weights sum to total")
