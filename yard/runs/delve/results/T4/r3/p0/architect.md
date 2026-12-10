# T4 r3 p0 architect: rounds 3 and 4 of the mechanic, built on the module

The lane is `yard-trunk-lanes/gameplay` at `b357c55c0` (branch `yard/delve/T4`). Every path below is from the lane's
root. Nothing is committed: the integrator commits.

The specification is `docs/yard/delve/mechanic/synthesis.md`, section 16.1: eight things T4 owes from T3's rounds 3 and
4. Three late notes add to it: LN57 (the module states `scales`), LN64 (the leaf with the mend and the term; the
document's three overstated sentences), and LN48 with LN50 (the new world's names; the rules stand). The decided package
is T3 round 4's (`synthesis/r4/run.sh`): `driveCounts` builtAll, `driveShape` rising, `driveEdge` false, `lampFreeAll`
true, the leaf's `standCap` 0.5 and `driveLeaf` 0.25, and the meadow's sizes from `fell.py 1.0 1.15 0.95 1.25`.
`synthesis/r4/probe.patch` is the worked reading of each switch. It is read, never applied.

## What I kept, and why

Round 2's base stands: the six-unit shape of round 1, the modules, the pack, the forks, the X4b wiring. Rounds 3 and 4
changed the document and no file of the game, so this round changes what follows from them and nothing else (LN64: no
other reading of round 4 is reopened). Kept unchanged: every rule but Drive Home's count and the Lampstone's place;
the starter's ten cards; the first hand at two built things (LN66 gives that to A2); the forks and their job; the keys,
ids and tuning keys (LN12; the synthesis's names table says keys keep the old words); `bible/screens.json` and
`bible/story.ts` (T2 round 3 wrote both).

## What I wrote: the contract

| Path | What changed |
|---|---|
| `yard/games/delve/mechanics/types.ts` | `TIER_NAMES` is wood, stone, bluesilver, lake-iron, roots-metal. Drive Home's op `follow` is now `{ op: "hitStanding", who, size }`. Comments say which key is which place, and give the new names. |
| `yard/games/delve/mechanics/course/kinds.ts` | Pail of Daylight is named False Dawn (key `pail`). Drive Home is a `move` with `hitStanding`, so Temper does not raise it. |
| `yard/games/delve/mechanics/course/standing.ts` (new) | Drive Home's count in one place: `standingCount(c)`, `risingTimes(n)` = max(1, n(n+1)/2), and `risingAdds(rank)`. The Work, the leaf, the words and the client read it. Written whole. |
| `yard/games/delve/mechanics/course/scales.ts` (new) | The `scales` words, `SCALES`, and the signature `courseScales(game, card): readonly ScaleWord[]`. Its body throws until the course unit writes it. |
| `yard/games/delve/mechanics/course/tuning.ts` | Only the comment on `lampFree`: it asks no place. No value changed. |
| `yard/games/delve/bible/plan.ts` | 27 promises, as 16.2 words them, in this world's names (5, 14, 17, 21 and 25 rewritten; 27 added). The growth lines follow round 4. The hub's places are story 6.2's. |
| `yard/games/delve/bible/forks.json` | Fork `fell-light` gains a `note`: its closed arm, lamp-free, is every place's rule now (16.1 item 6). It still parses through `forksJob` and `parseSpec`. |
| `case "hitStanding"` in `work.ts`, `value.ts`, `words.ts`, `data.ts` | The label only, so the tree compiles while the units work. Each case still does what `follow` did. The owning unit replaces it. |
| `yard/games/delve/test/value.test.ts` (new) | The value block of `course.test.ts`, moved unchanged, so the value unit owns its examples. |

Checked: `tsc -p games/delve` is clean. `value.test.ts` passes as moved. `course.test.ts` fails 4 tests on the new tier
words and Temper's edges, which are the course unit's to fix. `promises.test.ts` fails until a test names promise 27.
The gate: `mechanic.contract` passes; `mechanic.scales` fails until the course unit wires `scales`.

The game's client fails `tsc` on `case "follow"` (`client/table.tsx` `opLine`). That is the graphics lane's. Ask
`T4-drive-op` is filed.

## The shapes, in short

- **Drive Home** fires `risingTimes(standingCount(c)) * size` at the moment it fires. A thing built to its left this
  Work counts. A thing laid to its right this Work does not, because it is not built yet. A Lampstone beside the course
  (`at` -1) does not count, and neither does a Fold lying flat. A drystone wall at no health has left `c.built`. A spike
  counts. It is a `move`: no edge tier, and Temper's edge list loses it by itself (`words.ts` reads `kind === "edge"`).
- **The Lampstone** frees its block after its Work wherever `lampFree` is on. The Work no longer asks `r.place`.
- **`scales`** returns, per card from its parsed data: `SCALES.standing` for `hitStanding`, `SCALES.oreDug` for
  `hitPer` with `oreDug`, `SCALES.walls` for `topple`, and `SCALES.turns` for a spike with `grows` > 0. The words are the
  ones round 4 measured with, so the routes measure reads what 13.13 printed.
- **The leaf** keeps `courseValue(es, c, oreShare = 1)`: `players/forks.ts` calls it. Two exported constants:
  `STAND_CAP = 0.5` (round 3's mend) and `DRIVE_TERM = 0.25` (round 4's term). They size the player, not a rule, so
  they are not tuning keys.
- **Names** follow the synthesis's table ("What round 3 changed") and story section 12. Keys, ids and tuning keys stay.

## The units

Five units. No two share a path. A unit writes only its own paths.

The contract files are nobody's to edit: `types.ts`, `kinds.ts`, `course/tuning.ts`, `standing.ts`, `scales.ts`'s
`SCALES` and signature, `plan.ts`, `forks.json`, `screens.json`, `story.ts`, `tsconfig.json`. A unit that finds the
contract wrong says what it needs in its result, works to the contract as written, and the integrator makes the change.

Rules for every unit:

- **Names.** Every string a player reads takes this world's words, held to `docs/yard/harness/WORDS.md` (LN34): the
  meadow, the caves, the Old Country; the light of Wren's lamp; night on the meadow, the caves' dark, starlight under the
  stone sky; wood, stone, bluesilver, lake-iron, roots-metal; the King, the Mason, the King's folk, a mender, a
  lamp-eater, a digger; the keystone, the menders' bucket, the horn, the lamp-thief's sack, the shield-bearer's shield.
  The tables are in the synthesis ("What round 3 changed") and in story section 12. A card names a place only where a
  page has shown it (story 12). Keys stay. No key carries a word of the title (`test/story.test.ts`).
- **Tests.** Promise examples are titled `promise N: ...`, breaks `break: ... caught by ...`. An example is a function
  of the thing it tests, so a break runs it on a planted copy. Fast tests stay inside `loop.game`; more than a handful of
  fights go in a `*.soak.test.ts` file. Dev seeds only.
- **Shared helper.** `test/helpers/course-fixture.ts` is the course unit's. `value.test.ts` and the probes read it:
  keep each export's signature, add only.
- **Your own checks.** Run vitest on your own files (`--project game --maxWorkers=2`), and `tsc -p games/delve`,
  judging only errors in your own files. A test of yours that reads a sibling's output may fail until the sibling
  lands. Write its expectation from the decided words and rules, and name it in your `left`.
- **Numbers.** A target's number comes from `yard/harness/targets.ts`, never written in.
- **Never.** No stash, reset, clean, rebase, push or commit.

### Unit `work`: the Work's two rule changes, and promises 5 and 25

Paths: `mechanics/course/work.ts`, `row.ts`, `tiers.ts`; `test/work.test.ts`, `test/row.test.ts`,
`test/first-minute.test.ts`, `test/helpers/fake-port.ts`, `test/helpers/first-minute.ts` (each under
`yard/games/delve/`).

- `hitStanding` (16.1 item 2): `times = risingTimes(standingCount(c))`, read as the card fires. Drop the `fires`
  counter if nothing else reads it.
- The Lampstone (16.1 item 3): `if (t.lampFree)`, asking no place.
- Promise 25's example, in `work.test.ts` and `first-minute.test.ts`, holds every case of 16.2's row 25. Alone: M.
  Third behind two Picks with nothing standing: M. With one thing standing: M. A Cairn and a wall: 3M a tier up, 24 at
  bluesilver, from any free block, the wall to its right or its left. A Lampstone laid to its left in the same Work as
  well: 6M, 48. Four things: 10M. After Swing Through: twice. A Cairn built to its left this Work counts. A wall laid to
  its right this Work does not. A Lampstone beside the course does not, nor a Fold lying flat. A wall knocked down takes
  the last share: 6M falls to 3M. Temper to its left counts as a thing and raises it no tier.
- Promise 25's breaks (16.3), each a planted copy of the Work that the example catches: counting the fires before it;
  counting a Lampstone beside the course; counting a Fold lying flat; paying the same for every thing (round 3's 2M a
  thing); raised by Temper.
- Promise 5's example: a Lampstone laid in the caves and one in the Old Country each free their block on the next turn,
  and every foe is still lit. Break: a Lampstone that keeps its block below the meadow.
- `first-minute.test.ts`: the starter holds a hit that grows with what stands (`hitStanding`). The 20-seed first-fight
  lines read the value unit's leaf and the pack's sizes. If they read under the line once those land, say so: the
  integrator reads the soak.

### Unit `course`: the module's words, rules and data; `scales`; promise 27

Paths: `mechanics/course/index.ts`, `data.ts`, `port.ts`, `words.ts`, `forge.ts`, `forecast.ts`, `scales.ts`;
`test/course.test.ts`, `test/course-check.test.ts`, `test/scales.test.ts` (new), `test/helpers/course-fixture.ts`,
`test/probes-findings.test.ts`, `test/probes-r2.test.ts`, `test/probes-r3.test.ts`, `test/probes-r4.test.ts`.

- **`scales` (LN57).** Write `courseScales` from `cardData`, and wire `scales: courseScales` on `course`.
  `test/scales.test.ts`: the pack's 22 course cards and what each states (Drive Home standing; Burst the Vein ore dug;
  Topple the walls' health; the four spikes turns; every other card none); `mechanic.scales` passes on the pack; the
  statement agrees with the data (every `hitStanding` card states `SCALES.standing`); break: the course with no
  `scales` fails the check.
- **`light.order` (16.1 item 4; promise 27).** The rule in `RULES`, in 2.11's words. Its example in `course.test.ts`,
  the module's part: in the Old Country with no light a foe's intent is unread, and its content pattern lists its moves
  in order; every foe of the pack whose pattern repeats opens on its first move, over twenty fights; the lamp-eater
  (`hungry`) picks at random. Break: a planted foe that opens on another move. The plate and the text game's line wait
  on asks `T3-moves-order` and `T3-text-moves`: say so in the test's comment.
- **Words (16.1 items 1, 2, 3).** `RULES` text, `words.ts` (`PLACE_NAMES`, the dark lines, `UNLIT`, the Lampstone's,
  Drive Home's and False Dawn's words), the forge's and port's strings. Drive Home's words say its count at the card's
  tier. The Lampstone's leaving half names no place (ask `T7-lamp-place`). `light.salt` and the caves' dark line say a
  light settles a thing: it is not Ravenous (2.11; the text half of ask `T7-sleep-words`).
- **`data.ts`.** It parses `hitStanding`. A JSON card with op `follow` is refused as an unknown op, with a break test
  in `course-check.test.ts`.
- **Tests.** `course.test.ts` and the four probes files follow the new words and rules. Four `course.test.ts` tests fail
  on the contract now (tier words, Temper's edges).

### Unit `value`: the leaf's mend and term (16.1 item 5; LN64)

Paths: `mechanics/course/value.ts`, `test/value.test.ts`.

- `export const STAND_CAP = 0.5`: what stands, with the term, is worth at most `STAND_CAP * FOE_HP * foeHp` (round 3's
  mend). `before` is the value after the ore, and the cap is `before + min(v - before, cap)`.
- `export const DRIVE_TERM = 0.25`: for each thing standing on the course (`at` >= 0, not flat, in `c.built` order),
  counted k = 1, 2, ..., add `horizon * DRIVE_TERM * driveShare * FOE_HP * risingAdds(k) * b.m`. `driveShare` is
  `min(1, drives * hand / cycle)`: `drives` counts the run deck's cards with a `hitStanding` op, `cycle` is the deck less
  what is built, and `hand` is the course's draw at its length. This is r4's probe with its decided switches.
- `hitStanding` in `opYield`: no card that stands holds it. Price it as one plain hit, as now.
- Examples in `value.test.ts` (16.3):
  - The read's trace: Hard, run seed 1000024, the Drystone Wall forged first, the Menders' Yard, Work 21. Behind a wall
    that holds, with Drive Home, Read the Grain, a Chisel and Swing Through in hand and four blocks free, the player
    lays a row that hits. The trace is the balance read's (`yard/notes/delve-balance/`; r3's `trace.ts`). If that seed
    no longer reaches the state on this pack, build the state by hand and say so.
  - The leaf's value of a row never falls when one hit is added to it.
  - The term, by behaviour: with a Drive Home in the deck and two things standing, the player builds a third in a fight
    with turns left, and does not in a fight its row ends this Work.
  - Breaks: the built leaf with no cap, caught by the first two; `DRIVE_TERM` 0, caught by the third.
- Keep the moved examples passing. `first-minute.test.ts`'s "a Hone with a block after it is worth more than one on the
  last block" reads `courseValue` too: the cap must not flatten it.

### Unit `pack`: the content's names, the meadow's sizes, the noise's words

Paths: `content/acts.ts`, `fights.ts`, `foes.ts`, `index.ts`, `kit.ts`, `statuses.ts`; `mechanics/noise/index.ts`,
`mechanics/noise/tuning.ts`; `players/decks.ts`, `forks.ts`, `measures.ts`, `record.ts`; `variants/as-decided.ts`,
`index.ts`, `ring-and-a-half.ts`; `test/pack.test.ts`, `game.test.ts`, `pair.test.ts`, `kit.test.ts`,
`promises.test.ts`, `game.soak.test.ts`, `first-minute.soak.test.ts`, `noise.test.ts`, `forks.test.ts`,
`threads.test.ts`, `story.test.ts`, `variants.test.ts`, `test/helpers/noise-fixture.ts`.

- **Names (16.1 item 1).** Foes by story 12's table: Digger, Lake Eel, Crawler, Lake Serpent, the Mason, King's Folk,
  Mender, Lamp-eater, the King; the rest kept. Rename a move only where it names a dropped thing (the Household, the
  Glare, the Salt); other move names are A3's. Fights by story 12's list. `PLACE_NAMES` (`fights.ts`) and the acts'
  titles: The Long Meadow, The King's Stair, The Old Country. The kit's names and meanings (story 7.4): dew is the
  menders' bucket, song the horn, colour the lamp-thief's sack, warmth the shield-bearer's shield. Their flags stay.
  Ravenous's note says the caves' dark. The noise's rule text says the meadow.
- **The meadow's sizes (16.1 item 7).** `FELL_SIZE`: stone, noonman, bear and thaw at `{ hp: 1, hit: 1.15 }`; wolf
  `{ hp: 1, hit: 1 }`; tor `{ hp: 0.95, hit: 1.25 }`, with a dated comment naming T3 round 4. `pack.test.ts`'s T5 r3
  sizing table follows.
- **Promise 17's** tests in `kit.test.ts` say the keeper's things.
- `players/` and `variants/` change only to follow a sibling's change. Their titles are A1's (ask
  `T7-variant-titles`).

### Unit `docs`: the document as built (LN64; 16.1 to 16.3)

Path: `docs/yard/delve/mechanic/synthesis.md`.

- **LN64's three sentences** (the T3 r4 referee, finding 5, with the tables of findings 2, 3 and 4), in sections 8 and
  13.13 and wherever the head, "What round 4 changed" or 19 repeat them:
  - "Each is over the line" of the three partner sets. Walls read 2.76 [2.38, 3.12], whose low end is under the line,
    and the tool's verdict on that run is self-starting. Hones read over the line only with the leaf's term.
  - Act 1 "inside the noise". On 1,000 confirm seeds not used to size (500 to 1499) the strong player clears it in
    97.7% against 98.9% (19 seeds lost, 7 gained), at the Ice Cave. Sizing it is T5's (LN65).
  - The order line "sits on the line" with the leaf as built. It reads 43.7% on a third pool (44.1% over three), under
    the line. It holds only with the leaf T4 builds.
  - 13.12's row on a leaf term ("the rule needs no term") points to 6.1.
- **As built.** 16.1's eight items, each with where it lives. 6.1's operation is `hitStanding`
  (`mechanics/course/standing.ts`). 6.1's `value` row names `STAND_CAP` and `DRIVE_TERM`, and its `scales` row the
  `SCALES` words. 16.2's test column for 5, 25 and 27. 16.3's value breaks are in `value.test.ts`. Section 17 has 27
  promises.
- Reopen no other reading of round 4 (LN64).

## For the integrator

- Join in this order: course, work, value, pack, docs. Each unit's tests that read a sibling's output pass only at the
  join.
- Run `pnpm game --game delve`, then `pnpm yard check --stage T4 --game delve`. `mechanic.contract` and
  `mechanic.scales` must pass.
- Read the first minute again (16.1 item 7): `first-minute.soak.test.ts` on dev seeds under the worker lock. Report
  order against a random order and the budget turn beside 13.13 (46.2% and 4.6% on dev 20 seeds with the leaf T4
  builds).
- Run the routes measure once `scales` is stated (16.1 item 8): `pnpm discover:routes --game delve`, under the worker
  lock, at the tool's own seed. Read Drive Home against 13.13: alone 2.12, among filler 2.20, with partners 16.81,
  arranged, one route. Seeds 1 to 12 are A3's (LN63).
- Answer asks the work closed: `T7-lamp-place` once the Lampstone's words name no place, and the text half of
  `T7-sleep-words`, each with `pnpm yard ask --answer`.
- Do not commit `yard/runs/**`.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Drive Home's op is renamed `hitStanding` | Keep `follow` with a new meaning | The name said "each fire before it"; the rule now counts what stands. The rename makes every site fail to compile until it changes, the client's included | Rename it back in `types.ts` and the five case labels |
| Its count is one contract file, `standing.ts` | Inline it in `work.ts`, as the probe did | Three readers in this lane (the Work, the leaf, the words) and the client | Inline it and delete the file |
| The `scales` words carry the `course:` prefix of round 4's measure | Bare words, as the contract's examples | 16.1 item 8 asks the module to read what 13.13 printed. The measure groups routes by these words | Change `SCALES` and read the measure again |
| The mend and the term are constants in `value.ts` | Tuning keys, as the probe's `standCap` and `driveLeaf` | They size the player, not a rule. A tuning key is a rule that variants and forks reach. A2 fits the leaf | Move them into `CourseTuning` |
| No switch for Drive Home's shape is kept | Carry the probe's `driveShape` and the rest | No fork reads one, and round 4 decided the shape | Copy the switches from `probe.patch` |
| The value examples moved from `course.test.ts` to `value.test.ts` | The value unit edits a block of the course unit's file | Paths that never overlap | Move them back |
| The client's compile break is left to an ask (`T4-drive-op`) | Not renaming the op | The client is the graphics lane's. `pnpm game` does not compile it, and T7 redraws the course for LN48 anyway | Rename the op back |
| The probes tests go to the course unit, and the noise to the pack unit | A sixth unit for either | The probes read the course's words and its fixture; the noise changes one rule's text | Split them out |
| The meadow's sizes are round 4's | Keep T5's | 16.1 item 7. Act 1's point (LN43) is T5's to size at the Ice Cave (LN65) | `FELL_SIZE` as T5 left it |
| `light.order` is the rule and examples on the content's patterns | A new `observe` field | 6.1: the order is the enemy's own pattern; the plate and the text line are asked of other lanes | Add the field |
| The plan's hub names story 6.2's services | Keep "the counter" and "the thing raised on the house" | The story changed the house | Edit `plan.hub` |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN66. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place in the plan and the pack, unchanged. |
| LN2 | taken | The course's turn stands. The first minute's lines are read again at the join. |
| LN3 | taken | Drive Home's count is things standing, of any kind. No block asks for a kind. |
| LN4 | taken | The four verbs stand. Build is what the starter's scaler counts. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Every new name is the story's checked list (story 10). The units check any other. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look, and LN48 withdrew part of it. |
| LN10 | taken | Each structure is a block and a count for Drive Home. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Keys, ids and tuning keys keep the old words. `story.test` holds the title out of every key. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Its (5): each place's dark and light stand, in this world's words. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Built through the harness's contract and checks. Nothing done round them. |
| LN18 | not mine | T6's third round. |
| LN19 | taken | The course stands, with its noise billed later. |
| LN20 | taken | The base stands. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | G1's and G3's painting. |
| LN23 | taken | Held since round 1: its forks are `forks.json`'s, built as switches. Fork `fell-light` gains its note. |
| LN24 | taken | Held since round 1. This round needs no member the contract lacks. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | Held since round 2: no stand-in for X4b is left. |
| LN27 | taken | The first minute's measure is read again at the join with the leaf T4 builds. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | taken | The first minute's two lines stay a measure: the integrator reads them. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. Its sizing of the meadow is replaced by round 4's, as 16.1 item 7 says. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | Every string a player reads is held to `WORDS.md`, in every unit's rules. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. Two of its asks are answered by this round's words if the units close them (`T7-lamp-place`, the text half of `T7-sleep-words`). |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | The meadow's sizes are round 4's, chosen to hold Act 1. Its point on unseen seeds is T5's (LN65). |
| LN44 | taken | Drive Home's count is something the player builds: unit `work`. Its two more routes are A3's. |
| LN45 | not mine | A4's. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | taken | The rules stand. Names and the starter's scaler change, nothing else. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | taken | The rules are kept, the cards and terms take the new names, and the starter's scaler is round 4's. |
| LN51 | not mine | T3's and A3's. T3 answered it. |
| LN52 | not mine | Measured by T3 and placed at A2 (LN66). |
| LN53 | taken | Rule `light.order` and promise 27 (unit `course`). A Lampstone leaves its block in every place (unit `work`). |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | taken | `scales.ts`'s words and signature here. Unit `course` writes the body, wires it, and tests it. Topple is stated. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | T3's round 4, which this stage builds. |
| LN63 | not mine | A3's. The integrator reads the routes measure at the tool's own seed only. |
| LN64 | taken | The leaf with the mend and the term (unit `value`). The three sentences and the 13.12 row (unit `docs`). |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |

## Asks filed

| Id | To | What |
|---|---|---|
| `T4-drive-op` | graphics | Drive Home's op is `hitStanding` now. The client's `opLine` still draws `follow` (`+N←`) and fails `tsc`. Draw its count of things standing. |

## Done

- Read the brief, the late notes, T3 round 4's revise and referee reports, round 1's architect report, the synthesis's
  head and sections 2, 6 and 16 to 19, the r4 probe, the `scales` stand-ins, the contract's HJ section, the T4 steps,
  story section 12, and the lane's paths.
- Wrote the contract (above). Ran `tsc`, the moved tests, the forks file through T5's job, and the gate.
- Split the build into five units with no shared path, and filed one ask.

## Open, worst first

1. The game's client fails `tsc` on the renamed op until the graphics lane takes ask `T4-drive-op`. Band: none.

## Not done

- No rule is built. Each is a unit's.
- `mechanic.scales` fails until unit `course` wires `scales`. `promises.test.ts` fails until promise 27 is named.
- The first minute and the routes measure are not read on the module. That is the integrator's.
- The referee's findings 1 to 4 are routed: the routes at every seed and two more routes to A3 (LN63), the order
  line's margin and the Ice Cave to T5 (LN65), the first hand to A2 (LN66).
