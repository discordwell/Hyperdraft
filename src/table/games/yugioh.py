"""Yu-Gi-Oh! on the table: five decks, and everything a duel's screen shows."""
from __future__ import annotations

import random
import time
from typing import Any, Optional

from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Action, Result
from src.ai.yugioh import judge, registry, sense
from src.ai.yugioh.bot import best_lines
from src.ai.yugioh.port import HAND, PORT, SEATS, heard, move_id
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import CARDS, SET, Card, Duel, Mon
from src.engine.yugioh_strike import strike
from src.table import telling
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from


def picture(card: Card) -> str:
    """Its painting, as a path under ``/api/pic/``."""
    return f"ygo/{card.art}.jpg"


class Yugioh(TableGame):
    id, name, port, hand = "yugioh", "Yu-Gi-Oh!", PORT, HAND
    passing = {"Duel.log": None}

    def decks(self) -> list[Deck]:
        return [Deck(d.id, d.name, d.line, picture(CARDS[d.face])) for d in DECKS.values()]

    def first_match(self) -> tuple[str, str]:
        return "warrior", "goat"

    def printed(self) -> dict[str, Any]:
        return CARDS

    def deal(self, setup: Setup) -> Dealt:
        dealt = deal_from(registry, setup)
        seats = [s for s in (setup.you, setup.guest) if s is not None]
        if len(seats) == 1:  # against our bot, which draws nothing from it, nobody is asked what they cannot answer
            dealt.game.duel.silent = frozenset(seats)
        return dealt

    def heard(self, game: Any, action: Action) -> str:
        return heard(game.duel, action.id)

    def foresee(self, game: Any, action: Action, seat: str) -> tuple[Result, bool]:
        """The move, and what comes of it when the other side lets it happen: not sure where that side is asked."""
        d, me = game.duel, SEATS.index(seat)
        result, sure, shown = self.hand.apply(game, action), True, d.shown
        while d.over is None and d.ask is not None and d.ask.kind == "respond" and d.ask.seat != me:
            Y.take(d, Y.PASS, me)
            sure, shown = False, shown or d.shown
        d.shown = shown
        return result, sure

    def shows(self, before: Any, after: Any, seat: str, action: Action) -> bool:
        return after.duel.shown

    def library(self, game: Any, seat: str) -> list[str]:
        d = game.duel
        return [d.name[c] for c in d.deck[SEATS.index(seat)]]

    def lines(self, game: Any, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        rng, until = random.Random(seed), time.monotonic() + seconds
        world = fork_for_seat(game, seat, PORT, rng)
        return best_lines(world, SEATS.index(seat), rng, HAND, lambda: time.monotonic() >= until)

    def play_out(self, game: Any, seat: str, seed: int) -> float:
        """``game``, a dealt copy, played on to the end at once by both sides: how it went for ``seat``."""
        d = game.duel
        d.plain = True
        sense.play_out(d, random.Random(seed), d.turn + 60)
        return judge.chance(d, SEATS.index(seat))

    def unseen(self, game: Any, seat: str, foe: str) -> dict[str, Any]:
        d, them = game.duel, SEATS.index(foe)
        cards = [name for name in dict.fromkeys(d.lists[them]) for _ in range(Y.unseen(d, them, name))]
        return {"cards": sorted(cards), "held": sum(c not in d.known for c in d.hand[them])}

    def tell(self, board: dict[str, Any]) -> str:
        return _told(board)

    # ---- what the screen shows

    def board(self, game: Any, seat: str) -> dict[str, Any]:
        d, me = game.duel, SEATS.index(seat)
        foe = 1 - me
        cards: dict[str, Any] = {}

        def face(cid: str, **now: Any) -> str:
            c = CARDS[d.name[cid]]
            cards[cid] = {"name": c.name, "kind": c.kind, "sub": c.sub, "text": c.text, "art": picture(c),
                          "answers": sorted(c.answers), "yours": d.owner[cid] == me}
            if c.kind == Y.MONSTER:
                cards[cid] |= {"level": c.level, "attribute": c.attribute, "race": c.race, "atk": c.atk, "def": c.df,
                               "tributes": Y.tributes(c), "flips": c.sub == "flip"}
            if ("risen", cid) in d.flags:
                cards[cid]["used_up"] = True  # what it does once a match
            cards[cid] |= now
            return cid

        def monster(m: Optional[Mon], side: int) -> Optional[str]:
            if m is None:
                return None
            known = side == me or m.pos != SET or m.id in d.known
            now: dict[str, Any] = {"stands": m.pos, "since": m.born}
            if m.pos == SET:
                now["down"] = True
            if m.tired >= d.turn and d.flags.get(("held", m.id), -1) >= d.turn:
                now["frozen"] = True
            if not known:
                cards[m.id] = {"name": "Face-down monster", "hidden": True, "kind": Y.MONSTER, **now}
                return m.id
            now |= {"atk": Y.attack_of(d, m), "def": Y.defence_of(d, m), "printed": [m.card.atk, m.card.df],
                    "held_by": [b.id for s in (0, 1) for b in d.backs(s) if b.on == m.id],
                    "charge": max(m.mark, 0), "used": m.card.use is not None and m.card.each_turn and m.used == d.turn, "home": None if m.home < 0 else "you" if m.home == me else "foe"}
            if side == d.active and m.pos != SET:
                no = Y.why_no_attack(d, m)
                now["ready"], now["why_not"] = no is None, no
            return face(m.id, **now)

        def back(b: Optional[Y.Back], side: int) -> Optional[str]:
            if b is None:
                return None
            now: dict[str, Any] = {"up": b.up, "since": b.born, "holds": b.on or None, "count": b.mark}
            if not b.up:
                now |= {"down": True, "live": b.born < d.turn, "let_pass": [[kind, size] for kind, size in b.seen if kind != Y.NOT],
                        "ruled_out": [what for kind, what in b.seen if kind == Y.NOT]}
                if side != me and b.id not in d.known:
                    cards[b.id] = {"name": "Face-down card", "hidden": True, "kind": "back", **now}
                    return b.id
            return face(b.id, **now)

        def side(s: int) -> dict[str, Any]:
            row = [back(b, s) for b in d.back[s]]
            known = d.hand[s] if s == me else [c for c in d.hand[s] if c in d.known]
            return {"life": d.lp[s], "can_lose": strike(d, 1 - s, me) if s == me or d.active == me else 0,
                    "next": {"monsters": Y.next_places(d.field[s]), "backs": Y.next_places(d.back[s][:Y.SLOTS], True)}, "hand": [face(c) for c in known], "hand_size": len(d.hand[s]), "deck": len(d.deck[s]),
                    "grave": [face(c) for c in d.grave[s]], "banished": [face(c) for c in d.gone[s]],
                    "extra": [face(c) for c in d.extra[s]] if s == me else len(d.extra[s]),
                    "monsters": [monster(m, s) for m in d.field[s]], "backs": row[:Y.SLOTS], "field": row[Y.FIELD_SPELL],
                    "summoned": d.summoned and s == d.active, "guessed": d.flag("guessed", s), "safe": d.flag("safe", s), "unhurt": d.flag("unhurt", s)}

        you, them = side(me), side(foe)
        return {"turn": d.turn, "own_turn": (d.turn + 1) // 2, "active": "you" if d.active == me else "foe",
                "phase": {"main": "main", "battle": "battle"}.get(d.phase, "after"), "you": you, "foe": them,
                "moment": self._moment(d, me), "chain": [
                    {"card": face(l[0]) if l[0] not in cards or "hidden" in cards[l[0]] else l[0],
                     "by": "you" if l[1] == me else "foe", "targets": [p for p in l[3] if p in d.name], "undone": not l[4]}
                    for l in d.chain],
                "guess": {"at": Y.guessable(d, foe), "cost": Y.GUESS_COST, "done": you["guessed"]},
                "asks": self._asks(d, me, face), "clashes": self._clashes(d, me), "ends_battle": self._ends_battle(d, me),
                "unseen": self._unseen(d, foe),
                "cards": cards}

    @staticmethod
    def _clash(d: Duel, me: int, a: Mon, t: Optional[Mon], c: Optional[Y.Clash]) -> dict[str, Any]:
        """An attack's numbers; ``against`` is None for a card this seat cannot see."""
        if t is not None and t.pos == SET and d.side(t.id) != me and t.id not in d.known:
            return {"attack": Y.attack_of(d, a), "against": None}
        c = c or Y.clash_of(d, a, t)
        return {"attack": c.attack, "against": c.against, "attacker_falls": c.attacker_falls,
                "target_falls": c.target_falls, "to_attacker": c.to_attacker, "to_target": c.to_defender}

    def _clashes(self, d: Duel, me: int) -> dict[str, dict[str, Any]]:
        """What each attack open to the active side would come to: attacker -> target (or "face") -> numbers."""
        out: dict[str, dict[str, Any]] = {}
        if d.over is not None or d.ask is None or d.ask.kind != "main" or d.active != me:
            return out
        targets = Y.targets_of(d, 1 - me)
        for m in d.up(me):
            if m.pos == Y.ATK and Y.why_no_attack(d, m) is None:
                out[m.id] = {t: self._clash(d, me, m, d.mon(t), None) for t in targets}
                if not d.mons(1 - me) and "no_direct" not in m.card.tags:
                    out[m.id]["face"] = self._clash(d, me, m, None, None)
        return out

    @staticmethod
    def _ends_battle(d: Duel, me: int) -> list[str]:
        """The moves that close the battle while another monster could still attack."""
        if d.phase != "battle" or d.active != me or d.over is not None or d.ask is None or d.ask.kind != "main":
            return []
        left = {m.id for m in d.up(me) if m.pos == Y.ATK and Y.why_no_attack(d, m) is None}
        return [move_id(m) for m in Y.moves(d, every=True) if left - {m[1]} and Y.ends_battle(d, m)]

    def _moment(self, d: Duel, me: int) -> Optional[dict[str, Any]]:
        """What just happened and may be answered now."""
        if d.over is not None or d.ask is None or d.ask.kind != "respond":
            return None
        out: dict[str, Any] = {"asked": "you" if d.ask.seat == me else "foe"}
        if d.moment is not None:
            kind, actor, cids, target = d.moment
            out |= {"kind": kind, "by": "you" if actor == me else "foe", "cards": list(cids), "target": target or None}
            if kind == "attack" and (c := Y.coming(d)) is not None:
                t = d.mon(target) if target else None
                out["clash"] = self._clash(d, me, d.mon(cids[0]), t, c)
        if d.chain:
            top = d.chain[-1]
            out |= {"played": top[0], "hits": [c for c in top[5] if c in d.name]}
            out.setdefault("kind", "play")
            out.setdefault("by", "you" if top[1] == me else "foe")
        return out

    @staticmethod
    def _asks(d: Duel, me: int, face: Any) -> Optional[dict[str, Any]]:
        """A card that wants something picked: which card, for what, and where the choices lie."""
        if d.over is not None or d.ask is None or d.ask.kind != "choice":
            return None
        cid, what = d.ask.about[:2]
        if d.ask.seat != me:
            return {"asked": "foe", "card": cid or None, "what": what}
        for _, _, picks in d.ask.moves:
            if picks and picks[0] in d.deck[me]:
                face(picks[0])
        return {"asked": "you", "card": cid or None, "what": what, "may": any(not m[2] for m in d.ask.moves)}

    @staticmethod
    def _unseen(d: Duel, foe: int) -> list[dict[str, Any]]:
        """The other deck's cards that have not been seen yet: what a face-down card or a hand may still be."""
        out = []
        for name in dict.fromkeys(d.lists[foe]):
            n = Y.unseen(d, foe, name)
            if n > 0:
                c = CARDS[name]
                out.append({"name": name, "kind": c.kind, "sub": c.sub, "art": picture(c), "text": c.text,
                            "answers": sorted(c.answers), "left": n, "of": d.lists[foe].count(name)})
        return out

    # ---- what happened inside a move

    def beats(self, before: Any, after: Any, action: Action, seat: str) -> list[dict[str, Any]]:
        me = SEATS.index(seat)
        out: list[dict[str, Any]] = []
        for kind, *what in after.duel.log or ():
            beat = _BEATS[kind](*what) if kind in _BEATS else {}
            if "seat" in beat:
                beat["who"] = "you" if beat.pop("seat") == me else "foe"
            if kind == "draw" and beat["who"] == "foe":
                beat.pop("card")
            out.append({"what": kind, **beat})
        return out


# ---- the board in words. A value a preview cannot know is {"unsure": True}, which ``telling.value`` writes "?"

def _known(v: Any, kind: type) -> Any:
    """``v`` where it is certain and of this kind, else an empty one."""
    return v if isinstance(v, kind) and "unsure" not in v else kind()


PASSED = {"attack": "an attack", "summon": "a summon", "end": "the end of a turn", "chain": "another card's answer",
          "spell": "a spell", "trap": "a trap", "stays": "a card that stays", "hit": "being hit"}


def _card_told(cards: dict[str, Any], cid: Any) -> str:
    c = _known(cards.get(cid) if isinstance(cid, str) else None, dict)
    if not c:
        return "?"
    say, known = telling.value, not c.get("hidden")
    name = say(c["name"]) if known else "a face-down monster" if c["kind"] == Y.MONSTER else "a face-down card"
    said = [f"[{telling.short(cid)}] {name}"]
    if known and c.get("kind") == Y.MONSTER:
        said.append(f"level {say(c['level'])} {say(c['attribute'])} {say(c['race'])}, {say(c['atk'])}/{say(c['def'])}")
        if c.get("tributes") and "stands" not in c:
            said.append("needs 1 tribute" if c["tributes"] == 1 else "needs 2 tributes")
    elif known:
        said.append(f"{say(c['sub'])} {say(c['kind'])}")
    if "stands" in c:
        said.append({"atk": "in attack", "def": "in defence", "set": "face-down in defence"}.get(say(c["stands"]), "stands ?"))
        said += [say(c["why_not"])] if c.get("why_not") else ["can attack"] if c.get("ready") is True else []
        said += ["has used what it does this turn"] if c.get("used") is True else []
        said += ["frozen: it can neither attack nor turn through its side's next turn"] if c.get("frozen") is True else []
        said += [f"held by {say(c['held_by'])}"] if c.get("held_by") else []
    elif c.get("down"):
        said.append("face-down" + ("" if c.get("live") else ", works from the next turn on"))
        if passed := _known(c.get("let_pass"), list):
            said.append("let pass: " + ", ".join(
                f"{PASSED.get(p[0], p[0])}{f' of {say(p[1])}' if p[1] else ''}" if isinstance(p, list) else "?" for p in passed))
    if c.get("used_up") is True:
        said.append("used up")
    if out := _known(c.get("ruled_out"), list):
        said.append(f"guessed at: it does not answer {say(out)}")
    if c.get("answers"):
        said.append("answers " + say(c["answers"]))
    return ", ".join(said)


def _side_told(title: str, side: dict[str, Any], cards: dict[str, Any], when: str) -> list[str]:
    say = telling.value
    out = [f"{title}: {say(side['life'])} life points, {say(side['hand_size'])} in hand, {say(side['deck'])} in deck"
           + (f", can lose {say(side['can_lose'])} in battle {when} to what stands there now" if side.get("can_lose") else "")
           + (", has summoned this turn" if side.get("summoned") is True else "")
           + (", has guessed this turn" if side.get("guessed") is True else "")
           + (", cannot be hurt in battle this turn" if side.get("unhurt") is True else "")]
    for zone in ("hand", "monsters", "backs"):
        row = [c for c in _known(side.get(zone), list) if c]
        out += [f" {'spells and traps' if zone == 'backs' else zone}:", *(f"  {_card_told(cards, c)}" for c in row)] if row else []
    if side.get("field"):
        out.append(f" field spell: {_card_told(cards, side['field'])}")
    for zone in ("grave", "banished", "extra"):
        row = _known(side.get(zone), list)
        if row:
            out.append(f" {'graveyard' if zone == 'grave' else zone}: "
                       + ", ".join(say(_known(cards.get(c), dict).get("name", "?")) for c in row if isinstance(c, str)))
    return out


def _clash_told(clash: dict[str, Any]) -> str:
    say, said = telling.value, []
    if clash.get("against") is None and "to_target" not in clash:
        return f"{say(clash['attack'])} against a face-down monster"
    said += ["the attacker falls"] if clash.get("attacker_falls") is True else []
    said += ["the target falls"] if clash.get("target_falls") is True else []
    said += [f"{who} take {say(clash[key])}" for key, who in (("to_attacker", "the attacker's side"), ("to_target", "the other side"))
             if clash.get(key)]
    return f"{say(clash['attack'])} against {say(clash['against'])}: " + (", ".join(said) or "nothing")


def _told(b: dict[str, Any]) -> str:
    say, cards = telling.value, _known(b.get("cards"), dict)
    phase = {"main": "before the battle", "battle": "in battle", "after": "after the battle"}.get(say(b["phase"]), "")
    out = [f"{'Your' if b['active'] == 'you' else 'Their'} turn {say(b['own_turn'])}, {phase}"]
    out += _side_told("You", b["you"], cards, "on their next turn" if b["active"] == "you" else "this turn") + _side_told(
        "They", b["foe"], cards, "this turn")
    moment = _known(b.get("moment"), dict)
    if moment.get("asked") == "you":
        what = ", ".join(_card_told(cards, c) for c in _known(moment.get("cards"), list))
        out.append(f"Now ({say(moment.get('kind', '?'))} by {say(moment.get('by', '?'))}): {what}" + (
            f" -> {_card_told(cards, moment['target'])}" if moment.get("target") else ""))
        if clash := _known(moment.get("clash"), dict):
            out.append(f" as it stands: {_clash_told(clash)}")
        if moment.get("played"):
            out.append(f" being played: {_card_told(cards, moment['played'])}")
    for a, targets in _known(b.get("clashes"), dict).items():
        for t, clash in _known(targets, dict).items():
            if _known(clash, dict):
                out.append(f"Attack [{telling.short(a)}] -> {'directly' if t == 'face' else f'[{telling.short(t)}]'}: {_clash_told(clash)}")
    ends = dict.fromkeys(tuple(m.split(":")[:2]) for m in _known(b.get("ends_battle"), list) if isinstance(m, str))
    if ends:
        out.append("No more attacks this turn after any of these: " + ", ".join(
            f"{verb} {say(_known(cards.get(c), dict).get('name', '?'))}" for verb, c in ends))
    left = [f"{say(c['name'])}{f' x{say(c["left"])}' if c['left'] != 1 else ''}" for c in _known(b.get("unseen"), list) if _known(c, dict)]
    if b["active"] == "you" and (at := _known(_known(b.get("guess"), dict).get("at"), list)) and b["guess"].get("done") is not True:
        out.append(f"You may guess at {', '.join('[' + telling.short(c) + ']' for c in at if isinstance(c, str))}: wrong costs "
                   f"{say(b['guess']['cost'])}")
    out.append("Cards of theirs not seen yet: " + (", ".join(left) or "none"))
    return "\n".join(out)


_BEATS: dict[str, Any] = {
    "turn_begins": lambda seat, turn: {"seat": seat, "turn": turn},
    "draw": lambda seat, cid: {"seat": seat, "card": cid},
    "land": lambda seat, cid, pos, how: {"seat": seat, "card": cid, "stands": pos, "how": how},
    "lay": lambda seat, cid: {"seat": seat, "card": cid},
    "play": lambda seat, cid, picks: {"seat": seat, "card": cid, "targets": list(picks)},
    "answer": lambda seat, cid, picks: {"seat": seat, "card": cid, "targets": list(picks)},
    "use": lambda seat, cid, picks: {"seat": seat, "card": cid, "targets": list(picks)},
    "aim": lambda seat, cid, pick: {"seat": seat, "card": cid, "targets": [pick]},
    "works": lambda seat, cid: {"seat": seat, "card": cid},
    "nothing": lambda seat, cid: {"seat": seat, "card": cid},
    "negate": lambda seat, cid: {"seat": seat, "card": cid},
    "attack": lambda seat, cid, target: {"seat": seat, "card": cid, "target": target or None},
    "clash": lambda a, t, atk, against, to_a, to_t: {"card": a, "target": t or None, "attack": atk, "against": against,
                                                    "to_attacker": to_a, "to_target": to_t},
    "destroy": lambda seat, cid, by: {"seat": seat, "card": cid, "by": by},
    "banish": lambda seat, cid: {"card": cid},
    "tribute": lambda seat, cid: {"seat": seat, "card": cid},
    "bounce": lambda seat, cid, to: {"seat": seat, "card": cid, "to": to},
    "cross": lambda seat, cid: {"seat": seat, "card": cid},
    "turn": lambda seat, cid, pos: {"seat": seat, "card": cid, "stands": pos},
    "down": lambda seat, cid: {"seat": seat, "card": cid},
    "up": lambda seat, cid, pos: {"seat": seat, "card": cid, "stands": pos},
    "hurt": lambda seat, n, by: {"seat": seat, "n": n, "card": by or None},
    "heal": lambda seat, n, by: {"seat": seat, "n": n, "card": by or None},
    "pay": lambda seat, n, by: {"seat": seat, "n": n, "card": by or None},
    "take": lambda seat, cid: {"seat": seat, "card": cid},
    "discard": lambda seat, cid: {"seat": seat, "card": cid},
    "mill": lambda seat, cid: {"seat": seat, "card": cid},
    "swallow": lambda seat, cid, prey: {"seat": seat, "card": cid, "target": prey},
    "guess": lambda seat, cid, what, right: {"seat": seat, "card": cid, "said": what, "right": right},
}

GAME = Yugioh()
