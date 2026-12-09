# Harness HG, the independent check

2026-12-09. Branch `yard-hg-a`, checked at `1f1a41923` (the integrator's head; my commits after it are this report and
its notes). I built none of HG and changed no code: every break below ran in a scratch copy and was put back. Running
notes: `hg-check.notes.md`. Scratch, in the session's scratchpad: `slice/` (the lane's committed T7, `8bdc8dd32`, with
`yard-hg-a` merged), `slice2/` (the lane's T7 r2 checkpoint `bee566043`, committed while I worked, with `yard-hg-a`
merged), `base/` (the trunk `7be0fcdf0`, archived), and the tools named below. The two slice worktrees and their
local branches were removed at the end; each is its named commit with `yard-hg-a` merged, and is made again the same
way.

## For the maintainer

**What T7's gate will do when it is next run.**

- **Before HG reaches the trunk.** The lane's T7 r2 gate ran at 19:21 at `bee566043`: every gate passed. The old
  look-fix rule then opened r3 for six items, five of them the harness's asks. T7 cannot end this way: its end runs
  `pnpm gfx --game delve`, which is red on the trunk's code on the ten plants that need a pending choice
  (`T7-plants-no-choice`). So T7 waits on HG.
- **The first gate after HG reaches the trunk will fail on nothing the slice did.** At a gate the lane takes the trunk
  after the round's work, and the screen checks read the facts the round's `pnpm gfx` wrote. HG changes the facts module
  (`loops/facts.ts`, `packages/shell/gfx/facts.ts`), so every screen gate, `screen.truth` with them, reads "examined 0"
  and fails. This already happened once: T7 r1's gate failed every screen gate for this reason when HF reached the trunk
  (finding 1), and r2 was a look-fix round opened on nothing. Unless the harness is mended first, the session should run
  `pnpm gfx --game delve` in the lane after the merge and read the gate again with `--regate T7`.
- **I showed this on the real records**: the r2 slice with HG merged, gated on the lane's own facts as r2 left them,
  fails every screen gate and `screen.truth` with "examined 0" (part 1).
- **After that**, on the r2 slice with HG merged and its records made again (my scratch run, part 1): every gate
  passes, `screen.truth` compares the controls (delve states no figures yet), the band `art.screens` is out (7 of 20),
  and `words.cold-read-list` lists that no reader has read the slice. The stage end's `pnpm gfx` is green, with 24 of 24
  plants. The look-fix rule still opens rounds for items that name their asks in parentheses (finding 5), and the
  band then takes its rounds.

**Asks answered, on the real path.** `T7-client-tests`, `T7-delve-typecheck`, `T7-plants-no-choice`,
`T7-play-off-still`, `T7-play-first-fight`, `T7-play-loses-first`, `T7-stop-play`, `T7-play-chooser`,
`T7-card-name-ink`, `T7-card-name-ink-2`, `T7-unread-chip`, `T5-test-timeout` (the graphics loop's path). Each was
broken or played by me; the table in part 2 has what caught what.

**Answered for any game, but not yet on delve.** `T7-screen-truth`: the check works where a game states its figures;
delve states none, so a dropped status chip or a wrong intent number on delve's fight passes every gate. Delve's own
client tests catch both, and the graphics loop now runs them. `T7-plate-guard`, `T7-template-beats`, `T7-mech-about`,
`T5-forecast-member`: delve's lanes must adopt them (the integrator's list is right).

**Answered by text, accepted on the builders' tests, not broken by me.** `T5-contract-members`, `T5-found-tier`,
`T7-glyph-break`, `T7-settings-tip`, `T7-title-pages`.

**Not answered.**

