"""Yu-Gi-Oh!'s one rules path (PLAN §1.3): the engine's checks, and the legal list that holds exactly what
the engine takes.

The engine reads a card's activation rule (``card_def.ygo_activation``, YGO-14's, read by name) before
anything moves; a refusal reads as a person says it.
"""
from __future__ import annotations

import ast
import asyncio
import itertools
import os
import random
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

import pytest

from src.ai.core.fork import fork
from src.cards.yugioh.decks import YGO_DECKS
from src.cards.yugioh.ygo_classic import BLUE_EYES_WHITE_DRAGON
from src.cards.yugioh.ygo_optimized import (
    ARMED_DRAGON_LV5, LAVA_GOLEM, POT_OF_GREED, PREMATURE_BURIAL, TRIBE_INFECTING_VIRUS,
)
from src.cards.yugioh.ygo_starter import (
    CALL_OF_THE_HAUNTED, DARK_HOLE, LUSTER_DRAGON, MIRROR_FORCE, MONSTER_REBORN, MYSTICAL_SPACE_TYPHOON,
    SOLEMN_JUDGMENT,
)
from src.engine import yugioh_legal_actions as L
from src.engine.game import Game, make_ygo_monster, make_ygo_spell
from src.engine.types import CardType, EventType, ZoneType
from src.engine.yugioh_helpers import make_ygo_ignition_effect
from src.engine.yugioh_legal_actions import legal_yugioh_actions
from src.engine.yugioh_turn import ygo_targets
from tests.test_yugioh_battle import _game, _place

ROOT = Path(__file__).resolve().parents[1]


# ---------------------------------------------------------------------------
# A stub activation rule, read by name as YGO-14's YgoActivation is
# ---------------------------------------------------------------------------

def _hand_monsters(state, pid, card) -> list[list[str]]:
    hand = state.zones[f"hand_{pid}"].objects
    return [[oid] for oid in hand if CardType.YGO_MONSTER in state.objects[oid].characteristics.types]


def _stub_refusal(state, pid, card, targets) -> str | None:
    options = _hand_monsters(state, pid, card)
    if not options:
        return f"{card.name} needs a monster in your hand."
    if targets and list(targets) not in options:
        return f"{card.name} discards a monster from your hand."
    return None


@dataclass(frozen=True)
class _Rule:
    options: Callable
    refusal: Callable


def _no_effect(obj, state):
    return []


def _stub_engine_setup(obj, state):
    return [make_ygo_ignition_effect(obj, _no_effect)]


# Its text holds a once-per-turn marker, which the list's old text test read as an effect to offer.
STUB_ENGINE = make_ygo_monster("Stub Engine", atk=1000, def_val=1000, level=4, ygo_monster_type="Effect",
                               text="Once per turn: discard a monster from your hand.")
STUB_ENGINE.setup_interceptors = _stub_engine_setup
STUB_ENGINE.ygo_activation = _Rule(_hand_monsters, _stub_refusal)

STUB_SPELL = make_ygo_spell("Stub Spell", resolve=lambda event, state: [])
STUB_SPELL.ygo_activation = _Rule(_hand_monsters, _stub_refusal)


def _act(g, pid, kind, card, targets=()):
    events = g.turn_manager._execute_action(pid, {"action_type": kind, "card_id": card.id,
                                                  "targets": list(targets)})
    return events, g.turn_manager.last_refusal


# ---------------------------------------------------------------------------
# The activation rule's reading
# ---------------------------------------------------------------------------

def test_a_monster_effect_whose_rule_has_no_option_is_refused_and_keeps_its_mark():
    g, a, b = _game()
    engine = _place(g, a.id, STUB_ENGINE, ZoneType.MONSTER_ZONE)
    spell = _place(g, a.id, DARK_HOLE, ZoneType.HAND)
    log = len(g.state.event_log)
    assert _act(g, a.id, "activate_monster_effect", engine) == ([], "Stub Engine needs a monster in your hand.")
    assert getattr(engine.state, "ignition_used_turn", None) is None
    assert (engine.zone, spell.zone, len(g.state.event_log)) == (ZoneType.MONSTER_ZONE, ZoneType.HAND, log)


