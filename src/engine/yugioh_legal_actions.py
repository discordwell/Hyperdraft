"""The one rules path of a Yu-Gi-Oh! game (PLAN §1.3).

``start``, ``decision``, ``legal_actions``, ``apply`` and ``state_facts`` drive a whole game one decision at a
time. ``decision(game)`` says which seat owes what; ``legal_actions(game, seat)`` lists exactly the moves the
engine takes at that decision, each built from the engine's own checks (the ``YugiohTurnManager._*_refusal``
methods, the ones its ``_do_*`` methods call) and the cards' declarations: a card's ``YgoTarget``s
(``yugioh_turn.ygo_targets``) and its activation rule (``card_def.ygo_activation``, read by name), never its
rules text. A card that declares no target is listed with none. ``apply(game, action)`` refuses a move that is
not listed, with the engine's reason, and changes nothing, or takes it and runs every automatic step to the next
decision, the phase moves and the next turn's beginning included. It is synchronous and never starts an event
loop; between two decisions the whole game is data on the ``Game`` (``ygo_turn_state``), so
``src.ai.core.fork.fork(game)`` copies a game between two decisions and ``apply`` on the copy plays on.
``YugiohTurnManager.run_turn`` drives the same steps for the server and the legacy bots.

Every choice is a field of the action. Ties are broken by a card's place (its seat, the choosing seat first, its
zone, then its slot or position in the zone), never by an object id, so one position lists one order in every
interpreter.

``legal_yugioh_actions`` and ``visible_yugioh_packet`` give the same list as the packet the Codex referee, the
puzzle loader and the recorder read (``id``, ``type``, ``payload``, ``label``, ``tags``). Imports only
``src.engine``.
"""

from __future__ import annotations

import dataclasses
import itertools
import json
from dataclasses import dataclass, field
from typing import Any, Literal, Optional

from src.engine.types import CardType, Event, GameObject, ObjectState, ZoneType
from src.engine.yugioh_turn import YugiohTurnManager, by_procedure, tributes_needed, ygo_targets
from src.engine.yugioh_types import YGOPhase

Kind = Literal["main", "battle", "discard"]

MAIN_PHASES = (YGOPhase.MAIN1, YGOPhase.MAIN2)
BATTLE_PHASES = (YGOPhase.BATTLE_START, YGOPhase.BATTLE_STEP, YGOPhase.DAMAGE_STEP, YGOPhase.BATTLE_END)
# A card's place: its zone's rank, in this order, after its seat (the choosing seat first).
_ZONES = ("hand", "monster_zone", "spell_trap_zone", "field_spell_zone", "graveyard", "banished", "extra_deck",
          "library")
LABEL_WORDS = 6


@dataclass(frozen=True)
class YgoDecision:
    seat: str   # the player id that owes it
    kind: Kind  # main: Main Phase 1 or 2; battle: the Battle Step; discard: over the hand limit at the End Phase
    phase: str  # the YGOPhase value


@dataclass(frozen=True)
class YgoAction:
    """One move a seat may make at a decision. ``id`` is built from the fields, so the same move in the same
    position has the same id; ``label`` is not compared.

    ``kind`` is one of ``normal_summon``, ``set_monster``, ``flip_summon``, ``change_position``,
    ``activate_spell``, ``activate_trap``, ``activate_monster_effect``, ``set_spell_trap``, ``declare_attack``,
    ``end_phase``, ``end_turn``, ``discard``."""

    kind: str
    seat: str
    card: Optional[str] = None           # the card summoned, set, flipped, activated or discarded; the attacker
    tributes: tuple[str, ...] = ()       # normal_summon, set_monster: the monsters tributed
    targets: tuple[str, ...] = ()        # an activation's picks: cost picks first, then its targets
    target: Optional[str] = None         # declare_attack: the monster attacked; None for a direct attack
    label: str = field(default="", compare=False)

    @property
    def id(self) -> str:
        return json.dumps([self.kind, self.seat, self.card, list(self.tributes), list(self.targets), self.target],
                          separators=(",", ":"))

    def engine_action(self) -> dict[str, Any]:
        """The action dict ``YugiohTurnManager._execute_action`` (or, for an attack, the battle step) takes."""
        if self.kind == "declare_attack":
            return {"action_type": "declare_attack", "attacker_id": self.card, "target_id": self.target}
        action: dict[str, Any] = {"action_type": self.kind}
        if self.card is not None:
            action["card_id"] = self.card
        if self.tributes:
            action["tribute_ids"] = list(self.tributes)
        if self.targets:
            action["targets"] = list(self.targets)
        return action


