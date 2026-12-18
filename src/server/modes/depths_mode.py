"""
Server-side Depths: Submarine Fleet mode adapter.

Setup, the request-to-action mapping, the game log and the client fields for
the 5-phase Depths engine (DIVE → MANEUVER → ENGAGEMENT → REGROUP → SURFACE).
The game loop and the human prompt are the base adapter's.
"""

from __future__ import annotations

import asyncio
from typing import TYPE_CHECKING, Any, Callable, Optional

from src.engine.types import CardType, Event, EventStatus, EventType, ZoneType
from src.server.models import GameLogEntry

from .base import HUMAN_ACTION_TIMEOUT_S, ModeAdapter, broadcast_state, fits_log_line, log_entry

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import CardData, PlayerActionRequest


# How Play plays a hand card, by the card's type, and the engine action each
# way is. The board sends DEPTHS_PLAY_CARD for every card and reads the same
# word from ``mode_state.depths_cards``.
_PLAY_BY_TYPE = (
    (CardType.DEPTHS_VESSEL, "deploy"),
    (CardType.DEPTHS_MINE, "mine"),
    (CardType.INSTANT, "cast"),
    (CardType.SORCERY, "cast"),
    (CardType.ENCHANTMENT, "cast"),
    (CardType.DEPTHS_CREW, "attach"),
    (CardType.DEPTHS_WEAPON, "attach"),
)
_PLAY_ACTIONS = {
    "deploy": "DEPTHS_DEPLOY_VESSEL",
    "mine": "DEPTHS_LAY_MINE",
    "cast": "DEPTHS_CAST_SPELL",
    "attach": "DEPTHS_ATTACH",
}


def play_kind(obj: Any) -> Optional[str]:
    """How Play plays ``obj``: "deploy", "mine", "cast", "attach", or None."""
    types = obj.characteristics.types
    return next((kind for card_type, kind in _PLAY_BY_TYPE if card_type in types), None)


def printed_band(obj: Any) -> Optional[str]:
    """The band a card goes to when none is chosen, by name, or None."""
    band = getattr(obj.card_def, "depths_default_depth", None) if obj.card_def else None
    return getattr(band, "name", band)


def charge_cost_fields(cost_text: Optional[str]) -> dict[str, Any]:
    """A Depths cost as the client reads it: ``{"tc", "sc"}``, plus ``"either"``
    for the part either pool may pay and ``"x"`` (its pool) for an X cost."""
    from src.engine.depths import parse_charge_cost

    cost = parse_charge_cost(cost_text)
    fields: dict[str, Any] = {"tc": cost.torpedo, "sc": cost.sonar}
    if cost.hybrid:
        fields["either"] = cost.hybrid
    if cost.x_pool:
        fields["x"] = cost.x_pool
    return fields


def _abilities(obj: Any, turn: int) -> list[dict[str, Any]]:
    """``obj``'s activated abilities in index order, as the client offers them."""
    return [
        {
            "index": index,
            "cost": charge_cost_fields(ability.cost_text),
            "text": ability.description,
            "targets": ability.targets_required,
            "used": bool(
                (ability.once_per_turn and ability.last_activation_turn == turn)
                or ability.once_per_game_used
            ),
        }
        for index, ability in enumerate(obj.state.activated_abilities)
    ]


def _band_costs(obj: Any) -> dict[str, dict[str, Any]]:
    """What deploying the Vessel ``obj`` costs at each band, by band name:
    its printed cost, plus 1 Sonar a band below its own (``depths.deploy_cost``)."""
    from src.engine import depths

    return {band.name: charge_cost_fields(depths.deploy_cost(obj, band)) for band in depths.DepthBand}


def _card_entries(session: "GameSession", viewer_id: Optional[str]) -> dict[str, dict[str, Any]]:
    """What each card can do, by object id: how each of the viewer's hand
    cards plays (a Vessel's price at each band too), what each attachment is
    attached to (a Weapon's charges too), and the abilities of each permanent
    the viewer controls."""
    game = session.game
    entries: dict[str, dict[str, Any]] = {}
    for obj in game.get_hand(viewer_id) if viewer_id else []:
        kind = play_kind(obj)
        entry: dict[str, Any] = {"play": kind}
        if kind == "deploy":
            # The engine's own fallback for a Vessel with no printed band.
            entry["default_band"] = printed_band(obj) or "SURFACE"
            entry["band_costs"] = _band_costs(obj)
        elif kind == "mine":
            entry["default_band"] = printed_band(obj)
        entry["target"] = getattr(obj.card_def, "depths_target", None) if obj.card_def else None
        entries[obj.id] = entry

    for obj in game.get_battlefield():
        entry = {}
        if obj.state.attached_to:
            entry["attached_to"] = obj.state.attached_to
            if CardType.DEPTHS_WEAPON in obj.characteristics.types:
                charges = getattr(obj.state, "depths_weapon_charges", None)
                if charges is None and obj.card_def is not None:
                    charges = getattr(obj.card_def, "depths_weapon_charges", None)
                entry["charges"] = charges
        if viewer_id and obj.controller == viewer_id and obj.state.activated_abilities:
            entry["abilities"] = _abilities(obj, game.state.turn_number)
        if entry:
            entries[obj.id] = entry
    return entries


