"""The one rules path of a Minecraft game (PLAN §1.3).

``decision(game)`` says which seat owes what; ``legal_actions(game, seat)``
lists every move that seat may make now, each enabled or disabled with the
reason the engine gives for refusing it; ``apply(game, action)`` refuses an
action with that reason and changes nothing, or takes it. The server takes a
person's moves through ``apply`` (``MinecraftTurnManager.execute_action``), so
the list a person is offered and the rules a person meets are one. ``apply``
is synchronous and never starts an event loop: ``apply`` of ``end`` runs the
turn's end and the next turn's start, so a fork (``src.ai.core.fork.fork``)
plays on through as many turns as it likes. The legacy bot's own turn still
calls the engine's ``mc.*`` functions (its swap is MC-12's).

Decisions (``MCDecision.kind``):

- ``main``: the active seat's turn. Its moves come in any order until it ends
  the turn: plays, Worker and avatar mines, an explore, an avatar attack, an
  attack declaration, ``end``.
- ``block``: the defender's answer to an attack declaration that waits for it
  (``minecraft_combat["phase"] == "declare_blockers"``): ``block``.

A declaration is legal only whole (MC-4): ``legal_actions`` lists one offer
per mob and column, ``declaration`` joins offers into one declaration, and
``apply`` takes a declaration of enabled offers with distinct mobs or refuses
it whole with the reason of its first offer that is refused. A block answer is
the same: one offer per attacker and blocker, joined by ``block_answer``.
Listing every whole declaration would be 4^k - 1 offers for k ready mobs.

Every reason is the engine's. ``legal_actions`` reads the engine's own checks
(``target_refusal``, ``attacker_refusal``, ``blocker_refusal``, ``can_block``,
``_discounted_cost`` with ``can_pay``) to find which offers are refused, and
takes each refused offer's words from the engine call ``apply`` makes for it:
every refusal of those calls comes before they change anything.

Order is hand order, battlefield order, biome index and column, never an id
value (PLAN §5).
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field
from typing import TYPE_CHECKING, Any, Literal, Optional, Union

from . import minecraft as mc
from . import minecraft_turn
from .turn import Phase
from .types import CardType, Event, GameObject, ZoneType

if TYPE_CHECKING:
    from .minecraft_turn import MinecraftTurnManager

Kind = Literal["main", "block"]

# A declared attacker's aim: a column 0 to 2; None lets the engine pick one; a request's legacy target id (the
# engine attacks that card's column, ``mc._column_from_raw``).
Aim = Union[int, str, None]


@dataclass(frozen=True)
class MCDecision:
    seat: str    # the player id that owes it
    kind: Kind   # "main": the active seat's turn; "block": the defender, while a declaration waits
    turn: int


@dataclass(frozen=True)
class MCAction:
    """One move of a seat. ``id`` is built from the fields, so it is stable for one action in one position;
    ``disabled_reason`` and ``label`` (set by ``legal_actions``) are not compared."""

    kind: str                                    # play | mine | explore | avatar_attack | declare | block | end
    seat: str
    card: Optional[str] = None                   # play: the hand card; mine: the Worker (None: the avatar mines)
    cell: Optional[tuple[int, int]] = None       # play: a grid card's cell (x, y)
    target: Optional[str] = None                 # play: the target (mc.target_choices; an avatar is its player id)
    biome: Optional[int] = None                  # mine, explore
    column: Optional[int] = None                 # avatar_attack
    attackers: tuple[tuple[str, Aim], ...] = ()  # declare: (mob, column) pairs, in the order they deal damage
    blocks: tuple[tuple[str, str], ...] = ()     # block: (attacker, blocker) pairs; () is "no block"
    disabled_reason: Optional[str] = field(default=None, compare=False)
    label: str = field(default="", compare=False)

    @property
    def id(self) -> str:
        parts: list[Any] = [self.kind, self.seat]
        for name in ("card", "cell", "target", "biome", "column"):
            value = getattr(self, name)
            if value is not None:
                parts.append({name: list(value) if isinstance(value, tuple) else value})
        if self.attackers:
            parts.append({"attackers": [list(pair) for pair in self.attackers]})
        if self.blocks:
            parts.append({"blocks": [list(pair) for pair in self.blocks]})
        return json.dumps(parts, separators=(",", ":"))


@dataclass(frozen=True)
class MCResult:
    ok: bool
    reason: str                 # the engine's answer: why it refused, or what it did ("Card played")
    events: tuple[Event, ...]   # the events the action and the steps after it returned


# ---------------------------------------------------------------------------
# The decision
# ---------------------------------------------------------------------------

def start(game) -> list[Event]:
    """A set-up game (decks in libraries, shuffled) to its first decision, as the session starts one: the
    seats in the order added, six cards each, every hand kept (no mulligan handler is set), then the first
    turn's start for the first seat. For the ladder and the tests; the server's start is the session's."""
    begin = len(game.state.event_log)
    minecraft_turn.run_sync(game.start_game())
    _turn_manager(game).begin_turn()
    return game.state.event_log[begin:]