def test_a_monster_effect_with_a_pick_its_rule_refuses_is_refused():
    g, a, b = _game()
    engine = _place(g, a.id, STUB_ENGINE, ZoneType.MONSTER_ZONE)
    _place(g, a.id, LUSTER_DRAGON, ZoneType.HAND)
    theirs = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    assert _act(g, a.id, "activate_monster_effect", engine, [theirs.id]) == (
        [], "Stub Engine discards a monster from your hand.")
    assert getattr(engine.state, "ignition_used_turn", None) is None


def test_a_monster_effect_with_a_legal_pick_is_taken_and_the_pick_reaches_the_event():
    g, a, b = _game()
    engine = _place(g, a.id, STUB_ENGINE, ZoneType.MONSTER_ZONE)
    pick = _place(g, a.id, LUSTER_DRAGON, ZoneType.HAND)
    events, reason = _act(g, a.id, "activate_monster_effect", engine, [pick.id])
    assert reason is None
    [activation] = [e for e in events if e.type == EventType.YGO_ACTIVATE_MONSTER_EFFECT]
    assert activation.payload["targets"] == [pick.id]
    assert engine.state.ignition_used_turn == 3


def test_a_spell_whose_rule_has_no_option_is_refused_before_it_leaves_the_hand():
    g, a, b = _game()
    spell = _place(g, a.id, STUB_SPELL, ZoneType.HAND)
    assert _act(g, a.id, "activate_spell", spell) == ([], "Stub Spell needs a monster in your hand.")
    assert spell.zone == ZoneType.HAND


def test_an_unpayable_tribe_infecting_virus_is_refused_with_its_reason():
    """YGO-14's Virus discards a card from its controller's hand: with none, the engine refuses it."""
    g, a, b = _game()
    virus = _place(g, a.id, TRIBE_INFECTING_VIRUS, ZoneType.MONSTER_ZONE)
    _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    assert _act(g, a.id, "activate_monster_effect", virus) == (
        [], "Tribe-Infecting Virus needs a card in your hand.")
    assert getattr(virus.state, "ignition_used_turn", None) is None


def test_an_unpayable_armed_dragon_lv5_is_refused_with_its_reason():
    """YGO-14's Armed Dragon LV5 discards a monster from its controller's hand: with only a Spell there,
    the engine refuses it."""
    g, a, b = _game()
    dragon = _place(g, a.id, ARMED_DRAGON_LV5, ZoneType.MONSTER_ZONE)
    _place(g, a.id, DARK_HOLE, ZoneType.HAND)
    _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    assert _act(g, a.id, "activate_monster_effect", dragon) == (
        [], "Armed Dragon LV5 needs a monster in your hand.")
    assert getattr(dragon.state, "ignition_used_turn", None) is None


# ---------------------------------------------------------------------------
# The reasons a person reads
# ---------------------------------------------------------------------------

def test_monster_reborn_with_no_target_asks_for_one_in_nine_words():
    g, a, b = _game()
    reborn = _place(g, a.id, MONSTER_REBORN, ZoneType.HAND)
    assert _act(g, a.id, "activate_spell", reborn) == ([], "Pick a monster in either Graveyard, with room.")


WHAT = "one two three four five six seven eight"  # a stub `what` of 8 words, the most YGO-14 writes
NAME = "Zaborg the Thunder Monarch"  # a stub name of 4 words: every served card's name but 3 has at most 4
REASON_FILES = ("src/engine/yugioh_turn.py", "src/engine/yugioh_legal_actions.py")


def _words(text: str) -> int:
    """PLAN §3.2: a word is a token with a letter."""
    return sum(1 for token in text.split() if re.search(r"[A-Za-z]", token))


def _rendered(node: ast.expr) -> list[str]:
    """A reason expression as the text a person reads: ``what`` as the 8-word stub, a card's name as the
    4-word stub, a number as 2, each branch of a conditional on its own."""
    if isinstance(node, ast.IfExp):
        return _rendered(node.body) + _rendered(node.orelse)
    if isinstance(node, ast.BoolOp):  # ``reason or "a fallback"``
        return [text for value in node.values for text in _rendered(value)]
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return [node.value]
    if isinstance(node, ast.JoinedStr):
        texts = [""]
        for part in node.values:
            if isinstance(part, ast.Constant):
                options = [part.value]
            elif "what" in ast.unparse(part.value):
                options = [WHAT]
            elif "name" in ast.unparse(part.value):
                options = [NAME]
            else:
                options = _rendered(part.value) or ["2"]
            texts = [text + option for text in texts for option in options]
        return texts
    return []


