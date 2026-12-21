# T3 round 5, draft-1: report

## What was done

- **The mechanic page:** `docs/yard/only-skating/mechanic/draft-1.md` in the gameplay lane. It replaces round 1's
  draft-1 file at that path.
- **Its shape is LN636's:** what the two attempts share is built once and made complete (section 1); each attempt's own
  rules sit behind one switch, `attempt: "session" | "codex"` (section 2); the six questions of the side by side stay
  open (section 2, with what one engine read for each in 14.7). It builds on both attempts and throws neither away
  (LN627). Where the shared core needed a rule neither gives, or an owner's row decides a reading, it commits to one
  (section 1.12, D1 to D10).
- **One throwaway simulation plays both arms** with one player, one pool, one road and the story's cases on the built
  pack's foes, on 150 dev and 150 confirm seeds a cell: 45 cells, 13,500 runs, plus each route's payer read three
  ways. It is kept in this seat's scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r5 --part p0
  --seat draft-1`).
- No code changed. Two asks filed (below).

## The gate, part by part (judged by hand)

- **The contract fits.** Section 13: the defining module `line` (its fight state, `land:<foe>` and `ride` payloads
  with `endTurn.forecast` pricing both, `turnEnd`, `cardOp`, the line's `enemyOp`s, counts, `value`, `cardText`), and
  the risk module `gods` (run state, `hub` with `leave`, `turnStart`'s Bailiffs in the session arm, `turnEnd(heard)`
  reading the feats, `run.close`). Energy goes through `afterDraw` (LN344). Two things core lacks: the codex arm's
  Bailiff line (ask `T3-judge-line`) and possibly a verb for most health taken (section 4, T4 to check); a fourth act
  is ask `T2-fourth-act`, open.
- **Three or more growth systems.** Section 6.1 names five that multiply (the deck, fixes, the line within a fight,
  board parts, blessings); 6.2 gives six routes, each with its scaler, what the player arranges, and where it breaks
  the game a little.
- **The risk module writes none of the defining module's state.** Section 13: `gods` names nothing of `line` in its
  writes; every line effect of a debt (the Kick's knock, the Catch's grab) is a line operation the line module applies
  to its own state; blessings that touch the line are read by the line from the gods' public run state; the feat is
  read from `heard`.

## What the simulation read (section 14 of the page)

- **Same ground.** Each arm's foe health set by one rule (the base player wins 45 to 50%): base whole runs 45.3%
  [39.7, 51.0] session and 46.3% [40.7, 52.0] codex; beat Lord 81.0% and 87.7%. The true last boss is the wall in both.
- **The players.** The searching player spends its energy (0.02 left a turn, 2.8 cards a turn) and beats the greedy
  player by 26 points (session) and 40 (codex); random play wins nothing.
- **The offer.** Careless taking (blind, all, chase) loses every run in both arms. The judging player takes in 43% and
  62% of runs and gains +2.0 [-6.0, +10.0] (session) and +9.7 [+1.7, +17.6] (codex). The power with no debt is worth
  +5.0 and +11.0. LN324 holds in both; the offer stays a live choice (LN567).
- **Debts before the boss and stalling.** Both arms bring a debt due before the boss by rule (LN561). The staller loses
  12.3 points in the session arm and nothing in the codex arm (no feat counts in an ordinary fight): both close
  LN562 and LN563.
- **The kinds.** Session: spin 95%, grind 53%, Hands 29%, flip 5% (a focus and a splash); an even mix 67%; a random
  draft 78%. Codex: spin 68%, grind 66%, Hands 50%, flip 1%; one kind 59%; an even mix 9%; a random draft 19%.
  LN604 holds in both; LN568 and LN576 are nearer in the codex arm; LN510 and LN511 are met in neither on this pool.
- **Safe play** loses at the end in the codex arm (-16.3) and is not shown to in the session arm (-4.7, inside noise).
- **The shared core's commitments** cost nothing measured: the wipe-out that keeps the line against the session's
  reading +1.0 [-7.0, +9.0]; the Bailiffs' manners +0.4; the Ultimates' deeds +1 to +4 points.
- **The 540** lifts the session arm by 11.7 points from the first fight and carries no run alone in either arm (LN512).
- **The secret ending** was not reached by a placed player in either arm on this pool.

## What was carried from the last result, and what was dropped

The last result is round 2's merged page (`docs/yard/only-skating/mechanic/synthesis.md`). Carried: the parties'
table, refitted to a line that is never lost; the Forewarned's hidden intent and its answer; cans waiting on
`T3-cans`; the map's kinds and spacing; the offer as a `hub` act with `leave`; the two modules and L62's reading; the
bosses' threats. Dropped, each for the owner's row named: the bail (LN500, LN507), Hold and Breath (LN353), the 720
as the one way out (LN498, LN522), the Bailiff who takes the gift (LN566), the five gifts (LN585, LN586), the debt that
came due only at a bail or a boss (LN561).

## Asks filed

- `T3-judge-line` (to harness): no contract member deals a risk module's encounter before the next fight, which the
  codex arm's Bailiff line needs.
- `T3-park-bailiffs` (to graphics): the park's Bailiffs are Scuff's own debts (LN633), so the story's note that stands
  them there on every run changes.

No ask to this lane blocks the stage's end. The open asks to the gameplay lane (`T7-story-ids`, `T7-cold-words`,
`T7-home-order`, `T7-act-seams`, `T7-act3-ending`, `T7-foe-words`, `T7-penance-sum`, `T7-ridden-forecast`,
`T7-part-words`) are code and words this round did not touch.

## Notes for the integrator

- LN605's figure is the session arm's, as given; the codex arm halves it. That move is its attempt's, with its cause
  on the page (section 2); its line in `run/changes.tsv` (P8) is the integrator's to write, since this seat writes only
  its report and notes.

## Done, and open

Done: the page, the simulation and its readings, two asks.

Open, worst first:

1. A focus with a splash is not the best deck in either arm on this pool (LN510, LN511).
2. In the session arm a random draft beats every planned deck, and only spin stacks damage (LN568, LN572, LN576): the
   arm's own rule, question 6.
3. Flip is the weakest kind in both arms on this pool (LN568).
4. The secret ending was reached by no placed player in either arm (LN621, LN625).
5. The codex arm's Bailiff line has no contract member (ask `T3-judge-line`).
6. The park's Bailiffs in the story's words (ask `T3-park-bailiffs`).
7. Not read here: each gift one by one (LN573), a fix against a new card (LN530), the feat against the strongest
   damage (LN574).
8. One health factor an arm makes the session arm's Act 1 nearly free; the build sets each act's foes on the reference
   player.