# ---------------------------------------------------------------------------
# The decision
# ---------------------------------------------------------------------------

def start(game) -> list[Event]:
    """A dealt game (``setup_game`` done) to its first decision: the first player's first turn begins."""
    tm: YugiohTurnManager = game.turn_manager
    yts = tm.ygo_turn_state
    if yts.active_player_id is None or yts.game_turn_count:
        raise ValueError("start takes a dealt Yu-Gi-Oh! game whose first turn has not begun")
    events = tm._begin_turn()
    return events + tm._advance(stop_at_turn_end=False)


def decision(game) -> Optional[YgoDecision]:
    """The decision open now, or None once the game is over (and before a turn has begun, and between two of
    ``run_turn``'s turns). Pure."""
    tm: YugiohTurnManager = game.turn_manager
    yts = tm.ygo_turn_state
    seat = yts.active_player_id
    if seat is None or yts.turn_over or tm._check_game_over():
        return None
    if yts.phase in MAIN_PHASES:
        return YgoDecision(seat, "main", yts.phase.value)
    if yts.phase in BATTLE_PHASES:
        return YgoDecision(seat, "battle", yts.phase.value)
    if yts.phase == YGOPhase.END and tm._discards_owed(seat):
        return YgoDecision(seat, "discard", yts.phase.value)
    return None


# ---------------------------------------------------------------------------
# Legal actions
# ---------------------------------------------------------------------------

def legal_actions(game, seat: str) -> list[YgoAction]:
    """Every move ``seat`` may make at the decision open now, each one the engine takes; [] when the seat owes
    nothing. Pure.

    - main: Normal Summons and Sets with every legal set of tributes (a monster summoned by its own procedure,
      Lava Golem, with every set its declaration takes), Flip Summons and position changes, monster effects,
      Spell and Trap activations (one per legal target list or per option of the card's activation rule),
      Sets of Spells and Traps, then ``end_phase`` and ``end_turn``;
    - battle: every (attacker, monster) and direct attack the combat manager declares, then ``end_phase`` (to
      Main Phase 2) and ``end_turn``;
    - discard: one per card in the hand, newest first.

    Cards are taken by name, then place; tributes and targets in place order."""
    d = decision(game)
    if d is None or d.seat != seat:
        return []
    view = _View(game, seat)
    if d.kind == "main":
        return view.main()
    if d.kind == "battle":
        return view.battle()
    return view.discards()


