"""Census of the Magic decks the Draft door serves (`ALL_DECKS`).

A served card is keyed by its definition, as `DeckEntry` resolves it:
`f"{entry.domain or 'MTG'}::{entry.card_name}"` (43 names repeat across the
real sets, so a name alone is not a definition).

The census computes each served card's gaps from its definition and checks
them against `KNOWN_GAPS`, the committed table of what the engine does not
carry out, each with its owner: "MTG-6" for a real-set card, "ask 4" (the
owner's question about the fan-made sets, PLAN §6) for a custom one. A gap
not in the table fails, and so does an entry whose gap is gone: the unit that
wires a card deletes its entry in the same commit.

The gaps:

- `unwired`: a permanent with no live code (no `setup_interceptors` that is
  not all-inert, no `resolve`, `setup_in_hand` or `setup_in_graveyard`) whose
  rules text, reminder text stripped, holds a sentence that only code can
  carry out: a triggered ability, a static ability other than a keyword line,
  or an activated ability that is not a text mana ability. Sentences the
  engine carries out from the text without a setup do not count:
    * a keyword line of static keywords. `queries.has_ability`
      (src/engine/queries.py:192) applies them by name; at the wave-2 base it
      reads only keyword dicts and grants, and ENG-ZONE (wave 2) makes printed
      keywords count;
    * a keyword whose cost the cast path reads from the text: harmonize,
      flashback, mayhem, disturb, unearth, embalm, eternalize, escape,
      jump-start, retrace, delve (src/engine/priority.py:94-107) and warp
      (src/engine/warp.py:61);
    * a land's unconditional "This land enters tapped."
      (src/engine/priority.py:4648-4664);
    * a text mana ability: {T} in its cost and an effect that starts with
      "Add", with its "Activate only if ..." and "Spend this mana only ..."
      sentences. `PrioritySystem._get_activatable_abilities` offers it
      (src/engine/priority.py:2567-2577) from `_parse_text_abilities`
      (src/engine/priority.py:208), and `mana.parse_spend_restriction`
      (src/engine/mana.py:1323) reads the restriction;
    * a basic land type's ability, the reminder text "({T}: Add {G}.)" that
      `_parse_text_abilities` keeps (CR 305.6). Stripped here with the other
      reminder text.
  Every other sentence counts, keyword abilities the engine does not apply
  among them (Wither, Changeling, Mobilize, Crew, Equip, Evoke, Kicker on a
  permanent), and planeswalker loyalty abilities, whose text resolver reads
  only a few verbs (src/engine/priority.py:2545-2565). An instant or sorcery
  is judged by `text_fallback` and `untargeted` instead: its text is its own
  spell ability.
- `partial`: a card whose code carries out only part of its text. The
  census finds a setup some of whose effects (not all) return `[]`; the rest
  are listed by hand, each with the missing sentence quoted in its reason.
- `text_fallback`: an instant or sorcery with no `resolve`, resolved by the
  stack's first-match text resolver (src/engine/stack.py:776-780), which
  nothing has proved for the card.
- `untargeted`: an instant or sorcery whose text says "target" and that
  declares no `target_requirements`: it is cast with no target check (MTG-3).
- `mana_condition`: a text mana ability whose "Activate only if" clause is not
  one of the three forms the engine reads ("you control a(n) X [or a(n) Y]",
  "you control N or more [untapped] Xs", "there is a(n) X card in your
  graveyard"); the ability is then never offered.
- `unpayable_cost`: a text mana ability whose cost holds a part the mana path
  cannot pay. It pays {T}, mana, "Pay N life", sacrificing or exiling the
  source, removing counters from the source, tapping an untapped permanent
  you control and exiling a card from your graveyard; any other part
  ("Collect evidence", "Forage") keeps the ability off the list.
- `otj_xfail`: a served Outlaws of Thunder Junction card among the strict
  xfails of tests/test_otj_interceptors.py (`KNOWN_FAILURES`), each checked
  by hand; the reason says what fails.
- `custom_inert`: a served custom card whose setup is all-inert.

A setup is all-inert when its body, or every function defined inside it, is
`return []` (docstrings aside). An all-inert setup is not live code, so its
card is also judged by `unwired`.

The census reads the engine only through public paths: `Game`,
`create_object`, `emit`, `PrioritySystem.get_legal_actions` and the card
definitions.
"""

from __future__ import annotations

import ast
import asyncio
import inspect
import re
import textwrap
from collections import Counter
from functools import lru_cache
from pathlib import Path

import pytest

from src.cards import ALL_CARDS
from src.cards.set_registry import SET_REGISTRIES, SETS
from src.decks import ALL_DECKS, Deck, load_deck
from src.engine import ActionType, AttackDeclaration, Event, EventType, Game, PlayerAction
from src.engine.queries import get_power
from src.engine.types import CardType, ZoneType

REPO_ROOT = Path(__file__).resolve().parents[1]
DRAFT_PAGE = REPO_ROOT / "frontend" / "src" / "draft" / "mtg.ts"
OTJ_TEST = REPO_ROOT / "tests" / "test_otj_interceptors.py"