def _reasons(path: str) -> list[str]:
    """Every reason the file can give: what it passes to ``_refuse``, returns from a ``*refusal*`` function,
    stores in ``last_refusal``, or answers as ``(False, reason, ...)``."""
    found: list[ast.expr] = []
    for fn in ast.walk(ast.parse((ROOT / path).read_text())):
        if not isinstance(fn, (ast.FunctionDef, ast.AsyncFunctionDef)):
            continue
        for node in ast.walk(fn):
            if isinstance(node, ast.Call) and getattr(node.func, "attr", getattr(node.func, "id", "")) == "_refuse":
                found += node.args[:1]
            elif isinstance(node, ast.Return) and "refusal" in fn.name and node.value is not None:
                found.append(node.value)
            elif isinstance(node, ast.Assign) and any(getattr(t, "attr", "") == "last_refusal" for t in node.targets):
                found.append(node.value)
            elif (isinstance(node, ast.Tuple) and len(node.elts) >= 2 and isinstance(node.elts[0], ast.Constant)
                  and node.elts[0].value is False):
                found.append(node.elts[1])
    return sorted({text for node in found for text in _rendered(node) if text})


def test_every_reason_a_person_reads_is_at_most_10_words():
    reasons = [r for path in REASON_FILES for r in _reasons(path)]
    assert len(reasons) >= 35, reasons
    long = {r: _words(r) for r in reasons if _words(r) > 10}
    assert not long, long
    wrapping = {r: _words(r) - _words(WHAT) for r in reasons if WHAT in r}
    assert wrapping and all(extra <= 2 for extra in wrapping.values()), wrapping


# ---------------------------------------------------------------------------
# The legal list holds what the engine takes: the cases the old text list got wrong
# ---------------------------------------------------------------------------

def _set(g, pid, card_def, turns_set=1):
    obj = _place(g, pid, card_def, ZoneType.SPELL_TRAP_ZONE)
    obj.state.face_down = True
    obj.state.turns_set = turns_set
    return obj


def _offers(g, pid, card) -> list[tuple[str, list, list]]:
    """(type, tributes, targets) of each listed packet action of ``card``."""
    return [(x["type"], x["payload"].get("tribute_ids", []), x["payload"].get("targets", []))
            for x in legal_yugioh_actions(g, pid) if x["payload"].get("card_id") == card.id]


def test_lava_golem_is_listed_only_with_two_of_the_opponents_monsters():
    g, a, b = _game()
    golem = _place(g, a.id, LAVA_GOLEM, ZoneType.HAND)
    for _ in range(2):
        _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    theirs = [_place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE) for _ in range(3)]
    pairs = [[x.id, y.id] for x, y in itertools.combinations(theirs, 2)]
    assert _offers(g, a.id, golem) == [("YGO_NORMAL_SUMMON", pair, []) for pair in pairs]
    taken = g.turn_manager._execute_action(a.id, {"action_type": "normal_summon", "card_id": golem.id,
                                                  "tribute_ids": pairs[0]})
    assert taken and golem.controller == b.id


def test_a_set_spells_activation_is_listed():
    """A set Quick-Play Spell from an earlier turn, and a Normal Spell set this turn, activate from the field."""
    g, a, b = _game()
    typhoon = _set(g, a.id, MYSTICAL_SPACE_TYPHOON)
    pot = _set(g, a.id, POT_OF_GREED, turns_set=0)
    theirs = _set(g, b.id, DARK_HOLE)
    assert ("YGO_ACTIVATE_SPELL", [], [theirs.id]) in _offers(g, a.id, typhoon)
    assert _offers(g, a.id, pot) == [("YGO_ACTIVATE_SPELL", [], [])]


