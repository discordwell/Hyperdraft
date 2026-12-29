"""Whether an answer could change anything that stands on the table now: gone through for every instant and every ability
of the eight decks (2026-12-24). A creature that can take +1/+0 had stopped the match in an attack it stayed home from,
twice in their turn before any attack, and in a block it died in either way.

``matters`` holds what a seat could do against the moment it could do it at. Where it does nothing, or does as much later,
at the blocks or their end step, where the seat is asked again, it is no reason to ask:

    kind     what it does                           their spell or ability        their attack          the blocks            their end step
    spell    counters a spell                       a spell, if it can be         -                     -                     -
    early    no blocks for one, no counters for one -                             -                     -                     -
    wakes    makes a land fight this turn           -                             one it could block    -                     if it stays a creature
    brings   a creature at once                     -                             yes                   -                     yes
    untaps   another permanent                      -                             a tapped creature     -                     - (all untap next)
    pumps    its creature, this turn                damage, if it gets tougher    - (at the blocks)     a fight it changes    -
    grows    its creature, for good                 the same                      - (at the blocks)     a fight it changes    yes
    shields  its side's creatures                   what would kill one           - (at the blocks)     one that would die    -
    draws    cards, a land, life                    a hand or library goes        with landfall         with landfall         yes
    frees    what it keeps in exile                 -                             -                     -                     if it keeps nothing
    empties  a graveyard                            what goes for a card there    -                     its own fight         yes
    razes    a land                                 -                             a land that attacks   a land that fights    yes
    strikes  all else: it kills, wounds, sends back what it goes for would grow,  yes                   yes                   yes
                                                    is what theirs goes for, or
                                                    will act as combat begins

A last chance is always one: whatever hits this seat for all the life it has left, and whatever takes away the very card
that could still do something. And what can only go for one's own is never a reason.
"""
from __future__ import annotations

import re
from dataclasses import replace
from typing import Any, Iterable, Optional

from src.engine.queries import has_ability, is_creature
from src.engine.stack import StackItemType
from src.engine.turn import Phase
from src.engine.types import CardType, ZoneType

_KINDS = tuple((kind, re.compile(words, re.I)) for kind, words in (
    ("spell", r"^counter target (\w+ )?spell"),
    ("early", r"can't be blocked this turn|can't be countered"),
    ("wakes", r"this land becomes"),
    ("untaps", r"untap another target"),
    ("razes", r"destroy target (nonbasic )?land"),
    ("empties", r"exile target cards? from (a|target player's) graveyard"),
    ("pumps", r"^this creature (gets? \+|gains? )[^.]*until end of turn\.?$"),
    ("grows", r"^put (a|\w+) \+1/\+1 counters? on this creature\.?$"),
    ("shields", r"you control gains? (indestructible|hexproof)"),
))
_DRAWS = re.compile(r"\bdraw|look at the top|\bscry|\bsurveil|search your library|you gain \d+ life", re.I)
_ACTS = re.compile(r"\btarget|\bdamage|destroy|\beach\b|\ball\b|create", re.I)     # what it takes to be more than cards or life for oneself
_LETS_GO = re.compile(r"sacrifice this (enchantment|artifact|creature)", re.I)
_SAVES = re.compile(r"\breturn target|phases? out|hexproof|indestructible|protection from", re.I)
_THROUGH = re.compile(r"\bblight\b|sacrifice a (creature|permanent)", re.I)
_LANDFALL = re.compile(r"whenever a land you control enters", re.I)
_CASTING = re.compile(r"\bprowess\b|whenever you cast", re.I)

_ASIDE = re.compile(r"\([^)]*\)")
_SIZE = re.compile(r"\+(\d+)/\+(\d+)")
_COUNTERS = re.compile(r"put (\w+) \+1/\+1", re.I)
_MANY = {"a": 1, "two": 2, "three": 3}
_COST = re.compile(r"\{(\w)\}")
_WOUND = re.compile(r"(\d+) damage|damage equal to|-(\d+)/-(\d+)", re.I)

