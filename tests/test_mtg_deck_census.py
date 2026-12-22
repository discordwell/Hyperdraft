"""Census of the Magic decks the Draft door serves (`ALL_DECKS`).

A served card is keyed `MTG::<its name>`, as `DeckEntry` resolves it.

The census computes each served card's gaps from its definition and checks
them against `KNOWN_GAPS`, the committed table of what the engine does not
carry out, each with its owner, "engine": only an engine change can carry it
(the reason names the engine file). A gap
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
  A modal spell built with `make_modal_resolve` (src/cards/interceptor_helpers.py)
  chooses its modes, then each chosen mode's targets, as it resolves, and the
  cast check offers it only when `min_modes` of its modes can have their
  targets (src/engine/priority.py, `_required_targets_exist`). So it has no
  gap when each mode whose bullet says "target" declares that mode's
  `target_requirement`. A Spree spell (`make_spree_resolve`,
  src/engine/spree.py) asks each chosen mode's targets as it is cast; it has
  no gap when each mode whose text says "target" takes a target
  (`targets_required`).
- `target_at_resolution`: an instant or sorcery with `target_requirements`
  that asks for a target again as it resolves. Its targets are chosen as it
  is cast (CR 601.2c) and checked as it resolves (CR 608.2b; the stack
  counters it with none legal, src/engine/stack.py), so a second ask lets
  another answer win. Cast on a fixed table with a legal target for each
  requirement and resolved (`resolution_choice`), it opens a pending choice
  of type `target` or `target_with_callback` one of whose options its
  requirements accept. A choice that is not a target (No More Lies' "pay
  {3}?", a discard, a search of a graveyard, hand or library) is not the
  gap. The table: the caster's precombat main phase, six untapped lands of
  each basic type for the caster and three Islands for the opponent, a
  Grizzly Bears on each side and an Island in each hand and library, and,
  for a spell that targets a spell, the opponent's Serra Angel and Negate on
  the stack. The spell is cast through `PrioritySystem._execute_action` (the
  call a session or a bot makes) with the opponent's object, or the
  opponent, as each target where one is legal (as `Target`s, as the port and
  the cast's own target choice hand them); each choice the cast asks (an
  additional cost) takes its first options; then the top of the stack
  resolves (`StackManager.resolve_top`; a resolve that raises fails the census).
- `mana_condition`: a text mana ability whose "Activate only if" clause is not
  one of the three forms the engine reads ("you control a(n) X [or a(n) Y]",
  "you control N or more [untapped] Xs", "there is a(n) X card in your
  graveyard"); the ability is then never offered.
- `unpayable_cost`: a text mana ability whose cost holds a part the mana path
  cannot pay. It pays {T}, mana, "Pay N life", sacrificing or exiling the
  source, removing counters from the source, tapping an untapped permanent
  you control and exiling a card from your graveyard; any other part
  ("Collect evidence", "Forage") keeps the ability off the list.
- `inert`: a card whose setup is all-inert.
- `optional_cost`: a card whose text, reminder text stripped, offers an
  optional cost ("Kicker ..." or "As an additional cost to cast this spell,
  you may ...") and for which no cast names that cost, in hand with every cost
  payable: lands of each colour, a graveyard of high mana values, a creature of
  each player's, at the caster's main phase (`optional_cost_offered`).
  `PrioritySystem.get_legal_actions` offers a cast of its own for each
  optional cost `priority.parse_optional_cost` reads (src/engine/priority.py).

A setup is all-inert when its body, or every function defined inside it, is
`return []` (docstrings aside). An all-inert setup is not live code, so its
card is also judged by `unwired`. A setup that wraps another
(`make_warp_setup`'s `inner_setup`) has its inner setup's shape when that is
not live: the wrapper's own code is the cast keyword's, not the card's text.

The census reads the engine through public paths: `Game`, `create_object`,
`emit`, `PrioritySystem.get_legal_actions` and the card definitions; for
`target_at_resolution`, also the cast and resolution calls named there.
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

from mtg_small_cards import CARDS
from src.decks import ALL_DECKS, Deck, load_deck
from src.engine import ActionType, AttackDeclaration, Event, EventType, Game, PlayerAction
from src.engine.queries import get_power
from src.engine.types import CardType, ZoneType

REPO_ROOT = Path(__file__).resolve().parents[1]


# ---------------------------------------------------------------------------
# The served cards
# ---------------------------------------------------------------------------

def _resolve(entry, deck) -> list:
    one = Deck(name=deck.name, archetype=deck.archetype, colors=deck.colors,
               description="", mainboard=[entry])
    return load_deck(CARDS, one)


@lru_cache(maxsize=None)
def served_cards() -> dict:
    """{card key: CardDefinition} over every served deck's mainboard."""
    cards = {}
    for deck in ALL_DECKS.values():
        for entry in deck.mainboard:
            resolved = _resolve(entry, deck)
            if resolved:
                cards.setdefault(f"MTG::{entry.card_name}", resolved[0])
    return cards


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


