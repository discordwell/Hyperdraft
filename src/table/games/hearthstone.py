"""Hearthstone on the table: nine classes, and a hearth that burns cards into mana."""
from __future__ import annotations

import re
from typing import Any

from src.ai.core.port import Action
from src.ai.hearthstone import registry
from src.ai.hearthstone.port import HAND, PORT, SEATS, Hearth
from src.engine.hearthstone_core import (BOARD_MAX, CARDS, FIRE, HEARTH_MAX, KEYWORDS, LIFE, MINION, WEAPON, Card, Def,
                                         Game, Minion, words)
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from

_PART = re.compile(r"\b(Ember|Glow|Trap): ")


def picture(d: Def) -> str:
    return f"/api/pic/card/beyond/{d.art}.png"


def printed(d: Def, bonus: int = 0) -> dict[str, Any]:
    """A card's words, taken apart: what it does in play, when burned, as a stone, and as a trap."""
    out = {"text": "", "ember": None, "glow": None, "trap": None}
    parts = _PART.split(words(d, bonus))
    out["text"] = parts[0].strip()
    for name, text in zip(parts[1::2], parts[2::2]):
        text = text.strip()
        if name == "Glow" and text == "The same.":
            text = out["text"]
        out[name.lower()] = text
    return out


class Hearthstone(TableGame):
    id, name, port, hand = "hearthstone", "Hearthstone", PORT, HAND

    def decks(self) -> list[Deck]:
        return [Deck(cls, cls, CARDS[f"hero_{cls}"].text, picture(CARDS[f"hero_{cls}"])) for cls in registry.CLASSES]

    def first_match(self) -> tuple[str, str]:
        return "Paladin", "Warrior"

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    # ── the board ────────────────────────────────────────────────────────────
    def board(self, game: Hearth, seat: str) -> dict[str, Any]:
        g, me = game.core, SEATS.index(seat)
        cards: dict[str, Any] = {}

        def show(id: int, d: Def, **more: Any) -> str:
            cards[str(id)] = {"name": d.name, "kind": d.kind, "class": d.cls, "cost": d.cost, "art": picture(d),
                              "tribe": d.tribe, **printed(d, more.pop("bonus", 0)), **more}
            return str(id)

        def side(i: int) -> dict[str, Any]:
            s, own = g.sides[i], i == me
            bonus = g.spell_damage(i)
            hero, power = CARDS[f"hero_{s.cls}"], CARDS[s.cls]

            def card(c: Card, **more: Any) -> str:
                d = c.d
                size = d.size(g, i) if d.size else (d.atk + c.atk, d.hp + c.hp)
                body = {"attack": size[0], "health": size[1]} if d.kind in (MINION, WEAPON) else {}
                return show(c.id, d, bonus=bonus, printed_cost=d.cost, **body, **more)

            def held(c: Card) -> str:
                id = card(c)
                cards[id]["cost"] = g.cost(i, c)
                return id

            def stone(x: Any) -> str:
                if x.down and not own:
                    return str(x.card.id)
                id = card(x.card)
                cards[id]["cost"] = _taken_back(g, i, x.card)
                return id

            def unit(m: Minion) -> str:
                d = CARDS[m.key]
                why = g.ready(i, m)
                return show(m.id, d, bonus=bonus, attack=g.attack_of(i, m), health=m.hp, max_health=m.top,
                            printed_attack=d.atk, printed_health=d.hp, hurt=m.hp < m.top,
                            keywords=[k for k, bit in KEYWORDS.items() if m.kw & bit], frozen=bool(m.frozen),
                            can_attack=why is None and i == g.active and bool(g.prey(i, m)), new=m.sick, token=d.token)

            weapon = None
            if s.weapon is not None:
                weapon = card(s.weapon)
                cards[weapon].update(attack=s.blade[0], health=s.blade[1])
            return {
                "seat": SEATS[i], "class": s.cls,
                "hero": show(s.hero_id, hero, attack=g.hero_attack(i) if i == g.active else s.hero_atk, health=s.life,
                             max_health=LIFE, frozen=bool(s.hero_frozen),
                             can_attack=i == g.active and g.hero_ready(i) is None),
                "power": show(s.power_id, power, bonus=0, power_cost=g.power_cost(i),
                              options=[o.text for o in power.options]),
                "power_used": s.power_used, "life": s.life, "armor": s.armor,
                "mana": s.mana, "mana_next_turn": FIRE + len(s.hearth) - min(s.dim, len(s.hearth)),
                "stones": len(s.hearth), "stones_max": HEARTH_MAX,
                "hearth": [stone(x) for x in s.hearth], "face_down": [str(x.card.id) for x in s.hearth if x.down],
                "tended": s.tended, "burns_left": (not s.tended) + s.free_burns,
                "dim_now": s.dimmed, "dim_next": s.dim, "melted": s.melted, "spell_damage": bonus,
                "weapon": weapon,
                "hand": [held(c) for c in s.hand if own or c.seen], "hand_size": len(s.hand),
                "deck": len(s.deck), "next_empty_draw": s.tired + 1,
                "minions": [unit(m) for m in s.board], "minions_max": BOARD_MAX,
                "graveyard": [card(c) for c in s.grave], "played_this_turn": s.played,
            }

        asked = None
        if g.ask is not None:
            asked = {"by": "you" if g.ask.seat == me else "foe", "from": CARDS[g.ask.source].name}
            if g.ask.seat == me:
                asked.update(what=g.ask.what, skip=g.ask.skip or None, at=[str(i) for i in g.ask.at],
                             cards=[str(c.id) if str(c.id) in cards else show(c.id, c.d) for c in g.ask.cards])
        you, foe = side(me), side(1 - me)
        return {"turn": g.turn, "active": "you" if g.active == me else "foe", "phase": g.phase, "ask": asked,
                "put_back": [str(i) for i in g.tossed] if g.active == me else [],
                "you": you, "foe": foe, "cards": cards}

    # ── what happened inside a move ──────────────────────────────────────────
    def beats(self, before: Hearth, after: Hearth, action: Action, seat: str) -> list[dict[str, Any]]:
        """The core's own record of the move, without what ``seat`` cannot see."""
        me, out = SEATS.index(seat), []
        for e in after.core.log or []:
            beat = {k: str(v) if k in ("id", "card", "src", "target", "of") and v else v for k, v in e.items()}
            beat["kind"] = beat.pop("what")
            if "seat" in beat:
                beat["who"] = "you" if beat.pop("seat") == me else "foe"
            hidden = e["what"] == "draw" and e["seat"] != me or e["what"] == "burn" and e.get("down") and e["seat"] != me
            if hidden:
                beat.pop("card", None)
            out.append(beat)
        return out

    # ── the position in words ────────────────────────────────────────────────
    def tell(self, game: Hearth, seat: str) -> str:
        g, me = game.core, SEATS.index(seat)

        def body(i: int, m: Minion) -> str:
            d = CARDS[m.key]
            more = [k for k, bit in KEYWORDS.items() if m.kw & bit] + (["frozen"] if m.frozen else [])
            if i == g.active and g.ready(i, m) is None and g.prey(i, m):
                more.append("can attack")
            text = words(d, g.spell_damage(i))
            return f"{d.name} {g.attack_of(i, m)}/{m.hp}" + (f" [{', '.join(more)}]" if more else "") + \
                (f" ({text})" if text else "")

        def side(i: int) -> list[str]:
            s, own = g.sides[i], i == me
            who = "You" if own else "They"
            burning = ["a face-down trap" if x.down and not own else x.card.d.name + (
                " (face down)" if x.down else "" if x.card.d.is_trap else f" ({_taken_back(g, i, x.card)} mana if taken back)")
                       for x in s.hearth]
            line = (f"{who}: {s.cls}, {s.life} life" + (f" and {s.armor} Armor" if s.armor else "")
                    + (f", {s.mana} mana left" if i == g.active else f", {FIRE + len(s.hearth)} mana a turn")
                    + (f", {s.dim} stones dim next turn" if s.dim else "") + f", {len(s.hand)} cards in hand, {len(s.deck)} in the deck"
                    + (f", weapon {s.weapon.d.name} {s.blade[0]}/{s.blade[1]}" if s.weapon else ""))
            return [line, f"  Hearth: {', '.join(burning) or 'cold'}",
                    "  In play: " + ("; ".join(body(i, m) for m in s.board) or "nothing")]

        out = [f"Turn {g.turn}, {'your' if g.active == me else 'their'} move." if g.phase == "main" else
               "Choose which cards to put back." if g.phase == "mulligan" else "The match is over."]
        out += side(me) + side(1 - me)
        s = g.sides[me]
        out.append("Your hand: " + ("; ".join(
            f"{c.d.name}" + (f" ({g.cost(me, c)} mana" if not c.d.is_trap else " (burn it to set it")
            + (f", {c.d.atk + c.atk}/{c.d.hp + c.hp}" if c.d.kind in (MINION, WEAPON) and not c.d.size else "")
            + f"): {words(c.d, g.spell_damage(me))}" for c in s.hand) or "empty"))
        power = CARDS[s.cls]
        out.append(f"Your hero power: {power.name} ({g.power_cost(me)} mana): {power.text}"
                   + (" Used this turn." if s.power_used else ""))
        if g.active == me and g.phase == "main":
            out.append("You may still burn a card or take one back this turn." if not s.tended else
                       "You may burn another card this turn." if s.free_burns else "Your hearth has been tended this turn.")
        if g.ask is not None and g.ask.seat == me:
            out.append(f"{CARDS[g.ask.source].name} asks: {g.ask.what}")
        return "\n".join(out)


def _taken_back(g: Game, seat: int, card: Card) -> int:
    """What a stone's card would cost in its owner's hand now."""
    look = g.clone()
    look.take_back(seat, card.id)
    return look.cost(seat, next((c for c in look.sides[seat].hand if c.id == card.id), card))


GAME = Hearthstone()
