"""
Hyperdraft Mana System

Handles mana costs, mana pools, and mana payment.
Supports standard MTG mana syntax: {W}, {U}, {B}, {R}, {G}, {C}, {X}, {1}, {2}, etc.
Also supports hybrid {W/U}, Phyrexian {W/P}, and snow {S}.
"""

import functools
import re
from collections import Counter
from dataclasses import dataclass, field, replace
from itertools import combinations_with_replacement, islice, product
from typing import Any, Callable, Iterable, NamedTuple, Optional
from enum import Enum

from .rooms import cost_of
from .queries import get_colors, get_power, get_subtypes, get_supertypes, get_types, has_ability, is_creature
from .steady import kept, supposing
from .types import CardType, Color, Event, EventType, GameState, ZoneType

# Type alias: a restriction is a predicate over a "card-like" object (typically
# a CardDefinition or GameObject). It returns True if this card may be paid for
# with the restricted mana unit. Receiving an arbitrary object lets callers pass
# either the in-flight ``GameObject`` (for printed characteristics) or its
# ``CardDefinition`` — whichever they have on hand.
RestrictionFn = Callable[[Any], bool]


class ManaType(Enum):
    """All possible mana types."""
    WHITE = 'W'
    BLUE = 'U'
    BLACK = 'B'
    RED = 'R'
    GREEN = 'G'
    COLORLESS = 'C'  # Specifically colorless (Eldrazi, etc.)
    SNOW = 'S'


@dataclass
class ManaUnit:
    """A single unit of mana in a pool.

    ``restriction`` is an optional predicate that gates spending this unit on
    a spell. When ``None`` the unit is unrestricted. When set, the unit may
    only be spent on a card for which ``restriction(card_def)`` returns True.
    Restricted units are only spent on a spell-cast path that passes
    ``for_card=...`` to ``ManaPool.can_pay`` / ``pay``; on cost-payment paths
    that don't supply a card (e.g. activated-ability mana costs), restricted
    units are skipped.

    ``restriction_text`` is a human-readable description of the rule, used for
    debug printing and the cast UI.
    """
    color: ManaType
    snow: bool = False
    # Legacy free-form restriction tags retained for compatibility with older
    # call sites; treated as informational only.
    restrictions: list[str] = field(default_factory=list)
    source_id: Optional[str] = None
    # Spend-restriction predicate. None = unrestricted.
    restriction: Optional[RestrictionFn] = None
    restriction_text: str = ""


@dataclass
class ManaCost:
    """Parsed mana cost structure."""
    white: int = 0
    blue: int = 0
    black: int = 0
    red: int = 0
    green: int = 0
    colorless: int = 0  # Specifically colorless ({C})
    generic: int = 0    # Can be paid with any color ({1}, {2}, etc.)
    snow: int = 0       # Snow mana requirement ({S})
    x_count: int = 0    # Number of X in the cost

    # Hybrid costs: list of (option1, option2) tuples
    # e.g., {W/U} becomes [('W', 'U')]
    hybrid: list[tuple[str, str]] = field(default_factory=list)

    # Phyrexian costs: list of colors that can be paid with 2 life
    # e.g., {W/P} becomes ['W']
    phyrexian: list[str] = field(default_factory=list)

    # Harmonize (CR 702.180): the creature tapped as this is paid, and its power, which comes off the generic mana, {X} included.
    helper: Optional[str] = None
    helps: int = 0

    def of_any_kind(self, x_value: int) -> int:
        """How much of it any mana pays, with {X} chosen."""
        return max(0, self.generic + self.x_count * x_value - self.helps)

    @property
    def mana_value(self) -> int:
        """Calculate converted mana cost / mana value."""
        return (
            self.white + self.blue + self.black + self.red + self.green +
            self.colorless + self.generic + self.snow +
            len(self.hybrid) + len(self.phyrexian)
            # X counts as 0 for mana value when not on stack
        )

    @property
    def colors(self) -> set[Color]:
        """Get colors in this mana cost."""
        colors = set()
        if self.white > 0:
            colors.add(Color.WHITE)
        if self.blue > 0:
            colors.add(Color.BLUE)
        if self.black > 0:
            colors.add(Color.BLACK)
        if self.red > 0:
            colors.add(Color.RED)
        if self.green > 0:
            colors.add(Color.GREEN)

        # Check hybrid costs for colors
        color_map = {'W': Color.WHITE, 'U': Color.BLUE, 'B': Color.BLACK,
                     'R': Color.RED, 'G': Color.GREEN}
        for opt1, opt2 in self.hybrid:
            if opt1 in color_map:
                colors.add(color_map[opt1])
            if opt2 in color_map:
                colors.add(color_map[opt2])

        # Check phyrexian costs
        for p in self.phyrexian:
            if p in color_map:
                colors.add(color_map[p])

        return colors

    def is_free(self) -> bool:
        """Check if this cost is free (no mana required)."""
        return (
            self.white == 0 and self.blue == 0 and self.black == 0 and
            self.red == 0 and self.green == 0 and self.colorless == 0 and
            self.generic == 0 and self.snow == 0 and self.x_count == 0 and
            len(self.hybrid) == 0 and len(self.phyrexian) == 0
        )

    @classmethod
    def parse(cls, cost_string: str) -> 'ManaCost':
        """
        Parse a mana cost string.

        Examples:
            "{W}" -> 1 white
            "{2}{U}{U}" -> 2 generic, 2 blue
            "{X}{R}{R}" -> X, 2 red
            "{W/U}" -> 1 hybrid white/blue
            "{G/P}" -> 1 phyrexian green
            "{C}" -> 1 colorless
            "{S}" -> 1 snow
        """
        if not cost_string:
            return cls()

        cost = cls()

        # Find all mana symbols in braces
        symbols = re.findall(r'\{([^}]+)\}', cost_string)

        for symbol in symbols:
            symbol = symbol.upper()

            # Hybrid mana (W/U, 2/W, etc.)
            if '/' in symbol:
                parts = symbol.split('/')
                if parts[1] == 'P':
                    # Phyrexian mana
                    cost.phyrexian.append(parts[0])
                else:
                    # Regular hybrid
                    cost.hybrid.append((parts[0], parts[1]))

            # Colored mana
            elif symbol == 'W':
                cost.white += 1
            elif symbol == 'U':
                cost.blue += 1
            elif symbol == 'B':
                cost.black += 1
            elif symbol == 'R':
                cost.red += 1
            elif symbol == 'G':
                cost.green += 1

            # Colorless
            elif symbol == 'C':
                cost.colorless += 1

            # Snow
            elif symbol == 'S':
                cost.snow += 1

            # X
            elif symbol == 'X':
                cost.x_count += 1

            # Generic (numbers)
            elif symbol.isdigit():
                cost.generic += int(symbol)

        return cost

    def to_string(self) -> str:
        """Convert back to mana cost string."""
        parts = []

        # X costs first
        for _ in range(self.x_count):
            parts.append('{X}')

        # Generic
        if self.generic > 0:
            parts.append(f'{{{self.generic}}}')

        # Hybrid
        for opt1, opt2 in self.hybrid:
            parts.append(f'{{{opt1}/{opt2}}}')

        # Phyrexian
        for p in self.phyrexian:
            parts.append(f'{{{p}/P}}')

        # Snow
        for _ in range(self.snow):
            parts.append('{S}')

        # Colorless
        for _ in range(self.colorless):
            parts.append('{C}')

        # WUBRG order
        for _ in range(self.white):
            parts.append('{W}')
        for _ in range(self.blue):
            parts.append('{U}')
        for _ in range(self.black):
            parts.append('{B}')
        for _ in range(self.red):
            parts.append('{R}')
        for _ in range(self.green):
            parts.append('{G}')

        return ''.join(parts) if parts else '{0}'


class ManaPool:
    """
    A player's mana pool.

    Tracks available mana with potential restrictions.
    """

    def __init__(self):
        self.mana: list[ManaUnit] = []

    def add(
        self,
        color: ManaType,
        amount: int = 1,
        snow: bool = False,
        restrictions: list[str] = None,
        source_id: str = None,
        *,
        restriction: Optional[RestrictionFn] = None,
        restriction_text: str = "",
    ):
        """Add mana to the pool.

        ``restriction`` (if set) marks each added unit with a spend-restriction
        predicate. ``restriction_text`` is a human-readable summary.
        """
        for _ in range(amount):
            self.mana.append(ManaUnit(
                color=color,
                snow=snow,
                restrictions=restrictions or [],
                source_id=source_id,
                restriction=restriction,
                restriction_text=restriction_text,
            ))

    def add_any_color(self, amount: int = 1, snow: bool = False, source_id: str = None):
        """Add mana that can be any color (stored as separate units)."""
        # For "any color" mana, we store it as a special marker
        # In practice, the player chooses the color when adding
        # For now, we'll need to handle this at a higher level
        pass

    def get_count(self, color: ManaType = None, snow_only: bool = False) -> int:
        """Count mana in pool, optionally filtered by color/snow."""
        count = 0
        for unit in self.mana:
            if color is not None and unit.color != color:
                continue
            if snow_only and not unit.snow:
                continue
            count += 1
        return count

    def total(self) -> int:
        """Total mana in pool."""
        return len(self.mana)

    def can_pay(
        self,
        cost: ManaCost,
        x_value: int = 0,
        *,
        for_card: Any = None,
    ) -> bool:
        """
        Check if the pool can pay a mana cost.

        Uses a greedy algorithm that tries to pay specific costs first,
        then generic with remaining mana.

        ``for_card`` is the card being cast (or its CardDefinition / GameObject).
        Restricted mana units only count toward payment when their restriction
        predicate returns True for ``for_card``. When ``for_card`` is None
        (e.g. paying an activated-ability mana cost), restricted units are
        not used.
        """
        return self._try_pay(cost, x_value, actually_pay=False, for_card=for_card)

    def pay(
        self,
        cost: ManaCost,
        x_value: int = 0,
        *,
        for_card: Any = None,
    ) -> bool:
        """
        Actually pay a mana cost, removing mana from pool.
        Returns True if successful, False if unable to pay.

        ``for_card`` semantics match ``can_pay``.
        """
        return self._try_pay(cost, x_value, actually_pay=True, for_card=for_card)

    def _unit_is_spendable(self, unit: ManaUnit, for_card: Any) -> bool:
        """Whether ``unit`` may be spent on ``for_card`` (``_may_spend``)."""
        return _may_spend(unit.restriction, for_card)

    def _try_pay(
        self,
        cost: ManaCost,
        x_value: int,
        actually_pay: bool,
        *,
        for_card: Any = None,
    ) -> bool:
        """
        Attempt to pay a cost.

        Algorithm:
        1. Pay specific colored costs (W, U, B, R, G)
        2. Pay colorless costs (C) with colorless mana
        3. Pay snow costs (S) with snow mana
        4. Pay hybrid costs (choosing cheaper option)
        5. Pay phyrexian costs (mana or life - for now, assume mana)
        6. Pay X costs
        7. Pay generic costs with remaining mana

        Within each step, restricted units are tried last so unrestricted mana
        is preserved for parts of the cost where it might be the only option.
        """
        # Work with a copy if not actually paying
        available = list(self.mana) if not actually_pay else self.mana

        def _candidate_indices(predicate: Callable[[ManaUnit], bool]) -> list[int]:
            """Return indices of spendable units satisfying ``predicate``,
            with unrestricted units listed before restricted ones so the
            greedy algorithm spends unrestricted mana first."""
            unrestricted: list[int] = []
            restricted: list[int] = []
            for i, unit in enumerate(available):
                if not predicate(unit):
                    continue
                if not self._unit_is_spendable(unit, for_card):
                    continue
                if unit.restriction is None:
                    unrestricted.append(i)
                else:
                    restricted.append(i)
            return unrestricted + restricted

        def remove_mana(color: ManaType, count: int, snow_required: bool = False) -> bool:
            """Remove specified mana from available pool."""
            def _pred(u: ManaUnit) -> bool:
                if u.color != color:
                    return False
                if snow_required and not u.snow:
                    return False
                return True

            indices = _candidate_indices(_pred)
            if len(indices) < count:
                return False

            to_remove = sorted(indices[:count], reverse=True)
            for i in to_remove:
                available.pop(i)
            return True

        def remove_any(count: int, snow_required: bool = False) -> bool:
            """Remove any mana from pool."""
            def _pred(u: ManaUnit) -> bool:
                if snow_required and not u.snow:
                    return False
                return True

            indices = _candidate_indices(_pred)
            if len(indices) < count:
                return False

            to_remove = sorted(indices[:count], reverse=True)
            for i in to_remove:
                available.pop(i)
            return True

        # 1. Pay colored costs
        color_map = {
            'white': ManaType.WHITE,
            'blue': ManaType.BLUE,
            'black': ManaType.BLACK,
            'red': ManaType.RED,
            'green': ManaType.GREEN,
        }

        for attr, mana_type in color_map.items():
            amount = getattr(cost, attr)
            if amount > 0:
                if not remove_mana(mana_type, amount):
                    return False

        # 2. Pay colorless costs
        if cost.colorless > 0:
            if not remove_mana(ManaType.COLORLESS, cost.colorless):
                return False

        # 3. Pay snow costs
        if cost.snow > 0:
            if not remove_any(cost.snow, snow_required=True):
                return False

        # 4. Pay hybrid costs: a colour option first, then {2/W}'s two generic.
        for pair in cost.hybrid:
            for option in sorted(pair, key=str.isdigit):
                if option.isdigit():
                    if remove_any(int(option)):
                        break
                elif (option_type := self._symbol_to_type(option)) and remove_mana(option_type, 1):
                    break
            else:
                return False

        # 5. Pay phyrexian costs (for now, just try to pay with mana)
        for p in cost.phyrexian:
            p_type = self._symbol_to_type(p)
            if p_type and not remove_mana(p_type, 1):
                # Could pay with life instead - handle at higher level
                return False

        # 6. Pay X and generic costs
        anything = cost.of_any_kind(x_value)
        if anything > 0:
            if not remove_any(anything):
                return False

        # If we got here and actually paying, update self.mana
        if actually_pay:
            self.mana = available

        return True

    def _symbol_to_type(self, symbol: str) -> Optional[ManaType]:
        """Convert mana symbol to ManaType."""
        symbol_map = {
            'W': ManaType.WHITE,
            'U': ManaType.BLUE,
            'B': ManaType.BLACK,
            'R': ManaType.RED,
            'G': ManaType.GREEN,
            'C': ManaType.COLORLESS,
            'S': ManaType.SNOW,
        }
        return symbol_map.get(symbol.upper())

    def empty(self):
        """Empty the mana pool (end of phase/step)."""
        # Could trigger "mana burn" effects in old rules
        # Or "when mana empties" triggers
        self.mana.clear()

    def __repr__(self) -> str:
        counts = {}
        for unit in self.mana:
            key = unit.color.value
            if unit.snow:
                key = f"S{key}"
            counts[key] = counts.get(key, 0) + 1
        return f"ManaPool({counts})"