def decision(game) -> Optional[MCDecision]:
    """The decision open now, or None once the game is over (or before the first turn begins, and between a
    turn's end and the next one's start). Pure."""
    state = game.state
    if game.is_game_over():
        return None
    combat = state.minecraft_combat or {}
    if combat.get("phase") == "declare_blockers" and combat.get("defending_player"):
        return MCDecision(combat["defending_player"], "block", state.turn_number)
    if state.active_player is None or _turn_manager(game).turn_state.phase == Phase.ENDING:
        return None
    return MCDecision(state.active_player, "main", state.turn_number)


# ---------------------------------------------------------------------------
# Legal actions
# ---------------------------------------------------------------------------

def legal_actions(game, seat: str) -> list[MCAction]:
    """Every offer ``seat`` has at the decision open now, enabled or disabled with the reason ``apply``
    gives; [] when the seat owes nothing.

    - main, in this order: ``play`` per hand card (a grid card once per empty cell, a card with a target
      rule once per ``mc.target_choices`` entry; a card that cannot be played is one offer, refused);
      ``mine`` per Worker and biome (a Worker that cannot mine is one offer); the avatar's ``mine`` per
      biome; ``explore`` per biome; ``avatar_attack`` per column; ``declare`` per own mob and column (a mob
      that cannot attack is one offer); ``end``.
    - block: ``block`` per attacker (as declared) and blocker (the defender's mobs, battlefield order),
      then the empty ``block``.
    """
    d = decision(game)
    if d is None or d.seat != seat:
        return []
    if d.kind == "block":
        return _block_offers(game, seat)
    return [*_play_offers(game, seat), *_mine_offers(game, seat), *_avatar_offers(game, seat),
            *_declare_offers(game, seat), MCAction("end", seat, label="End turn")]


def declaration(offers: list[MCAction]) -> MCAction:
    """One declaration of the mobs of ``declare`` offers, in the order given (the order they deal damage)."""
    return MCAction("declare", _one_seat(offers, "declare"), attackers=tuple(p for o in offers for p in o.attackers))


def block_answer(offers: list[MCAction]) -> MCAction:
    """One block answer of the pairs of ``block`` offers."""
    return MCAction("block", _one_seat(offers, "block"), blocks=tuple(p for o in offers for p in o.blocks))


def _one_seat(offers: list[MCAction], kind: str) -> str:
    seats = {o.seat for o in offers}
    if not offers or len(seats) != 1 or any(o.kind != kind for o in offers):
        raise ValueError(f"join one seat's {kind} offers")
    return seats.pop()


def _play_offers(game, seat: str) -> list[MCAction]:
    state = game.state
    offers = []
    for oid in list(state.zones[f"hand_{seat}"].objects):
        card = state.objects[oid]
        choices = mc.target_choices(state, seat, card)
        targets = [None] if choices is None else choices
        grid = bool(card.characteristics.types & {CardType.MC_STRUCTURE, CardType.MC_BLOCK})
        cells: list[Optional[tuple[int, int]]] = _empty_cells(state, seat) if grid else [None]
        refused = (card.controller != seat or not targets or not cells
                   or not mc.can_pay(state, seat, mc._discounted_cost(state, seat, card)))
        if refused:
            # One offer whose fields make the engine give the play's first refusal.
            offer = MCAction("play", seat, card=oid, cell=cells[0] if cells else (0, 0),
                             target=targets[0] if targets else None)
            offers.append(_refused(game, offer, _play_label(state, card, None, None)))
            continue
        offers += [MCAction("play", seat, card=oid, cell=cell, target=target,
                            label=_play_label(state, card, cell, target))
                   for target in targets for cell in cells]
    return offers


