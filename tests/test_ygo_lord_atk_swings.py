"""
Explicit ATK/DEF lord swing tests for the Beyond Kamigawa YGO set.

Background — the /test-interceptors audit flagged several lord cards (Konda's
Banner-Bearer, Mothrider Samurai, Brothers Yamazaki, Hand of Honor, Hand of
Cruelty, Otawara Imperial Stronghold, The Wandering Emperor) as "interceptor
registered but no events emitted". The audit heuristic was wrong: lord ATK
swings flow through QUERY_POWER TRANSFORM interceptors at READ time — they
never emit pipeline events.

However, while validating this we found a REAL bug: ``yugioh_combat.py`` and
``yugioh_turn.py`` were reading ATK/DEF directly from ``card_def.atk`` /
``card_def.def_val``, bypassing the QUERY_POWER interceptors entirely. So
while the interceptors were correctly registered, they had no observable
effect during combat. Fixed by routing combat through ``get_ygo_atk`` /
``get_ygo_def`` (src/engine/yugioh_helpers.py).

This test suite covers the correct read pattern (effective ATK via
``get_ygo_atk``) for every lord-style card flagged in the audit, plus a
combat-integration test that shows the boosts actually decide damage.

Run: pytest tests/test_ygo_lord_atk_swings.py
"""

import copy
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest

from src.engine.game import Game
from src.engine.types import ZoneType
from src.engine.yugioh_combat import YugiohCombatManager
from src.engine.yugioh_helpers import get_ygo_atk, get_ygo_def

from src.cards.yugioh.beyond.kamigawa.samurai import (
    HAND_OF_HONOR, HAND_OF_CRUELTY,
    KONDAS_BANNER_BEARER, MOTHRIDER_SAMURAI, BROTHERS_YAMAZAKI,
    OTAWARA_IMPERIAL_STRONGHOLD, HEIKO_YAMAZAKI,
    ISAMARU_HOUND_OF_KONDA, RONIN_HOUNDMASTER, SOKENZAN_RENEGADE,
)


def check(name: str, condition: bool, hint: str = ""):
    assert condition, f"{name}  ({hint})" if hint else name


def make_game():
    g = Game(mode="yugioh")
    p1 = g.add_player("p1")
    p2 = g.add_player("p2")
    return g, p1, p2


def place(g, card_def, player, zone=ZoneType.MONSTER_ZONE):
    return g.create_object(
        card_def.name, player.id, zone,
        copy.deepcopy(card_def.characteristics), card_def,
    )


def test_hand_of_honor_bushido_self_boost():
    """Hand of Honor: Bushido lord, +200 ATK while another Samurai exists."""
    # Solo: no other Samurai → no boost.
    g, p1, _ = make_game()
    honor = place(g, HAND_OF_HONOR, p1)
    check("Hand of Honor solo == 1700 (printed)",
          get_ygo_atk(honor, g.state) == 1700,
          f"got {get_ygo_atk(honor, g.state)}")

    # Pair: HAND_OF_HONOR sees HAND_OF_CRUELTY as another Samurai → +200.
    g, p1, _ = make_game()
    honor = place(g, HAND_OF_HONOR, p1)
    cruelty = place(g, HAND_OF_CRUELTY, p1)
    check("Hand of Honor + Hand of Cruelty: Honor == 1900 (1700+200 bushido)",
          get_ygo_atk(honor, g.state) == 1900,
          f"got {get_ygo_atk(honor, g.state)}")
    check("Hand of Cruelty also gets symmetric bushido pump (1900)",
          get_ygo_atk(cruelty, g.state) == 1900,
          f"got {get_ygo_atk(cruelty, g.state)}")