# ----------------------------------------------------------------------
# Abilities written in rules text, and the mana abilities among them
# ----------------------------------------------------------------------
#
# One reader of a permanent's mana abilities (``mana_abilities``) serves the
# legal-action list, the execution of a ``mana:`` action and auto-pay, so a
# permanent makes the same mana whichever of them asks.

# A text ability starts with its cost and a colon - "{2}, {T}: ...",
# "Sacrifice a land: ...", a loyalty cost "+1: ..." - after an optional
# ability word ("Firebend 1 — ") or station threshold ("12+ | ").
STATION_RE = re.compile(r'^(\d+)\+ \| ')
_ABILITY_START_RE = re.compile(
    r'^(?:\d+\+ \| |[^:—]+ — )?'
    r'(?:[+−-]?(?:\d+|X)'
    r'|(?:\{|(?:sacrifice|pay|discard|exile|remove|tap|untap|put|return|reveal'
    r'|blight|collect|forage|mill)\b)[^:]*)'
    r':',
    re.IGNORECASE,
)
_REMINDER_RE = re.compile(r'\s*\([^()]*\)')
# A quoted ability granted to other objects: "have '{T}: Add {C}.'"
_QUOTED_RE = re.compile(r'"[^"]*"|(?<!\w)\'[^\']*\'(?!\w)')
# "Creatures you control have ...", "Each land and Ally you control has ..."
_GRANT_RE = re.compile(r'^(?:each )?(.+?) you control (?:have|has)\b', re.IGNORECASE)
# "As long as it has a time counter, it has '{T}: Add {U}{U}.'"
_WHILE_COUNTER_RE = re.compile(
    r'^as long as (?:it|this \w+) has an? (\S+) counter(?: on it)?, it has\b', re.IGNORECASE,
)
# A sentence that begins another ability: triggered, or static ("As long as").
_OTHER_ABILITY_RE = re.compile(r'^(?:when|whenever|at|as)\b', re.IGNORECASE)

# "Activate only if <clause>." on a text ability, and the clause forms
# activation_condition_holds can check. A noun phrase is type, subtype and
# supertype words ("legendary creature", "Z-Fighter"), optionally "with
# <keyword>", "with power N or greater" or "with a(n) <kind> counter".
_ACTIVATE_ONLY_IF_RE = re.compile(r'\bactivate only if ([^.]+)', re.IGNORECASE)
# "you control three or more untapped Elves"
_CONTROL_COUNT_RE = re.compile(r'^you control (\w+) or more (untapped )?(.+)$', re.IGNORECASE)
# "you control a Plains or an Island", "you control a SOLDIER or Knight"
_CONTROL_ANY_RE = re.compile(r'^you control an? (.+)$', re.IGNORECASE)
_OR_RE = re.compile(r'\s+or\s+(?!greater\b|more\b|less\b|fewer\b)(?:an?\s+)?', re.IGNORECASE)
# "there is an Elf card in your graveyard"
_GRAVEYARD_CARD_RE = re.compile(r'^there is an? (\S+) card in your graveyard$', re.IGNORECASE)
_POWER_AT_LEAST_RE = re.compile(r'^power (\d+) or greater$', re.IGNORECASE)
_COUNTER_RE = re.compile(r'^an? (\S+) counter(?: on it)?$', re.IGNORECASE)
_NUMBER_WORDS = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7}

# The ability word or station threshold before a text ability's cost.
_ABILITY_PREFIX_RE = re.compile(r'^(?:\d+\+ \| |[^:—]+ — )')
# "Remove a water counter": a cost that names no object takes the counter off
# the permanent whose ability it is.
_REMOVE_OWN_COUNTER_RE = re.compile(r'^remove (\w+) (\S+) counters?$', re.IGNORECASE)
# "Exile this artifact", a permanent's cost (activated.parse_activation_cost
# reads only "Exile this card", the cost of a card in hand or a graveyard).
_EXILE_THIS_PERMANENT_RE = re.compile(r'^exile this (?:artifact|creature|enchantment|land|permanent)$', re.IGNORECASE)
# The cost steps PrioritySystem._pay_text_mana_cost pays.
_TEXT_MANA_STEPS = frozenset({'pay_life', 'tap', 'exile_from_graveyard'})

# What a mana ability adds, read from the first sentence of its effect.
# Written as symbols: "Add {U} or {B}", "Add {G}, {U}, or {R}", "Add {C}{C}";
# each run of symbols is what one activation adds.
_MANA_RUN = r'(?:\{[WUBRGC]\})+'
_ADD_SYMBOLS_RE = re.compile(rf'add ({_MANA_RUN}(?:(?:,? or |, ){_MANA_RUN})*)\s*$', re.IGNORECASE)
_ADD_ANY_COLOUR_RE = re.compile(r'add one mana of any colou?r\s*$', re.IGNORECASE)
# Flamebraider: "Add two mana in any combination of colors."
_ADD_COMBINATION_RE = re.compile(r'add (\w+) mana in any combination of colou?rs\s*$', re.IGNORECASE)
# Pit of Offerings: "Add one mana of any of the exiled cards' colors."
_ADD_EXILED_COLOUR_RE = re.compile(r"add one mana of any of the exiled cards['’] colou?rs\s*$", re.IGNORECASE)
# Bloom Tender: "For each color among permanents you control, add one mana of that color."
_EACH_COLOUR_RE = re.compile(
    r'for each colou?r among permanents you control, add one mana of that colou?r\s*$', re.IGNORECASE,
)
_FIVE_COLOURS = (ManaType.WHITE, ManaType.BLUE, ManaType.BLACK, ManaType.RED, ManaType.GREEN)
_BASIC_LAND_MANA = {
    'Plains': ManaType.WHITE, 'Island': ManaType.BLUE, 'Swamp': ManaType.BLACK,
    'Mountain': ManaType.RED, 'Forest': ManaType.GREEN,
}


class TextAbility(NamedTuple):
    """An activated ability written in rules text."""
    text: str
    grantees: Optional[str] = None  # "Creatures" in "Creatures you control have '...'"
    while_counter: Optional[str] = None  # "time" in "As long as it has a time counter, it has '...'"


@functools.lru_cache(maxsize=None)
def parse_text_abilities(text: str) -> tuple[TextAbility, ...]:
    """The activated abilities written in rules text.

    A line can hold several: "{T}: Add {C}. {2}, {T}: Draw a card. Activate
    only if you control a Scientist." is two abilities, and the clause belongs
    to the second. Each ability starts at its cost and keeps the sentences
    after it ("Activate only if ...", "Spend this mana only ..."). A quoted
    ability that "<grantees> you control have" comes with those grantees
    ("Creatures"); one the card has "as long as it has a(n) <kind> counter"
    comes with that kind. Reminder text and the triggered and static
    sentences around the abilities are left out, except reminder text that
    opens a line with an ability: a basic land type's "({T}: Add {G}.)"
    (CR 305.6).
    """
    abilities: list[TextAbility] = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        lead = re.match(r'\(([^()]*)\)', line)
        if lead and _ABILITY_START_RE.match(lead.group(1)):
            line = lead.group(1) + line[lead.end():]
        line = _REMINDER_RE.sub('', line).strip()
        # Hide quoted text so its colons and periods split nothing.
        masked = _QUOTED_RE.sub(lambda m: '\0' * len(m.group()), line)
        current = None
        for sentence in re.finditer(r'\S[^.]*(?:\.|$)', masked):
            hidden = sentence.group().strip()
            words = line[sentence.start():sentence.end()].strip()
            if _ABILITY_START_RE.match(hidden):
                if current:
                    abilities.append(TextAbility(current))
                current = words
            elif current and ':' not in hidden and '\0' not in hidden \
                    and not _OTHER_ABILITY_RE.match(hidden):
                current += ' ' + words
            else:
                if current:
                    abilities.append(TextAbility(current))
                current = None
                grant = _GRANT_RE.match(words)
                while_counter = _WHILE_COUNTER_RE.match(words)
                for quoted in _QUOTED_RE.finditer(words) if grant or while_counter else ():
                    granted = quoted.group()[1:-1].strip()
                    if _ABILITY_START_RE.match(granted):
                        abilities.append(TextAbility(
                            granted,
                            grantees=grant.group(1) if grant else None,
                            while_counter=while_counter.group(1).lower() if while_counter else None,
                        ))
        if current:
            abilities.append(TextAbility(current))
    return tuple(abilities)


def text_abilities(obj, state: GameState) -> list[TextAbility]:
    """The activated abilities in the card's rules text that the card has.

    Those are its own (``parse_text_abilities``) and the ones it grants to a
    group it is in: Enduring Vitality is one of the "Creatures you control"
    it gives "{T}: Add one mana of any color."; a card is never one of the
    "Other permanents" it names. The other members of the group get nothing
    here. An ability the card has only while it has a counter is listed with
    that condition, so each ability keeps its place in the list.
    """
    text = (obj.card_def.text if obj and obj.card_def else "") or ""
    return [
        ability for ability in parse_text_abilities(text)
        if ability.grantees is None or (
            not ability.grantees.lower().startswith('other ')
            and any(matches(obj, group, state, plural=True)
                    for group in re.split(r'\s+and\s+', ability.grantees))
        )
    ]