def _empty_cells(state, seat: str) -> list[Optional[tuple[int, int]]]:
    grid = state.minecraft_grid[seat]
    return [(x, y) for y in range(mc.GRID_SIZE) for x in range(mc.GRID_SIZE) if grid[y][x] is None]


def _mine_offers(game, seat: str) -> list[MCAction]:
    state = game.state
    biomes = state.minecraft_biomes[seat]
    unmined = [i for i, biome in enumerate(biomes) if not biome.get("mined")]
    offers = []
    for worker in _own_mobs(state, seat):
        if "Worker" not in worker.characteristics.subtypes:
            continue
        if mc.attacker_refusal(state, seat, worker) is not None or not unmined:
            # The Worker's own reason, at a biome the engine checks it on.
            offer = MCAction("mine", seat, card=worker.id, biome=unmined[0] if unmined else 0)
            offers.append(_refused(game, offer, _words(f"{worker.name} mines")))
            continue
        for i, biome in enumerate(biomes):
            offer = MCAction("mine", seat, card=worker.id, biome=i, label=_words(f"{worker.name} mines {biome['name']}"))
            offers.append(offer if i in unmined else _refused(game, offer, offer.label))
    return offers


def _avatar_offers(game, seat: str) -> list[MCAction]:
    state = game.state
    used = state.players[seat].mc_avatar_action_used
    biomes = state.minecraft_biomes[seat]
    offers = []
    for i, biome in enumerate(biomes):
        offer = MCAction("mine", seat, biome=i, label=_words(f"Mine {biome['name']}"))
        offers.append(_refused(game, offer, offer.label) if used or biome.get("mined") else offer)
    for i, biome in enumerate(biomes):
        offer = MCAction("explore", seat, biome=i, label=_words(f"Explore {biome['name']}"))
        offers.append(_refused(game, offer, offer.label) if used or biome["name"] not in mc.BIOME_UPGRADES else offer)
    for column in range(mc.GRID_SIZE):
        offer = MCAction("avatar_attack", seat, column=column, label=f"Avatar attacks column {column + 1}")
        offers.append(_refused(game, offer, offer.label) if used else offer)
    return offers


def _declare_offers(game, seat: str) -> list[MCAction]:
    state = game.state
    offers = []
    for mob in _own_mobs(state, seat):
        reason = mc.attacker_refusal(state, seat, mob)
        if reason is not None:
            offers.append(MCAction("declare", seat, attackers=((mob.id, 0),), disabled_reason=reason,
                                   label=_words(f"{mob.name} attacks")))
            continue
        offers += [MCAction("declare", seat, attackers=((mob.id, column),),
                            label=_words(f"{mob.name} attacks column {column + 1}"))
                   for column in range(mc.GRID_SIZE)]
    return offers


def _block_offers(game, seat: str) -> list[MCAction]:
    state = game.state
    combat = state.minecraft_combat or {}
    blockers = _own_mobs(state, seat)
    offers = []
    for attack in combat.get("attackers") or []:
        attacker = state.objects.get(attack.get("attacker_id"))
        if attacker is None:
            continue
        for blocker in blockers:
            offer = MCAction("block", seat, blocks=((attacker.id, blocker.id),),
                             label=_words(f"Block {attacker.name} with {blocker.name}"))
            reason = mc.blocker_refusal(state, seat, blocker)
            if reason is not None:
                offers.append(MCAction("block", seat, blocks=offer.blocks, disabled_reason=reason, label=offer.label))
            elif not mc.can_block(blocker, attacker):
                offers.append(_refused(game, offer, offer.label))
            else:
                offers.append(offer)
    offers.append(MCAction("block", seat, label="No block"))
    return offers


