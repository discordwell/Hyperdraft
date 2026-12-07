# Slay the Spire at the top difficulty and at the base: the parity table

Research unit R1, 2026-12-07. The reference game is Slay the Spire 1. Its top
difficulty is Ascension 20 (A20), its base Ascension 0 (A0). This page gives
the difference in raw numbers, the step a Regular derived from Hard can take,
and the reference game's screens with their affordances and words at rest
(DESIGN 6.6). The data file is `yard/harness/reference/parity.json` on the
trunk. Notes: `notes/reference/R1.notes.md`.

Every figure carries a tag and a population.

- **read**: a source states it.
- **counted**: R1 counted it from run data.
- **inferred**: R1's arithmetic on read or counted values, shown here.

| Population | Difficulty | Players | Sample | Years | Version | Source |
|---|---|---|---|---|---|---|
| `dump-a20-all` | A20 | everyone who uploaded a run | 289,453 runs | 2020-07-09 to 2020-08-07 | builds 2020-01-27 and 2020-07-30 | Mega Crit's run dump |
| `dump-a20-heart` | A20 | runs of the above that killed the Heart; median 358 hours on the account | 9,189 runs | same | same | same |
| `dump-a0-heart` | A0 | runs that killed the Heart; median 89 hours | 20,148 runs | same | same | same |
| `bl-a20-heart` | A20 | one expert streamer, Baalorlord, Heart kills; 1,157 to 3,994 hours on the account | 1,423 runs | 2020-12-16 to 2026-02-27 | builds 2020-12-13 to 2022-12-18; 233 of the files list their mods (information mods and RNG Fix), the rest list none | his public run log |
| `game-code` | as named | none: a value of the game | n/a | final build | final values | sts_lightspeed and the wiki |

Only `bl-a20-heart` is a strong player at the top difficulty. The `dump`
populations are everyone who played: their figures are for comparison and
never a band for the strongest player. `dump-a0-heart` is also the base
difficulty. Each population in the data files carries this as `band_use`.

The dump is the Internet Archive item `slay-the-data.-7z`. R1 decoded bytes
24,405,199,484 to 26,405,199,483 as raw LZMA2 from a dictionary reset: 4,709,248
runs. Filters: release builds only; no beta, daily, endless, seeded or trial
runs; floor reached at least 1. A20 victories end on floor 52 (both Act 3
bosses, no keys) or 57 (the Heart). 1,585 victories on other floors were
dropped. The method extends `gap-spire-run-data-act-and-fight-loss.md`.

## 1. What each Ascension level changes

The levels stack. All values are the game's own [read], except the counted
rows marked.