def activation_condition_holds(ability_text: str, player_id: str, state: GameState) -> bool:
    """Whether a text ability's "Activate only if ..." clause holds now.

    Checks three forms: "you control a(n) X [or a(n) Y]", "you control N
    or more [untapped] Xs" and "there is a(n) X card in your graveyard",
    where X is a noun phrase such as "legendary creature" or "creature
    with power 4 or greater" (see ``matches``). Text without the clause
    holds. A clause in any other form cannot be checked, so it does not
    hold and the ability is not offered.
    """
    clause_match = _ACTIVATE_ONLY_IF_RE.search(ability_text)
    if not clause_match:
        return True
    clause = clause_match.group(1).strip()

    battlefield = state.zones.get('battlefield')
    yours = [
        obj for obj_id in (battlefield.objects if battlefield else [])
        if (obj := state.objects.get(obj_id)) and obj.controller == player_id
    ]

    count_match = _CONTROL_COUNT_RE.match(clause)
    if count_match:
        number, untapped, phrase = count_match.groups()
        needed = int(number) if number.isdigit() else _NUMBER_WORDS.get(number.lower())
        if needed is None:
            return False
        count = sum(
            1 for obj in yours
            if not (untapped and obj.state.tapped) and matches(obj, phrase, state, plural=True)
        )
        return count >= needed

    any_match = _CONTROL_ANY_RE.match(clause)
    if any_match:
        phrases = _OR_RE.split(any_match.group(1))
        return any(matches(obj, phrase, state) for obj in yours for phrase in phrases)

    graveyard_match = _GRAVEYARD_CARD_RE.match(clause)
    if graveyard_match:
        graveyard = state.zones.get(f'graveyard_{player_id}')
        return any(
            (obj := state.objects.get(obj_id)) and matches(obj, graveyard_match.group(1), state)
            for obj_id in (graveyard.objects if graveyard else [])
        )

    return False


def matches(obj, phrase: str, state: GameState, plural: bool = False) -> bool:
    """Whether ``obj`` is what a noun phrase of an "Activate only if" clause names.

    Every word before "with" is a type, subtype or supertype the object
    has ("legendary creature", "Z-Fighter"); with ``plural`` the last one
    is plural ("untapped Elves" -> Elf). After "with" comes a keyword
    ("flying"), "power N or greater" or "a(n) <kind> counter [on it]".
    """
    names, _, quality = phrase.strip().partition(' with ')
    words = names.split()
    if not words:
        return False
    kinds = (
        {t.name.lower() for t in get_types(obj, state)}
        | {s.lower() for s in get_subtypes(obj, state)}
        | {s.lower() for s in get_supertypes(obj, state)}
    )
    head = words[-1].lower()
    head_forms = {head, head[:-1], head[:-2], head[:-3] + 'f'} if plural else {head}  # Elves -> Elf
    if not all(word.lower() in kinds for word in words[:-1]) or not head_forms & kinds:
        return False
    if not quality:
        return True
    power = _POWER_AT_LEAST_RE.match(quality)
    if power:
        return get_power(obj, state) >= int(power.group(1))
    counter = _COUNTER_RE.match(quality)
    if counter:
        return obj.state.counters.get(counter.group(1).lower(), 0) > 0
    if ' ' not in quality:
        return has_ability(obj, quality.lower(), state)
    return False


@dataclass(frozen=True)
class TextManaCost:
    """What a text mana ability costs besides tapping its source."""
    mana: ManaCost
    counter: Optional[tuple[str, int]]  # (kind, amount) taken off the source
    sacrifice_self: bool
    exile_self: bool
    steps: tuple  # casting_costs.CostStep, each of a kind in _TEXT_MANA_STEPS

    @property
    def tap_only(self) -> bool:
        """Its whole cost is {T}."""
        return (self.mana.is_free() and not self.counter and not self.sacrifice_self
                and not self.exile_self and not self.steps)


# The cost of an ability whose whole cost is {T}.
_TAP = TextManaCost(mana=ManaCost(), counter=None, sacrifice_self=False, exile_self=False, steps=())


@functools.lru_cache(maxsize=None)
def read_text_mana_cost(cost_text: str, source_name: str) -> Optional[TextManaCost]:
    """The cost of a text mana ability, or None when a part of it is one the
    mana ability path cannot pay.

    ``activated.parse_activation_cost`` reads each comma-separated part and
    drops a part it cannot read; here that part makes the cost unpayable, as
    do a card's hand or graveyard costs (discard or exile this card) and a
    cost step outside ``_TEXT_MANA_STEPS``.
    """
    from .activated import parse_activation_cost
    read: list[str] = []
    counter: Optional[tuple[str, int]] = None
    exile_self = False
    for part in (p.strip() for p in cost_text.split(',')):
        if _EXILE_THIS_PERMANENT_RE.match(part) or part.lower() == f'exile {source_name.lower()}':
            exile_self = True
            continue
        own_counter = _REMOVE_OWN_COUNTER_RE.match(part)
        if own_counter:
            count = own_counter.group(1).lower()
            amount = 1 if count in ('a', 'an') else int(count) if count.isdigit() else _NUMBER_WORDS.get(count)
            if amount is None:
                return None
            counter = (own_counter.group(2).lower(), amount)
            continue
        mana, tap, sacrifice, discard, exile, plan, part_counter = parse_activation_cost(part, source_name)
        if not (tap or mana is not None or sacrifice or plan or part_counter) or discard or exile:
            return None
        read.append(part)
    mana, _, sacrifice, _, _, plan, part_counter = parse_activation_cost(', '.join(read), source_name)
    if any(step.kind not in _TEXT_MANA_STEPS for step in plan or ()):
        return None
    return TextManaCost(
        mana=mana or ManaCost(), counter=counter or part_counter,
        sacrifice_self=sacrifice, exile_self=exile_self, steps=tuple(plan or ()),
    )


@dataclass(frozen=True)
class ManaAbility:
    """A mana ability a permanent has now (CR 605.1a): {T} in its cost and an
    effect that adds mana, its "Activate only if" clause holding."""
    index: int  # its place among the card's abilities: the N of "mana:N"
    text: str  # the ability as written ("{T}: Add {U} or {B}.")
    cost: TextManaCost
    options: tuple[tuple[ManaType, ...], ...]  # what one activation adds, one entry per choice; () when not read
    exact: bool  # tapped by hand it adds one of ``options``; otherwise the amount is not read
    restricted: bool  # "Spend this mana only ..."
    condition: Optional[str]  # its "Activate only if" clause
    # The spells its restricted mana may pay for (``parse_spend_restriction``
    # read with this permanent as the source); None when unrestricted, or when
    # the restriction admits no spell this engine reads.
    restriction: Optional[RestrictionFn] = None
    restriction_text: str = ""

    @property
    def tap_only(self) -> bool:
        return self.cost.tap_only

    def choices(self) -> tuple[tuple[str, str], ...]:
        """Each option tapped by hand, as (its mana letters, the ability with
        that option's symbols in place of its mana sentence, the cost and the
        sentences after it kept): "{T}: Add {U} or {B}." gives ("U", "{T}:
        Add {U}.") and ("B", "{T}: Add {B}."); "{T}, Pay 1 life: Add one mana
        of any color." gives ("W", "{T}, Pay 1 life: Add {W}.") and the
        other four colours."""
        letters = [''.join(unit.value for unit in option) for option in self.options]
        if len(self.options) < 2:
            return tuple((letter, self.text) for letter in letters)
        head, _, effect = self.text.partition(':')
        sentence = effect.split('.', 1)[0]
        start = len(head) + 1 + len(sentence) - len(sentence.lstrip())
        end = len(head) + 1 + len(sentence.rstrip())
        return tuple(
            (letter, self.text[:start] + 'Add ' + ''.join(f'{{{c}}}' for c in letter) + self.text[end:])
            for letter in letters
        )


class _ManaText(NamedTuple):
    """What a text ability is as a mana ability, read from its text alone."""
    cost: TextManaCost
    # How its mana sentence reads: 'symbols' ("Add {U} or {B}."), 'any colour'
    # ("Add one mana of any color."), 'combination' ("Add two mana in any
    # combination of colors."), 'each colour' (Bloom Tender), 'exiled colours'
    # (Pit of Offerings), or None when the amount is not read.
    kind: Optional[str]
    options: tuple[tuple[ManaType, ...], ...]  # what one activation adds, for the first three kinds
    restricted: bool  # "Spend this mana only ..."


@functools.lru_cache(maxsize=None)
def _read_mana_text(text: str, source_name: str) -> Optional[_ManaText]:
    """What a text ability is as a mana ability, from its text alone, or None
    when it is not a mana ability or its cost is one the mana path cannot pay."""
    cost_text, _, effect = text.partition(':')
    if '{t}' not in cost_text.lower():
        return None
    sentence = effect.split('.', 1)[0].strip()
    each_colour = bool(_EACH_COLOUR_RE.match(sentence))
    if not sentence.lower().startswith('add') and not each_colour:
        return None
    cost = read_text_mana_cost(_ABILITY_PREFIX_RE.sub('', cost_text.strip()), source_name)
    if cost is None:
        return None
    restricted = 'spend this mana only' in text.lower()
    written = _ADD_SYMBOLS_RE.match(sentence)
    combination = _ADD_COMBINATION_RE.match(sentence)
    amount = combination and _NUMBER_WORDS.get(combination.group(1).lower())
    if written:
        options = tuple(
            tuple(ManaType(symbol) for symbol in re.findall(r'\{([WUBRGC])\}', run))
            for run in re.findall(_MANA_RUN, written.group(1))
        )
        return _ManaText(cost, 'symbols', options, restricted)
    if _ADD_ANY_COLOUR_RE.match(sentence):
        return _ManaText(cost, 'any colour', tuple((colour,) for colour in _FIVE_COLOURS), restricted)
    if amount:
        return _ManaText(cost, 'combination', tuple(combinations_with_replacement(_FIVE_COLOURS, amount)), restricted)
    if each_colour:
        return _ManaText(cost, 'each colour', (), restricted)
    if _ADD_EXILED_COLOUR_RE.match(sentence):
        return _ManaText(cost, 'exiled colours', (), restricted)
    return _ManaText(cost, None, (), restricted)


def _colours_among_permanents(player_id: str, state: GameState) -> tuple[ManaType, ...]:
    battlefield = state.zones.get('battlefield')
    colours = {
        colour.value
        for obj_id in (battlefield.objects if battlefield else [])
        if (obj := state.objects.get(obj_id)) and obj.controller == player_id
        for colour in get_colors(obj, state)
    }
    return tuple(colour for colour in _FIVE_COLOURS if colour.value in colours)


def _exiled_cards_colours(obj, state: GameState) -> tuple[ManaType, ...]:
    """The colours among the cards ``obj`` exiled that are still in exile
    (``obj.state.exiled_with_source``)."""
    colours = {
        colour.value
        for card_id in obj.state.exiled_with_source
        if (card := state.objects.get(card_id)) and card.zone == ZoneType.EXILE
        for colour in get_colors(card, state)
    }
    return tuple(colour for colour in _FIVE_COLOURS if colour.value in colours)


def mana_abilities(obj, player_id: str, state: GameState) -> list[ManaAbility]:
    """The mana abilities ``obj`` has now, read for ``player_id`` (``_mana_abilities``)."""
    return kept(state, ("mana abilities", obj.id, player_id), _mana_abilities, obj, player_id, state)


