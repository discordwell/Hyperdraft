"""Nine Fires on the table (its id stays ``hearthstone``, which it grew out of): nine classes, and a hearth that burns cards into mana."""
from __future__ import annotations

import random
import re
import time
from typing import Any, Sequence

from src.ai.core.port import Action
from src.ai.hearthstone import registry
from src.ai.hearthstone.judge import judge
from src.ai.hearthstone.master import carried_on, keeps, tried, turns
from src.ai.hearthstone.port import HAND, PORT, SEATS, Hearth, redeal
from src.engine.hearthstone_core import (BOARD_MAX, CARDS, DRAWS, FIRE, HEARTH_MAX, KEYWORDS, LIFE, MINION, WEAPON, Card, Def,
                                         Game, Minion, words)
from src.table import telling
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from

LINES, WIDTH, NODES = 8, 14, 1600  # turns weighed for a visiting AI, and how widely they are looked for
AHEAD = 4  # turns of either side a line is played on before the judge says who stands better
_PART = re.compile(r"\b(Ember|Glow|Trap): ")


def picture(d: Def) -> str:
    return f"/api/pic/card/beyond/{d.art}.png"


def printed(d: Def, bonus: int = 0) -> dict[str, Any]:
    """A card's words, whole and taken apart: what it does in play, when burned, as a stone, and as a trap."""
    text = words(d, bonus)
    parts = _PART.split(text)
    out = {"text": text, "in_play": parts[0].strip(), "ember": None, "glow": None, "trap": None}
    for name, text in zip(parts[1::2], parts[2::2]):
        text = text.strip()
        if name == "Glow" and text == "The same.":
            text = out["in_play"]
        out[name.lower()] = text
    return out


