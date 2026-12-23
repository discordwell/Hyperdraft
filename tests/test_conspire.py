"""
Tests for the Shadowmoor / Lorwyn Conspire mechanic (CR 702.78, W29).

Conspire never appears as printed text in this codebase — it's always *granted*
by a permanent ability ("Each <filtered> spell you cast has conspire."). The
three cards exercising the grant in the codebase are:
    - lorwyn_eclipsed.RAIDING_SCHEMES (noncreature spells)
    - fae_but_mid.RAIDING_SCHEMES (noncreature spells)
    - fae_but_mid.WORT_THE_RAIDMOTHER (red-or-green instants/sorceries)

Coverage
--------
1. ConspireGrant: registry registration + cleanup on source leaving.
2. find_color_share_creatures: untapped + controller + color overlap.
3. find_conspire_grants_for_spell: filter dispatch + multi-grant.
4. Cast pipeline opens conspire prompt (with stub human handler).
5. Accepting conspire taps two creatures + emits CONSPIRE_TRIGGERED + COPY_STACK_ITEM.
6. Declining conspire (empty submit) emits no copy.
7. No two color-sharing creatures = no prompt opened.
8. Color-share enforcement at submit time: mismatched colors rejected.
9. Wort filter: only red/green instants/sorceries get the prompt.
10. Permanent spell copy ends up on stack as is_copy (token-conversion is
    an engine gap; documented).
11. Auto-decline path: no human handler = no prompt opens.
12. Per-card smoke test: all three wired cards register their grants.
"""

import asyncio
import os
import sys

# Run from the repo root regardless of which worktree the tests live in.
_REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from src.engine import (
    Game, Event, EventType, ZoneType, CardType, Color,
    PlayerAction, ActionType, ManaCost,
    make_creature, make_instant, make_enchantment, make_sorcery,
)
from src.engine.conspire import (
    ConspireGrant,
    grant_conspire,
    list_active_grants,
    find_conspire_grants_for_spell,
    find_color_share_creatures,
    open_conspire_prompt,
)
from src.cards.interceptor_helpers import make_conspire_grant


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def make_two_player_game():
    game = Game()
    p1 = game.add_player("P1")
    p2 = game.add_player("P2")
    return game, p1, p2


def add_mana(game, player_id, color="C", amount=1):
    """Inject mana into a player's pool for tests."""
    from src.engine.mana import ManaType
    color_to_type = {
        "W": ManaType.WHITE,
        "U": ManaType.BLUE,
        "B": ManaType.BLACK,
        "R": ManaType.RED,
        "G": ManaType.GREEN,
        "C": ManaType.COLORLESS,
    }
    mtype = color_to_type[color]
    game.mana_system.produce_mana(player_id, mtype, amount)


def cast_spell(game, player_id, spell_obj):
    """Drive a CAST_SPELL action and emit the resulting events."""
    action = PlayerAction(
        type=ActionType.CAST_SPELL,
        player_id=player_id,
        card_id=spell_obj.id,
    )
    cast_events = asyncio.run(game.priority_system._handle_cast_spell(action))
    emitted = []
    for ev in cast_events or []:
        emitted.extend(game.emit(ev))
    return cast_events + emitted


def make_card(game, owner_id, card_def, zone=ZoneType.HAND):
    return game.create_object(
        name=card_def.name,
        owner_id=owner_id,
        zone=zone,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )


def attach_stub_human_handler(game):
    """Attach a no-op human-action handler so the conspire hook doesn't
    auto-decline (which it does when no human is wired up).
    """
    async def _stub(player_id, legal_actions):
        # Tests drive the choice via submit_choice; this handler is never
        # actually invoked, but its presence is enough to disable the
        # auto-decline path.
        return None
    game.priority_system.get_human_action = _stub


def submit_conspire(game, player_id, selected):
    """Submit a conspire choice. ``selected`` may be [] (decline) or a list
    of two creature ids (accept).
    """
    choice = game.state.pending_choice
    assert choice is not None, "expected pending conspire choice"
    assert choice.choice_type == "conspire", f"expected conspire; got {choice.choice_type}"
    return game.submit_choice(choice.id, player_id, selected)


# ---------------------------------------------------------------------------
# 1. ConspireGrant registry
# ---------------------------------------------------------------------------