def _mana_abilities(obj, player_id: str, state: GameState) -> list[ManaAbility]:
    """The mana abilities ``obj`` has now, read for ``player_id``.

    Each is a text ability with {T} in its cost and an effect that adds mana
    ("Add ...", or Bloom Tender's "For each color among permanents you
    control, add one mana of that color."), whose cost the mana path can pay
    and whose "Activate only if" clause holds now. A station ability needs
    its charge counters and an ability the card has "as long as it has a(n)
    <kind> counter" needs that counter. A land also has "{T}: Add <colour>."
    for each basic land type it has whose colour its text never adds alone
    (CR 305.6); those come after the text abilities, at a place fixed by the
    colour. An ability that would add no mana now is left out.

    A restricted ability ("Spend this mana only to cast ...", in its own
    text or printed apart from the card's only mana ability) carries the
    restriction read with ``obj`` as its source.
    """
    written = text_abilities(obj, state)
    card_text = (obj.card_def.text if obj.card_def else '') or ''
    # A restriction printed apart from the card's only mana ability is its own.
    card_restricted = 'spend this mana only' in card_text.lower() and sum(
        _read_mana_text(ability.text, obj.name) is not None for ability in written
    ) == 1
    abilities: list[ManaAbility] = []
    for index, ability in enumerate(written):
        if ability.while_counter and obj.state.counters.get(ability.while_counter, 0) <= 0:
            continue
        station = STATION_RE.match(ability.text)
        if station and obj.state.counters.get('charge', 0) < int(station.group(1)):
            continue
        read = _read_mana_text(ability.text, obj.name)
        if read is None or not activation_condition_holds(ability.text, player_id, state):
            continue
        cost, kind, options, restricted = read
        if kind == 'each colour':
            options = (_colours_among_permanents(player_id, state),)
        elif kind == 'exiled colours':
            options = tuple((colour,) for colour in _exiled_cards_colours(obj, state))
        exact = kind is not None
        if exact and not any(options):
            continue
        clause = _ACTIVATE_ONLY_IF_RE.search(ability.text)
        spend = None
        if restricted:
            spend = parse_spend_restriction(ability.text, source=obj)
        elif card_restricted:
            restricted = True
            spend = parse_spend_restriction(card_text, source=obj)
        abilities.append(ManaAbility(
            index=index, text=ability.text, cost=cost, options=options, exact=exact,
            restricted=restricted, condition=clause.group(1).strip() if clause else None,
            restriction=spend[0] if spend else None, restriction_text=spend[1] if spend else "",
        ))
    if CardType.LAND in obj.characteristics.types:
        types = [_BASIC_LAND_MANA[t] for t in sorted(obj.characteristics.subtypes) if t in _BASIC_LAND_MANA]
        if not types and obj.name in _BASIC_LAND_MANA:
            types = [_BASIC_LAND_MANA[obj.name]]
        written_colours = {
            option[0]
            for read in (_read_mana_text(ability.text, obj.name) for ability in written)
            if read and read.kind == 'symbols'
            for option in read.options if len(option) == 1
        }
        for place, colour in enumerate(_FIVE_COLOURS):
            if colour in types and colour not in written_colours:
                abilities.append(ManaAbility(
                    index=len(written) + place, text=f'{{T}}: Add {{{colour.value}}}.', cost=_TAP,
                    options=((colour,),), exact=True, restricted=False, condition=None,
                ))
    return abilities


def summoning_sick(obj, state: GameState) -> bool:
    """Whether a creature may not attack or pay {T} now (CR 302.6).

    A creature attacks, or pays {T} for an ability, only if its controller
    has controlled it continuously since that player's most recent turn
    began; haste lifts the rule. It counts as a creature now (a land a types
    query animates is one). Attacks (``CombatManager._can_attack``), mana
    abilities, auto-pay and every other {T} ability
    (``activated.can_pay_activation``) read this one rule.

    The engine keeps the parts of the rule:

    - ``state.turn_start_timestamp``, stamped as each turn begins.
    - ``obj.entered_zone_at``, and ``obj.state._controlled_since``, which a
      change of control stamps (``pipeline/handlers/control.py``).
    - ``obj.state.summoning_sickness``, set by a battlefield entry or a
      change of control and cleared for the active player's permanents as
      their turn begins.

    So a creature is sick when it entered or changed control at or after
    the current turn began, or when it is not its controller's turn and the
    flag is set: it came under their control after their most recent turn
    began, which was before this one.

    With no turn begun (a harness that runs no turn), it is sick only when
    it entered at the current timestamp and the flag is set; a harness
    clears the flag to call a creature established.
    """
    return kept(state, ("sick", obj.id), _summoning_sick, obj, state)


def _summoning_sick(obj, state: GameState) -> bool:

    if not is_creature(obj, state):
        return False

    turn_start = getattr(state, 'turn_start_timestamp', 0) or 0
    flag = bool(obj.state.summoning_sickness)
    if not turn_start:
        sick = obj.entered_zone_at == state.timestamp and flag
    else:
        since = max(obj.entered_zone_at, getattr(obj.state, '_controlled_since', obj.entered_zone_at))
        sick = since >= turn_start or (flag and obj.controller != _active_player(state))
    return sick and not has_ability(obj, 'haste', state)


def _active_player(state: GameState) -> Optional[str]:
    """The player whose turn it is: ``state.active_player``, which the turn
    manager sets as each turn begins, or the turn manager's own record when
    only that was set (a harness that stamps the turn by hand)."""
    if state.active_player:
        return state.active_player
    game = getattr(state, '_game', None)
    turn_manager = getattr(game, 'turn_manager', None)
    return getattr(turn_manager, 'active_player', None)


def _may_spend(restriction: Optional[RestrictionFn], for_card: Any) -> bool:
    """Whether mana carrying ``restriction`` may pay a cost of ``for_card``.

    Unrestricted mana pays any cost. Restricted mana ("Spend this mana only
    to cast ...") pays only for a spell its restriction admits: never a cost
    with no card (an activated ability's) or one of a permanent on the
    battlefield, which is not a spell being cast.
    """
    if restriction is None:
        return True
    if for_card is None or getattr(for_card, "zone", None) == ZoneType.BATTLEFIELD:
        return False
    try:
        return bool(restriction(for_card))
    except Exception:
        return False


@dataclass(frozen=True)
class AutoPayAbility:
    """One way auto-pay may tap a source: the options of the source's mana
    abilities that cost the same and spend alike, and what a tap for one of
    them costs besides {T}."""
    options: tuple[tuple[ManaType, ...], ...]  # what one tap makes, one entry per choice
    life: int = 0  # "Pay N life"
    taps: tuple = ()  # its "Tap an untapped <type> you control" cost steps
    restriction: Optional[RestrictionFn] = None  # "Spend this mana only to cast ..."
    restriction_text: str = ""

    @property
    def free(self) -> bool:
        """Its whole cost is {T}."""
        return not self.life and not self.taps

    @property
    def colours(self) -> frozenset:
        return frozenset(unit for option in self.options for unit in option)


# "Whenever you tap a creature for mana, add an additional {G}."
_ADDED_FOR_CREATURES_RE = re.compile(r'[Ww]henever you tap a creature for mana, add an additional \{([WUBRGC])\}')


@dataclass
class LandManaSource:
    """An untapped permanent auto-pay may tap now, and the ways it may."""
    land_id: str  # the permanent's id
    land_name: str
    abilities: tuple[AutoPayAbility, ...]
    is_snow: bool = False
    is_land: bool = True
    # What a tap for mana makes besides: (the permanent whose trigger adds it, the colour).
    added: tuple[tuple[str, ManaType], ...] = ()
    fights: int = 0  # what a tap takes out of the fight (``ManaSystem._fights``): a land that is awake has it too
    does: bool = False  # a land with an ability besides mana

    @property
    def dearness(self) -> tuple:
        """In what order auto-pay taps, by what the tap costs the player now: sleeping lands, those among them last that do
        something of their own; mana creatures and the like that will neither attack nor block; then who will, by strength,
        a creature before a land that is awake."""
        return self.fights, self.is_land == bool(self.fights), self.does

    @property
    def most(self) -> int:
        """The most mana one tap makes for any cost."""
        return max((len(option) for option in self.options), default=0) + len(self.added)

    @property
    def options(self) -> tuple[tuple[ManaType, ...], ...]:
        """What one tap makes for any cost, one entry per choice: the options
        of its unrestricted abilities."""
        return tuple(dict.fromkeys(
            option for ability in self.abilities if ability.restriction is None for option in ability.options
        ))

    @property
    def produces(self) -> list[ManaType]:
        """Every colour one tap can make for any cost."""
        return list(dict.fromkeys(unit for option in self.options for unit in option))


@dataclass(eq=False)
class _Made:
    """One unit a tapped source makes, as the payment planner sees it.
    ``colour`` is None for a source tapped for one unit of whichever of its
    ability's colours its slot takes."""
    source: LandManaSource
    ability: AutoPayAbility
    colour: Optional[ManaType]
    added_by: Optional[str] = None  # the permanent whose trigger adds it to the pool

    @property
    def colours(self) -> frozenset:
        return self.ability.colours if self.colour is None else frozenset({self.colour})


@dataclass
class _SourceCost:
    """What tapping one source for mana costs besides {T}: the life it pays
    and the other permanents it taps."""
    source_id: str
    life: int = 0
    taps: list[str] = field(default_factory=list)


@dataclass
class _Wish:
    """Something else a player could pay for: a card of their hand, or what the land ``of`` does besides mana (``taps`` it when
    that is a part of its cost)."""
    cost: ManaCost
    card: Any = None
    of: Optional[str] = None
    taps: Optional[str] = None


@dataclass
class _Payment:
    """How a cost is paid: the floating units spent, those another permanent
    adds to the pool as the sources are tapped, the sources tapped, the mana
    those taps make beyond the cost (it goes to the pool), and what each
    tapped source costs besides {T}."""
    spent: list[ManaUnit]
    added: list[_Made]
    tapped: list[LandManaSource]
    left_over: list[_Made]
    beyond: list[_SourceCost] = field(default_factory=list)

    @property
    def life(self) -> int:
        return sum(cost.life for cost in self.beyond)

    @property
    def cost_taps(self) -> list[str]:
        """The permanents the sources' costs tap."""
        return [obj_id for cost in self.beyond for obj_id in cost.taps]


# The most combinations of ways to tap the sources that can be tapped in
# more than one way (a land with "{T}: Add {C}." and "{T}: Add {C}{C}.
# Activate only if ...", Starting Town's free {C} and its coloured mana for
# a life) that one payment tries.
_MOST_SOURCE_CHOICES = 256
#: So many ways to pay one cost are compared by what they leave (``_kindest_payment``).
_MOST_PAYMENTS = 200
#: What of ``ManaSystem._fights`` one tap may cost to leave another card of the hand castable: Llanowar Elves pay for it, a land
#: awake as a 3/3 does not.
_LITTLE_FIGHT = 2
_ITS_OWN = 100  # how much the permanent whose own ability is paid for is wanted untapped: it is tapped for that last of all

# The cost steps of a mana ability auto-pay pays besides {T}.
_AUTO_PAY_STEPS = frozenset({'pay_life', 'tap'})


