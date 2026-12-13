"""
Hyperdraft Mana System

Handles mana costs, mana pools, and mana payment.
Supports standard MTG mana syntax: {W}, {U}, {B}, {R}, {G}, {C}, {X}, {1}, {2}, etc.
Also supports hybrid {W/U}, Phyrexian {W/P}, and snow {S}.
"""

import functools
import re
from dataclasses import dataclass, field, replace
from itertools import product
from typing import Any, Callable, NamedTuple, Optional
from enum import Enum, auto

from .types import CardType, Color, GameState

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
        """Return True if ``unit`` can legally be spent on ``for_card``.

        Unrestricted units are always spendable. Restricted units are
        spendable only when ``for_card`` is supplied and the unit's
        restriction predicate returns True for it.
        """
        if unit.restriction is None:
            return True
        if for_card is None:
            return False
        try:
            return bool(unit.restriction(for_card))
        except Exception:
            return False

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

        # 6. Pay X costs
        total_x = cost.x_count * x_value
        if total_x > 0:
            if not remove_any(total_x):
                return False

        # 7. Pay generic costs
        if cost.generic > 0:
            if not remove_any(cost.generic):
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
    from .queries import get_power, get_subtypes, get_supertypes, get_types, has_ability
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
    exact: bool  # tapped by hand it adds one of ``options``; otherwise it keeps the old reading (any colour adds {C})
    restricted: bool  # "Spend this mana only ..."
    condition: Optional[str]  # its "Activate only if" clause

    @property
    def tap_only(self) -> bool:
        return self.cost.tap_only

    def choices(self) -> tuple[tuple[str, str], ...]:
        """Each option tapped by hand, as (its mana letters, the ability with
        that option in place of the choice): "{T}: Add {U} or {B}." gives
        ("U", "{T}: Add {U}.") and ("B", "{T}: Add {B}.")."""
        letters = [''.join(unit.value for unit in option) for option in self.options]
        head, _, effect = self.text.partition(':')
        sentence = effect.split('.', 1)[0]
        written = _ADD_SYMBOLS_RE.match(sentence.strip())
        if len(self.options) < 2 or written is None:
            return tuple((letter, self.text) for letter in letters)
        start = len(head) + 1 + (len(sentence) - len(sentence.lstrip())) + written.start(1)
        end = start + len(written.group(1))
        return tuple(
            (letter, self.text[:start] + ''.join(f'{{{c}}}' for c in letter) + self.text[end:])
            for letter in letters
        )


@functools.lru_cache(maxsize=None)
def _read_mana_text(text: str, source_name: str) -> Optional[tuple]:
    """What a text ability is as a mana ability, from its text alone:
    (cost, written options, any colour, each colour, restricted), or None when
    it is not a mana ability or its cost is one the mana path cannot pay."""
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
    written = _ADD_SYMBOLS_RE.match(sentence)
    options = tuple(
        tuple(ManaType(symbol) for symbol in re.findall(r'\{([WUBRGC])\}', run))
        for run in re.findall(_MANA_RUN, written.group(1))
    ) if written else ()
    any_colour = bool(_ADD_ANY_COLOUR_RE.match(sentence))
    restricted = 'spend this mana only' in text.lower()
    return cost, options, any_colour, each_colour, restricted


def _colours_among_permanents(player_id: str, state: GameState) -> tuple[ManaType, ...]:
    from .queries import get_colors
    battlefield = state.zones.get('battlefield')
    colours = {
        colour.value
        for obj_id in (battlefield.objects if battlefield else [])
        if (obj := state.objects.get(obj_id)) and obj.controller == player_id
        for colour in get_colors(obj, state)
    }
    return tuple(colour for colour in _FIVE_COLOURS if colour.value in colours)


