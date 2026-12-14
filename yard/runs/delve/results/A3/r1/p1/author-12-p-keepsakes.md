# A3 r1 p1: author-12-p-keepsakes, the keepsakes

Seat `author-12-p-keepsakes`, part P-keepsakes of stage A3 (the pool) of `delve`, round 1, part 1, shape `author`. Lane:
`yard-trunk-lanes/gameplay` at `f364e58e6`, uncommitted (the stage's end commits). Notes:
`run/notes/A3-r1p1-author-12-p-keepsakes.md`. Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p1/author-12-p-keepsakes/`
(the join patch `work-joins.patch`, the joined and plain suite logs in `join/`, the soak `soak.ts`; the client A/B's counts are in the notes).

## 1. In short

- **46 keepsakes written**, each a core `RelicDef` at its skeleton name and rarity, with words (`says`) built from the
  numbers it plays with (`KEEP`). 39 are in the pack; 7 are written and held out (`WAITING`) because nothing in the game
  reads them yet. P-noise's 8 are joined into the pack in the skeleton's order: the pack holds 47 keepsakes.
- **How each acts.** 13 through core's passives (no course call needed). 26 at the course's points through
  `atPoint`. P-rules has wired every point outside the Work. The 12 keepsakes the Work reads need two one-line joins,
  proved in scratch.
- **Tests.** `test/pool/keepsakes.test.ts`: 46 tests, 41 pass. The 5 that fail wait on the Work joins (section 4).
  With the joins applied in a scratch copy, all 46 pass, and the delve and client suites lose no test.
- **Checks in the lane**, all pass: `engine.text-from-data` (167 examined), `engine.player-text-words` (586),
  `mechanic.contract`. Soak: 360 fights on Hard with every keepsake held under random play: 0 errors.

## 2. What was built

| File | What it holds |
|---|---|
| `mechanics/course/keepsakes.ts` | `KEEP` (every number), `KEEPSAKE_WORDS` (words from those numbers; Bottomless Sack's and Night's Bargain's noise side read from P-noise's `NOISE_TUNING`), `POINTS` and `CALLERS` (what each point's number is and who calls it), `atPoint`, and the helpers the Work's joins use: `withHeld`/`heldInWork`, `keptData`/`keptRow`, `atWorkStart`, `openFace` |
| `content/keepsakes/core.ts` | the passives core carries |
| `content/keepsakes/index.ts` | `KEEPSAKES` (the pack's, with P-noise's joined), `WAITING`, `WAITS` (the ask each waits on) |
| `test/pool/keepsakes.test.ts` | the contract's two tests (waiting ones read from `WAITING`), and each keepsake played: in a real fight of the pack, at its point alone, and through the Work |

How each keepsake acts:

- **Core passives (13):** Bread Crock, Sheepskin Vest, Bag of Wedges, Heavy Gloves, Cold Chisel, Glass of Glowworms,
  Pack Saddle, Trophy Tooth, Lucky Coin. Also Hobnail Boots (a draw as the fight opens), Heavy Pack's two cards
  (`drawPerTurn`, which the course's draw adds), Sun-Stone's Rise on every foe, and Every Colour of Stone (two
  `statusApplied` triggers).
- **Points outside the Work, wired by P-rules (14):**
  - `fightStart`: Stone Annex +2 blocks; the Mallet's Cairn on block 1, the Crook's Drystone Wall on the first free
    block and Ever-Lit Stone's Lampstone beside the course, each made by `createCard` with lifetime `encounter` and
    waiting in the exhausted pile while it stands; Sun-Stone's lit fight.
  - `seam`: Bottomless Sack. `close`: Ore Sack, and Heavy Pack's Rubble. `turnStart`: Splitting Wedges' tick.
  - `rime`: Salt Pouch. `foeHit`: Hard Hat. `reveal`: Pocket Mirror. `snap`: Leather Apron. `hit`: Stonemason's
    Gloves.
  - `forge` and `past`: Keld's File, Heavy Hammer's prices, Keld's Old Apron.
  - `workEnd`, the rings: Ever-Lit Stone, Double Hook's noise, the Mallet's Cairn, Stone Annex, Splitting Wedges,
    Mason's Plumb.
- **Read in the Work (12), waiting on the joins:** Plumb Line, Echo Stone, Tinker's Box, Night's Bargain's tiers,
  Heavy Hammer's tiers (`workStart`); Double Hook's fire (`fires`); Bellows Chain (`temper`); Mossy Cairn (`face`);
  Mason's Plumb's count (`foldFrom`); Keld's Stamp (`worked`, `digs`); Pick Strap (`dig`); Dovetail Gauge (`footing`).
- **Held out (7):**
  - Notched Stick waits on ask `A1-bread`.
  - Lucky Stone, Tansy's Ledger, Iron Ration and Pedlar's Scale wait on ask `A3-run-keepsakes`.
  - Keld's Tongs and Keld's Good Stone wait on `A3-bench-keepsakes`, filed this round. Keld's bench is core's prize
    stop, and no relic changes what a prize stop gives.

## 3. Points and callers (`CALLERS`, as wired now)

| Point | Keepsakes | Caller | Wired |
|---|---|---|---|
| fightStart, seam | Annex, Mallet, Crook, Ever-Lit, Sun-Stone; Bottomless | `course/index.ts` init | yes (P-rules) |
| workEnd, turnStart, close, rime, foeHit, reveal | rings; Splitting; Ore Sack, Heavy Pack; Salt Pouch; Hard Hat; Pocket Mirror | `course/index.ts` | yes (P-rules) |
| snap, hit | Leather Apron; Stonemason's Gloves | `course/port.ts` | yes (P-rules) |
| forge, past | File, Heavy Hammer; Old Apron | `course/forge.ts` payWith | yes (P-rules) |
| dig, digs | Pick Strap; Keld's Stamp | `ops/dig.ts` with `heldBy(r)` | yes (P-lode); needs the rules to carry `held` |
| workStart, fires, temper | Plumb, Echo, Box, Bargain, Hammer; Double Hook; Bellows | `work.ts`: `atWorkStart(x)` | no (P-roads) |
| face | Mossy Cairn | `work.ts`: `face: () => openFace(c, r)` | no (P-roads) |
| foldFrom, worked | Mason's Plumb; Keld's Stamp | the rules' data and the row's (`withHeld`, `keptRow`) | no (P-rules) |
| footing | Dovetail Gauge | `ops/counts.ts` footings | no (P-counts) |
| firstHand, draw, bench, status, count | none: core carries Hobnails, Heavy Pack, Every Colour | (P-rules calls firstHand and draw) | identity |

## 4. The joins the Work needs (the integrator's, or the parts' if they land first)

The Work reads the fight only through its port and rules, and the contract's `WorkRules` names no keepsakes. These
lines carry them. They are proved in scratch (`work-joins.patch`): with them my 46 tests pass, the delve suite goes
from 36 failing to 31 (only my 5), and the client suite is unchanged (40 and 40, all from other parts' work in
progress).

```ts
// course/index.ts turnEnd, and forecast.ts likewise (P-rules)
const r = withHeld(workRules(es.game, c.place), es.run.relics);
const laid = keptRow(es.run.relics, laidCards(es, row, r.t));
// course/work.ts, after the WorkCtx `x` (P-roads)
face: () => openFace(c, r),   // in x, in place of faceOf(c)
atWorkStart(x);
// course/ops/counts.ts footings (P-counts): weigh each footing by
atPoint("footing", { held: heldInWork(x.r), c: x.c, n: 1, data: l.data })
```

The integrator then names `held?: readonly string[]` on `WorkRules` in types.ts. Both `heldInWork` and P-lode's
`heldBy` read that field. Outside a Work, `data.ts` `handOf` should read digs through P-lode's
`digsOf(card, data, es.run.relics)`, so the row view stops offering a stamped Pick as a digger (P-roads).

The red tests that check these joins: "workStart ... Plumb Line", "fires ... Double Hook", "workStart ... Heavy Hammer,
Night's Bargain, Echo Stone, Tinker's Box", "digs ... Keld's Stamp", "dig ... Pick Strap".

## 5. What the keepsakes change in other parts' files

- **The client** (P-roads' paths). An A/B in scratch, with only `KEEPSAKES` emptied, shows 13 client tests failing
  because the pack holds keepsakes (40 fail with them, 27 without). The cause is in `client/facts.tsx`: its scripted
  Hard run presses `skipCard` at every reward. A reward that now offers a keepsake (the harder fight's, the boss's)
  has no `skipCard` ("no skipCard is offered"), so the frames `reward-boss`, `row-scene`, `seam` and their kin are
  never recorded. The fix is for the script to leave a keepsake offer as it skips a card.
- **`test/probes-findings.test.ts` F8** (P-roads) asserts that the pack holds no relic. The contract foresaw this
  break.
- **`course/index.ts` `foundDraw`** (P-rules, minor). It counts every card in `run.deck`, so the Mallet's Cairn (made
  for the fight) counts as a found card for B12's draw. It should skip cards whose lifetime is `encounter`.

## 6. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The 7 that nothing reads are written and held out of the pack (`WAITING`) | in the pack, named in `plan.ts` `unfired` | L52: an offered keepsake that does nothing says what is not true; relic statics change only 5 economy fields, and the bench is core's prize stop | join `WAITING` into `KEEPSAKES` and name them in `unfired` |
| Keld's Tongs and Good Stone wait on ask `A3-bench-keepsakes` | redo them as forge keepsakes | B5.18-harness-gap: a harness gap is an ask | redesign them in `KEEP`/`KEEPSAKE_WORDS` |
| Core carries Hobnail Boots, Heavy Pack's draw, Sun-Stone's Rise and Every Colour of Stone, though the skeleton names course points | read them at `firstHand`, `draw`, `fightStart`, `status` | a passive needs no caller; those points stay and return their number unchanged | move them to the points and drop the passives |
| Pocket Mirror: every foe's move shows on each fight's first turn | "the first foe each fight whose move is hidden shows it" | once a fight (B13) with no state to keep; it answers the first-turn losses to hidden moves (LN53: 189 of 249) | `atPoint` `reveal` |
| The Mallet's price (referee finding 11): its Cairn rings once at every Work while it stands; Landslide or laying over silences it | its Cairn on the last block, covering the face | B11 asks for a price; noise is the game's risk resource, as for Ever-Lit Stone; it gives a late choice (LN137) | `KEEP.mallet.rings` |
| The Crook's wall stands on the first free block (block 2 beside the Mallet's Cairn) | both on block 1 | one block holds one thing | `standAtStart` |
| `KeepsakeCtx` takes `es`, or `run` and `game`, or `held`; new points `workEnd`, `fires`, `digs`, `past`, `hit`, `footing`, `foldFrom` | the contract's `es`-only context | the Work and the forge hold no `EncSim`; the contract's 19 points stay, so no caller broke | — |
| The Work's keepsakes travel on `WorkRules` as an unnamed field (`withHeld`) until types.ts names it | wait for the integrator | P-lode's `heldBy` reads the same field; the joins are one line each | name `held` on `WorkRules` |
| Mason's Plumb and Keld's Stamp act through the cards' data (`keptData`: the Fold `from` 1; a Pick worked and no dig) | a call in `standing.ts` `foldSteps` and `edges.ts` `workedNow` | no join in those files; the same data reaches every reader in the Work | call `foldFrom` and `worked` at those sites |
| Stonemason's Gloves adds 1 to each hit for each Cairn standing (point `hit`) | Rise stacks on Wren, kept up to date | the same per hit, with no state to keep in step | — |
| Trophy Tooth's words say "on your turn" | "each time a foe falls" | core's `enemyDefeated` fires only on Wren's turn; a Cracks kill on the foes' turn gives nothing | — |
| Splitting Wedges also ticks as the first turn starts | from the second turn | "as your turn starts" holds on every turn | — |
| Draft numbers (synthesis 9) kept: Bag of Wedges Cracks 4, Heavy Gloves Rise 2, ... | lower now | tune down from strong; no gate's measure reads keepsakes | `KEEP` |

## 7. Open, worst first

1. The 12 keepsakes read in the Work do nothing until the joins of section 4 land. Four of them already pay their
   price: Double Hook's noise, Heavy Hammer's forge prices, Night's Bargain's arrivals and Mason's Plumb's rings.
2. 13 client tests fail with keepsakes in the pack (section 5; `client/facts.tsx`, P-roads' paths).
3. `probes-findings.test.ts` F8 fails on the keepsakes (P-roads' file).
4. 7 keepsakes are held out until asks `A3-run-keepsakes`, `A1-bread` and `A3-bench-keepsakes` land. For them,
   `contract.test.ts` "every ... is written" lists P-keepsakes, and `plan.ts` still counts 54 relics where the pack
   holds 47 (the integrator's).
5. `foundDraw` counts made cards (section 5).
6. Keepsake words are strings built from `KEEP` until ask `A3-relic-words` lets a module render them.

## 8. Left

- No gate's measure reads keepsakes: the census, the strength and growth measures and `bold.far-stronger` read cards.
  Their numbers stay draft numbers.
- LN166 (1): any relic weights the run policy fits must be fitted again (`pnpm sim:fit`) before a measure: the
  integrator's.
- Asks `T5-first-minute` and `T5-lightroom-want` are the integrator's measures on the joined pool (the contract and the
  referee left them there), so this seat neither answered nor declined them.
- Ask `G2-keepsakes`: its A3 half is done, the keepsakes are relics of the pool. A boss's choice of three and a
  cache's keepsake are for A4 and G4, so it stays open.

## 9. Late notes

144 rows, LN1 to LN168. Read at the start, at each append to the notes, and before this report; no row came in while
the seat worked. The result lists every row.
