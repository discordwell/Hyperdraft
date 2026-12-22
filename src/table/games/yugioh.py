"""Yu-Gi-Oh! on the table: five decks, and everything a duel's screen shows."""
from __future__ import annotations

from typing import Any, Optional

from src.ai.core.port import Action
from src.ai.yugioh import registry
from src.ai.yugioh.port import HAND, PORT, SEATS
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import CARDS, SET, Card, Duel, Mon
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from


def picture(card: Card) -> str:
    return f"/api/pic/ygo/{card.art}.jpg"


class Yugioh(TableGame):
    id, name, port, hand = "yugioh", "Yu-Gi-Oh!", PORT, HAND

    def decks(self) -> list[Deck]:
        return [Deck(d.id, d.name, d.line, picture(CARDS[d.face])) for d in DECKS.values()]

    def first_match(self) -> tuple[str, str]:
        return "warrior", "goat"

    def deal(self, setup: Setup) -> Dealt:
        dealt = deal_from(registry, setup)
        if setup.you is not None:
            dealt.game.duel.silent = frozenset((setup.you,))
        return dealt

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
            cards[cid] |= now
            return cid

        def monster(m: Optional[Mon], side: int) -> Optional[str]:
            if m is None:
                return None
            known = side == me or m.pos != SET or m.id in d.known
            now: dict[str, Any] = {"stands": m.pos, "since": m.born}
            if m.pos == SET:
                now["down"] = True
            if not known:
                cards[m.id] = {"hidden": True, "kind": Y.MONSTER, **now}
                return m.id
            now |= {"atk": Y.attack_of(d, m), "def": Y.defence_of(d, m), "printed": [m.card.atk, m.card.df],
                    "held_by": [b.id for s in (0, 1) for b in d.backs(s) if b.on == m.id],
                    "charge": max(m.mark, 0), "home": None if m.home < 0 else "you" if m.home == me else "foe"}
            if side == d.active and m.pos != SET:
                no = Y.why_no_attack(d, m)
                now["ready"], now["why_not"] = no is None, no
            return face(m.id, **now)

        def back(b: Optional[Y.Back], side: int) -> Optional[str]:
            if b is None:
                return None
            now: dict[str, Any] = {"up": b.up, "since": b.born, "holds": b.on or None, "count": b.mark}
            if not b.up:
                now |= {"down": True, "live": b.born < d.turn, "let_pass": [[kind, size] for kind, size in b.seen]}
                if side != me and b.id not in d.known:
                    cards[b.id] = {"hidden": True, "kind": "back", **now}
                    return b.id
            return face(b.id, **now)

        def side(s: int) -> dict[str, Any]:
            row = [back(b, s) for b in d.back[s]]
            known = d.hand[s] if s == me else [c for c in d.hand[s] if c in d.known]
            return {"life": d.lp[s], "hand": [face(c) for c in known], "hand_size": len(d.hand[s]), "deck": len(d.deck[s]),
                    "grave": [face(c) for c in d.grave[s]], "banished": [face(c) for c in d.gone[s]],
                    "extra": [face(c) for c in d.extra[s]] if s == me else len(d.extra[s]),
                    "monsters": [monster(m, s) for m in d.field[s]], "backs": row[:Y.SLOTS], "field": row[Y.FIELD_SPELL],
                    "summoned": d.summoned and s == d.active, "safe": d.flag("safe", s), "unhurt": d.flag("unhurt", s)}

        you, them = side(me), side(foe)
        return {"turn": d.turn, "active": "you" if d.active == me else "foe",
                "phase": {"main": "main", "battle": "battle"}.get(d.phase, "after"), "you": you, "foe": them,
                "moment": self._moment(d, me), "chain": [
                    {"card": face(l[0]) if l[0] not in cards or "hidden" in cards[l[0]] else l[0],
                     "by": "you" if l[1] == me else "foe", "targets": [p for p in l[3] if p in d.name], "undone": not l[4]}
                    for l in d.chain],
                "asks": self._asks(d, me, face), "clashes": self._clashes(d, me), "unseen": self._unseen(d, foe),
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
    "name": lambda seat, cid, name, right: {"seat": seat, "card": cid, "name": name, "right": right},
}

GAME = Yugioh()