def test_premature_burial_is_listed_as_a_revive_of_each_monster_in_its_owners_graveyard():
    g, a, b = _game()
    burial = _place(g, a.id, PREMATURE_BURIAL, ZoneType.HAND)
    _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    dead = [_place(g, a.id, card, ZoneType.GRAVEYARD) for card in (LUSTER_DRAGON, BLUE_EYES_WHITE_DRAGON)]
    _place(g, b.id, LUSTER_DRAGON, ZoneType.GRAVEYARD)
    activations = [targets for kind, _t, targets in _offers(g, a.id, burial) if kind == "YGO_ACTIVATE_SPELL"]
    assert activations == [[obj.id] for obj in dead]


def test_a_face_up_continuous_trap_is_not_listed():
    g, a, b = _game()
    call = _place(g, a.id, CALL_OF_THE_HAUNTED, ZoneType.SPELL_TRAP_ZONE)  # face-up: already active
    _place(g, a.id, LUSTER_DRAGON, ZoneType.GRAVEYARD)
    _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    assert [o for o in _offers(g, a.id, call) if o[0] == "YGO_ACTIVATE_TRAP"] == []


def test_an_untargeted_mirror_force_and_solemn_judgment_are_listed():
    """Neither declares a target, and the engine takes each with none in a Main Phase."""
    g, a, b = _game()
    mirror, solemn = _set(g, a.id, MIRROR_FORCE), _set(g, a.id, SOLEMN_JUDGMENT)
    _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, "face_down_def")
    assert _offers(g, a.id, mirror) == [("YGO_ACTIVATE_TRAP", [], [])]
    assert _offers(g, a.id, solemn) == [("YGO_ACTIVATE_TRAP", [], [])]


def test_magic_cylinder_with_no_attacker_is_refused_and_not_listed():
    """The board of ``yugioh-magic-cylinder-on-own-turn``: Magic Cylinder targets an attacker, and nothing attacks."""
    from tests.ai.yugioh.puzzle_setup import build, load_positions

    built = build(next(p for p in load_positions() if p["id"] == "yugioh-magic-cylinder-on-own-turn"))
    g, seat, cylinder = built.game, built.seat, built.game.state.objects[built.labels["cylinder"]]
    assert _offers(g, seat, cylinder) == []
    assert _act(g, seat, "activate_trap", cylinder) == (
        [], "Pick a face-up Attack Position monster your opponent controls.")
    assert cylinder.state.face_down


def test_no_listed_action_enters_a_battle_phase_the_engine_has_no_move_for():
    """Main Phase 1's move to the Battle Phase is ``end_phase``, the move the engine takes."""
    g, a, b = _game()
    _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    listed = legal_yugioh_actions(g, a.id)
    assert "YGO_ENTER_BATTLE" not in {x["type"] for x in listed}
    assert [x["label"] for x in listed if x["type"] == "YGO_END_PHASE"] == ["To the Battle Phase"]


def test_a_monster_effect_whose_rule_has_no_option_is_not_listed():
    g, a, b = _game()
    engine = _place(g, a.id, STUB_ENGINE, ZoneType.MONSTER_ZONE)
    _place(g, a.id, DARK_HOLE, ZoneType.HAND)
    assert [o for o in _offers(g, a.id, engine) if o[0] == "YGO_ACTIVATE_MONSTER_EFFECT"] == []
    pick = _place(g, a.id, LUSTER_DRAGON, ZoneType.HAND)
    assert [o for o in _offers(g, a.id, engine) if o[0] == "YGO_ACTIVATE_MONSTER_EFFECT"] == [
        ("YGO_ACTIVATE_MONSTER_EFFECT", [], [pick.id])]


@pytest.mark.parametrize("card_def, payable", [(TRIBE_INFECTING_VIRUS, DARK_HOLE), (ARMED_DRAGON_LV5, LUSTER_DRAGON)],
                         ids=["tribe-infecting-virus", "armed-dragon-lv5"])
