"""Every served Hearthstone card whose text names a chosen target takes it from the move.

Regression tests (each failed at ce560a848): 43 served cards and two Hero
Powers whose text names a target or an option picked it themselves, from the
state's RNG, by their own rule or by a dialog after payment, and the legal list
offered a targeted spell once, at the target the legacy bot would pick, by
importing the bot.

The text rule (``names_a_choice``) is held here, beside the census that reads
it; ``test_hs7_spec`` reads it from this module.
"""

from __future__ import annotations

import inspect
import re
import subprocess
import sys
import textwrap

import pytest

from src.cards.hearthstone import basic, classic, warlock
from src.cards.hearthstone.decks import HEARTHSTONE_DECKS
from src.cards.hearthstone.frierenrift import FRIERENRIFT_DECKS, FRIERENRIFT_HERO_POWERS
from src.cards.hearthstone.hero_powers import HERO_POWERS
from src.cards.hearthstone.riftclash import RIFTCLASH_DECKS, RIFTCLASH_HERO_POWERS
from src.cards.hearthstone.stormrift import STORMRIFT_DECKS, STORMRIFT_HERO_POWERS
from src.engine.hearthstone_legal_actions import legal_hearthstone_actions
from src.engine.types import ZoneType

from tests.test_hearthstone_play import _game, _make, _set_mana

# --- The text rule ------------------------------------------------------------------------

_LEAD_INS = re.compile(r"^(?:\[AF:[^\]]*\]\s*)?(?:(?:Battlecry|Combo|Hero Power):\s*)?", re.I)
_VERBS = ("give", "deal", "destroy", "silence", "transform", "freeze", "restore", "return",
          "take", "change", "double", "swap", "copy")
_NOUNS = r"(?:minion|character|beast|murloc|demon|pirate|dragon|soldier|elemental|totem|mech)"
_NAMED = re.compile(rf"\b(?:a|an|another)\s+(?:[\w-]+\s+){{0,3}}?{_NOUNS}\b", re.I)
_BARE = re.compile(r"^(?:deal \d+ damage|restore \d+ health)[.,;]?$", re.I)
# "for each" counts an amount (Shield Slam's "for each Armor you have"); it does not choose the object.
_NOT_CHOSEN = re.compile(r"\b(?:random|all|(?<!for )each|adjacent)\b|your hero|the enemy hero|the highest-attack", re.I)


def _sentences(text: str) -> list[str]:
    text = re.sub(r"^\[AF:[^\]]*\]\s*", "", text.strip())
    return [s.strip() for s in re.split(r"(?<=[.;])\s+", text) if s.strip()]


def names_a_target(text: str) -> bool:
    """Some sentence, lead-in removed, is an order whose object is a chosen minion or character."""
    for sentence in _sentences(text):
        order = _LEAD_INS.sub("", sentence)
        if _NOT_CHOSEN.search(order):
            continue
        if _BARE.match(order):
            return True
        if order.split(" ", 1)[0].lower() in _VERBS and _NAMED.search(order):
            return True
    return False


def names_options(text: str) -> bool:
    return "choose one" in text.lower()


def names_a_choice(text: str) -> bool:
    """The HS-7 text rule: the card's text names a chosen target or options."""
    return names_a_target(text) or names_options(text)


# --- The served cards ----------------------------------------------------------------------

def served_cards() -> dict[str, object]:
    cards = {}
    for decks in (HEARTHSTONE_DECKS, STORMRIFT_DECKS, FRIERENRIFT_DECKS, RIFTCLASH_DECKS):
        for deck in decks.values():
            for card_def in deck:
                cards.setdefault(card_def.name, card_def)
    return cards


def served_hero_powers() -> dict[str, object]:
    powers = {}
    for table in (HERO_POWERS, STORMRIFT_HERO_POWERS, FRIERENRIFT_HERO_POWERS, RIFTCLASH_HERO_POWERS):
        for card_def in table.values():
            powers.setdefault(card_def.name, card_def)
    return powers


def _code(card_def) -> str:
    out = []
    for fn in (card_def.spell_effect, card_def.battlecry, card_def.setup_interceptors):
        if fn is None:
            continue
        try:
            out.append(inspect.getsource(fn))
        except (OSError, TypeError):
            pass
        # Hero Powers and minions wrap their effect in a builder's closure.
        for cell in getattr(fn, "__closure__", None) or ():
            inner = cell.cell_contents
            if callable(inner) and getattr(inner, "__module__", "").startswith("src.cards.hearthstone"):
                try:
                    out.append(inspect.getsource(inner))
                except (OSError, TypeError):
                    pass
    return "\n".join(out)


FLAGGED = sorted(name for name, card_def in {**served_cards(), **served_hero_powers()}.items()
                 if names_a_choice(card_def.text or ""))