- Partly: `T5-chassis-text` (the integrator lists what is left).
- Not built, as the integrator says: `T7-card-text-fill`, `T7-keyline-walk`, `T7-drag-resize`.
- Filed after the integrator's list, untouched by HG: `T7-cover-wrapper` (a real harness defect, finding 2),
  `T7-tip-nested`, `T7-intro-keys` (confirmed: `App.tsx onKey` sends Ctrl+Z and game keys under the intro),
  `T7-shell-words`, `T7-off-pace` (asks for the owner's call).
- `T7-play-flash-seed`, filed by r2's fixer, is answered in effect: HG's play spec plays the plan's seeds, not a random
  one, and seeds 15 and 14 passed the motion step here.

**The words check** fails the owner's line in the middle of Act 1 for the right reason, and its answers are a reader's.
But it is inverted on rule 9 (finding 3): it fails period talk in a speaker's mouth and would pass a period name on a
button, which its sample never reads.

**The first game** reads and plays as before: part 5.

## Findings, worst first

1. **A gate reads the facts of a walker the trunk has since replaced, and sends the stage to a fix round** (worst 3;
   harness; not HG's change, but HG sets it off again). `advance.ts gate` commits the round's work, merges the trunk
   into the lane (`trunkAtGate`), then runs the checks. The screen checks read `loops/.cache/<game>/facts/`, written by
   the round's `pnpm gfx` before the merge; when the merge changed the facts module, `openFacts` calls them untrusted,
   `settle` turns "examined 0 of a least of 5" into a fail, and `afterGate` opens a fix round. Evidence: T7 r1's
   `gate.log` and `verdicts/T7.json` in the live run: every screen gate "examined 0", each with "the facts were read by
   walker 518ca3d30f9b, the facts module is now 57cd2312ceba: run `pnpm gfx`". r2 was opened on that. Wanted: after a
   gate's merge moves anything a lane's loop records read (the walker, the client build), the gate runs that loop's
   record step in the lane before the checks, or reads such a verdict as the harness's and holds the stage for a
   regate, as `machineOnly` does for the machine. The other half: the merge leaves the pre-merge client build under the
   root, so a check keyed only to the build (the resize sweep) passes on pages the merged code may no longer draw.
2. **`screen.hand-veiled` reads a card in an overlapping fan as hidden** (worst 2; harness, `packages/shell/gfx/cover.ts`;
   ask `T7-cover-wrapper`, unanswered). On the committed slice with HG merged, the gate fails at `hall-8` @1024x768:
   Pick, Drive Home and Mattock read 0% shown, Chisel 2%, each with one layer, an unlabelled `div` in the `app` region.
   `liftOver` lifts the wrapper of a neighbouring card (it holds a card, so it is not "another card in reach"), and the
   card inside it vanishes from the second photograph. HG-A's report calls this delve's layout; it is the measure's.
   With one clause added in scratch (`|| hit.contains(c)` in the "another card in reach" test), the gate passes, every
   card of that page reads 1, and the facts step still shows 24 of 24 plants. The r2 slice no longer overlaps, so its
   gate passes either way. The fix needs its plant: a fan of cards in overlapping wrappers, each read about as shown.
3. **The cold read fails a game's own talk and passes a workshop-free button that says nothing** (worst 2; harness,
   `harness/readers`). Measured on the first game's new census route, readers opus, codex and sonnet, graded by
   `gradeLine` (`tools/words-plants.ts`):
   - "The yard bull ran him off the freight, so he walked the rest.", said by Augie (the detective) mid Act 1: all three say a person
     would say it; two fail it because "yard bull" is not known yet. The panel fails it. A fixer working the list, or
     F6's gate, would turn it into "railroad cop": the rewrite the owner reversed (BRIEF 5.22). Rule 3 ("no term before
     the game has shown it") and rule 9 ("period talk stays in the mouths") disagree here, and the grade takes rule 3.
   - "Yard Bull" as a button's label: on the route, but not in the stage's sample (one short label in three, by a hash
     of its words; this one's hash falls outside), so no reader is asked and it cannot fail. Asked anyway, two of three
     pass it ("a button labeled with the name of a character").
   - "Yard Bull" as an enemy's name: names are not on the route (0 of the census's 165 enemy names), so it passes, as it
     should.
4. **Four stage texts lost a guard to fit 500 words** (worst 2; HG-C's texts). F6: "A fix that would move a band is not
   made: it is listed" became "A fix that would move a band is listed", so the final integration's fixer may now make
   it. F6 lost "Nothing new is built." and J1 "It builds nothing new." T7 lost "and never from another game's", which
   the slice needed: its integrator took the text game's "follow <title>" out of delve's action names, and its verifier
   and fixer added tests that the first game's words stay out (breaks M08, M51, M52). Each text is at 496 to 500 words.
5. **The look-fix rule reads an ask only as "ask <id>" or in backticks** (worst 2; harness, `state.ts afterGate`). On
   the live records (`tools/lookfix.ts`, `lookfix-r2.ts`; HG's rule, the real state, asks and results, a passing
   verdict): r1's items still open a round (2 of 9 read as waiting), and r2's do too (1 of 6), because both fixers wrote
   ask ids in parentheses or in lists ("(T7-keyline-walk)", "T7-glyph-break, T7-card-text-fill, ..."). HG's FIX duty
   asks for the `ask` field, so later fixers may comply, but the field holds one id and one of r2's items waits on six.
   The other way, an item about the stage's own work that names a filed ask in backticks in passing ("delve's holds in
   beats.tsx are long; the shell's share is `T7-off-pace`") is read as waiting, and the stage ends with its own defect
   listed. The three cases the brief named behave as designed: a filed open ask ends the stage listed, no ask goes round,
   an ask never filed opens a fix round.
6. **The integrator's table is short of the run's open asks** (worst 1). It lists 26; the live file has 32 open to the
   harness. The six not in it are those of finding 2 and "Not answered" above.

## 1. The slice

**The committed slice with HG merged** (`slice/`: `8bdc8dd32` + `yard-hg-a`, no conflict; `node_modules` linked; one
browser, port 4977, two workers at most):

| Step | Result |
|---|---|
| `pnpm gfx --game delve` | green, 75.7 s: shell and delve typechecks (the client and its test project), delve's client tests, the shell's tests, 49 frames, 0 failing; plants 14 of 14 on delve's frames, 10 of 10 carried by the stub, each with its reason |
| `pnpm gfx:input --game delve` | green, 14 of 14. The plan listed seeds 15 (63 actions), 14 and 2; seed 15 reached title, newRun, fight, reward, run and ending |
| `node games/delve/art/screens.ts` | 20 screens written and measured |
| `pnpm yard check --stage T7 --game delve` (to a scratch run folder) | 13 checks. Fail: `screen.hand-veiled` (gate), `art.screens` (band, 7 of 20 out), `words.cold-read-list` (advisory, no reader has read the slice) |

Whose each red is:

- `screen.hand-veiled`: the harness's (finding 2). Not delve's.
- `art.screens`: delve's, for its band round. The Hall at six blocks is over the busy line at 1024 and 1280
  (`games/delve/client/table.tsx` layout, the plates and the figures); the Hall at eight blocks holds 3.48 to 3.66
  hues against 3.83 (`games/delve/client/skin.tsx`, its blues); five figures lose their outline at 2560.
- `words.cold-read-list`: delve's lane has not run the reader stage (`node harness/readers/stage.ts --game delve
  --question words`, then commit `games/delve/readers/`). Advisory; it blocks nothing.

**The input spec, twice by gesture.** Seed 15 (above), and seed 14, with seed 15 taken out of the plan in scratch to
make the spec play another run: seed 14 (181 actions) reached title, newRun, fight, reward, run and ending. Both passed
the motion steps.

**The r2 slice with HG merged** (`slice2/`, `bee566043` + `yard-hg-a`, no conflict), the same four steps:

- `pnpm gfx --game delve`: green, 75.1 s; 24 of 24 plants (14 on delve's frames, 10 carried by the stub). This is the
  loop T7's end runs.
- `pnpm gfx:input --game delve`: green, 14 of 14; seed 15 reached every page kind.
- T7's gate: every gate passes, `screen.truth` among them (245 pages, 480 controls, 0 figures). `art.screens` (band) is
  out on 7 of 20; `words.cold-read-list` (advisory) has nothing to read.
- **The same merged code, gated on the lane's own records** (its facts and resize record as its r2 round left them,
  walker `57cd2312ceba`; HG's walker is `5ff0a7448fd2`), as the next gate after HG reaches the trunk will read them:
  every screen gate and `screen.truth` "examined 0" and fail; `screen.resize-sweep` passes on the pre-merge build.
  This is finding 1, shown on the real records.

## 2. Each ask, by a break of my own

Each break was made in `slice/`, run through `pnpm gfx --game delve` and T7's whole gate, then put back
(`tools/breaks.py`; logs `breaks/B*.log`). `screen.hand-veiled` fails in every row below for finding 2's reason, and is
left out.

| Break | Ask | What caught it |
|---|---|---|
| Wren's and every foe's status chips removed (`table.tsx heroPlate`, `foePlate`) | T7-screen-truth, T7-client-tests | The graphics loop, red at "delve client tests" (`fight.test.tsx` M27/M28, `rendered.test.tsx` M26 to M28). No gate: `screen.truth` compared 0 figures, `screen.glyphs` reads only drawn chips |
| A hit's intent number one higher (`chipsOf`) | T7-screen-truth | The graphics loop (`fight.test.tsx`). No gate, as above |
| A laid card's control given another card's key (`course.tsx`) | T7-screen-truth | The frames runner ("lift:N is legal and its control is not on the fight page", 6 frames) and `rendered.test.tsx`. `screen.truth` passes: the shell drops a key that is not legal |
| Delve's slab face override removed, and the shell's title box put back to a line box of 1 with no room | T7-card-name-ink, -2 | `screen.clipping`: 1431 faults on 215 pages ("Drystone Wall" ... "have their letters' ink cut") |
| Delve's face override removed alone | T7-card-name-ink-2 | Nothing, rightly: the shell's box holds the ink; `screen.clipping` passes |
| Delve's hidden intent drawn as the shell's stamp | T7-unread-chip | `screen.glyphs` passes (385 intent chips read). Delve's own test pins its chip and fails, as it should until delve adopts the stamp |
| The shell's stamp without its glyph | T7-unread-chip | `screen.glyphs`: 155 faults, "the intent of e2 has no chip"; the shell's unit test |
| A delve client test that fails | T7-client-tests | The graphics loop (rows above) |
| A delve client test that times out once, as under load | T5-test-timeout | "timed out after 4.9 s; run again alone", then green |
| The same test timing out every time | T5-test-timeout | Run again alone, still out: the loop is red |
| A type error in `games/delve/client/test` | T7-delve-typecheck | The graphics loop, red at "delve client typecheck (test)" |
| A type error in `games/delve/art` | T7-delve-typecheck | `pnpm typecheck`: "FAILED in games/delve/art" |
| One clause in `cover.ts liftOver` (finding 2) | T7-cover-wrapper | `screen.hand-veiled` passes; 24 of 24 plants still shown |

`pnpm game`'s own timeout path (`loops/steps.ts rerunTimeouts`) I took on its unit test, not on the real loop.

`pnpm yard play --game delve` (port 4979): `/` answers 302 to `index.html?variant=as-decided`;
`?variant=ring-and-a-half` answers 200; `--variant base` is refused with the two names. I stopped the server by its pid.

**The look-fix rule** (finding 5). Made-up items on delve's real state, asks and a passing verdict: an item naming the
filed, open `T7-drag-resize` ends the stage "listed" with "(waits on ask T7-drag-resize)"; an item naming no ask opens
look-fix round 2; an item naming `T7-lantern-front`, never filed, opens a fix round ("open items name asks that are not
filed"). Each is as designed. The real rounds' items are where it falls short.

## 3. The words check

**The first game's old and new lines, my own sample** (`words-calibrate.ts`, `--seed 7 --pairs 30`, the current
`origin/yard-words`; opus, codex and sonnet seated, every plant failed and every known-good line passed):

| | HG-C (cal2) | Mine |
|---|---|---|
| The opening before: lines failed | 11 of 30 | 8 of 30 |
| The opening after | 1 of 20 | 1 of 20 |
| Pairs before | 14 of 60 | 9 of 30 |
| Pairs after | 5 of 60 | 5 of 30 |
| Before failed and after read / both read / both failed / before read and after failed | 10 / 45 / 4 / 1 | 7 / 18 / 2 / 3 |

The rewrite reads better in both samples. My one new opening line that failed is Ida's "That's my Dot. I owed the
Ragman money, and he took her for it when she was nine. ...", on "the Ragman" not yet known. Of the five new pairs that
failed, two fail on the ear ("One lead or one day off a day.", the button "close"); three on names: one fair ("A
Faceless Guest joins every case."), and "Ambrose Hale gave his whole life to this city.", which all three would say,
failed because the route showed "Hale" and the line says "Ambrose Hale".

**The plants** (`tools/words-plants.ts`, on the new route, the same three readers):

- **The owner's line in the middle of the new Act 1**, said by Ida after "And the boy who went out the back while you
  read? ...": failed, two of three, and for the right reason. Opus: "nobody says it this way; a person would say: Mr.
  Sloane, would you read me this copy? I can't make it out. And please, bring my Dot home." Codex the same. Sonnet passed
  it. "carbon" was in two pictures told earlier, so the route counted it as shown.
- **"Yard Bull" as an enemy's name: passes**, as it must (names are not read).
- **"Yard Bull" as a button's label: passes**, where it must fail (finding 3).
- **Period talk in a mouth fails** (finding 3).

**Ten answers read** (picked at random from my run): each is a reader's. They name what the screen shows ("matching the
«1» on the dark figure"), what came before ("the forty-second lamp at the Kessler yards"), and give a rewrite in
plain words ("Each day you can follow one lead or take the day off."). None is boilerplate. They hedge where the route
is thin ("Augie (probably Sloane's first name, from 'A. Sloane')", which is right), and "instead" often repeats the
line, which the question allows. Who speaks to whom is filed and not graded, as HG-C says.

## 4. The stage texts

I read T2's five seats, T7, A1, A3.draft, A4, F1, F5, F6, G2, G4, G4.wire, J1 and W1 as the agent handed each.

- **Would they still produce "Read me this carbon"?** Not by asking for it. The judges read aloud before ranking the
  hook; no text budgets a line or asks one to name a prop or carry a fact; the seams rule no longer reads a line's
  word count. What is left that pushes the same way is outside the texts: the screens' word budgets, and the cold
  read's rule-3 grading, which fails an unknown word sooner than a line nobody would say.
- **Would they strip a game's own voice?** The texts protect it: T2.draft, A1, A4, F1 and G4 each say period and trade
  talk stays in mouths and names. But F5 and F6 tell the fixer to say again or cut every line the cold read fails, and
  the cold read fails period talk (finding 3). Together they would strip it at the end.
- **What the cuts to fit 500 words took**: finding 4.
- Each changed text passes `harness/brief/test` (73), names no game and restates no number.

## 5. The first game

Each at `1f1a41923` (the code of `f714cdbea`) against the trunk `7be0fcdf0`, at most two workers at once.

- **Its text.** The full text digest (`notes/x4c-check-tools/text-shard.ts`), run expert regular 1063010 skipped as it
  stalls: 100 of 100 lines the same, base and head. The base is a git archive of the trunk with its own
  `pnpm install --offline --frozen-lockfile`. My first base had `node_modules` linked from this worktree, and it
  resolved `@yard/protocol`, `@yard/core` and the content packages to the head's copies: 98 lines differed, all from
  that mix. A base tree for such a comparison needs its own install; with one, the lines are the same.
- **Its play.** The trace gate in two shards (`trace-shard.ts`), played by the sim's `traceLine` against the game's
  record: 100 played, 0 differ; run expert regular 1063010 is not recorded and was not played.
- **Its loop.** `pnpm game --game four-dollars --workers 2`: ok, 38 of 38, in 410 s; fast tests 4015 (22 skipped),
  harness tests 233, screen check tests 167, briefs 73, story checks 42, the wiki check's 360 pages, the ledger, and the
  art check tests 47 (the three accepted screens are pulled in this worktree).
- **Its wiki, byte for byte.** `packages/wiki/bin/build.ts --game four-dollars` at the base and the head, each into its
  own folder: 365 files each, `diff -r` empty, the build reports too.
- **What it draws.** No file under `games/four-dollars` or `packages/client` changed; `content-noir/src/words.ts`
  gains `actorLead: "kind"` and `totals: "brackets"`, which is what keeps its narration as it was.

## For the integrator

These are lines in files I do not own; I made none of these changes.

1. **The gate and stale records** (`harness/cmd/advance.ts gate`, after `trunkAtGate`): when the merge changed a file
   the stage's loop records depend on, run the lane's record step (`pnpm gfx --game <id>`'s facts, and the resize
   sweep where the stage has it) before `gateInLane`, or hold the stage and name `--regate`. A test: a lane whose facts
   were written before a merge that changes the facts module, gated, reads its screen checks, not "examined 0".
2. **`packages/shell/gfx/cover.ts liftOver`**: `if (cards.some((c) => c === hit || c.contains(hit) || hit.contains(c)))
   continue;`, with its comment ("an element that holds another card in reach is that card's wrapper, the hand's own
   fan"), and a facts plant: a fan whose cards sit in overlapping wrappers, each read about as shown. Then close
   `T7-cover-wrapper`.
3. **The cold read** (`harness/readers/words-stage.ts sampleOf`, `words.ts gradeWords`): read every button and link
   label, not one in three; and for a line spoken by one of the game's people, let an unknown word fail it only when
   the reader cannot tell what the line means ("lost"), so rule 9 holds in mouths. Plants: "Yard Bull" on a button must
   fail; the yard-bull line above must pass.
4. **Stage texts**: restore in F6 "is not made: it is listed", "Nothing new is built."; in J1 "It builds nothing
   new."; in T7 "never from another game's", trimming elsewhere to stay within 500 words; and a test that holds each.
5. **The look-fix rule** (`state.ts afterGate`, the shapes' `ITEMS.ask`): let `ask` hold several ids, and read a filed
   id written bare in an item's words; and do not read an item as waiting when its words also name a file of the
   stage's own lanes.
6. **Closing the asks**: each answered ask above can be closed by the session that merges this branch, with the line
   of `harness-HG.md`. Leave `T5-chassis-text`, `T7-card-text-fill`, `T7-keyline-walk`, `T7-drag-resize` and the five
   asks of finding 6 open.

## Open

- Twice a client build of the same source took the id `0b6e873ee930` where five clean builds took `e962c87c5f4c`
  (once after `cover.ts` alone changed, once after a scratch change to `loops/play-plan.ts`, neither in the bundle); the
  resize sweep's record then read "examined 0". I did not reproduce it.
- I did not run `pnpm game`'s timeout path on the real loop, nor break `T7-glyph-break`, `T7-settings-tip`,
  `T7-title-pages`, `T7-template-beats` or the contract members myself.