class ManaSystem:
    """
    High-level mana system that integrates with the game: the players' pools,
    and auto-pay, which pays a cost from the pool and the untapped sources.
    """

    def __init__(self, game_state: GameState):
        self.state = game_state
        self.pools: dict[str, ManaPool] = {}  # player_id -> ManaPool

    def get_pool(self, player_id: str) -> ManaPool:
        """Get or create a player's mana pool."""
        if player_id not in self.pools:
            self.pools[player_id] = ManaPool()
        return self.pools[player_id]

    def _auto_pay_abilities(self, obj, player_id: str) -> tuple[AutoPayAbility, ...]:
        """The ways auto-pay may tap ``obj`` now (``_read_auto_pay_abilities``)."""
        return kept(self.state, ("auto-pay", obj.id, player_id), self._read_auto_pay_abilities, obj, player_id)

    def _read_auto_pay_abilities(self, obj, player_id: str) -> tuple[AutoPayAbility, ...]:
        """The ways auto-pay may tap ``obj`` now: its mana abilities read
        exactly, those that cost the same and spend alike as one, the cheapest
        first (a source is tapped for one of them).

        An ability counts when its cost besides {T} is only "Pay N life" and
        "Tap an untapped <type> you control", and each is payable now with
        this source alone: the player has the life (CR 119.4), and has that
        many other untapped permanents of the type. A restricted ability
        counts with the spells its restriction admits; one whose restriction
        admits no spell this engine reads does not. One whose clause counts
        untapped permanents (Heritage Druid's "three or more untapped Elves")
        does not: tapping other sources in the same payment can turn the
        clause false, so it stays a hand action.
        """
        groups: dict[tuple, dict] = {}
        for ability in mana_abilities(obj, player_id, self.state):
            cost = ability.cost
            if (not cost.mana.is_free() or cost.counter or cost.sacrifice_self or cost.exile_self
                    or any(step.kind not in _AUTO_PAY_STEPS for step in cost.steps)):
                continue
            if ability.restricted and ability.restriction is None:
                continue
            if ability.condition and 'untapped' in ability.condition.lower():
                continue
            life = sum(step.amount for step in cost.steps if step.kind == 'pay_life')
            taps = tuple(step for step in cost.steps if step.kind == 'tap')
            if not self._beyond_tap_payable(obj, player_id, life, taps):
                continue
            key = (life, tuple((step.amount, frozenset(step.allowed_types or ())) for step in taps),
                   ability.index if ability.restricted else None)
            group = groups.setdefault(key, {'life': life, 'taps': taps, 'ability': ability, 'options': {}})
            group['options'].update(dict.fromkeys(option for option in ability.options if option))
        abilities = [
            AutoPayAbility(
                options=tuple(group['options']), life=group['life'], taps=group['taps'],
                restriction=group['ability'].restriction if group['ability'].restricted else None,
                restriction_text=group['ability'].restriction_text if group['ability'].restricted else "",
            )
            for group in groups.values() if group['options']
        ]
        return tuple(sorted(abilities, key=lambda ability: (not ability.free, ability.restriction is not None)))

    def _auto_pay_options(self, obj, player_id: str) -> tuple[tuple[ManaType, ...], ...]:
        """What auto-pay may tap ``obj`` for now, for some cost, one entry per
        choice across its ``_auto_pay_abilities``."""
        return tuple(dict.fromkeys(
            option for ability in self._auto_pay_abilities(obj, player_id) for option in ability.options
        ))

    def _beyond_tap_payable(self, obj, player_id: str, life: int, taps: tuple) -> bool:
        """Whether a mana ability's life and its taps of other permanents can
        be paid now, with ``obj`` (the source) tapped for its {T}."""
        player = self.state.players.get(player_id)
        if life and (player is None or player.life < life):
            return False
        return all(
            len(self._tap_candidates(player_id, step, exclude={obj.id})) >= step.amount for step in taps
        )

    def _tap_candidates(self, player_id: str, step, exclude: set) -> list[str]:
        """The permanents a "Tap an untapped <type> you control" cost may tap:
        the player's untapped permanents of the step's types now (any, when it
        names none) outside ``exclude``, so a land animated this turn is a
        creature. A creature that came under the player's control this turn
        may be tapped this way: CR 302.6 stops only its own {T}."""

        battlefield = self.state.zones.get('battlefield')
        return [
            obj_id for obj_id in (battlefield.objects if battlefield else [])
            if obj_id not in exclude
            and (obj := self.state.objects.get(obj_id)) is not None
            and obj.controller == player_id and not obj.state.tapped
            and (not step.allowed_types or get_types(obj, self.state) & step.allowed_types)
        ]

    def get_untapped_mana_sources(self, player_id: str) -> list[LandManaSource]:
        """What auto-pay may tap now: the player's untapped lands, then their
        other untapped permanents, leaving out summoning-sick creatures, each
        with the ways it may be tapped (``_auto_pay_abilities``)."""
        return kept(self.state, ("mana sources", player_id), self._untapped_mana_sources, player_id)

    def _untapped_mana_sources(self, player_id: str) -> list[LandManaSource]:
        from .queries import is_creature

        sources: list[LandManaSource] = []
        battlefield = self.state.zones.get('battlefield')
        added = tuple(self._added_for_creatures(player_id))
        for obj_id in battlefield.objects if battlefield else []:
            obj = self.state.objects.get(obj_id)
            if obj is None or obj.controller != player_id or obj.state.tapped or summoning_sick(obj, self.state):
                continue
            abilities = self._auto_pay_abilities(obj, player_id)
            if abilities:
                sources.append(LandManaSource(
                    land_id=obj.id,
                    land_name=obj.name,
                    abilities=abilities,
                    is_snow='Snow' in obj.characteristics.supertypes,
                    is_land=(land := CardType.LAND in obj.characteristics.types),
                    added=added if added and is_creature(obj, self.state) else (),
                    fights=self._fights(obj, player_id),
                    does=land and any(not self.is_mana_ability(ability) for ability in obj.state.activated_abilities),
                ))
        return sorted(sources, key=lambda source: not source.is_land)

    def _fights(self, obj, player_id: str) -> int:
        """What the player loses of a fight when ``obj`` is tapped now and stays so until they untap: its power for each of the
        attack it could still make this turn and the block it could make before then (at least 1 each), 0 for what does neither.

        Reported 2026-12-24: a Forest awake as a 6/3 with haste paid {1} while a plain Forest stood untapped beside it, and the
        attack that would have won was gone."""
        return kept(self.state, ("fights", obj.id, player_id), self._work_out_fights, obj, player_id)

    def _work_out_fights(self, obj, player_id: str) -> int:
        from .turn import Phase, Step

        if not is_creature(obj, self.state):
            return 0
        own = _active_player(self.state) == player_id
        turn = getattr(getattr(self.state, '_game', None), 'turn_manager', None)
        phase, step = getattr(turn, 'phase', Phase.PRECOMBAT_MAIN), getattr(turn, 'step', Step.MAIN)
        to_come = phase in (Phase.BEGINNING, Phase.PRECOMBAT_MAIN) or phase == Phase.COMBAT and (
            step == Step.BEGINNING_OF_COMBAT or step == Step.DECLARE_ATTACKERS and not own)
        attacks = own and to_come and not summoning_sick(obj, self.state) and not has_ability(obj, 'cant_attack', self.state) and (
            obj.state.can_attack_despite_defender or not has_ability(obj, 'defender', self.state))
        blocks = (own or to_come) and not has_ability(obj, 'cant_block', self.state)
        return max(1, get_power(obj, self.state)) * (attacks + blocks)

    def _added_for_creatures(self, player_id: str):
        """What the player's permanents add when a creature is tapped for mana
        (Badgermole Cub): (the permanent, the colour)."""
        battlefield = self.state.zones.get('battlefield')
        for obj_id in battlefield.objects if battlefield else []:
            obj = self.state.objects.get(obj_id)
            if obj is None or obj.controller != player_id or obj.card_def is None:
                continue
            for symbol in _ADDED_FOR_CREATURES_RE.findall(obj.card_def.text or ''):
                yield obj_id, ManaType(symbol)

    def get_untapped_lands(self, player_id: str) -> list[LandManaSource]:
        """The lands among ``get_untapped_mana_sources``."""
        return [source for source in self.get_untapped_mana_sources(player_id) if source.is_land]

    def taps_when_paying(self, obj) -> bool:
        """Whether auto-pay may tap ``obj`` for mana now: it is untapped, not
        a summoning-sick creature, and has a mana ability auto-pay reads
        (``_auto_pay_abilities``), for some cost."""
        return (
            not obj.state.tapped
            and not summoning_sick(obj, self.state)
            and bool(self._auto_pay_options(obj, obj.controller))
        )

    def _get_land_mana_production(self, land_obj) -> list[ManaType]:
        """The colours a land's mana abilities can make now (``mana_abilities``),
        its basic land types' among them."""
        return list(dict.fromkeys(
            unit
            for ability in mana_abilities(land_obj, land_obj.controller, self.state)
            for option in ability.options
            for unit in option
        ))

    def _parse_mana_abilities_from_text(self, text: str) -> list[ManaType]:
        """The colours the mana abilities written in ``text`` can make, read
        without a game: no "Activate only if" clause is checked, and an amount
        that depends on the game (Bloom Tender, Pit of Offerings) adds none."""
        produces: dict[ManaType, None] = {}
        for ability in parse_text_abilities(text or ''):
            read = _read_mana_text(ability.text, '')
            for option in read.options if read else ():
                produces.update(dict.fromkeys(option))
        return list(produces)

    def get_available_mana(self, player_id: str) -> dict[ManaType, int]:
        """The most of each colour the untapped sources could make (not the
        pool): each source counts the most of that colour one tap makes, so
        Bloom Tender counts one of each of its colours and a {C}{C} land two
        {C}. A source with a choice counts toward each colour it offers, so
        the total is an upper bound."""
        available = {mt: 0 for mt in ManaType}
        for source in self.get_untapped_mana_sources(player_id):
            for colour in source.produces:
                available[colour] += max(option.count(colour) for option in source.options)
            for _, colour in source.added:
                available[colour] += 1
        return available

    def can_cast(
        self,
        player_id: str,
        cost: ManaCost,
        x_value: int = 0,
        *,
        for_card: Any = None,
        taps: Optional[str] = None,
        beside: Iterable[ManaType] = (),
    ) -> bool:
        """
        Check if a player can pay a mana cost from the pool and untapped sources,
        and from what were there ``beside`` it.

        ``for_card`` is the card being cast (or its CardDefinition); restricted
        mana, in the pool or from a source, only counts when its predicate
        matches (``_may_spend``). ``taps`` is the permanent the rest of the
        cost taps ("{2}, {T}: ..."): it makes none of the mana.
        """
        pool = self.get_pool(player_id)
        if beside:
            has, pool = pool, ManaPool()
            pool.mana = [*has.mana, *map(ManaUnit, beside)]
        if pool.can_pay(cost, x_value, for_card=for_card):
            return True
        return self._plan(player_id, pool, cost, x_value, for_card, taps) is not None

    def _plan(self, player_id: str, pool: 'ManaPool', cost: ManaCost, x_value: int, for_card: Any,
              taps: Optional[str] = None, *, kindest: bool = False, of: Optional[str] = None) -> Optional[_Payment]:
        """``_plan_payment`` from what may be tapped now, or the ``_kindest_payment``. The creature that helps pay the cost
        makes no mana for it, nor does the permanent the cost ``taps``."""
        plan = functools.partial(self._kindest_payment, of=of) if kindest else self._plan_payment
        spent = self.state.objects.get(cost.helper or taps or "")
        if spent is None:
            return plan(player_id, pool, self.get_untapped_mana_sources(player_id), cost, x_value, for_card=for_card)
        was = spent.state.tapped
        with supposing():
            spent.state.tapped = True
            try:
                return plan(player_id, pool, self.get_untapped_mana_sources(player_id), cost, x_value, for_card=for_card)
            finally:
                spent.state.tapped = was

    def _kindest_payment(
        self,
        player_id: str,
        pool: 'ManaPool',
        sources: list['LandManaSource'],
        cost: ManaCost,
        x_value: int,
        *,
        for_card: Any = None,
        of: Optional[str] = None,
    ) -> Optional[_Payment]:
        """Of the payments there are the one that leaves the player most: first the permanent ``of`` whose ability is paid
        for, untapped (a land that becomes a creature is to attack), then what is to attack or block (more than
        ``_LITTLE_FIGHT`` of it), then cards of their hand they can still cast this turn, then the smallest of the creatures,
        then lands that can still do what else they do ("{4}: This land becomes a creature"), then what ``_plan_payment``
        takes by itself. Where the floating mana pays alone nothing is tapped, and which of it pays is chosen the same way.

        Reported 2026-12-24: Badgermole Cub was paid with Blooming Marsh and Swamp, because Soulstone Sanctuary "can do
        something else" that three lands never pay for, and Requiting Hex had no black mana left. And of {B}{G}{G} it took
        {B}{G}, with three black cards in the hand."""
        wanted = self._wanted_after(player_id, pool, sources, for_card)
        taps = [] if pool.can_pay(cost, x_value, for_card=for_card) else sources
        itself = next((s for s in sources if s.land_id == of), None)
        if itself is not None:
            wanted[id(itself)] += _ITS_OWN
        best = self._plan_payment(player_id, pool, taps, cost, x_value, for_card=for_card, wanted=wanted)
        if best is None:
            return best
        purses = self._purses(pool, len(best.spent), wanted, for_card)
        if len(purses) == 1 and len(best.tapped) in (0, len(sources)):
            return best
        wishes = self._wishes(player_id, sources, for_card)
        paid = replace(cost, generic=cost.generic + cost.x_count * x_value, x_count=0)
        spared = itself is None or self._plan_payment(
            player_id, pool, [s for s in sources if s is not itself], cost, x_value, for_card=for_card) is not None
        still_cast, still_do = (sum(
            self._both_payable(player_id, pool, sources, paid, for_card, wish) for wish in wishes if (wish.card is None) == own
        ) for own in (False, True))

        def out_of_the_fight(plan: _Payment) -> tuple[int, int]:
            """How much it takes, by those that are missed there and by those that hardly are, as less than nothing."""
            each = [s.fights for s in plan.tapped] + [self._fights(self.state.objects[oid], player_id) for oid in plan.cost_taps]
            return -sum(n for n in each if n > _LITTLE_FIGHT), -sum(n for n in each if n <= _LITTLE_FIGHT)

        def leaves(plan: _Payment) -> tuple[bool, int, int, int, int]:
            gone = {source.land_id for source in plan.tapped} | set(plan.cost_taps)
            purse = ManaPool()
            spent = {id(unit) for unit in plan.spent}
            purse.mana = [unit for unit in pool.mana if id(unit) not in spent]
            for unit in plan.left_over:
                purse.add(unit.colour or next(c for c in ManaType if c in unit.colours), restriction=unit.ability.restriction)
            still = [wish for wish in wishes if wish.taps not in gone and self._plan_payment(
                player_id, purse, [s for s in sources if s.land_id not in gone and s.land_id != wish.taps], wish.cost, 0,
                for_card=wish.card) is not None]
            cards = sum(wish.card is not None for wish in still)
            big, small = out_of_the_fight(plan)
            return of not in gone, big, cards, small, len(still) - cards

        # What is tapped by itself takes as little out of the fight as any payment does (``dearness``).
        big, small = out_of_the_fight(best)
        most = spared, big, still_cast, small, still_do
        left = leaves(best) if spared or still_cast or still_do else most
        if left >= most:
            return best
        # What is alike is one kind: a payment is so many of each.
        does = {wish.taps or wish.of for wish in wishes if wish.card is None}
        kinds: dict[tuple, list[LandManaSource]] = {}
        for s in sources:
            kinds.setdefault((
                s is itself, s.dearness, s.is_snow, s.added, tuple((a.options, a.life, a.restriction_text) for a in s.abilities),
                s.land_name if s.land_id in does or any(a.taps for a in s.abilities) else None,
            ), []).append(s)
        needs = paid.mana_value - paid.helps
        tries = [
            [s for kind, n in zip(kinds.values(), counts) for s in kind[:n]]
            for counts in product(*(range(min(len(kind), needs) + 1) for kind in kinds.values())) if 0 < sum(counts) <= needs
        ] if best.tapped else [[]]
        tries.sort(key=lambda tapped: (
            sum(s.fights for s in tapped), sum(not s.is_land for s in tapped), sum(s.does for s in tapped),
            sum(s.most > 1 for s in tapped), sum(wanted[id(s)] for s in tapped),
            sum(len(s.options) > 1 for s in tapped),
        ))
        for tapped, purse in islice(product(tries, purses), _MOST_PAYMENTS):
            plan = self._plan_payment(player_id, purse, tapped, cost, x_value, for_card=for_card, wanted=wanted)
            if plan is None or len(plan.tapped) < len(tapped):
                continue
            if (leaving := leaves(plan)) > left:
                best, left = plan, leaving
                if left >= most:
                    break
        return best

    @staticmethod
    def _purses(pool: 'ManaPool', spends: int, wanted: dict[int, float], for_card: Any) -> list['ManaPool']:
        """The ways to take ``spends`` units out of the floating mana, each as a pool of those alone, the least ``wanted``
        first; ``pool`` itself where they all come to the same."""
        kinds: dict[tuple, list[ManaUnit]] = {}
        for unit in pool.mana:
            if pool._unit_is_spendable(unit, for_card):
                kinds.setdefault((unit.color, unit.snow, unit.restriction_text, unit.restriction is None), []).append(unit)
        if len(kinds) < 2 or spends in (0, sum(map(len, kinds.values()))):
            return [pool]
        purses = []
        for counts in product(*(range(min(len(kind), spends) + 1) for kind in kinds.values())):
            if sum(counts) == spends:
                purse = ManaPool()
                purse.mana = [unit for kind, n in zip(kinds.values(), counts) for unit in kind[:n]]
                purses.append(purse)
        return sorted(purses, key=lambda purse: sum(wanted.get(id(unit), 0) for unit in purse.mana))

    def _wishes(self, player_id: str, sources: list['LandManaSource'], for_card: Any) -> list['_Wish']:
        """What else the player could still pay for this turn: the other cards of their hand (on the other player's turn
        only what can be cast then), and what the lands among ``sources`` do besides mana."""
        from .cost_query import get_effective_mana_cost

        own, wishes = self.state.active_player == player_id, []
        hand = self.state.zones.get(f"hand_{player_id}")
        for oid in hand.objects if hand else []:
            card = self.state.objects.get(oid)
            if card is None or card is for_card or not card.characteristics.mana_cost:
                continue
            if own or CardType.INSTANT in card.characteristics.types or has_ability(card, "flash", self.state):
                cost = get_effective_mana_cost(card, player_id, self.state)
                wishes.append(_Wish(replace(cost, generic=cost.generic + cost.x_count, x_count=0), card=card))
        for s in sources:
            for ability in self.state.objects[s.land_id].state.activated_abilities if s.is_land else []:
                if ability.mana_cost is not None and not ability.mana_cost.is_free() and (own or not ability.sorcery_speed):
                    wishes.append(_Wish(ability.mana_cost, of=s.land_id, taps=s.land_id if ability.requires_tap else None))
        return wishes

    def _both_payable(self, player_id: str, pool: 'ManaPool', sources: list['LandManaSource'], cost: ManaCost, for_card: Any,
                      wish: '_Wish') -> bool:
        """Whether some payment of ``cost`` could leave enough for ``wish``. Yes where mana is for certain spells only: it may be."""
        from .casting_costs import add_mana_costs

        others = [s for s in sources if s.land_id != wish.taps]
        if any(ability.restriction for s in others for ability in s.abilities) or any(unit.restriction for unit in pool.mana):
            return self._plan_payment(player_id, pool, others, wish.cost, 0, for_card=wish.card) is not None
        return self._plan_payment(player_id, pool, others, add_mana_costs(cost, wish.cost), 0, for_card=for_card) is not None

    def _plan_payment(
        self,
        player_id: str,
        pool: 'ManaPool',
        sources: list['LandManaSource'],
        cost: ManaCost,
        x_value: int,
        *,
        for_card: Any = None,
        wanted: Optional[dict[int, float]] = None,
    ) -> Optional[_Payment]:
        """How ``player_id`` pays ``cost`` from the pool and ``sources``, or None.

        ``can_cast`` asks whether a plan exists and ``pay_cost`` carries it out,
        so what legality offers is what gets charged. Each mana symbol is a
        slot for one unit: a coloured symbol takes its colour, a hybrid symbol
        either colour, {S} a snow unit, generic and X any unit; a Phyrexian
        symbol takes its colour, as ``ManaPool.pay`` pays it. {2/W} is tried
        as a W slot, then as two generic slots.

        A floating unit is its colour. A source is tapped one of its ways
        (``AutoPayAbility``); a restricted way counts only when ``for_card``
        is a spell its restriction admits. A way whose every choice is one
        unit is one unit of whichever of its colours its slot takes; a way
        that makes several units (Bloom Tender, a {C}{C} land) gives each of
        them, and one that makes several units in more than one way is tried
        with each choice. A source with more than one way is tried with each,
        the cheapest first (at most ``_MOST_SOURCE_CHOICES`` combinations).
        A source is tapped when any of its units fills a slot, and the units
        the cost does not take go to the pool, restricted as their way is.

        A tapped source's cost beyond {T} is paid with the rest
        (``_beyond_tap``): the life, and the other permanents it taps, none
        of them a source this payment taps for mana; a combination whose
        costs the player cannot pay is not a plan.

        Slots are filled by augmenting paths, offering units in order:
        floating mana, then sources by what tapping them costs the player
        (``LandManaSource.dearness``); among alike, sources of
        one unit before sources of several, then the least ``wanted``
        (``_wanted_after``), and one colour before several.
        A unit is kept only when it fills one more slot, so floating mana is
        spent first (the least ``wanted`` of it) and who could attack is
        tapped last.
        """
        wanted = wanted or {}
        spendable = [unit for unit in pool.mana if pool._unit_is_spendable(unit, for_card)]
        floating = [
            (frozenset({unit.color}), unit.snow, unit)
            for unit in sorted(spendable, key=lambda unit: (unit.restriction is not None, wanted.get(id(unit), 0)))
        ]
        # Each source's ways for this payment: (its ability, one of the
        # ability's options, or None for one unit of any of its colours).
        ways: dict[int, list[tuple[AutoPayAbility, Optional[tuple[ManaType, ...]]]]] = {}
        for s in sources:
            for ability in s.abilities:
                if not _may_spend(ability.restriction, for_card):
                    continue
                if all(len(option) == 1 for option in ability.options):
                    ways.setdefault(id(s), []).append((ability, None))
                else:
                    ways.setdefault(id(s), []).extend((ability, option) for option in ability.options)
        ordered = sorted((s for s in sources if id(s) in ways), key=lambda s: (
            wanted.get(id(s), 0) >= _ITS_OWN,
            s.dearness,
            any(option is not None and len(option) > 1 for _, option in ways[id(s)]),
            wanted.get(id(s), 0),
            len({unit for ability, _ in ways[id(s)] for unit in ability.colours}) > 1,
        ))
        choosy = [s for s in ordered if len(ways[id(s)]) > 1]
        source_ids = {s.land_id for s in sources}

        def colours(*symbols: str) -> frozenset:
            return frozenset(pool._symbol_to_type(symbol) for symbol in symbols) - {None}

        slots = [
            (colours(symbol), False)
            for symbol, count in (('W', cost.white), ('U', cost.blue), ('B', cost.black),
                                  ('R', cost.red), ('G', cost.green), ('C', cost.colorless))
            for _ in range(count)
        ]
        slots += [(None, True)] * cost.snow
        slots += [(colours(*pair), False) for pair in cost.hybrid if not any(o.isdigit() for o in pair)]
        slots += [(colours(symbol), False) for symbol in cost.phyrexian]
        slots += [(None, False)] * cost.of_any_kind(x_value)
        twobrid = [sorted(pair, key=str.isdigit) for pair in cost.hybrid if any(o.isdigit() for o in pair)]

        for as_generic in sorted(product((False, True), repeat=len(twobrid)), key=sum):
            extra = []
            for (colour, generic), paid_as_generic in zip(twobrid, as_generic):
                extra += [(None, False)] * int(generic) if paid_as_generic else [(colours(colour), False)]
            for picks in islice(product(*(ways[id(s)] for s in choosy)), _MOST_SOURCE_CHOICES):
                chosen = {id(s): way for s, way in zip(choosy, picks)}
                made = {id(s): self._units_made(s, *chosen.get(id(s), ways[id(s)][0])) for s in ordered}
                units = floating + [
                    (unit.colours, unit.source.is_snow, unit) for s in ordered for unit in made[id(s)]
                ]
                filled = self._fill_slots(units, slots + extra)
                if filled is None:
                    continue

                def taps() -> list[LandManaSource]:
                    used = {id(unit) for unit in filled}
                    return [s for s in ordered if any(id(unit) in used for unit in made[id(s)])]

                # A source of several units may have made an earlier one needless.
                for s in taps() if any(len(units_made) > 1 for units_made in made.values()) else ():
                    still = {id(other) for other in taps() if other is not s}
                    without = [u for u in units if not isinstance(u[2], _Made) or id(u[2].source) in still]
                    fewer = self._fill_slots(without, slots + extra)
                    if fewer is not None:
                        units, filled = without, fewer
                used = {id(unit) for unit in filled}
                tapped = taps()
                beyond = self._beyond_tap(player_id, [(s, made[id(s)][0].ability) for s in tapped], source_ids)
                if beyond is None:
                    continue
                return _Payment(
                    spent=[unit for unit in filled if isinstance(unit, ManaUnit)],
                    added=[unit for unit in filled if isinstance(unit, _Made) and unit.added_by],
                    tapped=tapped,
                    left_over=[unit for s in tapped for unit in made[id(s)]
                               if id(unit) not in used and not unit.added_by],
                    beyond=beyond,
                )
        return None

    def _wanted_after(self, player_id: str, pool: 'ManaPool', sources: list['LandManaSource'], for_card: Any) -> dict[int, float]:
        """How much the player's other cards in hand want each source left untapped, and each unit of floating mana left
        unspent: for each colour it makes, the symbols of that colour they ask for, over all that make it."""
        asked: Counter = Counter()
        hand = self.state.zones.get(f"hand_{player_id}")
        for oid in hand.objects if hand else []:
            card = self.state.objects.get(oid)
            if card is None or card is for_card or not card.characteristics.mana_cost:
                continue
            cost = ManaCost.parse(card.characteristics.mana_cost)
            asked.update({ManaType.WHITE: cost.white, ManaType.BLUE: cost.blue, ManaType.BLACK: cost.black,
                          ManaType.RED: cost.red, ManaType.GREEN: cost.green})
        makes = {id(s): {unit for ability in s.abilities for unit in ability.colours} for s in sources}
        makes |= {id(unit): {unit.color} for unit in pool.mana}
        makers = Counter(colour for colours in makes.values() for colour in colours)
        return {s: sum(asked[c] / makers[c] for c in colours) for s, colours in makes.items()}

    @staticmethod
    def _units_made(source: LandManaSource, ability: AutoPayAbility,
                    option: Optional[tuple[ManaType, ...]]) -> list[_Made]:
        """The units ``source`` gives the planner tapped for ``ability``: those
        of ``option``, or one unit of any of the ability's colours, then what
        other permanents add to the tap."""
        added = [_Made(source, ability, colour, added_by) for added_by, colour in source.added]
        if option is None:
            return [_Made(source, ability, None)] + added
        return [_Made(source, ability, colour) for colour in option] + added

    def _beyond_tap(
        self, player_id: str, tapped: list[tuple[LandManaSource, AutoPayAbility]], mana_sources: set,
    ) -> Optional[list[_SourceCost]]:
        """What tapping each source for its ability costs besides {T}: the
        life to pay and the permanents to tap, one entry per source that costs
        either, or None when the player cannot pay it. A permanent a payment
        taps for a cost is untapped, is none of the tapped sources, and is the
        one missed least: first in a fight (``_fights``), then for its mana
        (one of ``mana_sources``)."""
        life = sum(ability.life for _, ability in tapped)
        player = self.state.players.get(player_id)
        if life and (player is None or player.life < life):
            return None
        taken = {source.land_id for source, _ in tapped}
        costs: list[_SourceCost] = []
        for source, ability in tapped:
            if ability.free:
                continue
            cost = _SourceCost(source.land_id, life=ability.life)
            for step in ability.taps:
                candidates = sorted(self._tap_candidates(player_id, step, taken), key=lambda oid: (
                    self._fights(self.state.objects[oid], player_id), oid in mana_sources))
                if len(candidates) < step.amount:
                    return None
                cost.taps += candidates[:step.amount]
                taken.update(candidates[:step.amount])
            costs.append(cost)
        return costs

    @staticmethod
    def _fill_slots(units: list[tuple], slots: list[tuple]) -> Optional[list]:
        """One unit per slot, by augmenting paths over ``units`` in order.

        A unit ``(colours, snow, ref)`` fits a slot ``(colours or None, needs
        snow)`` when it can make one of the slot's colours (None takes any)
        and is snow if the slot needs snow. Returns each slot's ``ref``, or
        None when some slot stays empty.
        """
        if len(units) < len(slots):
            return None
        holder: list[Optional[int]] = [None] * len(slots)

        def fits(unit: tuple, slot: tuple) -> bool:
            unit_colours, unit_snow, _ = unit
            slot_colours, needs_snow = slot
            return (slot_colours is None or bool(unit_colours & slot_colours)) and (unit_snow or not needs_snow)

        def place(u: int, seen: set[int]) -> bool:
            for s, slot in enumerate(slots):
                if s in seen or not fits(units[u], slot):
                    continue
                seen.add(s)
                if holder[s] is None or place(holder[s], seen):
                    holder[s] = u
                    return True
            return False

        filled = 0
        for u in range(len(units)):
            if filled == len(slots):
                break
            filled += place(u, set())
        if filled < len(slots):
            return None
        return [units[u][2] for u in holder]

    def pay_cost(
        self,
        player_id: str,
        cost: ManaCost,
        x_value: int = 0,
        *,
        for_card: Any = None,
        taps: Optional[str] = None,
        of: Optional[str] = None,
    ) -> bool:
        """
        Pay a mana cost: floating mana first, then untapped sources for the rest.

        Pays every cost ``can_cast`` calls payable. Returns False, and taps and
        spends nothing, when the pool and the untapped sources cannot pay.
        Mana a tapped source makes beyond the cost goes to the pool, which
        empties when the step ends.

        The sources are tapped, and each one's cost beyond {T} is paid
        (``_tap_and_pay_life``): its life, and the other permanents it taps.

        ``for_card`` is the card whose cost is being paid; restricted mana,
        in the pool or from a source, is only spent when its predicate matches.
        ``taps`` is the permanent the rest of the cost taps, as in ``can_cast``;
        ``of`` the one whose ability this is, tapped for it last.
        """
        pool = self.get_pool(player_id)
        if len(pool.mana) == cost.mana_value + cost.x_count * x_value - cost.helps and pool.can_pay(cost, x_value, for_card=for_card):
            self._tap_helper(player_id, cost)
            return pool.pay(cost, x_value, for_card=for_card)

        plan = self._plan(player_id, pool, cost, x_value, for_card, taps, kindest=True, of=of)
        if plan is None:
            return False
        self._tap_helper(player_id, cost)
        spent_ids = {id(unit) for unit in plan.spent}
        pool.mana = [unit for unit in pool.mana if id(unit) not in spent_ids]
        self._tap_and_pay_life(player_id, plan)
        for unit in plan.added:
            there = next((u for u in pool.mana if u.source_id == unit.added_by and u.color == unit.colour), None)
            if there is not None:
                pool.mana.remove(there)
        for unit in plan.left_over:
            # A source tapped for what another permanent adds to it still gives its own mana, of a colour it can make.
            colour = unit.colour or next(c for c in ManaType if c in unit.colours)
            pool.add(colour, snow=unit.source.is_snow, source_id=unit.source.land_id,
                     restriction=unit.ability.restriction, restriction_text=unit.ability.restriction_text)
        return True

    def _tap_helper(self, player_id: str, cost: ManaCost) -> None:
        """Tap the creature that helps pay ``cost``."""
        if cost.helper is None:
            return
        self.state.objects[cost.helper].state.tapped = True
        pipeline = getattr(self.state, "_pipeline", None)
        if pipeline is not None:
            pipeline.emit(Event(type=EventType.TAP, payload={'object_id': cost.helper}, source=cost.helper, controller=player_id))

    def _tap_and_pay_life(self, player_id: str, plan: _Payment) -> None:
        """Tap a payment's sources and the permanents their costs tap, and pay
        its life.

        In a Magic game each is an event through the game's pipeline
        (``state._pipeline``), so triggers hear it:

        - each source, ``TAP`` ``{'object_id', 'for_mana': True}``;
        - each permanent a source's cost taps, ``TAP`` ``{'object_id'}``;
        - each source's life, ``LIFE_CHANGE`` ``{'player', 'amount': -life}``,
          which lowers the life (it is not lowered here too).

        Each event's source is the tapped source (for a cost tap, the source
        whose cost it pays), its controller the paying player. Every
        permanent is marked tapped before any event, as the hand path does,
        so nothing later in the payment reuses it. With no pipeline (a bare
        ``ManaSystem``), or in another game, the state is changed directly.
        """
        cost_taps = {cost.source_id: cost.taps for cost in plan.beyond}
        taps = []  # (permanent, the source whose payment taps it, for_mana)
        for source in plan.tapped:
            taps.append((source.land_id, source.land_id, True))
            taps += [(obj_id, source.land_id, False) for obj_id in cost_taps.get(source.land_id, [])]
        for obj_id, _, _ in taps:
            self.state.objects[obj_id].state.tapped = True

        pipeline = getattr(self.state, "_pipeline", None)
        if pipeline is None or self.state.game_mode != "mtg":
            if plan.life:
                self.state.players[player_id].life -= plan.life
            return

        for obj_id, source_id, for_mana in taps:
            payload = {'object_id': obj_id, 'for_mana': True} if for_mana else {'object_id': obj_id}
            pipeline.emit(Event(type=EventType.TAP, payload=payload, source=source_id, controller=player_id))
        for cost in plan.beyond:
            if cost.life:
                pipeline.emit(Event(type=EventType.LIFE_CHANGE, payload={'player': player_id, 'amount': -cost.life},
                                    source=cost.source_id, controller=player_id))

    def produce_mana(
        self,
        player_id: str,
        color: ManaType,
        amount: int = 1,
        snow: bool = False,
        source_id: str = None,
        *,
        restriction: Optional[RestrictionFn] = None,
        restriction_text: str = "",
    ):
        """Add mana to a player's pool.

        When ``restriction`` is set, the produced unit(s) carry that
        spend-restriction predicate (see ``ManaUnit.restriction``).
        """
        pool = self.get_pool(player_id)
        pool.add(
            color, amount, snow, source_id=source_id,
            restriction=restriction, restriction_text=restriction_text,
        )

    def produce_mana_restricted(
        self,
        player_id: str,
        color: ManaType,
        amount: int,
        restriction: RestrictionFn,
        *,
        snow: bool = False,
        source_id: str = None,
        restriction_text: str = "",
    ):
        """Add restricted mana to a player's pool.

        Convenience wrapper around ``produce_mana`` for cards that produce
        "Spend this mana only to ..." mana. Each unit will only be spent on
        a spell for which ``restriction(card_def)`` returns True.
        """
        self.produce_mana(
            player_id, color, amount, snow=snow, source_id=source_id,
            restriction=restriction, restriction_text=restriction_text,
        )

    def empty_pools(self):
        """Empty all mana pools (phase/step transition)."""
        for pool in self.pools.values():
            pool.empty()

    def is_mana_ability(self, ability) -> bool:
        """
        Check if an ability is a mana ability.

        Mana abilities:
        - Don't target
        - Could produce mana
        - Aren't loyalty abilities
        - Resolve immediately (don't use the stack)
        """
        # This would need the ability structure to be defined
        # For now, return False and implement when abilities are defined
        return getattr(ability, 'is_mana_ability', False)


