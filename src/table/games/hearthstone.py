"""Hearthstone on the table: the nine classes."""
from __future__ import annotations

from typing import Any

from src.ai.core.port import Action
from src.ai.hearthstone import registry
from src.ai.hearthstone.port import PORT, keywords, minions, secrets, served
from src.engine.hearthstone_cost import effective_cost
from src.engine.queries import get_power, get_toughness
from src.engine.types import CardType
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from


class Hearthstone(TableGame):
    id, name, port = "hearthstone", "Hearthstone", PORT

    def decks(self) -> list[Deck]:
        return [Deck(key, key) for key, deck in served().items() if deck.variant == "vanilla"]

    def first_match(self) -> tuple[str, str]:
        return "Paladin", "Warrior"

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup, PORT.start)

    def heard(self, game: Any, action: Action) -> str:
        card = game.state.objects.get(action.source)
        if action.kind == "play_card" and card is not None and CardType.SECRET in card.characteristics.types:
            return "Play a Secret"
        return action.label

    def board(self, game: Any, seat: str) -> dict[str, Any]:
        state = game.state
        cards: dict[str, Any] = {}

        def face(obj: Any, **more: Any) -> str:
            card = obj.characteristics
            cards[obj.id] = {"name": obj.name, "text": getattr(obj.card_def, "text", "") or "",
                             "attack": card.power, "health": card.toughness, **more}
            return obj.id

        def side(pid: str) -> dict[str, Any]:
            p, own = state.players[pid], pid == seat
            hand = state.zones[f"hand_{pid}"].objects
            hero, power = state.objects.get(p.hero_id), state.objects.get(p.hero_power_id)
            return {"id": pid, "hero": face(hero) if hero else None, "power": face(power) if power else None,
                    "power_used": bool(p.hero_power_used), "life": p.life, "armor": p.armor,
                    "mana": p.mana_crystals_available, "crystals": p.mana_crystals,
                    "weapon": [p.weapon_attack, p.weapon_durability] if p.weapon_attack else None,
                    "hand": [face(state.objects[c], cost=effective_cost(state.objects[c], pid, state)) for c in hand] if own else [],
                    "hand_size": len(hand), "library": len(state.zones[f"library_{pid}"].objects),
                    "secrets": [face(o) for o in secrets(game, pid)] if own else len(secrets(game, pid)),
                    "minions": [face(m, attack=get_power(m, state), damage=m.state.damage,
                                     health=(get_toughness(m, state) or 0) - m.state.damage, keywords=keywords(m, state),
                                     sick=bool(m.state.summoning_sickness), frozen=bool(m.state.frozen))
                                for m in minions(game) if m.controller == pid],
                    "graveyard": [face(state.objects[c]) for c in state.zones[f"graveyard_{pid}"].objects
                                  if c in state.objects]}

        foe = next(pid for pid in state.players if pid != seat)
        return {"turn": state.turn_number, "active": "you" if state.active_player == seat else "foe",
                "you": side(seat), "foe": side(foe), "cards": cards}


GAME = Hearthstone()
