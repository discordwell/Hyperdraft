"""CATS — the six served decks, 30 cards and a Commander each (`CATS_DECKS`).

They are measured with Hard on both seats, the ladder's balance mode:

    python3 scripts/ladder.py run --game cats --a hard --b hard --pairs 200 --run-seed <s>

which gives each deck's win rate (`set_summary`), its pairings' games (`matchup`) and the cards Hard never
played (`fire`). The lists were set with Hard on both seats on run seeds 201 to 210 and confirmed on run seeds
2 to 6 (CATS-10's report). `tests/test_cats_decks.py` checks that each is legal and plays a whole game.

Archetypes
==========

1. Couch Empire (Territory control). Karen the Dignified Calico: each of its piles holds 3 Trinkets. Five
   Trinkets: Yarn Ball (Territory +1 per Sleek card), Window Perch (Territory +1 at 4+ cards; draw 2 when
   full), The Heated Blanket (Nap +1 per card, at most +3), The Cardboard Box (Snack +1 while under 5 cards) and
   The Stolen Hair Tie (1 Attention a claim). Three Brigadiers and two Bartholomews win under Sleek and score on
   Yarn Ball; five Moods answer a Pounce as Counter.

2. Naptime Tyrants (Nap stuffing). Sir Reginald Loafington: its Nap holds 8 cards. Sunbeam (Nap +1, and 8
   cards), The Heated Blanket and Sir Reginald Loafington II (3 points if Nap ends the game full) pay for a full
   Nap; two Bartholomews (draw 2) and The Penumbra Twin (draw 1) draw as they enter it. High Fluffy and Sleek
   Cats win the tricks.

3. Snack Rush (Snack forcing). Princess Mayhem the Third: its Snack scores +1 a card while under 5 cards. A win
   with its own Snack is claimed into Snack at once, so seven Snacks, The Cardboard Box and two Bedraggled Earls
   (draw entering Snack) fill it early. The pool's strongest Cats and three Moods that win most Counters
   (two lowest-wins, one fewer-cards-in-hand) take the tricks.

4. Shadow Cats (Sneaky and Moods). Gary the One-Eyed Tabby: before a round it starts behind, it looks at the
   other hand. All seven Sneaky Cats (a Sneaky Pounce makes the hidden values decide: Whispertoes and The
   Shadow Loaf Pounce as 9 and 8) and six Moods, chosen against the hand Gary sees.

5. Greg's Diary (catch-up and draws). Greg: before a round it starts behind, it draws a card. Cards that draw
   when they lose (Madam Inkblot, Lord Tufts, The Alley Phantom, Maximum Carnage), Pillow Princess (a card after
   each round while behind) and two Roast Chickens keep its hand full for its late bombs.

6. Naptime Denial (against the Nap decks). Gary the One-Eyed Tabby. Four Snacks force its own wins into Snack,
   high-Value Cats and five Moods take the tricks a Nap deck needs, and Sunbeam keeps a Nap of its own.

Each deck is a (commander, list[CardDefinition]) tuple in CATS_DECKS.
"""

from __future__ import annotations

