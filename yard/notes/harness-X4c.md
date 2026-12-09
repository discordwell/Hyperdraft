# X4c: the second game's T4 asks, closed in the contract

The record of harness unit X4c, 2026-12-09, branch `yard-x4c` (cut from the trunk at `b1e835e66`, after delve's
mechanic stage). The contract is `docs/yard/harness/X4-contract.md` ("What X4c added"); the progress log is
`yard/notes/harness-X4c.notes.md`. Every new member is optional, names no game, and the first game states none of them.

## The asks, answered

Each line can be quoted as the ask's answer.

- **T4-tier-word**: answered by X4c: a card's tier reads in one place, core `tierMark` (observe.ts), carried on every
  face as `tierMark` and said by `cardLabel`: a module's `tierWord(tier)` makes a card read by its word, "Pick (slate)",
  with no "+", and with no word a card is marked "+" once for each tier above `Tuning.starterTier`; the text game's
  names, narration and card heads, the row names, the players' screens, the wiki and the client template's card read
  it, and delve's course states `tierWord: tierName`.
- **T4-mend-enemy**: answered by X4c: the intent operation `{ op: "mend", amount, target: self | named }` heals the
  actor or every enemy of a type on the board, never past its max HP, with a `mend` part on the intent that forecasts
  what lands, the narration "Aldous Stowe 1 mends 12, to 600.", the event `hp` (cause heal) on the enemy, and the
  searching players reading it through the state; delve's Stowe mends 12 at each move unless the kit holds dew, and
  kit.test's dew example is a test.
- **T4-won-fight**: answered by X4c: `Mechanic.cleared { most, say(es, s, heard) }` runs once no enemy stands and no
  written wave is left, before the room ends; what the say brings in holds the room open, `heard` is the winning Work's
  events so far, a module holds a room at most `most` times a fight (1 to `CLEARED_MOST`, 3; the gate holds it), and a
  risk module's say runs under L62; the fork's switch is not in delve's forks file, so the arm is not wired here: the
  steps for delve's next stage are below.
- **T4-fold-scaffold**: answered by X4c: the client template's engine (`harness/scaffold/client/engine.tsx`) and the
  shell's bench engine fold with `statusTableOf(game)`.
- **T4-fold-client**: answered by X4c: the client timeline takes `TimelineOptions.statuses`, which the store fills with
  `statusTableOf(game)`; the first game's table has the classic four's ids, so its replays are unchanged.

## What was built, item by item

Every new member and verb has a test on the fixture game (`packages/sim/test/contract/contract.test.ts`, "X4c 1" to
"X4c 7") or in its package, and each was planted away once and its test failed (the notes file lists each plant).

### 1. A card's tier, read right (T4-tier-word; the X4b check's open item 3)

- **Shape.** `Mechanic.tierWord?: (tier) => string`, the game's word for a tier, first module that states one. Core's
  `tierMark(game, card, tier)` (observe.ts) is the one reading: Junk reads by its name; a worded tier gives
  `{ word, plus: 0 }`; else `{ word: null, plus: tier - starterTier }` (never below 0). Every face carries it as
  `tierMark`; `cardLabel(face)` says it ("Pick (bluesilver)", "Jab+", "Jab++"); `cardOnScreen` names a row's cards by
  it. `upgraded` stays: it says which of the chassis's two faces a card plays.