class _View:
    """One seat's look at the game while its legal list is built: the places of every card and the checks."""

    def __init__(self, game, seat: str):
        self.tm: YugiohTurnManager = game.turn_manager
        self.state = game.state
        self.seat = seat
        self.opponent = self.tm._get_opponent(seat)
        seats = [seat] + [p for p in self.state.players if p != seat]
        self.place: dict[str, tuple[int, int, int]] = {}
        for s, pid in enumerate(seats):
            for z, zone in enumerate(_ZONES):
                held = self.state.zones.get(f"{zone}_{pid}")
                for i, oid in enumerate(held.objects if held else ()):
                    if oid is not None and oid in self.state.objects:
                        self.place.setdefault(oid, (s, z, i))
        self.in_place = sorted(self.place, key=self.place.__getitem__)

    # --- orders and words -------------------------------------------------------------------------

    def zone(self, key: str) -> list[str]:
        """The cards of ``<key>_<seat>`` in slot or position order."""
        held = self.state.zones.get(f"{key}_{self.seat}")
        return [oid for oid in (held.objects if held else ()) if oid is not None and oid in self.state.objects]

    def by_name(self, ids) -> list[str]:
        return sorted(ids, key=lambda oid: (self.state.objects[oid].name, self.place.get(oid, (9, 9, 0))))

    def shown(self, oid: Optional[str]) -> str:
        """A card's name as the seat may see it."""
        obj = self.state.objects.get(oid) if oid else None
        if obj is None:
            return "a card"
        hidden = obj.zone in (ZoneType.LIBRARY,) or (obj.zone == ZoneType.HAND and obj.controller != self.seat)
        if hidden or (obj.state.face_down and obj.controller != self.seat):
            return "a set card" if obj.zone in (ZoneType.MONSTER_ZONE, ZoneType.SPELL_TRAP_ZONE) else "a card"
        return obj.name

    def action(self, kind: str, card: Optional[str] = None, *, tributes=(), targets=(), target=None,
               label: str) -> YgoAction:
        return YgoAction(kind, self.seat, card, tuple(tributes), tuple(targets), target,
                         label=_words(label, LABEL_WORDS))

    # --- the candidates a card's declarations name ------------------------------------------------

    def candidates(self, declared, card: str) -> list[tuple[str, ...]]:
        """Every target list ``declared`` may take, in place order: each declaration's legal objects (never the
        card itself), ``count`` of them at a time, the declarations in turn. The engine's check still decides."""
        per = []
        for t in declared:
            legal = [oid for oid in self.in_place
                     if oid != card and t.legal(self.state, self.seat, self.state.objects[oid])]
            per.append(list(itertools.combinations(legal, t.count)))
        return [tuple(oid for part in parts for oid in part) for parts in itertools.product(*per)]

    def picks(self, obj: GameObject) -> list[tuple[str, ...]]:
        """The target lists to try for an activation of ``obj``: its activation rule's options, else its
        declared targets, else none."""
        rule = getattr(obj.card_def, "ygo_activation", None)
        if rule is not None:
            return [tuple(option) for option in rule.options(self.state, self.seat, obj)]
        declared = ygo_targets(obj.card_def)
        return self.candidates(declared, obj.id) if declared else [()]

    # --- main -------------------------------------------------------------------------------------

    def main(self) -> list[YgoAction]:
        tm, seat, objects = self.tm, self.seat, self.state.objects
        hand = self.by_name(self.zone("hand"))
        monsters = self.by_name(self.zone("monster_zone"))
        out: list[YgoAction] = []
        hand_monsters = [oid for oid in hand if CardType.YGO_MONSTER in objects[oid].characteristics.types]
        for kind, face_down, verb in (("normal_summon", False, "Summon"), ("set_monster", True, "Set")):
            for oid in hand_monsters:
                obj = objects[oid]
                if by_procedure(obj):
                    sets = self.candidates(ygo_targets(obj.card_def), oid)
                else:
                    sets = list(itertools.combinations(self.zone("monster_zone"), tributes_needed(obj.card_def)))
                for tributes in sets:
                    if tm._place_refusal(seat, obj, list(tributes), face_down) is None:
                        over = f" over {' and '.join(self.shown(t) for t in tributes)}" if tributes else ""
                        out.append(self.action(kind, oid, tributes=tributes, label=f"{verb} {obj.name}{over}"))
        for oid in monsters:
            obj = objects[oid]
            if tm._flip_refusal(seat, obj) is None:
                out.append(self.action("flip_summon", oid, label=f"Flip Summon {obj.name}"))
            elif tm._position_refusal(seat, obj) is None:
                out.append(self.action("change_position", oid, label=f"Change {obj.name}'s position"))
        for oid in monsters:
            obj = objects[oid]
            for picks in self.picks(obj) if getattr(obj.card_def, "ygo_activation", None) else [()]:
                if tm._effect_refusal(seat, obj, list(picks)) is None:
                    out.append(self.action("activate_monster_effect", oid, targets=picks,
                                           label=f"Use {obj.name}{self.on(picks)}"))
        spells = [oid for oid in hand if CardType.YGO_SPELL in objects[oid].characteristics.types]
        spells += [oid for oid in self.zone("spell_trap_zone") + self.zone("field_spell_zone")
                   if CardType.YGO_SPELL in objects[oid].characteristics.types]
        for oid in spells:
            obj = objects[oid]
            for picks in self.picks(obj):
                if tm._spell_refusal(seat, obj, list(picks)) is None:
                    out.append(self.action("activate_spell", oid, targets=picks,
                                           label=f"Activate {obj.name}{self.on(picks)}"))
        for oid in self.zone("spell_trap_zone"):
            obj = objects[oid]
            if CardType.YGO_TRAP not in obj.characteristics.types:
                continue
            for picks in self.picks(obj):
                if tm._trap_refusal(seat, obj, list(picks)) is None:
                    out.append(self.action("activate_trap", oid, targets=picks,
                                           label=f"Activate {obj.name}{self.on(picks)}"))
        for oid in hand:
            if tm._set_refusal(seat, objects[oid]) is None:
                out.append(self.action("set_spell_trap", oid, label=f"Set {objects[oid].name}"))
        yts = tm.ygo_turn_state
        if yts.phase == YGOPhase.MAIN2:
            onward = "To the End Phase"
        elif yts.game_turn_count == 1:
            onward = "To Main Phase 2"
        else:
            onward = "To the Battle Phase"
        out.append(self.action("end_phase", label=onward))
        out.append(self.action("end_turn", label="End turn"))
        return out

    def on(self, picks) -> str:
        return f" on {' and '.join(self.shown(p) for p in picks)}" if picks else ""

    # --- battle and discard -----------------------------------------------------------------------

    def battle(self) -> list[YgoAction]:
        objects = self.state.objects
        combat = self.tm.combat_manager
        attackers = sorted(self.zone("monster_zone"), key=lambda oid: (
            -(getattr(objects[oid].card_def, "atk", 0) or 0), objects[oid].name, self.place[oid]))
        held = self.state.zones.get(f"monster_zone_{self.opponent}")
        theirs = self.by_name(oid for oid in (held.objects if held else ()) if oid is not None and oid in objects)
        out: list[YgoAction] = []
        for oid in attackers:
            name = objects[oid].name
            for target in [None, *theirs]:
                if combat.declaration_refusal(self.seat, oid, target, self.opponent) is None:
                    label = f"{name} attacks directly" if target is None else f"{name} attacks {self.shown(target)}"
                    out.append(self.action("declare_attack", oid, target=target, label=label))
        out.append(self.action("end_phase", label="To Main Phase 2"))
        out.append(self.action("end_turn", label="End turn"))
        return out

    def discards(self) -> list[YgoAction]:
        return [self.action("discard", oid, label=f"Discard {self.state.objects[oid].name}")
                for oid in reversed(self.zone("hand"))]