class Hearthstone(TableGame):
    # owner 2026-12-22, on its name: "Nine Fires is a good name."
    id, name, port, hand = "hearthstone", "Nine Fires", PORT, HAND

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
                "power_used": s.power_used, "life": max(0, s.life), "armor": s.armor,
                "mana": s.mana, "mana_next_turn": FIRE + len(s.hearth) - min(s.dim, len(s.hearth)),
                "stones": len(s.hearth), "stones_max": HEARTH_MAX,
                "hearth": [stone(x) for x in s.hearth], "face_down": [str(x.card.id) for x in s.hearth if x.down],
                "tended": s.tended, "burns_left": (not s.tended) + s.free_burns,
                "dim_now": s.dimmed, "dim_next": s.dim, "melted": s.melted, "spell_damage": bonus,
                "weapon": weapon,
                "hand": [held(c) for c in s.hand if own or c.seen], "hand_size": len(s.hand),
                "deck": len(s.deck), "next_empty_draw": s.tired + 1,
                "next_turn_draw_hurts": sum(range(s.tired + 1, s.tired + 1 + max(0, DRAWS - len(s.deck)))),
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
        # A card's place is the first one it is named in, so what only points at cards comes after the sides.
        return {"turn": (g.turn + 1) // 2, "active": "you" if g.active == me else "foe", "phase": g.phase,
                "you": you, "foe": foe, "ask": asked,
                "put_back": [str(i) for i in g.tossed] if g.active == me else [], "cards": cards}

    # ── what happened inside a move ──────────────────────────────────────────
    def beats(self, before: Hearth, after: Hearth, action: Action, seat: str) -> list[dict[str, Any]]:
        """What the move set off beyond itself: a trap that sprang, what other cards then did, a draw from an empty deck.
        What the move does by itself is seen on the board after it."""
        g, me, out = after.core, SEATS.index(seat), []
        own = {action.source, *action.targets, None}

        def by(e: dict[str, Any]) -> str:
            return "you" if e["seat"] == me else "foe"

        for e in g.log or []:
            what, src = e["what"], str(e["src"]) if e.get("src") else None
            if what == "trap":
                card = next(s.card for s in g.sides[e["seat"]].hearth if s.card.id == e["card"])
                out.append({"kind": "trap", "source": str(e["card"]), "targets": [], "words": card.d.name,
                            "by": by(e), "says": f"springs the trap {card.d.name}"})
            elif what == "tired":
                out.append({"kind": "tired", "source": None, "targets": [str(g.sides[e["seat"]].hero_id)],
                            "words": f"No cards left: -{e['n']}", "good": False,
                            "by": by(e), "says": f"has no card left to draw: \u2212{e['n']}"})
            elif what == "full" and e["seat"] == me:
                out.append({"kind": "full", "source": None, "targets": [str(g.sides[me].hero_id)], "words": "Hand is full",
                            "good": False, "by": "you", "says": "has a full hand, and the card is lost"})
            elif what == "hit" and src not in own and str(e["id"]) != action.source:
                last = out[-1] if out else None
                if last and last["kind"] == "hit" and last["source"] == src and last["words"] == f"-{e['n']}" \
                        and str(e["id"]) not in last["targets"]:
                    last["targets"].append(str(e["id"]))
                else:
                    out.append({"kind": "hit", "source": src, "targets": [str(e["id"])], "words": f"-{e['n']}", "good": False})
        return out[:12]

    # ── for an AI in a seat ──────────────────────────────────────────────────
    def heard(self, game: Hearth, action: Action) -> str:
        return PORT.words(game, action)

    def library(self, game: Hearth, seat: str) -> list[str]:
        return [c.d.name for c in game.core.sides[SEATS.index(seat)].deck]

    def unseen(self, game: Hearth, seat: str, foe: str) -> dict[str, Any]:
        s = game.core.sides[SEATS.index(foe)]
        held = [c for c in s.hand if not c.seen]
        return {"cards": sorted(c.d.name for c in [*s.deck, *held, *(x.card for x in s.hearth if x.down)]), "held": len(held)}

    def play_out(self, game: Hearth, seat: str, seed: int) -> float:
        return carried_on(game.core, SEATS.index(seat), judge(), AHEAD)

    def try_line(self, game: Hearth, seat: str, line: Sequence[Action], seed: int) -> float:
        moves = [m for a in line for m in HAND.moves(a)]
        return tried(game.core, SEATS.index(seat), tuple(moves), judge(), AHEAD, seed)

    def lines(self, game: Hearth, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        until, me, out = time.monotonic() + seconds, SEATS.index(seat), []
        dealt = game.copied()
        redeal(dealt.core, me, random.Random(seed))
        found = keeps(game.core, me) if game.core.phase == "mulligan" else turns(
            dealt.core, me, judge(), LINES, WIDTH, NODES, lambda: time.monotonic() >= until)
        for moves in found:
            world, line = dealt.copied(), []  # the deal they were found in: another may have no such move
            for move in moves:
                line.append(HAND.action(world, move))
                world.core.do(move)
            out.append(tuple(line))
        return out

    def tell(self, board: dict[str, Any]) -> str:
        cards, say = board["cards"], telling.value
        ids = lambda zone: zone if isinstance(zone, list) else []

        def name(id: Any) -> str:
            return say(cards[id].get("name", "?")) if isinstance(id, str) and id in cards else "?"

        def body(id: Any) -> str:
            c = cards.get(id) if isinstance(id, str) else None
            if c is None:
                return "?"
            marks = [say(k) for k in ids(c.get("keywords"))] + [w for w in ("frozen",) if c.get(w) is True]
            marks += ["can attack"] if c.get("can_attack") is True else []
            return f"{name(id)} {say(c.get('attack', '?'))}/{say(c.get('health', '?'))}" + (f" ({', '.join(marks)})" if marks else "")

        def stone(id: Any, down: list) -> str:
            if id in down:
                return "a trap, face down" if id not in cards else f"{name(id)} (face down)"
            return f"{name(id)} (costs {say(cards[id]['cost'])} taken back)" if isinstance(id, str) and id in cards else "?"

        def side(who: str, s: dict[str, Any]) -> list[str]:
            weapon = f", weapon {body(s['weapon'])}" if isinstance(s.get("weapon"), str) else ""
            dim = f", {say(s['dim_next'])} stones dim next turn" if s.get("dim_next") else ""
            power = cards.get(s["power"], {})
            return [f"{who}: {s['class']}, life {say(s['life'])}, Armor {say(s['armor'])}{weapon}, mana left {say(s['mana'])}, "
                    f"mana next turn {say(s['mana_next_turn'])}{dim}, hand {say(s['hand_size'])}, deck {say(s['deck'])}",
                    f"  Hearth ({say(s['stones'])} of {s['stones_max']}): "
                    + (", ".join(stone(i, ids(s.get("face_down"))) for i in ids(s.get("hearth"))) or "empty"),
                    "  In play: " + ("; ".join(body(i) for i in ids(s.get("minions"))) or "nothing"),
                    f"  Power: {say(power.get('name', '?'))}, {say(power.get('power_cost', '?'))} mana: {say(power.get('text', ''))}"
                    + (" (used)" if s.get("power_used") is True else "")]

        def held(id: Any) -> str:
            c = cards.get(id) if isinstance(id, str) else None
            if c is None:
                return "?"
            size = f", {say(c['attack'])}/{say(c['health'])}" if "attack" in c else ""
            return f"{name(id)} (" + ("burn it to set it)" if c.get("trap") else f"{say(c['cost'])} mana{size})")

        you, foe, ask = board["you"], board["foe"], board.get("ask")
        head = {"mulligan": "Choose what to put back.", "over": "The match is over."}.get(
            board.get("phase"), f"{'Your' if board.get('active') == 'you' else 'Their'} turn {say(board['turn'])}.")
        if board.get("phase") == "main" and board.get("active") == "you":
            head += f" Cards you may still burn: {say(you['burns_left'])}." + ("" if you.get("tended") else " Or take one stone back.")
        out = [head, *side("You", you), "  Hand: " + ("; ".join(held(i) for i in ids(you.get("hand"))) or "empty"), *side("They", foe)]
        if ids(foe.get("hand")):
            out.append("  You know they hold: " + ", ".join(name(i) for i in ids(foe["hand"])))
        if isinstance(ask, dict) and ask.get("by") == "you":
            out.append(f"{say(ask.get('from'))} asks: {say(ask.get('what'))}")
        return "\n".join(out)


def _taken_back(g: Game, seat: int, card: Card) -> int:
    """What a stone's card would cost in its owner's hand now."""
    look = g.clone()
    look.take_back(seat, card.id)
    return look.cost(seat, next((c for c in look.sides[seat].hand if c.id == card.id), card))


GAME = Hearthstone()