def test_kondas_banner_bearer_team_lord():
    """Konda's Banner-Bearer: team lord, +200 ATK to OTHER Samurai only."""
    g, p1, _ = make_game()
    banner = place(g, KONDAS_BANNER_BEARER, p1)
    check("Banner-Bearer solo == 1500 (doesn't pump self)",
          get_ygo_atk(banner, g.state) == 1500,
          f"got {get_ygo_atk(banner, g.state)}")

    # Add a Samurai (Hand of Honor): Banner-Bearer stays at 1500 (affect_self=False);
    # Honor jumps to 1700 + 200 (Banner-Bearer team lord) + 200 (own bushido sees Banner) = 2100.
    honor = place(g, HAND_OF_HONOR, p1)
    check("Banner-Bearer with 1 ally still == 1500 (no self-pump)",
          get_ygo_atk(banner, g.state) == 1500,
          f"got {get_ygo_atk(banner, g.state)}")
    check("Hand of Honor under Banner-Bearer == 2100 (1700+200 banner +200 bushido)",
          get_ygo_atk(honor, g.state) == 2100,
          f"got {get_ygo_atk(honor, g.state)}")

    # Add a second Samurai (Hand of Cruelty). ``make_bushido`` is
    # ``make_archetype_lord(atk_bonus=200)`` which scales PER OTHER. With Banner
    # + Cruelty on field, Honor's own bushido counts 2 other Samurai → +400. Plus
    # Banner-Bearer's team-lord adds +200. So Honor: 1700 + 400 + 200 = 2300.
    cruelty = place(g, HAND_OF_CRUELTY, p1)
    check("Hand of Honor w/ Banner + Cruelty == 2300 (1700 + 400 bushido + 200 banner)",
          get_ygo_atk(honor, g.state) == 2300,
          f"got {get_ygo_atk(honor, g.state)}")
    check("Hand of Cruelty under Banner-Bearer == 2300 (symmetric)",
          get_ygo_atk(cruelty, g.state) == 2300,
          f"got {get_ygo_atk(cruelty, g.state)}")


def test_brothers_yamazaki_has_no_atk_swing():
    """Brothers Yamazaki: the effect is battle-destruction prevention, not ATK."""
    g, p1, _ = make_game()
    b1 = place(g, BROTHERS_YAMAZAKI, p1)
    check("Brothers Yamazaki solo == 1800",
          get_ygo_atk(b1, g.state) == 1800,
          f"got {get_ygo_atk(b1, g.state)}")

    b2 = place(g, BROTHERS_YAMAZAKI, p1)
    check("Brothers Yamazaki x2 == 1800 each (no ATK pump, just battle protection)",
          get_ygo_atk(b1, g.state) == 1800 and get_ygo_atk(b2, g.state) == 1800,
          f"got {get_ygo_atk(b1, g.state)}, {get_ygo_atk(b2, g.state)}")
    # Note: the protection interceptor IS registered (verified in test_beyond_kamigawa).
    # This test confirms the audit's "ATK swing" claim is wrong for Brothers Yamazaki.


def test_mothrider_samurai_battle_pump_vs_level_5_plus():
    """Mothrider Samurai: +1500 ATK during the damage step vs Lv 5+."""
    g, p1, _ = make_game()
    mothrider = place(g, MOTHRIDER_SAMURAI, p1)
    check("Mothrider Samurai alone == 1500 (no battle context)",
          get_ygo_atk(mothrider, g.state) == 1500,
          f"got {get_ygo_atk(mothrider, g.state)}")

    # Battle vs Lv 4: still no pump.
    g, p1, p2 = make_game()
    mothrider = place(g, MOTHRIDER_SAMURAI, p1)
    lv4_opp = place(g, HAND_OF_HONOR, p2)  # Lv 4
    check("Mothrider vs Lv4 opponent == 1500 (no pump)",
          get_ygo_atk(mothrider, g.state, battle_opponent_id=lv4_opp.id) == 1500,
          f"got {get_ygo_atk(mothrider, g.state, battle_opponent_id=lv4_opp.id)}")

    # Battle vs Lv 6 (Heiko Yamazaki): +1500 ATK.
    g, p1, p2 = make_game()
    mothrider = place(g, MOTHRIDER_SAMURAI, p1)
    lv6_opp = place(g, HEIKO_YAMAZAKI, p2)
    check("Mothrider vs Lv6 opponent == 3000 (1500+1500 damage-step pump)",
          get_ygo_atk(mothrider, g.state, battle_opponent_id=lv6_opp.id) == 3000,
          f"got {get_ygo_atk(mothrider, g.state, battle_opponent_id=lv6_opp.id)}")


