"""A Magic board (``mtg.py``) in a few lines, for a reader who cannot see it. Each card's own text is told beside it."""
from __future__ import annotations

from collections import Counter
from typing import Any

from src.table.telling import short, value

_STEPS = {"mulligan": "before the first turn", "upkeep": "upkeep", "draw": "draw step", "main1": "first main phase",
          "begin": "beginning of combat", "attackers": "attackers are declared", "blockers": "blockers are declared",
          "damage": "combat damage", "end_combat": "end of combat", "main2": "second main phase", "end": "end step",
          "cleanup": "cleanup"}
_MARKS = {"sick": "came this turn", "tapped": "tapped", "token": "token"}


def _unsure(v: Any) -> bool:
    return isinstance(v, dict) and v.get("unsure") is True


def _list(v: Any) -> list:
    return v if isinstance(v, list) else []


class _Teller:
    def __init__(self, board: dict[str, Any]):
        self.board, self.cards = board, board.get("cards", {})

    def card(self, ident: Any) -> dict[str, Any]:
        known = self.cards.get(ident) if isinstance(ident, str) else None
        return known if isinstance(known, dict) and not _unsure(known) else {"name": "?"}

    def name(self, ident: Any) -> str:
        if ident in (self.board["you"]["id"], self.board["foe"]["id"]):
            return "you" if ident == self.board["you"]["id"] else "them"
        return f"[{short(ident)}] {value(self.card(ident)['name'])}" if isinstance(ident, str) else "?"

    def names(self, idents: Any) -> str:
        if not isinstance(idents, list):
            return "?"
        counts = Counter(value(self.card(i)["name"]) for i in idents)
        return ", ".join(name if n == 1 else f"{n} {name}" for name, n in counts.items()) or "none"

    def permanent(self, ident: Any) -> str:
        c = self.card(ident)
        said = [self.name(ident)]
        if "power" in c:
            said[0] += f" {value(c['power'])}/{value(c.get('toughness'))}"
        said += [value(k).replace("_", " ") for k in _list(c.get("keywords"))]
        if c.get("ward"):
            said.append(f"ward (whoever aims at it pays {value(c['ward'])} too)")
        if c.get("damage"):
            said.append(f"{value(c['damage'])} damage on it")
        if c.get("loyalty"):
            said.append(f"loyalty {value(c['loyalty'])}")
        if c.get("counters"):
            said.append(value(c["counters"]) + " counters")
        if c.get("warped"):
            said.append("warped: exiled at end of turn, its owner may cast it from there on a later turn")
        if c.get("on"):
            said.append(f"on {self.name(c['on'])}")
        said += [words for key, words in _MARKS.items() if c.get(key) is True]
        return ", ".join(said)

    def side(self, who: str) -> list[str]:
        side, your = self.board[who], "Your" if who == "you" else "Their"
        lands = _list(side["lands"])
        up = [i for i in lands if not self.card(i).get("tapped")]
        mana = side["mana"] if isinstance(side["mana"], dict) and not _unsure(side["mana"]) else {"total": "?"}
        colours = ", ".join(f"up to {value(n)} {unit}" for unit, n in mana.items() if unit != "total")
        out = [f"{'You' if who == 'you' else 'They'}: {value(side['life'])} life, {value(side['hand_size'])} cards in hand, "
               f"{value(side['library'])} in the library.",
               f" {your} lands: {len(lands)}, untapped {self.names(up)}. Mana still to be had: {value(mana['total'])}"
               f"{f' ({colours})' if colours else ''}{f', floating {value(side['pool'])}' if side.get('pool') else ''}."
               + (" The land for this turn is still to be played." if side.get("land_drop") is True else "")]
        for zone, title in (("creatures", "creatures"), ("others", "other permanents")):
            if side[zone]:
                out += [f" {your} {title}:", *(f"  {self.permanent(i)}" for i in _list(side[zone]))]
        if side["hand"]:
            out.append(f" {your} hand:" if who == "you" else " Cards you have seen in their hand:")
            out += [f"  {self.name(i)} {value(self.card(i).get('cost') or 'land')}"
                    + "".join(f", or {a.get('name') or a['how']} {a['cost']}" for a in _list(self.card(i).get("also")) if a["cost"])
                    for i in _list(side["hand"])]
        if side.get("top"):
            out.append(f" On top of {your.lower()} library, the next one first: {', '.join(self.name(i) for i in _list(side['top']))}")
        for zone in ("graveyard", "exile"):
            if side[zone]:
                out.append(f" {your} {zone} ({len(_list(side[zone]))}): {self.names(side[zone])}")
        return out

    def combat(self) -> list[str]:
        fight = self.board.get("combat")
        if not isinstance(fight, dict) or _unsure(fight) or not fight["lanes"]:
            return []
        by = "Your" if fight["by"] == "you" else "Their"
        out = [f"{by} attack ({'not declared yet' if fight['stage'] == 'placing' else fight['stage']}):"]
        for lane in _list(fight["lanes"]):
            stopped = ", ".join(self.name(b) for b in _list(lane["blockers"]))
            ends = ["it dies"] * (lane["dies"] is True) + [f"{self.name(k)} dies" for k in _list(lane["kills"])]
            out.append(f"  {self.name(lane['attacker'])} attacks {self.name(lane['at'])}, "
                       f"{f'blocked by {stopped}' if stopped else 'not blocked'}"
                       + (f": {self.span(lane['through'], lane.get('most'))} damage gets through" if lane["through"] is not None else "")
                       + (" if nobody blocks it" if lane.get("open") else "")
                       + "".join(f", {e}" for e in ends))
        if fight.get("result") and not _unsure(fight["result"]):
            result = fight["result"]
            you, foe = (result.get("between", {}).get(who, (result[who], None)) for who in ("you", "foe"))
            out.append(f"  If nothing else is done it ends with you at {self.span(*you)} life and them at {self.span(*foe)}.")
            out += [f"  {x['n']} {x['name']} comes to {'your' if x['by'] == 'you' else 'their'} side with it." for x in result.get("comes", ())]
        return out

    @staticmethod
    def span(least: Any, most: Any = None) -> str:
        """A number, or the least and the most it can come to while a choice on the way stands open."""
        return value(least) if most is None or most == least else f"{value(least)} to {value(most)}"

    def say(self) -> str:
        b = self.board
        whose = "your turn" if b["active"] == "you" else "their turn"
        out = [f"Turn {value(b['turn'])}, {whose}, {_STEPS.get(b['step'], '?') if isinstance(b['step'], str) else '?'}."]
        waiting = [f"  {value(i['name'])} ({'yours' if i['by'] == 'you' else 'theirs'}, {value(i['kind'])})"
                   + (f" on {', '.join(self.name(t) for t in i['targets'])}" if i["targets"] else "") + f": {value(i['text'])}"
                   for i in _list(b["stack"]) if isinstance(i, dict) and not _unsure(i)]
        if waiting:
            out += ["Waiting to happen, the next one first:", *waiting]
        out += self.side("you") + self.side("foe") + self.combat()
        ask = b.get("ask")
        if isinstance(ask, dict) and ask.get("prompt"):
            out.append(f"You are asked: {value(ask['prompt'])}")
        return "\n".join(out)


def tell(board: dict[str, Any]) -> str:
    return _Teller(board).say()