- **Readers.** protocol `names.ts` (the deck lookup, take, buy, `whyNot`'s hand name), `narrate.ts` (card names),
  `text.ts` (card heads, the brief form's key, the scry window); the players' screens (`turns.ts`, `screen.ts`,
  `summary.ts`); core's row names (`endTurnNames`); the wiki (item 5); the client template's card (`table.tsx faceOf`:
  the word in the title, or the "+" marks with the last as the frame's own mark, which stays outside the part that
  shrinks).
- **Rejected.** A `label` string on the face (the shell's frame needs the "+" apart from the title); a per-card
  `tierWord(game, card, tier)` (a word names a tier, and Junk's having none is the chassis's rule); "bluesilver Pick"
  (the synthesis's own screen lines, `synthesis/example.txt`, read "Pick (slate)"); counting "+" from tier 0 with the
  starter's tier hidden some other way (one count is simpler, and the first game's start is 0 so nothing moves).
- **Delve, by tier** (scratch `tools/delve-tiers.ts`, at the head): the Fell's first hand reads "Pick (slate) #1: Hit
  5. On the seam's face, dig 2 in place of the rest.", "Mattock (slate) #3", "Drystone Wall (slate) #9"; a row reads
  "Work: Drystone Wall (slate) #9 on 1"; with four bluesilver ore the forge offers "Raise Mattock #3 to bluesilver (4
  bluesilver ore)" (its own words, already by tier); taking it narrates "Mattock (bluesilver) is upgraded." and the deck
  then lists "Mattock (bluesilver)" among the slate cards.

### 2. An enemy's mend (T4-mend-enemy)

- `MendOp { op: "mend", amount: Amount, target: self | named }`, allowed in intents (`ops.ts`, `ops/mend.ts`); verb
  `healEnemy` (engine/damage.ts). Its part `{ part: "mend", amount, who, name }` is what lands at the state the actor
  comes to act in, capped by the HP the target is missing (0, and the action shows as doing nothing, at full HP). The
  narration: "<enemy> mends N, to H." Its event: `hp`, cause "heal", on the enemy, which every fold and the first
  game's client already read. The client template draws it with the health glyph; the wiki with the heal chip; the
  first game's client names its symbol (one type-forced line in `symbols.ts`, no behaviour).
- Tests: the Tender (fixture) forecasts and mends the dummy, never past its max HP; an enemy mends itself; T2's leaf
  after a mend is worth less than the same leaf without one.
- **Delve's dew is real.** The document states it: section 12 ("Stowe mends from his tenders ... dew, his tenders stop
  mending him") and its simulation, from which the pack takes its foes "at its draft numbers": `sim.ts` `stowe.mends:
  12`, mended at each foes' turn, unresized, not when stone or just in, unless the kit holds dew.

### 3. A module's say as a cleared room would end (T4-won-fight)

- `Mechanic.cleared { most, say(es, s, heard) }`, runner `runCleared`, called by `waves.ts checkCleared` once no
  written wave is left and before the room ends (won, or rule 182's last wave again). Defining then risk; a risk say
  under the L62 comparison. A say that brings someone in holds the room open and is counted in
  `EncounterState.held` (absent until one does); a module holds a room at most `most` times a fight; `CLEARED_MOST` is
  3. `heard` is the defining module's public events of the turn end that cleared the room, as far as it went: the room
  clears mid-Work, before the risk module's `turnEnd` hears that Work, so without it a dig on the winning turn could
  never be billed (the design's `sim.ts` counts the winning Work's noise before its win check).
- The screen's "Clear the room" line comes from the engine's own kill path on a copy, so it names what a say brings.
- The first game's modules state no say, so its rooms end exactly as before (the digest and the trace).
- **Delve's second arm is not wired**: `games/delve/bible/forks.json` names no switch for it. What delve's next stage
  does:
  1. Add `wonFight: "cancels" | "comes"` to `NoiseTuning` (`mechanics/types.ts`), `"cancels"` in `NOISE_TUNING`, held
     by the noise's `tuningFaults`.
  2. Give `noise` `cleared: { most: 1, say }`: under `"comes"`, count the units of `heard` as `turnEnd` does; if they
     reach a new mark, set `n.marks` to it (so `turnEnd`, which hears the same Work after, wakes nothing twice) and add
     that mark's arrival to what comes; then bring in every arrival in `n.told` and the owed one at once, each as
     `turnStart` brings one (`addEnemy` with the weight's `hp`, its Rise by `changeStacks`), `n.told = []`,
     `n.owed = null`, emitting `arrived`. Under `"cancels"`, do nothing.
  3. Word rule `noise.won` by the switch. `value`'s "0 once won" stays right: under `"comes"` a fight with something
     told is not won until it has come and fallen.
  4. In `forks.json` `won-fight`: an arm `{ "name": "told-comes", "sets": { "tuning.mech.noise.wonFight": "comes" } }`
     beside `as-decided`, and drop the `waits` line; in `test/noise.test.ts`, promise 10's examples under each arm.
     (The X4c check: also add its chunk to `job.chunks`, `won-fight-told-comes`, a copy of `won-fight-as-decided` with
     `--arm told-comes`, and raise `job.arms` to 27; without them `test/forks.test.ts` fails "runs each arm of each fork
     once". These steps played in a scratch copy are `notes/x4c-check-tools/x4cwon-arm.patch`.)

### 4. The game's status table in every fold (T4-fold-scaffold, T4-fold-client)

The template's and the bench's folds pass `statusTableOf(game)`; the client timeline has `TimelineOptions.statuses`
(and `layoutReplay`'s and `foldOne`'s last parameter), which the store fills from its game. Tests on a game with a status
of its own ("rise"): `packages/shell/test/fold-statuses.test.ts` (the scaffold's pack through a mock, as the shell
imports no engine) and `packages/client/test/shared/fold-statuses.test.ts` (the timeline, and the store's). The first
game's client is otherwise unchanged.

### 5. The wiki (the X4b check's open item 4)

`CardFacts` gains `name` and `upgradedName` (labels at the starting tier and one up) and `tiers` (a module-worded card's
words at every tier from 0 to the top, each named as item 1 names it); its face is named so; the card page lists the
tiers; a game with no energy pool has no Cost row, no cost filter or sort in the cards index, and no cost column in the
manual; the text check reads a module-worded card at every tier by the module's words (`cardFaces`). The first game's
built wiki is byte for byte the base's (365 files).

### 6. A Study that never ends the day (regression)

Reproduced: with `studyUpgrades` 0 a Study opened at `left: 0`, its first upgrade took `left` to -1, and the count's
`=== 0` never held again, so it raised card after card. Fixed at the cause: a Study with none to make ends the day as
it opens, and `studyActions` lists upgrades only while `left > 0`. Two regression tests in
`packages/core/test/run/off-duty.test.ts`, both failing at the base.

### 7. The nits

- **The room's lines** say the game's word (`Words.pass` and `passed`: the chassis's "win"/"won", the first game's
  "pass"/"passed") and name a rule only where `Words.ruleNumbers` says so (the first game's; the chassis's and the probe
  game's are false): "Clear the room and the fight is won.", "beat the 2 standing to win the fight.", "just in, does not
  act this turn; next turn: ...", the waiting and tell lines.
- **No window** for a game with no card that scries: `unusedParts` names `window`, and the text game prints no Window
  line.
- **The module value inside the won leaf's target** is held: two open leaves 1000 HP of module value apart stay 1000
  apart (taken out of `underTheWin`'s target, they are squashed together).
- **Acts between fights after the day's own**: on a day whose only action is letting it pass, `walkBeat` is listed
  first and the module's acts after it.

### 8. The gate

`mechanic.contract` holds, where a break would be silent: a module's tier word is a word at every tier from 0 to the
top; `cleared.most` is a whole number from 1 to `CLEARED_MOST`; at every fight state its walks reach, the probe fells the
room on a copy (waves spent, the fight ordinary) until it ends, so a say that never lets it end fails, and a risk
module's say that writes the defining module's state fails L62; every enemy's or Scene's mend names the actor (an
enemy) or an enemy the game has. `notFunctions` covers `tierWord` and `cleared.say`. Six new gate tests
(`harness/test/mechanic-contract.test.ts`), each failing with its hold taken out. `docs/yard/harness/X4-contract.md`
and the T4 steps in `yard/notes/harness-X4.md` are the contract as it stands.

## What I changed in the second game

All small, each named by an ask or forced by a harness change:

| File | Change | Why |
|---|---|---|
| `mechanics/course/index.ts` | `tierWord: tierName` | T4-tier-word: the module's word for a tier |
| `content/foes.ts` | Stowe `mends: 12`; each of his moves ends with `unless(dew, mend self 12)` | T4-mend-enemy: the stand-in the header said was left out; written after the move's parts so `forks.json`'s content paths into Stowe's effects (arm `four-four-five`) stay where they were, and his parts read nothing of his health |
| `content/kit.ts` | the comment that dew waits | it no longer waits |
| `test/kit.test.ts` | the dew `it.todo` is a test: Stowe 50 down mends 12 at his first blow, 0 with dew | T4-mend-enemy's waiting example |
| `test/course.test.ts`, `test/pack.test.ts` | promise 2's `unused` held as containing energy, Drunk and the spend limit, not exactly them | the harness now also names `window` for delve (item 7) |

## Checks

At the final head `fb4ffc5a7` (the trunk `ec376b7d1` merged) unless said:

| Check | Result |
|---|---|
| `pnpm typecheck` | clean |
| The contract's tests (`packages/sim/test/contract/contract.test.ts`) | 77 pass (X4c 1 to 7 are 21 of them) |
| The gate's tests (`harness/test/mechanic-contract.test.ts`) | 28 pass; each new hold planted away fails its test |
| Delve's own tests (`games/delve/test`) | 13 files, 246 pass, no todo left |
| `pnpm yard check --stage T4 --game delve --runs <scratch>` | `mechanic.contract` pass, examined 7; the verdict file in the scratch folder, not under `yard/runs` |
| `pnpm game --workers 2` (the first game) | ok in 286.6 s, 38 steps; fast tests 3896 pass; harness tests 194; the wiki check; `yard ledger check` ok |
| The first game's text (`bin/text-digest.ts --against`, 101 items, 2 workers) | the same text as the base `b1e835e66` (recorded in a scratch worktree): at `ccd50c7c1`, 1035.1 s, and at the final head, 952.1 s |
| The first game's play (the trace gate, `bin/trace.ts --workers 2`) | at `219012dbd` (the final engine code; the trunk merge after it changed no engine file): 101 items, 0 differ, identical, 877.3 s |
| The first game's wiki, built at the base and the head | byte for byte the same, 365 files |
| The shell's tests | 220 pass (one failure at the base, the first game's title matched inside a word, is the trunk's fix) |
| The first game's client tests (`vitest run packages/client`, 2 workers) | 605 pass, 1 skipped, with its frames recorded at the head (`pnpm game:frames --workers 2`, ok in 2541.3 s); without them 8 fail at the head and the same 8 at the base |

Plants: every new member, verb, fix and gate hold was taken out once, alone, and the test that holds it failed (the
notes file lists each). The two regression tests for the Study fault fail at the base.

## Open

1. **Delve's `won-fight` second arm** waits on delve's next stage, which adds the noise's switch and say (item 3's
   four steps); the core path it needed exists.
2. **Rule numbers elsewhere in the text game.** Only the room's lines follow `Words.ruleNumbers`. Other lines still cite
   the first game's rules on any game: the board's (rules 109, 110, 116, 120, 122, 132), the drink and step lines
   (rules 28, 29, 81, 165 to 172; a game without those parts never shows them), "does nothing now (rule 155)", the
   counts "by then, rule 47", and core's refusal reasons ("(rule 15)"). Delve's own canPlay reason says "(rule
   course.width)", which is the game's words, not the harness's.
3. **A reward's offer is tier 0 or 1 whatever the starting tier** (core `rollOffer`, the Fence at 0): on delve a card
   won is bare, below the slate starter. It now reads "Pick (bare)", so it is visible, but whether an offer should start
   at the game's starting tier is the game's to say (A3's), and no ask names it.
4. **Not run:** `pnpm game:soak` (delve's whole runs; Stowe now mends, which a soak reaches only in its Act 3 runs).
