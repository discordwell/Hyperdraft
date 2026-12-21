# A4 r2 p0, the fixer: a fight's tier pays prize money

The integrator handed on one finding, the Spool fixture's `"relic"` count source, and mended it itself in 7fa39182c. It holds at the head. This seat also read the stage's result against the brief's judge rows (LN319, LN325, LN538, LN540 and LN541). LN540 failed: a Hard fight paid less prize money than a plain fight, and a floor's boss paid about the same. A Hard fight and a floor's boss now pay their tier's prize money on top of their cells, and the pages say so.

## What was done

### The integrator's finding

- `node_modules/.bin/tsc -p tsconfig.test.json` is clean at 7fa39182c, and the share-trophies tests are 4 of 4 green. Nothing more was needed.

### A fight's tier pays prize money (LN540, LN541)

**What the result was.** `economy.gold` was `{ normal: 0, elite: 0, boss: 0 }`, so only the cells paid (each pays the square of its head count). A Hard fight holds one strong thing and its company, so its cells pay little. A probe of 80 greedy runs on dev seeds (`probe/gold.ts` in the seat's scratch) measured the prize money each fight paid:

| Fight | Regular, median (mean) | Hard, median (mean) |
|---|---|---|
| Act 1, plain | 4 (4.1) | 4 (4.5) |
| Act 1, Hard fight | 2 (2.4) | 2 (1.9) |
| Act 1, boss | 5 (5.9) | 5 (5.9) |
| Act 2, plain | 5 (5.2) | 5 (5.5) |

LN540 asks for "more for an elite and more again for a boss", as in Slay the Spire. LN541 asks for Spire's economy in proportion. Beast's prices are Spire's at a fifth: cards 10, 15 and 30 against 50, 75 and 150; trophies 30, 50 and 60 against 150, 250 and 300; removal 15 plus 5 against 75 plus 25; a starting purse of 20 against 99.

**The fix** (`yard/games/beast/content/index.ts`, with a dated comment naming LN540 and LN541). The economy now reads `gold: { normal: 0, elite: 6, boss: 20 }`. These are Spire's elite and boss gold (25 to 35, and 95 to 105) at the same fifth. A plain fight still pays its cells and nothing else: their mean of about 4 already matches Spire's plain 10 to 20 at a fifth. Promise 22 still holds, because no pay reads the turns or the days. The last floor's boss wins the run and pays nothing (core `closeCase`). The same probe, after the fix:

| Fight | Regular, median (mean) |
|---|---|
| Act 1, plain | 4 (4.1) |
| Act 1, Hard fight | 8 (8.4) |
| Act 1, boss | 25 (25.9) |
| Act 2, Hard fight | 12 (12.7) |
| Act 2, boss | 23 (23.3) |

A Hard fight now pays about twice a plain fight, and a boss about six times. Spire pays 2 times and 6.7 times. The cells still make each fight's pay vary. A range for the tier itself is not built (see Open).

**The pages say it** (`yard/games/beast/client/`):

- The plan's Hard rooms say "win a trophy, a card and 6 prize money", and an act's last stop says the boss's 20. Both come from core's own pay, which is the number the fight then pays.
- The reward page drew only what the cells paid. Once the tier paid too, the money rose by more than the page said. Now `Paid.tier` carries the tier's pay (`shape.tsx`, `engine.tsx paidOf`), and the reward page draws "Hard fight +6" or "Boss +20" beside the cells' pay. Its hover gives the total and both parts (`views.tsx paidTitle`, `paidLine`), and the facts give `paid-tier`.
- The run bar's prize money hover (`fight.tsx PRIZE_LINE`) now says: "A Hard fight pays 6 more, and the boss of each floor but the last 20 more."

**Examples and pins.** The worked example (`yard/games/beast/examples/cards.ts`, the Counting Man's room) now ends on 5 + 20 prize money. The pack test no longer pins the tier pay at zero. The Hard stop's words in `client/test/run-pages.test.tsx` now include its prize money.

### The asks

- **A4-audio-bosses** (to graphics) is answered. Checkpoint 96294ad6b, in the gameplay lane, holds the pack's three bosses, and the manifest gives that lane `audio/audio.test.ts`. The audio suite is 22 of 22 green.
- **A4-gate-browser** (to harness) stands. The lane's Playwright and the trunk's are both 1.65.0, and both want Chromium build 1254. The machine has build 1260. Installing a browser is machine set-up.
- **A4-seams-safe** (to harness) stands as the integrator left it.

### The integrator's open list, read again

- "The optional steps are still not built" is stale. A4 r1's fixer built them (12bf961d3: `mechanics/cage/steps.ts`, the fight page's Bonus chip, the reward page's offer). `games/beast/test/steps.test.ts` is 15 of 15 green, and `story.optional-step-pays` passed at the integrator's gate. They are not open.
- The fix seat said a counts test runs at 5.1 to 5.5 s against vitest's 5 s default. The root vitest config gives the game project 60 s, so the loop never meets that default. Nothing to change.

## The judge rows, read against the stage's result

- **LN319.** The tier's pay is given as the fight is won and is never offered. The seam's heal and a judged step's pay are given too, as r1 read them.
- **LN325.** A Hard fight stands in front of its prize money and its trophy, and a boss in front of his. Nan's trophies and cards are bought, two trophies and five cards to pick from.
- **LN538.** Met in part. Nan's hatch offers five cards, and a fight offers three, so it offers more and a wider choice. It is not a different selection: the five are drawn at a plain fight's odds from the same pool (158 visits seen: 59% common, 35% uncommon, 6% rare). A shelf of her own needs core's second shelf, which is not in this lane yet, and cards only she sells (Open).
- **LN540.** Met for which fights pay more: a Hard fight pays more than a plain fight, and a boss more again. Each fight's total varies with its cells. The tier's figure itself is flat until core's range reaches this lane (Open).
- **LN541.** The prices, the purse, the removal and now the tiers' pay are Spire's at a fifth. Nan's shop holds 5 cards and 2 trophies with none at half price. Spire's shop holds 7 cards (2 of them colourless), 3 relics, and 1 card on sale. Those are left to be set with her second shelf (Decisions).

## Verification

| What | Result |
|---|---|
| `tsc`: the game, the client, the client's tests, `tsconfig.test.json` | clean |
| `games/beast/test` (vitest, the game project) | 1305 tests; the one red was the worked example's gold, mended; examples 58 of 58 green |
| `games/beast/test/tier-pay.test.ts` | 4 green; 3 red with `gold` at zero (the fourth guards the last boss) |
| The client suite (`--config games/beast/client/vitest.config.ts`) | 464 of 464 green |
| `client/test/tier-paid.test.tsx` | 3 green; 2 red without `paidOf`'s tier |
| The audio suite | 22 of 22 green |

Whole runs, `sim-runs --runs 40 --seeds dev --workers 4`, every run ended and none was capped:

| Player | Setting | Won | Ended in Act 1 / 2 / 3 | Before (the integrator's) |
|---|---|---|---|---|
| random | Regular | 0 | 40 / 0 / 0 | 40 / 0 / 0 |
| random | Hard | 0 | 40 / 0 / 0 | 40 / 0 / 0 |
| greedy | Regular | 0 | 3 / 32 / 5 | 3 / 33 / 4 |
| greedy | Hard | 0 | 15 / 24 / 1 | 15 / 25 / 0 |

Checks the change can move, each run alone in the lane (`yard check --check <id> --game beast`):

| Check | Class | Result |
|---|---|---|
| fights.harder-pays | gate | pass, 9 examined |
| engine.player-text-words | gate | pass, 902 |
| story.no-text-says-no-effect | gate | pass, 2068 |
| content.board-ways | gate | pass, 876 |
| content.map-made | gate | pass, 1500 maps |
| content.owner-numbers | gate | pass |
| content.core-share | band | pass, 122: Used up 32 of 122 with its 3 trophies, and the show 79 of 122, as at the integrator's gate |
| content.counts-explained | band | pass, 15 |
| content.count-twice | band | pass, 15 |
| fights.safe-wait | band | pass, 171: waiting 4 turns costs 18 health in the middle plain fight and 18 in the middle elite fight |

The boss reading and the fight-ends reading were made for the old content. The stage's end makes both again for this one. A fight's tier pay changes no fight's rules, so neither reads a different fight.

No card, trophy, foe or place was added, renamed or dropped, so the art handoff was not run again. No tracked file shrank.

## Open

1. No tested player wins a run (A6's tuning, L92), as the integrator left it.
2. Nan's cards are not a different selection (LN538). They are a plain fight's draw, five where a fight offers three. Core's second shelf (`fenceOnly` cards and `Economy.fence.secondShelf`) is on the trunk coordinator's branch and reaches the trunk with delve's A4. Beast then needs cards only Nan sells, with their pictures.
3. The tier's prize money is a flat figure (LN540): 6 and 20. Core's `Economy.gold` range is on the same way to the trunk. Then the tiers become 5 to 7 and 19 to 21, Spire's at a fifth.
4. The text game's last stop still names the tier's pay and a trophy, which the last boss never pays (core `map.ts saysOf`). This is not new, and the number is now 20 where it was 0. The client's map says "the last fight; win it and the run is won". Core's fix (b5251c643) is on delve's A4 lane, on its way to the trunk.
5. `story.seams` (advisory) reads no safe place (A4-seams-safe, to harness).
6. `words.cold-read-list` (advisory) reads nothing: the gate's browser build is missing (A4-gate-browser, to harness).
