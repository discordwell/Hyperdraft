"""Nine Fires on the table (its id stays ``hearthstone``, which it grew out of): nine classes, and a hearth that burns cards into mana."""
from __future__ import annotations

import random
import re
import time
from functools import lru_cache
from heapq import heapify, heappop, heappush
from itertools import combinations
from typing import Any, Optional, Sequence

from src.ai.core.port import Action, Result
from src.ai.hearthstone import registry
from src.ai.hearthstone.judge import GUIDE, judge
from src.ai.hearthstone.bot import MORE, carried_on, keeps, slain, standing, tried, turns
from src.ai.hearthstone.port import HAND, PORT, SEATS, Hearth, hidden, may_be, redeal, traps_of
from src.ai.hearthstone.win import Eyes, _twin, _unknown, look, veiled
from src.engine.hearthstone_core import (BOARD_MAX, CARDS, CHARGE, DRAWS, END, HAND_MAX, HEARTH_MAX, KEYWORDS, LATE_FIRE, LIFE, MINION, POISON, SHIELD, SPELL,
                                         STEALTH, TAUNT, WEAPON, WINDFURY, Card, Def, Game, Minion, Move, Option, boosted, words)
from src.table import telling
from src.table.dearest import Bounds
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.road import Way

LINES, WIDTH, NODES = 8, 14, 1600  # turns weighed for a visiting AI, and how widely they are looked for
SURE = 12000  # positions looked at for a win this turn, and for what a turn leaves the other side to win by
AHEAD = 4  # turns of either side a line is played on before the judge says who stands better
BLOW = 16  # with more life than this above what stands ready against it, a hero fell in the next turn 1 time in 200
LOOKS, ENOUGH = 160, 40  # positions looked at for the most that what stands there can deal to a hero, and how many that bring no more
# What a card answers to that no attack brings about, or says of itself for others to ask.
#: At the door those stand first that forgive somebody new: of 48 matches against Hard newcomers won 22, 20, 19, 16, 14, 10, 4 and 4 (the Hunter was not among them, and
#: stands in the middle). Between the bots they are even (2026-12-29).
FORGIVING = ("Rogue", "Warlock", "Warrior", "Shaman", "Mage", "Hunter", "Paladin", "Druid", "Priest")
SILENT = frozenset({"price", "tax", "burns", "embers", "bright", "still", "freezes", "taken", "burned", "dimmed", "melted"})
REPLY = 3000  # positions looked at for the other side's win after one of the best lines
#: What one copy adds to the chance of winning, measured (``scripts/table/road_learn.py``).
THROWS_STONES = "last_fire"  # the stones it melts are its blow, and are seen to go into the hero one after another
# Cards whose words count something, or ask whether something is so: what the rules make of them now (``_comes_to``) stands on them.
# Each says where it is seen: the enemy hero's loss, armor won, minions brought, or what the card itself has become.
COUNTS = {"aimed_shot": "hurt", "red_cut": "hurt", "shield_rush": "hurt", "last_fire": "hurt", "iron_wall": "armor", "loose_the_hounds": "board",
          "strike_force": "board", "ember_blade": "blade", "lone_shadow": "body"}
# What a card makes of the stone or card that is chosen for it, where that is not what the chosen one costs afterwards: the damage it deals,
# what your own hero loses, the Armor or the Attack it brings, or how often its Ember happens (``_does``).
MAKES = {"pour": "damage", "feed_the_fire": "damage", "blood_rite": "hurts", "smelt": "armor", "anvil_brute": "attack", "echo": "ember", "star_charts": "ember"}
MADE = {"damage": "{n} damage", "hurts": "{n} damage to your hero", "cost": "costs {n}", "body": "{attack}/{health}"}
AGAIN = {"star_charts": 1}  # how often more than any other time
_PART = re.compile(r"\b(Ember|Glow|Trap): ")


def picture(d: Def) -> str:
    return f"/api/pic/{d.art}.webp" if d.art.startswith("fires/") else f"/api/pic/card/beyond/{d.art}.png"  # the later ones lie beside the board's own code


def printed(d: Def, bonus: int = 0, across: bool = False) -> dict[str, Any]:
    """A card's words, whole and taken apart: what it does in play, when burned, as a stone, and as a trap; as they are printed,
    or as the other side reads them (``across``)."""
    text = words(d, bonus, across)
    parts = _PART.split(text)
    out = {"text": text, "in_play": parts[0].strip(), "ember": None, "glow": None, "trap": None}
    for name, text in zip(parts[1::2], parts[2::2]):
        text = text.strip()
        if text == "The same.":
            text = out["in_play"]
        out[name.lower()] = text
    return out


def turned(d: Def, bonus: int = 0) -> dict[str, Any]:
    """What a card of the other side's brings besides its printed words: the same with "you" for whoever reads them
    (``kit/sides.ts``), whole and what it does when burned. Nothing where they do not differ."""
    said = printed(d, bonus, across=True)
    return {"across": said["text"], "ember_across": said["ember"]} if d.across else {}


class Fires(Way):
    """Any card of any class goes into any deck, twice at most."""

    takes = 3

    def list_of(self, deck: str) -> Sequence[str]:
        return registry.deck_of(deck).cards

    def most(self, card: str) -> int:
        d = CARDS.get(card)
        return 2 if d and not d.token and d.kind in (MINION, SPELL, WEAPON) else 0

    def face(self, card: str) -> dict[str, Any]:
        d = CARDS[card]
        body = {"attack": d.atk, "health": d.hp, "printed_attack": d.atk, "printed_health": d.hp} if d.kind in (MINION, WEAPON) else {}
        return {"name": d.name, "kind": d.kind, "class": d.cls, "cost": d.cost, "printed_cost": d.cost, "art": picture(d), "tribe": d.tribe,
                **printed(d), **body, **({"ways": [_way(d, o, 0, d.atk, d.hp) for o in d.options]} if d.options else {})}



def _way(d: Def, o: Option, bonus: int, atk: int, hp: int) -> dict[str, Any]:
    """What stands there once ``d`` is played, or used, this way: the minion it brings, or ``d`` itself with what the way gives it."""
    text = boosted(o.text, bonus)
    if o.calls:
        d = CARDS[o.calls]
        atk, hp, text = d.atk, d.hp, words(d)
    more_atk, more_hp, kw = o.gives
    body = {"attack": atk + more_atk, "health": hp + more_hp, "printed_attack": d.atk, "printed_health": d.hp,
            "keywords": [k for k, bit in KEYWORDS.items() if (d.kw | kw) & bit]} if d.kind == MINION else {}
    return {"name": d.name, "kind": d.kind, "art": picture(d), "text": text, **body}


#: When the turn that cost a lost match is named, class by class (docs/cards/hearthstone.md has the count). A class that is not here is never told of one.
DEAREST = {"Druid": Bounds(), "Hunter": Bounds(), "Mage": Bounds(), "Paladin": Bounds(), "Priest": Bounds(), "Rogue": Bounds(), "Shaman": Bounds(), "Warlock": Bounds(), "Warrior": Bounds()}


