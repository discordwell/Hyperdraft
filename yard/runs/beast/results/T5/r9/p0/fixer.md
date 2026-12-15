# T5 r9 p0: fixer

Stage T5 (probes) of `beast`, round 9, a look-fix round. I took the three lookers' findings (looker-rules 1 to 8,
looker-screen S1 to S7, looker-first-timer F1 to F7) and the late notes placed at T5 (LN37, LN41, LN42, LN250 to
LN255, LN354). Each defect I fixed has a test that fails on the lane's head.

- Lane: `yard-trunk-lanes/harness`, branch `yard/beast/T5`, head `b7bf2483c`. The work is uncommitted.
- Scratch: `yard-trunk-lanes/beast/scratch/T5/r9/p0/fixer/`. It holds every arm (`arm-*.json`, `*.log`), the scripts
  that ran them (`arms-*.sh`), `paired.py`, `wins.py`, `opening.sh`, `old-run.sh` (runs a test file against the head's
  game code), and the code snapshots each arm ran from (`base`, `x`, `x2`, `x3`, `z` to `z5`).
- Players: "the strongest player" is the census's (`--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2
  --la-horizon 0 --probes 1 --distinct 1`), 200 Hard dev runs an arm, paired by seed. "Natural" takes reward cards; "bare"
  takes none (`--draft none`) and still buys at the shop. Intervals are 90%, in points of runs won.

## The gate

I did not run the whole gate: the census, growth and pool readings are stale for this content, and the stage's end
makes them. I ran these in the lane:

| Check | Verdict on the lane |
|---|---|
| content.card-words, content.count-twice (bands) | pass |
| content.counts-explained (band) | pass: the big noise is met in 23 fights of 24 runs and shows what it does in 20 (the gate at head: 18 of 31, a fail) |
| content.act-seams, content.board-ways, fights.harder-pays, fights.every-fight-ends (gates) | pass (every-fight-ends: 1,521 fights) |
| content.boss-threatens (band), bold.far-stronger (advisory) | pass |
| fights.safe-wait (band) | undecided: the elite tier now has 5 fights (the head's had 4, unread), and waiting costs 37.8 ±35.8 there; normal fights: waiting 4 turns costs 19.0 in the middle fight |
| mechanic.scales-said, mechanic.scales, mechanic.contract (T4's gates) | pass |

The beast suites pass: 24 fast files, 500 tests, and the soak file, 6 tests. `tsc -p games/beast` is clean.

## Fixed

| # | Finding | Fix | Where | Test (`probes-r9.test.ts` unless named) |
|---|---|---|---|---|
| R1, S2, F1 | Turn It Up below 4 Hype said "You have no Hype to read." | Its own idle reason: "Too little Hype to draw a card." | `cage/rules.ts` `drawByHype`, `types.ts` `IDLE_WHY`, `words.ts` | R1, S2, F1 |
| R2 | Party Popper's lead was the kept Hello, Everybody! (Loud 4, a big card every deck holds); the Volume's readers read it too (LN297, LN139) | Hello, Everybody! is "Frighten every loose thing 2. Loud 2.": its Fright on what is loose is as before, its Loud is under the big line. Its better face is Loud 4, big (decision 1) | `cage/cards.ts`; `cage/data.ts` `undoBounds` counts a Fright on every loose thing | R2; 17 older tests moved off Hello as the big card |
| R3 | The Bullhorn lifted the first loud card of any size, the starter's own Surprise! every turn | It lifts the first card each turn that is big as printed (state `bigPlayed`) | `cage/rules.ts` `noise`, `types.ts`, `content/relics.ts`, `cage/value.ts` `bigTurns` | R3; `rules.test.ts`, `cards.test.ts` (updated) |
| R4 | The game stated no route decks, so the census read the Show's readers and Double Dare with nothing to feed them | `players/census.ts` states the Show and the Volume (decision 4) | `players/census.ts` | `census-routes.test.ts` |
| R5 | Ruth's page was a choice with one answer: the strongest player rested on 348 of 352 days off (LN319) | She reads three pages a Rest (decision 3) | `content/index.ts` `studyUpgrades`, `dayOffAction`; `content/map.ts` comment | R5 |
| R6 | The big noise failed the counts band (LN354, LN172) | Its cause was R2's: Hello's 4 raised it on turns no reader used. Read again with R2's fix: it passes | R2's fix | the band, run in the lane |
| R7 | LN253: Take Cover and Lean on It led the census | Take Cover 8, Lean on It Block 4 and bars 4 (decision 2) | `cage/cards.ts` | R7; `words.test.ts` (updated) |
| R8 | Synthesis 2.2 said Turn It Up replaces itself, and that the Popper reads an arranged count | Both sentences made true | `docs/yard/beast/mechanic/synthesis.md` 2.2 | none: words |
| LN323 | The strongest player opened with Party Popper in every run though The Old Padlock won as often (r8's open item) | The Padlock's worth adds the holds and bursts its spared bars save: 3.4 a fight to the Popper's 3.1 | `cage/value.ts` `cageRelicWorth` | LN323 |
| S1 | Incoming read the burst and did not say so beside a hold | `Words.plainEnd`: "if you let the cage burst" (the text's half of ask T4-incoming-hold) | `content/index.ts` | S1 |
| S3, F6 | A map scene printed the Beast's lines bare, as narration | `content.narration: "marked"`: his lines are drawn under his name | `content/index.ts` | S3, F6 |
| S4 | Starstruck said "its next attack", and a move lost to a prize ended it unspent | "its hits next turn are a quarter softer" (the card and the note) | `cage/words.ts`, `content/statuses.ts` | S4 |
| S5 | Earplugs, The Crowd Goes Wild, Megaphone and Spare Key changed a number and did not name themselves | A line each where it changes the number; the forecast says "take 6, 1 a bar under Spare Key" | `cage/rules.ts`, `cage/words.ts` (events `earplugs`, `wildHype`, `megaphoneHit`, `spareKey`) | S5 |
| S6 | Squeeze In on an empty cage was used up for nothing | Refused with its reason, as A Hundred Days is | `cage/index.ts` `canPlay`, `words.ts` `REFUSED.pushEmpty` | S6 |
| F2 | A Hundred Days named its days on its face alone; the rules told its line one head and no days | Face: "... in a cell of its own for 100 days, whatever the bars."; line: "... is shut in a cell of its own for one hundred days." | `cage/rules.ts` `door`, `cage/words.ts` | F2 |
| F3 | The big noise line never said what makes it | "Big noise this turn: 4, the Loud of your cards of Loud 3 or more." | `cage/words.ts` `cageNarrate` | F3 |
| F4 | The Old Padlock's clause stood beside "the cell takes every bar" | Named only where it leaves bars standing | `cage/words.ts` | F4 |
| F5 | A spent Stunt Mat said nothing, and the fight's own dares read as if it stood | "The Stunt Mat is spent: it took this fight's first forfeit." while a forfeit can land; its take says it is spent | `dare/index.ts` | F5; `dare.test.ts` (updated) |

`probes-r9.test.ts` holds 15 tests. Run against the head `b7bf2483c` with `old-run.sh`, all 15 fail.
`census-routes.test.ts` fails with `players/census.ts` moved away.

## The readings, and what they say now

**Hello, Everybody! and Nan's three (R2).** I tried two fixes. `x`: Hello at Loud 2 alone. `z`: Hello as "Frighten every
loose thing 2. Loud 2." Both with the Bullhorn on the first big card, Ruth at one page.

| Arm | Head | x | z |
|---|---|---|---|
| Natural, Party Popper forced | 121 | 109 | 116 |
| Natural, The Old Padlock forced | 125 | 115 | 121 |
| Natural, The Biscuit Tin forced | 109 | 106 | 115 |
| Bare, Party Popper forced | 115 (the looker's) | 63 | 77 |
| Bare, The Old Padlock forced | 97 (the looker's) | 72 | 88 |
| Bare, The Biscuit Tin forced | 87 (the looker's) | 62 | 76 |

- `x` took a quarter of the starter's Fright and cost every opening 5 to 26 points. `z` keeps it: natural, each of
  Nan's three is within 3 points of the head, none past the noise, and the three are within 3 points of each other
  (Popper against the Padlock -2.5 [-7.4, +2.4], the Padlock against the Tin +3.0 [-1.8, +7.8]). I took `z`.
- Bare, the Popper loses 19.0 points [-24.9, -13.1] against the head, as the looker's deaf Popper did (-19.5): its
  lead was the kept card.

**The Bullhorn (R3).** On the head it lifted the Padlock's natural runs +13.0 [+7.4, +18.6] (151 against 125). On the
first big card: +1.5 [-2.3, +5.3] natural, +1.0 bare with the Padlock, and -0.5 bare with the Popper. At 5 Loud in
place of 3, still +1.5. It is now a Volume trophy with little lift (open below).

**The counts band (R6).** The big noise showed what it does in 18 of 31 fights at the head. Read again in the lane:
under `x` 27 of 34, under `z` 20 of 24 (a fail by four), and on the lane as it stands 20 of 23, met in fewer fights than
the 24 runs, so the band lists it as seldom met and passes. It rests at that line (open below).

**The route decks and the dud (R4).** A census of Double Dare, The Big Reveal and Cool Down on `z` with the routes
stated, strongest player (`census-z2/census.md`): Double Dare pays +0.16 [+0.03, +0.29], over the line; The Big Reveal
and Cool Down pay +0.04 in the bare starter and are partners in the Show's deck (+0.22, +0.48). That census's starter won
41 of 200, for its player opened with the Popper, which a deck with no big card never fires: the LN323 fix below.

**The opening (LN323).** With Hello under the line the Popper's worth fell to 3.1 and the strongest player still took
it in 200 of 200. Priced with what its spared bars save, the Padlock reads 3.4 and is taken in 200 of 200 (`z5`): it
wins as often or more, natural (121 against 116) and bare (88 against 77). The player still takes one of the three
every run: the worths are fixed numbers, and the check that reads it cannot read beast (`T5-offers-chassis`).

**Ruth's pages and Nan's removal (R5).** Natural runs on `x2`:

| Arm | Runs won | Read on days off | Removals |
|---|---|---|---|
| One page (as built) | 108 | 9 of 336 | 0 |
| Two pages | 110, +1.0 [-0.2, +2.2] | 24 of 346 | 0 |
| Three pages (taken) | 113, +2.5 [+0.7, +4.3] | 40 of 354 | 0 |
| Removal at 5 prize money | 109, +0.5 [-1.7, +2.7] | 10 of 333 | 0 |

- At three pages the strongest player reads when its health can spare it, and wins more. The choice has two answers.
- The removal is never taken, even at 5. Its cause, measured by the looker: a removal of a Surprise! with no price is
  worth +5.5 [-0.2, +11.2], for the Surprise! is the starter's own Fright. That is the starter's strength beside the pool
  (LN77), which `T5-larger-deck` (A2) holds. Open below.

**Block (R7, LN253).** Bare, each card against Buffering on `z`, then against Jump Scare:

| Card | Against Buffering | Against Jump Scare |
|---|---|---|
| Take Cover 9 | +42.5 [+36.4, +48.6] | +8.5 [+2.2, +14.8] |
| Lean on It 5 and 4 | +41.5 [+35.4, +47.6] | +7.5 [+1.1, +13.9] |
| Lean In Hard 7 and 3 | +33.0 [+27.3, +38.7] | -1.0 |
| Jump Scare | +34.0 [+28.0, +40.0] | |
| Take Cover 8 (taken) | +34.5 [+28.6, +40.4] | -0.5 [-7.1, +6.1] |
| Lean on It 4 and 4 (taken) | +32.0 [+26.3, +37.7] | -3.0 [-9.4, +3.4] |
| Lean on It 4 and 3 | +28.5 | -6.5 [-13.0, +0.0] |
| Lean In Hard 6 and 2 | +23.0 | -11 against its own 7 and 3 |

- Theory: a quiet Block card costs only its place, and on Hard health is the act's currency with nothing healed
  between fights, so its number is its price. In the bare starter, where fights are long, a point of Block is worth
  about 9 to 10 points of runs won.
- Take Cover and Lean on It now read level with Jump Scare where the census reads them. Lean In Hard already did.
  Round 8 read Take Cover level with Jump Scare in natural drafts (+4.0 [-1.2, +9.2]).

## Decisions the owner may overrule

1. **Hello, Everybody! is "Frighten every loose thing 2. Loud 2."**, Loud 4 at its better face. The alternative was
   Loud 2 alone, which cost 5 to 26 points. To overrule, set `hello` in `mechanics/cage/cards.ts`.
2. **Take Cover is Block 8, and Lean on It is Block 4 and bars 4.** A point lower overshot under Jump Scare. To
   overrule, set them in `mechanics/cage/cards.ts`.
3. **Ruth reads three pages a Rest.** Two read on 24 days off and added 1.0 point. To overrule, set
   `economy.studyUpgrades` and `words.dayOffAction.study` in `content/index.ts`.
4. **The census's route decks** are the Show (Turn It Up, Hype Man, Wait For It, Double Dare, The Unboxing, Crowd
   Barrier, The Big Reveal, Cool Down) and the Volume (Encore, Jump Scare, Lights Out, Louder!, Air Horn, Wall of Sound,
   Make Some Noise!). Double Dare is the Show's: its Hype is a maker's. To overrule, edit `players/census.ts`.
5. **The Bullhorn lifts the first big card by 3.** At 5 it read the same. To overrule, set `bullhorn` in
   `cage/tuning.ts`, or the rule in `cage/rules.ts` `noise`.
6. **The Padlock is priced with what its spared bars save**, so the measuring player opens with it. To overrule,
   change its line in `cage/value.ts` `cageRelicWorth`.
7. **A Hundred Days' days are said as "for 100 days"**, the owner's words (LN7), on the face and in the line. They are
   no count. To overrule, change `lockOne` and `locked` in `cage/words.ts`.
8. **Starstruck says "its hits next turn"**, not "its next move": the look-alike check reads "move" as a word of what
   stays or leaves. To overrule, change `star` in `cage/words.ts` and the note in `content/statuses.ts`.

## Asks filed

- `T5-text-title` (harness): S7, the person's text game opens on the pack's internal name, "beast-probe".
- `T5-hand-header` (harness): F7, "Hand (it needs a target, and none can be aimed at now):" names no card.

The looker-screen reads `T5-typed-end-name` as mended by the chassis (`fdda9c0a7`): it can close. `T4-incoming-hold`
keeps its other half, the forecast for each end.

## Open, worst first

| Worst | Item | Waits on |
|---|---|---|
| 3 | The Volume has no lead of its own (round 8: 5 acts of 40 at the closed gate arm) | `T5-second-route` (A3) |
| 2 | Fork door-price is open: the reference takes held doors it does not need | `T5-held-door-search` |
| 2 | Nan's removal is never taken, even at 5 prize money: a Surprise! is the starter's own Fright, so removing it is worth +5.5 n.s. free | `T5-larger-deck` (A2) |
| 2 | The census's whole reading is stale for this content (Double Dare read paying on 3 cards' census) | band `content.dud-census` |
| 2 | Most offered cards lower the starter (LN77, LN252) | `T5-larger-deck` (A2) |
| 2 | On 18 maps of 300 every route meets a Hard fight | `T5-hard-route` |
| 1 | The Bullhorn lifts little now: +1.5 n.s. at 3 or 5 Loud. No check reads a trophy against its rivals | `T5-trophy-strength` |
| 1 | The big noise passes the counts band at its line: met in 23 fights of 24 runs; a fight more would fail it | band `content.counts-explained` |
| 1 | fights.safe-wait reads its elite tier undecided: 5 fights, waiting costing 37.8 ±35.8 | band `fights.safe-wait` |
| 1 | The strongest player takes one of Nan's three in every run; the check cannot read beast | `T5-offers-chassis` |
| 1 | The boss tier of `fights.safe-wait` is unread (LN254) | `T5-wait-boss-read` |
| 1 | S7: the text game's first line names the pack, not the game | `T5-text-title` |
| 1 | F7: the hand's header carries one card's reason | `T5-hand-header` |
| 1 | The chassis's words, twins by uid, a target's slot, the shop's ends, the boss's map pay, a card's number now, an offer's gloss, Nan's order | `T5-chassis-words`, `T5-twin-numbers`, `T5-target-slot`, `T5-shop-text-ends`, `T5-boss-map-pay`, `T5-card-now`, `T5-offer-gloss`, `T4-nan-order` |
| 1 | The census does not see the cage's first-hand deal (promise 13) | `T5-first-hand-seen` |
| 1 | The run line's block has no job | `T5-block-job` (A4) |
| 1 | Round 7's four small points, kept as data | none |

## Left

- The whole gate. The census, growth, strength, boss, fight-ends and pool readings are stale for this content.
- A census of every card on the new pack. I read three cards with the routes.
- The forks read again on the new Hello. The six closed forks stand on round 8's reread.

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes and before finishing: 115 rows, LN6 to LN367 and
LN383, none added while I worked. LN383 is placed at T7. The rows placed at T5:

- LN37, LN42: weak cards read with a tested cause (Hello and the Popper, the Bullhorn, Block, Double Dare); the routes
  stand beside the plain decks from round 8.
- LN41: every chassis line is an ask to the harness, named in its open item.
- LN250: Turn It Up's false line fixed; the Show stands at round 8's 12 of 40.
- LN251: A Hundred Days now says its days; its worth reads level with Steel Bars (round 8, the census).
- LN252: left with `T5-larger-deck` and A3. LN253: Take Cover and Lean on It priced. LN254: `T5-wait-boss-read`.
- LN255: stands. LN354: the big noise passes the counts band.

## Done, and what is open

Done:

- The kept Hello, Everybody! moved under the big line without losing its Fright, so no trophy or reader pays for a card
  every deck holds; Nan's three read on six arms each way.
- The Bullhorn lifts only a drafted big card.
- The route decks stated for the census; Double Dare read paying in them.
- Ruth's study made a real choice; the Padlock priced so the measuring player opens with it.
- Take Cover and Lean on It priced level with the plain scare.
- 14 screen, rules and first-timer defects fixed, each with a test that fails on the head.
- Two asks filed to the harness. The synthesis amended where these changes made a sentence false (2.2, 3.1, the card
  table, 5, 8.2, 8.4, Ruth's row, the map's Rest row, promise 17's example).

Open: the items above.