# The real Magic sets: every registry whose set type is a printed one.
REAL_SETS = [
    (code, cards) for code, cards in SET_REGISTRIES
    if SETS[code].set_type in ("standard", "universes_beyond")
]


# ---------------------------------------------------------------------------
# The served cards
# ---------------------------------------------------------------------------

def _resolve(entry, deck) -> list:
    one = Deck(name=deck.name, archetype=deck.archetype, colors=deck.colors,
               description="", mainboard=[entry])
    return load_deck(ALL_CARDS, one)


@lru_cache(maxsize=None)
def served_cards() -> dict:
    """{card key: CardDefinition} over every served deck's mainboard."""
    cards = {}
    for deck in ALL_DECKS.values():
        for entry in deck.mainboard:
            resolved = _resolve(entry, deck)
            if resolved:
                cards.setdefault(f"{entry.domain or 'MTG'}::{entry.card_name}", resolved[0])
    return cards


def is_custom(key: str) -> bool:
    return not key.startswith("MTG::")


def card_set(key: str, card_def):
    """The set a served card comes from: the deck entry's domain for a custom
    card, else the real set whose registry holds this very definition (the
    one `ALL_CARDS` keeps). None for a card from neither, such as the test
    set's Lightning Bolt."""
    if is_custom(key):
        return key.split("::", 1)[0]
    for code, cards in REAL_SETS:
        if cards.get(card_def.name) is card_def:
            return code
    return None


def is_basic_land(card_def) -> bool:
    return "Basic" in card_def.characteristics.supertypes


# ---------------------------------------------------------------------------
# Reading a setup and a card's text
# ---------------------------------------------------------------------------

def _returns_empty_list(fn: ast.FunctionDef) -> bool:
    body = [s for s in fn.body if not (isinstance(s, ast.Expr) and isinstance(s.value, ast.Constant))]
    return (len(body) == 1 and isinstance(body[0], ast.Return)
            and isinstance(body[0].value, ast.List) and not body[0].value.elts)


@lru_cache(maxsize=None)
def setup_shape(fn) -> str:
    """'inert' when the setup or every function defined in it is `return []`,
    'part' when some of those functions are, else 'live'."""
    top = ast.parse(textwrap.dedent(inspect.getsource(fn))).body[0]
    if not isinstance(top, ast.FunctionDef):
        return "live"
    inner = [f for f in ast.walk(top) if isinstance(f, ast.FunctionDef) and f is not top]
    if _returns_empty_list(top) or (inner and all(map(_returns_empty_list, inner))):
        return "inert"
    if any(map(_returns_empty_list, inner)):
        return "part"
    return "live"


def has_live_code(card_def) -> bool:
    if card_def.resolve or card_def.setup_in_hand or card_def.setup_in_graveyard:
        return True
    setup = card_def.setup_interceptors
    return setup is not None and setup_shape(setup) != "inert"


def is_spell(card_def) -> bool:
    types = card_def.characteristics.types
    return CardType.INSTANT in types or CardType.SORCERY in types


_REMINDER = re.compile(r"\s*\([^()]*\)")
_QUOTED = re.compile(r'"[^"]*"')
_LOYALTY = re.compile(r"^\[Loyalty: \d+\]\s*")
_SENTENCE = re.compile(r"\S[^.!]*(?:[.!]|$)")
# An activated ability: an optional ability word, then a cost and a colon.
_COST_THEN_COLON = re.compile(
    r"^(?:[^:—]+ — )?"
    r"(?:[+−-]?(?:\d+|X)"
    r"|(?:\{|(?:sacrifice|pay|discard|exile|remove|tap|untap|put|return|reveal"
    r"|blight|collect|forage|mill)\b)[^:]*)"
    r":",
    re.IGNORECASE,
)
_ABILITY_TAIL = re.compile(r"^(?:activate only|spend this mana only)\b", re.IGNORECASE)
_STATIC_KEYWORDS = (
    "flying|reach|trample|menace|first strike|double strike|deathtouch|lifelink"
    "|haste|vigilance|defender|hexproof|shroud|indestructible|flash"
)
_CAST_KEYWORDS = (
    "harmonize|flashback|mayhem|disturb|unearth|embalm|eternalize|escape"
    "|jump-start|retrace|delve|warp"
)
_KEYWORD = re.compile(
    rf"^(?:{_STATIC_KEYWORDS}|ward\s*(?:\{{[^}}]+\}})+|ward\s*—.+|(?:{_CAST_KEYWORDS})\b.*)$",
    re.IGNORECASE,
)
_ENTERS_TAPPED = re.compile(
    r"^(?:this\s+land|it)\s+enters\s+(?:the\s+battlefield\s+)?tapped\.?$", re.IGNORECASE,
)
_CONDITION = re.compile(r"\bactivate only if ([^.]+)", re.IGNORECASE)
_CONDITION_FORMS = (
    re.compile(r"^you control (?:\d+|one|two|three|four|five|six|seven) or more (?:untapped )?\S.*$", re.IGNORECASE),
    re.compile(r"^you control an? \S.*$", re.IGNORECASE),
    re.compile(r"^there is an? \S+ card in your graveyard$", re.IGNORECASE),
)
_PAYABLE_PARTS = (
    re.compile(r"^(?:\{[^}]+\})+$"),
    re.compile(r"^pay \d+ life$", re.IGNORECASE),
    re.compile(r"^(?:sacrifice|exile) this (?:artifact|creature|enchantment|land|permanent)$", re.IGNORECASE),
    re.compile(r"^remove (?:a|an|\d+|one|two|three) \S+ counters?$", re.IGNORECASE),
    re.compile(r"^tap an untapped (?:creature|permanent|artifact)(?: you control)?$", re.IGNORECASE),
    re.compile(r"^exile a card from your graveyard$", re.IGNORECASE),
)


