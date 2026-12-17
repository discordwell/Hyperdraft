"""
Yu-Gi-Oh! Turn Manager

Turn structure:
1. Draw Phase (draw 1 card, deck-out = lose)
2. Standby Phase (resolve mandatory effects)
3. Main Phase 1 (summon, set, activate spells/traps)
4. Battle Phase (declare attacks — skipped on first turn)
   - Battle Start Step
   - Battle Step (declare attack)
   - Damage Step (damage calculation)
   - Battle End Step
5. Main Phase 2 (same as Main Phase 1)
6. End Phase (discard to hand limit, resolve end-of-turn effects)

Per-turn limits: 1 Normal Summon/Set, position changes tracked per monster.
"""

from dataclasses import dataclass, field
from typing import Callable, Optional

from .types import (
    GameState, GameObject, Event, EventStatus, EventType, ZoneType, CardType, PendingChoice
)
from .turn import TurnManager
from .turn_state import _get_rng
from .yugioh_types import YGOPhase, STARTING_HAND_SIZE, MAX_HAND_SIZE

# A monster these events bring to the field cannot change its battle position the same turn.
_ARRIVALS = frozenset({
    EventType.YGO_NORMAL_SUMMON, EventType.YGO_TRIBUTE_SUMMON, EventType.YGO_SET_MONSTER,
    EventType.YGO_FLIP_SUMMON, EventType.YGO_SPECIAL_SUMMON,
})


@dataclass(frozen=True)
class YgoTarget:
    """What a Yu-Gi-Oh! card may target, declared in its card definition's
    ``target_requirements``.

    That field is ``CardDefinition``'s untyped list meant for targets; only Magic's cast path
    reads it, and only for Magic cards, so a Yu-Gi-Oh! card's list holds these. The card files
    set it after building the card, and it travels with the card definition (a fork or a pickle
    of a game keeps it).

    Two uses:

    - On a Spell or a Trap, the targets its activation takes. The turn manager refuses an
      activation whose ``targets`` do not hold exactly ``count`` distinct ids, each an object
      that passes ``legal``, before the card turns face-up, moves or resolves. A card with no
      declaration takes any ``targets``.
    - On a monster, what its own summon procedure tributes (Lava Golem: 2 monsters the
      opponent controls). Such a monster is summoned only by that procedure.

    ``legal(state, player_id, candidate)`` is pure. The legal targets of ``player_id`` now are
    ``[o for o in state.objects.values() if t.legal(state, player_id, o)]``, less the card
    itself: a card never targets itself.
    """
    what: str  # read in a refusal: "a monster in either Graveyard"
    legal: Callable[[GameState, str, GameObject], bool]  # (state, the player choosing, a candidate)
    count: int = 1


def ygo_targets(card_def) -> list[YgoTarget]:
    """The ``YgoTarget`` declarations of ``card_def`` (none for an untargeted card)."""
    return [t for t in (getattr(card_def, 'target_requirements', None) or []) if isinstance(t, YgoTarget)]


def by_procedure(obj) -> bool:
    """``obj`` is a monster summoned only by its own procedure: one that declares targets (Lava Golem)."""
    return bool(ygo_targets(obj.card_def)) and CardType.YGO_MONSTER in obj.characteristics.types


def tributes_needed(card_def) -> int:
    """How many tributes a monster's Normal Summon or Set takes: 2 from Level 7, 1 from Level 5, else 0."""
    level = getattr(card_def, 'level', 0) or 0
    return 2 if level >= 7 else 1 if level >= 5 else 0


@dataclass
class YugiohTurnState:
    """Turn state for Yu-Gi-Oh! mode."""
    turn_number: int = 0
    active_player_id: Optional[str] = None
    phase: YGOPhase = YGOPhase.DRAW
    game_turn_count: int = 0  # Total turns played (for first-turn restriction)
    first_player_id: Optional[str] = None  # Who went first

    # Per-turn tracking
    normal_summon_used: bool = False
    battle_phase_entered: bool = False
    # monster_id -> why its controller can no longer change its battle position this turn:
    # "arrived" (Summoned or Set this turn, by any summon, a card effect's too), "changed" (it
    # changed position once) or True (it declared an attack; ``attacks_declared`` says so too).
    # Every reader tests the value's truth. Cleared as each turn starts.
    position_changes: dict = field(default_factory=dict)
    attacks_declared: dict = field(default_factory=dict)  # monster_id -> int


