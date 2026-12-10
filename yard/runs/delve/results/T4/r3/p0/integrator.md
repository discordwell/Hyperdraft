# T4 r3 p0 integrator: rounds 3 and 4 of the mechanic, joined

The lane is `yard-trunk-lanes/gameplay`, branch `yard/delve/T4`, from `b357c55c0` to `73975ee62`. Paths are from the
lane's root. Scratch: `yard-trunk-lanes/delve/scratch/T4/r3/p0/integrator`.

## Joined

The architect's contract and the five units' work are one change, committed a checkpoint each, naming its paths:

| Commit | What |
|---|---|
| `3e8a50bda` | the architect's contract: `mechanics/types.ts`, `course/kinds.ts`, `course/standing.ts`, `course/tuning.ts`, `bible/plan.ts`, `bible/forks.json` |
| `7d5dd5ff3` | unit course: `course/index.ts`, `data.ts`, `port.ts`, `words.ts`, `forge.ts`, `scales.ts`; `test/course.test.ts`, `course-check.test.ts`, `scales.test.ts`, `helpers/course-fixture.ts`, the four `probes-*.test.ts` |
| `bbf921057` | unit work: `course/work.ts`, `tiers.ts`; `test/work.test.ts`, `row.test.ts`, `first-minute.test.ts`, `helpers/fake-port.ts`, `helpers/first-minute.ts` |
| `69f02d3e2` | unit value: `course/value.ts`; `test/value.test.ts` |
| `30cf27e6a` | unit pack: `content/*.ts` (six files), `noise/index.ts`, `players/decks.ts`; `test/pack.test.ts`, `kit.test.ts`, `noise.test.ts`, `game.test.ts`, `game.soak.test.ts` |
| `993a8eb45` | unit docs: `docs/yard/delve/mechanic/synthesis.md` |
| `73975ee62` | the integrator: one row of the synthesis's 16.3 (below) |

No unit's work broke the loop. Every unit's test that read a sibling's output passes at the join.

## What I changed at the join

- **16.3's trace row** named run seed 1000024 at Work 21 as the example's state. On this pack that seed's run ends at
  fight 17, so `value.test` builds the state by hand, with the foes worn down. The row now says so, and names the
  example across the pack's twenty fights too. The docs unit wrote the row before the value unit's tests landed.

## Checks

- `tsc -p games/delve`: clean.
- `pnpm game --game delve` on the joined tree: **ok** in 141.1 s. 241 files, 4164 tests pass, 22 skipped. The fast
  step waited for slots (it wanted 7 and held 3, with other runs holding all 8), so the time is not a budget reading.
- The gate, `pnpm yard check --stage T4 --game delve`, at `73975ee62`: `mechanic.contract` **pass** (7 examined),
  `mechanic.scales` **pass** (22 examined), both advisories pass. The same at `993a8eb45` and on the joined tree before
  the commits. The verdicts are in the game's scratch, not the lane.
- Delve's two soak files, under 2 slots of the worker lock: 8 of 8 pass.
- No stand-in and no `it.todo` is left in the game. Every promise 1 to 27 is named by a test.

## The first minute (16.1 item 7)

Fork `fell-turn`'s own runner, 20 dev seeds, the reference player, one slot of the worker lock (700 fights a row):

| | Order beats a random order | A budget turn could stand in | 13.13 printed |
|---|---|---|---|
| Hard, the whole population | 46.2% | 4.6% | 46.2%, 4.6% |
| Hard, the first fight with the bare starter | 66.15% | 0.0% | 66.1% |
| Regular, the whole population | 50.0% | 4.5% | 50.0%, 4.5% |

Both lines hold (at least 44.8%, under 8%). The Great Tor with the bare starter on Hard: 14 of 20 won, as 13.13
printed (70%). No first fight is won on turn 1. The module reads what T3 round 4's probe read.

## The routes measure (16.1 item 8)

`pnpm discover:routes --game delve`, on the module's own `scales`, at the tool's own seed, `--runs 0` as 13.13 read it,
2 workers under the lock, 93 s. The report is `routes/routes.md` in my scratch.

- Drive Home: alone 2.12, among filler 2.20, with Cairn, Cairn and Set a Prop 16.81: **arranged**. 13.13 printed the
  same numbers.