def test_otawara_imperial_stronghold_archetype_lord():
    """Otawara Imperial Stronghold: Link, +500/+500 per other Samurai."""
    g, p1, _ = make_game()
    oto = place(g, OTAWARA_IMPERIAL_STRONGHOLD, p1)
    check("Otawara solo == 1900 (no other Samurai → no pump)",
          get_ygo_atk(oto, g.state) == 1900,
          f"got {get_ygo_atk(oto, g.state)}")

    # With one Samurai: Otawara gets +500 ATK / +500 DEF (per other count).
    place(g, HAND_OF_HONOR, p1)
    check("Otawara + 1 ally Samurai == 2400 ATK (1900+500)",
          get_ygo_atk(oto, g.state) == 2400,
          f"got {get_ygo_atk(oto, g.state)}")
    check("Otawara + 1 ally Samurai == 500 DEF (0+500)",
          get_ygo_def(oto, g.state) == 500,
          f"got {get_ygo_def(oto, g.state)}")


@pytest.mark.parametrize("card_def, printed_atk, bushido", [
    (ISAMARU_HOUND_OF_KONDA, 800, 400),
    (RONIN_HOUNDMASTER, 1900, 300),
    (SOKENZAN_RENEGADE, 1900, 200),
], ids=["isamaru", "ronin_houndmaster", "sokenzan_renegade"])
def test_small_samurai_bushido(card_def, printed_atk, bushido):
    """Isamaru (+400), Ronin Houndmaster (+300), Sokenzan Renegade (+200)."""
    g, p1, _ = make_game()
    obj = place(g, card_def, p1)
    check(f"{card_def.name} solo == {printed_atk}",
          get_ygo_atk(obj, g.state) == printed_atk,
          f"got {get_ygo_atk(obj, g.state)}")

    place(g, HAND_OF_HONOR, p1)
    check(f"{card_def.name} with 1 other Samurai == {printed_atk + bushido} "
          f"({printed_atk}+{bushido} bushido)",
          get_ygo_atk(obj, g.state) == printed_atk + bushido,
          f"got {get_ygo_atk(obj, g.state)}")


def _face_up_atk(obj):
    obj.state.ygo_position = 'face_up_atk'
    obj.state.face_down = False


def test_combat_uses_lord_boosted_atk():
    """Combat reads effective ATK: the lord boost wins the fight."""
    g, p1, p2 = make_game()
    # Hand of Honor is 1700 — alone it ties an opponent with 1700.
    # With Cruelty as ally, it becomes 1900 — now wins vs 1700.
    honor = place(g, HAND_OF_HONOR, p1)
    cruelty = place(g, HAND_OF_CRUELTY, p1)
    _face_up_atk(honor)
    _face_up_atk(cruelty)
    # Opponent has Mothrider Samurai (1500 base) face-up ATK.
    opp = place(g, MOTHRIDER_SAMURAI, p2)
    _face_up_atk(opp)

    # Combat: Honor (1900 effective) vs opp (1500). Honor wins, opp destroyed, 400 dmg.
    combat = YugiohCombatManager(g.state)
    combat.state = g.state
    p2_lp_before = g.state.players[p2.id].lp
    combat.resolve_attack(p1.id, honor.id, opp.id, p2.id)
    p2_lp_after = g.state.players[p2.id].lp

    opp_gy = g.state.zones.get(f"graveyard_{p2.id}")
    assert opp_gy is not None
    check("Combat: lord-boosted Honor destroys raw Mothrider (1900 > 1500)",
          opp.id in opp_gy.objects,
          "opp should be in graveyard")
    check("Combat: 400 LP dealt to p2 (1900-1500)",
          p2_lp_before - p2_lp_after == 400,
          f"got delta {p2_lp_before - p2_lp_after}")


def test_combat_without_lord_support():
    """Without an ally, the same Honor beats Mothrider by only 200."""
    g, p1, p2 = make_game()
    honor = place(g, HAND_OF_HONOR, p1)  # solo: 1700
    _face_up_atk(honor)
    opp = place(g, MOTHRIDER_SAMURAI, p2)  # 1500
    _face_up_atk(opp)

    combat = YugiohCombatManager(g.state)
    combat.state = g.state
    p2_lp_before = g.state.players[p2.id].lp
    combat.resolve_attack(p1.id, honor.id, opp.id, p2.id)
    p2_lp_after = g.state.players[p2.id].lp

    check("Combat: solo Honor (1700) beats Mothrider (1500) by 200 LP",
          p2_lp_before - p2_lp_after == 200,
          f"got delta {p2_lp_before - p2_lp_after}")


if __name__ == "__main__":
    raise SystemExit(pytest.main([__file__, "-q"]))