class YugiohTurnManager(TurnManager):
    """
    Yu-Gi-Oh! turn manager.

    Key differences from MTG/HS:
    - Draw 1 card (deck-out = instant loss)
    - No mana system
    - Normal Summon limited to 1 per turn
    - Battle Phase skipped on first turn
    """

    def __init__(self, state: GameState):
        super().__init__(state)
        self.ygo_turn_state = YugiohTurnState()
        self.ygo_ai_handler = None
        self.ai_players: set[str] = set()
        self.human_action_handler = None  # async fn(player_id, game_state) -> action_dict
        # async fn(player_id, game_state) -> None: waits until the seat answers
        # ``state.pending_choice`` (the End Phase discard). Set by the server.
        self.human_choice_handler = None
        self.action_log_callback = None  # fn(text, event_type, player_id) — set by session for AI logging
        # The answer to a person's last move, ``(ok, reason)``, stored before the person is asked
        # again (the server's answer contract, ``modes/base.py`` ``submit_human_action``). A bot
        # seat's moves store nothing.
        self.human_action_result: Optional[tuple[bool, str]] = None
        # Why the last move ``_execute_action`` (or a battle declaration) refused, in words a
        # person reads; ``None`` after a move it took.
        self.last_refusal: Optional[str] = None

    def set_ai_handler(self, handler):
        """Set the AI handler for YGO turns."""
        self.ygo_ai_handler = handler

    async def setup_game(self) -> list[Event]:
        """
        Yu-Gi-Oh! game setup:
        1. Both players shuffle decks
        2. Both draw 5 cards
        3. Coin flip for first player (winner chooses, we default to winner goes first)
        4. First player skips their Draw Phase on turn 1

        The shuffles and the coin flip draw from the game's own RNG (``_get_rng``), so one
        ``state.rng_seed`` gives one deal whatever the global ``random`` holds.
        """
        events = []
        player_ids = list(self.state.players.keys())
        if len(player_ids) < 2:
            return events
        rng = _get_rng(self.state)

        # Shuffle decks
        for pid in player_ids:
            library_key = f"library_{pid}"
            if library_key in self.state.zones:
                zone = self.state.zones[library_key]
                rng.shuffle(zone.objects)

        # Draw starting hands (5 cards each)
        for pid in player_ids:
            self._draw_cards(pid, STARTING_HAND_SIZE)

        # Coin flip — random first player
        first_player = rng.choice(player_ids)
        second_player = next(pid for pid in player_ids if pid != first_player)

        self.ygo_turn_state.first_player_id = first_player
        self.ygo_turn_state.active_player_id = first_player
        self.state.active_player = first_player
        self.turn_state.active_player_id = first_player

        # Set turn order
        self._turn_order = [first_player, second_player]

        events.append(Event(
            type=EventType.GAME_START,
            payload={'first_player': first_player}
        ))

        return events

    def _draw_cards(self, player_id: str, count: int):
        """Draw cards from library to hand."""
        library_key = f"library_{player_id}"
        hand_key = f"hand_{player_id}"
        library = self.state.zones.get(library_key)
        hand = self.state.zones.get(hand_key)
        if not library or not hand:
            return

        for _ in range(count):
            if not library.objects:
                # Deck-out
                player = self.state.players.get(player_id)
                if player:
                    player.has_lost = True
                return
            obj_id = library.objects.pop(0)
            hand.objects.append(obj_id)
            obj = self.state.objects.get(obj_id)
            if obj:
                obj.zone = ZoneType.HAND

    async def run_turn(self) -> list[Event]:
        """Run a single turn for the active player."""
        events = []
        pid = self.ygo_turn_state.active_player_id
        if not pid:
            return events

        self.ygo_turn_state.turn_number += 1
        self.ygo_turn_state.game_turn_count += 1
        self.state.turn_number = self.ygo_turn_state.turn_number
        self.turn_state.turn_number = self.ygo_turn_state.turn_number
        self.state.active_player = pid
        self.turn_state.active_player_id = pid
        self._end_turn_requested = False

        # Reset per-turn state
        self.ygo_turn_state.normal_summon_used = False
        self.ygo_turn_state.battle_phase_entered = False
        self.ygo_turn_state.position_changes.clear()
        self.ygo_turn_state.attacks_declared.clear()

        # Reset per-turn player state
        player = self.state.players.get(pid)
        if player:
            player.normal_summon_used = False

        # Increment turns_set for all set spell/trap cards
        self._increment_set_turns()

        events.extend(self._emit([Event(
            type=EventType.TURN_START,
            payload={'player': pid, 'turn': self.ygo_turn_state.turn_number}
        )]))

        # Log turn start for AI turns
        if pid in self.ai_players and self.action_log_callback:
            player_name = player.name if player else "AI"
            self.action_log_callback(
                f"Turn {self.ygo_turn_state.turn_number} - {player_name}'s turn.",
                "turn_start", pid
            )

        # === Draw Phase ===
        # First player skips draw on their first turn
        is_very_first_turn = (self.ygo_turn_state.game_turn_count == 1)
        if not is_very_first_turn:
            events.extend(self._enter_phase(pid, YGOPhase.DRAW))
            self._draw_cards(pid, 1)

            # Check deck-out
            if player and player.has_lost:
                return events

            events.extend(self._emit([Event(
                type=EventType.YGO_DRAW,
                payload={'player': pid}
            )]))

        # === Standby Phase ===
        events.extend(self._enter_phase(pid, YGOPhase.STANDBY))

        # === Main Phase 1 ===
        events.extend(self._enter_phase(pid, YGOPhase.MAIN1))
        events.extend(await self._run_main_phase(pid))

        if self._check_game_over():
            return events

        # === Battle Phase (skipped on very first turn and if end_turn requested) ===
        if not is_very_first_turn and not self._end_turn_requested:
            if self._should_enter_battle_phase(pid):
                self.ygo_turn_state.battle_phase_entered = True
                events.extend(await self._run_battle_phase(pid))

            if self._check_game_over():
                return events

        # === Main Phase 2 (skipped if end_turn requested) ===
        if not self._end_turn_requested:
            events.extend(self._enter_phase(pid, YGOPhase.MAIN2))
            events.extend(await self._run_main_phase(pid))

            if self._check_game_over():
                return events

        # === End Phase ===
        events.extend(self._enter_phase(pid, YGOPhase.END))
        chosen = None
        if pid not in self.ai_players and self.human_choice_handler is not None:
            chosen = await self._ask_discards(pid)
        events.extend(self._run_end_phase(pid, chosen))

        events.extend(self._emit([Event(
            type=EventType.TURN_END,
            payload={'player': pid}
        )]))

        # Switch to next player
        self._advance_turn()

        return events

    def _emit(self, events: list[Event]) -> list[Event]:
        """Send ``events`` through the pipeline, in order, and return every event it processed.

        This is the turn manager's one way out: a turn's own events, the End Phase discards,
        the tributes and every action's events all leave through here, once each."""
        pipeline = self.pipeline or self.state._pipeline
        processed: list[Event] = []
        for event in events:
            processed.extend(pipeline.emit(event))
        self.lock_positions(processed)
        return processed

    def lock_positions(self, events: list[Event]) -> None:
        """Mark every monster these processed events Summoned or Set as unable to change its
        battle position this turn. The turn manager's ``_emit`` and the combat manager (whose
        battle may summon, through a recruiter) call it on what the pipeline processed."""
        for event in events:
            card_id = event.payload.get('card_id')
            if event.type in _ARRIVALS and event.status != EventStatus.PREVENTED and card_id:
                self.ygo_turn_state.position_changes[card_id] = "arrived"

    def _enter_phase(self, player_id: str, phase: YGOPhase) -> list[Event]:
        """Begin ``phase``: set it first, so a trigger reads the phase it hears, then emit
        ``PHASE_CHANGE``."""
        self.ygo_turn_state.phase = phase
        return self._emit([Event(
            type=EventType.PHASE_CHANGE,
            payload={'phase': phase.value, 'player': player_id},
        )])

    async def _run_main_phase(self, player_id: str) -> list[Event]:
        """Run a main phase — player can take actions until they choose to move on."""
        events = []
        is_ai = player_id in self.ai_players

        while True:
            if self._check_game_over():
                break

            person = False
            if is_ai and self.ygo_ai_handler:
                action = self.ygo_ai_handler.get_main_phase_action(
                    player_id, self.state, self.ygo_turn_state
                )
            elif self.human_action_handler:
                action = await self.human_action_handler(player_id, self.state)
                person = True
            else:
                action = {'action_type': 'end_phase'}

            if not action or action.get('action_type') in ('end_phase', 'end_turn'):
                if action and action.get('action_type') == 'end_turn':
                    self._end_turn_requested = True
                if person:
                    self.human_action_result = (True, "")
                break

            result = self._execute_action(player_id, action)
            events.extend(result)
            if person:
                self._answer(result)

        return events

    def _answer(self, events: list[Event]) -> None:
        """Store the answer to a person's move: taken when it produced events, else refused
        with ``last_refusal``."""
        if events:
            self.human_action_result = (True, "")
        else:
            self.human_action_result = (False, self.last_refusal or "The game did not take the move")

    def _refuse(self, reason: str) -> list[Event]:
        """Refuse the move being made: record ``reason`` and return no events."""
        self.last_refusal = reason
        return []

    async def _run_battle_phase(self, player_id: str) -> list[Event]:
        """Run the Battle Phase with sub-steps."""
        events = []
        opponent_id = self._get_opponent(player_id)
        is_bot = player_id in self.ai_players and self.ygo_ai_handler is not None

        # Battle Start Step
        events.extend(self._enter_phase(player_id, YGOPhase.BATTLE_START))

        # Battle Step loop — declare attacks one at a time
        while True:
            if self._check_game_over():
                break

            self.ygo_turn_state.phase = YGOPhase.BATTLE_STEP

            person = False
            if is_bot:
                action = self.ygo_ai_handler.get_battle_action(
                    player_id, self.state, self.ygo_turn_state
                )
            elif self.human_action_handler:
                action = await self.human_action_handler(player_id, self.state)
                person = True
            else:
                action = {'action_type': 'end_phase'}

            if not action or action.get('action_type') in ('end_phase', 'end_turn'):
                if action and action.get('action_type') == 'end_turn':
                    self._end_turn_requested = True
                if person:
                    self.human_action_result = (True, "")
                break

            attack_events: list[Event] = []
            self.last_refusal = None
            if action.get('action_type') == 'declare_attack':
                attack_events = self._resolve_attack(
                    player_id,
                    action.get('attacker_id'),
                    action.get('target_id'),
                    opponent_id
                )
                events.extend(attack_events)
                if not attack_events:
                    self.last_refusal = self.combat_manager.declaration_refusal(
                        player_id, action.get('attacker_id'), action.get('target_id'), opponent_id)
            else:
                self.last_refusal = "You can only attack in the Battle Phase."
            if person:
                self._answer(attack_events)

            # Log AI attacks
            if attack_events and self.action_log_callback and player_id in self.ai_players:
                attacker_obj = self.state.objects.get(action.get('attacker_id'))
                attacker_name = attacker_obj.name if attacker_obj else "a monster"
                target_id = action.get('target_id')
                if target_id is None:
                    self.action_log_callback(f"{attacker_name} attacks directly!", "attack", player_id)
                else:
                    target_obj = self.state.objects.get(target_id)
                    target_name = target_obj.name if target_obj else "a monster"
                    self.action_log_callback(f"{attacker_name} attacks {target_name}!", "attack", player_id)
                # Log battle damage
                for evt in attack_events:
                    if evt.type == EventType.YGO_BATTLE_DAMAGE:
                        amount = evt.payload.get('amount', 0)
                        dmg_player = evt.payload.get('player')
                        if amount > 0:
                            self.action_log_callback(f"{amount} battle damage!", "damage", dmg_player)

            if is_bot and not attack_events:
                # The engine refused the bot's move. The bot is a function of the
                # board, which did not change, so it would ask the same again forever.
                break

        # Battle End Step
        events.extend(self._enter_phase(player_id, YGOPhase.BATTLE_END))

        return events

    async def _ask_discards(self, player_id: str) -> Optional[list[str]]:
        """The cards a person picks to discard down to the hand limit, through one ``discard``
        PendingChoice of exactly the excess; ``None`` when the hand is within the limit.

        The options list the newest card first, so a choice answered with its first options
        (the server's timeout answer, the recorder's) discards what a bot seat discards."""
        hand = self.state.zones.get(f"hand_{player_id}")
        excess = len(hand.objects) - MAX_HAND_SIZE if hand else 0
        if excess <= 0:
            return None
        picked: list[str] = []

        def record(choice, selected, state) -> list[Event]:
            picked.extend(s.get("id") if isinstance(s, dict) else s for s in selected)
            return []

        choice = PendingChoice(
            choice_type="discard",
            player=player_id,
            prompt=f"Discard {excess} (hand limit {MAX_HAND_SIZE})",
            options=[{"id": oid, "label": self.state.objects[oid].name}
                     for oid in reversed(hand.objects) if oid in self.state.objects],
            source_id=player_id,
            min_choices=excess,
            max_choices=excess,
            callback_data={"handler": record},
        )
        self.state.push_pending_choice(choice)
        try:
            await self.human_choice_handler(player_id, self.state)
        finally:
            if self.state.pending_choice is choice:
                self.state.pop_pending_choice()
        return picked

    def _discards_owed(self, player_id: str) -> int:
        """How many cards ``player_id`` is over the hand limit by, which the End Phase discards."""
        hand = self.state.zones.get(f"hand_{player_id}")
        return max(0, len(hand.objects) - MAX_HAND_SIZE) if hand else 0

    def _run_end_phase(self, player_id: str, chosen: Optional[list[str]] = None) -> list[Event]:
        """Run End Phase: discard down to the hand limit, the ``chosen`` cards first, then the
        newest cards in the hand (all of them when nothing is chosen, as a bot seat discards)."""
        hand_key = f"hand_{player_id}"
        hand = self.state.zones.get(hand_key)
        count = self._discards_owed(player_id)
        if not count:
            return []
        excess = [cid for cid in dict.fromkeys(chosen or []) if cid in hand.objects][:count]
        for cid in reversed(hand.objects):
            if len(excess) >= count:
                break
            if cid not in excess:
                excess.append(cid)
        return self._emit([
            Event(
                type=EventType.YGO_SEND_TO_GY,
                # from_zone names the hand, so a card keyed on leaving the field
                # (Sangan, Witch of the Black Forest) does not read a discard as one.
                payload={'card_id': card_id, 'player': player_id, 'reason': 'discard',
                         'from_zone': hand_key},
                controller=player_id,
            )
            for card_id in excess
        ])

    def _execute_action(self, player_id: str, action: dict) -> list[Event]:
        """Execute a player action during a main phase.

        Each ``_do_*`` method returns its events; one it already sent through the
        pipeline (a tribute) comes back processed (RESOLVED or PREVENTED) and is
        kept as it is, and every new one is emitted here, so none is emitted twice."""
        self.last_refusal = None
        action_type = action.get('action_type')

        if action_type == 'normal_summon':
            raw = self._do_normal_summon(player_id, action)
        elif action_type == 'set_monster':
            raw = self._do_set_monster(player_id, action)
        elif action_type == 'flip_summon':
            raw = self._do_flip_summon(player_id, action)
        elif action_type == 'change_position':
            raw = self._do_change_position(player_id, action)
        elif action_type == 'activate_spell':
            raw = self._do_activate_spell(player_id, action)
        elif action_type == 'activate_trap':
            raw = self._do_activate_trap(player_id, action)
        elif action_type == 'set_spell_trap':
            raw = self._do_set_spell_trap(player_id, action)
        elif action_type == 'activate_monster_effect':
            raw = self._do_activate_monster_effect(player_id, action)
        elif action_type == 'declare_attack':
            raw = self._refuse("No attacks on the first turn."
                               if self.ygo_turn_state.game_turn_count == 1
                               else "Attacks happen in the Battle Phase.")
        else:
            raw = self._refuse("That move is not part of this game.")

        events: list[Event] = []
        for event in raw:
            if event.status in (EventStatus.RESOLVED, EventStatus.PREVENTED):
                events.append(event)
            else:
                events.extend(self._emit([event]))

        # Log AI actions via callback
        if events and self.action_log_callback and player_id in self.ai_players:
            self._log_ai_action(player_id, action, events)

        return events

    def _log_ai_action(self, player_id: str, action: dict, events: list[Event]):
        """Log an AI action via the session callback."""
        cb = self.action_log_callback
        if not cb:
            return
        action_type = action.get('action_type')
        card_id = action.get('card_id')
        card_name = None
        if card_id:
            obj = self.state.objects.get(card_id)
            if obj:
                card_name = obj.name

        player = self.state.players.get(player_id)
        name = player.name if player else "AI"

        if action_type == 'normal_summon':
            given = next((e for e in events if e.type == EventType.YGO_SPECIAL_SUMMON
                          and e.payload.get('summon_type') == 'procedure'), None)
            if given is not None:
                taker = self.state.players.get(given.payload.get('player'))
                cb(f"{name} gave {card_name} to {taker.name if taker else 'the opponent'}!", "summon", player_id)
                return
            how = "Tribute" if any(e.type == EventType.YGO_TRIBUTE_SUMMON for e in events) else "Normal"
            cb(f"{name} {how} Summoned {card_name or 'a monster'}!", "summon", player_id)
        elif action_type == 'set_monster':
            cb(f"{name} set a monster.", "set", player_id)
        elif action_type == 'flip_summon':
            cb(f"{name} Flip Summoned {card_name or 'a monster'}!", "summon", player_id)
        elif action_type == 'activate_spell':
            cb(f"{name} activated {card_name or 'a card'}!", "activate", player_id)
        elif action_type == 'activate_trap':
            cb(f"{name} activated {card_name or 'a trap'}!", "activate", player_id)
        elif action_type == 'set_spell_trap':
            cb(f"{name} set a card.", "set", player_id)
        elif action_type == 'change_position':
            cb(f"{name} changed {card_name or 'a monster'}'s position.", "position", player_id)
        elif action_type == 'activate_monster_effect':
            cb(f"{name} activated {card_name or 'a monster'}'s effect!", "activate", player_id)

    # === Normal Summon / Tribute Summon ===

    def _do_normal_summon(self, player_id: str, action: dict) -> list[Event]:
        """Normal Summon a monster from the hand, face-up in Attack Position; a Level 5 or
        higher one is Tribute Summoned with the ``tribute_ids`` the action names."""
        return self._normal_place(player_id, action, face_down=False)

    def _do_set_monster(self, player_id: str, action: dict) -> list[Event]:
        """Set a monster from the hand face-down in Defense Position, with its tributes."""
        return self._normal_place(player_id, action, face_down=True)

    def _normal_place(self, player_id: str, action: dict, *, face_down: bool) -> list[Event]:
        """The turn's Normal Summon or Set: every check first, then the tributes (so a full
        Monster Zone has room), then the monster."""
        card_id = action.get('card_id')
        obj = self.state.objects.get(card_id)
        if not obj:
            return self._refuse("That card is not in this game.")
        tribute_ids = list(action.get('tribute_ids') or [])
        if by_procedure(obj):
            return self._summon_procedure(player_id, obj, tribute_ids, face_down)
        refusal = self._place_refusal(player_id, obj, tribute_ids, face_down)
        if refusal:
            return self._refuse(refusal)

        events = self._tribute(player_id, tribute_ids)
        slot = self._find_empty_monster_slot(player_id)
        if slot is None:
            return events  # a tribute was prevented and kept its slot

        self._move_to_monster_zone(card_id, player_id, slot)
        obj.state.face_down = face_down
        obj.state.ygo_position = 'face_down_def' if face_down else 'face_up_atk'
        if face_down:
            obj.state.turns_set = 0

        self.ygo_turn_state.normal_summon_used = True
        player = self.state.players.get(player_id)
        if player:
            player.normal_summon_used = True

        if face_down:
            events.append(Event(
                type=EventType.YGO_SET_MONSTER,
                payload={'player': player_id, 'card_id': card_id},
                source=card_id, controller=player_id,
            ))
        else:
            events.append(Event(
                type=EventType.YGO_TRIBUTE_SUMMON if tribute_ids else EventType.YGO_NORMAL_SUMMON,
                payload={'player': player_id, 'card_id': card_id, 'card_name': obj.name,
                         'tributes': tribute_ids},
                source=card_id, controller=player_id,
            ))
        return events

    def _place_refusal(self, player_id: str, obj, tribute_ids: list[str], face_down: bool) -> Optional[str]:
        """Why ``player_id``'s Normal Summon (or Set, ``face_down``) of ``obj`` with ``tribute_ids``
        cannot be made now; a monster summoned by its own procedure answers by that procedure."""
        if by_procedure(obj):
            return self._procedure_refusal(player_id, obj, tribute_ids, face_down)
        refusal = self._summon_refusal(player_id, obj) or self._tribute_refusal(player_id, obj, tribute_ids)
        if refusal:
            return refusal
        if not tribute_ids and self._find_empty_monster_slot(player_id) is None:
            return "Your Monster Zone is full."
        return None

    def _procedure_refusal(self, player_id: str, obj, tribute_ids: list[str], face_down: bool) -> Optional[str]:
        """Why ``obj``'s own summon procedure cannot be made with ``tribute_ids``: it is made from
        its summoner's hand, never as a Set, with exactly the declared tributes, each legal."""
        if obj.zone != ZoneType.HAND or obj.controller != player_id:
            return "That card is not in your hand."
        declared = ygo_targets(obj.card_def)
        if face_down or not self._declared_take(declared, player_id, tribute_ids):
            return f"Tribute {'; '.join(t.what for t in declared)}."
        return None

    def _summon_procedure(self, player_id: str, obj, tribute_ids: list[str], face_down: bool) -> list[Event]:
        """A monster that declares targets is summoned only by its own procedure: it tributes
        the declared monsters (Lava Golem: 2 the opponent controls) and is Special Summoned
        face-up in Attack Position to the opponent's field, under the opponent's control (its
        owner unchanged). It does not use the turn's Normal Summon, and it cannot be Set."""
        refusal = self._procedure_refusal(player_id, obj, tribute_ids, face_down)
        if refusal:
            return self._refuse(refusal)

        events = self._tribute(player_id, tribute_ids)
        opponent = self._get_opponent(player_id)
        slot = self._find_empty_monster_slot(opponent)
        if slot is None:
            return events  # a tribute was prevented and kept its slot
        self._move_to_monster_zone(obj.id, opponent, slot)
        obj.controller = opponent
        obj.state.face_down = False
        obj.state.ygo_position = 'face_up_atk'
        events.append(Event(
            type=EventType.YGO_SPECIAL_SUMMON,
            payload={'player': opponent, 'card_id': obj.id, 'card_name': obj.name,
                     'summon_type': 'procedure'},
            source=obj.id, controller=opponent,
        ))
        return events

    def _tribute(self, player_id: str, tribute_ids: list[str]) -> list[Event]:
        """Send each tribute to its owner's graveyard through ``YGO_SEND_TO_GY``, at once, so
        its slot is free for the monster it is tributed for; return the processed events."""
        return self._emit([
            Event(
                type=EventType.YGO_SEND_TO_GY,
                payload={'card_id': tid, 'player': player_id, 'reason': 'tribute',
                         'from_zone': self._zone_key_of(tid) or ''},
                controller=player_id,
            )
            for tid in tribute_ids
        ])

    def _summon_refusal(self, player_id: str, obj) -> Optional[str]:
        """Why ``player_id`` may not Normal Summon or Set ``obj`` now, before any tribute."""
        if self.ygo_turn_state.normal_summon_used:
            return "You already Normal Summoned this turn."
        if obj.zone != ZoneType.HAND or obj.controller != player_id:
            return "That card is not in your hand."
        if not obj.card_def or CardType.YGO_MONSTER not in obj.characteristics.types:
            return "Only a monster can be summoned."
        return None

    def _tribute_refusal(self, player_id: str, obj, tribute_ids: list[str]) -> Optional[str]:
        """Why ``tribute_ids`` are not ``obj``'s tributes: a Level 5 or 6 monster takes exactly
        1 and a Level 7 or higher exactly 2, distinct monsters in ``player_id``'s Monster Zone
        under their control (face-down ones too); a Level 4 or lower one takes none."""
        needed = tributes_needed(obj.card_def)
        if not needed:
            return f"{obj.name} needs no Tribute." if tribute_ids else None
        if len(tribute_ids) != needed:
            return f"Tribute {needed} monster{'s' if needed > 1 else ''} to summon {obj.name}."
        if len(set(tribute_ids)) != needed:
            return "Tribute 2 different monsters."
        for tid in tribute_ids:
            tribute = self.state.objects.get(tid)
            if tribute is None or not self._in_own_monster_zone(player_id, tribute):
                return "Tribute only monsters you control."
        return None

    def _zone_key_of(self, card_id: str) -> Optional[str]:
        for key, zone in self.state.zones.items():
            if card_id in zone.objects:
                return key
        return None

    # === Flip Summon ===

    def _flip_refusal(self, player_id: str, obj) -> Optional[str]:
        """Why ``player_id`` cannot Flip Summon ``obj`` now: a face-down Defense Position monster of
        theirs, Set on an earlier turn."""
        if not self._in_own_monster_zone(player_id, obj):
            return "That monster is not on your field."
        if obj.state.ygo_position != 'face_down_def':
            return "Only a face-down monster can be Flip Summoned."
        if obj.state.turns_set < 1:
            return "A monster Set this turn can't flip yet."
        return None

    def _do_flip_summon(self, player_id: str, action: dict) -> list[Event]:
        """Flip Summon a face-down Defense Position monster."""
        events = []
        card_id = action.get('card_id')

        obj = self.state.objects.get(card_id)
        if not obj:
            return self._refuse("That card is not in this game.")
        refusal = self._flip_refusal(player_id, obj)
        if refusal:
            return self._refuse(refusal)

        obj.state.ygo_position = 'face_up_atk'
        obj.state.face_down = False
        obj.state.flip_summoned = True

        events.append(Event(
            type=EventType.YGO_FLIP_SUMMON,
            payload={
                'player': player_id,
                'card_id': card_id,
                'card_name': obj.name,
            },
            source=card_id,
            controller=player_id,
        ))

        # Every flip face-up says why it happened; then the FLIP effect, if any, resolves.
        events.append(Event(
            type=EventType.YGO_FLIP,
            payload={
                'card_id': card_id,
                'card_name': obj.name,
                'cause': 'flip_summon',
            },
            source=card_id,
            controller=player_id,
        ))
        if obj.card_def and getattr(obj.card_def, 'flip_effect', None):
            events.extend(obj.card_def.flip_effect(obj, self.state) or [])

        return events

    # === Change Position ===

    def _position_refusal(self, player_id: str, obj) -> Optional[str]:
        """Why ``player_id`` cannot change ``obj``'s battle position now: a face-up monster of
        theirs, once a turn, not the turn it arrived or attacked."""
        if not self._in_own_monster_zone(player_id, obj):
            return "That monster is not on your field."
        if obj.state.ygo_position not in ('face_up_atk', 'face_up_def'):
            return "Flip Summon a face-down monster instead."
        if self.ygo_turn_state.attacks_declared.get(obj.id):
            return f"{obj.name} attacked this turn."
        locked = self.ygo_turn_state.position_changes.get(obj.id)
        if locked == "arrived":
            return f"{obj.name} was summoned this turn."
        if locked:
            return f"{obj.name} already changed position this turn."
        return None

    def _do_change_position(self, player_id: str, action: dict) -> list[Event]:
        """Change a monster's battle position."""
        events = []
        card_id = action.get('card_id')

        obj = self.state.objects.get(card_id)
        if not obj:
            return self._refuse("That card is not in this game.")
        refusal = self._position_refusal(player_id, obj)
        if refusal:
            return self._refuse(refusal)
        old_position = obj.state.ygo_position

        obj.state.ygo_position = 'face_up_def' if old_position == 'face_up_atk' else 'face_up_atk'

        self.ygo_turn_state.position_changes[card_id] = "changed"

        events.append(Event(
            type=EventType.YGO_POSITION_CHANGE,
            payload={
                'card_id': card_id,
                'old_position': old_position,
                'new_position': obj.state.ygo_position,
            },
            source=card_id,
            controller=player_id,
        ))

        return events

    # === Targets ===

    def _declared_take(self, declared: list[YgoTarget], player_id: str, ids: list[str],
                       card_id: Optional[str] = None) -> bool:
        """``ids`` are exactly what the ``declared`` targets take: each declaration's ``count``
        distinct ids in turn, each an object its ``legal`` accepts, never the card ``card_id``."""
        count = sum(t.count for t in declared)
        if len(ids) != count or len(set(ids)) != count:
            return False
        start = 0
        for t in declared:
            for tid in ids[start:start + t.count]:
                candidate = self.state.objects.get(tid)
                if candidate is None or tid == card_id or not t.legal(self.state, player_id, candidate):
                    return False
            start += t.count
        return True

    def _target_refusal(self, obj, player_id: str, targets: list[str]) -> Optional[str]:
        """Why ``targets`` are not legal targets for ``obj``'s activation, or ``None``. A card that
        declares no ``YgoTarget`` takes any ``targets``."""
        declared = ygo_targets(obj.card_def)
        if not declared:
            return None
        if not targets:
            return f"Pick {'; '.join(t.what for t in declared)}."
        if not self._declared_take(declared, player_id, targets, obj.id):
            return f"{obj.name} can't target that."
        return None

    def _activation_refusal(self, obj, player_id: str, targets: list[str]) -> Optional[str]:
        """Why ``obj``'s activation with ``targets`` cannot be made: the reason of the card's
        activation rule (``card_def.ygo_activation``, YGO-14's, read by name) when it has one,
        else the target refusal."""
        rule = getattr(obj.card_def, 'ygo_activation', None)
        if rule is not None:
            return rule.refusal(self.state, player_id, obj, list(targets))
        return self._target_refusal(obj, player_id, targets)

    # === Activate Spell ===

    def _spell_refusal(self, player_id: str, obj, targets: list[str]) -> Optional[str]:
        """Why ``player_id`` cannot activate the Spell ``obj`` with ``targets`` now, before it moves.
        From the hand or set on the field; a set Quick-Play Spell waits a turn; a set Normal
        Spell may be activated the turn it is set; a face-up Spell on the field is already active."""
        card_def = obj.card_def
        if not card_def or CardType.YGO_SPELL not in obj.characteristics.types:
            if CardType.YGO_TRAP in obj.characteristics.types and self._in_zone(obj, f"hand_{player_id}"):
                return "Set a Trap first; it activates from your next turn."
            return "That card can't be activated."
        in_hand = self._in_zone(obj, f"hand_{player_id}")
        on_field = obj.controller == player_id and (
            self._in_zone(obj, f"spell_trap_zone_{player_id}")
            or self._in_zone(obj, f"field_spell_zone_{player_id}"))
        if not (in_hand or on_field):
            return "Activate a Spell from your hand or your field."
        spell_type = getattr(card_def, 'ygo_spell_type', None)
        if on_field and not obj.state.face_down:
            return f"{obj.name} is already active."
        if on_field and spell_type == 'Quick-Play' and getattr(obj.state, 'turns_set', 0) < 1:
            return "A Quick-Play Spell set this turn can't be activated yet."
        if spell_type in ('Continuous', 'Equip') and in_hand and self._find_empty_spell_trap_slot(player_id) is None:
            return "Your Spell & Trap Zone is full."
        return self._activation_refusal(obj, player_id, targets)

    def _do_activate_spell(self, player_id: str, action: dict) -> list[Event]:
        """Activate a Spell from the hand or the field (``_spell_refusal`` says when)."""
        events = []
        card_id = action.get('card_id')
        targets = list(action.get('targets') or [])

        obj = self.state.objects.get(card_id)
        if not obj:
            return self._refuse("That card is not in this game.")
        refusal = self._spell_refusal(player_id, obj, targets)
        if refusal:
            return self._refuse(refusal)
        card_def = obj.card_def
        spell_type = getattr(card_def, 'ygo_spell_type', None)

        # Resolve spell effect
        if card_def.resolve:
            result_events = card_def.resolve(
                Event(type=EventType.YGO_ACTIVATE_SPELL,
                      payload={'card_id': card_id, 'player': player_id, 'targets': targets},
                      source=card_id, controller=player_id),
                self.state
            )
            events.extend(result_events or [])

        if spell_type in (None, 'Normal', 'Quick-Play', 'Ritual'):
            self._send_to_graveyard(card_id, obj.owner)
        elif spell_type == 'Field':
            self._move_to_field_spell_zone(card_id, player_id)
        elif spell_type in ('Continuous', 'Equip'):
            if obj.zone == ZoneType.HAND:
                slot = self._find_empty_spell_trap_slot(player_id)
                if slot is not None:
                    self._move_to_spell_trap_zone(card_id, player_id, slot)
            obj.state.face_down = False
            if spell_type == 'Equip':
                obj.state.equipped_to = targets[0] if targets else None

        events.append(Event(
            type=EventType.YGO_ACTIVATE_SPELL,
            payload={
                'player': player_id,
                'card_id': card_id,
                'card_name': obj.name,
                'targets': targets,
            },
            source=card_id,
            controller=player_id,
        ))

        return events

    # === Activate Trap ===

    def _trap_refusal(self, player_id: str, obj, targets: list[str]) -> Optional[str]:
        """Why ``player_id`` cannot activate the Trap ``obj`` with ``targets`` now: only a Trap its
        controller set on an earlier turn activates, before it turns face-up."""
        if not obj.card_def or CardType.YGO_TRAP not in obj.characteristics.types:
            return "That card can't be activated."
        if self._in_zone(obj, f"hand_{player_id}"):
            return "Set a Trap first; it activates from your next turn."
        if obj.controller != player_id or not self._in_zone(obj, f"spell_trap_zone_{player_id}"):
            return "Activate a Trap you have set."
        if not obj.state.face_down:
            return f"{obj.name} is already active."
        if getattr(obj.state, 'turns_set', 0) < 1:
            return "A Trap set this turn activates from your next turn."
        return self._activation_refusal(obj, player_id, targets)

    def _do_activate_trap(self, player_id: str, action: dict) -> list[Event]:
        """Activate a Trap its controller set on an earlier turn (``_trap_refusal`` says when)."""
        events = []
        card_id = action.get('card_id')
        targets = list(action.get('targets') or [])

        obj = self.state.objects.get(card_id)
        if not obj:
            return self._refuse("That card is not in this game.")
        refusal = self._trap_refusal(player_id, obj, targets)
        if refusal:
            return self._refuse(refusal)
        card_def = obj.card_def

        obj.state.face_down = False
        if card_def.resolve:
            result_events = card_def.resolve(
                Event(type=EventType.YGO_ACTIVATE_TRAP,
                      payload={'card_id': card_id, 'player': player_id, 'targets': targets},
                      source=card_id, controller=player_id),
                self.state
            )
            events.extend(result_events or [])

        trap_type = getattr(card_def, 'ygo_trap_type', None)
        if trap_type in (None, 'Normal', 'Counter'):
            self._send_to_graveyard(card_id, obj.owner)

        events.append(Event(
            type=EventType.YGO_ACTIVATE_TRAP,
            payload={
                'player': player_id,
                'card_id': card_id,
                'card_name': obj.name,
                'targets': targets,
            },
            source=card_id,
            controller=player_id,
        ))

        return events

    # === Set Spell/Trap ===

    def _set_refusal(self, player_id: str, obj) -> Optional[str]:
        """Why ``player_id`` cannot Set ``obj`` in their Spell & Trap Zone now: a Spell or Trap from
        their hand, into a free slot."""
        if obj.zone != ZoneType.HAND or obj.controller != player_id:
            return "That card is not in your hand."
        if not ({CardType.YGO_SPELL, CardType.YGO_TRAP} & set(obj.characteristics.types)):
            return "Only a Spell or Trap is Set there."
        if self._find_empty_spell_trap_slot(player_id) is None:
            return "Your Spell & Trap Zone is full."
        return None

    def _do_set_spell_trap(self, player_id: str, action: dict) -> list[Event]:
        """Set a Spell or Trap card face-down in the Spell/Trap Zone."""
        events = []
        card_id = action.get('card_id')

        obj = self.state.objects.get(card_id)
        if not obj:
            return self._refuse("That card is not in this game.")
        refusal = self._set_refusal(player_id, obj)
        if refusal:
            return self._refuse(refusal)

        self._move_to_spell_trap_zone(card_id, player_id, self._find_empty_spell_trap_slot(player_id))
        obj.state.face_down = True
        obj.state.turns_set = 0

        events.append(Event(
            type=EventType.YGO_SET_SPELL_TRAP,
            payload={
                'player': player_id,
                'card_id': card_id,
            },
            source=card_id,
            controller=player_id,
        ))

        return events

    # === Activate Monster Effect (Ignition / Quick) ===

    def _do_activate_monster_effect(self, player_id: str, action: dict) -> list[Event]:
        """Activate a face-up monster's Ignition or Quick effect.

        This is the YGO surface for monster effects registered via
        ``make_ygo_ignition_effect`` / ``make_ygo_quick_effect`` in
        ``yugioh_helpers.py``. The handler emits a single
        ``YGO_ACTIVATE_MONSTER_EFFECT`` event; the matching interceptor
        catches it and the pipeline re-emits whatever events the card's
        ``effect_fn`` returns.

        Per-turn limits are tracked by setting
        ``obj.state.ignition_used_turn = self.ygo_turn_state.turn_number``
        after activation; ``_effect_refusal`` reads it.
        """
        card_id = action.get('card_id') or action.get('monster_id')
        targets = action.get('targets') or []

        obj = self.state.objects.get(card_id)
        if not obj:
            return self._refuse("That card is not in this game.")
        activation = self._effect_activation(player_id, obj, targets, action.get('effect_index', 0))
        refusal = self._effect_refusal(player_id, obj, targets, activation)
        if refusal:
            return self._refuse(refusal)

        # The once-per-turn mark, set only on an accepted activation.
        obj.state.ignition_used_turn = self.ygo_turn_state.turn_number

        return [activation]

    def _effect_activation(self, player_id: str, obj, targets: list[str], effect_index: int = 0) -> Event:
        """The ``YGO_ACTIVATE_MONSTER_EFFECT`` event of ``player_id``'s activation of ``obj``'s effect."""
        return Event(
            type=EventType.YGO_ACTIVATE_MONSTER_EFFECT,
            payload={
                'monster_id': obj.id,
                'card_id': obj.id,  # alias for any legacy listeners
                'card_name': obj.name,
                'player': player_id,
                'controller': player_id,
                'effect_index': effect_index,
                'targets': targets,
            },
            source=obj.id,
            controller=player_id,
        )

    def _effect_refusal(self, player_id: str, obj, targets: list[str],
                        activation: Optional[Event] = None) -> Optional[str]:
        """Why ``player_id`` cannot activate ``obj``'s monster effect with ``targets`` now: a
        face-up monster they control, once a turn, with an effect to activate, and the picks its
        activation rule takes when it has one. ``activation`` is the event the activation would
        emit (built here when not given)."""
        # Only a face-up monster its controller controls activates its effect.
        if not self._in_own_monster_zone(player_id, obj) or getattr(obj.state, 'face_down', False):
            return f"{obj.name} is not your face-up monster."
        if getattr(obj.state, 'ignition_used_turn', None) == self.ygo_turn_state.turn_number:
            return f"{obj.name}'s effect was used this turn."
        activation = activation or self._effect_activation(player_id, obj, targets)
        # A monster has an effect to activate when one of its own interceptors hears this
        # activation (filters are pure: make_ygo_ignition_effect's matches on monster_id).
        if not any(interceptor.source == obj.id and interceptor.filter(activation, self.state)
                   for interceptor in list(self.state.interceptors.values())):
            return f"{obj.name} has no effect to activate."
        rule = getattr(obj.card_def, 'ygo_activation', None)
        if rule is not None:
            return rule.refusal(self.state, player_id, obj, list(targets))
        return None

    # === Attack Resolution ===

    def _resolve_attack(self, attacker_pid: str, attacker_id: str,
                        target_id: Optional[str], opponent_id: str) -> list[Event]:
        """Resolve a single attack declaration and damage."""
        return self.combat_manager.resolve_attack(attacker_pid, attacker_id, target_id, opponent_id)

    # === Zone Helpers ===

    def _in_zone(self, obj, zone_key: str) -> bool:
        """``obj`` is in the zone ``zone_key`` (``hand_<pid>``, ``spell_trap_zone_<pid>``...)."""
        zone = self.state.zones.get(zone_key)
        return bool(zone and obj.id in zone.objects)

    def _in_own_monster_zone(self, player_id: str, obj) -> bool:
        """``obj`` is a monster in ``player_id``'s Monster Zone under their control."""
        zone = self.state.zones.get(f"monster_zone_{player_id}")
        return bool(zone and obj.id in zone.objects and obj.zone == ZoneType.MONSTER_ZONE
                    and obj.controller == player_id)

    def _find_empty_monster_slot(self, player_id: str) -> Optional[int]:
        """Find an empty monster zone slot (0-4)."""
        zone_key = f"monster_zone_{player_id}"
        zone = self.state.zones.get(zone_key)
        if not zone:
            return None
        # Zone stores obj IDs; empty slots are None
        for i in range(5):
            if i >= len(zone.objects) or zone.objects[i] is None:
                return i
        if len(zone.objects) < 5:
            return len(zone.objects)
        return None

    def _find_empty_spell_trap_slot(self, player_id: str) -> Optional[int]:
        """Find an empty spell/trap zone slot (0-4)."""
        zone_key = f"spell_trap_zone_{player_id}"
        zone = self.state.zones.get(zone_key)
        if not zone:
            return None
        for i in range(5):
            if i >= len(zone.objects) or zone.objects[i] is None:
                return i
        if len(zone.objects) < 5:
            return len(zone.objects)
        return None

    def _move_to_monster_zone(self, card_id: str, player_id: str, slot: int):
        """Move a card into a monster zone slot."""
        self._remove_from_current_zone(card_id)
        zone_key = f"monster_zone_{player_id}"
        zone = self.state.zones.get(zone_key)
        if zone:
            # Extend zone if needed
            while len(zone.objects) <= slot:
                zone.objects.append(None)
            zone.objects[slot] = card_id
        obj = self.state.objects.get(card_id)
        if obj:
            obj.zone = ZoneType.MONSTER_ZONE

    def _move_to_spell_trap_zone(self, card_id: str, player_id: str, slot: int):
        """Move a card into a spell/trap zone slot."""
        self._remove_from_current_zone(card_id)
        zone_key = f"spell_trap_zone_{player_id}"
        zone = self.state.zones.get(zone_key)
        if zone:
            while len(zone.objects) <= slot:
                zone.objects.append(None)
            zone.objects[slot] = card_id
        obj = self.state.objects.get(card_id)
        if obj:
            obj.zone = ZoneType.SPELL_TRAP_ZONE

    def _move_to_field_spell_zone(self, card_id: str, player_id: str):
        """Move a card into the player's Field Spell Zone, replacing the old field."""
        zone_key = f"field_spell_zone_{player_id}"
        zone = self.state.zones.get(zone_key)
        if not zone:
            return

        for old_id in list(zone.objects):
            if old_id:
                old_obj = self.state.objects.get(old_id)
                self._send_to_graveyard(old_id, old_obj.owner if old_obj else player_id)
        zone.objects.clear()

        self._remove_from_current_zone(card_id)
        zone.objects.append(card_id)
        obj = self.state.objects.get(card_id)
        if obj:
            obj.zone = ZoneType.FIELD_SPELL_ZONE
            obj.state.face_down = False

    def _remove_from_current_zone(self, card_id: str):
        """Remove a card from whatever zone it's currently in."""
        for zone_key, zone in self.state.zones.items():
            if card_id in zone.objects:
                # Slotted zones (monster/spell-trap): replace with None to preserve slots
                if 'monster_zone_' in zone_key or 'spell_trap_zone_' in zone_key:
                    for i, oid in enumerate(zone.objects):
                        if oid == card_id:
                            zone.objects[i] = None
                            break
                else:
                    # List-style zones (hand, graveyard, library, etc.): remove entirely
                    while card_id in zone.objects:
                        zone.objects.remove(card_id)
                break

    def _send_to_graveyard(self, card_id: str, player_id: str):
        """Send a card to its owner's graveyard."""
        self._remove_from_current_zone(card_id)
        gy_key = f"graveyard_{player_id}"
        gy = self.state.zones.get(gy_key)
        if gy:
            gy.objects.append(card_id)
        obj = self.state.objects.get(card_id)
        if obj:
            obj.zone = ZoneType.GRAVEYARD
            obj.state.face_down = False
            obj.state.ygo_position = None

    def _increment_set_turns(self):
        """Increment turns_set on all face-down cards controlled by active player."""
        pid = self.ygo_turn_state.active_player_id
        for zone_key in [f"monster_zone_{pid}", f"spell_trap_zone_{pid}"]:
            zone = self.state.zones.get(zone_key)
            if not zone:
                continue
            for obj_id in zone.objects:
                if obj_id is None:
                    continue
                obj = self.state.objects.get(obj_id)
                if obj and obj.state.face_down:
                    obj.state.turns_set = getattr(obj.state, 'turns_set', 0) + 1

    def _should_enter_battle_phase(self, player_id: str) -> bool:
        """Check if player wants to enter battle phase."""
        is_ai = player_id in self.ai_players
        if is_ai and self.ygo_ai_handler:
            return self.ygo_ai_handler.should_enter_battle(player_id, self.state)
        # For humans, battle phase entry is handled by the action system
        return True

    def _get_opponent(self, player_id: str) -> str:
        """Get the opponent's player ID."""
        for pid in self.state.players:
            if pid != player_id:
                return pid
        return ""

    def _advance_turn(self):
        """Switch to the next player's turn."""
        player_ids = list(self.state.players.keys())
        current_idx = player_ids.index(self.ygo_turn_state.active_player_id) if self.ygo_turn_state.active_player_id in player_ids else 0
        next_idx = (current_idx + 1) % len(player_ids)
        self.ygo_turn_state.active_player_id = player_ids[next_idx]
        self.state.active_player = player_ids[next_idx]
        self.turn_state.active_player_id = player_ids[next_idx]

    def _check_game_over(self) -> bool:
        """Check if any player has lost."""
        for player in self.state.players.values():
            if player.has_lost:
                return True
        return False
