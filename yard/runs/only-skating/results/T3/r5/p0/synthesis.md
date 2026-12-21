# T3 round 5, synthesis: report

The mechanic, decided, is `docs/yard/only-skating/mechanic/synthesis.md` in the gameplay lane (19 sections; it
replaces round 2's page at that path). Notes: `run/notes/T3-r5p0-synthesis.md`. No code changed. Five asks filed.

## What it is

One mechanic in the frame LN636 sets, which all five drafts kept: what the two attempts share is built once, each
attempt's own rules sit behind one switch (`bargain`: `session` or `codex`), and the six questions of
`attempts/SIDE-BY-SIDE.md` section 5 stay the owner's. The page decides everything outside the switch:

- **The turn.** Tricks go into one line; she lands it or rides on. Riding never loses the line (LN501, in both arms).
  Every turn she does not land, they close in for 2, 4, 8, 16, counted from her last landing, and the bar decays.
- **Spin multiplies trick points only.** A plain card's points add after (LN297, LN512).
- **A god trick for every kind** (LN521). The 720 at four spins, as the owner gave it. The other three cover a ride
  while their kind leads the line: Last Rail keeps her Block, Dead Hang holds the closing-in hit until she comes down
  (a landing that ends the fight pays none of it), Four Under stops anything coming off the bar.
- **The signature line** (LN510): four or more of one kind and no other kind above two lands a fifth harder for each
  other kind.
- **The feats by act** as given (LN611, LN615), one function for the counter and the settlement, and the seen rule in
  Act 1 (LN569 built as given).
- **The gods.** Offers of two at the stash, each Rest and the pump room; any god in any act; a Bailiff collects in his
  god's coin and never takes a symbol off the line (L62's own words).
- **Act 4** as the story has it, with the rails' Bailiffs on Velvet's account and her own debts' as the arm says.
- **The plan** for `bible/plan.ts`: 53 promises (42 shared, 6 for the session arm, 5 for the codex arm), four forks,
  five growth systems, six routes, eleven counts with their sentences and claims, six core mechanics.

## The gate, part by part (judged by hand; `yard/harness/graph.ts`, T3)

- **The module's contract fits.** Page section 9: `line` (defining, `secondWay: false`) and `debt` (risk), each
  module's state and the members it uses, as built in `yard/packages/core/src/mechanic.ts`. The four statements the
  buildable judge found that do not fit the engine are mended: the buttons' prices come from `observe` on
  `forecastTurn` and not from `endTurn.forecast`; no card verb is used for most health; the ride is settled across
  `turnEnd`, `afterHit` and the next `turnStart`; `progress` is the most health taken off the case's own foes. What
  core lacks is listed with its ask (9.3): a verb for most health, a fourth act, the codex arm's Bailiff line, a Rest's
  service spent by a hub act, a reward's first card by kind.
- **Three or more growth systems (L9).** Page section 5.1: five (the deck, fixes, board parts, blessings, the road),
  each with how it is reached; 5.2: six routes, each with its scaler, the count it reads, what she arranges, where it
  breaks the game a little and its late decision.
- **The risk module writes none of the defining module's state (L62).** Page 9.3: `debt` names nothing of `line` in
  its `writes`; a Bailiff's manner is chassis only or a flag `line` reads in its own `afterHit`; feats are public
  events `debt` hears; blessings that change the line are read by `line`. By L62's own words no debt takes a symbol or
  a point off the line: the Kick's Bailiff takes the flips' saving for a turn instead.

## What the probes read (page section 13)

Draft-1's throwaway simulation, patched with a switch for each rule decided here: 214 cells, 64,200 whole runs, 150
dev and 150 confirm seeds a cell, paired by seed, under the worker lock. The patch and every run's row are in this
seat's scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r5 --part p0 --seat synthesis`).

| Reading (points of whole runs, ±95%) | `session` | `codex` |
|---|---|---|
| Base, takes nothing | 51.0% | 45.7% |
| Greedy player; never rides | -22.3; -28.0 | -45.3; -45.7 |
| Judges each offer; takes every offer | +4.0 ±2.7; -51.0 | +7.3 ±4.9; -45.7 |
| God tricks by lead, on a strict one-kind deck; on an even mix | +5.7 ±3.5; +0.7 ±1.3 | +2.0 ±2.9; +2.0 ±1.6 |
| Dead Hang held, against skipped | -0.3 ±1.1 | -0.7 ±1.3 |
| The 720 inside the lead rule | -5.3 ±3.0 | 0.0 |
| Spin on trick points, drafted decks | -1.3 ±2.1 | 0.0 ±1.6 |
| The signature line; its cap of two against three | +2.0 ±3.3; no difference | +8.3 ±4.0; no difference |
| The staller | -17.0 ±4.4 | 0.0 |

- **The 540 alone** (the starter, the card, nothing after) beats Lord Alabaster in 41.3% of runs with spin on every
  point and in none with spin on trick points, at a level where the starter alone never does (LN512).
- **Two theories of the judges did not hold.** Spin on plain points is not why the session arm's deck choice is flat
  (-1.3 points), and the 720 inside the lead rule does not pick out the even mix (it costs every deck 5 points). So
  the first is taken for LN512 alone and the second is not taken.
- **The session arm's even mix** (79.0% against 51.0% for one kind and a second) is a product of the simulation's
  level: soft acts and one very large last boss. With the danger moved into the acts and foes' hits at 1.3, one kind
  and a second leads (33.0 against 24.0). T5 levels each act on the reference player first.