def mana_abilities(obj, player_id: str, state: GameState) -> list[ManaAbility]:
    """The mana abilities ``obj`` has now, read for ``player_id``.

    Each is a text ability with {T} in its cost and an effect that adds mana
    ("Add ...", or Bloom Tender's "For each color among permanents you
    control, add one mana of that color."), whose cost the mana path can pay
    and whose "Activate only if" clause holds now. A station ability needs
    its charge counters and an ability the card has "as long as it has a(n)
    <kind> counter" needs that counter. A land also has "{T}: Add <colour>."
    for each basic land type it has whose mana no ability writes (CR 305.6);
    those come after the text abilities. An ability that would add no mana
    now is left out.
    """
    written = text_abilities(obj, state)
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
        cost, options, any_colour, each_colour, restricted = read
        if each_colour:
            options = (_colours_among_permanents(player_id, state),)
        elif any_colour:
            options = tuple((colour,) for colour in _FIVE_COLOURS)
        exact = not any_colour and bool(options)
        if exact and not any(options):
            continue
        clause = _ACTIVATE_ONLY_IF_RE.search(ability.text)
        abilities.append(ManaAbility(
            index=index, text=ability.text, cost=cost, options=options, exact=exact,
            restricted=restricted, condition=clause.group(1).strip() if clause else None,
        ))
    card_text = ((obj.card_def.text if obj.card_def else '') or '').lower()
    if 'spend this mana only' in card_text and sum(
        _read_mana_text(ability.text, obj.name) is not None for ability in written
    ) == 1:
        # A restriction printed apart from the card's only mana ability is its own.
        abilities = [replace(ability, restricted=True) for ability in abilities]
    if CardType.LAND in obj.characteristics.types:
        types = [_BASIC_LAND_MANA[t] for t in sorted(obj.characteristics.subtypes) if t in _BASIC_LAND_MANA]
        if not types and obj.name in _BASIC_LAND_MANA:
            types = [_BASIC_LAND_MANA[obj.name]]
        written_colours = {
            option[0] for ability in abilities if ability.tap_only and ability.exact
            for option in ability.options if len(option) == 1
        }
        for colour in (c for c in _FIVE_COLOURS if c in types and c not in written_colours):
            abilities.append(ManaAbility(
                index=len(written) + len([a for a in abilities if a.index >= len(written)]),
                text=f'{{T}}: Add {{{colour.value}}}.', cost=_TAP, options=((colour,),),
                exact=True, restricted=False, condition=None,
            ))
    return abilities


def summoning_sick(obj, state: GameState) -> bool:
    """Whether a creature's own {T} abilities are off now: it entered the
    battlefield at or after the current turn began and has no haste, the rule
    ``CombatManager._can_attack`` applies to attackers. With no turn begun
    (a harness that runs no turn), it is sick only at the timestamp it
    entered."""
    if CardType.CREATURE not in obj.characteristics.types:
        return False
    from .queries import has_ability

    turn_start = getattr(state, 'turn_start_timestamp', 0) or 0
    entered = obj.entered_zone_at
    sick = entered >= turn_start if turn_start else entered == state.timestamp
    return sick and not has_ability(obj, 'haste', state)


@dataclass
class LandManaSource:
    """An untapped permanent auto-pay can tap for one mana: a land, or another
    permanent whose only mana abilities are ``{T}: Add`` one mana."""
    land_id: str  # the permanent's id
    land_name: str
    produces: list[ManaType]  # What colors this land can produce
    is_snow: bool = False
    is_land: bool = True


# A mana ability auto-pay taps a non-land for: {T} and nothing else, one mana
# out, no condition and no spend restriction on the line.
_TAP_FOR_ONE_MANA = re.compile(
    r'\{T\}: Add (?:(\{[WUBRGC]\}(?:,? (?:or )?\{[WUBRGC]\})*)|one mana of any color)\.',
    re.IGNORECASE,
)


@dataclass
class TapSolution:
    """A solution for how to tap lands to pay a cost."""
    lands_to_tap: list[str]  # Land IDs to tap
    mana_produced: dict[ManaType, int]  # What mana is produced
    is_unique: bool = True  # Whether this is the only valid solution


