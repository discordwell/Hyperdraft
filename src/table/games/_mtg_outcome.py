"""What a spell, an ability or a choice did, in words, read from the events of it. Who died of damage or of a toughness of
nothing is not among it: the table shows that by itself."""
from __future__ import annotations

from collections import Counter
from typing import Any, Iterable, Optional

from src.ai.mtg.words import Words, listed
from src.engine.types import EventStatus, EventType

_BY_THE_RULES = ("lethal_damage", "zero_toughness", "zero_loyalty", "legend_rule")     # not by the card
_HIDDEN = ("HAND", "LIBRARY")


def came_of(words: Words, events: Iterable[Any], own: Optional[str] = None) -> str:
    """Nothing when there is nothing to say that the board does not. Where the card ``own`` itself goes is not said."""
    state, reader = words.state, words.reader
    events = [e for e in events if e.status is not EventStatus.PREVENTED]
    said: dict[str, list[tuple[str, str]]] = {}     # what is said, of which: whose it is and its name
    left = {e.payload.get("object_id") for e in events if e.type == EventType.ZONE_CHANGE and _place(e.payload, "from") == "STACK"}
    shown = {e.payload.get("revealed") for e in events if e.type == EventType.EXPLORE}
    went = {e.payload.get("object_id") for e in events if e.type == EventType.ZONE_CHANGE}

    def say(what: str, ident: Optional[str] = None, known: bool = True, whose: bool = True) -> None:
        names = said.setdefault(what, [])
        obj = state.objects.get(ident or "")
        if ident in state.players:
            names.append(("", words.who(ident)))
        elif obj is not None and not (known or words.sees(ident)):
            names.append(("", "a card"))
        elif obj is not None:
            names.append(("your" if obj.controller == reader else "their", obj.name.removesuffix(" Token")) if whose else ("", obj.name.removesuffix(" Token")))

    for e in events:
        p = e.payload
        who, thing = p.get("player") or p.get("controller"), p.get("target") or p.get("object_id")
        they, n = "you" if who == reader else "they", p.get("resolved_count", p.get("amount", 1))
        match e.type:
            case EventType.DAMAGE if n > 0 and not p.get("is_combat"):
                say(f"{n} damage to {{}}", thing)
            case EventType.COUNTER_REMOVED if n > 0 and p.get("from_damage"):    # a planeswalker's loyalty
                say(f"{n} damage to {{}}", thing)
            case EventType.LIFE_CHANGE if n:
                say(f"{they} {'gain' if n > 0 else 'lose'} {abs(n)} life")
            case EventType.DRAW if n:
                say(f"{they} draw {n if n > 1 else 'a card'}")
            case EventType.OBJECT_DESTROYED if p.get("reason") not in _BY_THE_RULES:
                say("{} destroyed", thing)
            case EventType.COUNTER_SPELL if p.get("ability_of"):
                say("the ability of {} countered", p["ability_of"])
            case EventType.COUNTER_SPELL if p.get("spell_id") in left:    # one that can't be countered stays
                say("{} countered", p.get("spell_id"))
            case EventType.CREATE_TOKEN:
                for ident in p.get("object_ids") or ():
                    say(f"{they} make {{}}", ident, whose=False)
            case EventType.OBJECT_CREATED if _place(p, "to") == "BATTLEFIELD":
                say(f"{they} make {{}}", thing, whose=False)
            case EventType.COUNTER_ADDED if n > 0 and p.get("counter_type") != "loyalty":
                say(f"{n if n > 1 else 'a'} {p['counter_type']} counter{'s' * (n > 1)} on {{}}", thing)
            case EventType.PT_MODIFICATION:
                say(f"{p.get('power_mod', 0):+d}/{p.get('toughness_mod', 0):+d} for {{}}", thing)
            case EventType.GRANT_KEYWORD if p.get("keyword") == "cant_be_blocked":
                say("{} can't be blocked", thing)
            case EventType.GRANT_KEYWORD if isinstance(p.get("keyword"), str):
                say(f"{p['keyword'].replace('_', ' ')} for {{}}", thing)
            case EventType.EXPLORE:
                say("{} explores", thing)
            case EventType.LIBSEARCH_REVEAL:
                say("{} from the library into the hand" if p.get("destination", "hand") == "hand" else "{} shown", thing)
            case EventType.DISCARD if thing and thing not in went:
                say("{} discarded", thing)
            case EventType.ZONE_CHANGE if p.get("reason") == "no_legal_targets":
                say("nothing left to aim at")
            case EventType.ZONE_CHANGE:
                was, to = _place(p, "from"), _place(p, "to")
                what = _moved(was, to)
                if what and thing != own:
                    say(what, thing, known=thing in shown or was not in _HIDDEN or (to not in _HIDDEN and not (thing in state.objects and state.objects[thing].state.face_down)))
    return ", ".join(what.replace("{}", _together(of)) for what, of in said.items() if of or "{}" not in what)


def _together(of: list[tuple[str, str]]) -> str:
    """"your Elk and Bear ×2 and their Wolf"."""
    out = []
    for whose in dict.fromkeys(w for w, _ in of):
        names = listed([name if n == 1 else f"{n} cards" if name == "a card" else f"{name} ×{n}" for name, n in Counter(name for w, name in of if w == whose).items()])
        out.append(f"{whose} {names}".strip())
    return listed(out)


def _place(payload: dict[str, Any], end: str) -> str:
    kind = payload.get(f"{end}_zone_type")
    return getattr(kind, "name", kind) or str(payload.get(f"{end}_zone") or "").partition("_")[0].upper()


def _moved(was: str, to: str) -> str:
    match was, to:
        case (_, "BATTLEFIELD"):
            return "{} comes into play"
        case ("STACK", "HAND"):
            return "{} back in the hand"
        case ("STACK", _):
            return ""
        case (_, "EXILE"):
            return "{} exiled"
        case ("LIBRARY", "HAND"):
            return "{} from the library into the hand"
        case (_, "HAND"):
            return "{} back in the hand"
        case (_, "LIBRARY"):
            return "{} into the library"
        case ("LIBRARY", "GRAVEYARD"):
            return "{} from the library into the graveyard"
        case ("HAND", "GRAVEYARD"):
            return "{} discarded"
    return ""