def _own_mobs(state, seat: str) -> list[GameObject]:
    battlefield = state.zones.get("battlefield")
    mobs = (state.objects.get(oid) for oid in (battlefield.objects if battlefield else ()))
    return [obj for obj in mobs if obj and obj.controller == seat and obj.zone == ZoneType.BATTLEFIELD
            and CardType.MC_MOB in obj.characteristics.types]


def _refused(game, offer: MCAction, label: str) -> MCAction:
    """``offer`` disabled with the engine's reason: the refusal of the engine call ``apply`` makes for it.
    Every refusal of those calls comes before they change anything, so the call leaves the game as it was."""
    ok, reason, _events = _engine_call(game, offer)
    if ok:
        raise RuntimeError(f"legal_actions took a move it found refused: {offer.id}")
    return MCAction(offer.kind, offer.seat, card=offer.card, cell=offer.cell, target=offer.target, biome=offer.biome,
                    column=offer.column, attackers=offer.attackers, blocks=offer.blocks, disabled_reason=reason,
                    label=label)


def _play_label(state, card: GameObject, cell: Optional[tuple[int, int]], target: Optional[str]) -> str:
    if cell is not None:
        return _words(f"Place {card.name} {cell[0] + 1},{cell[1] + 1}")
    if target is None:
        return _words(f"Play {card.name}")
    named = state.objects.get(target) or state.players.get(target)
    return _words(f"Play {card.name} on {named.name if named else 'target'}")


def _words(text: str, most: int = 6) -> str:
    """``text`` cut to its first ``most`` words that hold a letter (PLAN §3.2's count; numbers are free)."""
    out, words = [], 0
    for token in text.split():
        words += any(ch.isalpha() for ch in token)
        if words > most:
            break
        out.append(token)
    return " ".join(out)


# ---------------------------------------------------------------------------
# Apply
# ---------------------------------------------------------------------------

def apply(game, action: MCAction) -> MCResult:
    """Refuse ``action`` and change nothing, or take it.

    Taken: ``end`` ends the turn and starts the next seat's (its draw and start-of-turn bonuses done), as
    ``run_turn`` does around a bot's turn, and returns at that seat's ``main``; the End Turn event a
    person's request writes (``_run_human_turn``) is not this path's. Any other action is its engine call, then
    the state-based check and avatar deaths (a burn to 0 respawns at a Bed), as a person's move has always had,
    but a ``declare``: it waits at the defender's ``block`` decision with its deaths unchecked, and the
    ``block`` resolves the combat and returns to the active seat. ``resolve_combat`` checks a declaration's
    deaths once, after every attack, its attack triggers included, so an avatar its trigger takes to 0 does not
    respawn at a Bed its combat destroys.

    A game no turn has begun in (one set up by hand, with no active seat) has no decision: its moves go to
    the engine's own checks alone, as they always have."""
    d = decision(game)
    reason = _gate(game, d, action)
    if reason is not None:
        return MCResult(False, reason, ())
    if action.kind == "end":
        return MCResult(True, "Turn ended", tuple(_end(game)))
    ok, message, events = _engine_call(game, action)
    if not ok:
        return MCResult(False, message, ())
    if action.kind != "declare":
        game.check_state_based_actions()
        events = [*events, *mc.handle_avatar_deaths(game)]
    return MCResult(True, message, tuple(events))


def _gate(game, d: Optional[MCDecision], a: MCAction) -> Optional[str]:
    if d is None:
        if game.is_game_over():
            return "The game is over"
        return "No turn has begun" if a.kind == "end" else None
    if a.seat != d.seat:
        return "Not your turn"
    if d.kind == "block" and a.kind != "block":
        return "Choose your blocks first"
    return None


def _end(game) -> list[Event]:
    tm = _turn_manager(game)
    events = tm.end_turn()
    if not game.is_game_over():
        events += tm.begin_turn()
    return events