def plain_text(card_def) -> str:
    return _REMINDER.sub("", card_def.text or "")


def ability_units(text: str) -> list:
    """The card's text as (words, kind), kind one of 'keyword',
    'enters_tapped', 'mana', 'activated' or 'other'."""
    units = []
    for raw in (text or "").splitlines():
        line = _LOYALTY.sub("", _REMINDER.sub("", raw).strip()).lstrip("•").strip()
        if not line or line == "//":
            continue
        if _ENTERS_TAPPED.match(line):
            units.append([line, "enters_tapped"])
            continue
        masked = _QUOTED.sub(lambda m: "\0" * len(m.group()), line)
        ability = None
        for match in _SENTENCE.finditer(masked):
            hidden = match.group().strip()
            words = line[match.start():match.end()].strip()
            if _COST_THEN_COLON.match(hidden):
                if ability:
                    units.append(ability)
                ability = [words, "activated"]
                continue
            if ability and _ABILITY_TAIL.match(hidden):
                ability[0] += " " + words
                continue
            if ability:
                units.append(ability)
                ability = None
            items = [i.strip() for i in re.split(r",\s*(?![^{]*\})", words.rstrip(".!")) if i.strip()]
            kind = "keyword" if items and all(_KEYWORD.match(i) for i in items) else "other"
            units.append([words, kind])
        if ability:
            units.append(ability)
    for unit in units:
        cost, _, effect = unit[0].partition(":")
        if unit[1] == "activated" and "{t}" in cost.lower() and effect.strip().lower().startswith("add"):
            unit[1] = "mana"
    return [tuple(u) for u in units]


def card_gaps(key: str, card_def) -> dict:
    """{gap: the sentence or fact that shows it} for one served card. `partial`
    comes only from the setup's shape here; KNOWN_GAPS lists the rest by hand."""
    gaps = {}
    units = ability_units(card_def.text)
    if is_spell(card_def):
        if card_def.resolve is None:
            gaps["text_fallback"] = "no resolve: the stack's text resolver runs its text"
        if re.search(r"\btarget\b", plain_text(card_def), re.IGNORECASE) and not card_def.target_requirements:
            gaps["untargeted"] = 'says "target" and declares no target_requirements'
    elif not has_live_code(card_def):
        unread = [words for words, kind in units if kind in ("activated", "other")]
        if unread:
            gaps["unwired"] = f'no live code: "{unread[0]}"'
    for words, kind in units:
        if kind != "mana":
            continue
        cost, _, effect = words.partition(":")
        condition = _CONDITION.search(effect)
        if condition and not any(f.match(condition.group(1).strip()) for f in _CONDITION_FORMS):
            gaps["mana_condition"] = f'unread clause: "{condition.group(0)}"'
        for part in (p.strip() for p in cost.split(",")):
            own = part.lower() in (f"sacrifice {card_def.name.lower()}", f"exile {card_def.name.lower()}")
            if part.upper() != "{T}" and not own and not any(p.match(part) for p in _PAYABLE_PARTS):
                gaps["unpayable_cost"] = f'unpaid cost: "{part}"'
    setup = card_def.setup_interceptors
    if setup is not None:
        shape = setup_shape(setup)
        if shape == "inert" and is_custom(key):
            gaps["custom_inert"] = "its setup's every effect returns []"
        if shape == "part":
            gaps["partial"] = "some of its setup's effects return []"
    if card_set(key, card_def) == "OTJ" and card_def.name in otj_known_failures():
        gaps["otj_xfail"] = otj_known_failures()[card_def.name]
    return gaps


@lru_cache(maxsize=None)
def otj_known_failures() -> dict:
    """`KNOWN_FAILURES` of tests/test_otj_interceptors.py, read from its source."""
    for node in ast.parse(OTJ_TEST.read_text(encoding="utf-8")).body:
        if isinstance(node, ast.Assign) and getattr(node.targets[0], "id", None) == "KNOWN_FAILURES":
            return ast.literal_eval(node.value)
    raise AssertionError("tests/test_otj_interceptors.py has no KNOWN_FAILURES")


def computed_gaps() -> set:
    return {(key, gap) for key, card_def in served_cards().items() for gap in card_gaps(key, card_def)}


# ---------------------------------------------------------------------------
# What the engine does not carry out, per served card: (key, gap) -> (owner, reason).
# ---------------------------------------------------------------------------