# -----------------------------------------------------------------------------
# Imports — explicit, one card each, so the deck contents are easy to inspect.
# -----------------------------------------------------------------------------
from src.cards.cats.CATS.commanders import (
    KAREN_THE_DIGNIFIED_CALICO,
    SIR_REGINALD_LOAFINGTON,
    PRINCESS_MAYHEM_THE_THIRD,
    GARY_THE_ONE_EYED_TABBY,
    GREG,
)
from src.cards.cats.CATS.sleek_cats import (
    MISTER_WHISKERS,
    DUCHESS_VELVET,
    MITTENS_MCSOPHISTICATED,
    LORD_TUFTS,
    THE_BRIGADIER,
    TABITHA,
    CRUMPET,
    THE_MAGNIFICENT_BARTHOLOMEW,
)
from src.cards.cats.CATS.fluffy_cats import (
    SIR_REGINALD_LOAFINGTON_II,
    CINNAMON_BUN,
    MARSHMALLOW,
    SERGEANT_SNUGGLES,
    PILLOW_PRINCESS,
    BISCUIT,
    TOBY_THE_TUBSTER,
    EMPRESS_POMF,
)
from src.cards.cats.CATS.scrappy_cats import (
    GARY_JUNIOR,
    THE_ALLEY_PHANTOM,
    ONE_TOOTH_EDUARDO,
    PRINCESS_MAYHEM_THE_FOURTH,
    THE_YOWLING_STRANGER,
    THE_BEDRAGGLED_EARL,
    MAXIMUM_CARNAGE,
)
from src.cards.cats.CATS.sneaky_cats import (
    WHISPERTOES,
    THE_SHADOW_LOAF,
    MIDNIGHT_PANCAKE,
    MADAM_INKBLOT,
    KNIVES,
    THE_PENUMBRA_TWIN,
    THE_UNOBSERVED,
)
from src.cards.cats.CATS.moods import (
    THE_3AM_ZOOMIES,
    SITTING_IN_THE_BOX,
    AGGRESSIVE_LOAFING,
    KNOCKING_THINGS_OFF_TABLES,
    THE_QUIET_INTERROGATION,
    THE_DIGNIFIED_SULK,
    SUDDEN_SUSPICION,
    THE_INSCRUTABLE_STARE,
)
from src.cards.cats.CATS.snacks import (
    CATNIP_MOUSE,
    TUNA_CAN,
    THE_FORBIDDEN_HOUSEPLANT,
    A_SINGLE_CRUMB,
    THE_WHOLE_ROAST_CHICKEN,
    THE_DISPUTED_SLICE_OF_CHEESE,
    THAT_ONE_THING_OFF_THE_COUNTER,
)
from src.cards.cats.CATS.trinkets import (
    YARN_BALL,
    SUNBEAM,
    WINDOW_PERCH,
    THE_CARDBOARD_BOX,
    THE_STOLEN_HAIR_TIE,
    THE_HEATED_BLANKET,
)


# -----------------------------------------------------------------------------
# 1. Couch Empire (Karen the Dignified Calico)
# -----------------------------------------------------------------------------
COUCH_EMPIRE: list = [
    YARN_BALL,                         # Trinket on Territory
    WINDOW_PERCH,                      # Trinket on Territory
    THE_HEATED_BLANKET,                # Trinket on Nap
    THE_CARDBOARD_BOX,                 # Trinket on Snack
    THE_STOLEN_HAIR_TIE,               # Trinket on Attention
    THE_MAGNIFICENT_BARTHOLOMEW,       # Sleek 10
    THE_BRIGADIER,                     # Sleek 9
    THE_3AM_ZOOMIES,                   # Mood: lowest Value wins
    KNOCKING_THINGS_OFF_TABLES,        # Mood: lowest Value wins
    THE_MAGNIFICENT_BARTHOLOMEW,       # Sleek 10
    CRUMPET,                           # Sleek 4
    LORD_TUFTS,                        # Sleek 3
    TABITHA,                           # Sleek 2
    EMPRESS_POMF,                      # Fluffy 9
    SERGEANT_SNUGGLES,                 # Fluffy 8
    BISCUIT,                           # Fluffy 7
    THE_BRIGADIER,                     # Sleek 9
    MARSHMALLOW,                       # Fluffy 3
    MAXIMUM_CARNAGE,                   # Scrappy 10
    THE_YOWLING_STRANGER,              # Scrappy 8
    THE_BRIGADIER,                     # Sleek 9
    THE_QUIET_INTERROGATION,           # Mood: more pile cards wins
    SUDDEN_SUSPICION,                  # Mood: fewer pile cards wins, then highest Value
    AGGRESSIVE_LOAFING,                # Mood: more pile cards wins, then highest Value
    THAT_ONE_THING_OFF_THE_COUNTER,    # Snack 3
    THE_WHOLE_ROAST_CHICKEN,           # Snack 3
    THE_FORBIDDEN_HOUSEPLANT,          # Snack 2
    EMPRESS_POMF,                      # Fluffy 9
    MISTER_WHISKERS,                   # Sleek 7
    DUCHESS_VELVET,                    # Sleek 6
]
assert len(COUCH_EMPIRE) == 30, f"Couch Empire: {len(COUCH_EMPIRE)}"