class ManaSystem:
    """
    High-level mana system that integrates with the game.

    Supports auto-tapping lands when there's no ambiguity,
    or prompting for land selection when multiple options exist.
    """

    # Basic land type to mana color mapping
    BASIC_LAND_MANA: dict[str, ManaType] = {
        'Plains': ManaType.WHITE,
        'Island': ManaType.BLUE,
        'Swamp': ManaType.BLACK,
        'Mountain': ManaType.RED,
        'Forest': ManaType.GREEN,
    }

    def __init__(self, game_state: GameState):
        self.state = game_state
        self.pools: dict[str, ManaPool] = {}  # player_id -> ManaPool

    def get_pool(self, player_id: str) -> ManaPool:
        """Get or create a player's mana pool."""
        if player_id not in self.pools:
            self.pools[player_id] = ManaPool()
        return self.pools[player_id]

    def get_untapped_lands(self, player_id: str) -> list[LandManaSource]:
        """Get all untapped lands a player controls that can produce mana."""
        sources = []
        battlefield = self.state.zones.get('battlefield')
        if not battlefield:
            return sources

        for obj_id in battlefield.objects:
            obj = self.state.objects.get(obj_id)
            if not obj:
                continue

            # Check if it's a land controlled by this player
            from .types import CardType
            if CardType.LAND not in obj.characteristics.types:
                continue
            if obj.controller != player_id:
                continue

            # Check if untapped
            if obj.state.tapped:
                continue

            # Determine what mana it produces
            produces = self._get_land_mana_production(obj)
            if produces:
                sources.append(LandManaSource(
                    land_id=obj.id,
                    land_name=obj.name,
                    produces=produces,
                    is_snow='Snow' in obj.characteristics.supertypes
                ))

        return sources

    def get_untapped_mana_sources(self, player_id: str) -> list[LandManaSource]:
        """What auto-pay may tap now: the untapped lands, then the player's
        other untapped permanents that tap for one mana (``taps_when_paying``),
        leaving out summoning-sick creatures."""
        sources = self.get_untapped_lands(player_id)
        battlefield = self.state.zones.get('battlefield')
        for obj_id in battlefield.objects if battlefield else []:
            obj = self.state.objects.get(obj_id)
            if (
                obj is None
                or obj.controller != player_id
                or obj.state.tapped
                or CardType.LAND in obj.characteristics.types
                or summoning_sick(obj, self.state)
            ):
                continue
            produces = self._tap_for_one_mana(obj)
            if produces:
                sources.append(LandManaSource(
                    land_id=obj.id,
                    land_name=obj.name,
                    produces=produces,
                    is_snow='Snow' in obj.characteristics.supertypes,
                    is_land=False,
                ))
        return sources

    def taps_when_paying(self, obj) -> bool:
        """Whether auto-pay taps ``obj`` for mana when a cost is paid (once it
        is untapped and, for a creature, not summoning sick): a land that makes
        mana, or a non-land whose every mana ability is ``{T}: Add`` one mana."""
        if CardType.LAND in obj.characteristics.types:
            return bool(self._get_land_mana_production(obj))
        return bool(self._tap_for_one_mana(obj))

    def _tap_for_one_mana(self, obj) -> list[ManaType]:
        """The colours a non-land's mana abilities make, when each is ``{T}:
        Add`` one mana with no condition or restriction; otherwise none. An
        ability is a line, or the part of a line from a sentence that starts
        with a cost, so a condition sentence stays with its ability."""
        text = (obj.card_def.text if obj.card_def else '') or ''
        if 'spend this mana only' in text.lower():
            return []
        produces: list[ManaType] = []
        for line in text.splitlines():
            for part in re.split(r'(?<=\.)\s+(?=\{)', line.strip()):
                part = part.strip('()').strip()
                if '{t}' not in part.lower() or 'add' not in part.lower():
                    continue
                ability = _TAP_FOR_ONE_MANA.fullmatch(part)
                if ability is None:
                    return []
                colours = (
                    [ManaType(symbol) for symbol in re.findall(r'\{([WUBRGC])\}', ability.group(1).upper())]
                    if ability.group(1) else _FIVE_COLOURS
                )
                produces += [colour for colour in colours if colour not in produces]
        return produces

    def _get_land_mana_production(self, land_obj) -> list[ManaType]:
        """Determine what mana a land can produce."""
        produces = []

        # Check for basic land types in subtypes
        for subtype in land_obj.characteristics.subtypes:
            if subtype in self.BASIC_LAND_MANA:
                produces.append(self.BASIC_LAND_MANA[subtype])

        # If no subtypes found, check the name for basic lands
        if not produces:
            if land_obj.name in self.BASIC_LAND_MANA:
                produces.append(self.BASIC_LAND_MANA[land_obj.name])

        # If still no mana production, parse text for tap mana abilities
        if not produces and land_obj.card_def and land_obj.card_def.text:
            produces = self._parse_mana_abilities_from_text(land_obj.card_def.text)

        return produces

    def _parse_mana_abilities_from_text(self, text: str) -> list[ManaType]:
        """Parse mana production from land's rules text."""
        import re
        produces = []

        if not text:
            return produces

        # Map mana symbols to ManaType
        MANA_SYMBOL_MAP = {
            'W': ManaType.WHITE,
            'U': ManaType.BLUE,
            'B': ManaType.BLACK,
            'R': ManaType.RED,
            'G': ManaType.GREEN,
            'C': ManaType.COLORLESS,
        }

        # Match tap abilities. Four forms:
        #   "{T}: Add {R}"                 → single color
        #   "{T}: Add {G}{G}"              → repeated symbols
        #   "{T}: Add {U} or {R}"          → dual-color choice
        #   "{T}: Add {U}, {B}, or {R}"    → tri-color choice
        # Separator between symbols can be any mix of whitespace, commas, and
        # the word "or" (e.g. ", " / " or " / ", or ").
        tap_add_pattern = (
            r'\{T\}:\s*Add\s+'
            # First mana symbol cluster (e.g. {R} or {G}{G})
            r'(\{[WUBRGC]\}(?:\{[WUBRGC]\})*)'
            # Continuations: separator + symbol-cluster, repeated.
            r'((?:[\s,]+(?:or\s+)?\{[WUBRGC]\}(?:\{[WUBRGC]\})*)*)'
        )
        matches = re.findall(tap_add_pattern, text)

        for first, rest in matches:
            # Extract symbols from the entire run (first cluster + continuations)
            symbols = re.findall(r'\{([WUBRGC])\}', first + rest)
            for symbol in symbols:
                if symbol in MANA_SYMBOL_MAP:
                    mana_type = MANA_SYMBOL_MAP[symbol]
                    if mana_type not in produces:
                        produces.append(mana_type)

        # Also match "Add one mana of any color" pattern
        if re.search(r'Add one mana of any color', text, re.IGNORECASE):
            for mt in [ManaType.WHITE, ManaType.BLUE, ManaType.BLACK, ManaType.RED, ManaType.GREEN]:
                if mt not in produces:
                    produces.append(mt)

        return produces

    def get_available_mana(self, player_id: str) -> dict[ManaType, int]:
        """Get total available mana from untapped sources (potential, not in pool)."""
        sources = self.get_untapped_mana_sources(player_id)
        available = {mt: 0 for mt in ManaType}

        for source in sources:
            # For lands that produce multiple colors, count each possibility
            # This is optimistic - actual payment may require choices
            for mana_type in source.produces:
                available[mana_type] += 1

        return available

    def can_cast(
        self,
        player_id: str,
        cost: ManaCost,
        x_value: int = 0,
        *,
        for_card: Any = None,
    ) -> bool:
        """
        Check if a player can pay a mana cost from the pool and untapped sources.

        ``for_card`` is the card being cast (or its CardDefinition); restricted
        mana in the pool only counts when its predicate matches.
        """
        pool = self.get_pool(player_id)
        if pool.can_pay(cost, x_value, for_card=for_card):
            return True
        plan = self._plan_payment(pool, self.get_untapped_mana_sources(player_id), cost, x_value, for_card=for_card)
        return plan is not None

    def _plan_payment(
        self,
        pool: 'ManaPool',
        sources: list['LandManaSource'],
        cost: ManaCost,
        x_value: int,
        *,
        for_card: Any = None,
    ) -> Optional[tuple[list['ManaUnit'], list['LandManaSource']]]:
        """The floating units to spend and the sources to tap that pay ``cost``.

        ``can_cast`` asks whether a plan exists and ``pay_cost`` carries it out,
        so what legality offers is what gets charged. Each mana symbol is a
        slot for one unit: a coloured symbol takes its colour, a hybrid symbol
        either colour, {S} a snow unit, generic and X any unit; a Phyrexian
        symbol takes its colour, as ``ManaPool.pay`` pays it. {2/W} is tried
        as a W slot, then as two generic slots. A floating unit is its colour,
        and a source makes one unit of whichever colour its slot takes.

        Slots are filled by augmenting paths, offering units in order: floating
        mana, single-colour lands, multi-colour lands, then other permanents.
        A unit is kept only when it fills one more slot, so floating mana is
        spent first and a creature is tapped last. Returns None when the
        slots cannot all be filled.
        """
        spendable = [unit for unit in pool.mana if pool._unit_is_spendable(unit, for_card)]
        units = [
            (frozenset({unit.color}), unit.snow, unit)
            for unit in sorted(spendable, key=lambda unit: unit.restriction is not None)
        ] + [
            (frozenset(source.produces), source.is_snow, source)
            for source in sorted(sources, key=lambda s: (not s.is_land, len(s.produces) > 1))
            if source.produces
        ]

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
        slots += [(None, False)] * (cost.generic + cost.x_count * x_value)
        twobrid = [sorted(pair, key=str.isdigit) for pair in cost.hybrid if any(o.isdigit() for o in pair)]

        for as_generic in sorted(product((False, True), repeat=len(twobrid)), key=sum):
            extra = []
            for (colour, generic), paid_as_generic in zip(twobrid, as_generic):
                extra += [(None, False)] * int(generic) if paid_as_generic else [(colours(colour), False)]
            filled = self._fill_slots(units, slots + extra)
            if filled is not None:
                return (
                    [unit for unit in filled if isinstance(unit, ManaUnit)],
                    [unit for unit in filled if isinstance(unit, LandManaSource)],
                )
        return None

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

    def _can_pay_with_lands(self, sources: list[LandManaSource], cost: ManaCost, x_value: int = 0) -> bool:
        """Check if the given land sources can pay a cost."""
        # Build a simple availability count
        # For single-color lands, this is straightforward
        # For multi-color lands, we need to be smarter

        single_color_counts = {mt: 0 for mt in ManaType}
        multi_color_lands = []

        for source in sources:
            if len(source.produces) == 1:
                single_color_counts[source.produces[0]] += 1
            else:
                multi_color_lands.append(source)

        # Calculate what we need
        needed = {
            ManaType.WHITE: cost.white,
            ManaType.BLUE: cost.blue,
            ManaType.BLACK: cost.black,
            ManaType.RED: cost.red,
            ManaType.GREEN: cost.green,
            ManaType.COLORLESS: cost.colorless,
        }

        # Add X cost
        generic_needed = cost.generic + (cost.x_count * x_value)

        # First, try to pay colored costs with single-color lands
        remaining_single = dict(single_color_counts)
        for mana_type, amount in needed.items():
            if amount > 0:
                available = remaining_single[mana_type]
                used = min(available, amount)
                remaining_single[mana_type] -= used
                needed[mana_type] -= used

        # Check if we still need colored mana
        colored_still_needed = sum(needed.values())

        # Try to cover remaining colored needs with multi-color lands
        multi_available = len(multi_color_lands)

        # Total mana available for generic
        total_remaining = sum(remaining_single.values()) + multi_available - colored_still_needed

        # Can we cover colored needs with multi-color lands?
        if colored_still_needed > multi_available:
            return False

        # Can we cover generic needs?
        if generic_needed > total_remaining:
            return False

        return True

    def find_auto_tap_solution(self, player_id: str, cost: ManaCost, x_value: int = 0) -> Optional[TapSolution]:
        """
        Find lands to tap to pay a cost. Returns None if impossible.

        If there's only one way to pay, returns that solution with is_unique=True.
        If there are multiple ways, returns one solution with is_unique=False.
        """
        sources = self.get_untapped_lands(player_id)
        if not self._can_pay_with_lands(sources, cost, x_value):
            return None

        # Separate single-color and multi-color lands
        single_color: dict[ManaType, list[LandManaSource]] = {mt: [] for mt in ManaType}
        multi_color: list[LandManaSource] = []

        for source in sources:
            if len(source.produces) == 1:
                single_color[source.produces[0]].append(source)
            else:
                multi_color.append(source)

        lands_to_tap = []
        mana_produced = {mt: 0 for mt in ManaType}
        has_choices = False

        # Pay colored costs first, using single-color lands when possible
        color_needs = [
            (ManaType.WHITE, cost.white),
            (ManaType.BLUE, cost.blue),
            (ManaType.BLACK, cost.black),
            (ManaType.RED, cost.red),
            (ManaType.GREEN, cost.green),
        ]

        for mana_type, amount in color_needs:
            remaining = amount

            # Use single-color lands first
            while remaining > 0 and single_color[mana_type]:
                source = single_color[mana_type].pop(0)
                lands_to_tap.append(source.land_id)
                mana_produced[mana_type] += 1
                remaining -= 1

            # Use multi-color lands if needed
            while remaining > 0 and multi_color:
                # Find a multi-color land that produces this color
                for i, source in enumerate(multi_color):
                    if mana_type in source.produces:
                        lands_to_tap.append(source.land_id)
                        mana_produced[mana_type] += 1
                        multi_color.pop(i)
                        remaining -= 1
                        # Using multi-color for colored = potential choice
                        if len(source.produces) > 1:
                            has_choices = True
                        break
                else:
                    # No multi-color land produces this color - shouldn't happen if can_pay was true
                    return None

        # Pay colorless cost (C specifically)
        remaining_colorless = cost.colorless
        # Would need lands that produce specifically colorless - skip for now

        # Pay generic cost with any remaining lands
        generic_needed = cost.generic + (cost.x_count * x_value)

        # Use remaining single-color lands
        for mana_type in ManaType:
            while generic_needed > 0 and single_color[mana_type]:
                source = single_color[mana_type].pop(0)
                lands_to_tap.append(source.land_id)
                mana_produced[mana_type] += 1
                generic_needed -= 1

        # Use remaining multi-color lands
        while generic_needed > 0 and multi_color:
            source = multi_color.pop(0)
            lands_to_tap.append(source.land_id)
            # For generic, just pick first color
            mana_produced[source.produces[0]] += 1
            generic_needed -= 1
            if len(source.produces) > 1:
                has_choices = True

        # Check for ambiguity: if we have unused lands of the same colors we used,
        # there might be multiple valid solutions
        total_unused = sum(len(lands) for lands in single_color.values()) + len(multi_color)
        if total_unused > 0:
            # Check if any unused land produces colors we're using
            colors_used = {mt for mt, count in mana_produced.items() if count > 0}
            for mt in colors_used:
                if single_color[mt]:
                    has_choices = True
                    break

        return TapSolution(
            lands_to_tap=lands_to_tap,
            mana_produced=mana_produced,
            is_unique=not has_choices
        )

    def execute_tap_solution(
        self,
        player_id: str,
        solution: TapSolution,
        cost: ManaCost,
        x_value: int = 0,
        *,
        for_card: Any = None,
    ) -> bool:
        """Execute a specific tap solution (used when player selects lands manually)."""
        self._execute_tap_solution(player_id, solution)

        # Pay from pool
        pool = self.get_pool(player_id)
        return pool.pay(cost, x_value, for_card=for_card)

    def _execute_tap_solution(self, player_id: str, solution: TapSolution):
        """Actually tap the lands and add mana to pool."""
        pool = self.get_pool(player_id)

        for land_id in solution.lands_to_tap:
            obj = self.state.objects.get(land_id)
            if obj and not obj.state.tapped:
                # Tap the land
                obj.state.tapped = True

        # Add produced mana to pool
        for mana_type, amount in solution.mana_produced.items():
            if amount > 0:
                pool.add(mana_type, amount)

    def pay_cost(
        self,
        player_id: str,
        cost: ManaCost,
        x_value: int = 0,
        *,
        for_card: Any = None,
    ) -> bool:
        """
        Pay a mana cost: floating mana first, then untapped sources for the rest.

        Pays every cost ``can_cast`` calls payable. Returns False, and taps and
        spends nothing, when the pool and the untapped sources cannot pay.

        ``for_card`` is the card whose cost is being paid; restricted mana in
        the pool is only spent when its predicate matches.
        """
        pool = self.get_pool(player_id)
        if pool.can_pay(cost, x_value, for_card=for_card):
            return pool.pay(cost, x_value, for_card=for_card)

        # With nothing floating, the lands-only solver picks the lands. It
        # skips hybrid, Phyrexian and {C} symbols, so its lands are used only
        # when their mana really covers the cost.
        if not pool.mana:
            solution = self.find_auto_tap_solution(player_id, cost, x_value)
            if solution:
                covered = ManaPool()
                for mana_type, amount in solution.mana_produced.items():
                    covered.add(mana_type, amount)
                if covered.can_pay(cost, x_value, for_card=for_card):
                    self._execute_tap_solution(player_id, solution)
                    return pool.pay(cost, x_value, for_card=for_card)

        plan = self._plan_payment(pool, self.get_untapped_mana_sources(player_id), cost, x_value, for_card=for_card)
        if plan is None:
            return False
        spent, tapped = plan
        spent_ids = {id(unit) for unit in spent}
        pool.mana = [unit for unit in pool.mana if id(unit) not in spent_ids]
        for source in tapped:
            self.state.objects[source.land_id].state.tapped = True
        return True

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