KNOWN_GAPS = {
    # unwired: 65
    ('FBM::Blood Crypt', 'unwired'): ('ask 4', 'no live code: "As Blood Crypt enters, you may pay 2 life."'),
    ('FBM::Boggart Ram-Gang', 'unwired'): ('ask 4', 'no live code: "Wither."'),
    ('FBM::Eclipsed Realms', 'unwired'): ('ask 4', 'no live code: "As Eclipsed Realms enters, choose a creature type."'),
    ('FBM::Firdoch Core', 'unwired'): ('ask 4', 'no live code: "Changeling."'),
    ('FBM::Hallowed Fountain', 'unwired'): ('ask 4', 'no live code: "As Hallowed Fountain enters, you may pay 2 life."'),
    ('FBM::Lys Alana Dignitary', 'unwired'): ('ask 4', 'no live code: "As an additional cost to cast this spell, behold an Elf or pay {2}."'),
    ('FBM::Overgrown Tomb', 'unwired'): ('ask 4', 'no live code: "As Overgrown Tomb enters, you may pay 2 life."'),
    ('FBM::Steam Vents', 'unwired'): ('ask 4', 'no live code: "As Steam Vents enters, you may pay 2 life."'),
    ('FBM::Temple Garden', 'unwired'): ('ask 4', 'no live code: "As Temple Garden enters, you may pay 2 life."'),
    ('FBM::Thoughtweft Lieutenant', 'unwired'): ('ask 4', 'no live code: "Other Kithkin you control get +1/+1."'),
    ("MTG::Agna Qel'a", 'unwired'): ('MTG-6', 'no live code: "This land enters tapped unless you control a basic land."'),
    ('MTG::Ba Sing Se', 'unwired'): ('MTG-6', 'no live code: "This land enters tapped unless you control a basic land."'),
    ('MTG::Bloodghast', 'unwired'): ('MTG-6', 'no live code: "This creature can\'t block."'),
    ('MTG::Bloodthorn Flail', 'unwired'): ('MTG-6', 'no live code: "Equipped creature gets +2/+1."'),
    ('MTG::Brightglass Gearhulk', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, you may search your library for up to two artifact, creature, and/or enchantment cards with mana value 1 or less, reveal them, put them into your hand, then shuffle."'),
    ('MTG::Burnout Bashtronaut', 'unwired'): ('MTG-6', 'no live code: "Start your engines!"'),
    ('MTG::Cavern of Souls', 'unwired'): ('MTG-6', 'no live code: "As this land enters, choose a creature type."'),
    ('MTG::Champion of the Weird', 'unwired'): ('MTG-6', 'no live code: "As an additional cost to cast this spell, behold a Goblin and exile it."'),
    ('MTG::Clarion Conqueror', 'unwired'): ('MTG-6', 'no live code: "Activated abilities of artifacts, creatures, and planeswalkers can\'t be activated."'),
    ('MTG::Cori Mountain Monastery', 'unwired'): ('MTG-6', 'no live code: "This land enters tapped unless you control a Plains or an Island."'),
    ('MTG::Craterhoof Behemoth', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, creatures you control gain trample and get +X/+X until end of turn, where X is the number of creatures you control."'),
    ('MTG::Deceit', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, if {U}{U} was spent to cast it, return up to one other target nonland permanent to its owner\'s hand."'),
    ('MTG::Demon Wall', 'unwired'): ('MTG-6', 'no live code: "As long as this creature has a counter on it, it can attack as though it didn\'t have defender."'),
    ('MTG::Eclipsed Realms', 'unwired'): ('MTG-6', 'no live code: "As this land enters, choose Elemental, Elf, Faerie, Giant, Goblin, Kithkin, Merfolk, or Treefolk."'),
    ('MTG::Explosive Prodigy', 'unwired'): ('MTG-6', 'no live code: "Vivid — When this creature enters, it deals X damage to target creature an opponent controls, where X is the number of colors among permanents you control."'),
    ('MTG::Fanatical Firebrand', 'unwired'): ('MTG-6', 'no live code: "{T}, Sacrifice this creature: It deals 1 damage to any target."'),
    ('MTG::Formidable Speaker', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, you may discard a card."'),
    ('MTG::Glamer Gifter', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, choose up to one other target creature."'),
    ('MTG::Glamermite', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, choose one —"'),
    ('MTG::Gravelgill Scoundrel', 'unwired'): ('MTG-6', 'no live code: "Whenever this creature attacks, you may tap another untapped creature you control."'),
    ('MTG::Harvester of Misery', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, other creatures get -2/-2 until end of turn."'),
    ('MTG::Iron-Shield Elf', 'unwired'): ('MTG-6', 'no live code: "Discard a card: This creature gains indestructible until end of turn."'),
    ('MTG::Lumbering Worldwagon', 'unwired'): ('MTG-6', 'no live code: "This Vehicle\'s power is equal to the number of lands you control."'),
    ('MTG::Maelstrom of the Spirit Dragon', 'unwired'): ('MTG-6', 'no live code: "{4}, {T}, Sacrifice this land: Search your library for a Dragon card, reveal it, put it into your hand, then shuffle."'),
    ('MTG::Marang River Regent', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, return up to two other target nonland permanents to their owners\' hands."'),
    ('MTG::Mistrise Village', 'unwired'): ('MTG-6', 'no live code: "This land enters tapped unless you control a Mountain or a Forest."'),
    ('MTG::Mockingbird', 'unwired'): ('MTG-6', 'no live code: "You may have this creature enter as a copy of any creature on the battlefield with mana value less than or equal to the amount of mana spent to cast this creature, except it\'s a Bird in addition to its other types and it has flying."'),
    ('MTG::Monument to Endurance', 'unwired'): ('MTG-6', 'no live code: "Whenever you discard a card, choose one that hasn\'t been chosen this turn —"'),
    ('MTG::Multiversal Passage', 'unwired'): ('MTG-6', 'no live code: "As this land enters, choose a basic land type."'),
    ('MTG::Pit of Offerings', 'unwired'): ('MTG-6', 'no live code: "When this land enters, exile up to three target cards from graveyards."'),
    ('MTG::Promising Vein', 'unwired'): ('MTG-6', 'no live code: "{1}, {T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle."'),
    ('MTG::Qarsi Revenant', 'unwired'): ('MTG-6', 'no live code: "Renew — {2}{B}, Exile this card from your graveyard: Put a flying counter, a deathtouch counter, and a lifelink counter on target creature. Activate only as a sorcery."'),
    ('MTG::Rockface Village', 'unwired'): ('MTG-6', 'no live code: "{R}, {T}: Target Lizard, Mouse, Otter, or Raccoon you control gets +1/+0 and gains haste until end of turn. Activate only as a sorcery."'),
    ('MTG::Sarkhan, Dragon Ascendant', 'unwired'): ('MTG-6', 'no live code: "When Sarkhan enters, you may behold a Dragon."'),
    ('MTG::Seam Rip', 'unwired'): ('MTG-6', 'no live code: "When this enchantment enters, exile target nonland permanent an opponent controls with mana value 2 or less until this enchantment leaves the battlefield."'),
    ('MTG::Secluded Courtyard', 'unwired'): ('MTG-6', 'no live code: "As this land enters, choose a creature type."'),
    ('MTG::Shimmerwilds Growth', 'unwired'): ('MTG-6', 'no live code: "Enchant land"'),
    ('MTG::Soul-Guide Lantern', 'unwired'): ('MTG-6', 'no live code: "When this artifact enters, exile target card from a graveyard."'),
    ('MTG::Starting Town', 'unwired'): ('MTG-6', 'no live code: "This land enters tapped unless it\'s your first, second, or third turn of the game."'),
    ('MTG::Superior Spider-Man', 'unwired'): ('MTG-6', 'no live code: "Mind Swap — You may have Superior Spider-Man enter as a copy of any creature card in a graveyard, except his name is Superior Spider-Man and he\'s a 4/4 Spider Human Hero in addition to his other types."'),
    ('MTG::Tersa Lightshatter', 'unwired'): ('MTG-6', 'no live code: "When Tersa Lightshatter enters, discard up to two cards, then draw that many cards."'),
    ("MTG::Tishana's Tidebinder", 'unwired'): ('MTG-6', 'no live code: "When this creature enters, counter up to one target activated or triggered ability."'),
    ('MTG::Twinmaw Stormbrood', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, you gain 5 life."'),
    ('MTG::Ugin, Eye of the Storms', 'unwired'): ('MTG-6', 'no live code: "When you cast this spell, exile up to one target permanent that\'s one or more colors."'),
    ('MTG::Vibrance', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, if {R}{R} was spent to cast it, this creature deals 3 damage to any target."'),
    ('MTG::Voice of Victory', 'unwired'): ('MTG-6', 'no live code: "Mobilize 2"'),
    ('MTG::Wan Shi Tong, Librarian', 'unwired'): ('MTG-6', 'no live code: "When Wan Shi Tong enters, put X +1/+1 counters on him."'),
    ('MTG::Wistfulness', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, if {G}{G} was spent to cast it, exile target artifact or enchantment an opponent controls."'),
    ('TLAC::Aang, Swift Savior', 'unwired'): ('ask 4', 'no live code: "When Aang enters, airbend up to one other target creature or counter target spell with mana value 2 or less."'),
    ('TLAC::Appa, Steadfast Guardian', 'unwired'): ('ask 4', 'no live code: "When Appa enters, airbend any number of other target nonland permanents you control."'),
    ('TLAC::Azula, Cunning Usurper', 'unwired'): ('ask 4', 'no live code: "Firebend 2 — Whenever Azula attacks, exile the top two cards of target opponent\'s library."'),
    ('TMH::Accelerated Peak', 'unwired'): ('ask 4', 'no live code: "Accelerated Peak enters tapped."'),
    ('TMH::Accelerated Plains', 'unwired'): ('ask 4', 'no live code: "Accelerated Plains enters tapped."'),
    ('TMH::Entropy Marsh', 'unwired'): ('ask 4', 'no live code: "Entropy Marsh enters tapped."'),
    ('TMH::Entropy Pool', 'unwired'): ('ask 4', 'no live code: "Entropy Pool enters tapped."'),
    # partial: 4
    ('MTG::Airbender Ascension', 'partial'): ('MTG-6', "some of its setup's effects return []"),
    ('MTG::Earthbender Ascension', 'partial'): ('MTG-6', "some of its setup's effects return []"),
    ('MTG::Inti, Seneschal of the Sun', 'partial'): ('MTG-6', "some of its setup's effects return []"),
    ('MTG::Unholy Annex', 'partial'): ('MTG-6', "some of its setup's effects return []"),
    # text_fallback: 41
    ("FBM::Scarblade's Malice", 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Abandon Attachments', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Boomerang Basics', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Consult the Star Charts', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Firebending Lesson', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Full Bore', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Glacial Dragonhunt', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Intimidation Tactics', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Into the Flood Maw', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ("MTG::It'll Quench Ya!", 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Jeskai Revelation', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Lightning Strike', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Midnight Tilling', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ("MTG::Nature's Rhythm", 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Opt', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Outrageous Robbery', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Requiting Hex', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Sear', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Shock', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Spell Snare', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Spider-Sense', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Stock Up', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Winternight Stories', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ("TLAC::Airbender's Flight", 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Accelerate', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Chrono-Fury', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Dawn of New Era', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Fate Unwritten', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Glimpse Beyond Time', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Grave Timeline', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Moment of Clarity', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Nature Reclaims', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Preserved Memory', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Rewind Moment', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Stolen Moment', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Temporal Bloom', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Temporal Growth', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Temporal Loop', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Temporal Storm', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Temporal Torment', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    ('TMH::Timeless Decay', 'text_fallback'): ('ask 4', "no resolve: the stack's text resolver runs its text"),
    # untargeted: 56
    ('FBM::Blight Rot', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Blossoming Defense', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Broken Ambitions', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Crib Swap', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Fodder Launch', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Lash Out', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Lasting Tarfire', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Peppersmoke', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Run Away Together', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ("FBM::Scarblade's Malice", 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Spell Snare', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Spiral into Solitude', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Swat Away', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ("FBM::Sygg's Command", 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Tarfire', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Unmake', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('FBM::Wretched Banquet', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('MTG::Abrade', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ("MTG::Archdruid's Charm", 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ("MTG::Archenemy's Charm", 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ("MTG::Ashling's Command", 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Boomerang Basics', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Duress', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Firebending Lesson', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Full Bore', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Get Out', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Glacial Dragonhunt', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Insatiable Avarice', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Intimidation Tactics', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Into the Flood Maw', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ("MTG::Iroh's Demonstration", 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ("MTG::It'll Quench Ya!", 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Jeskai Revelation', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Lightning Strike', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Outrageous Robbery', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Requiting Hex', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Sear', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Shock', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Spell Snare', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Spider-Sense', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Three Steps Ahead', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Thunder Magic', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ("TLAC::Airbender's Flight", 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Accelerate', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Chrono-Fury', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Fate Unwritten', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Grave Timeline', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Moment of Clarity', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Nature Reclaims', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Preserved Memory', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Rewind Moment', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Stolen Moment', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Temporal Growth', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Temporal Loop', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Temporal Torment', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    ('TMH::Timeless Decay', 'untargeted'): ('ask 4', 'says "target" and declares no target_requirements'),
    # otj_xfail: 2
    ('MTG::Bristly Bill, Spine Sower', 'otj_xfail'): ('MTG-6', 'checked by hand: its landfall trigger puts the +1/+1 counter on Bristly Bill, not on a target creature, and its {3}{G}{G} doubling ability is not registered'),
    ('MTG::Doc Aurlock, Grizzled Genius', 'otj_xfail'): ('MTG-6', 'checked by hand: spells cast from a graveyard or exile cost {2} less, but "Plotting cards from your hand costs {2} less." is not wired'),
    # custom_inert: 6
    ('FBM::Goldmeadow Nomad', 'custom_inert'): ('ask 4', "its setup's every effect returns []"),
    ('FBM::Great Forest Druid', 'custom_inert'): ('ask 4', "its setup's every effect returns []"),
    ('FBM::Lys Alana Dignitary', 'custom_inert'): ('ask 4', "its setup's every effect returns []"),
    ('TLAC::Aang, Swift Savior', 'custom_inert'): ('ask 4', "its setup's every effect returns []"),
    ('TLAC::Appa, Steadfast Guardian', 'custom_inert'): ('ask 4', "its setup's every effect returns []"),
    ('TLAC::Azula, Cunning Usurper', 'custom_inert'): ('ask 4', "its setup's every effect returns []"),
}

GAP_KINDS = {
    "unwired", "partial", "text_fallback", "untargeted", "mana_condition",
    "unpayable_cost", "otj_xfail", "custom_inert",
}


# ---------------------------------------------------------------------------
# 1. The served list
# ---------------------------------------------------------------------------

@pytest.mark.xfail(strict=True, reason="step 3 cuts the list to at most 12 decks with distinct labels")
def test_the_served_list_is_short_whole_and_distinct():
    assert 6 <= len(ALL_DECKS) <= 12, sorted(ALL_DECKS)
    assert {"azorius_simulacrum_netdeck", "mono_red_netdeck"} <= set(ALL_DECKS)
    labels = Counter(f"{deck.name} · {deck.archetype}" for deck in ALL_DECKS.values())
    assert [label for label, n in labels.items() if n > 1] == []
    for deck_id, deck in ALL_DECKS.items():
        entries = [(entry, _resolve(entry, deck)) for entry in deck.mainboard]
        assert [e.card_name for e, cards in entries if not cards] == [], deck_id
        assert sum(len(cards) for _, cards in entries) == 60, deck_id
    # A double-faced card imported without its faces has no text, no cost and
    # 0/0 (subtype "//"); serving one deals a free creature that dies at once.
    faceless = [key for key, cd in served_cards().items()
                if "//" in cd.characteristics.subtypes and not (cd.text or "").strip()]
    assert faceless == []


# ---------------------------------------------------------------------------
# 2. The Draft page's counts
# ---------------------------------------------------------------------------

def served_counts() -> dict:
    """The Draft page's three counts. A served card's set is `card_set`;
    basic lands are left out, and a card from neither a real set nor a custom
    one counts toward neither."""
    sets = {card_set(key, cd) for key, cd in served_cards().items() if not is_basic_land(cd)}
    sets.discard(None)
    custom = {code for code in sets if SETS[code].set_type == "custom"}
    return {"DECKS": len(ALL_DECKS), "MAGIC_SETS": len(sets - custom), "FAN_SETS": len(custom)}


def test_the_draft_page_counts_match_the_served_list():
    source = DRAFT_PAGE.read_text(encoding="utf-8")
    shown = {name: int(value) for name, value in re.findall(r"^const (DECKS|MAGIC_SETS|FAN_SETS) = (\d+);$", source, re.MULTILINE)}
    assert shown == served_counts()


# ---------------------------------------------------------------------------
# 3. Every card is created
# ---------------------------------------------------------------------------

def _create_errors(card_def) -> list:
    errors = []
    for zone in (ZoneType.HAND, ZoneType.LIBRARY, ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD):
        game = Game()
        player = game.add_player("A")
        game.add_player("B")
        try:
            game.create_object(name=card_def.name, owner_id=player.id, zone=zone,
                               characteristics=card_def.characteristics, card_def=card_def)
        except Exception as exc:  # noqa: BLE001 - the census reports every kind
            errors.append(f"created in {zone.name}: {type(exc).__name__}: {exc}")
    game = Game()
    player = game.add_player("A")
    game.add_player("B")
    try:
        obj = game.create_object(name=card_def.name, owner_id=player.id, zone=ZoneType.LIBRARY,
                                 characteristics=card_def.characteristics, card_def=card_def)
        for from_zone, to_zone in ((ZoneType.LIBRARY, ZoneType.HAND),
                                   (ZoneType.HAND, ZoneType.BATTLEFIELD),
                                   (ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD)):
            game.emit(Event(type=EventType.ZONE_CHANGE, payload={
                "object_id": obj.id, "from_zone_type": from_zone, "to_zone_type": to_zone}))
            if to_zone in (ZoneType.HAND, ZoneType.BATTLEFIELD):
                game.priority_system.get_legal_actions(player.id)
    except Exception as exc:  # noqa: BLE001
        errors.append(f"moved library to hand to battlefield to graveyard: {type(exc).__name__}: {exc}")
    return errors


def test_every_card_is_created_in_every_zone():
    definitions = {f"MTG::{name}": cd for name, cd in ALL_CARDS.items()}
    definitions.update({key: cd for key, cd in served_cards().items() if is_custom(key)})
    errors = {key: errs for key, cd in sorted(definitions.items()) if (errs := _create_errors(cd))}
    assert errors == {}


# The four cards that raised when created (wave 2 base): what each now does.

def _bare_game():
    game = Game()
    you = game.add_player("You")
    opponent = game.add_player("Opponent")
    game.turn_manager.turn_state.active_player_id = you.id
    game.state.active_player = you.id
    return game, you, opponent


def _put(game, owner_id, name, zone=ZoneType.BATTLEFIELD):
    card_def = ALL_CARDS[name]
    obj = game.create_object(name=card_def.name, owner_id=owner_id, zone=zone,
                             characteristics=card_def.characteristics, card_def=card_def)
    obj.entered_zone_at = -1  # not summoning sick
    return obj


def _lose_life(game, player_id, amount=2):
    game.emit(Event(type=EventType.LIFE_CHANGE, payload={"player": player_id, "amount": -amount}))


def test_wax_wane_witness_grows_when_you_lose_life_during_your_turn():
    # "Whenever you gain or lose life during your turn, this creature gets +1/+0 until end of turn."
    game, you, opponent = _bare_game()
    witness = _put(game, you.id, "Wax-Wane Witness")
    _lose_life(game, opponent.id)
    assert get_power(witness, game.state) == 2
    _lose_life(game, you.id)
    assert get_power(witness, game.state) == 3
    game.state.active_player = opponent.id
    _lose_life(game, you.id)
    assert get_power(witness, game.state) == 3


def test_moonstone_harbinger_pumps_bats_once_when_you_lose_life():
    # "Whenever you gain or lose life during your turn, Bats you control get +1/+0
    # and gain deathtouch until end of turn. This ability triggers only once each turn."
    game, you, opponent = _bare_game()
    harbinger = _put(game, you.id, "Moonstone Harbinger")
    _lose_life(game, opponent.id)
    assert get_power(harbinger, game.state) == 1
    _lose_life(game, you.id)
    _lose_life(game, you.id)
    assert get_power(harbinger, game.state) == 2


def _plaything_game():
    from src.engine.turn import Phase
    game, you, opponent = _bare_game()
    game.turn_manager.turn_state.phase = Phase.PRECOMBAT_MAIN
    for _ in range(3):
        _put(game, you.id, "Plains")
    return game, you, opponent


def test_patched_plaything_enters_with_counters_only_when_cast_from_hand():
    # "This creature enters with two -1/-1 counters on it if you cast it from your hand."
    game, you, _ = _plaything_game()
    toy = _put(game, you.id, "Patched Plaything", ZoneType.HAND)
    casts = []

    async def cast_it_once(player_id, legal):
        if player_id == you.id and not casts:
            casts.extend(a for a in legal if a.type == ActionType.CAST_SPELL and a.card_id == toy.id)
            if casts:
                return PlayerAction(type=ActionType.CAST_SPELL, player_id=player_id, card_id=toy.id)
        return PlayerAction(type=ActionType.PASS, player_id=player_id)

    game.priority_system.get_human_action = cast_it_once
    asyncio.run(game.priority_system.run_priority_loop())
    assert casts and toy.zone == ZoneType.BATTLEFIELD
    assert toy.state.counters.get("-1/-1") == 2

    game, you, _ = _plaything_game()
    toy = _put(game, you.id, "Patched Plaything", ZoneType.LIBRARY)
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": toy.id, "from_zone_type": ZoneType.LIBRARY, "to_zone_type": ZoneType.BATTLEFIELD}))
    assert toy.zone == ZoneType.BATTLEFIELD
    assert not toy.state.counters.get("-1/-1")


@pytest.mark.parametrize("others, drawn", [(0, 0), (1, 1)])
def test_sokka_draws_when_he_and_another_creature_attack(others, drawn):
    # "Whenever Sokka and at least one other creature attack, draw a card."
    game, you, opponent = _bare_game()
    for _ in range(3):
        _put(game, you.id, "Plains", ZoneType.LIBRARY)
    sokka = _put(game, you.id, "Sokka, Lateral Strategist")
    attackers = [sokka] + [_put(game, you.id, "Llanowar Elves") for _ in range(others)]
    game.set_attack_handler(lambda pid, legal: [AttackDeclaration(a.id, opponent.id) for a in attackers])
    game.set_block_handler(lambda pid, attacks, legal: [])
    hand = game.state.zones[f"hand_{you.id}"]
    before = len(hand.objects)
    asyncio.run(game.combat_manager.run_combat())
    assert len(hand.objects) - before == drawn


# ---------------------------------------------------------------------------
# 4. No served card hides a gap
# ---------------------------------------------------------------------------

@pytest.mark.xfail(strict=True, reason="step 5 deletes the served real-set cards' inert setups")
def test_no_served_real_card_registers_an_inert_setup():
    inert = sorted(key for key, cd in served_cards().items()
                   if not is_custom(key) and cd.setup_interceptors is not None
                   and setup_shape(cd.setup_interceptors) == "inert")
    assert inert == []


# ---------------------------------------------------------------------------
# 5. Every gap is named
# ---------------------------------------------------------------------------

def test_known_gaps_is_well_formed():
    for (key, gap), (owner, reason) in KNOWN_GAPS.items():
        assert gap in GAP_KINDS, (key, gap)
        assert owner == ("ask 4" if is_custom(key) else "MTG-6"), (key, gap, owner)
        assert reason and "\n" not in reason, (key, gap)


def test_every_gap_of_a_served_card_is_named():
    unnamed = sorted(computed_gaps() - set(KNOWN_GAPS))
    assert unnamed == [], "add each to KNOWN_GAPS with its owner and reason"


def test_every_named_gap_is_still_there():
    computed = computed_gaps()
    served = served_cards()
    stale = []
    for key, gap in sorted(KNOWN_GAPS):
        if gap != "partial" or (key, gap) in computed:
            if (key, gap) not in computed:
                stale.append((key, gap))
            continue
        # A partial gap listed by hand quotes its missing sentence.
        card_def = served.get(key)
        quoted = re.findall(r'"([^"]+)"', KNOWN_GAPS[(key, gap)][1])
        if card_def is None or not has_live_code(card_def) or not quoted \
                or not all(q in plain_text(card_def) for q in quoted):
            stale.append((key, gap))
    assert stale == [], "delete each from KNOWN_GAPS"