def test_the_text_rule_flags_the_known_cards():
    """The rule reads the census the briefs counted: 55 served cards (HS-7's 54 and Shield Slam) and two Hero Powers."""
    flagged_cards = [n for n in FLAGGED if n in served_cards()]
    assert len(flagged_cards) == 55, flagged_cards
    assert sorted(n for n in FLAGGED if n in served_hero_powers()) == ["Fireblast", "Lesser Heal"]
    for name in ("Slam", "Execute", "Druid of the Claw", "SI:7 Agent", "Stark, Vanguard Guardian", "Shield Slam"):
        assert name in FLAGGED
    for name in ("Armorsmith", "Cinder Lance", "Knife Juggler", "Steady Shot", "Freezing Trap", "Swipe"):
        assert name not in FLAGGED


def test_no_served_card_picks_a_target_its_text_names():
    every = {**served_cards(), **served_hero_powers()}
    picks = {}
    for name in FLAGGED:
        code = _code(every[name])
        how = []
        if re.search(r"\.choice\(", code) and "random" not in (every[name].text or "").lower():
            how.append("draws its target from the RNG")
        if "create_choice_and_resolve" in code:
            how.append("opens a dialog")
        if how:
            picks[name] = how
    assert picks == {}


# --- Each flagged card is listed at each of two legal targets --------------------------------

def _two_target_position(card_def):
    """A game where ``card_def`` in seat A's hand has two legal targets or more.

    Seat A: a damaged Ogre, a Wisp, two Beasts and two Demons (six, so a minion
    still fits); seat B: a damaged Yeti, a damaged Ogre and two Wisps. Combo is
    on and seat A holds every Frierenrift affinity.
    """
    game, a, b = _game()
    _set_mana(a, 10)
    a.cards_played_this_turn = 1
    a.variant_resources = {"azure": 9, "ember": 9, "verdant": 9}   # Frierenrift's affinity
    board = {a.id: [classic.BOULDERFIST_OGRE, classic.WISP, basic.RIVER_CROCOLISK, basic.RIVER_CROCOLISK,
                    warlock.VOIDWALKER, warlock.VOIDWALKER],
             b.id: [classic.CHILLWIND_YETI, classic.BOULDERFIST_OGRE, classic.WISP, classic.WISP]}
    for owner, minions in board.items():
        for minion in minions:
            obj = _make(game, minion, owner, ZoneType.BATTLEFIELD)
            obj.state.summoning_sickness = False
            if minion in (classic.CHILLWIND_YETI, classic.BOULDERFIST_OGRE):
                obj.state.damage = 1
    card = _make(game, card_def, a.id, ZoneType.HAND)
    return game, a, card


@pytest.mark.parametrize("name", [n for n in FLAGGED if n in served_cards()])
def test_a_flagged_card_is_listed_at_two_targets(name):
    card_def = served_cards()[name]
    game, a, card = _two_target_position(card_def)
    listed = [x for x in legal_hearthstone_actions(game, a.id)
              if x["type"] == "HS_PLAY_CARD" and x["payload"]["card_id"] == card.id]
    targets = {tuple(x["payload"]["targets"]) for x in listed}
    choices = {x["payload"].get("choice") for x in listed}
    if names_options(card_def.text or ""):
        assert len(choices) >= 2, (name, choices)
    else:
        assert len(targets) >= 2, (name, targets)


# --- The legal list imports no bot -----------------------------------------------------------

def test_the_legal_list_imports_no_bot():
    probe = textwrap.dedent("""
        import copy, sys
        from src.cards.hearthstone import basic, classic, warlock
        from src.cards.hearthstone.hero_powers import HERO_POWERS
        from src.cards.hearthstone.heroes import HEROES
        from src.engine.game import Game
        from src.engine.hearthstone_legal_actions import legal_hearthstone_actions
        from src.engine.types import ZoneType
        game = Game(mode="hearthstone")
        a, b = game.add_player("A"), game.add_player("B")
        game.setup_hearthstone_player(a, HEROES["Mage"], HERO_POWERS["Mage"])
        game.setup_hearthstone_player(b, HEROES["Warrior"], HERO_POWERS["Warrior"])
        game.turn_manager.set_turn_order([a.id, b.id])
        game.state.active_player = a.id
        game.turn_manager.hs_turn_state.active_player_id = a.id
        game.create_object(name="Fireball", owner_id=a.id, zone=ZoneType.HAND,
                           characteristics=copy.deepcopy(classic.FIREBALL.characteristics), card_def=classic.FIREBALL)
        a.mana_crystals = a.mana_crystals_available = 4
        actions = legal_hearthstone_actions(game, a.id)
        assert any(x["type"] == "HS_PLAY_CARD" for x in actions)
        print(sorted(m for m in sys.modules if m.startswith("src.ai")))
    """)
    out = subprocess.run([sys.executable, "-c", probe], capture_output=True, text=True, check=True)
    assert out.stdout.strip().splitlines()[-1] == "[]"