def wrapped_setup(fn):
    """The setup ``fn`` wraps (`make_warp_setup`'s `inner_setup`), or None."""
    try:
        return inspect.getclosurevars(fn).nonlocals.get("inner_setup")
    except TypeError:
        return None


@lru_cache(maxsize=None)
def setup_shape(fn) -> str:
    """'inert' when the setup or every function defined in it is `return []`,
    'part' when some of those functions are, else 'live'. A setup that wraps
    another has the inner one's shape when that is not 'live'."""
    inner = wrapped_setup(fn)
    if inner is not None and (shape := setup_shape(inner)) != "live":
        return shape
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
        if re.search(r"\btarget\b", plain_text(card_def), re.IGNORECASE) and not card_def.target_requirements \
                and not modal_declares_its_targets(card_def) and not spree_declares_its_targets(card_def):
            gaps["untargeted"] = 'says "target" and declares no target_requirements'
        if card_def.target_requirements and (asked := target_asked_at_resolution(card_def)):
            gaps["target_at_resolution"] = asked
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
        if shape == "inert":
            gaps["inert"] = "its setup's every effect returns []"
        if shape == "part":
            gaps["partial"] = "some of its setup's effects return []"
    words = optional_cost_words(card_def)
    if words and not optional_cost_offered(card_def, words):
        gaps["optional_cost"] = f'no cast names its optional cost: "{words}"'
    return gaps


_OPTIONAL_COST = re.compile(
    r"^(?:(kicker\b[^.(\n]*?)\s*(?:\(|\.|$)|as an additional cost to cast this spell, you may ([^.]+)\.)",
    re.IGNORECASE | re.MULTILINE,
)


def optional_cost_words(card_def):
    """The optional cost a card's text offers as it is cast, lowercased
    ("kicker {4}", "collect evidence 6"), or None."""
    match = _OPTIONAL_COST.search(plain_text(card_def))
    return (match.group(1) or match.group(2)).strip().lower() if match else None


def optional_cost_offered(card_def, words: str) -> bool:
    """Whether a cast of ``card_def`` from hand names ``words`` when every
    optional cost can be paid: the caster's precombat main phase, six untapped
    lands of each basic type, Craterhoof Behemoths (mana value 8) in the
    graveyard, a Grizzly Bears on each side and a card in each library."""
    from src.engine.turn import Phase, Step
    game, you, opponent = _bare_game()
    game.turn_manager.turn_state.phase, game.turn_manager.turn_state.step = Phase.PRECOMBAT_MAIN, Step.MAIN
    game.state.turn_start_timestamp = game.state.next_timestamp()
    for land in ("Plains", "Island", "Swamp", "Mountain", "Forest"):
        for _ in range(6):
            _put(game, you.id, land)
    for _ in range(3):
        _put(game, you.id, "Craterhoof Behemoth", ZoneType.GRAVEYARD)
    for player in (you, opponent):
        _put(game, player.id, "Grizzly Bears")
        _put(game, player.id, "Island", ZoneType.LIBRARY)
    card = game.create_object(name=card_def.name, owner_id=you.id, zone=ZoneType.HAND,
                              characteristics=card_def.characteristics, card_def=card_def)
    return any(la.type == ActionType.CAST_SPELL and la.card_id == card.id
               and words in la.description.lower().replace(card_def.name.lower(), "")
               for la in game.priority_system.get_legal_actions(you.id))


def _requirements(card_def, state, caster_id: str, prior: list) -> list:
    """The spell's target requirements, each builder built for what was picked before it."""
    from src.engine.targeting import resolve_target_requirement_spec
    return [resolve_target_requirement_spec(spec, state, caster_id, prior[:i])
            for i, spec in enumerate(card_def.target_requirements)]