def _hand_card(session: "GameSession", player_id: str, card_id: Optional[str]) -> Any:
    """The card ``card_id`` in ``player_id``'s hand, or None."""
    return next((obj for obj in session.game.get_hand(player_id) if obj.id == card_id), None)


def _not_in_hand(session: "GameSession", card_id: Optional[str]) -> str:
    """The refusal for a card that is not in the player's hand. A card in a
    public zone is named; a hidden one (another hand, a library) only by id."""
    if not card_id:
        return "Choose a card to play"
    obj = session.game.state.objects.get(card_id)
    public = obj is not None and obj.zone in (ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD, ZoneType.EXILE)
    return f"{obj.name if public else card_id}: not in your hand"


_ANSWER_ID_FIELDS = ("attacker_id", "target_id", "interceptor_id")


def _answer_shape_problem(request: "PlayerActionRequest") -> Optional[str]:
    """Why an ``attackers`` or ``interceptors`` row cannot reach the engine, or None.

    The request model leaves the rows' values untyped, and the turn manager
    uses the ids as dictionary keys, so a list there would raise inside the
    game loop. A missing key is the engine's to refuse.
    """
    for name, rows in (("attackers", request.attackers), ("interceptors", request.interceptors)):
        for row in rows or []:
            if not isinstance(row, dict):
                return f"Each of {name} must be an object"
            for field in _ANSWER_ID_FIELDS:
                if row.get(field) is not None and not isinstance(row[field], str):
                    return f"{field} must be an object id"
            if row.get("firing_band") is not None and not isinstance(row["firing_band"], str):
                return "firing_band must be a band name"
    return None


# ---------------------------------------------------------------------------
# How the game ended
# ---------------------------------------------------------------------------

def loss_cause(state: Any, player_id: str) -> Optional[str]:
    """Why ``player_id`` lost, read from the final state: ``"flagship_sunk"``
    (the Flagship gone or its damage at its hull, as ``check_loss`` reads it),
    ``"fleet_wiped"`` (no Vessel left in play, hand or library) or
    ``"empty_deck"`` (lost with the Flagship afloat and an empty library: a
    draw from an empty library sets ``has_lost`` with no event). None if the
    state shows none of the three."""
    from src.engine import depths

    flagship = depths.get_flagship(player_id, state)
    if flagship is None or flagship.state.damage >= int(flagship.characteristics.toughness or depths.FLAGSHIP_HULL):
        return "flagship_sunk"
    if depths.count_vessels(player_id, state) == 0:
        return "fleet_wiped"
    library = state.zones.get(f"library_{player_id}")
    if library is not None and not library.objects:
        return "empty_deck"
    return None


def end_of_game(session: "GameSession") -> Optional[dict[str, Optional[str]]]:
    """``{"winner", "loser", "cause"}`` once the game is over, else None.

    A seat that lost gives the loser and its ``loss_cause``; a winner set with
    no seat lost is a Concede (the route sets the winner, ``match.py``), cause
    ``"conceded"``. A match that ended with neither (the human prompt timed
    out three times) has no loser and no cause.
    """
    if not session.is_finished:
        return None
    state = session.game.state
    winner = session.winner_id
    loser = next((pid for pid in session.player_ids if state.players[pid].has_lost), None)
    if loser is not None:
        return {"winner": winner, "loser": loser, "cause": loss_cause(state, loser)}
    if winner is not None:
        return {"winner": winner, "loser": next(pid for pid in session.player_ids if pid != winner),
                "cause": "conceded"}
    return {"winner": None, "loser": None, "cause": None}


