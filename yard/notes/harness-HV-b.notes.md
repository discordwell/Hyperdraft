# Harness HV-b: notes (builder B, content and rules)

Goal: the checks the owner's play of the third game asked for (counts explained, no two counts for one job, a core
mechanic's share of the pool, no safe place to wait), the soft-lock finder, and builder B's asks of the HV plan.

## Log

- 2026-12-12: started. Read worker.md, poteto SKILL, harness-HU.md, harness-HU-check.md, the HV plan.
- Read: BRIEF 5.30 to 5.35, reference-mechanic-share.md whole, beast research section 10, the ledger rows I own,
  DESIGN 3.2 to 3.5 (no check reads a label its author typed; a loose row never holds a gate; a band needs a target of
  owner, matched reference or control).
- Scratch: beast-v0.5 copied from the tag to yard-hv-scratch/b/y/games/beast-v05 (client, art, readers and tests left
  out; game.json id beast-v05, no screens path), packages and node_modules symlinked to this worktree; this worktree's
  yard/games/beast-v05 is a symlink to it (never committed). It loads against today's core: 33 cards, modules pen, dare.

## The data shape (named before any code)

A count is a number a module keeps on a fight's screen. The module declares each in `Mechanic.counts` (core
mechanic.ts):

    CountDef = {
      id, name,                 // its id, and the word the screen says it by
      on: "fight" | "foe",      // one number, or one on each foe
      read(es, s)               // its value now (a number, or each foe's by uid)
      set(es, s, n, foe?)       // sets it, as a card or rule would
      says: string              // the one sentence a player would say of it, in the game's words
      claims: { raisedBy: ("card" | "turn")[], does: { kind, when }[] }   // what the sentence claims, in engine terms
      mechanic?: string         // the core mechanic it belongs to (the plan names the core ones)
    }

Where the engine tells by itself (sim counts.ts, a reading made by playing):
- what raises it: its value before and after each step; a rise in a card's play is a card's (which card), a rise in the
  turn's end (the payload's rule, the foes' turn, the next turn's start) is the turn's;
- what it does: taken away (set to 0) on a copy of the fight, the same actions played on to the next turn's start, and
  the two continuations compared on what the engine itself counts: a foe out of the fight (killed, fled, caged), a foe's
  move not made, the hero's health, a foe's health, the hand (cards, energy), another count, the fight's end. Each move
  has a kind, a target (each foe it moves, the hero, the fight) and a gate (the block of the turn where it first shows: a
  card's play, the turn's end, the foes' turn, the next turn's start);
- the same job: two counts whose moves are the same kind on the same target at the same gate, and where raising the one
  gives back what taking the other away took (it stands in for it). Complements (both needed, as bars and Fright) never
  stand in for each other: raising one does not undo taking the other away.
- the claims are held against that: a source claimed and never seen, or seen and not claimed; a job claimed and never
  shown, contradict the sentence.
Set aside: reading a count's sentence by a model reader (LN172 asks the first-timer to explain each count; that is a
reader seat, builder A's); a count the module shows and does not declare (the observe JSON is a projection, so a number
in it cannot be set; the check lists the module's view numbers no declared count matches, where they can be matched).

