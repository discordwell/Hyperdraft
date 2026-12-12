# A3 r1 p1: author-11-p-noise, part P-noise

Seat `author-11-p-noise`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`. Lane:
`yard-trunk-lanes/gameplay` at `f364e58e6`, uncommitted (the stage's end commits). Notes: `run/notes/A3-r1p1-author-11-p-noise.md`.
Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p1/author-11-p-noise/`.

## 1. What was built

All in P-noise's paths (`content/pool/skeleton.ts` `PARTS["P-noise"]`):

- **The ops** (`mechanics/course/ops/noise.ts`), none a stub now:
  - `repeat` (S36, Deep Echo): the next block gets one extra fire for each of its count. The count is read through
    `x.count`, so `marks` is P-counts's one reader. Its marks are those the noise held before this Work. The extra fires
    go in `WorkScratch.extra`, so they stack with a Swing Through.
  - `noise` (S42): the card rings `n` times as it fires. Each ring is one `rang`, named by the card and its block, so
    a Swing Through rings it twice over and Rings of Felt quiets it.
  - `hush` (S43, Hush): calls the port's `hush(n)`.
  - Words: "The next card fires once more for each time the dark has heard you this fight", "It makes 3 noise as it
    fires" and "The noise falls by 3, this Work's own noise included". Read rendered through `cardText` for Deep Echo,
    Hush, Keld's Mark, Feather and Plug and Staggered Stones.
  - `worth` is 0 for all three: no card that stands holds them. The leaf prices the noise as the noise module prices
    it.
  - `scales`: Deep Echo grows with `course:times the dark has heard you this fight`; the other two grow with nothing.
- **The port** (`noisePort`):
  - `marks` and `arrived` read the noise's state through its exports, `marksOf` and `arrivedOf`.
  - `hush` emits the course's public event `hushed`. The course writes no noise state (promise 11).
- **The lines** (`client/ops/noise.tsx`): `{twice}+1×{count} →` (laid: `{twice}+2 →`), `+3{noise}` and `−3{noise}`.
- **The noise module** (`mechanics/noise/index.ts`):
  - It hears `hushed`. A Work's noise is summed as the Work ends, so a Hush cancels its Work's noise wherever it lies
    in the row.
  - The fight's noise never falls below the last mark passed. A hush takes back no time the dark heard you (new rule
    `noise.hush`).
  - It records each arrival's uid and level (S44; `NoiseFight.came`).
  - It reads the eight noise keepsakes and the noise's side of two boss keepsakes by id at their points:
    - `noise@mark`:
      - Felt Boots: the fight's first mark wakes nothing, and the log says "but nothing wakes this time".
      - Loud Hammer: Guard 10 for each mark.
      - Cracked Bell: every foe gains Cracks 5 for each mark. `noise.check` asks a pack that offers it to state Cracks.
    - `noise@told`, Listening Stick: arrivals come one level lower. The view gains `after`, the arrival after the next,
      and the narration adds its line.
    - `noise@actCount`, Sacking Cloth: ring noise is kept in the fight's `rung` and left out of the act's count.
    - `noise@arrivalFelled`:
      - Toll Jar: 4 gold for each level of each arrival felled, paid at the noise's close.
      - Rope and Bell: `noiseOre(es)` gives 1 ore for each arrival felled. The course pays it (see open, item 1).
    - `noise@ring`, Rings of Felt: in a Work that fired a Muffle, no `rang` is heard. It reads the `fired` events and
      the card's own `mech.course` data.
    - Night's Bargain: every arrival comes two levels higher.
    - Bottomless Sack: every fight opens one level higher, so its tell shows on the first turn. The view's `carried`
      counts only the act's own share.
  - `writes` gains `block` and `gold`.
- **The keepsakes** (`mechanics/noise/keepsakes.ts`):
  - Eight `RelicDef`s with no passives. Their `says` is built from the noise's tuning (T10).
  - `NOISE_KEEPSAKES` is already joined by P-keepsakes in `content/keepsakes/index.ts`.
  - The numbers (`loudGuard`, `bellCracks`, `ropeOre`, `tollGold`, `stickLower`, `sackLevels`, `bargainLevels`) are
    under `tuning.mech.noise` (`NoiseTuningAll`), so a variant reaches each by path. P-keepsakes's words for Bottomless
    Sack and Night's Bargain already read `sackLevels` and `bargainLevels`.

## 2. Tests

- `test/pool/noise.test.ts`, 11 pass:
  - The contract's 4 (S36, S42, S43, S44).
  - Repeat with no marks, and stacked with a Swing Through.
  - Each ring named by its card and block, and rung twice over.
  - Hush makes no course event of its own.
  - The three ops' words, and their scales.
  - On the pack's first fight through the real port: Hush's `hushed` heard and the noise lowered; Deep Echo firing the
    Pick three times at two marks.
- `test/noise.test.ts`, 59 pass. The 43 tests from before still pass. The rules list now holds `noise.hush`. 16 tests are
  new:
  - Hush: summed with its Work, floored at the last mark, and taken off the act's count. The port's `hushed` is heard.
  - Arrivals: recorded and read by the port, and gone once felled. A foe the room began with is not one.
  - Each of the ten keepsake effects, plus the keepsakes' skeleton and words.
