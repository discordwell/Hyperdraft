# G2 r1 p0, unit-1-fixtures: the three-act fixture

Lane: the graphics lane of beast, on the architect's contract. Notes: `run/notes/G2-r1p0-unit-1-fixtures.md`. Nothing
is committed. Paths written: `yard/games/beast/client/fixtures.ts`, `yard/games/beast/client/engine.tsx`,
`yard/games/beast/client/test/fixtures.test.tsx`, `yard/games/beast/client/test/engine.test.tsx`.

## What the fixture holds

`gameOf(s)` and `gameAt(o)` give the pack under the run's tuning, and add the three acts when the run holds
`ACTS_FIXTURE`. The pack's own content is unchanged. The fixture adds:

- **Acts 2 and 3** (*The Offices*, *The Yard*): 34 rooms, one for each of the bible's own scenes with a stop (the cold
  opens, the middle room, the last guard post, the pool, the Hard rooms and the follow-ups). Each room keeps its scene's
  title, his ways in and out, its row and what it follows. Each holds two or three of the pack's eight things, at Act 1's
  size (`ROOMS`).
- **The bosses.** `FIXTURE.cases.director` (the Director and two guards; she has the Hall Monitor's numbers). And
  `FIXTURE.cases.gate`, *The Front Gate*: SCP-3125, with the Counting Man's numbers and no count, plus one slot for each
  Hard room of the three acts, each by the flag that room sets when walked past. The bosses' moves have names of their
  own.
- **The seams**, as content writes them, with the bible's lines as written, two to a picture: Act 1's `closing`
  (a1-close), Act 2's `opening` and `closing`, Act 3's `opening` and its `ending` (Day One, 7 pictures).
- **The row scenes** of Acts 2 and 3: the call and home on row 1, the middle room's and the last guard post's lines
  before their fights, and *One at a Time* on the gate's row, so it plays as he leaves the Rest row.
- **Three boss trophies**, `FIXTURE.trophies`, rarity `boss`, from the Counting Man's room. Each works through a core
  static, so its words are true: *A Brick off Its Wall* ("You draw one more card each turn."), *The Peephole* ("Every
  card reward shows one more card."), *The Night Shift's Thermos* ("After each fight you win, you heal 5 health.").
- **`RUTH_HELD`**, set when Act 2's middle room (*Held*) closes. Each later Hard room has a flag, named as Act 1's are.
- **The people** the later scenes need that the pack lacks: the Porter, the Thing from the Bottom, office security and
  Gus.

The builders:

- `fixtureRun(setup)` is the engine's own new run with a fresh profile, plus the flag. Its content hash is the pack's.
- `putOnFixture(s)` adds the flag to a state in Act 1.
- `atAct(s, act, walked)` starts the act as core's `endDay` does, without the seam and its heal. The state it returns
  is already in the act's cold open fight, because row 1 has one stop and core goes straight on. The row's scenes
  show over that fight. `walked` sets the flags of the first n Hard rooms of the acts before, in act order.

`engine.tsx`: `played` is now `gameOf`. `marks` reads `gameAt(before)`. `newRun` and `contentHash` are unchanged.

## For the other units

- **Contract additions** (both are additions; nothing changed shape):
  - `FIXTURE.enemies` gives `{ director, scp3125 }`.
  - `gameAt` also takes a state's run, whose tuning is a string. `ahead.test.tsx` passes a `GameState`.
- **Stand-in keys for `look`** (no new picture made, LN193 and LN200):
  - **Backdrops:** `bg/case/beast_fx_<scene key with _>` for each room, plus `bg/case/beast_fx_director` and
    `bg/case/beast_fx_gate`.
  - **Scene panels:** `scene/a1-close`, `scene/a2-open`, `scene/a2-call`, `scene/a2-home`, `scene/a2-mid`,
    `scene/a2-late`, `scene/a2-close`, `scene/a3-open`, `scene/a3-home`, `scene/a3-mid`, `scene/a3-late`,
    `scene/a3-room`, `scene/a3-end`.
  - **Figures:** the enemies `beast_fx_director` and `beast_fx_scp3125`.
  - **Trophies:** the relics `beast_fx_trophy_1` to `_3`.
- **For `frames`**, measured with facts.tsx's winning deck, played by the sim's t2 bot on Regular. Every fixture room
  was won 6 of 6, at Act 1's costs (the Control Room 29 health, the Director 19, the Counting Man 23). The gate depends
  on how many Hard rooms were walked past:

  | Walked past | Won (of 10) | Health lost |
  |---|---|---|
  | 0 | 10 | 10 |
  | 1 | 10 | 25 |
  | 2, from full health | 5 | 59 |
  | 2, from 50 health | 0 | |
  | 3 | 0 | |

  A walk through Act 3 that starts with `atAct(s, 3, 2)` and passes more Hard rooms on the way meets a gate it does not
  win (ask `G2-gate-crowd`). `atAct` keeps health as it is, so a state taken after a lost run reaches Act 3 with none.

## Tests

- `test/fixtures.test.tsx`, 16 tests:
  - No new run or step of the pack's own runs names the fixture, under every tuning.
  - The fixture's run is the engine's run plus the flag, and keeps the flag through 40 steps.
  - `gameOf` of a pack state is the pack.
  - Act 1's plan is the pack's on 40 seeds.
  - The plans of Acts 2 and 3 meet `mapFaults` on 40 seeds each.
  - Every room has its own name, and every room of the bible's later acts is held.
  - Act 1's boss offers the three trophies and a leave, then a seam with the bible's lines and Act 2's plan. On the
    pack, the same win ends the run.
  - Ruth is held after Act 2's middle room, and not before it or in Act 3.
  - The gate holds SCP-3125 and the walked-past things, and comes after *One at a Time*.
  - Winning the gate ends the run with Day One's lines.
- `test/engine.test.tsx`, new test "a run on the fixture": a later act's fight is marked by its own name, and its keys
  replay.
- Regressions, each checked to fail without its fix:
  - The marks read the pack, so a later act's fight was named by its id ("beast_fx_a2_meeting").
  - The bible's Act 3 has no Unknown room below row 5, so most Act 3 plans broke `mapFaults` ("2a is a odd with no
    case").
- Both `tsc` projects are clean. My two files pass 36 of 36. The whole client suite passes 371 of 376 with the other
  units mid-work. None of the five failures is in these paths: the frames script's Act 2 and Act 3 walk (facts,
  screens) and one `look.test`.

## Asks filed

| Id | To | About |
|---|---|---|
| `G2-act3-unknown` | gameplay | Act 3's Unknown rooms stand from row 5 in the bible, and the plan puts them from row 2. The fixture puts *The Radio Room* on row 2. |
| `G2-cell-act` | gameplay | A cell records its row and not its act, so on three acts the chalked days on its door count wrong (`engine.tsx` `blockOf`). |
| `G2-gate-crowd` | gameplay | How many things come through the gate at once, with the table above. |

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| Later rooms are the bible's own scenes, with the pack's things in them | Act 1's pieces under new ids (the architect) | `behind.ts` finds a walked-past stop's case by name, so duplicate names would set two flags. The map names the middle room and the guard post, and the row scenes are each act's own. | `fixtures.ts` `placed`: copy `PIECES` at act N |
| A kind's lowest room in an act stands on the kind's first row | The bible's rows as written | Test: without it, most Act 3 plans fail `mapFaults` | Remove the clamp in `placed` once `G2-act3-unknown` is answered |
| Boss trophies work through core statics (draw, offer size, heal after a fight) | Words with no effect (delve's keepsakes) | Words with no effect would tell a player something false | `TROPHIES` |
| The gate's walked-past things all come in the first wave, with no cap | Waves or a cap | Story 6.2 gives the count to A4. Draft-codex's bar: every thing marked is shown. | `GATE`; ask `G2-gate-crowd` |
| The Director has the Hall Monitor's numbers; SCP-3125 has the Counting Man's, without its count; both bosses' moves are renamed | New numbers | "On the nearest thing the pack has" (the architect). The count belongs to the Counting Man. | `bossesOf` |
| Cutscene lines go two to a picture, so Day One has 7 pictures | One picture per cutscene; the bible's "eleven panels" | `EndingSays` holds two lines. The pack's row scenes are made the same way. | `panelsOf` |
| `atAct` keeps health and enters the cold open | Healing; stopping on the board | The contract says "health kept". Core goes straight on from a row with one stop. | `atAct` |

## Done, and open

**Done:**

- The fixture's content and its builders.
- The engine on `gameOf`.
- 16 new fixture tests and one engine test.
- Three asks filed.

**Open:**

- `G2-gate-crowd`: with two or more Hard rooms walked past, the gate is hard to win or cannot be won, which the
  frames' Act 3 walk meets.
- `G2-cell-act`: on the fixture, a cell from an earlier act shows the wrong number of days.
- The Unknown-room clamp stays until `G2-act3-unknown` is answered.