_HARMS = re.compile(r"destroy|exile|damage|gets? -|\breturn|sacrifice", re.I)
_SWEEPS = re.compile(r"\b(destroy|exile|return|sacrifice)s? (all|each)\b(?! but)|damage to each|creatures get -", re.I)
_TAKES = re.compile(r"(opponents?|players?) (discards?|exiles? all)", re.I)
_GROWS = re.compile(r"\+[\dx]+/\+[\dx]+|\bdouble|\bexplores", re.I)
_LARGER = re.compile(r"gets? [+x]|\bdouble|(creatures?|permanents?|it) gains? ", re.I)
_COUNTED = re.compile(r"for each|the number of", re.I)
_TRADES = re.compile(r"\bfights?\b|equal to (its|their) power", re.I)
_WHILE = re.compile(r"until this \w+ leaves", re.I)
_BEGINS = re.compile(r"at the beginning of combat on your turn", re.I)
_REMOVES = re.compile(r"\b(destroy|exile|return)s? ", re.I)
TIMES = 6       # as often as an ability is tried in a fight
UNTOLD = 8      # life from which a blow that does not say how hard it is may be the last


def effect(said: str) -> str:
    """What an ability does, without its name and its cost."""
    return said.rpartition(": ")[2] if re.match(r"Activate |\{", said) else said


def kind_of(game: Any, la: Any, said: str) -> str:
    does = effect(said)
    for kind, words in _KINDS:
        if words.search(does):
            return kind
    obj = game.state.objects.get(la.card_id or la.source_id or "")
    if obj is not None and _LETS_GO.search(does) and getattr(obj.state, "exiled_with_source", None):
        return "frees"
    if _DRAWS.search(does) and not _ACTS.search(does):
        return "draws"
    if "+ {" in said or obj is not None and la.card_id and not la.ability_id and CardType.CREATURE in obj.characteristics.types \
            and "target" not in _ASIDE.sub("", said):
        return "brings"     # a spell of several parts (a token, cards), or a creature with flash
    return "strikes"


def matters(game: Any, seat: str, la: Any, said: str, step: str, waits: bool) -> bool:
    """Whether what ``seat`` could do now could change anything now. ``said`` is what it says (``stops._text``), ``step``
    the moment's name (``stops.step_name``), ``waits`` whether the seat is asked again once blockers are declared."""
    kind = kind_of(game, la, said)
    own = game.turn_manager.active_player == seat
    if not game.stack.is_empty():
        return _against(game, seat, la, said, kind, game.stack.top())
    if step == "blockers":
        return _in_the_fight(game, seat, la, said, kind, own)
    if step == "attackers" and not own:
        return _before_blocks(game, seat, la, said, kind, waits)
    if step == "end" and not own:
        if kind in ("wakes", "strikes") and re.search(r"until end of turn|this turn", said, re.I):
            return False
        return kind not in ("spell", "early", "untaps", "pumps", "shields", "frees") and _goes_for_them(game, seat, la, said, kind)
    return True


# ---------------------------------------------------------------------------
# A spell or ability of theirs
# ---------------------------------------------------------------------------

def _against(game: Any, seat: str, la: Any, said: str, kind: str, item: Any) -> bool:
    from src.ai.mtg.words import item_text

    state, aimed = game.state, aimed_at(item)
    does = _ASIDE.sub("", item_text(game, item))     # a Map that is made tells what a Map does
    spell = item.type == StackItemType.SPELL
    if spell and re.search(r"\bcounter target [^.]*spell", said, re.I):
        return bool(getattr(item, "can_be_countered", True))
    if spell and re.search(r"\breturn target (spell|[^.]* or spell)\b", said, re.I):
        return True     # back in their hand it has done nothing, countered or not (a new player, 2026-12-29: seven lands open for a Jeskai Revelation)
    if kind in ("spell", "early", "wakes", "untaps"):
        return False
    if _last_blow(state, seat, does, aimed):
        return True
    mine = [i for i in aimed if i in state.objects and state.objects[i].controller == seat]
    harmed = {i for i in mine if state.objects[i].zone == ZoneType.BATTLEFIELD} if _HARMS.search(does) else set()
    if _SWEEPS.search(does):
        harmed.update(o.id for o in _creatures(game, seat))
    if la.source_id in harmed and kind not in ("pumps", "grows", "shields", "strikes"):
        return True     # it could never be used again
    if kind in ("pumps", "grows"):
        return la.source_id in harmed and _WOUND.search(does) is not None and _larger(said)[1] > 0
    if kind == "shields":
        return bool(harmed)
    if kind == "draws":
        return _TAKES.search(does) is not None
    if kind == "empties":
        return any(i in state.objects and state.objects[i].zone == ZoneType.GRAVEYARD for i in aimed)
    if kind != "strikes":
        return False
    if _SAVES.search(said) and (harmed or mine) or la.card_id and _TAKES.search(does) and "discard" in does.lower():
        return True
    if mine and (_TRADES.search(does) or _THROUGH.search(said)):
        return True
    goes = _targets(game, seat, la)
    if mine and _WHILE.search(does) and item.source_id in goes:
        return True     # gone before its ability happens, it takes nothing away
    theirs = {i for i in goes if i in state.objects and state.objects[i].controller != seat}
    if spell and any(i in theirs for i in aimed):
        return True     # its spell has nothing left to go for
    if game.turn_manager.active_player != seat and game.turn_manager.phase == Phase.PRECOMBAT_MAIN and any(
            _BEGINS.search(_words(state.objects[i])) and (_REMOVES.search(said) or _kills(game, said, i)) for i in theirs):
        return True     # once their combat begins it has done its work, dead or not
    return bool(_GROWS.search(does)) and (bool(theirs) and _COUNTED.search(does) is not None or any(_kills(game, said, i) for i in theirs))


