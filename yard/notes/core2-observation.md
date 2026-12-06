# The observation the new screen draws (A4, 2026-12-04)

For the people who build the combat screen (audit 5.3, C1 to C4). Built on `yard-core2` in step A4 (`core2-a4.notes.md`). The types are in `packages/core/src/observe.ts`, `parts.ts`, `landing.ts` and `events.ts`; the content's staging types in `content.ts`. Example values are from the wine cellar, Big Sal's office and the staged test case in `packages/protocol/test/truth/stage.test.ts` (the 27 Act 1 cases run in a mechanical conversion until the content batches stage them: own plate, no opening, no bystanders, every spot 0.17).

A `Mark` is a spot on the picture: `0.4`, or `{ x: 0.12, lift: 0.1 }` (x as a share of the plate's width; lift raises it, as a share of its height).

## New on `EncounterView`

| Field | One line | Example |
|---|---|---|
| `stage.place` | The plate, mirrored for a reverse shot, and its ways in (rule 179's tells stand at one) | `{ plate: "bg/case/somebodys_been_in_her_room", mirror: false, ways: [{ id: "window", at: 0.86 }] }` |
| `stage.augie` | The step whose spot and pose Augie holds: the one he last put symbols on, or the first of the beat that opened since | `{ step: "the_board", at: 0.36, pose: "lens" }` |
| `stage.people` | Rule 184's bystanders: no plate, no ring, never a target; `name` is the hover | `[{ who: "landlady", name: "The landlady", at: 0.04 }]` |
| `stage.waiting` | Rule 184's waiting figures: enemies of a wave still to come, where they wait; `due` while their tell shows, so the rim lights | `[{ wave: 0, enemy: "truth_biter", name: "Bite", cast: null, at: { x: 0.84, lift: 0.2 }, due: true }]` |
| `stage.line` | Rule 175: the opening line, or the line of the beat that just opened, until your next action | `{ who: { by: "person", person: "landlady" }, name: "The landlady", says: "Two of them went up an hour ago." }` |
| `ifCleared` | Rules 180 to 182, for the aim preview: what a blow that clears the room brings; null in a case with no enemies | `{ then: "next", comes: [{ enemy: "sewer_rat", name: "Sewer Rat", count: 3 }], text: "3 Sewer Rats come in" }`; `{ then: "passed", comes: [], text: "the case is passed" }`; an elite's `{ then: "again", ... }` |
| `fightThrough` | Rule 181's fist (decision 5: drawn only once the last wave is in): how many stand; null in elites, bosses, no-enemy cases and while a wave is still to come | `{ standing: 3 }` |
| `incoming.bySource` | Rule 154 by who deals it (null: the Scene), in the order the hits land, so Block takes from the first | `[{ actor: 4, total: 1, afterBlock: 0 }]` |
| `incoming.unknown` | A hidden intent (V34f) or a card not yet seen, met at the end of your turn, can change it: the heart tag's "?" | `false` |
| `scene.tell.wave` | Which wave the tell is about | `0` |
| `scene.tell.at` | Where the tell stands: where the wave's figures wait, else its way in; null for the right edge | `{ x: 0.84, lift: 0.2 }` |

## New on `IntentView` (enemies' and the Scene's)

| Field | One line | Example |
|---|---|---|
| `nothing` | Rule 155 (decision 1): why the action would do nothing if you end your turn now: `falls` (its enemy will not live to act), `closes` (the case closes first), `noEffect` (an arrival at its cap, a count of 0, a full meter); its parts then all show 0. Null when it does something, and for Hesitate | Big Sal's Call the Boys with two Goons standing: `"noEffect"` |
| `parts` | What the action does, in order, each number as it lands if you end your turn now (rule 47). Empty for Hesitate | the Goon's Grab: `[{ part: "hit", how: "fist", hits: 1, perHit: 2, byThen: [] }, { part: "status", status: "exposed", stacks: 2, on: "you" }]` |

`text` stays for the log and the tooltip. For an action doing nothing now it is the action as written, so its cap shows: `"Call the Boys: 1 Goon arrives, up to 2 Goons"`.

The kinds of part (`PartView`, `packages/core/src/parts.ts`), shared by intents and steps' on-fill effects:

| `part` | Fields | Example |
|---|---|---|
| `hit` | `how` (fist, knife, club, hook, bite, bottle, gun, flame, water; null only for test content), `hits`, `perHit` (before Block), `byThen` | the Peacoat: `{ part: "hit", how: "fist", hits: 2, perHit: 7, byThen: [] }`, drawn "2×7" |
| `block` | `amount`, `to` (self or the enemy on its left) | `{ part: "block", amount: 6, to: "self" }` |
| `status` | `status`, `stacks`, `on` (you, self, enemies) | `{ part: "status", status: "grit", stacks: 1, on: "self" }` |
| `arrives` | `arrivals: { enemy, name, count }[]` after "up to N" | `{ part: "arrives", arrivals: [{ enemy: "goon", name: "Goon", count: 0 }] }` (dashed 0) |
| `flees` | `who` (self, all, or an enemy type), `count` | Leave: `{ part: "flees", who: "self", count: 1 }` |
| `junk` | `card`, `name`, `to` (discard, drawTop) | Rags: `{ part: "junk", card: "bruise", name: "Bruise", to: "discard" }` |
| `card` | `card`, `name` (rule 144) | none in Act 1 |
| `drinks` | `n` poured, after the cap (rule 143) | none in Act 1 yet (ruling 19 d's pourer) |
| `advance` | `n` boxes on the rival's meter | the Butler: `{ part: "advance", n: 1 }` |
| `rewrite` | `step`, `name`, `goals` (rules 44, 45) | the lights: `{ part: "rewrite", step: "search_the_study", name: "Search the study", goals: [{ goal: "symbols", accepts: ["lens"], count: 3 }] }` |
| `swap` | `actor` (null: the Scene), `from`, `to` action ids (rule 139) | Not a bull's tab, after `{ part: "flees", who: "jungle_buzzard", count: 1 }`: `{ part: "swap", actor: null, from: "second_buzzard", to: "quiet" }` |
| `call` | `arrivals` the next wave would bring (rules 138, 176) | on-fill only |
| `flag` | `flag` (rule 103) | `{ part: "flag", flag: "cufflink" }` |
| `reward` | `grant` (rule 43) | `{ part: "reward", grant: { grant: "gold", amount: 10 } }` |
| `heal` | `amount` | `{ part: "heal", amount: 4 }` |

`byThen` (rule 47; ui-v2 D5): a status a hit counts that differs from the screen now, as it stands when the hit lands: `[{ status: "exposed", on: "you", stacks: 0 }]` (your Exposed drops at the end of your turn).

## New on `StepView`

| Field | One line | Example |
|---|---|---|
| `goals` | Rule 37's ways as data: symbols, or one enemy to defeat with its cast name and whether it is down | `[{ goal: "symbols", accepts: ["lens", "book"], count: 3 }]`; `[{ goal: "defeat", enemy: "big_sal", cast: null, done: false }]` |
| `at`, `pose` | Where Augie works it and how he stands (nine poses, `force` for a boot step on an object, ruling 4) | `at: 0.4, pose: "lips"` |
| `onFillParts` | The on-fill effect as parts, for the tab of glyphs (ui-v2 D9), counts as if it filled now | Read the debts on the Ledger Cage's turn 1: `[{ part: "flees", who: "debtor", count: 1 }, { part: "swap", actor: "ragman", from: "call_in_a_debt", to: "count_it_twice" }]` |

`text` and `onFill` (sentences) stay for the log and the tooltip. The optional step (`OptionalStepView`) has `goals` and `onFillParts` but no spot: Augie works it where he stands.

## Removed

| Field | Replaced by |
|---|---|
| `EnemyView.idle` | the intent itself, with `nothing` set and its numbers 0 (rule 155, decision 1) |
| `scene.idle` | the same, on `scene.intent` |
| `IntentView.attack` (`{ perHit, hits }`) | the `hit` parts |
| `IntentView.byThen` (strings, "your Exposed 0") | each `hit` part's `byThen` |

Earlier steps removed `heatTurn`, `stalling` and Stalling's term of `incoming` (A1), and `steps` and `StepView.current` (A3, now `beats`).

## Not in the observation

- `turn` stays for relics, the log and the bots; the screen never draws it (the owner: "I don't want a timer.").
- Whether it rains is art data: the client reads it by plate key from the finals' manifest, as today (`rainsOn`). Encounter v2's `place.raining` is left out so the two cannot disagree.
- Who arrives in a tell carries no cast name (A2), and a waiting figure's cast is shown only when it is fixed: a face rolled from the cases closed (the Debtors) is chosen as it comes in.
- The art manifest's `people` images and per-plate `occluders` (the desk, the bed) come with the art (audit 5.5).

## Where a staged spend lands: `spendLanding(game, state, spend, optionalFirst)`

The staged spend is the client's, so the ghost pips come from a call beside `observe` (`packages/core/src/landing.ts`). Null when that end of turn is not legal. It runs rule 21's steps 2 to 6 on a public copy and does not stop at an arrival: a step that calls a wave mid-spend leaves the rest of the spend to land. The client's `previewSpend` already reads its `placed` and `filled` from it.

`{ steps: [{ step: "calm_her", optional: false, adds: 1, after: 1 }, { step: "find_the_bottle", optional: false, adds: 1, after: 1 }], filled: [{ step: "calm_her", optional: false }], hunch: 0, floor: 0, lost: 0, closes: false, certain: true }`

`certain` is false only when an end-of-turn effect draws or shuffles a card you have not seen.

## Events the screen animates

| Event | One line | Example |
|---|---|---|
| `encounterStarted.augie`, `.opening` | Where Augie stands and rule 175's opening line, said before your first turn (rule 95) | `{ e: "encounterStarted", ..., augie: "who_sent_you", opening: { who: { by: "person", person: "landlady" }, says: "..." } }` |
| `beatOpened` | Rule 183: the next beat opens; Augie walks to its first step; `place` and `people` are the beat's own when it changes them (null keeps them); `line` is said | `{ e: "beatOpened", beat: 1, augie: "the_stairs", place: { plate: "...", mirror: true, ways: [...] }, people: [], line: { who: { by: "augie" }, says: "Down we go." } }` |
| `stepWorked` | Augie goes to a step he puts symbols on, only when he moves | `{ e: "stepWorked", step: "the_board" }` |
| `waveIn.from` | Where the wave's enemies walk in from: where they waited, else their way in, else null for the right edge | `{ e: "waveIn", wave: 0, why: "turn", from: { x: 0.84, lift: 0.2 } }` |

Every event is in `playerEvents`; the fold's `View` follows Augie's step (Tier 0 checks it).