def resolution_choice(card_def):
    """Cast ``card_def`` on `target_at_resolution`'s table with a legal target
    for each requirement, resolve it, and return the choice pending then (or
    None) with the ids its requirements accept at that moment."""
    from src.engine.stack import StackItem, StackItemType
    from src.engine.targeting import Target, TargetingSystem
    from src.engine.turn import Phase, Step
    game, you, opponent = _bare_game()
    game.turn_manager.turn_state.phase, game.turn_manager.turn_state.step = Phase.PRECOMBAT_MAIN, Step.MAIN
    game.state.turn_start_timestamp = game.state.next_timestamp()
    for land in ("Plains", "Island", "Swamp", "Mountain", "Forest"):
        for _ in range(6):
            _put(game, you.id, land)
    for _ in range(3):
        _put(game, opponent.id, "Island")
    for player in (you, opponent):
        _put(game, player.id, "Grizzly Bears")
        _put(game, player.id, "Island", ZoneType.HAND)
        _put(game, player.id, "Island", ZoneType.LIBRARY)
    if any(ZoneType.STACK in getattr(getattr(r, "filter", None), "zones", ()) for r in card_def.target_requirements):
        for name in ("Serra Angel", "Negate"):
            spell = _put(game, opponent.id, name, ZoneType.STACK)
            game.stack.push(StackItem(id="", type=StackItemType.SPELL, source_id=spell.id,
                                      controller_id=opponent.id, card_id=spell.id))
    card = game.create_object(name=card_def.name, owner_id=you.id, zone=ZoneType.HAND,
                              characteristics=card_def.characteristics, card_def=card_def)
    targeting = TargetingSystem(game.state)

    def theirs_first(oid):
        obj = game.state.objects.get(oid)
        return 0 if oid == opponent.id or (obj is not None and obj.controller == opponent.id) else 1

    chosen: list = []
    for i in range(len(card_def.target_requirements)):
        req = _requirements(card_def, game.state, you.id, chosen)[i]
        legal = sorted(targeting.get_legal_targets(req, card, you.id), key=theirs_first)
        assert legal or req.min_targets() == 0, f"{card_def.name}: the table gives {req.label} no legal target"
        chosen.append(legal[:max(1, req.min_targets())])
    offers = [la for la in game.priority_system.get_legal_actions(you.id)
              if la.type == ActionType.CAST_SPELL and la.card_id == card.id]
    assert offers, f"{card_def.name}: the table offers no cast of it"
    players = game.state.players
    asyncio.run(game.priority_system._execute_action(PlayerAction(
        type=ActionType.CAST_SPELL, player_id=you.id, card_id=card.id, ability_id=offers[0].ability_id,
        targets=[[Target(id=oid, is_player=oid in players) for oid in group] for group in chosen])))
    for _ in range(5):  # the cast's own choices: an additional cost
        choice = game.state.pending_choice
        if choice is None:
            break
        picked = [o.get("id") if isinstance(o, dict) else o for o in choice.options][:max(1, choice.min_choices or 1)]
        game.submit_choice(choice.id, choice.player, picked)
    top = game.stack.items[-1] if game.stack.items else None
    assert top is not None and getattr(top, "card_id", None) == card.id, f"{card_def.name} did not reach the stack"
    game.stack.resolve_top()
    choice = game.state.pending_choice
    accepted = {oid for req in _requirements(card_def, game.state, you.id, chosen)
                for oid in targeting.get_legal_targets(req, card, you.id)}
    return choice, accepted


def target_asked_at_resolution(card_def):
    """The `target_at_resolution` gap's text, or None."""
    choice, accepted = resolution_choice(card_def)
    if choice is None or choice.choice_type not in ("target", "target_with_callback"):
        return None
    asked = [o.get("id") if isinstance(o, dict) else o for o in choice.options]
    if not accepted & set(asked):
        return None
    return f'its resolution asks a {choice.choice_type} choice of the targets it was cast with: "{choice.prompt}"'


def modal_declares_its_targets(card_def) -> bool:
    """Whether a `make_modal_resolve` spell declares a target requirement for
    each mode whose bullet says "target". Its modes are read from the
    resolve's closure (`mode_specs`), in bullet order, as the cast check reads
    them (`priority.modal_spell_modes`)."""
    try:
        modes = inspect.getclosurevars(card_def.resolve).nonlocals.get("mode_specs") if card_def.resolve else None
    except TypeError:
        return False
    bullets = [line for line in (card_def.text or "").splitlines() if line.lstrip().startswith("•")]
    if not modes or len(modes) != len(bullets):
        return False
    return all(mode.target_requirement
               for mode, bullet in zip(modes, bullets) if re.search(r"\btarget\b", bullet, re.IGNORECASE))


def spree_declares_its_targets(card_def) -> bool:
    """Whether a Spree spell takes a target in each mode whose text says
    "target" (`SpreeMode.targets_required` > 0). Its modes are read from the
    `make_spree_resolve` resolve's closure (`mode_list`)."""
    try:
        modes = inspect.getclosurevars(card_def.resolve).nonlocals.get("mode_list") if card_def.resolve else None
    except TypeError:
        return False
    if not modes or not all(hasattr(mode, "targets_required") for mode in modes):
        return False
    return all(mode.targets_required > 0 for mode in modes
               if re.search(r"\btarget\b", mode.description or mode.name, re.IGNORECASE))