Share (LN177): each card's role on each core mechanic's counts from probes on the engine, not from labels: makes (its
play raises the count), pays (its play does something else when the count is taken away first), both, converts (pays one
count and makes another), multiplies (raises it by an amount that grows with it), cashes in (pays it and moves a foe out
or the objective). Strict = makes, pays, both (the research's). Wide adds the leans and bears a game states in its plan
(typed, so the wide floor is listed, never failed). Trophies (relics): the same with the relic held and not.

Waiting (LN180): the waiter plays the plain player's turns but never a play or a turn's end that moves a foe out, lowers
a foe's health or advances the module's objective, for N turns, then plays as the plain player. Read per fight tier
against the plain player from the same fight starts.
- Built so far (uncommitted at this line): core `Mechanic.counts` and `CountDef` (mechanic.ts); sim first-timer.ts (bot
  kind `first`, kept out of SKILLS so the trace does not move), counts.ts (the reading), wait.ts (the waiter).
- First readings on beast-v05 (scratch, counts declared in the copy from research D4v):
  - counts, greedy, 10 Hard runs, 67 fights, 3.4 s: bars and Fright move foes out and stop them at the turn's end; each
    stands in for the other in 0 or 1 of over 100 steps (complements, as designed). Days stood in 28 fights, reached at
    most 35, moved nothing in 310 steps: what the owner said. Pot and Hype barely stood: greedy's run policy takes
    their cards almost never, so the reading must add each count's makers to the deck (from the share probes).
  - first-timer: 4 runs, every one lost in its first fight, the pen bursting from turn 1 (the owner's soft lock).
  - wait, greedy plain with a T2 waiter (best plan that ends nothing), 3 turns, 6 runs: normal fights cost the waiter
    6.0 more health (±2.0); elites -3.0 (±2.0, 2 fights); the boss row read 0.0 for both: a defect of mine (a won run's
    last fight read as all health lost), mended.
- Checks written: content.counts-explained (band, LN172, target counts.explained, control), content.count-twice (band,
  LN174, counts.one-job, control), content.core-share (band, LN177, share.strict and three more, reference-matched),
  fights.safe-wait (band, LN180, wait.cost, control). Plants: content.count-idle, content.count-twice,
  content.share-thin (on the watch fixture, plants/content/counts-base.ts), fights.wait-free (Hide, 99 Block).
  On the fixture each plant fails its own check and passes the others; the fixture passes all three content checks.
- safe-wait on the scaffold's pack as it is: fails every tier (its dummy hits 6 and 3 and never grows; Guards cover
  it): the scaffold's own fight has a safe place to wait. Not a defect to mend here: T4 replaces the pack and the check
  gates from T5. The fixture `growing` (plants/fights/wait-base.ts) hits 6 more each turn; at 20 runs its normal tier
  reads 11.5 (±10.9) over 4 turns, undecided (one waiter loss counts a whole bar more). Hide fails every tier at 0.0.
- Two defects of my own found by the fixture and mended before any reading: a fight the plain player lost read as
  "waiting costs nothing" (both lose all: now left out, counted apart); a won boss fight ending the run read as lost.

## Theories before the readings on the games (written 2026-12-12, before running)

- beast-v05 (counts declared in the scratch copy from research D4v): (a) fails the days (raised by the turn's rattle,
  stood in many fights, shows nothing: the lock at a hundred is never reached) and probably bursts (seldom met, so
  listed, not failed); passes bars, Fright and Hype (read with its cards in the deck). (b) fails the pot with the bars
  or with Fright (the pot lowers the push and brings a short thing in); I expect the pot's stand-in to be Fright (raise
  the thing's Fright to its nerve and it runs in) more than the bars. Bars and Fright do not stand in for each other.
  (c) passes by share (research 9.1: v0.5 is not under the reference by share) unless the trophy floor bites: the
  probes saw no trophy act on Hype or the pot, so those two fail the trophy floor. (d) fails the elite and boss tiers
  (waiting cost about nothing there at 20 runs), passes normal fights (6.9 over 4 turns).
- four-dollars (Drunk declared on the drink module): (a) Drunk shows what it does (the draw as the next turn starts),
  passes. (b) one count, passes. (c) Drunk is the first game's "Drink" mechanic: the research counts 12 strict of 108
  card kinds and 9 relics; the probes should find about as many makers (the drink cards) and the relics that read it;
  pass. (d) normal and elite pass (21.7 and 29.0 over 4 turns at 4 runs); the boss tier is undecided or fails on 5
  fights.
- delve: its modules declare no count: (a), (b) and (c) fail "declares none" (the game's A3 must declare them); (d)
  reads its fights with no declaration: I expect waiting to cost in every tier (its foes press the wall and its ore
  is dug only by working), but its fights are long and the waiter cannot dig: maybe a pass.
- beast (the trunk's T5 r4 pen, the code before T7's mends): no counts declared: (a) to (c) "declares none"; (d) likely
  fails elites and bosses as v0.5 does.

## Readings and where my theories were wrong (2026-12-12)

- (a) counts-explained, 24 runs (12 greedy, 12 first-timer, dev seeds):
  - beast-v05: fails the days ("stood in 32 fights of 24 runs and showed what it does in 0", 306 steps taken away)
    and Everybody Back In (12 of 45, read with its card in the deck); bars, the pot, Hype, Fright pass; bursts
    seldom met. Theory right on the days; wrong that the chain would pass (it moves Fright only where a thing runs in).
  - four-dollars (Drunk declared): fails, Drunk "stood in 101 fights and showed what it does in 11": a player who stays
    under three drinks never sees a miss. Theory wrong: I expected a pass. Reported, not mended (the first game runs no
    stage, and the first-timer drinks rarely past the free line).
  - beast (trunk, T5 r4 pen) and delve: their modules declare no count: fail "declares none", as expected.
- (b) count-twice: beast-v05 fails the pot ("does the job of bars and Fright: raising both together gives back what
  taking the pot away takes on 38 of 61 steps"). Theory half wrong: I expected one stand-in (Fright or bars); neither
  alone gives it back (Fright 14 of 61, bars 0), only both together: the pot is the bars' job and Fright's in one. My
  first two versions passed it (deltas of a thing's nerve read as a move; a ladder that skipped the exact raise); both
  mended, and Everybody Back In (a maker of Fright) is exempt as Fright's maker. four-dollars passes (one count).
- (c) core-share: beast-v05 fails the days (4 of 32 card kinds, under 5) and the pot (3), and the trophy floor of the
  pot, Hype and Fright; research 9.1 asked the same cards. four-dollars: Drink 10 of 109 strict (research 12), 2
  trophies seen of the research's 9 (the probe sees a trophy only where the replayed fights reach its moment), and
  the together floor fails because only Drink is declared. Theory wrong on the trophies.
- (d) safe-wait: with the mean, beast-v05 passed normal fights (waiter loses 3 fights of 100 the plain player won).
  The middle fight costs 0.0 in every tier: judged on the median now. A plain game's waiter struck as the plain
  player does (lowering a foe's health was allowed): now, where no module states its progress, it is progress.
- Soft lock (item 2): on the owner's build (scratch beast-df8 at 3c759ab2, content hash 667e830b012917bd, the log's),
  the first-time player's first fight is lost in 6 of 8 runs, and from its second turn (hero at 61 to 70 of 70) the
  turn search and one five times as wide lose it while the turn search wins it from its start: soft locks. On v0.5
  (Duck calms, the burst mended) 0 of 8. The owner's log itself is not readable on today's engine: its start state
  differs (a cold-open rule changed since), so the play-on reads 1 of 38 actions; reading a log on its own build is
  HU-NH9b and stays builder A's (run/on-build.ts).
- After the median and the plain game's waiter (no blows held back before): beast-v05 (d) **fails** normal fights,
  middle fight 3.0 over 4 turns (mean 9.5 ±4.3), the waiter's line "end the turn (hold), Lean on It, Surprise!, Duck,
  Put Up Bars"; boss undecided (6 fights the plain player won). The fixture `growing` passes (98.0 in the middle fight);
  Hide fails every tier; the scaffold's own dummy fails (its Guards cover it).
- Asks built after the checks: A3-kept-verdict `985ce2ebc`, narration `e21cb2685`, T7-lost-cells `1ce2555e2` (red
  before, green after), HU-NH9a for the boss reading `6201314e3`, G-probe-held `667ab7575` (the fixture plant is caught
  by the older walks too: the new walk is there for beast's case, a held pen needs bars played first), T4-money-words
  `233c76e6d`, rows B5.19-elite-pay and LN195 to briefs `16358e089`.
- The first game's text digest sample at `233c76e6d`: passes against packages/sim/test/text/digest.txt (2 of 2).
- Scratch links yard/games/beast-v05 and beast-df8 removed from the worktree; the copies stay in yard-hv-scratch/b/y.