# Convenience functions for card definitions
def parse_cost(cost_string: str) -> ManaCost:
    """Parse a mana cost string."""
    return ManaCost.parse(cost_string)


def color_identity(cost_string: str) -> set[Color]:
    """Get color identity from a mana cost string."""
    return ManaCost.parse(cost_string).colors


# ----------------------------------------------------------------------
# Restriction predicates
# ----------------------------------------------------------------------
#
# Predicates take a "card-like" argument: the in-flight ``GameObject`` (so we
# can read ``.characteristics``) or a ``CardDefinition`` (so we can read
# ``.characteristics`` directly). All accessors below tolerate either.


def _card_chars(card: Any):
    """Return the Characteristics object for ``card``, or None if missing."""
    if card is None:
        return None
    chars = getattr(card, "characteristics", None)
    return chars


def _card_subtypes(card: Any) -> set[str]:
    chars = _card_chars(card)
    if chars is None:
        return set()
    subs = getattr(chars, "subtypes", None) or set()
    return {str(s) for s in subs}


def _card_types(card: Any) -> set:
    chars = _card_chars(card)
    if chars is None:
        return set()
    return set(getattr(chars, "types", None) or set())


def mana_value(obj: Any, state: GameState) -> int:
    """Its mana value as it is now: X counts as what was chosen while it is a spell (CR 202.3e), a room by its doors."""
    cost = ManaCost.parse(cost_of(obj))
    x = 0
    if cost.x_count and obj.zone == ZoneType.STACK:
        x = next((item.x_value or 0 for item in state._game.stack.items if getattr(item, "card_id", None) == obj.id), 0)
    return cost.mana_value + x * cost.x_count