def parse_spend_restriction(text: str) -> Optional[tuple[RestrictionFn, str]]:
    """Try to extract a "Spend this mana only to ..." restriction from rules text.

    Returns ``(predicate, summary)`` on a hit, or ``None`` if no recognised
    spell-cast restriction is found. Activated-ability-only restrictions
    (``Spend this mana only to activate abilities``) intentionally return
    ``None`` — the engine's restricted-mana support is currently scoped to
    spell casting; cards that mix the two are wired with the spell portion
    only and the activated-ability portion is treated as unrestricted.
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

    # Split the clause into "cast ..." segments. We only handle spell-cast
    # restrictions; "or activate abilities of ..." trailers are ignored
    # (treated as no extra restriction beyond the spell side).
    # Strip a trailing "or activate abilities ..." disjunction since that
    # broadens the restriction outside our scope and confuses the parser.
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
        descriptor = seg.strip()
        # Strip articles and a leading "an?".
        descriptor = re.sub(r"^\s*(?:a|an)\s+", "", descriptor)
        # Mana-value patterns first.
        mv_match = re.search(
            r"with\s+mana\s+value\s+(\d+)\s+or\s+greater",
            descriptor,
        )
        x_in_cost = re.search(
            r"with\s+\{x\}\s+in\s+(?:its|their)\s+mana\s+cost",
            descriptor,
        )
        if mv_match:
            mv = int(mv_match.group(1))
            preds.append(restriction_min_mana_value(mv, include_x=bool(x_in_cost)))
            summary_parts.append(f"MV {mv}+")
            continue
        if x_in_cost and not mv_match:
            # "spells with {X} in their mana costs" — only X-cost spells qualify.
            preds.append(restriction_min_mana_value(10**9, include_x=True))
            summary_parts.append("{X} in cost")
            continue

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
            preds.append(restriction_subtype(*seg_subtypes))
            summary_parts.append(" or ".join(seg_subtypes) + " spells")
        elif seg_ctypes:
            preds.append(restriction_card_type(*seg_ctypes))
            summary_parts.append(
                " or ".join(t.name.lower() for t in seg_ctypes) + " spells"
            )

    if not preds:
        return None
    combined = preds[0] if len(preds) == 1 else restriction_or(*preds)
    summary = " / ".join(summary_parts) if summary_parts else "restricted"
    return combined, summary