# ---------------------------------------------------------------------------
# Apply
# ---------------------------------------------------------------------------

def apply(game, action: YgoAction) -> tuple[bool, str, list[Event]]:
    """Refuse ``action`` and change nothing, or take it and run every automatic step to the next decision, on
    through the End Phase into the next turn's first decision. Returns ``(ok, reason, events)``: the engine's
    reason when refused, and every event the move and the steps after it processed when taken."""
    tm: YugiohTurnManager = game.turn_manager
    d = decision(game)
    if d is None:
        return False, "The game is over." if tm._check_game_over() else "Nothing to decide now.", []
    if action.seat != d.seat:
        return False, "Not your turn.", []
    if action not in legal_actions(game, d.seat):
        return False, _refusal(tm, d, action), []
    seat, move = d.seat, action.engine_action()
    if action.kind == "end_phase":
        events = tm._move_on(seat)
    elif action.kind == "end_turn":
        events = tm._end_turn_now(seat)
    elif action.kind == "discard":
        events = tm._discard(seat, action.card)
    elif d.kind == "battle":
        events = tm._battle_action(seat, move)
    else:
        events = tm._execute_action(seat, move)
    if not events and action.kind not in ("end_phase", "end_turn"):
        raise RuntimeError(f"a listed move was refused: {action.label} ({tm.last_refusal})")
    return True, "", events + tm._advance(stop_at_turn_end=False)


