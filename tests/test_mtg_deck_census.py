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


def is_faceless(card_def) -> bool:
    """A nonland card with no rules text whose cost is missing or names two faces."""
    if CardType.LAND in card_def.characteristics.types or (card_def.text or "").strip():
        return False
    cost = card_def.mana_cost or ""
    return not cost or "//" in cost or "//" in card_def.characteristics.subtypes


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
    # unwired: 21
    ("MTG::Agna Qel'a", 'unwired'): ('MTG-6', 'no live code: "This land enters tapped unless you control a basic land."'),
    ('MTG::Ba Sing Se', 'unwired'): ('MTG-6', 'no live code: "This land enters tapped unless you control a basic land."'),
    ('MTG::Burnout Bashtronaut', 'unwired'): ('MTG-6', 'no live code: "Start your engines!"'),
    ('MTG::Cori Mountain Monastery', 'unwired'): ('MTG-6', 'no live code: "This land enters tapped unless you control a Plains or an Island."'),
    ('MTG::Craterhoof Behemoth', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, creatures you control gain trample and get +X/+X until end of turn, where X is the number of creatures you control."'),
    ('MTG::Deceit', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, if {U}{U} was spent to cast it, return up to one other target nonland permanent to its owner\'s hand."'),
    ('MTG::Demon Wall', 'unwired'): ('MTG-6', 'no live code: "As long as this creature has a counter on it, it can attack as though it didn\'t have defender."'),
    ('MTG::Formidable Speaker', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, you may discard a card."'),
    ('MTG::Harvester of Misery', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, other creatures get -2/-2 until end of turn."'),
    ('MTG::Marang River Regent', 'unwired'): ('MTG-6', 'no live code: "When this creature enters, return up to two other target nonland permanents to their owners\' hands."'),
    ('MTG::Mistrise Village', 'unwired'): ('MTG-6', 'no live code: "This land enters tapped unless you control a Mountain or a Forest."'),
    ('MTG::Mockingbird', 'unwired'): ('MTG-6', 'no live code: "You may have this creature enter as a copy of any creature on the battlefield with mana value less than or equal to the amount of mana spent to cast this creature, except it\'s a Bird in addition to its other types and it has flying."'),
    ('MTG::Monument to Endurance', 'unwired'): ('MTG-6', 'no live code: "Whenever you discard a card, choose one that hasn\'t been chosen this turn —"'),
    ('MTG::Multiversal Passage', 'unwired'): ('MTG-6', 'no live code: "As this land enters, choose a basic land type."'),
    ('MTG::Promising Vein', 'unwired'): ('MTG-6', 'no live code: "{1}, {T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle."'),
    ('MTG::Qarsi Revenant', 'unwired'): ('MTG-6', 'no live code: "Renew — {2}{B}, Exile this card from your graveyard: Put a flying counter, a deathtouch counter, and a lifelink counter on target creature. Activate only as a sorcery."'),
    ('MTG::Seam Rip', 'unwired'): ('MTG-6', 'no live code: "When this enchantment enters, exile target nonland permanent an opponent controls with mana value 2 or less until this enchantment leaves the battlefield."'),
    ('MTG::Soul-Guide Lantern', 'unwired'): ('MTG-6', 'no live code: "When this artifact enters, exile target card from a graveyard."'),
    ('MTG::Superior Spider-Man', 'unwired'): ('MTG-6', 'no live code: "Mind Swap — You may have Superior Spider-Man enter as a copy of any creature card in a graveyard, except his name is Superior Spider-Man and he\'s a 4/4 Spider Human Hero in addition to his other types."'),
    ('MTG::Tersa Lightshatter', 'unwired'): ('MTG-6', 'no live code: "When Tersa Lightshatter enters, discard up to two cards, then draw that many cards."'),
    ('MTG::Ugin, Eye of the Storms', 'unwired'): ('MTG-6', 'no live code: "When you cast this spell, exile up to one target permanent that\'s one or more colors."'),
    # partial: 17 (listed by hand; read from each card's code, not run)
    ("MTG::Aang's Iceberg", 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "until this enchantment leaves the battlefield" "Waterbend {3}: Sacrifice this enchantment. If you do, scry 2."'),
    ("MTG::Artist's Talent", 'partial'): ('MTG-6', 'only level 1 is wired (setup comment); missing: "{2}{R}: Level 2" "Noncreature spells you cast cost {1} less to cast." "{2}{R}: Level 3" "If a source you control would deal noncombat damage to an opponent or a permanent an opponent controls, it deals that much damage plus 2 instead."'),
    ('MTG::Badgermole Cub', 'partial'): ('engine', 'src/engine/mana.py: ManaSystem.pay_cost taps a creature for mana with no event (and a mana ability activated by hand emits none either), so no card code can hear it; missing: "Whenever you tap a creature for mana, add an additional {G}."'),
    ('MTG::Combustion Technique', 'partial'): ('MTG-6', 'its resolve\'s docstring names the gap; missing: "If that creature would die this turn, exile it instead."'),
    ('MTG::Earthbender Ascension', 'partial'): ('MTG-6', 'only the landfall quest counter is wired; missing: "When this enchantment enters, earthbend 2." "Then search your library for a basic land card, put it onto the battlefield tapped, then shuffle." "When you do, if it has four or more quest counters on it, put a +1/+1 counter on target creature you control."'),
    ('MTG::Fabled Passage', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "Then if you control four or more lands, untap that land."'),
    ('MTG::Fecund Greenshell', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "As long as you control ten or more lands, creatures you control get +2/+2." "If it\'s a land card, you may put it onto the battlefield tapped."'),
    ('MTG::Gran-Gran', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "Noncreature spells you cast cost {1} less to cast as long as there are three or more Lesson cards in your graveyard."'),
    ('MTG::Hexing Squelcher', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "Spells you control can\'t be countered." "Other creatures you control have"'),
    ('MTG::Hired Claw', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "{1}{R}: Put a +1/+1 counter on this creature."'),
    ('MTG::Icetill Explorer', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "You may play lands from your graveyard."'),
    ('MTG::Keen-Eyed Curator', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "As long as there are four or more card types among cards exiled with this creature, it gets +4/+4 and has trample."'),
    ('MTG::Sapling Nursery', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "{1}{G}, Exile this enchantment: Treefolk and Forests you control gain indestructible until end of turn."'),
    ("MTG::Stormchaser's Talent", 'partial'): ('MTG-6', 'only level 1 is wired (setup comment); missing: "{3}{U}: Level 2" "When this Class becomes level 2, return target instant or sorcery card from your graveyard to your hand." "{5}{U}: Level 3" "Whenever you cast an instant or sorcery spell, create a 1/1 blue and red Otter creature token with prowess."'),
    ('MTG::Sunspine Lynx', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "Players can\'t gain life." "Damage can\'t be prevented."'),
    ('MTG::The Unagi of Kyoshi Island', 'partial'): ('MTG-6', 'its setup\'s docstring: ward asks {4} in mana, without waterbend\'s tapping of artifacts and creatures; missing: "Ward—Waterbend {4}."'),
    ('MTG::Zhao, the Moon Slayer', 'partial'): ('MTG-6', 'its setup\'s own comment names the gap; missing: "Nonbasic lands enter tapped." "As long as Zhao has a conqueror counter on him, nonbasic lands are Mountains."'),
    # text_fallback: 15
    ('MTG::Abandon Attachments', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Boomerang Basics', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Consult the Star Charts', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Firebending Lesson', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ("MTG::It'll Quench Ya!", 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Jeskai Revelation', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Lightning Strike', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ("MTG::Nature's Rhythm", 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Requiting Hex', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Sear', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Shock', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Spell Snare', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Spider-Sense', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Stock Up', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    ('MTG::Winternight Stories', 'text_fallback'): ('MTG-6', "no resolve: the stack's text resolver runs its text"),
    # untargeted: 17
    ('MTG::Abrade', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ("MTG::Archenemy's Charm", 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Boomerang Basics', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Duress', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Firebending Lesson', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Get Out', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Insatiable Avarice', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ("MTG::Iroh's Demonstration", 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ("MTG::It'll Quench Ya!", 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Jeskai Revelation', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Lightning Strike', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Requiting Hex', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Sear', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Shock', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Spell Snare', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Spider-Sense', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    ('MTG::Three Steps Ahead', 'untargeted'): ('MTG-6', 'says "target" and declares no target_requirements'),
    # otj_xfail: 1
    ('MTG::Bristly Bill, Spine Sower', 'otj_xfail'): ('MTG-6', 'checked by hand: its landfall trigger puts the +1/+1 counter on Bristly Bill, not on a target creature, and its {3}{G}{G} doubling ability is not registered'),
}

GAP_KINDS = {
    "unwired", "partial", "text_fallback", "untargeted", "mana_condition",
    "unpayable_cost", "otj_xfail", "custom_inert",
}


# ---------------------------------------------------------------------------
# 1. The served list
# ---------------------------------------------------------------------------

def test_the_served_list_is_short_whole_and_distinct():
    assert 6 <= len(ALL_DECKS) <= 12, sorted(ALL_DECKS)
    assert {"azorius_simulacrum_netdeck", "mono_red_netdeck"} <= set(ALL_DECKS)
    labels = Counter(f"{deck.name} · {deck.archetype}" for deck in ALL_DECKS.values())
    assert [label for label, n in labels.items() if n > 1] == []
    for deck_id, deck in ALL_DECKS.items():
        entries = [(entry, _resolve(entry, deck)) for entry in deck.mainboard]
        assert [e.card_name for e, cards in entries if not cards] == [], deck_id
        assert sum(len(cards) for _, cards in entries) == 60, deck_id
    # A double-faced, split or adventure card imported without its faces has
    # no rules text and no mana cost of its own (Esper Origins: a free 0/0).
    faceless = [key for key, cd in served_cards().items() if is_faceless(cd)]
    assert faceless == []


# ---------------------------------------------------------------------------
# 2. The Draft page's counts
# ---------------------------------------------------------------------------

def served_counts() -> dict:
    """The Draft page's two counts. A served card's set is `card_set`; basic
    lands are left out, and a card from no real set counts toward none."""
    sets = {card_set(key, cd) for key, cd in served_cards().items() if not is_basic_land(cd)}
    sets.discard(None)
    return {"DECKS": len(ALL_DECKS), "MAGIC_SETS": len(sets)}


def test_the_draft_page_counts_match_the_served_list():
    # The page names no fan-made set: a served custom card would make it false.
    assert sorted(key for key in served_cards() if is_custom(key)) == []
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

def test_no_served_real_card_registers_an_inert_setup():
    inert = sorted(key for key, cd in served_cards().items()
                   if not is_custom(key) and cd.setup_interceptors is not None
                   and setup_shape(cd.setup_interceptors) == "inert")
    assert inert == []


# ---------------------------------------------------------------------------
# 5. Every gap is named
# ---------------------------------------------------------------------------

# Owners a real-set gap may have once MTG-6 has wired what card code can carry:
# "engine" (only an engine change carries the card; its reason names the
# engine file) and "MTG-6b" (Spree, wave 4).
REAL_SET_OWNERS = {"engine", "MTG-6b", "MTG-6"}  # MTG-6 leaves when its last card is wired


def test_known_gaps_is_well_formed():
    for (key, gap), (owner, reason) in KNOWN_GAPS.items():
        assert gap in GAP_KINDS, (key, gap)
        assert reason and "\n" not in reason, (key, gap)
        if is_custom(key):
            assert owner == "ask 4", (key, gap, owner)
            continue
        assert owner in REAL_SET_OWNERS, (key, gap, owner)
        if owner == "engine":
            assert re.search(r"\bsrc/engine/\w+\.py\b", reason), (key, gap, "name the engine file")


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