# ---------------------------------------------------------------------------
# The game log: one line per engine event a player needs (PLAN §3.2 rule 7)
# ---------------------------------------------------------------------------
#
# Each line is an icon key, at most 8 words, and its number in ``amount`` or
# in its text, never both. ``player`` is the acting seat, so the board replays
# the other seat's lines; a turn's start and the game's end belong to neither
# seat (a line of the viewer's own seat would show every line before it at
# once). Seats are named by ``session.player_names`` and a Flagship by its
# owner's seat; "your" is the board's word. No line names a card in a hand:
# the Surface discard and a card's draw give counts. The routine steps every
# turn repeats (untap, the Dive's resupply and draw, detection decay, phase
# changes) write none. The icon keys beyond the kit's are ``dive``,
# ``surface``, ``mine``, ``detect``, ``charge`` and ``end``.

LineFn = Callable[["GameSession", Event], Optional[GameLogEntry]]

_DISCARD_REASON = "depths_hand_limit_discard"


def _seat(session: "GameSession", player_id: Optional[str]) -> str:
    return session.player_names.get(player_id, "A player") if player_id else "A player"


def _band_word(band: Any) -> str:
    """A band as a line says it: "Deep"."""
    return str(getattr(band, "name", band)).title()


def _is_flagship(obj: Any) -> bool:
    return "Flagship" in obj.characteristics.subtypes


def _whose(session: "GameSession", obj: Any) -> str:
    """A permanent by its owner's seat: "Human's Coastal Raider", "Human's Flagship"."""
    return f"{_seat(session, obj.owner)}'s {'Flagship' if _is_flagship(obj) else obj.name}"


def _name(session: "GameSession", obj: Any) -> str:
    """A permanent's name, a Flagship by its owner's seat."""
    return _whose(session, obj) if _is_flagship(obj) else obj.name


def _target(session: "GameSession", target_id: Any) -> tuple[Optional[str], Optional[str]]:
    """``(the target as a line names it, its object id)``; a player is its Flagship."""
    from src.engine import depths

    state = session.game.state
    if target_id in state.players:
        flagship = depths.get_flagship(target_id, state)
        return f"{_seat(session, target_id)}'s Flagship", flagship.id if flagship else None
    obj = state.objects.get(target_id) if isinstance(target_id, str) else None
    return (_whose(session, obj), obj.id) if obj is not None else (None, None)


def _fit(*texts: str) -> str:
    """The first text that fits a log line; the last one regardless."""
    return next((text for text in texts if fits_log_line(text)), texts[-1])


def _line(session: "GameSession", event: Event, text: str, player: Optional[str], icon: str,
          card_ids: tuple = (), amount: Optional[int] = None) -> GameLogEntry:
    return log_entry(session, text, event.type.name.lower(), player, icon=icon, card_ids=card_ids, amount=amount)


def _event_index(session: "GameSession", event: Event) -> Optional[int]:
    """Where ``event`` sits in the event log: the session's drain has just moved past it."""
    events = session.game.state.event_log
    at = session._event_log_cursor - 1
    return at if 0 <= at < len(events) and events[at] is event else None


def _is_discard(event: Event, hand: str) -> bool:
    payload = event.payload or {}
    return (event.type == EventType.ZONE_CHANGE and event.status == EventStatus.RESOLVED
            and payload.get("reason") == _DISCARD_REASON and payload.get("from_zone") == hand)


def _zone_change_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    """A Vessel deployed from the hand, or the Surface discard (one line for the run, a count)."""
    from src.engine import depths

    payload = event.payload
    obj = session.game.state.objects.get(payload.get("object_id"))
    if obj is None:
        return None
    if payload.get("reason") == _DISCARD_REASON:
        hand = payload.get("from_zone")
        events = session.game.state.event_log
        at = _event_index(session, event)
        if at is None:
            count = 1
        elif at > 0 and _is_discard(events[at - 1], hand):
            return None
        else:
            count = 1
            while at + count < len(events) and _is_discard(events[at + count], hand):
                count += 1
        text = f"{_seat(session, obj.owner)} discarded {count} card{'' if count == 1 else 's'}."
        return _line(session, event, text, obj.owner, "discard")
    moved = (payload.get("from_zone_type"), payload.get("to_zone_type"))
    if moved == (ZoneType.HAND, ZoneType.BATTLEFIELD) and depths.is_vessel(obj):
        return _line(session, event, f"{_seat(session, obj.controller)} deployed {obj.name}.", obj.controller,
                     "play", (obj.id,))
    return None


def _lay_mine_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    payload = event.payload
    mine = session.game.state.objects.get(payload.get("object_id"))
    if mine is None:
        return None
    seat, band = _seat(session, mine.controller), _band_word(payload.get("depth_band"))
    text = _fit(f"{seat} laid {mine.name} at {band}.", f"{seat} laid a mine at {band}.")
    return _line(session, event, text, mine.controller, "mine", (mine.id,))


