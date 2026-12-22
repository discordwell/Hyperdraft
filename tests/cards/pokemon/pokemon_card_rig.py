"""A two-seat Pokémon table for card tests, played through the engine's own entry points.

``Table`` is a game as ``Game(mode="pokemon")`` makes it, on game turn 5 with
``me`` to move (``me`` went first), so evolving, Supporters, attacks and Rare
Candy are all allowed. Both seats hold six Prize cards, so a knockout does not
end the game, and neither seat is a bot unless ``bot`` makes it one. Moves go
through ``apply_pokemon_action`` and a person's answers through
``game.submit_choice``.
"""

from __future__ import annotations

from src.ai.pokemon.adapter import PokemonAIAdapter
from src.cards.pokemon.sv_starter import FIRE_ENERGY, SV_STARTER_CARDS
from src.engine.game import Game
from src.engine.pokemon_legal_actions import apply_pokemon_action, legal_pokemon_actions, refusal_reason
from src.engine.types import EventType, ZoneType

ENERGY_FOR = {"R": "Fire Energy", "W": "Water Energy", "G": "Grass Energy", "L": "Lightning Energy",
              "P": "Psychic Energy", "F": "Fighting Energy", "D": "Darkness Energy", "M": "Metal Energy"}


class Table:
    def __init__(self, turn: int = 5):
        self.game = Game(mode="pokemon")
        self.game.state.rng_seed = 1
        self.me = self.game.add_player("Me").id
        self.them = self.game.add_player("Them").id
        self.state = self.game.state
        self.turns = self.game.turn_manager
        ts = self.turns.pkm_turn_state
        ts.game_turn_count = ts.turn_number = turn
        ts.first_player_id = ts.active_player_id = self.me
        self.turns.set_turn_order([self.me, self.them])
        self.state.active_player = self.me
        for pid in (self.me, self.them):
            for _ in range(6):
                self.card(FIRE_ENERGY, ZoneType.PRIZE_CARDS, owner=pid)
            self.state.players[pid].prizes_remaining = 6

    # -- the cards --------------------------------------------------------

    def card(self, card, zone: ZoneType, owner: str | None = None, damage: int = 0):
        """Create ``card`` (a definition or its name) in ``zone``, in play a turn already."""
        card_def = SV_STARTER_CARDS[card] if isinstance(card, str) else card
        obj = self.game.create_object(name=card_def.name, owner_id=owner or self.me, zone=zone,
                                      characteristics=card_def.characteristics, card_def=card_def)
        obj.state.turns_in_play = 1
        obj.state.damage_counters = damage
        return obj

    def attach(self, pokemon, energy, count: int = 1) -> list:
        """Attach ``count`` Energy cards to ``pokemon`` as attach_energy leaves them,
        without spending the turn's attachment."""
        attached = []
        for _ in range(count):
            card = self.card(energy, ZoneType.HAND, owner=pokemon.owner)
            self.zone("hand", pokemon.owner).remove(card.id)
            card.zone = ZoneType.BATTLEFIELD
            pokemon.state.attached_energy.append(card.id)
            attached.append(card)
        return attached

    def power(self, pokemon, attack_index: int) -> list:
        """Attach the Energy ``pokemon``'s attack costs, of the Pokémon's own type."""
        cost = pokemon.card_def.attacks[attack_index]["cost"]
        own = ENERGY_FOR.get(pokemon.card_def.pokemon_type, "Fire Energy")
        return [card for part in cost for card in
                self.attach(pokemon, ENERGY_FOR.get(part["type"], own), part["count"])]

    def zone(self, key: str, owner: str | None = None) -> list[str]:
        return self.state.zones[f"{key}_{owner or self.me}"].objects

    def names(self, key: str, owner: str | None = None) -> list[str]:
        return [self.state.objects[i].name for i in self.zone(key, owner)]

    # -- the moves --------------------------------------------------------

    def act(self, player: str | None = None, **action) -> list:
        ok, reason, events = apply_pokemon_action(self.game, player or self.me, action)
        assert (ok, reason) == (True, ""), action
        return events

    def refusal(self, player: str | None = None, **action) -> str | None:
        return refusal_reason(self.game, player or self.me, action)

    def legal(self, player: str | None = None) -> list[dict]:
        return legal_pokemon_actions(self.game, player or self.me)

    def attack(self, index: int) -> list:
        return self.act(action_type="PKM_ATTACK", attack_index=index, targets=[])

    def play(self, card, kind: str = "PKM_PLAY_ITEM") -> list:
        return self.act(action_type=kind, card_id=card.id)

    def answer(self, selected: list, player: str | None = None) -> list:
        choice = self.state.pending_choice
        ok, reason, events = self.game.submit_choice(choice.id, player or self.me, selected)
        assert (ok, reason) == (True, "")
        return events

    def bot(self, seat: str) -> PokemonAIAdapter:
        bot = PokemonAIAdapter(difficulty="hard")
        self.turns.set_ai_handler(bot)
        self.turns.set_ai_player(seat)
        return bot

    # -- what happened ----------------------------------------------------

    def logged(self, event_type: EventType, **payload) -> list:
        return [e for e in self.state.event_log
                if e.type == event_type and all(e.payload.get(k) == v for k, v in payload.items())]

    def choice_kind(self) -> str | None:
        choice = self.state.pending_choice
        return (choice.callback_data or {}).get("pkm_choice") if choice else None

    def options(self) -> list[str]:
        return [option["id"] for option in self.state.pending_choice.options]


def expected_damage(attacker_def, defender_def, printed: int) -> int:
    """The printed damage after Weakness (x2) and Resistance (-30)."""
    damage = printed
    if defender_def.weakness_type == attacker_def.pokemon_type:
        damage *= 2
    if defender_def.resistance_type == attacker_def.pokemon_type:
        damage += defender_def.resistance_modifier
    return max(0, damage)


def printed_attack(attacker: str, index: int, defender: str) -> tuple[int, int]:
    """``attacker`` uses attack ``index`` against ``defender``: (the damage counters
    it placed on the defender, the printed damage after Weakness and Resistance in counters)."""
    table = Table()
    attacking = table.card(attacker, ZoneType.ACTIVE_SPOT)
    table.power(attacking, index)
    defending = table.card(defender, ZoneType.ACTIVE_SPOT, owner=table.them)
    table.card("Pidgey", ZoneType.BENCH, owner=table.them)  # a knockout does not end the game
    table.attack(index)
    placed = sum(e.payload["count"] for e in table.logged(EventType.PKM_PLACE_DAMAGE_COUNTERS, pokemon_id=defending.id))
    printed = attacking.card_def.attacks[index]["damage"]
    return placed, expected_damage(attacking.card_def, defending.card_def, printed) // 10