class Hearthstone(TableGame):
    # owner 2026-12-22, on its name: "Nine Fires is a good name."
    id, name, port, hand = "hearthstone", "Nine Fires", PORT, HAND
    looks = 8  # of three deals all agreed one time in nine on what one card in three decides
    passing = {"Game.log": None}
    way = Fires()
    dearest = DEAREST

    def decks(self) -> list[Deck]:
        return [Deck(cls, cls, hero.text, across=hero.across, art=picture(hero)) for cls in FORGIVING for hero in [CARDS[f"hero_{cls}"]]]

    def first_match(self) -> tuple[str, str]:
        return "Warrior", "Rogue"  # of 40 with Regular on both sides 26 are won, and in 2 one's side is swept by round 4; Paladin against Druid: in 40 of 60 (2026-12-24)

    def printed(self) -> dict[str, Any]:
        return CARDS

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    # ── the board ────────────────────────────────────────────────────────────
    def board(self, game: Hearth, seat: str) -> dict[str, Any]:
        g, me = game.core, SEATS.index(seat)
        cards: dict[str, Any] = {}
        played, came = _came_to(g)

        # Cold Moon, printed with 1, read "They deal 2 damage" and did 2, while Cloud Reader lay in their hearth: a player waited for 3 (2026-12-29). So it is said that it is counted in.
        raises: dict[int, str] = {}

        def raised(bonus: int) -> str:
            return f"{bonus} more from {raises.get(bonus) or 'your cards'}"

        def show(id: int, d: Def, mine: bool = True, bonus: int = 0, **more: Any) -> str:
            cards[str(id)] = {"name": d.name, "kind": d.kind, "class": d.cls, "cost": d.cost, "art": picture(d), "tribe": d.tribe,
                              **printed(d, bonus), **({} if mine else turned(d, bonus)), **({"raised": raised(bonus)} if bonus and "{" in d.text else {}), **more}
            return str(id)

        def side(i: int) -> dict[str, Any]:
            s, own = g.sides[i], i == me
            bonus = g.spell_damage(i)
            by = [d.name for d in (*(CARDS[m.key] for m in s.board if CARDS[m.key].spell_damage), *(x.card.d for x in s.hearth if not x.down and "spell_damage" in (x.card.d.glow or {})))]
            raises[bonus] = " and ".join(dict.fromkeys(by))
            hero, power = CARDS[f"hero_{s.cls}"], CARDS[s.cls]

            def ways(d: Def, atk: int = 0, hp: int = 0) -> dict[str, Any]:
                return {"ways": [_way(d, o, bonus, atk, hp) for o in d.options]} if own and d.options else {}

            def card(c: Card, **more: Any) -> str:
                d = c.d
                size = d.size(g, i) if d.size else (d.atk + c.atk, d.hp + c.hp)
                body = {"attack": size[0], "health": size[1]} if d.kind in (MINION, WEAPON) else {}
                if body and not d.size:
                    body.update(printed_attack=d.atk, printed_health=d.hp)
                return show(c.id, d, own, bonus, printed_cost=d.cost, **body, **({"aim": d.aim} if own and d.aim in ("own", "foe") else {}), **ways(d, *size), **more)

            def counted(c: Card, id: str) -> str:
                if c.key in COUNTS and (now := _comes_to(g, i, c)) is not None:
                    if isinstance(now, tuple):
                        cards[id].update(attack=now[0], health=now[1])
                        now = f"{now[0]} Attack" if c.d.kind == WEAPON else f"{now[0]}/{now[1]}"
                    cards[id]["now"] = now
                return id

            def held(c: Card) -> str:
                id = card(c)
                cards[id]["cost"] = g.cost(i, c)
                if own and (does := _chosen_for(g, i, c)):
                    cards[id]["does"] = does
                if own and (lost := _no_room(g, i, c)):
                    cards[id]["no_room"] = lost
                return because(counted(c, id), _cheaper(g, i, c), [(c.atk, c.hp, "on it")])

            def because(id: str, costs: list[tuple[int, str]], body: list[tuple[int, int, str]]) -> str:
                if why := _why(costs, body):
                    cards[id]["why"] = why
                return id

            def stone(x: Any) -> str:
                if hidden(x) and not own:
                    return str(x.card.id)
                id = card(x.card)
                cards[id]["cost"] = _taken_back(g, i, x.card)
                if own and (does := _chosen_for(g, i, x.card)):
                    cards[id]["does"] = does
                return counted(x.card, id)

            def spent(c: Card) -> str:
                id = card(c)
                if c.id == played:
                    cards[id]["now"] = came
                return id

            def unit(m: Minion) -> str:
                d = CARDS[m.key]
                why = g.ready(i, m)
                return because(show(m.id, d, own, bonus, attack=g.attack_of(i, m), health=max(0, m.hp), max_health=m.top,
                            **({} if d.size else {"printed_attack": d.atk, "printed_health": d.hp}), hurt=m.hp < m.top,
                            keywords=[k for k, bit in KEYWORDS.items() if m.kw & bit], frozen=bool(m.frozen),
                            can_attack=why is None and i == g.active and bool(g.prey(i, m)), new=m.sick, token=d.token),
                            [], _stronger(g, i, m))

            weapon = None
            if s.weapon is not None:
                weapon = card(s.weapon)
                cards[weapon].update(attack=s.blade[0], health=s.blade[1])
                because(weapon, [], [(s.blade[0] - s.weapon.d.atk, 0, "on it")])
            strikers = _strikers(g, i, me)
            threat = _most(strikers, i) if strikers else 0
            called = lambda id: next((x.card.d.name for x in g.sides[1 - i].hearth if str(x.card.id) == id), None)  # by name: a number would say that the stone lies here
            fire, by, both, burned = _fire(strikers, i, threat) if own and strikers else (0, None, False, None)
            short = max(0, DRAWS - len(s.deck))  # cards its next turn draws that the deck has not: its oldest stones, then blood
            return {
                "seat": SEATS[i], "class": s.cls,
                "hero": show(s.hero_id, hero, own, attack=g.hero_attack(i) if i == g.active else s.hero_atk, health=s.life,
                             max_health=LIFE, armor=s.armor, frozen=bool(s.hero_frozen),
                             can_attack=i == g.active and g.hero_ready(i) is None),
                "power": show(s.power_id, power, own, power_cost=g.power_cost(i), **ways(power)),
                "power_used": s.power_used, "life": s.life, "armor": s.armor, "threat": threat,
                "threat_by_power": _by_power(strikers, i) if strikers else 0,
                **({"threat_from_their_hearth": fire, "threat_from_their_hearth_by": called(by), "threat_from_their_hearth_with_power": both, "threat_from_their_hearth_burned": called(burned)} if own else {}),
                "damage_this_turn": s.hurt,
                "mana": s.mana, "mana_next_turn": g.mana_next(i), "late_fire": LATE_FIRE if i != g.first and g.turn <= 2 else 0,
                "stones": len(s.hearth), "stones_max": HEARTH_MAX,
                "hearth": [stone(x) for x in s.hearth], "face_down": [str(x.card.id) for x in s.hearth if x.down],
                "tended": not g.may_take(i), "burns_left": g.burns_left(i),
                "dim_now": s.dimmed, "dim_next": s.dim, "melted": s.melted, "taken_back": s.taken, "spell_damage": bonus,
                "weapon": weapon,
                "hand": [held(c) for c in s.hand if own or c.seen], "hand_size": len(s.hand),
                "deck": len(s.deck), "next_empty_draw": s.tired + 1,
                "next_turn_draw_takes": min(short, len(s.hearth)),
                "next_turn_draw_hurts": sum(range(s.tired + 1, s.tired + 1 + max(0, short - len(s.hearth)))),
                "traps_unseen": [] if own else [{"name": CARDS[k].name, "text": printed(CARDS[k])["trap"],
                                                 "across": printed(CARDS[k], across=True)["trap"], "left": n, "may": [str(x.card.id) for x in s.hearth if may_be(x, k)]}
                                                for k, n in traps_of(s).items()],
                "minions": [unit(m) for m in s.board], "minions_max": BOARD_MAX, "room": BOARD_MAX - len(s.board),
                "graveyard": [spent(c) for c in s.grave], "played_this_turn": s.played,
            }

        asked = None
        if g.ask is not None:
            asked = {"by": "you" if g.ask.seat == me else "foe", "from": CARDS[g.ask.source].name}
            if g.ask.seat == me:
                asked.update(what=g.ask.what, into=g.ask.into or None, skip=g.ask.skip or None, at=[str(i) for i in g.ask.at],
                             cards=[str(c.id) if str(c.id) in cards else show(c.id, c.d) for c in g.ask.cards],
                             does={str(c.id): does for c in g.ask.cards if (does := _does(g, me, g.ask.source, c, Move("pick", c.id))) is not None})
        you, foe = side(me), side(1 - me)
        for id in (asked or {}).get("cards", ()):  # one that lies in their graveyard comes to who chooses it
            cards[id] = {k: v for k, v in cards[id].items() if k not in ("across", "ember_across")}
        # A card's place is the first one it is named in, so what only points at cards comes after the sides. (The tutorial's stood in them for a night: who died had "moved", without
        # breaking and without a word in the list, and white arrows stood on cards that stayed where they were; two players, 2026-12-29.)
        return {"turn": (g.turn + 1) // 2, "active": "you" if g.active == me else "foe", "phase": g.phase,
                "you": you, "foe": foe, "ask": asked,
                "put_back": [str(i) for i in g.tossed] if g.active == me else [], "points": _for_the_tutorial(g, me), "cards": cards,
                **({"answers": list(game.answers)} if game.answers else {})}

    def seen_better(self, own: dict[str, Any], better: dict[str, Any]) -> bool:
        """In life with Armor, in what stands, in cards in hand or in the mana of the next turn, each against theirs, or it wins. Of 142 turns that newcomers lost by, 15 ended
        no better in any of these ("Burn Stone Breaker, play Forge Maiden" against "Burn Hearth Keeper, play Ashborn Falconer"; 29 December 2026)."""
        def counts(board: dict[str, Any], who: str) -> tuple[int, ...]:
            side = board[who]
            return side["life"] + side["armor"], sum(board["cards"][m]["attack"] + board["cards"][m]["health"] for m in side["minions"]), side["hand_size"], side["mana_next_turn"]

        ahead = lambda board: [mine - theirs for mine, theirs in zip(counts(board, "you"), counts(board, "foe"))]
        return better["foe"]["life"] <= 0 or any(b > o for b, o in zip(ahead(better), ahead(own)))

    # ── a move looked at before it is made ───────────────────────────────────
    def foresee(self, game: Hearth, action: Action, seat: str) -> tuple[Result, bool]:
        """The move as it goes when none of the enemy's hidden traps springs; ``board()["answers"]`` says which could, and
        what each would do."""
        foe = game.core.sides[1 - SEATS.index(seat)]
        down = {s.id for s in foe.hearth if hidden(s)}
        game.answers = ()
        if not down or action.kind == "end":
            return self.hand.apply(game, action), True
        answers = self._answers(game, action, seat)
        # Face up nothing springs; whatever is still there afterwards is as hidden as it was.
        foe.hearth = [s._replace(down=False) if s.id in down else s for s in foe.hearth]
        made = self.hand.apply(game, action)
        foe.hearth = [s._replace(down=True) if s.id in down else s for s in foe.hearth]
        game.answers = answers
        return made, not answers

    @staticmethod
    def _answers(game: Hearth, action: Action, seat: str) -> tuple[dict[str, Any], ...]:
        """What the enemy's hidden stones may be that would spring at this move, one of each, with how many are unseen and
        what it does to the one that moves: "dies", "back" to the hand, or the damage it takes; and to the hero."""
        me = SEATS.index(seat)
        foe, moves = game.core.sides[1 - me], HAND.moves(action)
        left = traps_of(foe)

        def after(key: Optional[str], lies: int = 0) -> Game:
            g = game.core.clone()
            stones = g.sides[1 - me].hearth
            for i, s in enumerate(stones):
                if hidden(s):
                    stones[i] = s._replace(card=s.card._replace(key=key)) if key and s.card.id == lies else s._replace(down=False)
            g.log = []
            for move in moves:
                g.do(move)
            return g

        calm, out = after(None), []
        mover = int(action.source or 0)
        for key in left:
            lies = next(s.card.id for s in foe.hearth if may_be(s, key))
            g = after(key, lies)
            if not any(e["what"] == "trap" and e["card"] == lies for e in g.log or []):
                continue
            (_, was), (_, now) = calm.minion(mover), g.minion(mover)
            does: Any = None
            if any(c.id == mover for s in g.sides for c in s.hand):  # also one that would have died of its blow
                does = "back" if was is None or was.from_deck else "dies"  # one that is no card of a deck is gone
            elif now is None and not g.is_hero(mover):
                does = "dies"
            elif was is not None and now is not None and now.hp < was.hp:
                does = was.hp - now.hp
            d = CARDS[key]
            out.append({"name": d.name, "art": picture(d), "text": words(d), "left": left[key], "does": does,
                        "hero": max(0, calm.sides[me].life - g.sides[me].life)})
        return tuple(out)

    # ── what happened inside a move ──────────────────────────────────────────
    def beats(self, before: Hearth, after: Hearth, action: Action, seat: str) -> list[dict[str, Any]]:
        """What the move set off beyond itself, each with the board as it stood then: a trap that sprang, what other cards
        then did, a draw from an empty deck. Where there is any, what the move did by itself comes first, in a beat of its own
        that the step's own line tells (``says`` is null); a move that sets nothing off is seen on the board after it."""
        log, me, out = after.core.log or [], SEATS.index(seat), []
        shown = self.board(before, seat)  # what the beats so far have shown
        mover, own = action.source, {action.source, None}  # who was only aimed at strikes for reasons of its own
        blow, told = -1, -1  # the last entry of the blow itself; up to where everything is shown
        thrown = self._thrown(before, log, action)

        def name(g: Game, id: int) -> str:
            who, m = g.minion(id)
            if m is not None:
                return CARDS[m.key].name
            return ("your" if g.owner(id) == me else "their") + " hero" if g.is_hero(id) else "a card"

        def show(kind: str, at: int, **beat: Any) -> None:
            nonlocal shown, told
            now = self.board(Hearth(log[at]["at"]), seat)
            out.append({"kind": kind, "source": None, "targets": [], "set": _changed(shown, now), **beat})
            shown, told = now, at

        def first(at: int) -> None:
            """What the move did by itself before entry ``at``, if that has not been shown."""
            if action.kind == "attack":
                if told < blow < at and not any(b["kind"] == "attack" for b in out):
                    show("attack", blow, source=mover, targets=list(action.targets), says=None)
            elif not out and at > 0:
                lands = any(e["what"] == "lands" and str(e["id"]) == mover for e in log[:at])
                rises = lands and any(str(x.card.id) == mover for x in before.core.sides[me].hearth)  # out of the fire takes longer
                show("lands" if lands else "does", at - 1, source=mover, down=True, says=None, **({"lasts": 1.25} if rises else {}))

        for i, e in enumerate(log):
            what, src = e["what"], str(e["src"]) if e.get("src") else None
            by = "you" if e.get("seat", me) == me else "foe"
            if what in ("hit", "shield"):
                pair = {src, str(e["id"])}
                if action.kind == "attack" and pair == {mover, *action.targets}:
                    blow = i
                elif src not in own:
                    first(i)
                    says = f"{name(e['at'], e['id'])} " + (f"\u2212{e['n']}" if what == "hit" else "keeps its Shield up")
                    last = out[-1] if out else None
                    if last and last["kind"] == "hit" and last["source"] == src and str(e["id"]) not in last["targets"]:
                        was, now = last["was"], self.board(Hearth(e["at"]), seat)
                        last.update(targets=[*last["targets"], str(e["id"])], says=f"{last['says']}, {says}", set=_changed(was, now))
                        shown, told = now, i
                    else:
                        was, card = shown, shown["cards"].get(src or "", {}).get("name")
                        show("hit", i, source=src, targets=[str(e["id"])], says=f"{card}: {says}" if card else says)
                        out[-1]["was"] = was
            elif i in thrown:
                hero = thrown[i][0]
                all_ = next((x["n"] for x in log if x["what"] == "hit" and x["id"] == hero), 0) if i == max(thrown) else 0  # the list said that The Last Fire was played, and not what it did
                show("stone", i, source=str(e["card"]), into=str(hero), of=len(thrown), says=f"{len(thrown)} stone{'s' if len(thrown) > 1 else ''}: {name(e['at'], hero)} \u2212{all_}" if all_ else None, down=True, lasts=0.62)
                self._landed(shown, out[-1]["set"], "you" if e["at"].owner(hero) == me else "foe", thrown[i][1])
            elif what == "trap":
                first(i)
                show("trap", i, source=str(e["card"]), by=by, lasts=2.4, says=f"springs the trap {next(c.d.name for s in e['at'].sides[e['seat']].hearth if (c := s.card).id == e['card'])}")
            elif what == "copy" and e["of"] and i:
                first(i)
                show("copy", i, source=str(e["id"]), says=f"{name(log[i - 1]['at'], e['id'])} is now a copy of {name(e['at'], e['of'])}")
            elif what == "freeze" and str(e["id"]) not in action.targets:
                # Whom nobody has aimed at: The Moon Queen froze Mother of the Pack, and the list had no word of it.
                first(i)
                show("freeze", i, targets=[str(e["id"])], says=f"{name(e['at'], e['id'])} freezes", lasts=0.5)
            elif what == "tired":
                first(i)
                show("tired", min(i + 1, len(log) - 1), targets=[str(e["at"].sides[e["seat"]].hero_id)], words="No cards left",
                     good=False, by=by, says=f"has no card left to draw: \u2212{e['n']}")
            elif what == "burn" and (top := next((c for c in before.core.sides[e["seat"]].deck if c.id == e["card"]), None)) is not None:
                # Out of the deck: nobody has chosen it, so it is shown before it is a stone (a player looked for it a turn later, 2026-12-29). But not a trap of theirs.
                first(i)
                if top.d.is_trap and e["seat"] != me:
                    show("burns", i, down=True, by=by, says="burns a card from the deck, face down")
                    continue
                out.append({"kind": "turned", "source": None, "targets": [], "set": {}, "shows": str(top.id), "drawn_from": f"zone:{by}.deck", "glance": True, "lasts": 1.7, "says": None})
                show("burns", i, source=str(top.id), down=True, by=by, says=f"burns {top.d.name} from the deck")
            elif what == "crowd" and not any(b["kind"] == "crowd" for b in out):
                # Sworn Brothers came alone, for five stood there, and not a word said why (a player, 2026-12-29).
                first(i)
                show("crowd", i, targets=[str(e["at"].sides[e["seat"]].hero_id)], words="Side is full", good=False, by=by, says=f"has no room for {CARDS[e['key']].name}")
            elif what == "full" and e["seat"] == me:
                first(i)
                lost = next(c.d.name for c in e["at"].sides[me].grave if c.id == e["card"])
                show("full", i, source=str(e["card"]), shows=str(e["card"]), words="Hand is full", good=False, by="you",
                     says=f"has a full hand: {lost} is lost")
        if out:
            first(len(log))
        for beat in out:
            beat.pop("was", None)
        return out[:16]

    @staticmethod
    def _thrown(before: Hearth, log: list[dict[str, Any]], action: Action) -> dict[int, tuple[int, int]]:
        """The entries of the stones a card throws at a hero: whom, and what those thrown before it have dealt as it goes."""
        g, me = before.core, before.core.active
        if not any(str(c.id) == action.source and c.key == THROWS_STONES for c in (*g.sides[me].hand, *(x.card for x in g.sides[me].hearth))):
            return {}
        end, hit = next(((i, e) for i, e in enumerate(log) if e["what"] == "hit" and str(e.get("src")) == action.source), (0, None))
        stones = [i for i, e in enumerate(log[:end]) if e["what"] == "melt" and e["seat"] == me]
        return {i: (hit["id"], hit["n"] * n // len(stones)) for n, i in enumerate(stones)}

    @staticmethod
    def _landed(shown: dict[str, Any], put: dict[str, Any], who: str, n: int) -> None:
        """So much of a blow has landed on a hero: written into the board as it is shown, and into the beat's ``set``."""
        side = shown[who]
        off = min(side["armor"], n)
        now = {"armor": side["armor"] - off, "life": max(0, side["life"] - n + off), "damage_this_turn": side["damage_this_turn"] + n}
        hero = {**shown["cards"][side["hero"]], "armor": now["armor"], "health": now["life"]}
        shown[who], shown["cards"] = {**side, **now}, {**shown["cards"], side["hero"]: hero}
        put |= {f"{who}.{k}": v for k, v in now.items()} | {f"cards.{side['hero']}": hero}

    # ── for an AI in a seat ──────────────────────────────────────────────────
    def heard(self, game: Hearth, action: Action) -> str:
        return PORT.words(game, action)

    def library(self, game: Hearth, seat: str) -> list[str]:
        return [c.d.name for c in game.core.sides[SEATS.index(seat)].deck]

    def unseen(self, game: Hearth, seat: str, foe: str) -> dict[str, Any]:
        s = game.core.sides[SEATS.index(foe)]
        held = [c for c in s.hand if not c.seen]
        return {"cards": sorted(c.d.name for c in [*s.deck, *held, *(x.card for x in s.hearth if hidden(x))]), "held": len(held)}

    def play_out(self, game: Hearth, seat: str, seed: int) -> float:
        return carried_on(game.core, SEATS.index(seat), judge(GUIDE), AHEAD)

    def try_line(self, game: Hearth, seat: str, line: Sequence[Action], seed: int) -> float:
        moves = [m for a in line for m in HAND.moves(a)]
        return tried(game.core, SEATS.index(seat), tuple(moves), judge(GUIDE), AHEAD, seed)

    def glance(self, game: Hearth, seat: str) -> float:
        """A long turn has many ways to go: with other matches beside it, the best line was tried fewer than a hundred times in one
        turn of seven, and its chance known to five points or worse."""
        return 2.0 if game.core.phase == "main" else 1.0

    def at_risk(self, game: Hearth, seat: str) -> bool:
        g, me = game.core, SEATS.index(seat)
        return (strikers := _strikers(g, me, me)) is not None and g.sides[me].life + g.sides[me].armor <= _most(strikers, me) + BLOW

    def refuted(self, game: Hearth, seat: str, line: Sequence[Action], seed: int) -> Optional[bool]:
        """Whether the other side kills right after ``line``, in a deal where playing on did not see it."""
        return slain(game.core, SEATS.index(seat), tuple(m for a in line for m in HAND.moves(a)), judge(GUIDE), REPLY, seed)

    def sure(self, game: Hearth, seat: str, seconds: float, seed: int) -> tuple[Action, ...]:
        until = time.monotonic() + seconds
        if game.core.phase != "main" or game.core.seat != SEATS.index(seat):
            return ()
        won = Eyes(game.core, lambda: time.monotonic() >= until).winning(SURE)
        return self._said(self._dealt(game, seat, seed), won) if won else ()

    def lines(self, game: Hearth, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        now, me = time.monotonic(), SEATS.index(seat)
        dealt = self._dealt(game, seat, seed)
        if game.core.phase == "mulligan":
            return [self._said(dealt, moves) for moves in keeps(game.core, me)]
        found = turns(dealt.core, me, judge(GUIDE), MORE * LINES, WIDTH, NODES, lambda: time.monotonic() >= now + seconds / 2)
        eyes = Eyes(game.core, lambda: time.monotonic() >= now + seconds)
        return [self._said(dealt, moves) for moves in standing(eyes, found, LINES, SURE) or found[:LINES]]

    @staticmethod
    def _dealt(game: Hearth, seat: str, seed: int) -> Hearth:
        dealt = game.copied()
        redeal(dealt.core, SEATS.index(seat), random.Random(seed))
        return dealt

    @staticmethod
    def _said(dealt: Hearth, moves: Sequence[Move]) -> tuple[Action, ...]:
        """The moves in words, up to the first that turns something up in this deal: in another the next may not be there."""
        world, line = dealt.copied(), []
        for move in moves:
            line.append(HAND.action(world, move))
            world.core.blind = False
            world.core.do(move)
            if world.core.blind:
                break
        return tuple(line)

    def at_end(self, game: Hearth, seat: str) -> dict[str, Any]:
        """The traps that never sprang show what they were."""
        end = game.copied()
        end.core.log = game.core.log  # the card that won still says what it came to
        for side in end.core.sides:
            side.hearth = [x._replace(card=x.card._replace(seen=True)) if x.down else x for x in side.hearth]
        return self.board(end, seat)

    def tell(self, board: dict[str, Any]) -> str:
        cards, say = board["cards"], telling.value
        ids = lambda zone: zone if isinstance(zone, list) else []

        def name(id: Any) -> str:
            return say(cards[id].get("name", "?")) if isinstance(id, str) and id in cards else "?"

        def counts(c: dict[str, Any]) -> str:
            return f", comes to {say(c['now'])} now" if "now" in c else ""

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
            return f"{name(id)} (costs {say(cards[id]['cost'])} taken back{counts(cards[id])})" if isinstance(id, str) and id in cards else "?"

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
            return f"{name(id)} (" + ("burn it to set it)" if c.get("trap") else f"{say(c['cost'])} mana{size}{counts(c)})")

        you, foe, ask = board["you"], board["foe"], board.get("ask")
        head = {"mulligan": "Choose what to swap for other cards.", "over": "The match is over."}.get(
            board.get("phase"), f"{'Your' if board.get('active') == 'you' else 'Their'} turn {say(board['turn'])}.")
        if board.get("phase") == "main" and board.get("active") == "you":
            head += f" Cards you may still burn: {say(you['burns_left'])}." + (" Or take one stone back." if you.get("stones") and not you.get("tended") else "")
        out = [head, *side("You", you), "  Hand: " + ("; ".join(held(i) for i in ids(you.get("hand"))) or "empty"), *side("They", foe)]
        for who, s, by in (("you", you, "They"), ("their hero", foe, "You")):
            if isinstance(s.get("threat"), int) and s["threat"] > 0:
                when = "still this turn" if (board.get("active") == "you") == (s is foe) else "next turn"
                out.append(f"  {by} can deal {s['threat']} to {who} {when} with what is in play{' and the hero power' if s.get('threat_by_power') else ''}.")
        if isinstance(fire := you.get("threat_from_their_hearth"), int) and fire > 0:
            out.append(f"  They can deal {you['threat'] + fire} to you with {' and '.join(x for x in (you['threat_from_their_hearth_by'], you['threat_from_their_hearth_burned']) if x)}, taken back from their hearth{', and the hero power' if you.get('threat_from_their_hearth_with_power') else ''}.")
        if board.get("answers"):
            does = {None: "does not touch it", "dies": "kills it", "back": "sends it back to the hand"}
            out.append("This is how it goes if no hidden trap springs. It could be: " + "; ".join(
                f"{a['name']} ({a['left']} unseen), which " + (does[a["does"]] if a["does"] in does else f"deals {a['does']} to it")
                + (f" and {a['hero']} to your hero" if a["hero"] else "") for a in board["answers"]) + ".")
        if ids(foe.get("hand")):
            out.append("  You know they hold: " + ", ".join(name(i) for i in ids(foe["hand"])))
        if isinstance(ask, dict) and ask.get("by") == "you":
            does = "; ".join(f"{name(id)}: {MADE[d['as']].format(**d)}" for id, d in (ask.get("does") or {}).items() if d["as"] in MADE)
            out.append(f"{say(ask.get('from'))} asks: {say(ask.get('what'))}" + (f" {does}." if does else ""))
        return "\n".join(out)


def _strikers(g: Game, seat: int, eyes: int) -> Optional[Game]:
    """The turn in which the other side can next strike at this hero, the one that is on or its next one, as ``eyes`` see it; None
    if there is none. Only what is sure counts: no card nobody has seen, and no trap on this side to save the hero."""
    if g.phase != "main":
        return None
    w, _ = veiled(g, eyes)
    w.ask, w.later = None, ()
    own = w.sides[seat]
    own.hearth = [x._replace(down=False) for x in own.hearth]
    if any(m.hp <= 0 for s in w.sides for m in s.board):  # a blow is shown with whoever it kills still there
        w.settle()
    if w.active == seat and not w.over:
        w.do(END)
    return None if w.over else w


def _most(w: Game, seat: int) -> int:
    """The most this hero loses in the turn that is on to what stands there against it, a weapon and the hero power, on top of what it has
    lost by now: they attack whom they like in whatever order, and what answers to that (Mercy Turned, a Mother of the Pack) and to
    the turn's end does so by the rules."""
    return _hardest(w, seat)[0]


def _by_power(w: Game, seat: int) -> int:
    """So much of ``_most`` is there only with the hero power."""
    most, with_it = _hardest(w, seat)
    if not with_it:
        return 0
    w = w.clone()
    w.sides[1 - seat].power_used = True
    return most - _hardest(w, seat)[0]


def _hardest(w: Game, seat: int) -> tuple[int, bool]:
    key = (look(w), w.sides[0].cls, w.sides[1].cls, seat, w.over)
    if key not in _MOST:
        if len(_MOST) > 4000:
            _MOST.clear()
        _MOST[key] = _played_out(w, seat)
    return _MOST[key]


_MOST: dict[tuple, tuple[int, bool]] = {}


def _played_out(w: Game, seat: int) -> tuple[int, bool]:
    """The most, and whether the hero power was used for it."""
    foe, had = 1 - seat, w.sides[seat]
    if w.over or w.ask is not None:
        return _blows(w, seat), False
    ends = any("end" in (d or ()) for s in w.sides for d in (*(CARDS[m.key].on for m in s.board), *(CARDS[x.card.key].glow for x in s.hearth if not x.down)))
    stirs = ends or _stirs(w, foe)

    def lost(n: Game) -> int:
        s = n.sides[seat]
        return s.hurt - had.hurt if n.over else had.life + had.armor - s.life - s.armor

    best, late, found, met = (0, False), 0, 0, {look(w)}
    starts = [w] if stirs else _powered(w, seat)  # where nothing answers, the power comes first or not at all
    waits = [(-lost(n) - _blows(n, seat), i, n) for i, n in enumerate(starts)]  # of two as good, the one that is farther on
    heapify(waits)
    while waits and late < LOOKS and late - found < ENOUGH:
        hope, _, g = heappop(waits)
        if not stirs and best[0] >= -hope:
            break  # nothing answers, so it can be no more than this
        if g.ask is None:
            n = g
            if ends and not g.over:
                n = g.clone()
                n.fire("end", foe)
                n.settle()
            # Whoever has not struck when the hero falls would have.
            most = lost(n) + (_blows(g, seat) if n.over and n.sides[seat].life <= 0 else 0)
            if most > best[0]:
                best, found = (most, g.sides[foe].power_used and not w.sides[foe].power_used), late
        for move in () if g.over else _strikes(g, foe, stirs):
            n = _surely(g, move)
            if n is None or (seen := look(n)) in met:
                continue
            met.add(seen)
            late += 1
            heappush(waits, (-lost(n) - _blows(n, seat), -late, n))
    return best


def _stirs(g: Game, foe: int) -> bool:
    """Whether anything of ``foe``'s answers to what an attack or a hero power does, or one of its own has to fall before the power has a
    place for whom it calls; else their blows are all there is to add up."""
    s = g.sides[foe]
    waits = len(s.board) >= BOARD_MAX and not s.power_used and s.mana >= g.power_cost(foe) and g.power_refusal(foe) is not None
    return waits or any(d.dies is not None or not SILENT.issuperset(d.on or ())
               for d in (*(CARDS[k] for m in s.board for k in (m.key, *m.extra)), *([s.weapon.d] if s.weapon is not None else [])))


def _strikes(g: Game, foe: int, stirs: bool) -> list[Move]:
    """The attacks, the hero power and the answers ``foe`` may give now, one of several that come to the same; what goes at the hero is
    last, and so gone on with first. A minion that is no wall before him is attacked only where something comes of that."""
    s, hero = g.sides[foe], g.sides[1 - foe].hero_id
    if g.ask is not None:
        alike = {(c.key, c.less) if (c := next((c for c in g.ask.cards if c.id == i), None)) else i: i for i in g.ask.ids}
        return [Move("pick", i) for i in sorted((*alike.values(), *((0,) if g.ask.skip else ())), key=lambda i: i == hero)] if g.ask.seat == foe else []
    twins, out = {m.id: _twin(m) for side in g.sides for m in side.board}, {}
    hooks = [CARDS[k] for m in s.board for k in (m.key, *m.extra)] if stirs else []
    any_of = any(e in (d.on or ()) for d in hooks for e in ("healed", "minion_hurt"))  # who is hurt can be healed, or makes another stronger
    at = lambda prey, free: [t for t in prey if free or t == hero or g.minion(t)[1].kw & TAUNT]
    for m in s.board:
        if g.ready(foe, m) is None:
            own = stirs and any(CARDS[k].dies is not None or "attacked" in (CARDS[k].on or ()) for k in (m.key, *m.extra))
            out |= {(twins[m.id], twins.get(t, t)): Move("attack", m.id, t) for t in at(g.prey(foe, m), any_of or own)}
    if g.hero_ready(foe) is None:
        out |= {(0, twins.get(t, t)): Move("attack", s.hero_id, t) for t in at(g.prey(foe, None), any_of)}
    if stirs and g.power_refusal(foe) is None:
        out |= {(1, m.option, twins.get(m.target, m.target)): m for m in g.powers(foe)}
    return sorted(out.values(), key=lambda m: m.target == hero)


def _powered(w: Game, seat: int) -> list[Game]:
    """``w`` as it is, and after each use of the hero power that could bring this hero down sooner, as far as its mana pays for it."""
    foe, out = 1 - seat, [w]
    if w.over or w.ask is not None or w.power_refusal(foe) is not None:
        return out
    if CARDS[w.sides[foe].cls].aim == "own":  # healing: whoever is hurt
        s = w.sides[foe]
        at = {m.id for m in s.board if m.hp < m.top} | ({s.hero_id} if s.life < LIFE else set())
    else:  # the hero, or who stands before him
        at = {w.sides[seat].hero_id, *(m.id for m in w.sides[seat].board if m.kw & TAUNT)}
    for move in w.powers(foe):
        if (not move.target or move.target in at) and (n := _surely(w, move)) is not None:
            out.append(n)
    return out


def _blows(w: Game, seat: int) -> int:
    """The most that is left for this hero of what can strike at him now: the Taunts before him have to be killed first."""
    foe = 1 - seat
    s, blows = w.sides[foe], []  # one entry a blow: to the hero, to a minion
    for m in s.board:
        if w.ready(foe, m) is None:
            n = w.attack_of(foe, m)
            hero = 0 if m.sick and not m.kw & CHARGE else n
            blows += [(hero, LIFE if m.kw & POISON else n)] * ((2 if m.kw & WINDFURY else 1) - m.swings)
    if w.hero_ready(foe) is None:
        blows.append((w.hero_attack(foe),) * 2)
    walls = [(m.hp, bool(m.kw & SHIELD)) for m in w.sides[seat].board if m.kw & TAUNT and not m.kw & STEALTH and m.hp > 0]
    return _through(tuple(sorted(blows)), tuple(walls))


@lru_cache(4096)
def _through(left: tuple[tuple[int, int], ...], walls: tuple[tuple[int, bool], ...]) -> int:
    """The most of these blows that is left for the hero once some of them have brought down every wall."""
    if not walls:
        return sum(n for n, _ in left)
    (hp, shield), *more = walls
    best, tried = 0, set()
    for size in range(1 + shield, len(left)):
        for used in combinations(range(len(left)), size):
            hits = tuple(sorted(left[i][1] for i in used))
            if hits not in tried and sum(hits[shield:]) >= hp > sum(hits[shield + 1:]):  # none is wasted on it
                best = max(best, _through(tuple(b for i, b in enumerate(left) if i not in used), tuple(more)))
            tried.add(hits)
    return best


def _fire(w: Game, seat: int, threat: int) -> tuple[int, Optional[str], bool, Optional[str]]:
    """What the side whose turn it is can deal to this hero beyond ``threat`` with the one card it may take back out of its hearth
    and play; that card; whether the hero power is used beside it; and the card whose Ember a power that takes back lets it burn again, beside that one or
    alone. Only what lies open counts, and only what is sure: a stone face up, the mana that turn begins
    with, and no card that throws a die."""
    foe, hurt = 1 - seat, w.sides[seat].hurt
    best: tuple[int, Optional[str], bool, Optional[str]] = (threat, None, False, None)
    if not w.may_take(foe) or w.sides[seat].life <= 0:
        return 0, None, False, None
    dealt = lambda n: n.sides[seat].hurt - hurt + _most(n, seat)
    # Mana that the power has used is not lost with the stone. Whoever let it burn a second card may have fallen in the power's blow.
    starts = [(n, None) for n in _powered(w, seat) if not n.over and n.ask is None and n.may_take(foe)]
    for n, id in _burned_again(w, seat):
        if dealt(n) > best[0]:
            best = dealt(n), None, True, id
        if not n.over and n.ask is None and n.may_take(foe):
            starts.append((n, id))
    for stone in w.sides[foe].hearth:
        if stone.down:
            continue
        for start, burned in starts:
            taken = start.clone()
            s = taken.sides[foe]
            s.hand = s.hand[:HAND_MAX - 1]  # a full hand makes room by playing one
            if all(x.card.id != stone.card.id for x in s.hearth):
                continue
            taken.do(Move("take", stone.card.id))
            card = next(c for c in taken.sides[foe].hand if c.id == stone.card.id)
            if taken.play_refusal(foe, card) is not None:
                continue
            for move in taken.plays(foe, card):
                n = _surely(taken, move)
                while n is not None:
                    if dealt(n) > best[0]:
                        best = dealt(n), str(card.id), start.sides[foe].power_used and not w.sides[foe].power_used or _hardest(n, seat)[1], burned
                    # What it asks then is answered the worst way for the hero, but not with a card nobody has seen.
                    ask = n.ask if n.ask is not None and n.ask.seat == foe else None
                    picks = () if ask is None else ask.at or [c.id for c in ask.cards if not _unknown(c)]
                    after = [x for i in picks if (x := _surely(n, Move("pick", i))) is not None]
                    n = max(after, key=dealt, default=None)
    return best[0] - threat, *best[1:]


def _burned_again(w: Game, seat: int) -> list[tuple[Game, str]]:
    """``w`` after the other side has taken back, by its hero power, a stone that lies open and has burned it again with its Ember on this hero: 2 for a
    Red Sky Dragon in every turn, and the sum had left it out (a player, 2026-12-29)."""
    foe, out = 1 - seat, []
    if w.over or w.ask is not None or w.power_refusal(foe) is not None:
        return out
    open_ = {x.card.id for x in w.sides[foe].hearth if not x.down and x.card.d.ember_target.startswith("any:")}
    for move in w.powers(foe):
        if move.target not in open_ or (n := _surely(w, move)) is None or n.ask is not None or n.burn_refusal(foe) is not None:
            continue
        card = next((c for c in n.sides[foe].hand if c.id == move.target), None)
        burn = next((m for m in n.burns(foe, card) if m.target == n.sides[seat].hero_id), None) if card else None
        if burn is not None and (after := _surely(n, burn)) is not None:
            out.append((after, str(move.target)))
    return out


def _surely(g: Game, move: Move) -> Optional[Game]:
    """``g`` after this move; None if a die was thrown for it, or if a hero had fallen before it."""
    if g.over:
        return None
    n = g.clone()
    n.do(move)
    return n if n.rng == g.rng else None


def _changed(was: dict[str, Any], now: dict[str, Any]) -> dict[str, Any]:
    """What is different on the second board, by path, as a beat's ``set`` has it."""
    out: dict[str, Any] = {k: now[k] for k in ("turn", "active") if was[k] != now[k]}
    for side in ("you", "foe"):
        out |= {f"{side}.{k}": v for k, v in now[side].items() if was[side][k] != v}
    return out | {f"cards.{i}": c for i, c in now["cards"].items() if was["cards"].get(i) != c}


def _no_room(g: Game, seat: int, card: Card) -> int:
    """How many of those that this card summons when it is played now would not come, for the side holds six. Sworn Brothers' copy was lost so, with its mana, and nothing
    had said it before (a player, 2026-12-29)."""
    s = g.sides[seat]
    if g.over or len(s.board) < 3 or g.active != seat or g.ask is not None or "ummon" not in card.d.text.split("Ember:")[0] or g.play_refusal(seat, card) is not None:
        return 0
    n = g.clone()
    n.log = []
    n.do(next(iter(g.plays(seat, card))))
    return sum(e["n"] for e in n.log if e["what"] == "crowd" and e["seat"] == seat)


def _taken_back(g: Game, seat: int, card: Card) -> int:
    """What a stone's card would cost in its owner's hand now."""
    look = g.clone()
    look.take_back(seat, card.id)
    return look.cost(seat, next((c for c in look.sides[seat].hand if c.id == card.id), card))


def _chosen_for(g: Game, seat: int, card: Card) -> dict[str, dict[str, Any]]:
    """Of a card that is aimed at a stone, out of the hand or the hearth: what it does with each it can be aimed at now."""
    d = card.d
    if d.target not in ("own:stone", "foe:stone") or g.phase != "main" or g.active != seat or g.ask is not None:
        return {}
    if all(c.id != card.id for c in g.sides[seat].hand):
        if g.take_refusal(seat) is not None:
            return {}
        g = g.clone()
        g.take_back(seat, card.id)
        card = next((c for c in g.sides[seat].hand if c.id == card.id), card)
    if g.play_refusal(seat, card) is not None:
        return {}
    stones = {x.card.id: x.card for s in g.sides for x in s.hearth}
    out: dict[str, dict[str, Any]] = {}
    for move in g.plays(seat, card):
        if move.target in stones and (does := _does(g, seat, card.key, stones[move.target], move)) is not None:
            out[str(move.target)] = does
    return out


def _does(g: Game, seat: int, asks: str, chosen: Card, move: Move) -> Optional[dict[str, Any]]:
    """What ``move``, which chooses this stone or card for the card ``asks``, does by the rules: ``as`` says what ``n`` is (``MAKES``), else
    it is what the chosen one costs in the hand, or in the hearth, that it then lies in, or the body it stands there with. None: it keeps
    the number it has."""
    makes = MAKES.get(asks)
    if makes is None and g.ask is not None and g.ask.into == "hearth":
        return None
    w = g.clone()
    own, foe, at = w.sides[seat], w.sides[1 - seat], g.ask.note if g.ask is not None else 0
    foe.life, foe.hearth = 999, [x._replace(down=False) for x in foe.hearth]  # nobody falls of it, and no trap springs
    _, aimed = w.minion(at)
    if aimed is not None:
        aimed.kw &= ~SHIELD  # it stops the blow, and the blow is no smaller for it
    held, lay, stood, armor = {c.id for c in own.hand}, {x.card.id for x in own.hearth}, {m.id for m in own.board} | {move.src}, own.armor
    own_atk = next((c.d.atk + c.atk for c in own.hand if c.id == move.src), 0)
    w.log = []
    w.do(move)
    log = w.log or []
    if makes in ("damage", "hurts"):
        whom = own.hero_id if makes == "hurts" else at
        return {"as": makes, "n": next((e["n"] for e in reversed(log) if e["what"] == "hit" and e["id"] == whom and e.get("src") == chosen.id), 0)}
    if makes == "armor":
        return {"as": makes, "n": own.armor - armor}
    if makes == "attack":
        return {"as": makes, "n": next((m.atk - own_atk for m in own.board if m.id == move.src), 0)}
    if makes == "ember":
        return None if chosen.d.ember is None else {"as": makes, "n": g.embers(seat) + AGAIN.get(asks, 0)}
    if (came := next((m for m in own.board if m.id not in stood and m.key == chosen.key), None)) is not None:
        return {"as": "body", "attack": w.attack_of(seat, came), "health": came.hp}
    if (card := next((c for c in own.hand if c.id not in held and c.key == chosen.key), None)) is not None:
        return None if card.d.is_trap else {"as": "cost", "n": w.cost(seat, card)}
    if (stone := next((x.card for x in own.hearth if x.card.id not in lay and x.card.key == chosen.key), None)) is not None:
        return None if stone.d.is_trap else {"as": "cost", "n": _taken_back(w, seat, stone)}
    return None


SPARE = 7  # stones: with fewer in the hearth taking one back costs matches, with so many it is as good as burning (whole matches played on both ways, 2026-12-29)


def _for_the_tutorial(g: Game, seat: int) -> dict[str, Any]:
    """What the tutorial points at. "back": the stones ``seat`` would do well to take back now, the dearest first: at least 3 cheaper than printed, it can
    play them this same turn, a minion or a spell for a minion of its own, and no mana of this turn goes with the stone, for something has been paid already.
    "pay_first": where nothing has been paid yet, the cards of the hand after which that is so. "returned": what it has taken back and can play.
    "strikes" and "fells": the minion that kills one of theirs and lives, and the one it kills, the largest there is. "second": it has burned one this turn and may burn another."""
    s, out = g.sides[seat], {"back": [], "pay_first": [], "returned": [], "strikes": None, "fells": None, "second": False}
    if g.active != seat or g.ask is not None or g.phase != "main":
        return out
    out["returned"] = [str(c.id) for c in s.hand if c.less > 0 and g.play_refusal(seat, c) is None]
    out["second"] = s.tended == "burn" and g.burn_refusal(seat) is None
    out["strikes"], out["fells"] = _good_blow(g, seat)
    out["back"] = [str(id) for id in _worth_taking(g, seat)]
    if not out["back"] and len(s.hearth) >= SPARE and s.mana > len(s.hearth) and g.take_refusal(seat) is None:
        for card in s.hand:
            move = next(iter(g.plays(seat, card)), None) if g.play_refusal(seat, card) is None else None
            if move is not None:
                look = g.clone()
                look.do(move)
                if not look.over and _worth_taking(look, seat):
                    out["pay_first"].append(str(card.id))
    return out


def _good_blow(g: Game, seat: int) -> tuple[Optional[str], Optional[str]]:
    best: tuple[int, Optional[str], Optional[str]] = (0, None, None)
    for m in g.sides[seat].board:
        for id in g.prey(seat, m) if g.ready(seat, m) is None else ():
            foe = g.minion(id)[1]
            if foe is None or foe.kw & SHIELD or foe.hp > g.attack_of(seat, m) or g.attack_of(1 - seat, foe) >= m.hp or foe.atk + foe.hp <= best[0]:
                continue
            look = _surely(g, Move("attack", m.id, id))
            if look is not None and look.minion(id)[1] is None and look.minion(m.id)[1] is not None:
                best = foe.atk + foe.hp, str(m.id), str(id)
    return best[1:]


def _worth_taking(g: Game, seat: int) -> list[int]:
    if g.ask is not None or g.take_refusal(seat) is not None:
        return []
    out = []
    for x in g.sides[seat].hearth:
        look = g.clone()
        look.take_back(seat, x.card.id)
        card = next((c for c in look.sides[seat].hand if c.id == x.card.id), None)
        if card is None or card.d.cost - look.cost(seat, card) < 3 or look.sides[seat].mana < g.sides[seat].mana or look.play_refusal(seat, card) is not None:
            continue
        if card.d.kind == MINION or card.d.aim == "own" and any(look.minion(m.target)[0] == seat for m in look.plays(seat, card)):
            out.append(x.card)
    return [c.id for c in sorted(out, key=lambda c: -c.d.cost)]


def _cheaper(g: Game, seat: int, card: Card) -> list[tuple[int, str]]:
    """Why a card in ``seat``'s hand does not cost what is printed on it: how much less, and by what. They sum to the difference."""
    s, d = g.sides[seat], card.d
    parts = [(card.less, "from lying in the hearth" if card.less > 0 else "since a trap sent it back")]
    if d.price is not None:
        parts.append((d.price(g, seat, card), "from its own words"))
    parts += [(on["price"](g, seat, m, card), f"from {m.d.name}") for m in s.board if (on := m.d.on) and "price" in on]
    parts += [(glow["price"](g, seat, x, card), f"from the Glow of {x.card.d.name}") for x in s.hearth
              if not x.down and (glow := x.card.d.glow) and "price" in glow]
    left, out = d.cost, []
    for n, by in parts:  # nothing costs less than nothing
        n = min(n, left)
        left -= n
        out += [(n, by)] if n else []
    return out


def _stronger(g: Game, seat: int, m: Minion) -> list[tuple[int, int, str]]:
    """Why a minion's Attack and Health are not what is printed on it: how much more of each, and by what."""
    d = CARDS[m.key]
    if d.size is not None:  # its words say what it is
        return []
    out = [(m.atk - d.atk, m.top - d.hp, "on it"), (m.temp, 0, "this turn")]
    s = g.sides[seat]
    out += [(aura(g, seat, o, m), 0, f"from {'its own words' if o is m else CARDS[o.key].name}") for o in s.board if (aura := CARDS[o.key].aura)]
    out += [(aura(g, seat, x, m), 0, f"from the Glow of {x.card.d.name}") for x in s.hearth if not x.down and (aura := x.card.d.glow_aura)]
    return [part for part in out if part[0] or part[1]]


def _why(costs: Sequence[tuple[int, str]], body: Sequence[tuple[int, int, str]]) -> str:
    """The parts in words: "Costs 2 more than printed, since a trap sent it back." and "+4/+4 on it, +1 Attack from Banner Bearer." """
    out, less = [], sum(n for n, _ in costs)
    if less:
        same = [(n if less > 0 else -n, by) for n, by in costs]
        out.append(f"Costs {abs(less)} {'less' if less > 0 else 'more'} than printed" + (f", {same[0][1]}." if len(same) == 1 else ": " + ", ".join(
            f"{n} {by}" if n > 0 else f"{-n} {'more' if less > 0 else 'less'} {by}" for n, by in same) + "."))
    summed: dict[str, list[int]] = {}
    for a, h, by in body:
        n = summed.setdefault(by, [0, 0])
        n[0], n[1] = n[0] + a, n[1] + h
    parts = [(f"{a:+d}/{h:+d}" if a and h else f"{a:+d} Attack" if a else f"{h:+d} Health") + f" {by}" for by, (a, h) in summed.items() if a or h]
    return "\n".join(out + ([", ".join(parts) + "."] if parts else []))


def _comes_to(g: Game, seat: int, card: Card) -> Any:
    """What this card of ``seat``'s would do if it were played now, out of its hand or its hearth, whatever it costs and at the enemy
    hero if it can choose: the number that ``COUNTS`` says, a body as (Attack, Health); None while it cannot be played."""
    if g.over:
        return None
    w = g.clone()
    own, foe, sees = w.sides[seat], w.sides[1 - seat], COUNTS[card.key]
    w.phase, w.ask, w.later = "main", None, ()
    if w.active != seat:  # nothing is played yet in its next turn
        w.active, own.played = seat, 0
    foe.life, foe.hearth = 999, [x._replace(down=False) for x in foe.hearth]  # nobody falls of it, and no trap springs
    if all(c.id != card.id for c in own.hand):
        own.hand = []
        w.take_back(seat, card.id)
        card = next(c for c in own.hand if c.id == card.id)
    own.mana = 99
    if w.play_refusal(seat, card) is not None:
        return None
    ways = w.plays(seat, card)
    before = {"hurt": foe.hurt, "armor": own.armor, "board": len(own.board)}
    w.do(next((m for m in ways if m.target == foe.hero_id), ways[0]))
    if sees == "blade":
        return tuple(own.blade)
    if sees == "body":
        return next(((m.atk, m.hp) for m in own.board if m.id == card.id), None)
    return {"hurt": foe.hurt, "armor": own.armor, "board": len(own.board)}[sees] - before[sees]


def _came_to(g: Game) -> tuple[Optional[int], Any]:
    """The spell that was the last move, if its words count something, and what it came to as it was played; (None, None) without one."""
    e = g.log[0] if g.log else {"what": None}
    card = next((c for c in g.sides[e["seat"]].grave if c.id == e["card"] and c.key in COUNTS), None) if e["what"] == "play" else None
    if card is None:
        return None, None
    was = e["at"].clone()  # it has left the hand by then, and is counted among the cards played
    was.sides[e["seat"]].hand.append(card)
    was.sides[e["seat"]].played -= 1
    return card.id, _comes_to(was, e["seat"], card)


GAME = Hearthstone()
