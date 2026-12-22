"""
Pokemon Turn Manager

Turn structure for Pokemon TCG mode:
1. Draw step (draw 1 card, deck-out = lose)
2. Main phase (all actions in any order)
3. Attack phase (Active Pokemon attacks, ends turn)
4. Checkup (between-turns: Poison, Burn, Sleep, Paralysis, KO check)

Per-turn limits: 1 energy attachment, 1 Supporter, 1 retreat, 1 Stadium.
First-turn restrictions: no attacks (going first), no evolving (both).
"""

from dataclasses import dataclass, field
from typing import Optional
from enum import Enum, auto

from . import faults
from .types import (
    GameState, Event, EventType, ZoneType, CardType
)
from .pokemon_choices import PokemonChoice, choice_kind, open_choice
from .pokemon_legal_actions import apply_pokemon_action
from .pokemon_stack import put_on_top
from .turn import TurnManager, Phase, Step
from .turn_state import _get_rng


# The most choices a person is asked in a row before the engine moves on.
_CHOICE_ROUNDS_CAP = 50


class PokemonPhase(Enum):
    """Pokemon TCG turn phases."""
    DRAW = auto()
    MAIN = auto()
    ATTACK = auto()
    CHECKUP = auto()


class TurnEnd(str, Enum):
    """Where a turn's end stands once its main phase is over (``PokemonTurnState.ending``)."""
    BEFORE_CHECKUP = "before_checkup"  # the promotions the main phase's knockouts owe, then the checkup
    AFTER_CHECKUP = "after_checkup"  # the promotions the checkup's knockouts owe, then TURN_END
    CLOSED = "closed"  # the turn is over and the next one has not begun


@dataclass
class PokemonTurnState:
    """Turn state for Pokemon TCG mode."""
    turn_number: int = 0
    active_player_id: Optional[str] = None
    phase: PokemonPhase = PokemonPhase.DRAW
    game_turn_count: int = 0  # Total turns played (for first-turn restrictions)
    first_player_id: Optional[str] = None  # Who went first
    # None from the turn's start through its main phase; then the end's step (end_turn).
    ending: Optional[TurnEnd] = None

    # Extra turns
    extra_turns: list[str] = field(default_factory=list)

    def is_first_players_first_turn(self, player_id: Optional[str]) -> bool:
        """The player going first skips the draw and may not attack or play a Supporter."""
        return self.game_turn_count == 1 and player_id == self.first_player_id

    def in_opening_turns(self) -> bool:
        """No Pokemon evolves and Rare Candy cannot be played."""
        return self.game_turn_count <= 2