- Separate arranged routes: 1, as 13.13 says.
- Topple is read now (the measure's stand-in missed it): 1.43, no route.
- Self-starting: Raise the Fold, Light the Room, Struck Lode, and Temper (8.07 alone, as 13.13 says). These are A3's
  pool (LN44, LN63).

## Asks

- **Answered:** `T7-sleep-words`. The caves' rule and dark line say a light settles a night thing and it is no longer
  Ravenous. No line says sleep.
- **Left open:** `T7-lamp-place` (placed at A1). The card no longer says "the Fell", and its leaving half names no
  place. Its shy half still says "On the meadow", because the shy is the meadow's rule alone. The architect's
  condition was words that name no place, so I did not close it. A1 either drops the clause or shows the meadow's
  name before the first hand.
- **Filed:** `T4-tier-names` to graphics. The client's glossary line (`client/index.tsx`) still names the old ladder
  to a player: "bare, slate, bluesilver, salt-iron and roots-metal".
- **Filed by the units, open:** `T4-drive-op` (the client fails `tsc` on `case "follow"`), `T4-pack-names` (the
  client's words, intro and tests in the dropped story's names; "three King's Folks").

## What I kept, and why

Round 2's base: every rule but Drive Home's count and the Lampstone's place, the forks and their job, the keys and
ids. Rounds 3 and 4 changed the document's rules and names and nothing else, and LN64 reopens no other reading.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `T7-lamp-place` stays open for A1 | Answer it: "the meadow" is a plain word, and every Act 1 fight's scene is The Long Meadow | The card still names a place. The architect's own condition was no place named | `pnpm yard ask --game delve --answer T7-lamp-place` |
| The client's old tier words are an ask (`T4-tier-names`) | Edit `client/index.tsx` | The client is the graphics lane's | Close the ask |
| The routes measure is read with `--runs 0` | The tool's default of 40 whole runs, for shares of wins | 13.13 was read with `--runs 0`. Shares are A3's, with seeds 1 to 12 (LN63) | Run it again without `--runs 0` |
| The contract is its own checkpoint, before the units | Fold it into the first unit's commit | Each seat's work is one commit, so a reviewer reads each alone | Squash it into `7d5dd5ff3` |
| 16.3's trace row edited at the join | Leave the row as the docs unit wrote it | The row named a seed's state that this pack no longer reaches | Revert `73975ee62` |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN66. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place, in the plan and the pack. |
| LN2 | taken | The course's turn stands. The first minute's two lines hold at the join. |
| LN3 | taken | Drive Home counts things standing of any kind. No block asks for a kind. |
| LN4 | taken | Building is what the starter's scaler counts. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Every new name is from the story's checked list. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Each built thing is a block and a count for Drive Home. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Keys, ids and tuning keys keep the old words. `story.test` passes. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Its (5): each place's dark and light, in this world's words. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Joined and gated through the harness's loop and checks. |
| LN18 | not mine | T6's. |
| LN19 | taken | The course stands, with its noise billed later. |
| LN20 | taken | The base stands. Its (1): the first minute is read again. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | Painting. |
| LN23 | taken | The forks' switches are unchanged; `fell-light` carries its note. The fork runner reads the first minute. |
| LN24 | taken | The module uses only contract members. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No stand-in and no waiting example is left in the game. |
| LN27 | taken | The first minute read on 20 dev seeds with the fork's runner under the lock. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | taken | The first minute's two lines are kept and hold: 46.2% and 4.6% on Hard. |
| LN31 | not mine | T7's. |
| LN32 | taken | No first fight is won on turn 1. A careless row loses the Tor more often than not (soak). |
| LN33 | not mine | T7's intro. |
| LN34 | taken | Player strings follow WORDS.md. The client's old tier line is filed (`T4-tier-names`). |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | taken | Its asks: `T7-sleep-words` answered; `T7-lamp-place` left open with the reason. The rest are A1's. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | The meadow's sizes are round 4's. The Tor with the bare starter on Hard reads 14 of 20, as 13.13 printed. |
| LN44 | taken | Drive Home's count is built, and it reads arranged on the module. The two more routes are A3's. |
| LN45 | not mine | A4's. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | taken | The rules stand. Names and the starter's scaler changed. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | taken | Rules kept, cards and terms renamed, the starter's scaler is round 4's. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's (LN66). |
| LN53 | taken | Rule `light.order` and promise 27; a Lampstone leaves its block in every place. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | taken | `scales` is stated and wired, Topple included. `mechanic.scales` passes, and the routes measure reads it. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. No process of mine outlives the seat. |
| LN62 | not mine | T3's round 4, which this stage built. |
| LN63 | not mine | A3's. I read the measure at the tool's own seed only. |
| LN64 | taken | The leaf with the mend and the term; the three sentences corrected; the trace row made true at the join. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |

## Done

- Joined the contract and five units into seven checkpoints. Ran `tsc`, the whole-game loop, the soaks and the gate.
- Read the first minute and the routes measure on the module. Both match what T3 round 4 printed.
- Answered one ask, filed one, and fixed one row of the document at the join.

## Open, worst first

1. The game's client fails `tsc` on Drive Home's renamed op. Ask `T4-drive-op`.
2. The client's glossary line names the old tiers to a player. Ask `T4-tier-names`.
3. The client's words, intro and tests use the dropped story's names. Ask `T4-pack-names`.

## Not done

- `T7-lamp-place`, and the other open asks to gameplay placed at A1 (`T7-variant-titles`, `T7-prop-on-fell`,
  `T7-lamp-words`, `T7-spike-words`, `T7-dig-words`, `T7-forge-one-piece`, `T7-wall-mend-words`).
- Drive Home's reading at seeds 1 to 12, and the second and third arranged routes: A3's (LN63).
- The order line on confirm seeds 100 to 299, and the Ice Cave: T5's (LN65).
- The first hand: A2's (LN66).
- Promise 27 reaches a player only when asks `T3-moves-order` and `T3-text-moves` land.
- The horn's rule (story 7.4, fewer folk come): A4's.
