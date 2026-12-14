# T4 r2 p0 verifier: the cage and the dare, checked

The lane is `yard-trunk-lanes/harness`, branch `yard/beast/T4`, head `6e996a13d`. Paths below are from its root. I
changed nothing in the lane, and its tree is clean. Every break was made on a copy-on-write clone of the lane's `yard/`
and `docs/yard/` in my scratch folder (`yard-trunk-lanes/beast/scratch/T4/r2/p0/verifier/root`), then restored. The
clone's `yard/games/beast` equals the lane's at the end.

## Verdict

The build meets the rule text on the 25 promises, on LN248 and on LN249. The gate fails on one check,
`mechanic.contract`, and the cause is the harness's probe, not the game (finding 1).

I made 247 deliberate breaks of the real code, from the synthesis's rules and the owner's rows:

- The beast tests catch 214 of them. These include each break of synthesis 20.3, made in the real code.
- 10 change nothing on this pack or under the decided rules.
- **23 pass every test, the soak and the gate.** They are findings 2 to 13 below.

A read of the text game found three wrong or confusing lines that are not yet asked for (findings 14 to 16).

## Checked

- `pnpm yard check --stage T4 --game beast` at `6e996a13d` (verdicts in my scratch folder, `base/runs/beast/verdicts/T4.json`):
  `content.board-ways` 316, `content.map-made` 500, `engine.promise-examples` 25, `mechanic.scales` 53 and
  `mechanic.scales-said` 53 pass. `content.card-words` (band) passes at 108 faces. The advisories pass.
  `mechanic.contract` fails: "a cleared room was held open 4 times". With the dare's `cleared` say taken out, every
  check passes.
- `vitest --project game games/beast/test`: 19 files, 414 passed, 2 expected fail. `game.soak.test.ts`: 6 passed.
  `tsc -p games/beast --noEmit`: clean.
- The 53 card kinds against section 4's table: every number, Loud, used-up mark and kept mark match. Their words at both
  tiers say what their operations do. Each scaler names its count, and no adder names one.
- The eight things against 16.1 (nerve, push, class, hits, the guard's cut, the Counting Man's count): all equal.
- The seven forks against section 17: the same ids, 18 arms, each fork with a measure, a direction and a player. None
  reads win rate alone.
- `synthesis.md`: unit 10 added "As built (T4)" notes and changed sentences the build made untrue. I read every removed
  line that holds a number: none moves a number of a card, a thing or a rule.
- `page.look-alike` cannot read a card's fate on this game (ask `T4-look-alike-fate`). So I read every pair of openings
  by hand. Pairs that open alike (Selfie and Creepy Mask; Duck and Lean on It; I Bet I Can and Double Dare) stay or leave
  alike. No pair differs in fate.
- LN248 on the real pair, not a stub (`scripts/g3.ts`). Two guards are in the cage on 20 bars. He plays Last to Leave
  (bet two), then I Bet I Can (bet three), then Slam the Door, which clears the room in the middle of the turn. The fight
  is won. The run gains 14 prize money (10 for the met dare, 4 for the cell of two) and owes a forfeit of 10. The
  outcome is the same with the dare's `cleared` say taken out (`scripts/g3-unsaid.ts`).
- The text game, a session on dev seed 1000024 (`sess1/`): Two Guards, a held door on the last thing, the reward,
  Nan's three things and the map.
- The tag `beast-v0.5` exists (LN186), the pen is gone (LN187), and `bible/story.ts` is unchanged since T3 (LN192).

The breaks, their results and the tests that caught each are in my scratch folder: `muts1.tsv` to `muts4.tsv`, made by
`bin/muts1.py` to `bin/muts4.py` and run by `bin/mutate.py`. For each break that survived the fast tests, the runner
also ran the soak, the gate, and the gate with the dare's say taken out.

## Findings for the fixer, worst first

1. **The gate fails on the harness's probe, and the stage can pass it without that fix** (ask `T4-cleared-stays`).
   - `contract.check.ts` `clearedFault` fells a room by setting each health to 0 and settling. Core's `settle` removes no
     one under `atZero: "stays"` (`engine/encounter.ts`), so on this game the room never clears. That holds for any
     module that states `cleared`.
   - The probe returns at its first fault. So on the shipped pack, at the gate, none of its walks runs, and neither does
     `search.one-order`. Only `game.test.ts`'s check on the pack with the say taken out reads them.
   - The dare's say brings no one in, so it can never hold a room open in play. It changes no outcome. My G3 run gives
     the same pay and the same debt without it. Unit 6 says so too, and `dare.test.ts` holds promise 19 with the say taken
     out. Breaking either path alone (breaks `d-say-noop`, `d-close-nosettle`) is caught only by the test that holds
     that path; breaking both (break `d-g3-unheard`) fails promise 19's fights. So either path alone keeps promise 19.
   - So the stage has two ways to pass its gate. It can wait for the harness to answer the ask. Or it can delete one
     line (`cleared:` in `mechanics/dare/index.ts`), so that `run.close` judges the same dares, as the fight closes. The
     integrator kept the say on LN248's words, "before the fight closes".