def aimed_at(item: Any) -> list[str]:
    """What it is aimed at, by id."""
    from src.ai.mtg.port import _target_ids

    return [*_target_ids(item), *(getattr(item, "aimed_at", None) or ())]


def _last_blow(state: Any, seat: str, does: str, aimed: Iterable[str]) -> bool:
    """Whether it takes the seat's last life, as far as its words say how much it takes."""
    if seat not in aimed and not re.search(r"each (player|opponent)", does, re.I):
        return False
    takes = [int(n) for n in re.findall(r"(\d+) (?:damage|life)", does)]
    return max(takes, default=UNTOLD if "damage" in does else 0) >= state.players[seat].life


# ---------------------------------------------------------------------------
# A fight
# ---------------------------------------------------------------------------

def _before_blocks(game: Any, seat: str, la: Any, said: str, kind: str, waits: bool) -> bool:
    state, combat = game.state, game.combat_manager
    comes = [o for a in combat.combat_state.attackers if (o := state.objects.get(a.attacker_id)) is not None]
    if kind in ("spell", "early", "frees"):
        return False
    if kind == "wakes":
        flies = "flying" in said.lower() or "reach" in said.lower()
        return any(not has_ability(o, "cant_be_blocked", state) and (flies or not has_ability(o, "flying", state)) for o in comes)
    if kind == "untaps":
        return any(o.state.tapped and o.id != la.source_id for o in _creatures(game, seat))
    if kind == "razes":
        return any(CardType.LAND in o.characteristics.types for o in comes)
    if kind in ("pumps", "grows", "shields", "empties"):
        return not waits and bool(_creatures(game, seat))
    if kind == "draws":
        return _last_attack(game, seat, comes) or _finds_a_land(said) and _reads(game, seat, _LANDFALL)
    return _goes_for_them(game, seat, la, said, kind)


def _in_the_fight(game: Any, seat: str, la: Any, said: str, kind: str, own: bool) -> bool:
    from src.ai.mtg.combat import resolve

    state, blocks = game.state, game.combat_manager.combat_state.blockers
    if kind in ("spell", "early", "wakes", "untaps", "frees"):
        return False
    fight = declared(game)
    in_it = {i for pair in (*fight[1], *fight[2]) for i in pair}
    if kind in ("pumps", "grows"):
        return la.source_id in in_it and _changed(game, seat, la, said, fight)
    if not blocks and not (own and _LARGER.search(effect(said))):
        return False
    if kind == "razes":
        return any(CardType.LAND in state.objects[i].characteristics.types for i in in_it if i in state.objects)
    if kind == "empties":
        return la.source_id in in_it
    end = resolve(*fight)
    if kind == "shields":
        return any(state.objects[i].controller == seat for i in end.dead if i in state.objects)
    if kind in ("draws", "brings"):
        return seat in end.lost or bool(la.card_id) and any(
            _CASTING.search(_words(state.objects[i])) and state.objects[i].controller == seat for i in in_it if i in state.objects
        ) or _finds_a_land(said) and _reads(game, seat, _LANDFALL)
    return _goes_for_them(game, seat, la, said, kind)