def _engine_call(game, a: MCAction) -> tuple[bool, str, list[Event]]:
    """The engine call that takes ``a``: ``(ok, message, events)``."""
    seat = a.seat
    if a.kind == "play":
        cell = {"x": a.cell[0], "y": a.cell[1]} if a.cell is not None else None
        return mc.play_card(game, seat, a.card, cell=cell, target_id=a.target)
    if a.kind == "mine" and a.card is None:
        return mc.mine_biome(game, seat, a.biome or 0, avatar=True)
    if a.kind == "mine":
        return mc.mine_biome(game, seat, a.biome or 0, actor_id=a.card)
    if a.kind == "explore":
        return mc.explore_biome(game, seat, a.biome or 0)
    if a.kind == "avatar_attack":
        return mc.avatar_attack(game, seat, target_column=a.column)
    if a.kind == "declare":
        attacks = [{"attacker_id": mob, "target_id": aim} if isinstance(aim, str)
                   else {"attacker_id": mob, "target_column": aim} for mob, aim in a.attackers]
        return mc.declare_attackers(game, seat, attacks, auto_block=False)
    if a.kind == "block":
        return mc.declare_blockers(game, seat, [{"attacker_id": x, "blocker_id": b} for x, b in a.blocks])
    if a.kind == "unknown_avatar_action":
        return False, "Unknown avatar action", []
    return False, "Unknown Minecraft action", []


def _turn_manager(game) -> "MinecraftTurnManager":
    return game.turn_manager


# ---------------------------------------------------------------------------
# Requests
# ---------------------------------------------------------------------------

def from_request(seat: str, action: dict) -> MCAction:
    """A move as ``modes/mc.py`` hands it to the engine (``card_id``, ``cell``, ``target_id``, ``worker_id``,
    ``biome_index``, ``kind``, ``target_column``, ``attackers``, ``blockers``), or as a client sends it
    (``targets``, ``source_id``, ``action_kind``), as an action. A kind this path does not know is kept, and
    ``apply`` refuses it."""
    atype = action.get("action_type")
    biome = int(action.get("biome_index", 0) or 0)
    if atype == "MC_PLAY_CARD":
        targets = action.get("targets") or []
        target = action.get("target_id") or (targets[0][0] if targets and targets[0] else None)
        return MCAction("play", seat, card=action.get("card_id"), cell=mc._coerce_cell(action.get("cell")),
                        target=target)
    if atype == "MC_ASSIGN_WORKER":
        return MCAction("mine", seat, card=action.get("worker_id") or action.get("source_id"), biome=biome)
    if atype == "MC_AVATAR_ACTION":
        kind = action.get("kind") or action.get("action_kind") or "mine"
        if kind == "mine":
            return MCAction("mine", seat, biome=biome)
        if kind == "explore":
            return MCAction("explore", seat, biome=biome)
        if kind == "attack":
            return MCAction("avatar_attack", seat, column=action.get("target_column"))
        return MCAction("unknown_avatar_action", seat)
    if atype == "MC_EXPLORE_BIOME":
        return MCAction("explore", seat, biome=biome)
    if atype == "MC_DECLARE_ATTACKERS":
        return MCAction("declare", seat, attackers=tuple(
            (raw.get("attacker_id") or raw.get("id"), _aim(raw)) for raw in action.get("attackers") or []))
    if atype == "MC_DECLARE_BLOCKERS":
        return MCAction("block", seat, blocks=tuple(
            (raw.get("attacker_id"), raw.get("blocker_id")) for raw in action.get("blockers") or []))
    if atype == "MC_END_TURN":
        return MCAction("end", seat)
    return MCAction("unknown", seat)


def _aim(raw: dict) -> Aim:
    """What an attack entry aims at, as ``mc._column_from_raw`` reads it: a column 0 to 2 (an int, or a
    string of one), else the legacy target id it names, else None (the engine picks the column)."""
    column = raw.get("target_column")
    if isinstance(column, str) and column.strip().lstrip("-").isdigit():
        column = int(column)
    if isinstance(column, int) and not isinstance(column, bool) and 0 <= column < mc.GRID_SIZE:
        return column
    legacy = raw.get("target_id") or raw.get("target")
    return str(legacy) if legacy else None


