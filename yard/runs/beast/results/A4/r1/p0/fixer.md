# A4 r1 p0, the fixer: the rooms' optional steps built

The integrator handed on six items. One was this seat's to build: the rooms' optional steps (ask A1-optional-steps) were data only. No step was judged, shown or paid. The other five wait on another lane, the harness or A6, and are listed under Open.

## What was done

### The optional steps

Each room the bible gives a step now carries it. The cage judges it, the pages show it, it pays, and the players weigh it.

- **On the case.** `CaseData.step` (`yard/games/beast/mechanics/types.ts`) holds the step's name, what it asks, its judge and its pay. Act 1's, Act 2's and Act 3's cases read it from their own `steps.ts` through `cageStep` (`yard/games/beast/content/act1/steps.ts`). The cage's data reader parses it (`mechanics/cage/data.ts`). The cage's check faults a step that cannot be met: a boss room with one, a first or last whose thing is not in the room or is the room's only kind, and a one-door step in a room with waves, calls or a queue.
- **Judged.** `mechanics/cage/steps.ts` `stepNow` judges each step from the cells the fight shut. The judges are:
  - first: the first door shuts on that kind alone;
  - last: the last door holds that kind;
  - clean: nothing got out of the cage in the fight;
  - one-cell: everything is shut behind one door.