def _refusal(tm: YugiohTurnManager, d: YgoDecision, action: YgoAction) -> str:
    """Why ``action``, which ``legal_actions`` does not hold, is refused at ``d``: the engine's own check of it."""
    seat, kind = d.seat, action.kind
    obj = tm.state.objects.get(action.card) if action.card else None
    if action.card is not None and obj is None:
        return "That card is not in this game."
    if d.kind == "discard":
        return "Discard a card from your hand." if kind == "discard" else "Discard down to 6 cards first."
    if kind == "discard":
        return "You discard only at the End Phase."
    if d.kind == "battle" or kind == "declare_attack":
        if d.kind != "battle":
            return "No attacks on the first turn." if tm.ygo_turn_state.game_turn_count == 1 \
                else "Attacks happen in the Battle Phase."
        if kind != "declare_attack":
            return "You can only attack in the Battle Phase."
        reason = tm.combat_manager.declaration_refusal(seat, action.card, action.target, tm._get_opponent(seat))
        return reason or "That move is not part of this game."
    checks = {
        "normal_summon": lambda: tm._place_refusal(seat, obj, list(action.tributes), False),
        "set_monster": lambda: tm._place_refusal(seat, obj, list(action.tributes), True),
        "flip_summon": lambda: tm._flip_refusal(seat, obj),
        "change_position": lambda: tm._position_refusal(seat, obj),
        "activate_spell": lambda: tm._spell_refusal(seat, obj, list(action.targets)),
        "activate_trap": lambda: tm._trap_refusal(seat, obj, list(action.targets)),
        "activate_monster_effect": lambda: tm._effect_refusal(seat, obj, list(action.targets)),
        "set_spell_trap": lambda: tm._set_refusal(seat, obj),
    }
    reason = checks[kind]() if kind in checks and obj is not None else None
    if reason:
        return reason
    if kind.startswith("activate") and obj is not None:
        if getattr(obj.card_def, "ygo_activation", None) is not None:
            return f"Pick what {obj.name} takes."
        if action.targets:
            return f"{obj.name} takes no target."
    return "That move is not part of this game."


# ---------------------------------------------------------------------------
# Facts state_digest cannot read
# ---------------------------------------------------------------------------

_FRESH = dataclasses.asdict(ObjectState())