- **The codex arm meets LN510 in shape:** one kind with its two-kind tricks 64.0%, a strict one-kind deck 43.3%, an
  even mix 3.7%.

## What was taken from each draft, and dropped (page section 14)

- **draft-1:** the base (the shared core's text, the contract, the commitments with a way to overrule each, the
  parties, the economy, the simulation). Dropped: its one-shot deeds (kept as a fork's arm), the Kick's knock (L62).
- **draft-2:** the lead rule, the signature line's shape, the seen rule, the scalers that feed themselves and their
  mend, the Lantern Men. Dropped: the session arm's lost line, god tricks with no bill, the 720 inside the lead rule.
- **draft-3:** the closing-in hit counted from her last landing, the 720 outside the lead rule, hit flags and the
  `skate` payload, the rails' Bailiffs. Dropped: Dead Hang that skips the hit, "LN569: not built".
- **draft-4:** a part that removes a constraint is priced on the mechanic; each blessing forced alone as T5's measure;
  "Act 1 is over in a turn". Dropped: the level set on the greedy player, the flat tenth, `loseForRun` for health.
- **draft-codex:** one function for the counter and the settlement, receipts that survive a save, the soft-lock
  plants and the owner's fixtures as T4's examples, the count that is the lesser of Hands and Grip. Dropped: every
  number, Drop out, the mix bonus.

## Where the judges disagreed, and what was decided (page section 15, each with how to overrule)

- **The god tricks' form** (buildable: one-shots; bold: standing with a bill; rows: by lead): by lead, covering the
  ride she takes with four leading. Fork `god-tricks` holds the other two as arms.
- **Dead Hang:** held, the count still doubling (bold's), which closes the ride that never ends that buildable named.
- **The 720 and the lead rule** (bold and rows: inside): outside, as the owner gave it, on the measure above.
- **The signature line's cap** (rows: keep it; bold: drop it): dropped; fork `signature` holds the cap as an arm.
- **The seen rule** (bold: carry it to Act 2; buildable: a rule or nothing): a rule in Act 1, no switch.
- **The Bailiffs' manners** (rows: with the knock; buildable: flags): flags, and the Kick's takes the flips' saving.
- **Ease the debt or raise the gifts** (bold against draft-2's probes): nothing eased; the judge gains at the full
  price in both arms.
- **The base:** draft-1's contract and simulation, draft-2's rules grafted on.

## Carried from the last result, and dropped (page section 17)

The last result is round 2's page, which the trunk holds as built. Carried: the line landed or ridden, the tricks'
names (LN497), the two modules, the offer as a `hub` act with `leave` and Walk on (LN597), the parties' moves that
still read the line, the Forewarned's hidden intent, the zine's page, cans waiting on `T3-cans`, the way the pack
prices the buttons. Dropped, each for an owner's row: the bail (LN500), Hold, Breath, Winded and Ridden (LN353, LN600,
LN619), spin unwinding (LN599), the 720 as the one way out (LN498, LN522), the five gifts (LN585), the Bailiff who
takes the gift (LN566), the debt due only at a bail or a boss (LN561).

## Asks filed

- `T3-most-health` (to harness): a verb of core that takes from her most health; both arms' prices need it.
- `T3-arm-read` (to harness): which arm a check and a census read, and how a promise that holds under one arm is played.
- `T3-rest-service` (to harness): a hub act that spends the Rest's heal or fix (the codex arm).
- `T3-reward-first` (to harness): a reward's first card drawn from a kind she picked (the codex arm).
- `T3-page-adds` (to graphics): the story's page lines for two more hard fights and the Lantern Men, and a figure.

Ask `T3-park-bailiffs`, filed by draft-1, is not needed under the decided reading of LN633 (the story's rails'
Bailiffs stand as written); the session can decline it. Asks `T3-judge-line`, `T2-fourth-act`, `T3-hub-at-stop` and
`T3-cans` stay open. No ask to the gameplay lane blocks this stage's end; the open ones (`T7-*`) are code and words
this round did not touch.

## A note for the integrator

Three owner's examples move, each with its cause in the page's table of changes: what spin multiplies (LN605), where
the closing-in count starts (LN619), and the codex arm's halved spin figure (its attempt's own). Their lines in
`run/changes.tsv` (P8) are the integrator's to write, since this seat writes only its report and notes.

## Done, and open

Done: the page, three probe batches and their readings, five asks, this report.

Open, worst first:

1. The session arm's best planned deck is an even mix at the simulation's level (LN510, LN511). The cause tested is
   the level; T5 levels each act on the reference player and reads it again.
2. In the session arm only spin stacks damage (LN568, LN576): question 6, the owner's.
3. No player reaches the secret ending in either arm (LN621, LN625); T5 needs a placed player and a planner (LN626).
4. Flip is the weakest kind in both arms on this pool (LN568); A3's pool.
5. The gifts are not level, and the two parts the owner named do not read strong (LN573, LN603).
6. Unread: a fix against a new card (LN530), the feat's damage beside the strongest other landing (LN574), the seen
   rule in play.
7. The session arm's first four turns of a wait cost little behind Block; it is the first band to read at T5.
8. Core lacks a verb for most health, a fourth act and three things of the codex arm (asks above); how a check reads
   an arm is asked.
9. The Lantern Men and two more hard fights wait on the story's page.
10. Every number is a throwaway's; the built game sets each arm's foes again.