- **Paid.** A step met pays as the fight is won (the cage's `run.close`). It pays a little healing (a tenth of his health, 7), a little prize money (half a common card's price, 5), one more card to pick (the fight's bonus reward), or a tip. A tip names the Fight nearest ahead on the plan before he goes in. Where no Fight is left ahead, the tip pays one more card instead, and its words say so before it is taken.
- **One of two.** A step taken in place of the room's prize money ("Leave them an enormous tip", "Wash the night off") is offered on the reward page beside the card. Taking it gives back what the room paid. It is one of two things the player picks between (LN325).
- **Shown.** The fight page draws a Bonus chip by his plate, the crowd's thumbs-up (`client/cage.tsx` `StepChip`). Its hover gives the step's name, what it asks and what it pays, and then whether it is done, kept or missed. The reward page draws the offer as its own button, with its name, its price and its pay (`client/views.tsx` `BonusOffer`). Before this, the offer would have been a plain button reading "MECH". The text game says the step under the cage (`mechanics/cage/words.ts` `stepLine`). The paid step has its own sound (`audio/cues.ts`, crowd.wild) and its own beat (`client/beats.tsx`).
- **Weighed by the players.** The cage's value counts a step that is kept or met at its pay, and an open step at half its pay (`stepValue`). The reward-page offer is weighed against the prize money it gives back (`stepHub.leave.worth`). Over 12 dev runs the greedy player fought 76 rooms with a step. It was paid 62 steps, 15 of them taken on the reward page out of 21 offered. The probe is in the seat's scratch.
- **The tip in core.** A tip deals the Fight onto its stop before he enters it. Core's `travel` now keeps a fight already dealt onto a stop, and `mapView` names a stop ahead whose fight is dealt (`yard/packages/core/src/run/map.ts`). Nothing else in core writes `map.dealt`, so for every other game this is no change.
- **The parity line.** The "Event (? room)" line no longer waits on A1-optional-steps (`client/parity.ts`).

### A defect found on the way

The examples run by `pnpm game` showed the Tenant's "Stay for tea" (shut the moth in without it once getting out of the cage) paid in `tenant-burst`, where the moth bursts out and is shut the next turn. The cause: the clean judge read the cage's Cornered counts, which a door clears for a thing it shuts and Uncorner lowers. The fix is a count of its own: `CageState.escaped` counts the things out in every burst, nothing lowers it, and the clean judge reads it (`mechanics/cage/rules.ts` `burst`).

### Examples brought up to date

The Tenant's examples now show its bonus where the moth never gets out: `past-nerve`, `panic-duck`, `hold-door`, and `dare-owed-lands`'s last check. `hold-door` starts at 60 health, so that the bonus's heal does not hide the door's price: 60, less 4, and 7 back, is 63. The ends test in `client/test/engine.test.tsx` counts the bonus's heal apart from what the press cost.

## Verification

- `tsc` is green for the game, core, the audio tables, the client's sources and its tests.
- `games/beast/test/steps.test.ts`: 15 green. The examples and the steps together: 73 green.
- The client suite: 30 files, 450 tests, all green inside `pnpm game`.
- `pnpm game --game beast`, after every fix: 41 of 42 steps green. The one red step is `games/beast/audio/audio.test.ts:209`, the graphics lane's test (ask A4-audio-bosses), as at the integrator's run. Every other failure was a timeout under load and passed when run again alone. The first run, before the examples were fixed, found the five examples and the defect above.
- Whole runs, 40 dev seeds each, all ended and none capped:

| Player | Setting | Won | Ended in Act 1 / 2 / 3 | The integrator's |
|---|---|---|---|---|
| random | Regular | 0 of 40 | 40 / 0 / 0 | 40 / 0 / 0 |
| random | Hard | 0 of 40 | 40 / 0 / 0 | 40 / 0 / 0 |
| greedy | Regular | 0 of 40 | 3 / 33 / 4 | 10 / 24 / 6 |
| greedy | Hard | 0 of 40 | 15 / 25 / 0 | 23 / 17 / 0 |

### The gate

`pnpm yard stage gate A4 --game beast` (its verdicts moved to the seat's scratch, out of the lane):

- Every gate check that reads passes: content.act-seams, content.board-ways, content.map-made, content.owner-numbers, engine.player-text-words, fights.boss-acts, fights.harder-pays, story.dates-agree, story.no-text-says-no-effect, story.pieces-read-as-intended, story.spine-must.
- `fights.every-fight-ends` (gate) reads nothing, as at the integrator's gate: its reading is made by the stage end's measures job, and `stage gate` makes no measure in line.
- `story.optional-step-pays` (advisory) passes on the 31 steps.
- `story.seams` (advisory) fails as at the integrator's gate (ask A4-seams-safe). `words.cold-read-list` (advisory) reads nothing: no frame facts where it ran (ask A4-gate-browser).
- `content.boss-threatens` (band) reads nothing, as before. `content.core-share` (band) fails as before: one trophy acts on "used up".
- `content.counts-explained` (band) now fails, and it passed at the integrator's gate. Its faults are four. Hype "shows nothing": it was read again with Surprise!, Put Up Bars and Duck as its payers, in place of Unboxing, Crowd Barrier and The Big Reveal. On Camera and Used up "say otherwise". The cause is in the share reading (`yard/packages/sim/src/share.ts`), which picks those decks. It probes each card in a state from the plain player's runs, with the trophies that run held. Running Commentary, a boss trophy, reads Hype on every card that frightens: in a probe state holding it, Surprise! played with Hype at 3 frightened 2 more than with Hype at 0. So in such a state, every card reads as converting Hype. With the steps, the plain player's runs go further: greedy ended in Act 1 in 3 runs of 40, against 10. Its probe states now hold Running Commentary, so 104 card kinds read as converting Hype, where 5 did. With every step taken off the cases, the same probe gives 5 again (the probe is in the seat's scratch). The fault is the reading's: a trophy's conversion is credited to each card. It is left to the band round, with its band (Open).

## LN319 and LN325, read against the stage's result

- The steps judged in the fight (first, last, clean, one-cell) are given, not offered. A met step pays as the fight is won, with no button to accept it. What the player decides is how to fight for it (LN319). What stands in front of it is the fight played a harder way (LN325).
- A step paid in place of the room's prize money is one of two the player picks between on the reward page (LN325). It is not always taken: the prize money buys cards and trophies at Nan's hatch. The greedy player left 6 of 21 (LN319).
- The bosses' trophies: three to pick from, or leave (LN325).
- The seam's heal is given, not offered (LN319).
- A Hard room walked past puts its thing in the gate's line. It is a cost given, not a choice put (LN319).
- A step's extra card is one more card pick, with its skip, as every card pick is.

## Asks

- A1-optional-steps: built here. The ask was declined to this stage before this seat, and `yard ask` takes no answer for a declined ask.
- T5-walked-hard and T5-gus-early were closed before this seat. T5-block-job was declined to this stage and done by the integrator.
- No new ask is filed.

## Decisions

- The pay is a draft: a tenth of his health healed (7) and half a common card's price in prize money (5), from the owner's "a little" (B5.14-optional-list). To overrule, change `STEP_HEAL_SHARE` and `STEP_GOLD_OF_COMMON` in `mechanics/cage/steps.ts`.
- "First" is read strictly: the first door must shut on that kind alone. The acts' words say "before either moth" and "before the guard", which a door shutting on both at once does not meet. The other way is that the first door holds that kind. To overrule, change the `first` case of `stepNow`.
- A tip names the nearest Fight ahead that the plan does not name yet. Synthesis 12's Act 3 variant, naming who waits at the gate, is not built: the gate's line is already shown in the fight, and the plan shows the gate. With no Fight left ahead, the tip pays a card and says so before it is taken. To overrule, change `stopToTell`.
- A step in place of the prize money is offered after the fight, on the reward page, and taking it gives back what the room paid. The other way is to choose before the fight, which asks the player to price a fight he has not seen. To overrule, change `stepHub` and `closeStep`.
- The tip is built in core as a fight dealt onto a stop ahead. The other way was a mark of the cage's own on the plan, which would say the room's name with no fight behind it. To overrule, drop the two lines in `run/map.ts` and have `tell` set a mark.
- The page and the text game call a step a "Bonus". "Optional step" is the workshop's word (WORDS.md). To overrule, change `stepLine` and the two client parts.
- The clean judge reads a new count, `CageState.escaped`, and not Cornered (see the defect above).
- `hold-door`, an example of the rules, now starts at 60 health and ends at 63, so its health check still shows the door's price under the bonus's heal. The other way was to move it to a room with no step, which changes the room its other numbers come from. To overrule, set its `hp` back and check 70.
- The chip uses the dress's thumbs-up glyph ("liked"), named Bonus, and no new glyph. To overrule, add a glyph to `client/shape.tsx` `GLYPHS` and `client/glyphs.tsx`.

## Open

- No tested player wins a run. The greedy player won none of its 80 runs here, and the turn-search player none of 16 at the integrator's run, which the Director and the front gate ended. Tuning them is A6's.
- `games/beast/audio/audio.test.ts:209` pins one boss, and the pack now has three. The test is the graphics lane's (ask A4-audio-bosses).
- `content.counts-explained` (band) fails on the share reading, which credits each card with what a held trophy does (Running Commentary on Hype). The probe states the plain player now reaches hold it. The reading is the band's to mend: probe a card's roles with the run's trophies set aside, as the trophies' own roles are read apart.
- `content.core-share` (band) fails as at A3: one trophy acts on "used up", and the band wants three.
- `story.seams` (advisory) reads no safe place from a built game (ask A4-seams-safe).
- `words.cold-read-list` (advisory) reads nothing: the gate made no frame facts where it ran (ask A4-gate-browser).
- `stage checkpoint` leaves a path removed with `git rm` uncommitted (ask A4-checkpoint-removed).

## Left

- Tuning the steps. Over 12 dev runs the greedy player met 47 of the 55 judged steps it fought, so most are met without trying. A6 tunes them with the rest.
- The art for the steps: none is needed. The chip uses an existing glyph, and no card, trophy, foe or place was added, so the art handoff is unchanged.