def _cast_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    payload = event.payload
    card = session.game.state.objects.get(payload.get("object_id"))
    if card is None:
        return None
    caster = payload.get("controller") or card.controller
    # The targets the engine took (a card with no ``depths_target`` ignores those sent).
    targets = [_target(session, t) for t in getattr(card.state, "chosen_targets", None) or []]
    text = f"{_seat(session, caster)} cast {card.name}."
    if len(targets) == 1 and targets[0][0]:
        text = _fit(f"{_seat(session, caster)} cast {card.name} on {targets[0][0]}.", text)
    return _line(session, event, text, caster, "cast", (card.id, *(oid for _, oid in targets)))


def _attach_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    objects = session.game.state.objects
    card, host = objects.get(event.payload.get("object_id")), objects.get(event.payload.get("target_id"))
    if card is None or host is None:
        return None
    seat = _seat(session, card.controller)
    text = _fit(f"{seat} attached {card.name} to {host.name}.", f"{seat} attached {card.name}.")
    return _line(session, event, text, card.controller, "play", (card.id, host.id))


def _charge_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    """A card's change to a seat's pools; the Dive's resupply (no source card) writes none."""
    source = session.game.state.objects.get(event.source) if event.source else None
    if source is None:
        return None
    payload = event.payload
    player = payload.get("player")
    changes = [(payload.get("tc_gained") or 0, "T"), (payload.get("sc_gained") or 0, "S")]
    gained = " ".join(f"{n}{pool}" for n, pool in changes if n > 0)
    lost = " ".join(f"{-n}{pool}" for n, pool in changes if n < 0)
    if not gained and not lost:
        return None
    seat = _seat(session, player)
    what = ", ".join(part for part in (gained and f"gained {gained}", lost and f"lost {lost}") if part)
    text = _fit(f"{seat} {what} {'from' if gained else 'to'} {source.name}.", f"{seat} {what}.")
    return _line(session, event, text, player, "charge", (source.id,))


def _draw_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    """A draw from an empty library, which ends the game; or a card's draw, as a count."""
    payload = event.payload
    player = payload.get("player")
    asked = payload.get("amount")
    asked = payload.get("count", 1) if asked is None else asked
    drawn = payload.get("resolved_count", asked)
    seat = session.game.state.players.get(player)
    if seat is not None and seat.has_lost and drawn < asked:
        return _line(session, event, f"{_seat(session, player)} drew from an empty deck.", None, "end")
    source = session.game.state.objects.get(event.source) if event.source else None
    if source is None or drawn <= 0:
        return None
    text = f"{_seat(session, player)} drew {'a card' if drawn == 1 else f'{drawn} cards'}."
    return _line(session, event, text, player, "draw", (source.id,))


def _move_line(verb: str, icon: str) -> LineFn:
    """A dive or a surface: the Vessel and the band it reached."""

    def line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
        obj = session.game.state.objects.get(event.payload.get("object_id"))
        if obj is None:
            return None
        band = _band_word(event.payload.get("to_band"))
        text = _fit(f"{_whose(session, obj)} {verb} to {band}.", f"{obj.name} {verb} to {band}.")
        return _line(session, event, text, obj.controller, icon, (obj.id,))

    return line


def _attack_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    """The attacker, its target, and its firing band when it is not its own."""
    payload = event.payload
    attacker = session.game.state.objects.get(payload.get("attacker_id"))
    if attacker is None:
        return None
    target, target_id = _target(session, payload.get("target_id"))
    target_obj = session.game.state.objects.get(target_id) if target_id else None
    firing = payload.get("firing_depth_band")
    aimed = f"{attacker.name} fired at {target or 'a target'}"
    texts = [f"{aimed}."]
    if firing is not None and firing != attacker.state.depth_band:
        texts.insert(0, f"{aimed} from {_band_word(firing)}.")
    if target_obj is not None:
        # The target's own name when its owner's does not fit.
        texts.append(f"{attacker.name} fired at {_name(session, target_obj)}.")
    text = _fit(*texts, f"{attacker.name} fired.")
    return _line(session, event, text, payload.get("attacking_player") or attacker.controller, "attack",
                 (attacker.id, target_id))


def _detect_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    """Combat's detection names the defending seat; a card's or a Mine's names the card."""
    payload = event.payload
    objects = session.game.state.objects
    vessel = objects.get(payload.get("object_id") or payload.get("attacker_id"))
    if vessel is None:
        return None
    defender = payload.get("defender")
    source = objects.get(event.source) if event.source else None
    if defender:
        who, player, ids = _seat(session, defender), defender, (vessel.id,)
    elif source is not None and source is not vessel:
        who, player, ids = source.name, event.controller or source.controller, (source.id, vessel.id)
    else:
        who, player, ids = _seat(session, event.controller), event.controller, (vessel.id,)
    text = _fit(f"{who} detected {_whose(session, vessel)}.", f"{who} detected {vessel.name}.")
    return _line(session, event, text, player, "detect", ids)