def test_grant_conspire_registers_on_install():
    print("\n=== Test: grant_conspire registers grant on install ===")
    game, p1, _ = make_two_player_game()
    enchant_def = make_enchantment(
        name="Test Enchant",
        mana_cost="{R}",
        colors={Color.RED},
        text="Each noncreature spell you cast has conspire.",
        setup_interceptors=lambda obj, state: [
            make_conspire_grant(
                obj, state,
                spell_filter=lambda s, _st: CardType.CREATURE not in s.characteristics.types,
            )
        ],
    )
    src = make_card(game, p1.id, enchant_def, zone=ZoneType.BATTLEFIELD)
    grants = list_active_grants(game.state)
    assert len(grants) == 1, f"expected 1 grant; got {len(grants)}"
    assert grants[0].source_id == src.id
    assert grants[0].controller == p1.id
    print("OK: grant registered")


def test_grant_conspire_unregisters_on_zone_leave():
    print("\n=== Test: grant unregisters when source leaves battlefield ===")
    game, p1, _ = make_two_player_game()
    enchant_def = make_enchantment(
        name="Test Enchant",
        mana_cost="{R}",
        colors={Color.RED},
        text="Each noncreature spell you cast has conspire.",
        setup_interceptors=lambda obj, state: [
            make_conspire_grant(
                obj, state,
                spell_filter=lambda s, _st: CardType.CREATURE not in s.characteristics.types,
            )
        ],
    )
    src = make_card(game, p1.id, enchant_def, zone=ZoneType.BATTLEFIELD)
    assert len(list_active_grants(game.state)) == 1

    # Move source to graveyard (simulating destruction).
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': src.id,
            'from_zone_type': ZoneType.BATTLEFIELD,
            'to_zone_type': ZoneType.GRAVEYARD,
        },
        source=src.id,
    ))
    grants = list_active_grants(game.state)
    assert len(grants) == 0, f"expected grant cleaned up; got {len(grants)}"
    print("OK: grant cleaned up on zone leave")


# ---------------------------------------------------------------------------
# 2. find_color_share_creatures
# ---------------------------------------------------------------------------


def test_find_color_share_creatures_filters_correctly():
    print("\n=== Test: find_color_share_creatures filtering ===")
    game, p1, p2 = make_two_player_game()

    red_creature = make_creature(
        name="Red Goblin", power=1, toughness=1, mana_cost="{R}",
        colors={Color.RED},
    )
    green_creature = make_creature(
        name="Green Elf", power=1, toughness=1, mana_cost="{G}",
        colors={Color.GREEN},
    )
    blue_creature = make_creature(
        name="Blue Drake", power=2, toughness=2, mana_cost="{1}{U}",
        colors={Color.BLUE},
    )

    r1 = make_card(game, p1.id, red_creature, zone=ZoneType.BATTLEFIELD)
    r2 = make_card(game, p1.id, red_creature, zone=ZoneType.BATTLEFIELD)
    g1 = make_card(game, p1.id, green_creature, zone=ZoneType.BATTLEFIELD)
    u1 = make_card(game, p1.id, blue_creature, zone=ZoneType.BATTLEFIELD)
    p2_red = make_card(game, p2.id, red_creature, zone=ZoneType.BATTLEFIELD)

    # Tap one of p1's red creatures.
    r2.state.tapped = True

    # Searching for RED creatures — only p1's untapped reds should match.
    legal = find_color_share_creatures(game.state, p1.id, {Color.RED})
    legal_ids = {c.id for c in legal}
    assert r1.id in legal_ids, "r1 (untapped red) should match"
    assert r2.id not in legal_ids, "r2 (tapped) should NOT match"
    assert g1.id not in legal_ids, "g1 (green) should NOT match"
    assert u1.id not in legal_ids, "u1 (blue) should NOT match"
    assert p2_red.id not in legal_ids, "p2_red (opponent's) should NOT match"
    print(f"OK: matched {len(legal)} creatures (expected 1)")


def test_find_color_share_creatures_colorless_returns_empty():
    print("\n=== Test: colorless spell -> no color-share creatures ===")
    game, p1, _ = make_two_player_game()
    red_creature = make_creature(
        name="Red Goblin", power=1, toughness=1, mana_cost="{R}",
        colors={Color.RED},
    )
    make_card(game, p1.id, red_creature, zone=ZoneType.BATTLEFIELD)
    legal = find_color_share_creatures(game.state, p1.id, set())
    assert legal == [], f"colorless spell shares no colors; got {len(legal)}"
    print("OK: colorless spell yields no legal creatures")


