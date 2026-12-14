"""SCP's ``GamePort`` (PLAN §1.3), over the rules API ``src.engine.scp_actions``.

``apply`` is ``scp_actions.apply``, the call the server's action path makes, so a bot, a test
and the server play by one set of rules. The five SCP decisions map onto the core's kinds:

    main -> "main"   rez -> "rez"   break -> "break"   neutralize -> "target"   discard -> "choice"

An ``Action`` is its ``SCPAction`` field by field: ``id``, ``label``, ``kind`` and
``disabled_reason`` as given, ``source`` the card's object id, and ``placement`` the place
joined by "/" as the id writes it (``"new"``, ``"cell/2"``, ``"central/hq"``), or None.

``redeal`` deals what the Foundation cannot see: the order of its own library, and the
Insurgency's hand with its library. The Insurgency's seat is SCP-7's: it would also have to
deal the Foundation's face-down installs, so it raises here.
"""
from __future__ import annotations

import random
from typing import Any, Optional

from src.ai.core.fork import redeal_pools
from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.scp_actions import SCPAction
from src.engine.types import CardType, EventType

KIND = {A.MAIN: "main", scp.REZ: "rez", scp.BREAK: "break", scp.NEUTRALIZE: "target", A.DISCARD: "choice"}

# The cards whose own effect draws, mills or deals damage (a random discard), or recovers: for an
# anomaly its contain, for any other card its play or its activation. tests/ai/scp/test_port.py
# finds the set from behaviour, by playing each card of the 10 decks with a spy on the RNG and on
# cards leaving a library.
CHANCE_CARDS = frozenset({
    "SCP-1190 Sealed Vault", "SCP-3001 Reality Bender", "SCP-3199 Keter Horror",
    "Class-A Amnestics", "Containment Recovery", "Enhanced Interrogation", "Mandatory Audit", "Site Director",
    "Anonymous Tip", "Data Heist", "Extraction", "Sabotage", "Safehouse",
})


def placement(place: Optional[tuple]) -> Optional[str]:
    return None if place is None else "/".join(str(part) for part in place)


def place_of(placement_text: Optional[str]) -> Optional[tuple]:
    """``"new"`` -> ("new",), ``"cell/2"`` -> ("cell", 2), ``"central/hq"`` -> ("central", "hq")."""
    if placement_text is None:
        return None
    where, _, name = placement_text.partition("/")
    if where == "new":
        return ("new",)
    return ("cell", int(name)) if where == "cell" else (where, name)


def is_chance(game: Any, a: SCPAction) -> bool:
    """Whether what follows ``a`` depends on a card or a draw its seat cannot see (PLAN §1.4 step 5)."""
    if a.kind in ("draw", "infiltrate"):
        return True
    if a.kind not in ("play", "activate", "contain"):
        return False
    obj = game.state.objects[a.card]
    if obj.name not in CHANCE_CARDS:
        return False
    anomaly = getattr(obj.card_def, "scp_kind", None) == CardType.SCP_ANOMALY
    return a.kind == "contain" if anomaly else a.kind in ("play", "activate")


class SCPPort:
    def decision(self, game: Any) -> Optional[Decision]:
        d = A.decision(game)
        return None if d is None else Decision(d.seat, KIND[d.kind])

    def legal(self, game: Any, d: Decision) -> list[Action]:
        return [Action(a.id, a.label, a.kind, source=a.card, placement=placement(a.place),
                       disabled_reason=a.disabled_reason, chance=is_chance(game, a))
                for a in A.legal_actions(game, d.seat)]

    def apply(self, game: Any, a: Action) -> Result:
        d = A.decision(game)
        seat = d.seat if d is not None else ""
        ok, reason, events = A.apply(game, SCPAction(seat, a.kind, a.source, place_of(a.placement)))
        return Result(ok, reason, tuple(e.type.name for e in events))

    def view(self, game: Any, seat: str) -> View:
        """What ``seat`` sees, keyed by faction and with no object id: its own hand by name, the other
        hand and both libraries as counts, both discards by name, each record's public numbers, the
        identities, the cells and centrals with face-down cards redacted, the assets and the rig."""
        state = game.state
        board = scp.public_board(state, seat)
        names = lambda ids: sorted(state.objects[oid].name for oid in ids)  # noqa: E731

        def no_id(card: Optional[dict]) -> Optional[dict]:
            return None if card is None else {k: v for k, v in card.items() if k != "id"}

        players = {}
        for pid in state.players:
            rec, public = scp.ensure_scp_state(state, pid), board["players"][pid]
            hand = scp.hand_ids(state, pid)
            players[rec["faction"]] = {
                **{k: public[k] for k in ("credits", "ap", "containment_points", "liberation_points",
                                          "total_breach", "exposed")},
                "identity": state.objects[rec["identity"]].name if rec.get("identity") else None,
                "hand": names(hand) if pid == seat else len(hand),
                "library": len(scp.deck_ids(state, pid)),
                "discard": names(scp.discard_ids(state, pid)),
                "cells": [{"id": c["id"], "anomaly": no_id(c["anomaly"]), "layers": [no_id(x) for x in c["layers"]]}
                          for c in public["cells"]],
                "centrals": {k: [no_id(x) for x in v] for k, v in public["centrals"].items()},
                "assets": ["[FACE-DOWN]" if scp.card_hidden_from(state, state.objects[oid], seat)
                           else state.objects[oid].name for oid in rec["assets"]],
                "rig": [state.objects[oid].name for oid in rec["rig"]],
            }
        runner = scp._runner_of_run(state)
        run = None
        if runner is not None:
            r = state.scp_state[runner]["run"]
            run = {"target": list(r["target"]), "at": r["at"], "pending": KIND.get(r["pending"])}
        d = A.decision(game)
        faction = lambda pid: scp.faction_of(state, pid) if pid else None  # noqa: E731
        return View.of(seat, {
            "seat": faction(seat), "turn": state.turn_number, "active": faction(state.active_player),
            "decision": None if d is None else [faction(d.seat), KIND[d.kind]], "run": run, "players": players,
        })

    def outcome(self, game: Any) -> Optional[Outcome]:
        if not game.is_game_over():
            return None
        wins = [e.payload for e in game.state.event_log if e.type == EventType.SCP_WIN]
        if not wins:
            raise RuntimeError("the SCP game is over with no SCP_WIN event")
        return Outcome(wins[0]["winner"], wins[0]["reason"], game.state.turn_number)

    def known_lists(self, game: Any) -> dict[str, list[str]]:
        """Each seat's deck by card name, sorted: every card it owns but its identity."""
        state = game.state
        lists: dict[str, list[str]] = {pid: [] for pid in state.players}
        for oid, obj in state.objects.items():
            if obj.owner in lists and getattr(obj.card_def, "scp_kind", None) != CardType.SCP_IDENTITY:
                lists[obj.owner].append(obj.name)
        return {pid: sorted(names) for pid, names in lists.items()}

    def redeal(self, fork: Any, seat: str, rng: random.Random) -> None:
        state = fork.state
        if scp.faction_of(state, seat) != scp.FOUNDATION:
            raise NotImplementedError(
                "SCP-7 deals what the Insurgency cannot see: the Foundation's hand, library and face-down installs")
        ins = scp.opponent_of(state, seat)
        redeal_pools(fork, seat, rng, [[f"library_{seat}"], [f"hand_{ins}", f"library_{ins}"]])

    def facts(self, game: Any) -> dict[str, Any]:
        return A.state_facts(game)


PORT = SCPPort()