def _detection_fail_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    payload = event.payload
    vessel = session.game.state.objects.get(payload.get("attacker_id"))
    if vessel is None:
        return None
    defender = payload.get("defender")
    text = _fit(f"{_seat(session, defender)} failed to detect {vessel.name}.", f"{vessel.name} was not detected.")
    return _line(session, event, text, defender, "detect", (vessel.id,))


def _block_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    objects = session.game.state.objects
    blocker, attacker = objects.get(event.payload.get("blocker_id")), objects.get(event.payload.get("attacker_id"))
    if blocker is None or attacker is None:
        return None
    text = _fit(f"{blocker.name} intercepted {attacker.name}.", f"{blocker.name} intercepted.")
    return _line(session, event, text, blocker.controller, "block", (blocker.id, attacker.id))


def _acting_seat(session: "GameSession", event: Event) -> Optional[str]:
    """The seat whose card did it: the source card's controller, else the event's, else the active seat."""
    source = session.game.state.objects.get(event.source) if isinstance(event.source, str) else None
    if source is not None:
        return source.controller
    return event.controller or session.game.state.active_player


def _damage_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    payload = event.payload
    amount = payload.get("amount") or 0
    if amount <= 0:
        return None
    target, target_id = _target(session, payload.get("target"))
    # A later shot of a volley at a Vessel an earlier one sank hits nothing.
    if target is None or (target_id and _sunk_before(session, event, target_id)):
        return None
    source = session.game.state.objects.get(payload.get("source") or event.source or "")
    event_source = source.id if source is not None else None
    player = source.controller if source is not None else _acting_seat(session, event)
    target_obj = session.game.state.objects.get(target_id) if target_id else None
    short = _name(session, target_obj) if target_obj is not None else target
    text = _fit(f"{target} took damage.", f"{short} took damage.")
    return _line(session, event, text, player, "damage", (event_source, target_id), amount)


def _damage_remove_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    obj = session.game.state.objects.get(event.payload.get("object_id"))
    amount = event.payload.get("amount") or 0
    if obj is None or amount <= 0:
        return None
    text = _fit(f"{_whose(session, obj)} was repaired.", f"{obj.name} was repaired.")
    return _line(session, event, text, _acting_seat(session, event), "heal", (obj.id,), amount)


def _mine_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    objects = session.game.state.objects
    mine, vessel = objects.get(event.payload.get("mine_id")), objects.get(event.payload.get("target_id"))
    if mine is None or vessel is None:
        return None
    text = _fit(f"{_name(session, vessel)} hit {mine.name}.", f"{vessel.name} hit a mine.")
    return _line(session, event, text, mine.controller, "mine", (mine.id, vessel.id))


def _sunk_before(session: "GameSession", event: Event, object_id: str) -> bool:
    """Whether an earlier destroy already sank ``object_id`` since it last came
    into play: combat, the damage check and the turn's check each emit one."""
    events = session.game.state.event_log
    at = _event_index(session, event)
    for index in range(at - 1 if at is not None else -1, -1, -1):
        earlier = events[index]
        payload = earlier.payload or {}
        if payload.get("object_id") != object_id:
            continue
        if earlier.type == EventType.OBJECT_DESTROYED and earlier.status == EventStatus.RESOLVED:
            return True
        if earlier.type == EventType.ZONE_CHANGE and payload.get("to_zone_type") == ZoneType.BATTLEFIELD:
            return False
    return False


def _destroyed_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    """A Vessel sunk, once; a Mine spent writes none."""
    from src.engine import depths

    obj = session.game.state.objects.get(event.payload.get("object_id"))
    if obj is None or not depths.is_vessel(obj) or _sunk_before(session, event, obj.id):
        return None
    text = _fit(f"{_whose(session, obj)} sank.", f"{obj.name} sank.")
    return _line(session, event, text, _acting_seat(session, event), "death", (obj.id,))


def _ability_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    """An ability's use, before the lines of what it did: "Human used Salvage Diver."."""
    source = session.game.state.objects.get(event.payload.get("object_id"))
    if source is None:
        return None
    player = event.payload.get("player") or source.controller
    text = _fit(f"{_seat(session, player)} used {source.name}.", f"{source.name} was used.")
    return _line(session, event, text, player, "ability", (source.id,))