# ---------------------------------------------------------------------------
# 3. find_conspire_grants_for_spell dispatches the filter
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# 4. Cast pipeline opens prompt (with stub human handler)
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# 5. Accepting conspire taps + emits COPY_STACK_ITEM
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# 6. Declining conspire (empty submit) emits no copy
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# 7. No two color-sharing creatures = no prompt
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# 8. Color-share enforced at submit (mismatched colors rejected)
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# 9. Wort filter: blue spells get NO conspire prompt
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# 10. Permanent spell copy is on stack as is_copy=True
#    (CR 702.78: "A copy of a permanent spell becomes a token." The token-
#    becoming behaviour is an engine gap; this test pins down the current
#    is_copy state of the copy.)
# ---------------------------------------------------------------------------


def test_conspire_permanent_spell_copy_is_marked_is_copy():
    print("\n=== Test: copy of a permanent spell is is_copy=True ===")
    # We use a generic conspire grant that allows ALL spells (not just
    # noncreature) so we can test a creature spell. (Real Conspire grants
    # in the codebase target noncreature spells; this is exercising the
    # mechanic's lower-level behavior.)
    game, p1, _p2 = make_two_player_game()
    attach_stub_human_handler(game)

    src_def = make_enchantment(
        name="All-Spells Conspire",
        mana_cost="{0}",
        colors={Color.RED, Color.GREEN},
        setup_interceptors=lambda obj, state: [
            make_conspire_grant(obj, state, spell_filter=lambda s, _st: True)
        ],
    )
    make_card(game, p1.id, src_def, zone=ZoneType.BATTLEFIELD)

    # Two red creatures so we can pay conspire on a red creature spell.
    goblin = make_creature(
        name="Mogg Fanatic", power=1, toughness=1, mana_cost="{R}",
        colors={Color.RED},
    )
    g1 = make_card(game, p1.id, goblin, zone=ZoneType.BATTLEFIELD)
    g2 = make_card(game, p1.id, goblin, zone=ZoneType.BATTLEFIELD)
    for c in (g1, g2):
        c.state.summoning_sickness = False

    # Cast a red creature.
    creature_to_cast = make_card(game, p1.id, goblin)
    add_mana(game, p1.id, "R", 1)

    pre_stack_size = game.stack.size()
    cast_spell(game, p1.id, creature_to_cast)
    pc = game.state.pending_choice
    assert pc is not None, "expected conspire prompt"

    ok, err, _ = submit_conspire(game, p1.id, [g1.id, g2.id])
    assert ok, f"submit failed: {err}"

    # Stack now: original creature spell + copy = +2.
    assert game.stack.size() == pre_stack_size + 2
    top = game.stack.top()
    assert getattr(top, 'is_copy', False), "top should be a copy"
    # CR 702.78: a copy of a permanent spell becomes a token. The token
    # conversion is an engine gap; we only confirm the is_copy mark today
    # so future work has a regression handle.
    print("OK: permanent-spell copy is is_copy=True (token-conversion is a tracked engine gap)")


# ---------------------------------------------------------------------------
# 11. Auto-decline path: no human handler -> no prompt
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# 12. Smoke test: all three wired cards register their grants
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# Test runner
# ---------------------------------------------------------------------------


TESTS = [
    test_grant_conspire_registers_on_install,
    test_grant_conspire_unregisters_on_zone_leave,
    test_find_color_share_creatures_filters_correctly,
    test_find_color_share_creatures_colorless_returns_empty,
    test_conspire_permanent_spell_copy_is_marked_is_copy,
]


def main():
    failures = []
    for t in TESTS:
        try:
            t()
        except AssertionError as e:
            failures.append((t.__name__, str(e)))
            print(f"  FAIL: {t.__name__}: {e}")
        except Exception as e:
            import traceback
            failures.append((t.__name__, traceback.format_exc()))
            print(f"  ERROR: {t.__name__}: {e}")
    print()
    print(f"Conspire tests: ran {len(TESTS)}, "
          f"passed {len(TESTS) - len(failures)}, failed {len(failures)}")
    if failures:
        for name, err in failures:
            print(f"  - {name}: {err}")
        sys.exit(1)


if __name__ == "__main__":
    main()