| Level | Change | A0 | A20 | Source |
|---|---|---|---|---|
| 1 | Elites more often | 8% of rooms, nominal | 12.8% (x1.6) | wiki Ascension; Map.cpp |
| 1 | Elites fought per act, Heart winners [counted] | 1.71 / 1.57 / 1.52 (`dump-a0-heart`) | 2.30 / 2.29 / 2.57 (`dump-a20-heart`) | dump |
| 2 | Normal enemies hit harder | Jaw Worm Chomp 11, Looter Lunge 12, Snecko Bite 15 | 12, 14, 18 | MonsterMoveDamage.cpp |
| 3 | Elites hit harder | Gremlin Nob Rush 14, Lagavulin 18, Book of Stabbing single stab 21 | 16, 20, 24 | same |
| 4 | Bosses hit harder | Guardian Fierce Bash 32, Hyper Beam 45, Heart Echo 40 | 36, 50, 45 | same |
| 5 | Heal after a boss | 100% of missing HP | 75% | wiki Ascension |
| 6 | Start damaged | full HP | 90% of max HP | wiki Ascension |
| 6, 14 | Starting HP, Ironclad / Silent / Defect / Watcher [counted: HP after floor 1 plus that fight's damage; the Ironclad's reads 6 higher, Burning Blood's heal] | 80 / 70 / 75 / 72 | 68 / 59 / 64 / 61 | dump |
| 7 | Normal enemies' HP | Jaw Worm 40-44, Cultist 48-54 | 42-46, 50-56 | MonsterIds.h |
| 8 | Elites' HP | Gremlin Nob 82-86, Book of Stabbing 160-164, Giant Head 500 | 85-90, 168-172, 520 | same |
| 9 | Bosses' HP | Guardian 240, Champ 420, Time Eater 456, Heart 750 | 250, 440, 480, 800 | same; wiki Corrupt Heart |
| 10 | Starting curse | none | Ascender's Bane: unplayable, ethereal, never removed | wiki Ascender's Bane |
| 11 | Potion slots | 3 | 2 | wiki Ascension |
| 12 | Upgraded cards in rewards | Act 2 25%, Act 3 50% | 12.5%, 25% | wiki Ascension |
| 13 | Boss gold | 100% | 75% | wiki Ascension |
| 14 | Max HP | 80 / 70 / 75 / 72 | 75 / 66 / 71 / 68 | wiki Ascension |
| 15 | Events | base | more HP lost, less gold, some curses | wiki Ascension |
| 16 | Shop prices | 100% | 110% | wiki Ascension and Merchant |
| 17 | Normal enemies' movesets | Orb Walker +3 Strength a turn; Louse Curl Up 4-8 (from A7; 3-7 at A0) | +5; 9-12; Darkling Harden adds 2 Strength; Maw Drool +5; Chosen opens with Hex | MonsterSpecific.cpp |
| 18 | Elites' movesets | Nob Enrage 2; Lagavulin Siphon -1/-1; Sentry 2 Dazed; Reptomancer 1 dagger a summon | 3; -2/-2; 3 Dazed; 2 daggers; Book of Stabbing gains a stab on single stabs | same |
| 19 | Bosses' movesets | Heart Invincible 300, Beat of Death 1; Guardian mode shift 35 (from A9; 30 at A0); Awakened One Curiosity 1, Regen 10; Slime Boss 3 Slimed | 200, 2; 40; 2, 15; 5 Slimed; Time Eater's Haste adds 32 Block; Deca's Square of Protection gives Donu and Deca 3 Plated Armor each | same; wiki Corrupt Heart |
| 20 | Bosses at the end of Act 3 | one | two, back to back (floors 50 and 51) | wiki Ascension; dump |

sts_lightspeed lists the Bear at 38-52 HP and the Awakened One at 300 then
300-320. The wiki gives 38-42 and 300 then 320 (both phases); R1 uses the
wiki's values.

## 2. Enemies by act at both ends

[inferred] For each act and fight type: the mean encounter HP (midpoints of
each monster's range, summed over the encounter) and a peak-attack index (the
sum of each monster's largest move, damage times hits). Each encounter is
weighted by how often `dump-a20-heart` met it. Values: sts_lightspeed
`MonsterIds.h` and `MonsterMoveDamage.cpp`; compositions `MonsterGroup.cpp`.
The Awakened One counts both phases and its two Cultists: its peak is phase 1's
Soul Strike (6 x 4) plus phase 2's Dark Echo (40), with 2 Strength a hit from
A4. Transient (999 HP, a timed fight) is left out of HP.

| Act | Fight | HP at A0 | HP at A20 | A20/A0 | Peak attack A0 | Peak attack A20 | A20/A0 |
|---|---|---|---|---|---|---|---|
| 1 | normal | 46.7 | 49.1 | 1.05 | 13.1 | 14.9 | 1.14 |
| 1 | elite | 104.8 | 109.1 | 1.04 | 19.7 | 22.0 | 1.12 |
| 1 | boss | 211.2 | 222.5 | 1.05 | 36.2 | 38.6 | 1.07 |
| 2 | normal | 96.0 | 99.6 | 1.04 | 23.1 | 26.4 | 1.14 |
| 2 | elite | 164.3 | 172.2 | 1.05 | 29.1 | 31.8 | 1.09 |
| 2 | boss | 396.6 | 419.5 | 1.06 | 37.4 | 40.0 | 1.07 |
| 3 | normal | 145.1 | 153.1 | 1.06 | 37.4 | 42.0 | 1.12 |
| 3 | elite | 305.3 | 320.4 | 1.05 | 51.5 | 56.2 | 1.09 |
| 3 | boss, each | 551.6 | 584.2 | 1.06 | 47.2 | 55.2 | 1.17 |
| 3 | boss HP a run | 551.6 | 1,168.3 | 2.12 | | | |
| 4 | elite (Shield and Spear) | 270 | 305 | 1.13 | 64 | 78 | 1.22 |
| 4 | the Heart | 750 | 800 | 1.07 | 40 | 45 | 1.13 |

Growth from act to act [inferred, same method], at A20. It is nearly the same
at A0, except the boss peak from Act 2 to 3: x1.26 at A0 against x1.38 at
A20, since A4 adds more to the Act 3 bosses' hits.

| Fight | HP, Act 1 to 2 | HP, Act 2 to 3 | Peak attack, Act 1 to 2 | Peak attack, Act 2 to 3 |
|---|---|---|---|---|
| normal | x2.03 | x1.54 | x1.77 | x1.59 |
| elite | x1.58 | x1.86 | x1.45 | x1.76 |
| boss | x1.89 | x1.39 | x1.04 | x1.38 |

Over the run a normal fight's HP grows 3.1 times and an elite's 2.9 times. A
boss's grows 2.6 times; at A20 the second Act 3 boss doubles Act 3's boss HP.

## 3. How close the two ends are

- **Per enemy, A20 adds 4 to 6% HP and 7 to 17% to the biggest hit**
  [inferred, section 2]. Act 4 adds more (13% HP and 22% hit for Shield and
  Spear). This is what the owner meant: "Look at how closely, in terms of
  total damage numbers, the Slay the Spire on Max Ascension and on Normal
  are."
- **The player starts about 15% lower** [counted]: 68 HP against 80 for the
  Ironclad, with a curse in the deck and one fewer potion slot.
- **The run holds more fights.** Heart winners fight 35 to 70% more elites an
  act [counted], and Act 3 ends with two bosses [read].
- **Heals and rewards shrink.** 75% after bosses, half as many upgraded cards
  in Acts 2 and 3, 25% less boss gold, 10% dearer shops [read].
- **Outcomes move far more than any single number** [counted]. The
  population wins 9.75% of A0 runs (any win; `dump`, all 1,599,317 clean A0
  runs counted). At A20 it wins 4.7% (any win) and 3.2%
  (the Heart), from 289,453 runs. Mega Crit gives 9% and 3% [read, Neowsletter
  22]. A20 is unlocked only by winning A19, so its players are already the
  stronger part of the population.
- **The right player absorbs the step.** A20 Heart winners finish every kind
  of fight in the same number of turns as A0 Heart winners, or fewer. They
  lose a little more HP in Act 1 normal fights (median 2.8% of max HP against
  1.4%) and less in every elite and boss fight [counted; table below]. They
  meet more and harder fights and pay about the same per fight.

| Fight (median) | A0 Heart winners | A20 Heart winners | Expert, A20 |
|---|---|---|---|
| Act 1 normal: turns, HP lost | 3, 1.4% | 3, 2.8% | 3, 2.7% |
| Act 1 elite | 5, 20.0% | 5, 15.2% | 5, 10.7% |
| Act 1 boss | 9, 25.0% | 8, 18.3% | 8, 15.2% |
| Act 2 normal | 4, 6.0% | 4, 4.2% | 4, 2.8% |
| Act 3 normal | 4, 3.5% | 4, 0.0% | 4, 0.0% |
| Act 3 boss | 8, 32.1% | 7, 14.6% | 8, 14.1% |
| The Heart | 8, 64.1% | 8, 45.7% | 8, 35.8% |

HP lost is a share of max HP. `reference-matched-figures.md` has the full
tables and the expert population.

## 4. The step for Regular

DESIGN 5.2: "Every number generated from Hard's by one step. The step's size
comes from R1." Spire's whole ladder, written as multipliers that take A20
numbers to A0 [inferred from sections 1 and 2]:

| Number | Multiplier, top to base |
|---|---|
| Enemy HP | x0.95 (1 / 1.05) |
| Enemy damage, normal | x0.88 (1 / 1.13) |
| Enemy damage, elite | x0.91 (1 / 1.10) |
| Enemy damage, boss | x0.91 (1 / 1.10) |
| Elite rooms | x0.63 (1 / 1.6) |
| Player max HP | x1.06 |
| Starting HP | from 90% to 100% of max |
| Heal after a boss | from 75% to 100% of missing HP |
| Potion slots | from 2 to 3 |
| Starting curse | from 1 to 0 |
| Bosses at the end of the last act | from 2 to 1 |
| Moveset escalations (A17 to A19) | removed |

This ladder is the whole distance from A20 to A0. Across it the
population's win rate roughly doubles: 4.7% of A20 runs win (3.2% kill the
Heart) against 9.75% of A0 runs [counted]; Mega Crit gives 3% and 9% [read]. The owner
asks for Regular "a small step" from Hard. A step that takes the raw
multipliers only (HP, damage, max HP) leaves out the elite count, the double
boss and the heals, which carry most of the outcome gap. Which parts Regular
takes is the design's choice; the table gives their sizes.

## 5. Screens, affordances and words at rest

DESIGN 6.6: at T2 and G2 each line is marked present, or absent with its
reason. Sources: the wiki pages Merchant, Rest Site, Intent, Card Rewards, Neow
and Map Locations (Neow, Treasure, Boss relic), and two decompiled screens
(`SingleCardViewPopup`, `DrawPileViewScreen`, in the Li-Binghui/MySlayTheSpire
mirror) [read]. The other rows (Character select, Top bar, Combat rewards,
Event, Deck view, Death or victory, Run history) describe the game as shipped
and are not checked against a source; `parity.json` marks each row `checked`.

| Screen | Affordances | Words at rest |
|---|---|---|
| Character select | choose a character; Ascension arrows, each level with its one-line modifier; the starting relic on hover | name, one flavour line, HP, gold, relic; the Ascension number and one line |
| Neow, the run's start | 2 or 4 blessings, some with a cost | one greeting line; one line an option |
| Map | the whole act visible and scrollable; every room's type shown before choosing; boss portrait at the top; a legend; draw on the map; open the map from any screen | the legend's labels only |
| Top bar, on every screen | HP, gold, potions, relics, floor, Ascension, keys; open the deck or the map; hover any relic or potion | numbers and icons |
| Combat | intent glyph over each enemy with damage and hit count; hover an intent, a status or a card for its text; card numbers recoloured by Strength, Weak and Vulnerable; open the draw, discard and exhaust piles (the draw pile is shown sorted by rarity and type, not in draw order, unless the player holds Frozen Eye; decompiled `DrawPileViewScreen`); statuses as icons with stacks under each body; end turn; no timer | card names and text; numbers on bodies; no log |
| Card reward | pick one of three or skip; inspect a card in a large view with a toggle that shows its upgrade (decompiled `SingleCardViewPopup`, used wherever a card is inspected); Singing Bowl's +2 max HP instead; rarity shown by frame and banner colour; a boss offers only rares; the chance of a rare rises after every common (wiki Card Rewards) | the cards' own text |
| Combat rewards | take gold, potion, relic and card reward one at a time; leave any; key choices where offered | one line a reward |
| Rest site | Rest (heal 30% of max HP) or Smith (upgrade a card); Lift, Toke, Dig with their relics; Recall for the ruby key; Smith shows the card and its upgrade side by side and can be cancelled | the option names, one line each |
| Merchant | walk in, look, buy nothing, leave; 5 class cards, 2 colorless, 3 relics, 3 potions; one card at half price; removal once a shop, 75 gold and 25 more each use; hover any item | prices; the merchant's one line |
| Event | a short scene; 2 to 4 options, each stating its cost and gain | a short paragraph and one line an option |
| Treasure | open the chest; take or leave the relic | none |
| Boss relic | choose one of three or skip | each relic's text on hover |
| Deck view | every card; inspect one with the upgrade toggle; sort | card text |
| Death or victory | score breakdown; run summary | the score lines |
| Run history, compendium | replay a past run floor by floor; every card and relic seen | labels |

## 6. Limits

- The dump window is one month of 2020 on two builds. The final build
  (2022-12-18) changed some numbers; the expert population plays it.
- The peak-attack index ignores Strength gained in a fight, Weak, multi-turn
  patterns and the A17 to A19 movesets. It measures the biggest single hit,
  not damage per turn.
- Encounter HP ignores splits (Slime Boss and large slimes split into two at
  half HP), summons after the first turn, revives (Darklings) and Block.
- Section 5 rows without a wiki source describe the shipped game from
  knowledge; check them in play before marking parity.

## How to check

Each claim, and where an independent agent re-derives it:

1. Ascension modifiers: the wiki's Ascension page (`api.php?action=parse&page=Ascension&prop=wikitext`).
2. Monster HP and moves: sts_lightspeed `include/constants/MonsterIds.h`,
   `src/combat/MonsterMoveDamage.cpp`, `src/combat/MonsterSpecific.cpp`;
   spot-check on the wiki (Jaw Worm, Gremlin Nob, Corrupt Heart, Awakened One).
3. Starting HP, elites per act, win rates and per-fight costs: decode the
   dump range above, apply the filters, recount. Elites per act count fights
   in rooms marked `E` in `path_per_floor`.
4. Section 2 weights: the count of each `enemies` name by act and room type
   in `dump-a20-heart` (in `parity.json`, `enemies_by_act_and_type`).