def _turn_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    return _line(session, event, f"{_seat(session, event.payload.get('player'))}'s turn.", None, "turn")


_CAUSE_WORDS = {"flagship_sunk": "Flagship sunk", "fleet_wiped": "no Vessels left", "empty_deck": "empty deck"}


def _loses_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    player = event.payload.get("player")
    cause = _CAUSE_WORDS.get(loss_cause(session.game.state, player))
    text = f"{_seat(session, player)} lost: {cause}." if cause else f"{_seat(session, player)} lost."
    return _line(session, event, text, None, "end")


_LINES: dict[EventType, LineFn] = {
    EventType.ZONE_CHANGE: _zone_change_line,
    EventType.DEPTHS_LAY_MINE: _lay_mine_line,
    EventType.SPELL_CAST: _cast_line,
    EventType.ATTACH: _attach_line,
    EventType.ACTIVATE: _ability_line,
    EventType.DEPTHS_RESUPPLY: _charge_line,
    EventType.DRAW: _draw_line,
    EventType.DEPTHS_DIVE: _move_line("dove", "dive"),
    EventType.DEPTHS_SURFACE_VESSEL: _move_line("rose", "surface"),
    EventType.ATTACK_DECLARED: _attack_line,
    EventType.DEPTHS_DETECT: _detect_line,
    EventType.DEPTHS_DETECTION_FAIL: _detection_fail_line,
    EventType.BLOCK_DECLARED: _block_line,
    EventType.DAMAGE: _damage_line,
    EventType.DAMAGE_REMOVE: _damage_remove_line,
    EventType.DEPTHS_MINE_TRIGGER: _mine_line,
    EventType.OBJECT_DESTROYED: _destroyed_line,
    EventType.TURN_START: _turn_line,
    EventType.PLAYER_LOSES: _loses_line,
}


def event_line(session: "GameSession", event: Event) -> Optional[GameLogEntry]:
    """The log line for one engine event, or None: only an event that resolved has one."""
    if event.status != EventStatus.RESOLVED:
        return None
    line = _LINES.get(event.type)
    return line(session, event) if line is not None else None


