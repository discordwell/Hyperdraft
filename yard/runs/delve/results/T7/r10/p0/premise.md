# T7 r10 p0: premise

Stage T7 (the slice) of `delve` (*The King Below*), round 10, a premise round, solo. Lane: graphics, the `words` folder
beside the trunk, branch `yard/delve/T7`, head `65a93ac3d`. My changes are uncommitted on top, for the stage's end.
Paths are from the lane's `yard/` folder. `sx/` is my scratch folder, the game's scratch at `T7/r10/p0/premise/`.

**In one line.** The assumption was false and is tested. One of the gate's two faults is mended and gone. The other is
built as LN117 rules, and the gate still fails on it until the harness can read a module's own pay (ask
`T7-pay-module`). No step back.

## The assumption

Round 9's two parts both failed `screen.harder-way`, on the same two faults: the harder way pays nothing a word could
draw, and on Hard a run page offers one way. Both parts assumed the same thing:

> These two faults are the content's. An ask to gameplay (`T7-elite-pay` to A4, `T7-hard-one-way` to A1) carries them,
> and T7 can end with them open.

## The probe

`sx/probe.ts`, headless, 2.5 s, with nothing in the lane changed. Its output is `sx/probe.log`.

| Probe | What it read | What it showed |
|---|---|---|
| P1 | `harness/graph.ts` `needsOf` for A1 and A4 | Both need T7. An ask given to them cannot be answered before T7's gate. `screen.harder-way` is a gate, and `afterGate` lists only bands. So no round of T7 could pass. **The assumption is false.** |
| P2 | `packages/sim` `fightPays` and `payWords`, on the pack and on three changed packs | As built: the Ice Cave and the Thing in the Lake pay no word; the Shield-bearer pays its shield. A relic choice (`eliteRelicOffer` 1) adds no word: `payWords` has none for a relic. A take of rares gives "Power". Ore paid by the course's close gives no word: a module's own pay is not data to the harness. |
| P3 | Every run page of 12 runs on each difficulty (dev seeds 2000 to 2011, foes at 1 health, each run walked to its end) | Regular: 25 of 144 run pages offer one way, 4 of them with nothing else legal. Hard: 49 of 144, 10 with nothing else. They are day 5's midpoint on both difficulties and Hard's day 4 harder fight. `economy.hard.firstEliteBy` at 99 changes nothing: core caps it at the day before the act's last free day. |

P3 also corrects the ask `T7-hard-one-way` twice. Its "likely cause", the content's `hard` block, is not the cause:
the core's must-follow rule is (rules 120 and 132, `packages/core/src/run/days.ts` `dayActions`). And "on Regular every
page offers two or three" is wrong: Regular meets the page too.

One more reading, with no run: `fights.harder-pays`, the content's own gate that a harder fight pays, is held at A4
and F1 only. T7's gate reads the same pay first. No stage before T7 is held to what T7's gate reads (ask
`T7-pay-order`).

## No step back

The assumption is false, and the brief asks which earlier stage that sends the work to. None. LN117 (the maintainer,
filed ten seconds before this round) outranks the brief: both faults are mended in this stage. The probe agrees. P3
puts the one-way page in the core, which no earlier stage of the game writes. P2 puts what is left of the pay fault in
the harness's reading. T3, T4 or T5 done again would change neither.

## What was done

**The lanes.** `games/delve/game.json` names for the graphics lane `mechanics/course/**`, `mechanics/types.ts` and
`test/**`, as the third game's T7 named its module.

**(1) A harder fight pays ore (LN117 (1), LN45 (3)).**

- The course's tuning has `harderOre`, by place: 3, 4, 6, each place's own forge price as it stands. First numbers; A2
  tunes them by path (`mech.course.harderOre`). The comment is dated and names LN117.
- `mechanics/course/forge.ts` `harderPay` says what a fight pays for being a harder one. The course's `run.close` pays
  it in the seam's metal and logs the event `harder` ("The harder fight pays 3 bluesilver ore."). Rule
  `course.harder-pay` says it in the rules list. A plain fight and a boss pay what was dug.