def to_request(action: MCAction) -> dict:
    """The request fields a client sends for ``action`` (``PlayerActionRequest``, the player id aside)."""
    a = action
    if a.kind == "play":
        request: dict[str, Any] = {"action_type": "MC_PLAY_CARD", "card_id": a.card}
        if a.cell is not None:
            request["cell"] = {"x": a.cell[0], "y": a.cell[1]}
        if a.target is not None:
            request["targets"] = [[a.target]]
        return request
    if a.kind == "mine" and a.card is None:
        return {"action_type": "MC_AVATAR_ACTION", "action_kind": "mine", "biome_index": a.biome}
    if a.kind == "mine":
        return {"action_type": "MC_ASSIGN_WORKER", "source_id": a.card, "biome_index": a.biome}
    if a.kind == "explore":
        return {"action_type": "MC_AVATAR_ACTION", "action_kind": "explore", "biome_index": a.biome}
    if a.kind == "avatar_attack":
        return {"action_type": "MC_AVATAR_ACTION", "action_kind": "attack", "target_column": a.column}
    if a.kind == "declare":
        return {"action_type": "MC_DECLARE_ATTACKERS",
                "attackers": [{"attacker_id": mob, "target_column": aim} for mob, aim in a.attackers]}
    if a.kind == "block":
        return {"action_type": "MC_DECLARE_BLOCKERS",
                "blockers": [{"attacker_id": x, "blocker_id": b} for x, b in a.blocks]}
    if a.kind == "end":
        return {"action_type": "MC_END_TURN"}
    raise ValueError(f"no request for a {a.kind!r} action")


# ---------------------------------------------------------------------------
# Facts state_digest cannot read
# ---------------------------------------------------------------------------

def state_facts(game) -> dict:
    """The game's own state that objects and zones do not hold, as JSON values with ids as they are
    (``state_digest`` renumbers them).

    ``players``: each seat's materials, gear, oil counters, avatar action and exhaustion, life cap and loss.
    ``biomes``: each seat's biomes (name, level, yields, mined). ``grid``: each seat's 3x3 cells, by
    occupant. ``day``: the day phase and ``minecraft_round_turns``. ``combat``: ``minecraft_combat`` (the
    attackers and their columns, the defender, the legal blockers, the blocks). ``turn_data``: every entry
    whose value is JSON (the first mine and the day's discount per seat, the mobs that blocked this turn).
    ``battlefield``: each permanent's summoning sickness, exhaustion, attacking, blocking, gear slot,
    granted keywords and power and toughness changes. ``turn``: the number, the phase, the active seat and
    the next seat's place in turn order.
    """
    state = game.state
    tm = _turn_manager(game)
    players = {
        pid: {"materials": dict(p.mc_materials), "gear": dict(p.mc_avatar_gear), "oil": p.mc_oil_counters,
              "avatar_used": p.mc_avatar_action_used, "avatar_exhausted": p.mc_avatar_exhausted,
              "max_life": p.max_life, "has_lost": p.has_lost}
        for pid, p in state.players.items()
    }
    battlefield = []
    zone = state.zones.get("battlefield")
    for oid in zone.objects if zone else ():
        s = state.objects[oid].state
        battlefield.append({
            "id": oid, "sick": bool(s.summoning_sickness), "exhausted": bool(s.mc_exhausted),
            "attacking": bool(s.attacking), "blocking": bool(s.blocking), "gear": s.mc_gear_slot,
            "keywords": sorted(state.objects[oid].characteristics.keywords),
            "pt": [[m.get("power_mod", 0), m.get("toughness_mod", 0), str(m.get("duration", ""))]
                   for m in (getattr(s, "pt_modifiers", None) or [])],
        })
    return {
        "players": players,
        "biomes": {pid: [dict(b) for b in biomes] for pid, biomes in state.minecraft_biomes.items()},
        "grid": {pid: [list(row) for row in grid] for pid, grid in state.minecraft_grid.items()},
        "day": [state.minecraft_day_phase, state.minecraft_round_turns],
        "combat": _json(state.minecraft_combat or {}),
        "turn_data": {k: v for k, v in state.turn_data.items() if _is_json(v)},
        "battlefield": battlefield,
        "turn": {"number": state.turn_number, "phase": tm.turn_state.phase.name, "active": state.active_player,
                 "next": tm.current_player_index},
    }


def _json(value: Any) -> Any:
    return json.loads(json.dumps(value, default=str))


def _is_json(value: Any) -> bool:
    try:
        json.dumps(value)
    except (TypeError, ValueError):
        return False
    return True