def test_an_unpayable_cost_is_not_listed_and_a_payable_one_is_listed_once_per_pick(card_def, payable):
    """YGO-14's activation rule on the real cards: with nothing its cost takes, no activation is listed; with
    a card it takes, one activation per pick (the rule's options), each taken."""
    g, a, b = _game()
    monster = _place(g, a.id, card_def, ZoneType.MONSTER_ZONE)
    _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    if card_def is ARMED_DRAGON_LV5:
        _place(g, a.id, DARK_HOLE, ZoneType.HAND)  # a Spell: no monster to discard
    effects = lambda: [o for o in _offers(g, a.id, monster) if o[0] == "YGO_ACTIVATE_MONSTER_EFFECT"]  # noqa: E731
    assert effects() == []
    pick = _place(g, a.id, payable, ZoneType.HAND)
    assert effects() == [("YGO_ACTIVATE_MONSTER_EFFECT", [], [pick.id])]
    assert _act(g, a.id, "activate_monster_effect", monster, [pick.id])[0]
    assert pick.zone == ZoneType.GRAVEYARD


# ---------------------------------------------------------------------------
# The property: over positions from seeded games, the list holds exactly what the engine takes
# ---------------------------------------------------------------------------

STRIDE = 25  # a position at every 25th bot decision


class _Seats:
    """Both seats' legacy bots, with a hook before each main or battle decision."""

    def __init__(self, adapters, before):
        self.adapters, self.before = adapters, before

    def get_main_phase_action(self, pid, state, turn_state):
        self.before(pid)
        return self.adapters[pid].get_main_phase_action(pid, state, turn_state)

    def get_battle_action(self, pid, state, turn_state):
        self.before(pid)
        return self.adapters[pid].get_battle_action(pid, state, turn_state)

    def should_enter_battle(self, pid, state):
        return self.adapters[pid].should_enter_battle(pid, state)


