# T4 r4 p0 unit-10-pool: the cards and the parts

Unit `pool` of the T4 r4 architect's plan, in the gameplay lane at `16dda6b27`. Nothing is committed.

## What I built

| Path | What it is |
|---|---|
| `yard/games/only-skating/mechanics/line/cards.ts` | `POOL`, synthesis 6.3's 58 cards as one table (cost, points, symbols, reader, acts, Block, scry, draw, energy, energy next turn, Pocket, each by tier). `lineDataOf`, `cardDefOf`, `CARD_DEFS` as the contract gives them. |
| `yard/games/only-skating/content/parts.ts` | The fourteen parts: `PARTS` (name, rarity), `partDefOf`, `RELICS`. |
| `yard/games/only-skating/test/pool.test.ts` | 14 tests: promise 36 and two breaks, promise 18's starter, LN607's Block on grinds, a payer for each kind, 11.7's ten scalers, the parts' data and words. |
| `docs/yard/only-skating/research/names/searched.json` | 105 names searched with `yard/tools/research/names.py` and judged: 62 card names, 14 parts, 3 god tricks, "signature line", 23 blessings. `names.py lint` is clean, and `names.py check` is clean on all 76 names the pool shows. |

A card that joins the line carries `mech.line`, and its face is the trick operation, then its acts, then core's
operations in the order its words read. A card that only gives Block, a draw or energy (Brace, Scout, Bail Out,
Mixtape) carries no line data, and the chassis words it. A card that joins the line is an attack.

## The ten fixes that raised a number alone (LN650, LN529)

| Card | 6.3's fix | Now | Kind |
|---|---|---|---|
| Scout | draw 3 | scry 2, then draw 2 (deck manipulation twice, L26) | clause |
| Mixtape | 2 energy | next turn, gain 1 energy | clause |
| Wind Up | two more spins | costs 0 | cost |
| Carve | 5 more | prints a spin and a flip (5.2's flip that carries spins) | symbols |
| Rail Ride | 7 Block | two grinds | symbols |
| Dig In | 4 Block each | costs 0 | cost |
| Grinder's Due (Darkslide) | 6 more | draw 1 | clause |
| Hold Tight | 6 more | two Hands, so two Grip | symbols |
| Late Grab | 3 Block each | prints a Hands and a grind (a join) | symbols |
| Showboat | 8 more | costs 0 | cost |

Every other fix is 6.3's as written. Promise 36's census reads every card's two faces and line data. The break plants
6.3's ten as written, and the census flags each one as a number alone.

## Names

- Death Grip is now **Handplant**. 6.3 calls Death Grip a stand-in, and Grip is the count beside the bar (LN600, LN450).
- Grinder's Due is now **Darkslide**: "due" is the root of the Bailiff's Dues (LN450).
- McTwist is now **Inverted 540** and Caballerial is now **Fakie 360**. The research's belongs list holds both as
  skaters' names (skate-47, skate-48) and asks for each trick to be named by its spin.
- The god trick "Last Rail" shares its title with a game on Steam. It is judged as proposed: a phrase of the game's own
  rail, with no rule, look or story taken.

## The four readers 6.3 adds without numbers

| Card | Cost | Points | Reads | Fix |
|---|---|---|---|---|
| Owe It | 1 | 3 | 3 more for each blessing (the session arm: awake) | costs 0 |
| Pay Them Back | 1 | 5 (draft-2) | 6 more for each debt let go this run | draw 1 |
| Long Way Round | 1 | 4 (draft-2) | 8 more for each ride she paid for on this line | Pocket: it stays in hand until the ride has paid |
| Lean On It | 1 | 0 | half her Block (LN141) | costs 0 |

All four are plain uncommons. The pack marks them sold only at the shop.

## The parts

Common: Slate Tape, Wire Pads, Shrine Nose, Toe Caps, Organ Trucks. Uncommon: Folded Deck, Brass Kicktail, Night Wheels,
Marble Bearings. Rare: Cracked Deck, Patchwork Deck. Boss: Bell-Metal Bearings, the Dark God's Wheels, Trench Wheels.
Core's boss reward draws only `boss` relics, and 2.11 has a boss offer one part of three. No part carries `says`. Core
words such a relic through the line's `relicText` from the game's own tuning, so the words follow an arm. In the codex
arm, the Wheels and Cracked Deck work differently (synthesis 3).

## The gate

`pnpm yard check --stage T4 --game only-skating` in the lane, on the lane as it stood at my last run: every check passes,
gates and advisories (`content.card-words`'s longest card is 26 words). The first run flagged `page.look-alike` on Scout
and Sign Here, which both opened "Draw 2 cards."; the debt's card has since changed its words, and the second run finds
no pair. `research.names-list` passes but lists two hits: the keys `mctwist` and `caballerial` on `content/keys.ts`
lines 31 and 33. `research.names` gates the same hits at the integration.

## For the integrator (outside my paths)

1. In `content/keys.ts`, rename `mctwist` to `inverted_540` and `caballerial` to `fakie_360` (the names-list hits).
   `players/census.ts` names `caballerial`. You may also rename `death_grip` to `handplant` and `grinders_due` to
   `darkslide` so that keys and names agree.
2. Stale comments: `content/keys.ts:48` (Death Grip), `mechanics/types.ts:83` and `bible/plan.ts:111` (Grinder's Due).
   `CardLine.kind`'s note "(its first symbol's)" disagrees with 6.3's Kind column for Smith, Feeble, Japan, Madonna,
   Nosebone and Varial. I kept the column, which is the kind the pool files the card under.
3. `test/helpers/fixture.ts` (line-bar) still names Death Grip and Grinder's Due and makes Ollie a skill. It is a test
   game of its own and does not need to match.

## Carried and dropped from the last result

The last result's `cards.ts` held round 2's 31 kinds (half turns, Hold, the bail). This file replaces it. Carried: the
face's order (the line's operation first, then acts, then core's), "no points, no line data, the chassis words it", and
attack for a card that joins the line. Dropped: the `KINDS` export (the table is `POOL` now), the `fix` tuning, and
every round 2 card that 6.3 does not keep. Parts: round 1's twelve are replaced by 6.3's fourteen, and `says` from
`partWords` at the defaults is dropped.

## Decisions

See the result's `decisions`. Each choice can be overruled in `POOL` or `PARTS`.

## An incident

While stopping my own stuck probe, I ran `pkill -f` with a pattern that also matched unit-8-debt-fight's probe shell.
That probe's vitest kept running as an orphan, and its tool call may have ended early. Since then I stop processes by
pid only.

## Done

- The 58 cards, the fourteen parts and their test. All 14 pool tests pass. The tests that read the pool (`plan`,
  `pack`, `scales`, `words`) also pass: 66 pass and 1 is a todo.
- The ten fixes replaced. Grind cards carry Block. Four names changed. Every name searched and judged.

## Open

- The `mctwist` and `caballerial` keys wait on the integrator.
- Every number is the throwaway's: A3 grows the pool to about 140 cards and 40 parts (6.2), and T5 measures the fixes
  against new cards (LN530, LN648).