# -----------------------------------------------------------------------------
# 2. Naptime Tyrants (Sir Reginald Loafington)
# -----------------------------------------------------------------------------
NAPTIME_TYRANTS: list = [
    SUNBEAM,                           # Trinket on Nap
    THE_HEATED_BLANKET,                # Trinket on Nap
    THE_MAGNIFICENT_BARTHOLOMEW,       # Sleek 10
    THE_STOLEN_HAIR_TIE,               # Trinket on Attention
    EMPRESS_POMF,                      # Fluffy 9
    SERGEANT_SNUGGLES,                 # Fluffy 8
    BISCUIT,                           # Fluffy 7
    PILLOW_PRINCESS,                   # Fluffy 6
    SIR_REGINALD_LOAFINGTON_II,        # Fluffy 5
    CINNAMON_BUN,                      # Fluffy 4
    SERGEANT_SNUGGLES,                 # Fluffy 8
    TOBY_THE_TUBSTER,                  # Fluffy 1
    THE_MAGNIFICENT_BARTHOLOMEW,       # Sleek 10
    THE_BRIGADIER,                     # Sleek 9
    MISTER_WHISKERS,                   # Sleek 7
    DUCHESS_VELVET,                    # Sleek 6
    EMPRESS_POMF,                      # Fluffy 9
    TABITHA,                           # Sleek 2
    THE_PENUMBRA_TWIN,                 # Sneaky 6, hidden 7
    MAXIMUM_CARNAGE,                   # Scrappy 10
    THE_YOWLING_STRANGER,              # Scrappy 8
    AGGRESSIVE_LOAFING,                # Mood: more pile cards wins, then highest Value
    THE_QUIET_INTERROGATION,           # Mood: more pile cards wins
    SUDDEN_SUSPICION,                  # Mood: fewer pile cards wins, then highest Value
    THE_DIGNIFIED_SULK,                # Mood: fewer pile cards wins
    THE_WHOLE_ROAST_CHICKEN,           # Snack 3
    THE_BRIGADIER,                     # Sleek 9
    THAT_ONE_THING_OFF_THE_COUNTER,    # Snack 3
    MITTENS_MCSOPHISTICATED,           # Sleek 5
    CRUMPET,                           # Sleek 4
]
assert len(NAPTIME_TYRANTS) == 30, f"Naptime Tyrants: {len(NAPTIME_TYRANTS)}"


# -----------------------------------------------------------------------------
# 3. Snack Rush (Princess Mayhem the Third)
# -----------------------------------------------------------------------------
SNACK_RUSH: list = [
    THE_WHOLE_ROAST_CHICKEN,           # Snack 3
    THE_WHOLE_ROAST_CHICKEN,           # Snack 3
    THAT_ONE_THING_OFF_THE_COUNTER,    # Snack 3
    THAT_ONE_THING_OFF_THE_COUNTER,    # Snack 3
    CATNIP_MOUSE,                      # Snack 2
    THE_DISPUTED_SLICE_OF_CHEESE,      # Snack 2
    THE_CARDBOARD_BOX,                 # Trinket on Snack
    THE_BEDRAGGLED_EARL,               # Scrappy 5
    THE_BEDRAGGLED_EARL,               # Scrappy 5
    THE_MAGNIFICENT_BARTHOLOMEW,       # Sleek 10
    THE_BRIGADIER,                     # Sleek 9
    MISTER_WHISKERS,                   # Sleek 7
    DUCHESS_VELVET,                    # Sleek 6
    EMPRESS_POMF,                      # Fluffy 9
    SERGEANT_SNUGGLES,                 # Fluffy 8
    BISCUIT,                           # Fluffy 7
    MITTENS_MCSOPHISTICATED,           # Sleek 5
    CRUMPET,                           # Sleek 4
    THE_UNOBSERVED,                    # Sneaky 9, hidden 10
    WHISPERTOES,                       # Sneaky 2, hidden 9
    THE_PENUMBRA_TWIN,                 # Sneaky 6, hidden 7
    MAXIMUM_CARNAGE,                   # Scrappy 10
    THE_3AM_ZOOMIES,                   # Mood: lowest Value wins
    KNOCKING_THINGS_OFF_TABLES,        # Mood: lowest Value wins
    SITTING_IN_THE_BOX,                # Mood: fewer cards in hand wins
    THE_STOLEN_HAIR_TIE,               # Trinket on Attention
    TABITHA,                           # Sleek 2
    THE_YOWLING_STRANGER,              # Scrappy 8
    PRINCESS_MAYHEM_THE_FOURTH,        # Scrappy 3
    THE_FORBIDDEN_HOUSEPLANT,          # Snack 2
]
assert len(SNACK_RUSH) == 30, f"Snack Rush: {len(SNACK_RUSH)}"