def _positions(count: int) -> list[tuple[str, object]]:
    """(seat, a fork) at every ``STRIDE``-th bot decision of seeded games until ``count``: every ordered pairing
    of the eight served decks in turn, game ``i`` seeded ``1000 + i`` (the global ``random`` and
    ``state.rng_seed``), both seats the legacy hard bot with their deck's strategy (YGO-5's census seeds)."""
    from src.ai.yugioh_adapter import YugiohAIAdapter

    keys = list(YGO_DECKS)
    out: list[tuple[str, object]] = []
    for i in range(len(keys) ** 2):
        if len(out) >= count:
            break
        random.seed(1000 + i)
        g = Game(mode="yugioh")
        adapters = {}
        for name, key in (("A", keys[i // len(keys)]), ("B", keys[i % len(keys)])):
            player = g.add_player(name)
            g.setup_yugioh_player(player, YGO_DECKS[key].main, YGO_DECKS[key].extra)
            adapters[player.id] = YugiohAIAdapter(difficulty="hard")
            adapters[player.id].strategy = YGO_DECKS[key].strategy
        g.state.rng_seed = 1000 + i
        tm = g.turn_manager
        tm.ai_players = set(adapters)
        asked = [0]

        def before(pid, g=g, tm=tm, asked=asked):
            if asked[0] % STRIDE == 0 and len(out) < count:
                handler, tm.ygo_ai_handler = tm.ygo_ai_handler, None  # the fork holds no hook
                out.append((pid, fork(g)))
                tm.ygo_ai_handler = handler
            asked[0] += 1

        tm.set_ai_handler(_Seats(adapters, before))

        async def play(tm=tm):
            await tm.setup_game()
            for _ in range(60):
                if tm._check_game_over() or len(out) >= count:
                    break
                await tm.run_turn()
        asyncio.run(play())
    return out


def _zone(state, key):
    zone = state.zones.get(key)
    return [oid for oid in (zone.objects if zone else ()) if oid is not None]


def _universe(g, seat: str) -> list[tuple[tuple, dict]]:
    """A bounded universe of the seat's moves now, as (key, the engine's action dict): every card the seat holds
    or controls, each kind that card could be, with no target, each card on the field or in a Graveyard as its
    one target (and, for a card with an activation rule, each card in the hand and each ordered pair of
    monsters), every tribute set of monsters on either field up to the count it needs (2 for a Level 7 or a
    declaration of 2); in a Battle Phase, each attacker at nothing and at each card on the field.

    An activation that names no target (a card with no declaration and no activation rule, a monster effect with
    no rule) takes any ids as the same move (``_same_move``), so it is tried with no target and with one."""
    state = g.state
    opp = g.turn_manager._get_opponent(seat)
    field = [o for p in (seat, opp) for k in ("monster_zone", "spell_trap_zone", "field_spell_zone")
             for o in _zone(state, f"{k}_{p}")]
    monsters = [o for p in (seat, opp) for o in _zone(state, f"monster_zone_{p}")]
    singles = field + [o for p in (seat, opp) for o in _zone(state, f"graveyard_{p}")]
    hand = _zone(state, f"hand_{seat}")
    if L.decision(g).kind == "battle":
        return [(("declare_attack", att, tgt), {"action_type": "declare_attack", "attacker_id": att, "target_id": tgt})
                for att in _zone(state, f"monster_zone_{seat}") for tgt in [None, *field]]
    out = []
    mine = hand + [o for k in ("monster_zone", "spell_trap_zone", "field_spell_zone") for o in _zone(state, f"{k}_{seat}")]
    for cid in mine:
        obj = state.objects[cid]
        types, card_def = obj.characteristics.types, obj.card_def
        declared = ygo_targets(card_def)
        if CardType.YGO_MONSTER in types and cid in hand:
            pairs = (getattr(card_def, "level", 0) or 0) >= 7 or any(t.count == 2 for t in declared)
            for tributes in [()] + [(m,) for m in monsters] + (list(itertools.combinations(monsters, 2)) if pairs else []):
                for kind in ("normal_summon", "set_monster"):
                    out.append(((kind, cid, frozenset(tributes), ()),
                                {"action_type": kind, "card_id": cid, "tribute_ids": list(tributes)}))
        if CardType.YGO_MONSTER in types and cid not in hand:
            for kind in ("flip_summon", "change_position"):
                out.append(((kind, cid, frozenset(), ()), {"action_type": kind, "card_id": cid}))
        if cid in hand and types & {CardType.YGO_SPELL, CardType.YGO_TRAP}:
            out.append((("set_spell_trap", cid, frozenset(), ()), {"action_type": "set_spell_trap", "card_id": cid}))
        kind = ("activate_spell" if CardType.YGO_SPELL in types else "activate_trap" if CardType.YGO_TRAP in types
                else None if cid in hand else "activate_monster_effect")
        if kind is None:
            continue
        rule = getattr(card_def, "ygo_activation", None) is not None
        aims = rule or (bool(declared) and kind != "activate_monster_effect")
        lists = [()] + [(o,) for o in (singles if aims else singles[:1])]
        if rule:
            lists += [(o,) for o in hand if o != cid] + list(itertools.permutations(monsters, 2))
        elif any(t.count == 2 for t in declared):
            lists += list(itertools.combinations(singles, 2))
        out += [((kind, cid, frozenset(), picks), {"action_type": kind, "card_id": cid, "targets": list(picks)})
                for picks in lists]
    return out


def _key(action: "L.YgoAction") -> tuple:
    if action.kind == "declare_attack":
        return ("declare_attack", action.card, action.target)
    return (action.kind, action.card, frozenset(action.tributes), action.targets)


def _same_move(g, seat: str, key: tuple) -> tuple:
    """The listed move a taken universe action is. Two cases name no move of their own: an activation of a
    card that declares no target and has no activation rule takes any ids and names no target (YgoTarget's
    contract), so it is the activation with none; and an activation rule's card sent with no pick pays with its
    first option (YgoActivation's contract), so it is the activation with that pick."""
    kind, card = key[0], key[1]
    if not kind.startswith("activate"):
        return key
    obj = g.state.objects[card]
    rule = getattr(obj.card_def, "ygo_activation", None)
    if rule is not None:
        options = rule.options(g.state, seat, obj)
        return key if key[3] or not options else (kind, card, frozenset(), tuple(options[0]))
    if kind == "activate_monster_effect" or not ygo_targets(obj.card_def):
        return (kind, card, frozenset(), ())
    return key


def _take(g, seat: str, action: dict) -> list:
    tm = g.turn_manager
    if action["action_type"] == "declare_attack":
        return tm._resolve_attack(seat, action["attacker_id"], action["target_id"], tm._get_opponent(seat))
    return tm._execute_action(seat, dict(action))


def _unchanged(g) -> tuple:
    state = g.state
    return (len(state.event_log), [(k, list(z.objects)) for k, z in state.zones.items()],
            [(o.zone, o.controller, o.state.face_down, o.state.ygo_position) for o in state.objects.values()])


def _list_against_engine(g, seat: str) -> tuple[set, set]:
    """(listed moves the engine refuses, moves of the universe the engine takes that are not listed)."""
    listed = {_key(a): a for a in L.legal_actions(g, seat) if a.kind not in ("end_phase", "end_turn")}
    universe = _universe(g, seat)
    taken: set = set()
    probe = fork(g)
    for key, action in universe:
        before = _unchanged(probe)
        if _take(probe, seat, action):
            taken.add(_same_move(g, seat, key))
            probe = fork(g)
        else:
            assert _unchanged(probe) == before, f"a refused {action} changed the game"
    for key in set(listed) - {key for key, _action in universe}:
        if _take(fork(g), seat, listed[key].engine_action()):
            taken.add(key)
    return set(listed) - taken, taken - set(listed)


@pytest.mark.parametrize("count", [20, 200])
def test_the_list_holds_exactly_what_the_engine_takes(count):
    """Over ``count`` positions of seeded games: every listed move applied to a fork is taken (returns events),
    and every move of the bounded universe the engine takes on a fork is listed. Moves are compared as the
    engine takes them: a main decision's through ``_execute_action``, a battle declaration through the combat
    manager."""
    positions = _positions(count)
    assert len(positions) == count
    refused, missing = [], []
    for seat, g in positions:
        bad, absent = _list_against_engine(g, seat)
        name = lambda oid: g.state.objects[oid].name if oid in g.state.objects else oid  # noqa: E731
        refused += [(k[0], name(k[1])) for k in bad]
        missing += [(k[0], name(k[1])) for k in absent]
    assert (refused, missing) == ([], [])


# ---------------------------------------------------------------------------
# One order in every interpreter
# ---------------------------------------------------------------------------

def _order_position():
    """Player A's Main Phase 1: five Luster Dragons (one name, one ATK) in slots 0-4, Blue-Eyes White Dragon
    (Level 8) and three Mystical Space Typhoons in the hand; B has a set card. A list that breaks these ties by
    a uuid4 id orders them one of 5! x 3! ways in a fresh interpreter."""
    g, a, b = _game()
    for _ in range(5):
        _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    for card in (BLUE_EYES_WHITE_DRAGON, *[MYSTICAL_SPACE_TYPHOON] * 3):
        _place(g, a.id, card, ZoneType.HAND)
    _set(g, b.id, DARK_HOLE)
    return g, a.id


ORDER_CHILD = r'''
import json
from src.ai.core.fork import game_ids, renumber
from src.engine.yugioh_legal_actions import legal_yugioh_actions
from tests.test_yugioh_legal_actions import _order_position
g, seat = _order_position()
places = [[key, list(zone.objects)] for key, zone in g.state.zones.items()]  # in the order the game made them
listed = [[x["label"], x["payload"]] for x in legal_yugioh_actions(g, seat)]
print(json.dumps(renumber([places, listed], game_ids(g))[1], sort_keys=True))
'''


def _listed_in_child(hash_seed: str) -> str:
    env = dict(os.environ, PYTHONHASHSEED=hash_seed, PYTHONPATH=str(ROOT))
    proc = subprocess.run([sys.executable, "-c", ORDER_CHILD], cwd=ROOT, env=env, capture_output=True, text=True,
                          timeout=600)
    assert proc.returncode == 0, proc.stderr[-3000:]
    return proc.stdout.strip().splitlines()[-1]


def test_one_position_lists_one_order_and_one_set_of_tributes_in_every_interpreter():
    """Two interpreters (``PYTHONHASHSEED`` 1 and 2, ids from ``uuid4`` as shipped) list the same moves in the
    same order, read with every id renumbered by its place (each zone's cards in turn, zones in the order the
    game made them); equal names and equal ATK tie by place."""
    first, second = _listed_in_child("1"), _listed_in_child("2")
    assert first == second