def declared(game: Any) -> tuple[Any, tuple, tuple]:
    """The fight as it stands, for ``combat.resolve``: who is there, who attacks whom, who blocks whom."""
    from src.ai.mtg.combat import snapshot_of

    combat, there = game.combat_manager.combat_state, set(game.state.zones["battlefield"].objects)
    gone = {b.blocking_attacker_id for b in combat.blockers if b.blocker_id not in there}    # still blocked, and by nobody: it strikes no one
    return (snapshot_of(game, game.turn_manager.active_player),
            tuple((a.attacker_id, a.defending_player_id) for a in combat.attackers if a.attacker_id in there - gone),
            tuple((b.blocker_id, b.blocking_attacker_id) for b in combat.blockers if b.blocker_id in there))


def _changed(game: Any, seat: str, la: Any, said: str, fight: tuple[Any, tuple, tuple]) -> bool:
    """Whether the fight ends otherwise when this creature is made larger, as often as the mana allows."""
    from src.ai.mtg.combat import KEYWORDS, resolve

    snapshot, attacks, blocks = fight
    power, toughness = _larger(said)
    words = effect(said).lower()
    gains = frozenset(k for k in KEYWORDS if k.replace("_", " ") in words)
    cost = sum(int(m) if m.isdigit() else 1 for m in _COST.findall(said.partition(": ")[2].rpartition(": ")[0]) if m != "T")
    mana = sum(int(v) for v in game.mana_system.get_available_mana(seat).values()) + int(game.mana_system.get_pool(seat).total())
    before = resolve(snapshot, attacks, blocks)
    for n in range(1, min(TIMES, mana // max(1, cost)) + 1):
        units = tuple(replace(u, power=u.power + n * power, toughness=u.toughness + n * toughness, keywords=u.keywords | gains)
                      if u.id == la.source_id else u for u in snapshot.units)
        after = resolve(replace(snapshot, units=units), attacks, blocks)
        if (after.dead, after.life, after.loyalty, after.lost) != (before.dead, before.life, before.loyalty, before.lost):
            return True
    return False


def _larger(said: str) -> tuple[int, int]:
    """By how much one use makes its creature larger."""
    does = effect(said)
    if (many := _COUNTERS.search(does)) is not None:
        n = _MANY.get(many[1].lower(), 1)
        return n, n
    size = _SIZE.search(does)
    return (int(size[1]), int(size[2])) if size is not None else (0, 0)


def _last_attack(game: Any, seat: str, comes: list) -> bool:
    """Whether these take the seat's last life if nobody stops them."""
    from src.engine.queries import get_power

    return sum(max(0, get_power(o, game.state)) * (2 if has_ability(o, "double_strike", game.state) else 1) for o in comes) >= game.state.players[seat].life


# ---------------------------------------------------------------------------
# What it can go for
# ---------------------------------------------------------------------------

def _goes_for_them(game: Any, seat: str, la: Any, said: str, kind: str) -> bool:
    """Whether it has anything but one's own things to go for."""
    if kind != "strikes" or _SAVES.search(said):
        return True
    goes = _targets(game, seat, la)
    return not goes or any(i != seat and (i not in game.state.objects or game.state.objects[i].controller != seat) for i in goes)


def _targets(game: Any, seat: str, la: Any) -> set[str]:
    """All that it could be aimed at as it is cast; empty where that is asked later or never."""
    from src.ai.mtg.port import priority_actions

    return {t for a in priority_actions(game, seat, [la]) for t in a.targets}


def _kills(game: Any, said: str, ident: str) -> bool:
    """Whether its damage is enough for this creature as it stands: once it has grown that may be too little."""
    from src.engine.queries import get_toughness

    obj = game.state.objects[ident]
    wound = [max(int(n) for n in found if n) if any(found) else 99 for found in _WOUND.findall(said)]
    return bool(wound) and is_creature(obj, game.state) and max(wound) >= get_toughness(obj, game.state) - obj.state.damage


def _creatures(game: Any, seat: str) -> list:
    state = game.state
    return [o for i in state.zones["battlefield"].objects if (o := state.objects[i]).controller == seat and is_creature(o, state)]


def _finds_a_land(said: str) -> bool:
    return re.search(r"search your library for a[^.]*land", said, re.I) is not None


def _words(obj: Any) -> str:
    return getattr(obj.card_def, "text", None) or ""


def _reads(game: Any, seat: str, words: Any) -> bool:
    """Whether something of the seat's on the battlefield says so."""
    state = game.state
    return any((o := state.objects[i]).controller == seat and words.search(_words(o)) is not None for i in state.zones["battlefield"].objects)
