"""Minecraft on the table: two bases facing each other down three lanes, day and night, and you in the middle of it."""
from __future__ import annotations

import random
import re
import time
from typing import Any, Optional

from src.ai.core.port import Action
from src.ai.minecraft import registry
from src.ai.minecraft.bot import Bot, answered
from src.ai.minecraft.port import PORT, ROW, SEATS, MinecraftGame, act_id, materials
from src.cards.minecraft.world import DECKS, KEYWORDS
from src.engine import minecraft_core as C
from src.table import telling
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.sides import across


# Each to whoever plays it, and to whoever plays against it.
NAMES = {
    "builder": ("Builder", "Put up walls and torches, and strong golems behind them. Your buildings bring you cards, iron and health every turn.",
                "They put up walls and torches, and strong golems behind them. Their buildings bring them cards, iron and health every turn."),
    "miner": ("Miner", "Dig down to the diamonds and fight yourself: with a Diamond Sword you strike for 6 every turn.",
              "They dig down to the diamonds and fight themselves: with a Diamond Sword they strike for 6 every turn."),
    "raider": ("Raider", "Send monsters down all three lanes every turn. At night they also appear inside a base that has no light.",
               "They send monsters down all three lanes every turn. At night some also appear inside your base, where it has no light."),
    "compleated": ("Compleated Dominion", "Put oil on the other player: at 8 oil they have lost, however much health they have. Destroy their mobs meanwhile.",
                   "They put oil on you: at 8 oil you have lost, however much health you have. Meanwhile they destroy your mobs."),
    "horrors": ("Box of Horrors", "Put out their torches. Many of your monsters are better in the dark, and some steal cards and materials.",
                "They put out your torches. Many of their monsters are better in the dark, and some steal your cards and materials."),
}


def _named(amounts: tuple) -> dict[str, int]:
    return {name: n for name, n in zip(C.MATERIALS, amounts) if n}


def _tonight(w: C.World, seat: int) -> Optional[dict[str, Any]]:
    """The dearest monster of this hand that is paid for, or that one more dig pays for, and where to dig: the tutorial speaks of it."""
    s = w.seats[seat]
    monsters = sorted((c for c in s.hand if w.card(c).kind == C.MONSTER), key=lambda c: -sum(w.card(c).cost))
    for c in monsters:
        if C.affords(s, w.card(c).cost):
            return {"card": c, "paid": True, "dig": None, "where": None}
    if not s.acted:
        for c in monsters:
            for lane, name in enumerate(C.LANES):
                if not s.mined[lane] and all(have + more >= price for have, more, price in zip(s.mats, C.digs(w, seat, lane)[0], w.card(c).cost)):
                    return {"card": c, "paid": False, "dig": f"ground{lane}", "where": f"in the {name}"}
    return None


def full_text(spec: C.Card) -> str:
    """What a card says with its keywords spelled out, for a reader without the icons."""
    words = [f"{name}: {says}" for key, (name, says) in KEYWORDS.items() if key in spec.keys and key != "bed"]
    return " ".join([*words, spec.text] if spec.text else words)