class DepthsModeAdapter(ModeAdapter):
    """Depths: Submarine Fleet server adapter."""

    action_prefix = "DEPTHS"
    timeout_action = "DEPTHS_END_TURN"
    # A defence answer waits through the rest of the bot's turn.
    end_turn_actions = frozenset({"DEPTHS_END_TURN", "DEPTHS_DETECT", "DEPTHS_DECLARE_INTERCEPTORS"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.depths_adapter import DepthsAIAdapter

        # Resolve global difficulty from session.
        if session.ai_profiles_by_player:
            first_profile = next(iter(session.ai_profiles_by_player.values()))
            difficulty = first_profile.get("difficulty", session.ai_difficulty or "medium")
        else:
            difficulty = session.ai_difficulty or "medium"
        if hasattr(difficulty, "value"):
            difficulty = difficulty.value
        difficulty = str(difficulty).strip().lower()

        tm = session.game.turn_manager

        # Register AI handlers per AI player. Skip ultra-AI players — those
        # are driven externally via /action (an external Claude Code agent).
        ai_player_ids = [pid for pid in session.player_ids if pid not in session.human_players]
        for pid in ai_player_ids:
            if session.is_ultra_ai_player(pid):
                continue
            profile = session.ai_profiles_by_player.get(pid) or {}
            player_diff = profile.get("difficulty", difficulty)
            adapter = DepthsAIAdapter(difficulty=str(player_diff).strip().lower())
            if hasattr(tm, "set_ai_handler"):
                tm.set_ai_handler(adapter, pid)
            if hasattr(tm, "set_ai_player"):
                tm.set_ai_player(pid)

        # Detach ultra-AI seats so the depths turn manager routes them via
        # human_action_handler (resolved by /action).
        session.detach_ultra_from_engine_ai_sets()

        # Wire human action handler (humans OR ultra AIs).
        if (session.human_players or session.has_ultra_ai) and hasattr(tm, "human_action_handler"):
            tm.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )
            # Only people are asked to defend: an Ultra agent leaves whenever
            # it is not the active seat and owes no choice, so a defence
            # prompt would wait out its timeout. It defends as a seat
            # without a handler does: not at all.
            tm.defence_prompt_seats = set(session.human_players)
            tm.human_choice_handler = (
                lambda pid, gs: self.get_human_choice(session, pid)
            )

    async def get_human_choice(self, session: "GameSession", player_id: str) -> None:
        """Wait until ``player_id`` answers the engine's pending choice.

        Registered as the turn manager's ``human_choice_handler``. Opens the
        wait the MTG path opens (``GameSession._get_human_action``), so the
        ``/choice`` route answers it through ``session.handle_choice``. After
        ``HUMAN_ACTION_TIMEOUT_S`` the choice gets its first options. A game
        that ends meanwhile (``finish_match`` cancels the wait) returns at once.
        """
        choice = session.game.get_pending_choice_for_player(player_id)
        if choice is None:
            return
        # The move that led here (an End Turn that reached Surface) is done.
        if session._action_processed_event:
            session._action_processed_event.set()
            session._action_processed_event = None

        future = asyncio.get_event_loop().create_future()
        session._pending_choice_future = future
        session._pending_choice_player_id = player_id
        session._pending_choice_id = choice.id
        await broadcast_state(session)
        try:
            await asyncio.wait_for(future, timeout=HUMAN_ACTION_TIMEOUT_S)
        except asyncio.TimeoutError:
            first = [opt.get("id") if isinstance(opt, dict) else opt
                     for opt in choice.options[:choice.min_choices]]
            session.game.submit_choice(choice.id, player_id, first)
        except asyncio.CancelledError:
            # The game loop's own cancellation goes on; a wait finish_match
            # cancelled ends here.
            task = asyncio.current_task()
            if task is not None and task.cancelling():
                raise
        finally:
            if session._pending_choice_future is future:
                session._pending_choice_future = None
                session._pending_choice_player_id = None
                session._pending_choice_id = None

    async def handle_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        """Dispatch a Depths player action to the pending turn-manager future."""
        shape_problem = _answer_shape_problem(request)
        if shape_problem:
            return False, shape_problem

        active_player = session.game.get_active_player()

        # Detection and interceptor responses can come from the non-active player.
        non_active_actions = {"DEPTHS_DETECT", "DEPTHS_DECLARE_INTERCEPTORS"}
        if request.player_id != active_player and request.action_type not in non_active_actions:
            return False, "Not your turn"

        action_dict: dict[str, Any] = {"action_type": request.action_type}

        atype = request.action_type
        depth_band = getattr(request, "depth_band", None)

        if atype == "DEPTHS_PLAY_CARD":
            # Played by the card's type, as the action that type names.
            card = _hand_card(session, request.player_id, request.card_id)
            if card is None:
                return False, _not_in_hand(session, request.card_id)
            kind = play_kind(card)
            if kind is None:
                return False, f"{card.name} cannot be played"
            if kind == "mine":
                depth_band = depth_band or printed_band(card)
                if not depth_band:
                    return False, f"Choose a band for {card.name}"
            if kind == "attach" and not (request.targets and request.targets[0]):
                return False, f"Choose a Vessel for {card.name}"
            atype = _PLAY_ACTIONS[kind]

        if atype == "DEPTHS_DEPLOY_VESSEL":
            if not request.card_id:
                return False, "DEPTHS_DEPLOY_VESSEL requires card_id"
            action_dict = {
                "action_type": "DEPTHS_DEPLOY_VESSEL",
                "card_id": request.card_id,
                "depth_band": depth_band,
            }
        elif atype == "DEPTHS_DIVE":
            vessel_id = getattr(request, "vessel_id", None) or request.source_id
            action_dict = {
                "action_type": "DEPTHS_DIVE",
                "vessel_id": vessel_id,
            }
        elif atype in ("DEPTHS_SURFACE_VESSEL", "DEPTHS_SURFACE"):
            vessel_id = getattr(request, "vessel_id", None) or request.source_id
            action_dict = {
                "action_type": "DEPTHS_SURFACE_VESSEL",
                "vessel_id": vessel_id,
            }
        elif atype == "DEPTHS_ATTACH":
            action_dict = {
                "action_type": "DEPTHS_ATTACH",
                "card_id": request.card_id,
                "target_id": request.targets[0][0] if request.targets and request.targets[0] else None,
            }
        elif atype == "DEPTHS_CAST_SPELL":
            action_dict = {
                "action_type": "DEPTHS_CAST_SPELL",
                "card_id": request.card_id,
                "targets": [row[0] for row in request.targets if row] if request.targets else [],
                # The X a person chose; the engine refuses an X card with none ("Choose X").
                "x": int(request.x_value or 0),
            }
        elif atype == "DEPTHS_LAY_MINE":
            action_dict = {
                "action_type": "DEPTHS_LAY_MINE",
                "card_id": request.card_id,
                "depth_band": depth_band,
            }
        elif atype == "DEPTHS_ACTIVATE_ABILITY":
            action_dict = {
                "action_type": "DEPTHS_ACTIVATE_ABILITY",
                "source_id": request.source_id,
                "ability_index": getattr(request, "ability_index", 0),
                "targets": [row[0] for row in request.targets if row] if request.targets else [],
            }
        elif atype == "DEPTHS_DECLARE_ATTACKERS":
            attackers = list(request.attackers or [])
            action_dict = {
                "action_type": "DEPTHS_DECLARE_ATTACKERS",
                "attackers": attackers,
            }
        elif atype == "DEPTHS_DETECT":
            # The board sends ``detect_targets``; the Ultra prompt sends
            # ``attackers: [{attacker_id}]``; ``targets`` rows also work.
            detect_targets = list(request.detect_targets or [])
            if not detect_targets and request.attackers:
                detect_targets = [a.get("attacker_id") for a in request.attackers if a.get("attacker_id")]
            if not detect_targets and request.targets:
                detect_targets = [row[0] for row in request.targets if row]
            action_dict = {
                "action_type": "DEPTHS_DETECT",
                "detect_targets": detect_targets,
            }
        elif atype == "DEPTHS_DECLARE_INTERCEPTORS":
            # The board sends ``interceptors``; the Ultra prompt sends the
            # pairs in ``attackers``.
            interceptors = list(request.interceptors or request.attackers or [])
            action_dict = {
                "action_type": "DEPTHS_DECLARE_INTERCEPTORS",
                "interceptors": interceptors,
            }
        elif atype == "DEPTHS_END_TURN":
            action_dict = {"action_type": "DEPTHS_END_TURN"}
        else:
            return False, f"Unknown Depths action: {atype}"

        # The move's lines come from what the engine did (``log_line``).
        return await self.submit_human_action(session, request, action_dict)

    def log_line(self, session: "GameSession", event: Any) -> Optional[GameLogEntry]:
        return event_line(session, event)

    def serialize_card(self, session: "GameSession", obj: Any, **kwargs: Any) -> "CardData":
        """A Depths card with its real cost; on the battlefield, as a permanent
        with a Vessel's current hull (the shared serializer sends printed
        toughness for anything that is not a creature)."""
        from src.engine import depths
        from src.engine.queries import get_toughness

        if obj.zone == ZoneType.BATTLEFIELD:
            card = session._serialize_permanent(obj)
            if depths.is_vessel(obj):
                card.toughness = get_toughness(obj, session.game.state)
        else:
            card = session._serialize_card(obj)
        card.depths_cost = charge_cost_fields(obj.characteristics.mana_cost)
        # The shared serializer lists each set in hash order, which differs between processes.
        card.types = sorted(card.types)
        card.subtypes = sorted(card.subtypes)
        card.keywords = sorted(card.keywords or [])
        return card

    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """The turn phase, the combat context, each seat's charge cap for this
        turn, the viewer's hand, the board and the graveyards with real costs
        (and a Vessel in play with its current hull); in ``mode_state.depths_cards`` what each card can do, and once
        the game is over, in ``mode_state.depths_end`` who won and why."""
        from src.engine import depths

        depths_phase = None
        ts = getattr(session.game.turn_manager, "turn_state", None)
        if ts is not None:
            phase_obj = getattr(ts, "phase", None)
            if phase_obj is not None:
                depths_phase = getattr(phase_obj, "name", str(phase_obj))

        depths_combat: dict = {}
        raw_combat = getattr(game_state, "depths_combat_context", None)
        if isinstance(raw_combat, dict):
            depths_combat = dict(raw_combat)

        # Dive refills each pool up to this turn's cap; a card's gain may pass it.
        cap = depths.DepthsChargeSystem.cap_for_turn(game_state.turn_number)
        player_fields = {pid: {"tc_max": cap, "sc_max": cap} for pid in game_state.players}

        battlefield = [
            self.serialize_card(session, obj)
            for obj in session.game.get_battlefield()
            if not session.game.mode_adapter.excludes_from_battlefield_serialization(obj)
        ]
        hand = [self.serialize_card(session, obj) for obj in session.game.get_hand(viewer_id)] if viewer_id else []
        graveyard = {pid: [self.serialize_card(session, obj) for obj in session.game.get_graveyard(pid)]
                     for pid in game_state.players}

        mode_state: dict[str, Any] = {"depths_cards": _card_entries(session, viewer_id)}
        end = end_of_game(session)
        if end is not None:
            mode_state["depths_end"] = end
        return {
            "depths_phase": depths_phase,
            "depths_combat": depths_combat,
            "player_fields": player_fields,
            "battlefield": battlefield,
            "hand": hand,
            "graveyard": graveyard,
            "mode_state": mode_state,
        }