def state_facts(game) -> dict:
    """The game's own state that objects and zones do not hold, as JSON values with ids as they are
    (``state_digest`` renumbers them).

    ``players``: each seat's LP, its Normal Summon flag and whether it lost. ``turn``: number, game turns,
    active and first seat, phase, the Normal Summon and Battle Phase flags, whether the turn is over.
    ``cards``: each card in its zone, by zone key (a player's id as its seat) and then slot or position: its id,
    its battle position lock (``position_changes``: "arrived", "changed" or an attack), its attacks declared, and
    every field of its state that differs from a fresh one (face-down, ``ygo_position``, ``turns_set``,
    ``ignition_used_turn``, ``equipped_to``, a card's own links), sorted by name."""
    tm: YugiohTurnManager = game.turn_manager
    yts = tm.ygo_turn_state
    state = game.state
    seat_of = {pid: str(i) for i, pid in enumerate(state.players)}

    def zone_order(key: str) -> str:
        for pid, i in seat_of.items():
            key = key.replace(pid, i)
        return key

    cards = []
    for key in sorted(state.zones, key=zone_order):
        for oid in state.zones[key].objects:
            obj = state.objects.get(oid) if oid else None
            if obj is None:
                continue
            fields = {name: value for name, value in sorted(vars(obj.state).items())
                      if value != _FRESH.get(name, _MISSING) and _is_json(value)}
            cards.append([oid, yts.position_changes.get(oid), yts.attacks_declared.get(oid, 0), fields])
    return {
        "players": [[p.lp, bool(p.normal_summon_used), bool(p.has_lost)] for p in state.players.values()],
        "turn": [yts.turn_number, yts.game_turn_count, yts.active_player_id, yts.first_player_id, yts.phase.value,
                 yts.normal_summon_used, yts.battle_phase_entered, yts.turn_over],
        "cards": cards,
    }


_MISSING = object()


def _is_json(value: Any) -> bool:
    try:
        json.dumps(value)
    except (TypeError, ValueError):
        return False
    return True


def _words(text: str, most: int) -> str:
    """``text`` cut to its first ``most`` words (a word is a token with a letter, PLAN §3.2)."""
    out, count = [], 0
    for token in text.split():
        if any(ch.isalpha() for ch in token):
            if count == most:
                break
            count += 1
        out.append(token)
    return " ".join(out)


# ---------------------------------------------------------------------------
# The packet: the same list as the Codex referee, the puzzle loader and the recorder read it
# ---------------------------------------------------------------------------

def legal_yugioh_actions(game, player_id: str) -> list[dict[str, Any]]:
    """``legal_actions`` as packet dicts: ``id`` (its place in this list), ``type`` (``YGO_`` and the kind),
    ``payload`` (the engine's action dict), ``label`` and ``tags``."""
    actions = legal_actions(game, player_id)
    return [
        {"id": f"a{i:03d}", "type": f"YGO_{action.kind.upper()}", "payload": action.engine_action(),
         "label": action.label, "tags": _tags(game, action)}
        for i, action in enumerate(actions)
    ]


_TAGS = {
    "normal_summon": ["tempo", "threat"], "set_monster": ["setup", "stabilize"], "flip_summon": ["tempo", "value"],
    "change_position": ["stabilize"], "set_spell_trap": ["setup", "resource"], "end_turn": ["pass"],
    "discard": ["pass"],
}


def _tags(game, action: YgoAction) -> list[str]:
    """The Codex referee's fallback hints (``choose_fallback_action``): what kind of move it is, from the action
    and the board, never from rules text."""
    if action.kind in _TAGS:
        return list(_TAGS[action.kind])
    objects = game.state.objects
    if action.kind == "end_phase":
        yts = game.turn_manager.ygo_turn_state
        zone = game.state.zones.get(f"monster_zone_{action.seat}")
        ready = any(oid is not None and game.turn_manager.combat_manager.can_attack(oid)[0]
                    and (getattr(objects[oid].card_def, "atk", 0) or 0) > 0 for oid in (zone.objects if zone else ()))
        return ["attack"] if yts.phase == YGOPhase.MAIN1 and yts.game_turn_count != 1 and ready else ["pass"]
    if action.kind == "declare_attack":
        if action.target is None:
            return ["attack", "tempo"]
        attacker, target = objects[action.card], objects[action.target]
        atk = getattr(attacker.card_def, "atk", 0) or 0
        guard = (getattr(target.card_def, "atk", 0) if target.state.ygo_position == "face_up_atk"
                 else getattr(target.card_def, "def_val", 0)) or 0
        return ["attack", "removal"] if atk > guard else ["attack"]
    theirs = any(objects[t].controller != action.seat for t in action.targets if t in objects)
    return ["tempo", "removal"] if theirs else ["tempo"] if action.targets else ["value"]