class Minecraft(TableGame):
    id, name, port = "minecraft", "Minecraft", PORT
    passing = {"World.log": None}

    def decks(self) -> list[Deck]:
        return [Deck(key, name, line, across=across) for key in DECKS for name, line, across in [NAMES[key]]]

    def first_match(self) -> tuple[str, str]:
        return "raider", "compleated"  # 26 of 40 won on Regular, against the Miner 18 (2026-12-24)

    def printed(self) -> dict[str, Any]:
        return C.CARDS

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def heard(self, game: MinecraftGame, action: Action) -> str:
        return PORT.heard(game, action)

    def library(self, game: MinecraftGame, seat: str) -> list[str]:
        w = game.world
        return [w.names[c] for c in w.seats[SEATS.index(seat)].library]

    # ── what a seat sees ────────────────────────────────────────────────────

    def board(self, game: MinecraftGame, seat: str) -> dict[str, Any]:
        w, me = game.world, SEATS.index(seat)
        cards: dict[str, Any] = {}

        def face(cid: str, owner: int, spec: Optional[C.Card] = None, lies: bool = False, **more: Any) -> str:
            """A card in a hand, worn, to be crafted, or one that ``lies`` in a grave. A weapon says what it deals, or would, in its owner's hands."""
            spec = spec or w.card(cid)
            cards[cid] = told = {"name": spec.name, "kind": spec.kind, "cost": _named(spec.cost), **_numbers(spec), **_words(spec, owner == me), **more}
            if spec.slot == C.WEAPON and not lies:
                told |= {k: re.sub(r"(?<= strike deals )\d+", str(C.dealt(w, owner, spec)), told[k]) for k in ("says", "text", "across") if k in told}
            return cid

        def piece(p: C.Piece) -> str:
            """A card in the world, with its numbers as they are now."""
            spec, lit = p.card, C.piece_lit(w, p)
            told = {"name": spec.name, "kind": spec.kind, "side": "you" if p.owner == me else "foe", "health": p.hp, "max_health": p.top,
                    "lit": lit, **_words(spec, p.owner == me)}
            if spec.mob:
                told |= {"attack": C.power(w, p), "printed_attack": spec.atk, "tired": p.tired, "came_this_turn": p.fresh, "stepped": p.moved,
                         "frozen": p.frozen, "guards": p.lane is not None and not p.tired and not C.hidden(w, p), "hidden": C.hidden(w, p),
                         "inside": p.inside, "mines": _named(spec.work) if "worker" in spec.keys else None,
                         "lane": C.LANES[p.lane] if p.lane is not None else None}
            if p.sq is not None:
                told |= {"square": p.sq, "row": ROW[p.sq // 3], "column": C.LANES[p.sq % 3]}
            if p.inside:
                told["beside"] = C.beside(w, p)  # what it can strike from there, whether it still can this turn or not
            cards[p.id] = told
            return p.id

        def side(i: int) -> dict[str, Any]:
            s, own = w.seats[i], i == me
            rest, awake = C.bed(w, i), C.sleepless(w, i)
            hand = [face(c, i) for c in s.hand if own or c in s.shown]
            told = {"id": SEATS[i], "health": max(0, s.hp), "max_health": C.HEALTH, "oil": s.oil, "oil_limit": C.OIL,
                    "materials": dict(zip(C.MATERIALS, s.mats)), "hand": hand, "hand_size": len(s.hand), "library": len(s.library),
                    "graveyard": [face(c, i, lies=True) for c in s.grave],
                    "gear": {slot: face(c, i) if c else None for slot, c in zip(C.SLOTS, s.gear)},
                    "strike": C.fist(w, i), "armor": C.armor(w, i), "acted": s.acted,
                    "stands": "home" if s.out is None else C.LANES[s.out], "bed": rest.id if rest else None,
                    # Who is spoken of a second time is told by its square: an id here would be a second place where it lies, and the first one
                    # found counts (`zonesOf` on the page). A Wall that was to fall had no skull over it for that (2026-12-24).
                    "kept_awake_by": awake.sq if awake else None,  # while it stands there the Bed wakes nobody
                    "open": s.out is not None and "you" in C.lane_targets(w, 1 - i, s.out),  # out there, and guarded by nobody
                    "meets": {how: [next((p.sq for p in C.column(w, 1 - i, n, how == "climbs")), None) for n in range(3)]
                              for how in ("walks", "climbs")},  # what a strike of this side at the other base meets first, by lane; None: the player
                    "base": [{"piece": piece(w.pieces[p]) if p else None, "lit": C.square_lit(w, i, q)} for q, p in enumerate(w.grid[i])]}
            if own:
                told["tonight"] = _tonight(w, i)
                told["crafts"] = {name: _named(C.recipe_cost(w, i, name)) for name in C.RECIPES}
                for name, made in C.MADE.items():  # what is crafted has a face like any card
                    face(name, i, C.card(made), cost=told["crafts"][name], **({"health": C.card(made).hp + C.forged(w, i)} if name == "wall" else {}))
            return told

        def ground(i: int, lane: int) -> dict[str, Any]:
            s = w.seats[i]
            depth, (now, then) = s.depth[lane], C.digs(w, i, lane)
            by = [m for m in C.mobs(w, i, lane) if not m.fresh and not m.tired and C.can_work(w, m)]
            return {"idle": w.me == i and s.acted and not s.mined[lane] and not by,  # on this side's own turn: nobody is left who can mine it now
                    "depth": depth, "gives": _named(now), "gives_deeper": _named(then) if depth < C.DEEPEST else None,
                    "mined": s.mined[lane], "mobs": [piece(m) for m in C.mobs(w, i, lane)]}

        dark, first = C.night(w), w.turn
        while C.night_at(w, first) == dark:
            first += 1
        return {
            "turn": w.turn // 2 + 1, "active": "you" if w.me == me else "foe",
            "clock": {"now": "night" if dark else "day", "next": "day" if dark else "night", "turns_until_next": first - w.turn,
                      "coming": ["night" if C.night_at(w, w.turn + n) else "day" for n in range(8)],
                      "fog": w.turn < w.fog, "fog_lifts_in": max(0, w.fog - w.turn), "blood_moon": C.blood(w),
                      "rush": w.rush == w.turn},  # the one turn in which monsters of whoever played the Blood Moon act as they come
            "lanes": [{"name": name, "lit": C.lane_lit(w, n), "torch": w.torch[n], "room": C.LANE_ROOM,
                       "you": ground(me, n), "foe": ground(1 - me, n)} for n, name in enumerate(C.LANES)],
            "you": side(me), "foe": side(1 - me),
            "asked": {"seat": "you" if w.ask.seat == me else "foe", "by": w.names[w.ask.source],
                      "options": [o for o in w.ask.options if o[:2] == "sq" or o in cards]} if w.ask else None,
            "cards": cards,
        }

    def tell(self, board: dict[str, Any]) -> str:
        return _told(board)

    # ── what happened inside a move ─────────────────────────────────────────

    def beats(self, before: MinecraftGame, after: MinecraftGame, action: Action, seat: str) -> list[dict[str, Any]]:
        """The core's log of the move, sides and squares as ``seat`` sees them."""
        me = SEATS.index(seat)
        mover = C.to_move(before.world)

        def seen(place: Any) -> Any:
            if isinstance(place, str) and place[:2] in ("sq", "fo") and mover != me:
                return ("foe" if place.startswith("sq") else "sq") + place[-1]
            return place

        out = []
        for event in after.world.log or ():
            told = {k: v for k, v in event.items() if k not in ("seat", "to", "place", "option")}
            if "seat" in event:
                told["side"] = "you" if event["seat"] == me else "foe"
            for k in ("to", "place", "option"):
                if k in event:
                    told[k] = seen(event[k])
            if "mats" in told:
                told["mats"] = _named(tuple(told["mats"]))
            out.append(told)
        return out

    # ── what an AI at the table asks of our search ──────────────────────────

    def play_out(self, game: MinecraftGame, seat: str, seed: int) -> float:
        return answered(game.world, SEATS.index(seat))

    def lines(self, game: MinecraftGame, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        found = Bot(seat, "hard", random.Random(seed)).lines(game.world, seconds, time.monotonic)
        out = []
        for line in found:
            world, moves = MinecraftGame(game.world.copy()), []
            for act in line:
                d = PORT.decision(world)
                move = next(a for a in PORT.legal(world, d) if a.id == act_id(act))
                moves.append(move)
                if move.chance or not PORT.apply(world, move).ok:
                    break
            out.append(tuple(moves))
        return out


# On a card of theirs "the other player", "the player" and "enemy" mean whoever reads it; and what the rule of `across` leaves to be written by hand.
_YOU = (
    (r"\bthe other player's (?=events)", "your "), (r"\bthe other player's", "yours"), (r"\bthe other player has\b", "you have"),
    (r"\bthe other player (get|take|draw)s\b", r"you \1"), (r"\bthe other base\b", "your base"),
    (r"\bthe player\b", "you"), (r"\ban enemy (mob or building|mob|block)\b", r"a \1 of yours"), (r"\benemy mob\b", "mob of yours"),
    (r"\blit for you\b", "lit for them"),  # the folk of a Beacon
    (r"^dig\b", "they dig"), (r"^mine\b", "they mine"),
)


def words_across(spec: C.Card) -> str:
    """A card's words as the other side reads them (``src/table/sides.py``), "" where they are the same. A Bed says what it is for."""
    said = spec.text or ("bed" in spec.keys and KEYWORDS["bed"][1]) or ""
    turned = across(said) or said
    for was, now in _YOU:
        turned = re.sub(was, now, turned, flags=re.I)
    turned = re.sub(r"(?:^|(?<=\. ))[a-z]", lambda m: m[0].upper(), turned)
    return "" if turned == said else turned


def _words(spec: C.Card, mine: bool = True) -> dict[str, Any]:
    """``says`` is the card's own words, ``text`` the same with its keywords spelled out, ``across`` on a card of theirs what it
    says to whoever reads it from the other side. ``comes``: where a mob comes into play, "light", "dark" or "light or dark"."""
    said = {"keywords": [name for key, (name, _) in KEYWORDS.items() if key in spec.keys], "says": spec.text, "text": full_text(spec)}
    if not mine and (turned := words_across(spec)):
        said["across"] = turned
    return said | {"comes": "light or dark" if "both" in spec.keys else "light" if spec.kind == C.FOLK else "dark"} if spec.mob else said


def _numbers(spec: C.Card) -> dict[str, Any]:
    if spec.mob:
        return {"attack": spec.atk, "health": spec.hp} | ({"mines": _named(spec.work)} if "worker" in spec.keys else {})
    if spec.kind in (C.BLOCK, C.BUILDING):
        return {"health": spec.hp}
    return {"slot": spec.slot} if spec.kind == C.GEAR else {}


# ── the board in words ──────────────────────────────────────────────────────

def _mats(amounts: Any) -> str:
    if not isinstance(amounts, dict):
        return "?"
    return ", ".join(f"{telling.value(n)} {k}" for k, n in amounts.items() if n) or "nothing"


def _told(board: dict[str, Any]) -> str:
    cards, val = board["cards"], telling.value

    def one(cid: Any, where: bool = False) -> str:
        c = cards.get(cid) if isinstance(cid, str) else None
        if not isinstance(c, dict) or c.get("unsure"):
            return "?"
        said = f"[{telling.short(cid)}] {val(c['name'])}"
        if c.get("side") is None:  # in a hand
            numbers = f" {val(c['attack'])}/{val(c['health'])}" if "attack" in c else f" {val(c['health'])} health" if "health" in c else ""
            return f"{said} ({val(c['kind'])}{numbers}, costs {_mats(c['cost'])})"
        said += f" {val(c['attack'])}/{val(c['health'])}" if "attack" in c else f" {val(c['health'])} health"
        marks = [w for k, w in (("tired", "tired"), ("came_this_turn", "came this turn"), ("frozen", "frozen"), ("hidden", "cannot be aimed at"))
                 if c.get(k) is True]
        if where:
            marks.insert(0, f"{val(c['row'])} {val(c['column'])} square")
        return said + (f" ({', '.join(marks)})" if marks else "")

    clock = board["clock"]
    out = [f"Turn {val(board['turn'])}, {val(clock['now'])}: {val(clock['next'])} in {val(clock['turns_until_next'])} turns"
           + (f", fog: nothing is lit, lifts in {val(clock['fog_lifts_in'])} turns" if clock["fog"] is True else "")]
    for lane in board["lanes"]:
        out.append(f"The {lane['name']}: {'lit' if lane['lit'] is True else 'dark' if lane['lit'] is False else '?'}"
                   + (", a torch in it" if lane["torch"] is True else ""))
        for who, word in (("you", "yours"), ("foe", "theirs")):
            g = lane[who]
            mobs = "; ".join(one(m) for m in g["mobs"]) if isinstance(g["mobs"], list) else "?"
            out.append(f" {word}: {mobs or 'no mobs'}. The ground gives {_mats(g['gives'])}" + (" (mined this turn)" if g["mined"] is True else ""))
    for who, word in (("you", "You"), ("foe", "They")):
        s = board[who]
        gear = [one(g) for g in s["gear"].values() if g]
        out.append(f"{word}: {val(s['health'])} health,"
                   f" {'no Bed' if not s['bed'] else 'a Bed, which wakes nobody now' if s['kept_awake_by'] is not None else 'a Bed to wake in'}, oil {val(s['oil'])} of {s['oil_limit']},"
                   f" own strike {val(s['strike'])}, armor {val(s['armor'])}{', ' + '; '.join(gear) if gear else ''}."
                   f" {'Has acted' if s['acted'] is True else 'May act'}, stands {'at ' if s['stands'] == 'home' else 'in the '}{val(s['stands'])}{', guarded by nobody' if s['open'] is True else ''}."
                   f" Materials: {_mats(s['materials'])}. Deck {val(s['library'])}.")
        held = [q["piece"] for q in s["base"] if q["piece"]]
        out.append(f" base: {'; '.join(one(p, True) for p in held) or 'empty'}")
        dark = [f"{ROW[n // 3]} {C.LANES[n % 3]}" for n, q in enumerate(s["base"]) if q["lit"] is False and not q["piece"]]
        if dark:
            out.append(f" dark empty squares: {', '.join(dark)}")
        hand = s["hand"] if isinstance(s["hand"], list) else []
        if who == "you":
            out.append(f" hand: {'; '.join(one(c) for c in hand) or 'empty'}")
        else:
            out.append(f" hand: {val(s['hand_size'])} cards" + (f", seen: {'; '.join(one(c) for c in hand)}" if hand else ""))
        if isinstance(s["graveyard"], list) and s["graveyard"]:
            out.append(f" gone: {', '.join(val(cards[c]['name']) if isinstance(c, str) and c in cards else '?' for c in s['graveyard'])}")
    return "\n".join(out)


GAME = Minecraft()