# -----------------------------------------------------------------------------
# 4. Shadow Cats (Gary the One-Eyed Tabby)
# -----------------------------------------------------------------------------
SHADOW_CATS: list = [
    THE_UNOBSERVED,                    # Sneaky 9, hidden 10
    MADAM_INKBLOT,                     # Sneaky 7, hidden 2
    THE_PENUMBRA_TWIN,                 # Sneaky 6, hidden 7
    KNIVES,                            # Sneaky 5, hidden 6
    MIDNIGHT_PANCAKE,                  # Sneaky 4, hidden 5
    WHISPERTOES,                       # Sneaky 2, hidden 9
    THE_SHADOW_LOAF,                   # Sneaky 1, hidden 8
    THE_3AM_ZOOMIES,                   # Mood: lowest Value wins
    AGGRESSIVE_LOAFING,                # Mood: more pile cards wins, then highest Value
    SITTING_IN_THE_BOX,                # Mood: fewer cards in hand wins
    THE_INSCRUTABLE_STARE,             # Mood: fewer cards in hand wins, then highest Value
    EMPRESS_POMF,                      # Fluffy 9
    MISTER_WHISKERS,                   # Sleek 7
    DUCHESS_VELVET,                    # Sleek 6
    PILLOW_PRINCESS,                   # Fluffy 6
    SERGEANT_SNUGGLES,                 # Fluffy 8
    BISCUIT,                           # Fluffy 7
    GARY_JUNIOR,                       # Scrappy 1
    PRINCESS_MAYHEM_THE_FOURTH,        # Scrappy 3
    THE_ALLEY_PHANTOM,                 # Scrappy 2
    THE_STOLEN_HAIR_TIE,               # Trinket on Attention
    KNOCKING_THINGS_OFF_TABLES,        # Mood: lowest Value wins
    TABITHA,                           # Sleek 2
    CRUMPET,                           # Sleek 4
    SERGEANT_SNUGGLES,                 # Fluffy 8
    ONE_TOOTH_EDUARDO,                 # Scrappy 4
    TOBY_THE_TUBSTER,                  # Fluffy 1
    TUNA_CAN,                          # Snack 1
    THAT_ONE_THING_OFF_THE_COUNTER,    # Snack 3
    THE_3AM_ZOOMIES,                   # Mood: lowest Value wins
]
assert len(SHADOW_CATS) == 30, f"Shadow Cats: {len(SHADOW_CATS)}"


# -----------------------------------------------------------------------------
# 5. Greg's Diary (Greg)
# -----------------------------------------------------------------------------
GREG_DIARY: list = [
    THE_MAGNIFICENT_BARTHOLOMEW,       # Sleek 10
    THE_BRIGADIER,                     # Sleek 9
    MISTER_WHISKERS,                   # Sleek 7
    DUCHESS_VELVET,                    # Sleek 6
    LORD_TUFTS,                        # Sleek 3
    LORD_TUFTS,                        # Sleek 3
    PILLOW_PRINCESS,                   # Fluffy 6
    PILLOW_PRINCESS,                   # Fluffy 6
    CINNAMON_BUN,                      # Fluffy 4
    EMPRESS_POMF,                      # Fluffy 9
    THE_UNOBSERVED,                    # Sneaky 9, hidden 10
    MADAM_INKBLOT,                     # Sneaky 7, hidden 2
    MADAM_INKBLOT,                     # Sneaky 7, hidden 2
    WHISPERTOES,                       # Sneaky 2, hidden 9
    THE_PENUMBRA_TWIN,                 # Sneaky 6, hidden 7
    THE_ALLEY_PHANTOM,                 # Scrappy 2
    THE_ALLEY_PHANTOM,                 # Scrappy 2
    MAXIMUM_CARNAGE,                   # Scrappy 10
    WINDOW_PERCH,                      # Trinket on Territory
    THE_STOLEN_HAIR_TIE,               # Trinket on Attention
    SUNBEAM,                           # Trinket on Nap
    THE_DIGNIFIED_SULK,                # Mood: fewer pile cards wins
    KNOCKING_THINGS_OFF_TABLES,        # Mood: lowest Value wins
    SITTING_IN_THE_BOX,                # Mood: fewer cards in hand wins
    THE_3AM_ZOOMIES,                   # Mood: lowest Value wins
    THE_WHOLE_ROAST_CHICKEN,           # Snack 3
    THE_WHOLE_ROAST_CHICKEN,           # Snack 3
    CATNIP_MOUSE,                      # Snack 2
    THE_MAGNIFICENT_BARTHOLOMEW,       # Sleek 10
    THE_YOWLING_STRANGER,              # Scrappy 8
]
assert len(GREG_DIARY) == 30, f"Greg's Diary: {len(GREG_DIARY)}"