def _zone_objects(game, key: str) -> list[GameObject]:
    zone = game.state.zones.get(key)
    if not zone:
        return []
    return [
        game.state.objects[obj_id]
        for obj_id in list(zone.objects)
        if obj_id and obj_id in game.state.objects
    ]


def _card_types(obj: GameObject) -> set[CardType]:
    return set(obj.characteristics.types or set())


def _is_monster(obj: GameObject) -> bool:
    return CardType.YGO_MONSTER in _card_types(obj)


def _is_spell(obj: GameObject) -> bool:
    return CardType.YGO_SPELL in _card_types(obj)


def _is_trap(obj: GameObject) -> bool:
    return CardType.YGO_TRAP in _card_types(obj)


def _card_kind(obj: GameObject) -> str:
    if _is_monster(obj):
        return "Monster"
    if _is_spell(obj):
        return "Spell"
    if _is_trap(obj):
        return "Trap"
    return "Card"


def _public_card(game, obj: GameObject, *, viewer: str, owner_view: bool) -> dict[str, Any]:
    del game, viewer
    face_down = bool(getattr(obj.state, "face_down", False))
    hidden = face_down and not owner_view
    if hidden and obj.zone == ZoneType.MONSTER_ZONE:
        return {
            "id": obj.id,
            "name": "Face-down Monster",
            "kind": "Monster",
            "zone": obj.zone.name,
            "position": getattr(obj.state, "ygo_position", "face_down_def"),
            "face_down": True,
        }
    if hidden:
        return {
            "id": obj.id,
            "name": "Set Spell/Trap",
            "kind": "Spell/Trap",
            "zone": obj.zone.name,
            "face_down": True,
        }

    card_def = obj.card_def
    data: dict[str, Any] = {
        "id": obj.id,
        "name": obj.name,
        "kind": _card_kind(obj),
        "zone": obj.zone.name,
        "face_down": face_down,
    }
    if not card_def:
        return data
    if _is_monster(obj):
        data.update({
            "atk": getattr(card_def, "atk", 0) or 0,
            "def": getattr(card_def, "def_val", 0) or 0,
            "level": getattr(card_def, "level", 0) or 0,
            "attribute": getattr(card_def, "attribute", None),
            "monster_type": getattr(card_def, "ygo_monster_type", None),
            "position": getattr(obj.state, "ygo_position", None),
            "text": getattr(card_def, "text", ""),
        })
    elif _is_spell(obj):
        data.update({
            "spell_type": getattr(card_def, "ygo_spell_type", None),
            "text": getattr(card_def, "text", ""),
        })
    elif _is_trap(obj):
        data.update({
            "trap_type": getattr(card_def, "ygo_trap_type", None),
            "text": getattr(card_def, "text", ""),
        })
    return data


def _by_name_then_place(objs: list[GameObject], *, show) -> list[GameObject]:
    """``objs`` (one zone's cards, in slot or position order) by the name ``show`` gives each, then place."""
    return [obj for _key, _i, obj in sorted((show(obj), i, obj) for i, obj in enumerate(objs))]