@lru_cache(maxsize=None)
def computed_gaps() -> frozenset:
    """Every served card's (key, gap), computed once: `target_at_resolution` casts each targeted spell."""
    return frozenset((key, gap) for key, card_def in served_cards().items() for gap in card_gaps(key, card_def))


# ---------------------------------------------------------------------------
# What the engine does not carry out, per served card: (key, gap) -> (owner, reason).
# ---------------------------------------------------------------------------

KNOWN_GAPS: dict = {
    # Badgermole Cub's and Sunspine Lynx's entries went with the end-to-end
    # checks of tests/test_mtg_end_to_end_w5.py (MTG-20).
}

GAP_KINDS = {
    "unwired", "partial", "text_fallback", "untargeted", "mana_condition",
    "unpayable_cost", "inert", "optional_cost",
    "target_at_resolution",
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
    definitions = {f"MTG::{name}": cd for name, cd in CARDS.items()}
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
    card_def = CARDS[name]
    obj = game.create_object(name=card_def.name, owner_id=owner_id, zone=zone,
                             characteristics=card_def.characteristics, card_def=card_def)
    obj.entered_zone_at = -1  # not summoning sick
    return obj


# ---------------------------------------------------------------------------
# 4. No served card hides a gap
# ---------------------------------------------------------------------------

def test_no_served_card_registers_an_inert_setup():
    inert = sorted(key for key, cd in served_cards().items()
                   if cd.setup_interceptors is not None
                   and setup_shape(cd.setup_interceptors) == "inert")
    assert inert == []


@pytest.mark.parametrize("name", ["Abrade", "Iroh's Demonstration"])
def test_a_modal_spell_that_declares_each_modes_targets_has_no_target_gap(name):
    # The cast check offers each only when one of its modes can have its
    # targets, so a spell whose every mode targets is no longer cast with
    # nothing to target (tests/test_mtg_cast_path_w4.py).
    assert "untargeted" not in card_gaps(f"MTG::{name}", CARDS[name])


@pytest.mark.parametrize("name", ["Three Steps Ahead", "Insatiable Avarice"])
def test_a_spree_spell_whose_targeted_modes_take_targets_has_no_target_gap(name):
    assert "untargeted" not in card_gaps(f"MTG::{name}", CARDS[name])


def test_a_spree_spell_whose_targeted_mode_takes_no_target_is_untargeted():
    from src.cards.card_factories import make_sorcery
    from src.engine.spree import SpreeMode, make_spree_resolve
    modes = [SpreeMode(name="Draw", extra_cost="{1}", effect_fn=lambda spell, st, targets: [],
                       description="Draw a card."),
             SpreeMode(name="Destroy", extra_cost="{2}", effect_fn=lambda spell, st, targets: [],
                       description="Destroy target artifact.")]
    card_def = make_sorcery(name="Test Spree", mana_cost="{R}", colors=set(),
                            text="Spree\n+ {1} — Draw a card.\n+ {2} — Destroy target artifact.",
                            resolve=make_spree_resolve(modes))
    assert "untargeted" in card_gaps("MTG::Test Spree", card_def)


def test_a_modal_spell_whose_targeted_mode_declares_no_target_is_untargeted():
    from src.cards.card_factories import make_instant
    from src.cards.interceptor_helpers import ModeSpec, make_modal_resolve
    from src.engine.targeting import target_creature
    card_def = make_instant(
        name="Test Charm", mana_cost="{R}", colors=set(),
        text="Choose one —\n• Test Charm deals 2 damage to target creature.\n• Destroy target artifact.",
        resolve=make_modal_resolve("Test Charm", modes=[
            ModeSpec("2 damage", lambda st, caster, spell, targets=None: [], target_requirement=target_creature(count=1)),
            ModeSpec("Destroy target artifact", lambda st, caster, spell: []),
        ]),
    )
    assert "untargeted" in card_gaps("MTG::Test Charm", card_def)


def _test_burn(name: str, cost_line: str):
    from src.cards.card_factories import make_instant
    from src.engine.targeting import target_any
    return make_instant(name=name, mana_cost="{R}", colors=set(),
                        text=f"{cost_line}\n{name} deals 2 damage to any target.",
                        resolve=lambda targets, state: [], target_requirements=[target_any()])


def test_a_spell_whose_optional_cost_no_cast_offers_has_the_optional_cost_gap():
    card_def = _test_burn("Test Burn", "As an additional cost to cast this spell, you may forage.")
    assert card_gaps("MTG::Test Burn", card_def).get("optional_cost") == \
        'no cast names its optional cost: "forage"'


def test_a_kicker_spell_has_no_optional_cost_gap():
    card_def = _test_burn("Test Burn", "Kicker {1} (You may pay an additional {1} as you cast this spell.)")
    assert "optional_cost" not in card_gaps("MTG::Test Burn", card_def)


def test_no_served_spell_asks_its_target_again_as_it_resolves():
    """The class of Lightning Helix, No More Lies, Get Lost, Bitter Triumph,
    The End and Disdainful Stroke at the wave-6 base: each asked its target
    again as it resolved and acted on that answer (MTG-21)."""
    checked = [key for key, cd in served_cards().items() if is_spell(cd) and cd.target_requirements]
    assert len(checked) >= 20
    assert sorted(key for key, gap in computed_gaps() if gap == "target_at_resolution") == []


def _test_helix(resolve):
    from src.cards.card_factories import make_instant
    from src.engine.targeting import target_any
    return make_instant(name="Test Helix", mana_cost="{R}{W}", colors=set(),
                        text="Test Helix deals 3 damage to any target and you gain 3 life.",
                        resolve=resolve, target_requirements=[target_any()])


def test_a_spell_that_asks_its_target_again_as_it_resolves_has_the_gap():
    """Lightning Helix's resolve at the wave-6 base, planted on a test card."""
    from src.cards.interceptor_helpers import create_target_choice, topmost_spell

    def ask_again(targets, state):
        spell = topmost_spell(state)
        legal = list(state.players) + [
            oid for oid, obj in state.objects.items() if obj.zone == ZoneType.BATTLEFIELD
            and ({CardType.CREATURE, CardType.PLANESWALKER} & obj.characteristics.types)]
        choice = create_target_choice(state=state, player_id=spell.controller, source_id=spell.id,
                                      legal_targets=legal, prompt="Test Helix: Choose a target to deal 3 damage")
        choice.choice_type = "target_with_callback"
        choice.callback_data["handler"] = lambda choice, selected, state: []
        return []

    assert "target_at_resolution" in card_gaps("MTG::Test Helix", _test_helix(ask_again))


def test_a_spell_whose_resolution_asks_only_to_pay_has_no_target_gap():
    """No More Lies' "pay {3}?" is asked of the targeted spell's controller,
    and it is not a target."""
    from src.cards.card_factories import make_instant
    from src.cards.interceptor_helpers import counter_unless_paid, target_ids, topmost_spell
    from src.engine.targeting import target_spell

    def pay_or_counter(targets, state):
        spell, [target] = topmost_spell(state), target_ids(targets)
        return counter_unless_paid(state, spell_id=target, payer=state.objects[target].controller,
                                   source_id=spell.id, mana_cost="{3}")

    card_def = make_instant(name="Test Lies", mana_cost="{W}{U}", colors=set(),
                            text="Counter target spell unless its controller pays {3}.",
                            resolve=pay_or_counter, target_requirements=[target_spell()])
    choice, _accepted = resolution_choice(card_def)
    assert choice is not None and choice.choice_type == "counter_unless_paid"
    assert "target_at_resolution" not in card_gaps("MTG::Test Lies", card_def)


def test_a_warp_card_whose_inner_setup_does_nothing_is_unwired():
    from src.cards.interceptor_helpers import make_warp_setup
    from src.engine import make_creature

    def test_dragon_setup(obj, state):
        return []

    card_def = make_creature(
        name="Test Dragon", power=4, toughness=4, mana_cost="{3}{R}", colors=set(), subtypes={"Dragon"},
        text="When this creature enters, it deals 1 damage to any target.\nWarp {1}{R}",
        setup_interceptors=make_warp_setup("{1}{R}", inner_setup=test_dragon_setup))
    assert setup_shape(card_def.setup_interceptors) == "inert"
    assert "unwired" in card_gaps("MTG::Test Dragon", card_def)


# ---------------------------------------------------------------------------
# 5. Every gap is named
# ---------------------------------------------------------------------------

def test_known_gaps_is_well_formed():
    for (key, gap), (owner, reason) in KNOWN_GAPS.items():
        assert gap in GAP_KINDS, (key, gap)
        assert reason and "\n" not in reason, (key, gap)
        assert owner == "engine", (key, gap, owner)
        assert re.search(r"\bsrc/engine/[\w/]+\.py\b", reason), (key, gap, "name the engine file")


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