- The run page draws it on the harder way before it is taken: `+3` beside the ore's glyph, under "Harder". Its tooltip
  says "Win it for 3 bluesilver ore on top of what you dig." (`client/grid.tsx`).
- The reward names it: "Harder" and `+3` by the ore's glyph, with a tooltip, "The harder fight paid 3 bluesilver ore on
  top of what you dug." (`client/views.tsx`, `engine.tsx` `paidOf`).
- The mechanic's document says it (`docs/yard/delve/mechanic/synthesis.md`, 4.2 and the rules row).

**(2) No run page with one way (LN117 (2), WORDS rule 8).**

- The client's engine goes straight on. A step that comes to a run page with one way on takes that way at once, as the
  pack goes from a reward to an act's boss (`client/engine.tsx` `packStep`, `onlyWay`). No fight is skipped and none is
  capped: the step is the two presses the player would have made, by the pack's own rules.
- The reward before it says which fight is next, "Next: The Ice Cave", with "Harder" and `+3` where it is a harder
  one. Its tooltip says when it starts and what it pays. The forge's line still says to raise a card first.
- The fight opens with its name over its first frame, "A harder fight" over a harder one's (`client/slice.tsx`
  `openingOf`, `wentStraightOn`). The run layer keeps the day's row (`straightDug`).
- The frame `run-last-hard`, which the last fixer built to show the fault, is now `reward-one-way`: the reward on Hard
  before the forced Ice Cave.

## Tests

Each fails without its fix; I ran each mutation.

| Test | Holds | Without the fix |
|---|---|---|
| `games/delve/test/harder-pay.test.ts` (8) | Each place's harder fight, won in the pack, pays its ore beyond what was dug, in its metal, and says so; a plain fight and a boss pay no more; the tuning sets it and 0 pays none; the tuning's check reads the list | 4 fail |
| `games/delve/client/test/one-way.test.tsx` (8) | On each difficulty no step comes to a run page with one way; the step equals the pack's two; a run page with a choice stays; the reward names the next fight and marks a harder one; the fight opens with its name; the dug row is kept; the keys replay; a harder fight's reward says its ore | 3 fail |
| `client/test/run-page.test.tsx`, "marks the harder way..." | The harder way's first pay is its ore, drawn as `+N` and said with its metal | fails |
| `client/test/facts.test.tsx`, "record the reward before a day with one way on..." | The frame is that reward, its Skip opens the fight it names, and no frame is a run page with one way | fails |

`games/delve/test/course.test.ts`: two fakes called the close with a sim that held only the game. The close now reads
the fight it closes, so they pass the fight's own sim. No assertion changed.

## The loops and the gate

- `pnpm gfx --game delve`: green in 200.0 s, 60 frames (`sx/gfx-3.log`).
- `pnpm gfx:input --game delve` on a free port: 36 pass, 1 fails, `play.spec` "a figure flashes when hit", the base's
  (ask `T7-flash-turn`, open). On the default port `contract.spec` fails too: another program holds 4838 (ask
  `T7-input-port`, open). Round 9 ended the same way.
- `pnpm game --game delve`: green but for one harness test of the base, `loops/client.test.ts` "finds the projects of a
  folder at any depth" (ask `T7-loop-projects`). The game's own tests pass: 27 files, 577 tests, 2 expected fails.
- The client's suite: 364 pass, 1 expected fail. `tsc -p games/delve/client/test` is clean.
- The gate, run in the lane on the same build (`sx/gate-3.log`): every gate passes but `screen.harder-way`. It has 5 faults where it had
  10, all `screen.harder-pay-undrawn` on `run-elite`: "the harder way The Ice Cave pays nothing beyond a plain way that
  a word could draw". The page draws the ore; the harness's reading cannot count it. The 5 `screen.one-way` faults are
  gone.
- `art.screens` read "nothing examined" in my run: only a stage end's gate files which build the screens are of. I ran
  the screens tool for this build (25 screens, 15 scenes; its own check 0 out, the outlines pass). The gate at the
  stage's end composes them again.
- Advisories that fail, as before: `page.look-alike` (46) and `words.cold-read-list`. The cold read ran last: one
  reader seated, no line asked, no model call (ask `T7-cold-read-seat-2`, open).