def _public_player_state(game, player_id: str | None, *, viewer: str) -> dict[str, Any]:
    if not player_id:
        return {}
    player = game.state.players.get(player_id)
    owner_view = player_id == viewer
    field_spell = _zone_objects(game, f"field_spell_zone_{player_id}")
    seen = lambda o: o.name if owner_view or not getattr(o.state, "face_down", False) else ""  # noqa: E731
    return {
        "player_id": player_id,
        "lp": getattr(player, "lp", getattr(player, "life", 0)) if player else 0,
        "hand_count": len(_zone_objects(game, f"hand_{player_id}")),
        "library_count": len(_zone_objects(game, f"library_{player_id}")),
        "graveyard": [
            _public_card(game, obj, viewer=viewer, owner_view=True)
            for obj in _by_name_then_place(_zone_objects(game, f"graveyard_{player_id}"), show=lambda o: o.name)
        ],
        "graveyard_count": len(_zone_objects(game, f"graveyard_{player_id}")),
        "banished_count": len(_zone_objects(game, f"banished_{player_id}")),
        "extra_deck_count": len(_zone_objects(game, f"extra_deck_{player_id}")),
        "monster_zone": [
            _public_card(game, obj, viewer=viewer, owner_view=owner_view)
            for obj in _by_name_then_place(
                [o for o in _zone_objects(game, f"monster_zone_{player_id}") if _is_monster(o)], show=seen)
        ],
        "spell_trap_zone": [
            _public_card(game, obj, viewer=viewer, owner_view=owner_view)
            for obj in _by_name_then_place(
                [o for o in _zone_objects(game, f"spell_trap_zone_{player_id}") if _is_spell(o) or _is_trap(o)],
                show=seen)
        ],
        "field_spell_zone": [
            _public_card(game, obj, viewer=viewer, owner_view=owner_view)
            for obj in field_spell
        ],
        "lost": bool(getattr(player, "has_lost", False)) if player else False,
    }


def visible_yugioh_packet(
    game,
    player_id: str,
    legal_actions: list[dict[str, Any]],
    *,
    match_id: str = "yugioh-codex",
    seed: int | None = None,
) -> dict[str, Any]:
    """Return a hidden-information-safe packet for one Yu-Gi-Oh! player."""
    opponents = [pid for pid in game.state.players if pid != player_id]
    opponent_id = opponents[0] if opponents else None
    turn_state = getattr(game.turn_manager, "ygo_turn_state", None)
    phase = getattr(getattr(turn_state, "phase", None), "value", "main1")
    return {
        "match_id": match_id,
        "seed": seed,
        "turn": int(game.state.turn_number),
        "active_player": game.state.active_player,
        "seat": player_id,
        "phase": phase,
        "objective": "Reduce the opponent's LP to 0 or make the opponent lose by drawing from an empty deck.",
        "loss_conditions": {
            "lp": "Lose when your LP reaches 0.",
            "deck_out": "Lose when you must draw from an empty deck.",
        },
        "rules_reminders": [
            "You may Normal Summon or Set one monster per turn.",
            "The first player cannot draw or enter the Battle Phase on the first turn.",
            "Face-down opponent monsters and set Spell/Trap cards are hidden information.",
            "Choose only an id from legal_actions; the referee validates and applies it.",
        ],
        "you": {
            **_public_player_state(game, player_id, viewer=player_id),
            "hand": [
                _public_card(game, obj, viewer=player_id, owner_view=True)
                for obj in _by_name_then_place(_zone_objects(game, f"hand_{player_id}"), show=lambda o: o.name)
            ],
        },
        "opponent": _public_player_state(game, opponent_id, viewer=player_id),
        "legal_actions": [
            {
                "id": action["id"],
                "label": action["label"],
                "type": action["type"],
                "tags": list(action.get("tags", [])),
            }
            for action in legal_actions
        ],
    }


def validate_yugioh_action(game, player_id: str, action_id_or_payload: str | dict[str, Any]) -> dict[str, Any]:
    """Validate an action id or exact payload against the current legal list."""
    legal = legal_yugioh_actions(game, player_id)
    if isinstance(action_id_or_payload, str):
        for action in legal:
            if action["id"] == action_id_or_payload:
                return {"ok": True, "action": action, "error": None}
        return {"ok": False, "action": None, "error": f"Unknown action id: {action_id_or_payload}"}

    action_id = action_id_or_payload.get("id") or action_id_or_payload.get("action_id")
    if action_id:
        return validate_yugioh_action(game, player_id, str(action_id))
    payload = action_id_or_payload.get("payload", action_id_or_payload)
    for action in legal:
        if action["payload"] == payload:
            return {"ok": True, "action": action, "error": None}
    return {"ok": False, "action": None, "error": "Payload is not legal in the current state"}