- Also run:
  - `client/test/pool-lines.test.tsx`: 2/2.
  - `tsc` is clean on the game, its client, the client tests and `tsconfig.test.json`. The one error left is in
    P-roads's `work.ts`, which is still being written.
  - Checks in the lane, all pass: `mechanic.contract` (examined 9), `engine.text-from-data`,
    `engine.player-text-words`.
- No defect was found, so no regression test was owed.

## 3. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A hush reaches the noise as the course's event `hushed`, which the noise hears at the turn's end | the course's port writes `enc.mech.noise` through a noise export | promise 11: the course writes none of the noise's state; `COURSE_EVENTS.hushed` exists for it | write `heard` from `noisePort.hush` |
| A Work's noise is summed as it ends (a hush anywhere in the row cancels that Work's noise), floored at the last mark passed | heard in row order, or no floor | marks were already counted at the Work's end; without the floor the rim's "N of 3" would show a count that is not true | drop the floor in `hear` |
| A card's `noise` rings are spikes' rings for every reader: Rings of Felt, Sacking Cloth, the act's count | a ring of its own kind | S42 says "heard as rings"; the test asks for `rang` 1 per ring | give the op its own event |
| Felt Boots spares the first Work that passes a mark, which still counts as a mark (for Deep Echo and Echo Stone) | not counted as a mark | the draft: "nothing wakes", not "nothing is heard" | skip `n.marks += passed` when spared |
| Loud Hammer and Cracked Bell act once per mark passed, not once per Work | once per Work | "each time the dark hears you", the same count Deep Echo reads | multiply by 1 in `marked` |
| Listening Stick lowers every arrival by one level (never below 1) and shows the arrival after the next | show two told arrivals only | the draft: "the next two arrivals, each a level lower" | `stickLower` 0 |
| Bottomless Sack's extra level brings the first-turn tell, as the act's count's level does | a level with no tell | rule noise.act-count ties a fight's opening level to its tell; P1 keeps the steep cost | set `owed` from the act's level only |
| Toll Jar and Rope and Bell pay at a won fight, for every arrival that came | pay as each one falls | a fight is won only when no foe stands, and a lost fight ends the run | count at turn ends |
| Keepsake numbers live in the noise's tuning (`NoiseTuningAll`) and not in `types.ts` | add them to `NoiseTuning` in `types.ts` | `types.ts` is the contract's file | the integrator moves `NoiseKeepsakeTuning` into `NoiseTuning` |
| `NoiseFight` widens `NoiseState` locally with `came` and `rung`, both optional | add them to `types.ts` | the same reason; an older save reads as none | the integrator moves them |
| The card words and the line for `noise` say the pack's ring (`NOISE_TUNING`) | the game's ring | `Say` carries no game and no noise tuning | see open, item 2 |

## 4. Open, worst first

1. **Rope and Bell pays no ore until it is joined.** The ore is the course's run state, so the noise may not write it
   (L62). `noiseOre(es)` says how much. It needs one line at P-keepsakes's `close` point in
   `mechanics/course/keepsakes.ts`: `x.n + ... + (x.es === undefined ? 0 : noiseOre(x.es))`. That file is P-keepsakes's,
   and the integrator joins it. Until then the keepsake's words are not true.
2. **The `noise` op's words follow the pack's ring, not the game's.** Under the variant `ring-and-a-half` the card would
   say 3 noise where it makes 4.5. The fix is for `Say` to carry `ring` from `noiseWords(game)`: two lines in P-roads's
   `words.ts`.

## 5. Left

- For the integrator, `types.ts` docs (the contract's file):
  - `COURSE_EVENTS` still says "the noise hears `dug` and `rang` and nothing else". It now also hears `hushed`, and
    `fired` only for Rings of Felt.
  - `NoiseState` and `NoiseTuning` could take the fields this part keeps locally (`came`, `rung`, the keepsake
    numbers).
- The client (P-roads's) reads a told arrival as "carried" when its level equals `view.carried`. That is exact without
  keepsakes and with Night's Bargain. With Listening Stick at level 1, a carried tell and one this fight woke can share a
  level. A per-told flag would be exact.
- Theory, not yet measured (LN86): the leaf prices noise only as told or owed arrivals. Hush, when no mark is near, and
  its lowering of the act's count are not priced. If the dud census reads Hush as paying nothing, test this cause
  first.
- The fire census, the routes, the dud census, growth and the lab run on the joined pool. They are the integrator's.
- `T5-first-minute` and `T5-lightroom-want` are the stage's measures on the built pool (the integrator's, and
  P-lamplight's for the light). This part neither answers nor declines them.
- LN30's arrivals in long fights go to A4 by the integrator's ask (LN167). This part builds that row's pool answers:
  Hush, and the `arrived` record Ambush strikes.

## 6. Late notes

144 rows, LN1 to LN168, read at the start, at each append to the notes and before this report. Unchanged while
working. The result lists every row.