class PokemonTurnManager(TurnManager):
    """
    Pokemon TCG turn manager.

    Key differences from MTG/HS:
    - Draw 1 card (deck-out = instant loss)
    - Main phase: play basics, evolve, attach energy, play trainers, use abilities, retreat
    - Attack phase: one attack, ends the turn
    - Between-turns checkup: status condition resolution
    - No priority/stack system
    """

    def __init__(self, state: GameState):
        super().__init__(state)
        self.pkm_turn_state = PokemonTurnState()
        self.pokemon_ai_handler = None
        self.ai_players: set[str] = set()
        self.human_action_handler = None  # async fn(player_id, game_state) -> action_dict
        # The engine's answer to the human's last action, (ok, reason), stored
        # before the handler is asked again (ModeAdapter.submit_human_action).
        self.human_action_result: Optional[tuple[bool, str]] = None
        # async fn(player_id, game_state): returns once that seat has answered
        # state.pending_choice (or will not). Awaited for every seat that is
        # not a bot.
        self.human_choice_handler = None
        # The seats asked their opening Active and Bench; any other seat that
        # is not a bot takes the first Basic and benches the rest.
        self.opening_choice_seats: set[str] = set()
        # A card that draws past the deck draws what is there; a player loses
        # for an empty deck only when the turn's own draw finds it empty
        # (_draw_for_turn), as in the card game.
        state.empty_library_draw_loses = False

    async def setup_game(self) -> list[Event]:
        """
        Pokemon TCG game setup:
        1. Both players shuffle, draw 7
        2. Check for Basic Pokemon — mulligan if none
        3. Place 1 Basic face-down as Active
        4. Optionally place more Basics on Bench
        5. Set 6 Prize Cards from top of deck
        6. Coin flip for first player
        """
        events = []
        player_ids = list(self.state.players.keys())
        if len(player_ids) < 2:
            return events

        # Shuffle decks
        for pid in player_ids:
            library_key = f"library_{pid}"
            if library_key in self.state.zones:
                zone = self.state.zones[library_key]
                _get_rng(self.state).shuffle(zone.objects)

        # Draw 7 cards each, mulligan if no basics
        for pid in player_ids:
            await self._draw_opening_hand(pid)
            events.extend(await self._check_mulligan(pid))

        # Every seat chooses its Active and Bench before any Basic moves (in
        # the card game both seats place face down), then all are placed.
        openings: dict[str, tuple[str, list[str]]] = {}
        for pid in player_ids:
            await self._choose_opening(pid, openings)
        if choice_kind(self.state.pending_choice) in (PokemonChoice.OPENING_ACTIVE, PokemonChoice.OPENING_BENCH):
            self.state.pending_choice = None  # left unanswered: the match was closed meanwhile
        for pid in player_ids:
            events.extend(self._place_opening(pid, openings.get(pid)))

        # Set 6 prize cards
        for pid in player_ids:
            events.extend(self._set_prize_cards(pid))

        # Coin flip for first player
        flip = _get_rng(self.state).choice([0, 1])
        self.pkm_turn_state.first_player_id = player_ids[flip]
        self.turn_order = [player_ids[flip], player_ids[1 - flip]]
        self.current_player_index = 0

        events.extend(self._emit([Event(
            type=EventType.PKM_SETUP,
            payload={
                'first_player': player_ids[flip],
                'second_player': player_ids[1 - flip],
            },
        )]))

        # Emit game start
        game_start = Event(
            type=EventType.GAME_START,
            payload={'players': self.turn_order}
        )
        if self.pipeline:
            self.pipeline.emit(game_start)
        events.append(game_start)

        return events

    async def run_turn(self, player_id: str = None) -> list[Event]:
        """Run a complete Pokemon TCG turn: ``begin_turn``, the main phase,
        then the steps of ``end_turn``, each awaiting a person's answer
        where ``end_turn`` would stop for it."""
        events = self.begin_turn(player_id)
        if self._is_game_over():
            return events

        # Main Phase
        active_pid = self.pkm_turn_state.active_player_id
        is_ai = self._is_ai_player(active_pid)

        if is_ai and self.pokemon_ai_handler:
            ai_events = await self._run_ai_turn()
            events.extend(ai_events)
            self.pkm_turn_state.ending = TurnEnd.BEFORE_CHECKUP
            # The bot's attack may have knocked out a person's Active: the
            # promotion is answered before the checkup acts on the Active.
            events.extend(await self._await_human_choices())
        elif not is_ai and self.human_action_handler:
            human_events = await self._run_human_turn()
            events.extend(human_events)
        self.pkm_turn_state.ending = TurnEnd.BEFORE_CHECKUP

        events.extend(self._checkup_step())
        if not self._is_game_over():
            events.extend(self._check_pokemon_knockouts())
            events.extend(await self._await_human_choices())
        events.extend(self._close_turn())
        return events

    def begin_turn(self, player_id: Optional[str] = None) -> list[Event]:
        """Start a turn: the active seat and the turn counters, the turn's
        flags, ``TURN_START``, then the draw (none for the seat going first,
        on its first turn) or the deck-out that ends the game. The main
        phase follows while the game is on.

        ``player_id`` names the seat; by default it is the seat whose turn
        is next in ``turn_order``.
        """
        ts = self.pkm_turn_state
        if player_id:
            ts.active_player_id = player_id
            if player_id in self.turn_order:
                self.current_player_index = self.turn_order.index(player_id)
        else:
            ts.active_player_id = self.turn_order[self.current_player_index]

        active_pid = ts.active_player_id
        self.state.active_player = active_pid
        ts.ending = None

        ts.turn_number += 1
        ts.game_turn_count += 1
        self.state.turn_number = ts.turn_number
        self.turn_state.turn_number = ts.turn_number

        self._reset_turn_flags(active_pid)
        events = self._emit([Event(
            type=EventType.TURN_START,
            payload={'player': active_pid, 'turn_number': ts.turn_number},
        )])

        ts.phase = PokemonPhase.DRAW
        events.extend(self._draw_for_turn())
        if not self._is_game_over():
            ts.phase = PokemonPhase.MAIN
        return events

    def end_turn(self) -> list[Event]:
        """End the turn whose main phase is over (End turn, or an attack).

        In order: the promotion the main phase's knockouts owe, answered
        before the checkup; the checkup and its knockouts; the promotions
        those owe; ``TURN_END``; then the next seat is the one whose turn is
        next. While a seat owes a choice (``state.pending_choice``) it stops
        and returns, with ``pkm_turn_state.ending`` naming the step it stands
        at; called again once the choice is answered, it goes on from there.
        Once the turn is over, ``ending`` is ``TurnEnd.CLOSED`` and
        ``begin_turn`` starts the next.
        """
        ts = self.pkm_turn_state
        events: list[Event] = []
        if ts.ending in (None, TurnEnd.BEFORE_CHECKUP):
            ts.ending = TurnEnd.BEFORE_CHECKUP
            events.extend(self._open_owed_promotion())
            if self.state.pending_choice is not None:
                return events
            events.extend(self._checkup_step())
            if not self._is_game_over():
                events.extend(self._check_pokemon_knockouts())
        if ts.ending == TurnEnd.AFTER_CHECKUP:
            events.extend(self._open_owed_promotion())
            if self.state.pending_choice is not None:
                return events
            events.extend(self._close_turn())
        return events

    def _open_owed_promotion(self) -> list[Event]:
        """Ask the next seat owed a promotion, when no choice is open."""
        game = getattr(self.state, '_game', None)
        combat = getattr(game, 'combat_manager', None)
        if self.state.pending_choice is None and combat is not None:
            return combat.open_owed_promotion()
        return []

    def _checkup_step(self) -> list[Event]:
        """The checkup, while the game is on."""
        events = []
        if not self._is_game_over():
            self.pkm_turn_state.phase = PokemonPhase.CHECKUP
            events.extend(self._run_checkup())
        self.pkm_turn_state.ending = TurnEnd.AFTER_CHECKUP
        return events

    def _close_turn(self) -> list[Event]:
        """``TURN_END`` while the game is on; the next seat is the one whose turn is next."""
        events = []
        if not self._is_game_over():
            events = self._emit([Event(
                type=EventType.TURN_END,
                payload={'player': self.pkm_turn_state.active_player_id,
                         'turn_number': self.pkm_turn_state.turn_number},
            )])
        self.current_player_index = (self.current_player_index + 1) % len(self.turn_order)
        self.pkm_turn_state.ending = TurnEnd.CLOSED
        return events

    async def _run_draw_phase(self) -> list[Event]:
        """``_draw_for_turn`` as a coroutine: tests/test_pokemon_checkup_log.py awaits the draw on its own."""
        return self._draw_for_turn()

    def _draw_for_turn(self) -> list[Event]:
        """Draw 1 card. Empty deck = lose."""
        events = []
        active_pid = self.pkm_turn_state.active_player_id
        player = self.state.players.get(active_pid)
        if not player:
            return events

        if self.pkm_turn_state.is_first_players_first_turn(active_pid):
            return events

        library_key = f"library_{active_pid}"
        library = self.state.zones.get(library_key)

        if not library or not library.objects:
            # Deck-out: the player loses, and the event log says why.
            player.has_lost = True
            events.extend(self._emit([Event(
                type=EventType.PLAYER_LOSES,
                payload={'player': active_pid, 'reason': 'deck_out'},
            )]))
            return events

        return self._emit([Event(type=EventType.DRAW, payload={'player': active_pid, 'count': 1})])

    async def _run_human_turn(self) -> list[Event]:
        """The human's main phase. Each action the handler returns goes through
        ``apply_pokemon_action``, whose ``(ok, reason)`` is stored as
        ``human_action_result`` before the handler is asked again. End turn, or
        an accepted attack, ends the phase; a refused action asks again."""
        events = []
        player_id = self.pkm_turn_state.active_player_id

        for _ in range(200):  # Safety cap
            if self._is_game_over():
                break

            action = await self.human_action_handler(player_id, self.state)
            if action is None:
                break

            ok, reason, action_events = apply_pokemon_action(self.state._game, player_id, action)
            self.human_action_result = (ok, reason)
            ends_turn = ok and action.get('action_type') in ('PKM_END_TURN', 'PKM_ATTACK')
            if ends_turn:
                self.pkm_turn_state.ending = TurnEnd.BEFORE_CHECKUP
            events.extend(action_events)
            events.extend(await self._await_human_choices())
            # An answer may knock a Pokemon out (Psychic Embrace's counters,
            # Aura Sphere's): it leaves play before the next move.
            knockouts = self._check_pokemon_knockouts()
            if knockouts:
                events.extend(knockouts)
                events.extend(await self._await_human_choices())
            if ends_turn:
                break

        return events

    async def _await_human_choices(self) -> list[Event]:
        """Wait while a seat that is not a bot owes ``state.pending_choice``.

        Awaits ``human_choice_handler`` for each such choice, the next one
        included (Ultra Ball's search follows its discard, a promotion owed
        while another choice was open follows that choice). Stops when no
        handler is set, the game is over, or the same choice is still open
        after the handler returns (it was not answered).

        Returns the events of an owed promotion that resolved at once (a
        bot's, or one with a single Benched Pokemon). A person's answers
        emit their own events through ``game.submit_choice``.
        """
        events: list[Event] = []
        game = getattr(self.state, '_game', None)
        combat = getattr(game, 'combat_manager', None)
        for _ in range(_CHOICE_ROUNDS_CAP):
            if self.state.pending_choice is None and combat is not None:
                events.extend(combat.open_owed_promotion())
            choice = self.state.pending_choice
            if (choice is None or self.human_choice_handler is None
                    or self._is_ai_player(choice.player) or self._is_game_over()):
                break
            await self.human_choice_handler(choice.player, self.state)
            if self.state.pending_choice is choice:
                break
        return events

    def _play_basic(self, player_id: str, card_id: str) -> list[Event]:
        """Play a Basic Pokemon from hand to bench."""
        obj = self.state.objects.get(card_id)
        if not obj or obj.zone != ZoneType.HAND:
            return []
        if CardType.POKEMON not in obj.characteristics.types:
            return []
        if not obj.card_def or obj.card_def.evolution_stage != "Basic":
            return []

        # Check bench limit (5 max)
        bench_key = f"bench_{player_id}"
        bench = self.state.zones.get(bench_key)
        if not bench or len(bench.objects) >= 5:
            return []

        # Move from hand to bench
        hand_key = f"hand_{player_id}"
        if hand_key in self.state.zones:
            hand = self.state.zones[hand_key]
            if card_id in hand.objects:
                hand.objects.remove(card_id)

        bench.objects.append(card_id)
        obj.zone = ZoneType.BENCH
        obj.entered_zone_at = self.state.timestamp
        obj.state.damage_counters = 0
        obj.state.turns_in_play = 0
        obj.state.evolved_this_turn = False
        obj.state.status_conditions = set()

        return self._emit([Event(
            type=EventType.PKM_PLAY_BASIC,
            payload={
                'player': player_id,
                'pokemon_id': card_id,
                'pokemon_name': obj.name,
            },
            source=card_id,
        )])

    def can_evolve(self, pokemon_id: str, evolution_card_id: str) -> tuple[bool, str]:
        """Check if evolution is legal."""
        pokemon = self.state.objects.get(pokemon_id)
        evolution = self.state.objects.get(evolution_card_id)

        if not pokemon or not evolution or not evolution.card_def:
            return False, "Choose an evolution card and a Pokémon in play."

        hand = self.state.zones.get(f"hand_{pokemon.controller}")
        if evolution.zone != ZoneType.HAND or not hand or evolution_card_id not in hand.objects:
            return False, "The evolution card must be in your hand."

        if pokemon.zone not in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH):
            return False, "Only a Pokémon in play can evolve."

        if evolution.card_def.evolves_from != pokemon.name:
            return False, f"{evolution.name} evolves from {evolution.card_def.evolves_from or 'no Pokémon'}."

        if self.pkm_turn_state.in_opening_turns():
            return False, "No Pokémon can evolve on a player's first turn."

        if pokemon.state.turns_in_play < 1:
            return False, f"{pokemon.name} came into play this turn."

        if pokemon.state.evolved_this_turn:
            return False, f"{pokemon.name} already evolved this turn."

        return True, ""

    def evolve_pokemon(self, pokemon_id: str, evolution_card_id: str) -> list[Event]:
        """
        Evolve a Pokemon: the evolution card goes on top of it (``put_on_top``).
        - The Pokemon keeps its id, attached energy, tools, damage counters
        - The card it evolved from stays beneath it
        - Remove all status conditions
        - Set evolved_this_turn = True
        """
        ok, msg = self.can_evolve(pokemon_id, evolution_card_id)
        if not ok:
            return []

        pokemon = self.state.objects.get(pokemon_id)
        evolution = self.state.objects.get(evolution_card_id)
        old_name = pokemon.name
        put_on_top(self.state, pokemon, evolution, stages=1)
        pokemon.state.evolved_this_turn = True

        # Remove all status conditions
        from .pokemon_status import remove_all_status
        remove_all_status(pokemon_id, self.state)

        return self._emit([Event(
            type=EventType.PKM_EVOLVE,
            payload={
                'pokemon_id': pokemon_id,
                'from_name': old_name,
                'to_name': pokemon.name,
                'player': pokemon.controller,
            },
            source=pokemon_id,
        )])

    def _attach_energy(self, player_id: str, energy_id: str, target_id: str) -> list[Event]:
        """Attach an energy card from hand to a Pokemon."""
        from .pokemon_energy import PokemonEnergySystem
        energy_system = PokemonEnergySystem(self.state)
        return self._emit(energy_system.attach_energy(player_id, energy_id, target_id))

    def _play_trainer(self, player_id: str, card_id: str, trainer_type: str) -> list[Event]:
        """Play a Trainer card (Item, Supporter, or Stadium)."""
        obj = self.state.objects.get(card_id)
        if not obj or obj.zone != ZoneType.HAND:
            return []

        player = self.state.players.get(player_id)
        if not player:
            return []

        # Check per-turn limits
        if trainer_type == 'supporter':
            if player.supporter_played_this_turn:
                return []
            if self.pkm_turn_state.is_first_players_first_turn(player_id):
                return []
            player.supporter_played_this_turn = True

        if trainer_type == 'stadium':
            if player.stadium_played_this_turn:
                return []
            player.stadium_played_this_turn = True

        # Determine event type
        event_type_map = {
            'item': EventType.PKM_PLAY_ITEM,
            'supporter': EventType.PKM_PLAY_SUPPORTER,
            'stadium': EventType.PKM_PLAY_STADIUM,
        }
        event_type = event_type_map.get(trainer_type, EventType.PKM_PLAY_ITEM)

        events = []

        # Emit play event
        play_event = Event(
            type=event_type,
            payload={
                'player': player_id,
                'card_id': card_id,
                'card_name': obj.name,
            },
            source=card_id,
        )
        if self.pipeline:
            self.pipeline.emit(play_event)
        events.append(play_event)

        # Trainer effects are written against the Pokemon TCG timing where the
        # played Trainer has already left hand. This prevents draw/shuffle
        # effects from accidentally including the card currently resolving.
        hand_key = f"hand_{player_id}"
        if hand_key in self.state.zones:
            hand = self.state.zones[hand_key]
            if card_id in hand.objects:
                hand.objects.remove(card_id)
        obj.zone = ZoneType.STACK
        obj.entered_zone_at = self.state.timestamp

        # Execute card effect
        if obj.card_def and obj.card_def.resolve:
            played = Event(type=event_type, payload={'card_id': card_id, 'player': player_id}, source=card_id)
            for ev in faults.effect(self.state, card_id, "effect", obj.card_def.resolve, played, self.state):
                if self.pipeline:
                    self.pipeline.emit(ev)
                events.append(ev)

        # Tools attach to a chosen Pokemon and stay in play. Stadiums go to
        # the stadium zone. Everything else (Items, Supporters) discards.
        is_tool = (
            obj.characteristics
            and CardType.POKEMON_TOOL in obj.characteristics.types
        )

        if is_tool:
            from src.cards.pokemon._tool_helpers import attach_tool, choose_tool_holder
            holders = [
                pokemon
                for key in (f"active_spot_{player_id}", f"bench_{player_id}")
                for pokemon in map(self.state.objects.get, self.state.zones[key].objects)
                if pokemon and not getattr(pokemon.state, 'attached_tool', None)
            ]
            if not holders:
                # No legal holder — Tool fizzles back to graveyard so the
                # game doesn't deadlock.
                graveyard_key = f"graveyard_{player_id}"
                if graveyard_key in self.state.zones:
                    graveyard = self.state.zones[graveyard_key]
                    if card_id not in graveyard.objects:
                        graveyard.objects.append(card_id)
                obj.zone = ZoneType.GRAVEYARD
                obj.entered_zone_at = self.state.timestamp
                return events
            # While a person chooses, the Tool stays where it is now (zone
            # STACK, in no zone list), as a played Switch does.
            attach_events = open_choice(
                self.state, PokemonChoice.TOOL_HOLDER, player_id, f"Choose a Pokémon to hold {obj.name}.",
                [(pokemon.id, pokemon.name) for pokemon in holders],
                pick=(1, 1), default=[choose_tool_holder(player_id, self.state)],
                resolve=lambda ids, st: attach_tool(card_id, ids[0], st, source=card_id),
                source=obj.name,
            )
            for ev in attach_events:
                if self.pipeline:
                    self.pipeline.emit(ev)
                events.append(ev)
        elif trainer_type == 'stadium':
            # Replace existing stadium
            stadium_key = "stadium_zone"
            stadium_zone = self.state.zones.get(stadium_key)
            if stadium_zone:
                for old_id in list(stadium_zone.objects):
                    old_obj = self.state.objects.get(old_id)
                    if old_obj:
                        graveyard_key = f"graveyard_{old_obj.owner}"
                        if graveyard_key in self.state.zones:
                            self.state.zones[graveyard_key].objects.append(old_id)
                        old_obj.zone = ZoneType.GRAVEYARD
                        self._set_stadium_rules(old_obj, in_play=False)
                    stadium_zone.objects.remove(old_id)
                if card_id not in stadium_zone.objects:
                    stadium_zone.objects.append(card_id)
            obj.zone = ZoneType.STADIUM_ZONE
            self._set_stadium_rules(obj, in_play=True)
        else:
            graveyard_key = f"graveyard_{player_id}"
            if graveyard_key in self.state.zones:
                graveyard = self.state.zones[graveyard_key]
                if card_id not in graveyard.objects:
                    graveyard.objects.append(card_id)
            obj.zone = ZoneType.GRAVEYARD

        obj.entered_zone_at = self.state.timestamp

        return events

    def _set_stadium_rules(self, stadium, *, in_play: bool) -> None:
        """A Stadium's interceptors: registered from its definition when it comes
        into play (as an evolution's are), dropped when another replaces it."""
        for interceptor_id in stadium.interceptor_ids:
            self.state.interceptors.pop(interceptor_id, None)
        stadium.interceptor_ids.clear()
        setup = stadium.card_def.setup_interceptors if in_play and stadium.card_def else None
        for interceptor in (setup(stadium, self.state) or []) if setup else []:
            interceptor.timestamp = self.state.next_timestamp()
            self.state.interceptors[interceptor.id] = interceptor
            stadium.interceptor_ids.append(interceptor.id)

    def _retreat(self, player_id: str, bench_pokemon_id: str,
                 discard_energy_ids: Optional[list[str]] = None) -> list[Event]:
        """Retreat active Pokemon and replace with bench Pokemon. The cost is
        paid with ``discard_energy_ids`` where the move names them, else with
        ``select_energy_for_cost``'s pick."""
        player = self.state.players.get(player_id)
        if not player or player.retreated_this_turn:
            return []

        active_key = f"active_spot_{player_id}"
        active_zone = self.state.zones.get(active_key)
        if not active_zone or not active_zone.objects:
            return []

        active_id = active_zone.objects[0]
        active = self.state.objects.get(active_id)
        if not active:
            return []

        # Check status conditions
        from .pokemon_status import can_retreat
        ok, msg = can_retreat(active_id, self.state)
        if not ok:
            return []

        # The Pokemon to promote is on this player's Bench, before any cost is paid
        bench_key = f"bench_{player_id}"
        bench = self.state.zones.get(bench_key)
        bench_pokemon = self.state.objects.get(bench_pokemon_id)
        if not bench or bench_pokemon_id not in bench.objects or not bench_pokemon:
            return []

        # Check retreat cost
        retreat_cost = 0
        if active.card_def:
            retreat_cost = active.card_def.retreat_cost

        from .pokemon_energy import PokemonEnergySystem
        energy_system = PokemonEnergySystem(self.state)

        events = []
        if retreat_cost > 0:
            # Build colorless cost for retreat
            cost = [{'type': 'C', 'count': retreat_cost}]
            if not energy_system.can_pay_cost(active_id, cost):
                return []
            to_discard = (list(discard_energy_ids) if discard_energy_ids
                          else energy_system.select_energy_for_cost(active_id, cost))
            if not to_discard:
                return []
            events.extend(self._emit(energy_system.discard_energy(active_id, to_discard)))

        # Swap: active -> bench, bench -> active
        active_zone.objects.remove(active_id)
        bench.objects.remove(bench_pokemon_id)

        active_zone.objects.append(bench_pokemon_id)
        bench.objects.append(active_id)

        bench_pokemon.zone = ZoneType.ACTIVE_SPOT
        bench_pokemon.entered_zone_at = self.state.timestamp
        active.zone = ZoneType.BENCH
        active.entered_zone_at = self.state.timestamp

        # Remove all status conditions from retreated Pokemon
        from .pokemon_status import remove_all_status
        remove_all_status(active_id, self.state)

        player.retreated_this_turn = True

        return events + self._emit([Event(
            type=EventType.PKM_RETREAT,
            payload={
                'player': player_id,
                'retreated_id': active_id,
                'promoted_id': bench_pokemon_id,
            },
            source=active_id,
        )])

    def _use_ability(self, player_id: str, pokemon_id: str) -> list[Event]:
        """Use a Pokemon's Ability: once a turn unless its ``once_per_turn`` is
        False ("as often as you like"). Its ``condition`` is the legality rule's."""
        pokemon = self.state.objects.get(pokemon_id)
        if not pokemon or not pokemon.card_def or not pokemon.card_def.ability:
            return []
        ability = pokemon.card_def.ability
        once_per_turn = ability.get('once_per_turn', True)
        # ObjectState gains the flag at the first _reset_turn_flags.
        if once_per_turn and getattr(pokemon.state, 'ability_used_this_turn', False):
            return []

        effect_fn = ability.get('effect_fn')
        if not effect_fn:
            return []

        events = []
        ability_event = Event(
            type=EventType.PKM_USE_ABILITY,
            payload={
                'player': player_id,
                'pokemon_id': pokemon_id,
                'ability_name': ability.get('name', 'Ability'),
            },
            source=pokemon_id,
        )
        if self.pipeline:
            self.pipeline.emit(ability_event)
        events.append(ability_event)

        effect_events = faults.effect(self.state, pokemon_id, "ability", effect_fn, pokemon, self.state)
        if once_per_turn:
            pokemon.state.ability_used_this_turn = True
        for ev in (effect_events or []):
            if self.pipeline:
                self.pipeline.emit(ev)
            events.append(ev)

        return events

    def _use_stadium(self, player_id: str) -> list[Event]:
        """Use the Stadium in play (Artazon), once during each player's turn."""
        stadium_zone = self.state.zones.get("stadium_zone")
        stadium = self.state.objects.get(stadium_zone.objects[0]) if stadium_zone and stadium_zone.objects else None
        ability = stadium.card_def.ability if stadium and stadium.card_def else None
        player = self.state.players.get(player_id)
        if not ability or not ability.get('effect_fn') or not player:
            return []
        # Player gains the flag at its first use; _reset_turn_flags clears it.
        player.stadium_used_this_turn = True
        used = Event(
            type=EventType.PKM_USE_ABILITY,
            payload={'player': player_id, 'stadium_id': stadium.id, 'ability_name': ability.get('name', stadium.name)},
            source=stadium.id,
        )
        return self._emit([used]) + self._emit(ability['effect_fn'](self.state, player_id) or [])

    def _run_checkup(self) -> list[Event]:
        """Run between-turns checkup."""
        from .pokemon_status import run_checkup
        return run_checkup(self.state, self.pipeline)

    def _check_pokemon_knockouts(self) -> list[Event]:
        """Check all Pokemon for KO and handle."""
        game = getattr(self.state, '_game', None)
        if game and hasattr(game, 'combat_manager'):
            return game.combat_manager.check_knockouts()
        return []

    def check_win_conditions(self) -> Optional[str]:
        """
        Check win conditions. Returns winner player_id or None.
        - All prizes taken
        - Opponent has no Pokemon in play
        - Opponent deck-out (handled in draw phase)
        """
        for pid, player in self.state.players.items():
            if player.has_lost:
                # Return the other player as winner
                for other_pid in self.state.players:
                    if other_pid != pid:
                        return other_pid

            # All prizes taken
            if player.prizes_remaining == 0 and self.pkm_turn_state.game_turn_count > 0:
                # Mark opponents as lost so game.is_game_over() detects it
                for other_pid, other_player in self.state.players.items():
                    if other_pid != pid:
                        other_player.has_lost = True
                return pid

        # Check if any player has no Pokemon in play
        for pid in self.state.players:
            active_key = f"active_spot_{pid}"
            bench_key = f"bench_{pid}"
            active = self.state.zones.get(active_key)
            bench = self.state.zones.get(bench_key)

            has_pokemon = False
            if active and active.objects:
                has_pokemon = True
            if bench and bench.objects:
                has_pokemon = True

            if not has_pokemon and self.pkm_turn_state.game_turn_count > 0:
                # This player loses - mark and return opponent as winner
                self.state.players[pid].has_lost = True
                for other_pid in self.state.players:
                    if other_pid != pid:
                        return other_pid

        return None

    def _reset_turn_flags(self, player_id: str):
        """Reset per-turn flags."""
        player = self.state.players.get(player_id)
        if player:
            player.energy_attached_this_turn = False
            player.supporter_played_this_turn = False
            player.stadium_played_this_turn = False
            player.stadium_used_this_turn = False
            player.retreated_this_turn = False

        # Increment turns_in_play for this player's Pokemon and reset per-turn flags
        for zone_key, zone in self.state.zones.items():
            if zone.type in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH) and zone.owner == player_id:
                for obj_id in zone.objects:
                    obj = self.state.objects.get(obj_id)
                    if obj and CardType.POKEMON in obj.characteristics.types:
                        obj.state.turns_in_play += 1
                        obj.state.evolved_this_turn = False
                        obj.state.ability_used_this_turn = False

    # ---- Setup helpers ----

    async def _draw_opening_hand(self, player_id: str):
        """Draw 7 cards for opening hand."""
        draw_event = Event(
            type=EventType.DRAW,
            payload={'player': player_id, 'count': 7}
        )
        if self.pipeline:
            self.pipeline.emit(draw_event)

    async def _check_mulligan(self, player_id: str) -> list[Event]:
        """Check for Basic Pokemon in hand; mulligan if none."""
        events = []
        hand_key = f"hand_{player_id}"
        hand = self.state.zones.get(hand_key)
        library_key = f"library_{player_id}"
        library = self.state.zones.get(library_key)

        if not hand or not library:
            return events

        max_mulligans = 10  # Safety cap
        mulligan_count = 0

        while mulligan_count < max_mulligans:
            # Check for basics
            has_basic = False
            for obj_id in hand.objects:
                obj = self.state.objects.get(obj_id)
                if (obj and CardType.POKEMON in obj.characteristics.types
                        and obj.card_def and obj.card_def.evolution_stage == "Basic"):
                    has_basic = True
                    break

            if has_basic:
                break

            # Mulligan: shuffle hand back, draw 7 again
            mulligan_count += 1
            events.extend(self._emit([Event(
                type=EventType.PKM_MULLIGAN,
                payload={'player': player_id, 'mulligan_number': mulligan_count},
            )]))

            # Put hand back in library
            for obj_id in list(hand.objects):
                library.objects.append(obj_id)
                obj = self.state.objects.get(obj_id)
                if obj:
                    obj.zone = ZoneType.LIBRARY
            hand.objects.clear()

            # Shuffle and draw again
            _get_rng(self.state).shuffle(library.objects)
            draw_event = Event(
                type=EventType.DRAW,
                payload={'player': player_id, 'count': 7}
            )
            if self.pipeline:
                self.pipeline.emit(draw_event)

        # Opponent draws extra cards for each mulligan
        if mulligan_count > 0:
            opponent_id = None
            for pid in self.state.players:
                if pid != player_id:
                    opponent_id = pid
                    break
            if opponent_id:
                draw_event = Event(
                    type=EventType.DRAW,
                    payload={'player': opponent_id, 'count': mulligan_count}
                )
                if self.pipeline:
                    self.pipeline.emit(draw_event)

        return events

    def _basics_in_hand(self, player_id: str) -> list[str]:
        hand = self.state.zones.get(f"hand_{player_id}")
        return [
            obj_id for obj_id in (hand.objects if hand else [])
            if (obj := self.state.objects.get(obj_id))
            and CardType.POKEMON in obj.characteristics.types
            and obj.card_def and obj.card_def.evolution_stage == "Basic"
        ]

    async def _choose_opening(self, player_id: str, openings: dict) -> None:
        """Record ``player_id``'s opening Active and Bench in ``openings``.

        A bot answers through its ``make_choice``; a seat in
        ``opening_choice_seats`` is asked when a choice handler is set; any
        other seat takes the default: the first Basic in hand order Active
        and the next five on the Bench.
        """
        basics = self._basics_in_hand(player_id)
        if not basics:
            return
        if not (self._is_ai_player(player_id)
                or (player_id in self.opening_choice_seats and self.human_choice_handler)):
            openings[player_id] = (basics[0], basics[1:6])
            return
        names = {obj_id: self.state.objects[obj_id].name for obj_id in basics}

        def choose_bench(ids, state):
            rest = [obj_id for obj_id in basics if obj_id != ids[0]]

            def record(bench_ids, _state):
                openings[player_id] = (ids[0], list(bench_ids))
                return []

            return open_choice(
                state, PokemonChoice.OPENING_BENCH, player_id, "Choose Pokémon for your Bench.",
                [(obj_id, names[obj_id]) for obj_id in rest], pick=(0, min(5, len(rest))),
                default=rest[:5], resolve=record,
            )

        open_choice(
            self.state, PokemonChoice.OPENING_ACTIVE, player_id, "Choose your Active Pokémon.",
            [(obj_id, names[obj_id]) for obj_id in basics], pick=(1, 1), default=[basics[0]],
            resolve=choose_bench,
        )
        await self._await_human_choices()

    def _place_opening(self, player_id: str, opening: Optional[tuple[str, list[str]]]) -> list[Event]:
        """Move the opening Active and Bench from the hand into play.

        Emits and returns PKM_PROMOTE_ACTIVE for the Active and PKM_PLAY_BASIC
        for each benched Basic, each with ``reason: "opening"``.
        """
        if opening is None:
            basics = self._basics_in_hand(player_id)
            if not basics:
                return []
            opening = (basics[0], basics[1:6])
        active, benched = opening
        hand = self.state.zones[f"hand_{player_id}"]
        events = []
        for obj_id, key, zone in ([(active, "active_spot", ZoneType.ACTIVE_SPOT)]
                                  + [(obj_id, "bench", ZoneType.BENCH) for obj_id in benched]):
            hand.objects.remove(obj_id)
            self.state.zones[f"{key}_{player_id}"].objects.append(obj_id)
            obj = self.state.objects[obj_id]
            obj.zone = zone
            obj.entered_zone_at = self.state.timestamp
            obj.state.turns_in_play = 0
            if zone == ZoneType.ACTIVE_SPOT:
                events.append(Event(
                    type=EventType.PKM_PROMOTE_ACTIVE,
                    payload={'player': player_id, 'pokemon_id': obj_id, 'reason': 'opening'},
                    source=obj_id,
                ))
            else:
                events.append(Event(
                    type=EventType.PKM_PLAY_BASIC,
                    payload={'player': player_id, 'pokemon_id': obj_id, 'pokemon_name': obj.name,
                             'reason': 'opening'},
                    source=obj_id,
                ))
        return self._emit(events)

    def _set_prize_cards(self, player_id: str) -> list[Event]:
        """Set 6 prize cards from top of deck."""
        library_key = f"library_{player_id}"
        prize_key = f"prize_cards_{player_id}"
        library = self.state.zones.get(library_key)
        prize_zone = self.state.zones.get(prize_key)

        if not library or not prize_zone:
            return []

        for _ in range(min(6, len(library.objects))):
            card_id = library.objects.pop(0)
            prize_zone.objects.append(card_id)
            card = self.state.objects.get(card_id)
            if card:
                card.zone = ZoneType.PRIZE_CARDS

        player = self.state.players.get(player_id)
        if player:
            player.prizes_remaining = len(prize_zone.objects)

        return []

    # ---- Game state helpers ----

    def _emit(self, events: list[Event]) -> list[Event]:
        """Emit ``events``, each made where its change was made, and return them."""
        if self.pipeline:
            for event in events:
                self.pipeline.emit(event)
        return events

    def _is_game_over(self) -> bool:
        """Check if the game is over."""
        winner = self.check_win_conditions()
        if winner:
            return True
        alive = [p for p in self.state.players.values() if not p.has_lost]
        return len(alive) <= 1

    # ---- AI Integration ----

    def set_ai_handler(self, handler):
        """Set the Pokemon AI handler."""
        self.pokemon_ai_handler = handler

    def set_ai_player(self, player_id: str):
        """Mark a player as AI-controlled."""
        self.ai_players.add(player_id)

    def _is_ai_player(self, player_id: str) -> bool:
        """Check if player is AI-controlled."""
        return player_id in self.ai_players

    async def _run_ai_turn(self) -> list[Event]:
        """Execute AI turn using the configured handler."""
        if not self.pokemon_ai_handler:
            return []

        game = getattr(self.state, '_game', None)
        if not game:
            if hasattr(self, 'pipeline') and hasattr(self.pipeline, 'game'):
                game = self.pipeline.game

        if not game:
            return []

        return await self.pokemon_ai_handler.take_turn(
            self.pkm_turn_state.active_player_id,
            self.state,
            game
        )

    # ---- MTG compatibility ----

    async def _run_beginning_phase(self) -> list[Event]:
        return []

    async def _run_combat_phase(self) -> list[Event]:
        return []

    async def _run_ending_phase(self) -> list[Event]:
        return []

    @property
    def turn_number(self) -> int:
        return self.pkm_turn_state.turn_number

    @property
    def active_player(self) -> Optional[str]:
        return self.pkm_turn_state.active_player_id

    @property
    def phase(self) -> Phase:
        phase_map = {
            PokemonPhase.DRAW: Phase.BEGINNING,
            PokemonPhase.MAIN: Phase.PRECOMBAT_MAIN,
            PokemonPhase.ATTACK: Phase.COMBAT,
            PokemonPhase.CHECKUP: Phase.ENDING,
        }
        return phase_map.get(self.pkm_turn_state.phase, Phase.PRECOMBAT_MAIN)

    @property
    def step(self) -> Step:
        phase_map = {
            PokemonPhase.DRAW: Step.DRAW,
            PokemonPhase.MAIN: Step.MAIN,
            PokemonPhase.ATTACK: Step.DECLARE_ATTACKERS,
            PokemonPhase.CHECKUP: Step.END_STEP,
        }
        return phase_map.get(self.pkm_turn_state.phase, Step.MAIN)