2. **A burst made in the port passes every test** (20.3: "a burst that leaves things at their nerve, so they run
   straight back in (v0.5's soft lock)"; LN152 to LN156).
   - Make `cagePort`'s `restoreNerve` do nothing (break `p-restore-none`): the tests, the soak and the gate all pass.
   - In play the burst then leaves the owner's moth at 0 of 8, and one quiet Put Up Bars sends it straight back in
     (`scripts/burst.ts`). As built, it stands at 4 of 8.
   - Promise 7 and promise 24 are proved on the fake room only. No test through the engine reads a thing's nerve after a
     burst.
3. **A boss's `call` brings a listed thing twice** (13.1: "each at most once a fight").
   - `call` in `cage/index.ts` refuses a call once the number of arrivals reaches the list's length. It does not refuse
     a call of an index that has already come. My probe on the cage fixture, with a call list of a moth and then a
     guard, has the boss call index 0 twice: the moth comes in twice, and the guard never comes.
   - Removing the guard (break `i-call-twice`) passes every test. The turn an arrival is noted (break
     `i-call-arrived-early`, which makes a thing just in count a move it did not have) is untested through the engine
     too.
   - This is latent: no thing of the pack calls. A4's bosses will.
4. **Fright's source is untested** (LN115, LN36).
   - Drop the card from `loseNerve`'s `loseHp` (break `p-nerve-nosource`): every test and the gate pass.
   - LN115 asks for the card as the source so that the strength measure and the balance page credit its work. The text
     game shows the source today ("loses 5 nerve to Surprise!"), but nothing holds it there.
5. **Previously On through the engine is untested** (L26, "promoting stacking of deck manipulation").
   - Make the port's `draw` return 0 (break `p-draw-zero`): every test passes, and Previously On then reads no cards
     drawn.
   - The rules tests prove the count on the fake room. `cards.test.ts` plays Previously On with nothing drawn before
     it.
6. **Two fork arms can do nothing through the port, and no test sees it.**
   - With the port reading a thing's push without `pushBps` (break `p-push-nobps`), fork `push`'s second arm plays the
     first.
   - With the port's `count` adding 1 whatever it is given (break `p-count-one`), Act 2's boss counts by 1 where 12.5
     says 2. That changes fork `gate`'s population. Fork `left`'s bite is lost the same way.
   - `forks.test.ts` holds that each arm sets its path, not that the module reads it. T5 would measure arms that do not
     differ.
7. **The block's earlier cells are untested.** The test "a won fight's cells join the block after the run's earlier
   cells" plays one fight, with no earlier cells. Replace the block with the last fight's cells (break `i-block-replace`)
   and every test passes. The run line ("cells 2, each of one") would then count one fight.
8. **A carried dare's place is untested** (13.2: "a dare carried into a later turn reads from that turn's first mark").
   Keep `from` at the turn start (break `d-from-kept`) and every test passes. A dare taken after a door in the middle of
   a turn, and carried over an empty-cage turn end, would then miss the next turn's first door.
9. **No test or walk lands a forfeit while bars stand** (promise 21). The real dare taking one bar as it bills, only
   when one stands (break `d-bill-bar`), passes every test and both gates. `pair.test.ts`'s planted copy takes a bar
   every turn, to -1, so the engine's L62 comparison catches that one. Forfeits land after a burst or a door, when the
   bars are 0.
10. **Three card words are untested in a corner.**
    - Everybody Back In frightening things in the cage too (break `r-echo-cage`). Its words say "every loose thing".
    - A Hundred Days picking the hardest pusher by push alone, panic left out (break `r-lock-nopanic`). By 2.4, a
      thing pushes with its push and its panic.
    - Double Take doubling Fright without panic (break `r-doubletake-nerve`). It differs only once Megaphone or fork
      `hype-rule` has taken the target past its nerve.
11. **Rounding is untested, and Cornered's differs from `sim.py`.**
    - Cornered rounds a half up: a Cornered 9 hits 14. `sim.py` truncates (`int`) to 13. Rounding down passes every
      test (break `r-corner-ceil-floor`).
    - Peer Pressure's half-up rounding also passes when changed (break `r-push-floor`).
    - The architect's rule was to follow `sim.py` where the words leave a case open.
12. **Numbers that feed only the record or the leaf are untested.**
    - A guard's cut taking the bars below 0 (break `i-cut-negative`).
    - The Rest's heal at a half (break `e-rest-heal`; 16.1 says three tenths).
    - A cell's row off by one (break `p-row-off`).
    - In `value`: the cage's shut term (break `v-cage-cheap`), a hit's times (break `p-hit-times-one`), and a prized
      thing's hit (break `p-hit-hesitate`).
13. **`counts.test.ts` holds a count's claims to play in one direction only** (LN232). Drop the turn from the bars'
    lowerers (break `co-bars-says-up`) and every test passes. So does claiming that the turn lowers Hype (break
    `co-hype-turn`), which is false. T5's `content.counts-explained` reads these claims.
14. **The Two Guards' close says "That's two guards in one cell"** after the two were shut in two cells of one (session
    `sess1`, a held door on the second; the run line says "cells 2, each of one"). The line is the story's
    (`bible/story.ts`) and reads as a fact of play, which the cage now often makes false. It is for the story or words
    lane, through an ask.
15. **Nan's three things are offered before her scene says "Take one."** The text game shows the offer under
    "Nan has kept these for sixty years. Take one:" after the first fight's reward, and the next day's scene then says
    "I've kept these for sixty years. Take one." This comes from where core places `firstChoice`, so it is an ask to
    the harness.
16. **While the hold is offered, "Incoming" counts the burst.** With a guard 1 short, the screen reads "Incoming: 15"
    and "intends Baton 9 (counts its Cornered +3 by then)". The control offers "hold the door (take 2)", which would
    cage it, and then nothing comes in. The chassis forecasts the default payload alone. This is the harness's line
    (LN24: the frame never costs the fight its reading).

## Breaks that change nothing here

These change nothing on this pack or under the decided rules:

- `r-held-keeps-bars`: a held door is short, so the bars left are 0 either way.
- `i-opening-loud-ok`: the pack has no loud Block card.
- `i-opening-first`: the pile below the first hand is the same.
- `p-cage-one-by-one`: no case has waves.
- `p-star-twice`: Starstruck's cap is 1.
- `p-hit-smallest`: each move holds one attack.
- `d-forgive-clear` and `d-clear-forgives`: a room clears only through a door, whose mark comes after every bet.
- `mp-beforelast-off`: core makes the row before the last a Rest row by default.
- `mp-counts-ways1`: the maps on the seeds read still meet two ways.

## The owner's rows and the lines carried

| Row | Met | How I checked |
|---|---|---|
| L9 | yes | Four growth systems in `plan.growth`. Cut to two (break `pl-growth-two`), `mechanic.contract` fails. |
| L17 | yes | The plan, forks and contract went in the architect's checkpoint `e41fc52ed`, before any unit's. |
| L62 | yes, see 9 | The dare writes only its own state. Its forfeit lands at the next turn's start, or at the next fight's first turn. It takes no cell. Breaks `d-writes-cage` and `d-pay-bar` are caught. `d-bill-bar` is not (finding 9). |
| B5.24-routes | yes, for T4 | Two routes in `plan.archetypes`, each scaler stating its count. Check the Locks has no top, which the words unit chose because its words name none and B5.24 says never a cap (`sim.py` stopped at 3). T5 reads it. |
| B5.27-map-made | yes | `content.map-made` passes 500 maps. Breaks `mp-hard-row3`, `mp-counts-off`, `mp-nottwice-off`, `mp-services-row2`, `mp-hard-weight0` and `mp-stores-off` are caught. |
| B5.24-scales-said | yes | `pl-hype-pattern`, `sc-megaphone-unstated`, `sc-prevon-unstated` and `sc-hype-on-adder` are each caught. |
| L52-examples | yes, see 2, 5, 8 | Each of the 25 promises has a running example named by it. Dropping one fails `promises.test.ts`. Some examples miss the real port (findings 2, 5) or a case (finding 8). |
| B5.29-look-alike | yes | No pair opens alike and differs in fate, read by hand (the check is blind here, `T4-look-alike-fate`). |
| B5.21-one-way-board, B5.24-harder-offered | yes | `content.board-ways` passes 316 boards. |
| B5.21-card-words | yes | The band passes. The dare cards are the longest, at 30 to 31 words. |
| L2 | yes | Core as it stands, with HR-A's members. Nothing of the old engine is read. |
| L26 | yes, see 5 | Previously On reads cards drawn this turn, proved on the fake room. |
| P17 | yes | This report ends with done and open, and offers no follow-up. |
| LN12-cage | yes | `atZero: "stays"`, `secondWay: false`. Caging as killed (break `p-cage-killed`) fails promise 1. |
| LN21 | yes | The text game travels the map, and the session reached it. |
| LN154 | yes, see 2 | The soak ends every fight under the loud player and the kept deck. A burst made in the port is not caught (finding 2). |

## What I kept from my last result, and why

My base is round 1's verifier report. I kept its method, because it found what tests that pass miss:
- breaks made in the real code on a copy-on-write clone, never in the lane;
- each break run through the beast tests, then the soak and the gate;
- every survivor reported, with its break id.

I added the gate with the dare's say taken out, so that each survivor is read by the probe's walks too.

None of round 1's thirteen findings carries over, because each was about the pen, which is gone (LN187). Three now
read as follows:
- Round 1's finding 7 (no test burst a thing with large panic) has its like in finding 2.
- Its finding 12 (the dare stated no `scales`) is met: the dare states `scales: () => []`.
- Its finding 13 (a stale encounter count) is met: `plan.counts.encounters` is 25, the pack's.

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN256 (109 rows). No row came while I worked. The result lists
each row. In short:

| Rows | | How, or why not |
|---|---|---|
| LN14, LN36, LN38, LN115, LN229, LN232, LN246, LN248, LN249 | taken | T4's rows. Each was checked against the build and broken where it can be (findings 4, 13; the G3 run) |
| LN7, LN10, LN12, LN13, LN21, LN24, LN33, LN39, LN119, LN124, LN125, LN161 | taken | Checked as built: the hundred and its dated comment, names, caging, routes, the map, the control's words, the call told once, the Rest room as `either`, the words |
| LN152 to LN156 | taken | Promise 24 and the soak. The burst through the port is untested (finding 2) |
| LN170 to LN184, LN186, LN187 | taken | The send-back: the tally and the pot are gone, nothing waits in the cage, the counts are declared, and the pen is deleted and kept under its tag |
| LN192, LN194, LN195, LN199 | taken | The story is unchanged, and a beaten thing goes into a cage |
| The rest | not mine | Other stages' (T1, T2, T5, T6, T7, A1 to A4, G4, G5, W1, the harness), or rounds of v0.5's pen |

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Made the breaks on a copy-on-write clone in my scratch folder | Edit the lane and revert each time | The brief: write only the report and notes. The clone runs the same tests and gate. | none needed |
| Counted ten survivors as changing nothing | Report them as findings | Each one's reason, above | Add a test for each |
| Gave the say's alternative to the fixer as evidence, without choosing for it | Call the say a defect | LN248's words ("before the fight closes") against an identical outcome and a green gate | The fixer's choice |
| Filed no ask; findings 14 to 16 name their owners | File them myself | The brief: I fix nothing; the fixer files what it takes | File them |
| Did not run `pnpm game --game beast` or the forks job | Run them | The brief: only an integrator runs the whole-game loop; the forks are T5's | Run them at the next join |

## Done

- Read the brief, `worker.md`, the late notes, the synthesis (sections 1 to 13, 17, 20 and 21), the architect's,
  units' and integrator's reports, and every module, content and plan file against them.
- Ran the gate (and again with the dare's say out), the beast tests, the soak and `tsc`.
- Made 247 breaks of the real code. 214 are caught, 10 change nothing, and 23 survive.
- Played the text game, and ran LN248 and the burst on the real pack.

## Open, worst first

1. The gate fails on `mechanic.contract` (finding 1). It waits on `T4-cleared-stays`, or on the one-line choice.
2. A burst made in the port is untested (finding 2).
3. A boss's call can bring one listed thing twice (finding 3).
4. Fright's source is untested (finding 4).
5. Previously On through the engine is untested (finding 5).
6. Two fork arms can do nothing through the port unseen (finding 6).
7. The block's earlier cells are untested (finding 7).
8. A carried dare's place is untested (finding 8).
9. No forfeit lands while bars stand (finding 9).
10. Three card words are untested in a corner (finding 10).
11. Rounding is untested, and Cornered's differs from `sim.py` (finding 11).
12. Numbers that feed only the record or the leaf are untested (finding 12).
13. A count's claims are held in one direction only (finding 13).
14. The Two Guards' close line (finding 14).
15. Nan's offer before her line (finding 15).
16. "Incoming" counts the burst while the hold is offered (finding 16).
