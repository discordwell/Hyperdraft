"""Yu-Gi-Oh!'s one rules path (PLAN §1.3): the engine's checks, and the legal list that holds exactly what
the engine takes.

The engine reads a card's activation rule (``card_def.ygo_activation``, YGO-14's, read by name) before
anything moves; a refusal reads as a person says it.
"""
from __future__ import annotations

import ast
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from src.cards.yugioh.ygo_optimized import ARMED_DRAGON_LV5, TRIBE_INFECTING_VIRUS
from src.cards.yugioh.ygo_starter import DARK_HOLE, LUSTER_DRAGON, MONSTER_REBORN
from src.engine.game import make_ygo_monster, make_ygo_spell
from src.engine.types import CardType, EventType, ZoneType
from src.engine.yugioh_helpers import make_ygo_ignition_effect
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


STUB_ENGINE = make_ygo_monster("Stub Engine", atk=1000, def_val=1000, level=4, ygo_monster_type="Effect")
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