# -----------------------------------------------------------------------------
# 6. Naptime Denial (Gary the One-Eyed Tabby)
# -----------------------------------------------------------------------------
NAPTIME_DENIAL: list = [
    THE_UNOBSERVED,                    # Sneaky 9, hidden 10
    MADAM_INKBLOT,                     # Sneaky 7, hidden 2
    KNIVES,                            # Sneaky 5, hidden 6
    THE_PENUMBRA_TWIN,                 # Sneaky 6, hidden 7
    WHISPERTOES,                       # Sneaky 2, hidden 9
    THE_SHADOW_LOAF,                   # Sneaky 1, hidden 8
    THE_3AM_ZOOMIES,                   # Mood: lowest Value wins
    SITTING_IN_THE_BOX,                # Mood: fewer cards in hand wins
    AGGRESSIVE_LOAFING,                # Mood: more pile cards wins, then highest Value
    THE_QUIET_INTERROGATION,           # Mood: more pile cards wins
    KNOCKING_THINGS_OFF_TABLES,        # Mood: lowest Value wins
    THE_MAGNIFICENT_BARTHOLOMEW,       # Sleek 10
    THE_BRIGADIER,                     # Sleek 9
    EMPRESS_POMF,                      # Fluffy 9
    MISTER_WHISKERS,                   # Sleek 7
    DUCHESS_VELVET,                    # Sleek 6
    SERGEANT_SNUGGLES,                 # Fluffy 8
    MAXIMUM_CARNAGE,                   # Scrappy 10
    THE_WHOLE_ROAST_CHICKEN,           # Snack 3
    THAT_ONE_THING_OFF_THE_COUNTER,    # Snack 3
    TUNA_CAN,                          # Snack 1
    A_SINGLE_CRUMB,                    # Snack 1
    SUNBEAM,                           # Trinket on Nap
    THE_CARDBOARD_BOX,                 # Trinket on Snack
    THE_STOLEN_HAIR_TIE,               # Trinket on Attention
    PILLOW_PRINCESS,                   # Fluffy 6
    THE_ALLEY_PHANTOM,                 # Scrappy 2
    THE_YOWLING_STRANGER,              # Scrappy 8
    CRUMPET,                           # Sleek 4
    MITTENS_MCSOPHISTICATED,           # Sleek 5
]
assert len(NAPTIME_DENIAL) == 30, f"Naptime Denial: {len(NAPTIME_DENIAL)}"

CATS_DECKS: dict = {
    "Couch Empire":          (KAREN_THE_DIGNIFIED_CALICO,   COUCH_EMPIRE),
    "Naptime Tyrants":       (SIR_REGINALD_LOAFINGTON,      NAPTIME_TYRANTS),
    "Snack Rush":            (PRINCESS_MAYHEM_THE_THIRD,    SNACK_RUSH),
    "Shadow Cats":           (GARY_THE_ONE_EYED_TABBY,      SHADOW_CATS),
    "Greg's Diary":          (GREG,                         GREG_DIARY),
    "Naptime Denial":        (GARY_THE_ONE_EYED_TABBY,      NAPTIME_DENIAL),
}

__all__ = [
    "CATS_DECKS",
    "COUCH_EMPIRE",
    "NAPTIME_TYRANTS",
    "SNACK_RUSH",
    "SHADOW_CATS",
    "GREG_DIARY",
    "NAPTIME_DENIAL",
]