## The build to play

From the lane's `yard/` folder (the last `pnpm gfx:input` built `packages/shell/dist/delve` from this tree, client
build `84f930dc23e3`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4891
```

I looked by mouse at 1024 by 768 and 1440 by 900 (`sx/look.ts`, pictures in `sx/look/`). On Hard, Skip on the reward
before the forced day opens the Ice Cave under "A harder fight / The Ice Cave". The harder way's tooltip on the run
page says the ore. No page error at either size. This round had no lookers: a solo premise round seats none.

## Asks

Filed to the harness:

- `T7-pay-module`: the reading of a fight's pay counts a module's own run resource, so `payWords` gives delve's ore and
  `screen.harder-way` and `fights.harder-pays` can read it. **The gate waits on this.**
- `T7-forced-day`: the core goes straight on itself on a day with one way, so the text game and every other game lose
  the page too, and delve's `packStep` can go.
- `T7-pay-order`: T7's gate reads a property of the content that no stage before T7 is held to.
- `T7-loop-projects`: the base's red loop test.

Answered, as LN117 puts both in this stage: `T7-elite-pay` and `T7-hard-one-way`.

## Decisions

| What | The alternative | The evidence | To overrule |
|---|---|---|---|
| No step back, and no halt asked for | Step back to T5 or T3; halt the run until the harness answers | LN117 keeps the work in T7. P2 and P3 put what is left in the harness and the core, which no earlier stage writes | Name a stage in `step_back` at the next round |
| A day with one way goes straight on even with a raise at the forge on offer | Keep the run page when the forge has an offer | LN117: "where the day is forced, as before a boss, the run goes straight on". The pack does this before a boss, and the reward before it holds the forge and says to raise first. A page kept for the forge's sake turns into a page with one choice once the last ore is spent | In `engine.tsx` `onlyWay`, count the forge's offers as ways |
| The harder pay is one raise's price in each place: 3, 4, 6 | One number for every place | LN117: "ore worth about one working at the forge". The forge's price differs by place | `mech.course.harderOre` |
| The reward says "Next: <fight>" with tags, and the forge's line is 7 words, not 11 ("Raise a card before the next fight.") | Sentences: "The Ice Cave, a harder fight, starts as soon as you take a card or skip. Win it for 3 bluesilver ore on top of what you dig." | The sentences read 55 words at rest against the client's own 30 for a reward, and `pnpm gfx` failed the frame. The tooltip keeps the sentence | `views.tsx` `nextWords`, `FORGE_FIRST` |
| The engine goes straight on in the client, not the core | Leave the page until the harness changes the core | The core is the harness's. LN117: the page a person plays at the stop must not show the fault | Take `packStep` out once `T7-forced-day` is answered |
| I answered the two gameplay asks myself | Leave them to A1 and A4 | LN117: "mended in this stage and not left to A1 and A4"; the graphics lane filed both | `pnpm yard ask` reopens neither; file them again |

## What was done and what is open

Done: the assumption written down and tested; the one-way page gone from the browser game on both difficulties, with
tests; the harder fight's ore paid, drawn on its way and named on its reward, with tests; three asks filed to the
harness for what the lane cannot write, and one for the base's red test.

Open, worst first:

1. **The gate fails `screen.harder-way` on `run-elite` at every size** (worst 4). The harness cannot count the ore the
   harder fight now pays. It waits on ask `T7-pay-module`. A fix round in this lane cannot pass it.
2. **The text game and the sim's players still meet the one-way day** (worst 3). It waits on ask `T7-forced-day`.

The base's, in one line: the reward before a boss says its fight in 18 words ("The Great Tor, the last fight of this
act, starts as soon as you take a card or skip."), over the client's own count for a reward when the forge has offers;
no frame records it, and this round left that sentence as round 7 wrote it.

Left, and no defect: a save made on a one-way run page by an older build still shows that page, and a raise or the way
on works from there as before. The text game's board does not yet say what a harder fight pays on its lead; its rules
list and the fight's close do. No lookers played this round.