def _card_mana_value(card: Any) -> int:
    chars = _card_chars(card)
    if chars is None:
        return 0
    cost_str = getattr(chars, "mana_cost", None)
    if cost_str is None:
        cost_str = getattr(card, "mana_cost", None)
    if not cost_str:
        return 0
    try:
        return int(ManaCost.parse(cost_str).mana_value)
    except Exception:
        return 0


def _card_has_x_in_cost(card: Any) -> bool:
    chars = _card_chars(card)
    if chars is None:
        return False
    cost_str = getattr(chars, "mana_cost", None)
    if cost_str is None:
        cost_str = getattr(card, "mana_cost", None)
    if not cost_str:
        return False
    try:
        return ManaCost.parse(cost_str).x_count > 0
    except Exception:
        return False


def restriction_subtype(*subtypes: str) -> RestrictionFn:
    """Return a predicate that accepts cards with any of the given subtypes.

    Subtypes are compared case-insensitively against the card's printed
    subtypes (``card.characteristics.subtypes``).
    """
    wanted = {s.lower() for s in subtypes}

    def _pred(card: Any) -> bool:
        if card is None:
            return False
        return any(s.lower() in wanted for s in _card_subtypes(card))

    return _pred


def restriction_card_type(*card_types) -> RestrictionFn:
    """Return a predicate that accepts cards with any of the given card types
    (CardType enum values, e.g. CardType.CREATURE)."""
    wanted = set(card_types)

    def _pred(card: Any) -> bool:
        if card is None:
            return False
        return bool(_card_types(card) & wanted)

    return _pred


def restriction_min_mana_value(min_mv: int, include_x: bool = True) -> RestrictionFn:
    """Return a predicate that accepts cards with mana value >= ``min_mv``.

    When ``include_x`` is True (default) cards with ``{X}`` in their cost
    also pass — matching the common "spells with mana value 5+ or with {X}
    in their costs" pattern.
    """
    def _pred(card: Any) -> bool:
        if card is None:
            return False
        mv = _card_mana_value(card)
        if mv >= min_mv:
            return True
        if include_x and _card_has_x_in_cost(card):
            return True
        return False

    return _pred


def restriction_or(*predicates: RestrictionFn) -> RestrictionFn:
    """Combine predicates with OR — passes if any sub-predicate passes."""
    preds = [p for p in predicates if p is not None]

    def _pred(card: Any) -> bool:
        return any(p(card) for p in preds)

    return _pred


def restriction_and(*predicates: RestrictionFn) -> RestrictionFn:
    """Combine predicates with AND — passes only if all sub-predicates pass."""
    preds = [p for p in predicates if p is not None]
    if not preds:
        return lambda _card: True

    def _pred(card: Any) -> bool:
        return all(p(card) for p in preds)

    return _pred


def restriction_chosen_type(source: Any) -> RestrictionFn:
    """A predicate that accepts a card whose subtypes hold the creature type
    ``source`` chose as it entered (``source.state.chosen_type``, which a card
    that makes the choice records). With no source or no choice recorded it
    accepts nothing."""
    chosen = getattr(getattr(source, "state", None), "chosen_type", None)

    def _pred(card: Any) -> bool:
        return bool(chosen) and str(chosen).lower() in {s.lower() for s in _card_subtypes(card)}

    return _pred


def _cast_from_exile(card: Any) -> bool:
    """A spell cast from exile: the card is in exile while its cost is paid
    (``PrioritySystem`` pays a cast's cost before the card moves to the stack)."""
    return getattr(card, "zone", None) == ZoneType.EXILE


# "..., and that spell can't be countered" (Cavern of Souls): what the spell
# gains, not a rule for spending the mana.
_CANT_BE_COUNTERED_RE = re.compile(r",?\s*and that spell can['’]t be countered", re.IGNORECASE)
_CHOSEN_TYPE_RE = re.compile(r"\s*\bof the chosen type\b", re.IGNORECASE)
_FROM_EXILE_RE = re.compile(r"\s*\bfrom exile\b", re.IGNORECASE)


def parse_spend_restriction(text: str, *, source: Any = None) -> Optional[tuple[RestrictionFn, str]]:
    """Read a "Spend this mana only to cast ..." restriction from rules text.

    Returns ``(predicate, summary)``, or ``None`` when the text has no
    spell-cast restriction this reads. ``source`` is the permanent whose
    ability makes the mana; a clause that depends on it reads it.

    - "a creature spell" (Rockface Village), "Elemental spells"
      (Flamebraider), "a Dragon spell or an Omen spell" (Maelstrom of the
      Spirit Dragon): the card types and subtypes named.
    - "spells with mana value N or greater", "spells with {X} in their mana
      costs".
    - "a creature spell of the chosen type" (Cavern of Souls, Secluded
      Courtyard) and "a spell of the chosen type" (Eclipsed Realms): a spell
      with the types named whose subtypes hold the type ``source`` chose
      (``restriction_chosen_type``); with no source or no choice, no spell.
    - "spells from exile" (Interdimensional Web Watch): a spell cast from
      exile.

    Left unread: "or activate an ability of ..." (no restricted mana pays an
    activated ability, so that half admits nothing), and "..., and that
    spell can't be countered" (what the spell gains, not a spending rule).
    "Spend this mana only to activate abilities" alone returns ``None``.
    """
    if not text:
        return None
    # Find the clause after the trigger phrase, stopping at the next sentence.
    m = re.search(
        r"spend this mana only to\s+(?P<clause>[^.]+)",
        text,
        re.IGNORECASE,
    )
    if not m:
        return None
    clause = m.group("clause").strip().lower()

    preds: list[RestrictionFn] = []
    summary_parts: list[str] = []

    ctype_map = {
        "creature": CardType.CREATURE,
        "instant": CardType.INSTANT,
        "sorcery": CardType.SORCERY,
        "enchantment": CardType.ENCHANTMENT,
        "artifact": CardType.ARTIFACT,
        "land": CardType.LAND,
        "planeswalker": CardType.PLANESWALKER,
    }
    stop = {
        "of", "the", "chosen", "type", "with", "and", "or",
        "a", "an", "this", "that", "from", "exile", "spell", "spells",
        "to", "cast", "card", "cards", "or",
    }

    # Split the clause into "cast ..." segments. Only spell-cast restrictions
    # are read: a trailing "or activate abilities of ..." half is dropped, so
    # the mana pays no activated ability.
    clause_for_cast = re.sub(
        r"\s*or\s+activate\s+(?:an?\s+)?abilit(?:y|ies)\s+of\s+[^.,]*",
        "",
        clause,
        flags=re.IGNORECASE,
    )
    # Find every "cast X" where X is everything up to the next "or cast",
    # the next sentence/comma, or the end of clause.
    cast_segments = re.findall(
        r"cast\s+([^.]+?)(?=(?:\bor\s+cast\b)|$)",
        clause_for_cast,
        re.IGNORECASE,
    )
    if not cast_segments:
        # Fall back to a single "cast ..." prefix if regex didn't lock on.
        m2 = re.search(r"cast\s+(.+)$", clause_for_cast, re.IGNORECASE)
        if m2:
            cast_segments = [m2.group(1)]

    for seg in cast_segments:
        descriptor = _CANT_BE_COUNTERED_RE.sub("", seg).strip()
        # Strip articles and a leading "an?".
        descriptor = re.sub(r"^\s*(?:a|an)\s+", "", descriptor)
        # Clauses read off the spell's zone or the source's choice; each is
        # required together with the types the rest of the segment names.
        required: list[RestrictionFn] = []
        qualities: list[str] = []
        if _FROM_EXILE_RE.search(descriptor):
            descriptor = _FROM_EXILE_RE.sub("", descriptor)
            required.append(_cast_from_exile)
            qualities.append("from exile")
        if _CHOSEN_TYPE_RE.search(descriptor):
            descriptor = _CHOSEN_TYPE_RE.sub("", descriptor)
            required.append(restriction_chosen_type(source))
            chosen = getattr(getattr(source, "state", None), "chosen_type", None)
            qualities.append(f"of the chosen type ({chosen or 'none chosen'})")
        # Mana-value patterns first.
        mv_match = re.search(
            r"with\s+mana\s+value\s+(\d+)\s+or\s+greater",
            descriptor,
        )
        x_in_cost = re.search(
            r"with\s+\{x\}\s+in\s+(?:its|their)\s+mana\s+cost",
            descriptor,
        )
        seg_pred: Optional[RestrictionFn] = None
        seg_summary = "spells"
        if mv_match:
            mv = int(mv_match.group(1))
            seg_pred = restriction_min_mana_value(mv, include_x=bool(x_in_cost))
            seg_summary = f"MV {mv}+"
        elif x_in_cost:
            # "spells with {X} in their mana costs" — only X-cost spells qualify.
            seg_pred = restriction_min_mana_value(10**9, include_x=True)
            seg_summary = "{X} in cost"
        else:
            # Tokenise the descriptor and split on "or" / "and" disjunctions so
            # alternatives like "Mount or Vehicle" become two subtype options.
            # Replace conjunctions with a sentinel and split.
            normalised = re.sub(r"\s+(or|and)\s+", " | ", descriptor)
            parts = [p.strip() for p in normalised.split("|") if p.strip()]

            seg_subtypes: list[str] = []
            seg_ctypes: list = []
            for part in parts:
                # Trim trailing "spell(s)" / leading articles.
                part = re.sub(r"\b(spell|spells|cards?)\b", "", part)
                part = re.sub(r"^\s*(?:a|an)\s+", "", part).strip()
                tokens = [t for t in re.split(r"\s+", part) if t and t not in stop]
                for tok in tokens:
                    # Drop trailing punctuation.
                    tok = tok.strip(".,;:")
                    if not tok:
                        continue
                    if tok in ctype_map:
                        seg_ctypes.append(ctype_map[tok])
                        continue
                    # Treat as a subtype name (title-case).
                    seg_subtypes.append(tok.title())

            if seg_subtypes:
                seg_pred = restriction_subtype(*seg_subtypes)
                seg_summary = " or ".join(seg_subtypes) + " spells"
            elif seg_ctypes:
                seg_pred = restriction_card_type(*seg_ctypes)
                seg_summary = " or ".join(t.name.lower() for t in seg_ctypes) + " spells"

        if required:
            seg_pred = restriction_and(seg_pred, *required)
            seg_summary = " ".join([seg_summary, *qualities])
        if seg_pred is not None:
            preds.append(seg_pred)
            summary_parts.append(seg_summary)

    if not preds:
        return None
    combined = preds[0] if len(preds) == 1 else restriction_or(*preds)
    summary = " / ".join(summary_parts) if summary_parts else "restricted"
    return combined, summary
