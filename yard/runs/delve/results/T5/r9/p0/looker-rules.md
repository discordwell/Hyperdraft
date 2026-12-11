# T5 r9 p0: looker-rules

The game as it stands at the lane's head (`c50265e35`, T5 r8's checkpoint with the trunk merged; the lane is clean),
held against the module's rules, the plan's promises and the owner's rows. I fixed nothing. Late notes read: LN1 to
LN110.

Every number below is Hard, whole runs by the strong player as the forks seat it (t2 at beam 60, ore at 3, the module's
insertion search), paired by seed on dev seeds, unless a line says otherwise. Each run uses a road's plan from
`players/forks.ts` (`ROAD_PLANS`). Every probe, its output and its reader are in my scratch folder,
`yard-trunk-lanes/delve/scratch/T5/r9/p0/looker-rules/`. Each finding names the file that shows it again.

## Findings for the fixer, worst first

### R1. The strong player misses the plain play for Raise the Fold and Read the Grain (LN90, LN86)

LN90: the players lay a card that lifts the cards after it before those cards. A measure from a player that misses this
play is not trusted until the play is mended. The Cairn holds: in 100 cairn-road runs, a Cairn sat to the right of a
card it would lift in 2 of 2,354 Works. Two other cards do not hold:

| Lifter | Works it was laid | Laid right of a card it lifts | Lifter-first swap strictly better | What the swap gains |
|---|---|---|---|---|
| Raise the Fold (mason, 100 runs) | 1,650 | 123 | 93 | 5 to 24 more damage, nothing lost |
| Read the Grain (cairn road with Grain given after fight 2, 100 runs) | 1,251 | 246 | 186 | about 20 more wall health, nothing lost |

"Strictly better" is checked by the module's own forecast (`forecastWork`: the Work and then the foes' turn). Both rows
are forecast on the same three public samples. The other cards stay in place, and the lifter swaps blocks with the
leftmost card it lifts. The cases are rows like `wall, Fold, brace, Mattock` against `Fold, wall, brace, Mattock`, and
`Cairn, wall, Grain, Pick` against `Cairn, Grain, wall, Pick`. See it again with `grain.ts`, `grain-read.py`, and
`LIFTERS=fold LIFTABLE=wall node grain.ts --plan mason`.

**Theory, tested with the sim's own leaf (`leaf.ts`):**
- **Read the Grain:** the leaf scores both rows the same (53.8 and 53.8). The leaf counts a wall's health only against
  the coming hit (`value.ts`, its header). Health that stands into later turns is worth nothing to it. The search cannot
  tell Grain-first from Grain-after-the-wall, so it keeps whichever row it built first.
- **Raise the Fold:** the leaf scores the Fold-first row higher (27.4 against 25.0), but the search never scored that
  row. `turn-search.ts leafValue` grows rows by insertion under the beam and never moves a card already laid. The Fold's
  block is fixed when it is first laid. The wall then goes into a block left of the Fold, when one is free.

**What mending it moves (`rows.ts`, `MEND=1`, 200 seeds paired).** The mended player swaps each lifter left of the
cards it lifts after the bot decides:
- the mason goes from 80.0% to 82.5% (+2.5 [+0.5, +4.5]; 6 runs gained, 1 lost);
- the cairn road with Grain goes from 88.0% to 89.5% (+1.5 [+0.5, +3.0]; 3 gained, 0 lost).

So the mason-blow pick (strike-base: the mason 1.5 points over the cairn road) and promise 34's mason and Grain readings
were read by a player that misses this play. By LN90 they are not trusted until it is mended. The size of the change
does not reverse the pick, as far as these runs show.

**Fix at the cause.** Two parts:
- Price a standing wall's health past the coming hit in the leaf.
- Let the search try the lifter-first order of a row it keeps. For example, a last pass that tries each card that raises
  or strikes for the cards to its right in the leftmost free block of the row. Another way is to let `grownInto` shift
  laid cards right.

**Regression test:** on dev seed 1000087 (mason), at "Watch on the Shelf", the hand that laid
`wall, Fold, brace, Mattock` now lays the Fold first. On seed 1000003 (cairn road with Grain), at the Great Tor, the
player lays `Cairn, Grain, wall, Pick`.

### R2. A counting spike crowds the opening hand, and the leaf pays for a second Fold that does nothing (LN79, LN88, LN90)

The census below gives each card once, after the third fight won. Two results stand out:
- a second Raise the Fold drops the mason from 80% to 3% (−77 [−84, −70]);
- Temper given to the mason drops it 23 points (−23 [−32, −14]).

LN75 excuses a second copy that adds less than the first, but not one that wrecks the road. Each drop has a cause found
by test.

- **The first hand (promise 20, rule `course.first-hand`).** `index.ts` (lines 152 to 166) deals one counting spike first
  every fight: Raise the Fold or Temper, whichever the shuffle gave first. In the mason with Temper, Temper takes the
  Fold's place: the Fold is in the first row of 993 of 1,444 fights (1,640 of 1,640 without Temper).
  - With `firstHand` 0 (`census-fh0.json`), Temper lifts the mason, +11 [0, +22], where it lowered it by 23 with the
    rule.
  - With `firstHand` 0, the second Fold's drop halves, to −35.
  - LN98 found the same mechanism for Light the Room and Struck Lode and changed the rule for those two only.
- **The leaf's road term (`value.ts` lines 410 to 413).** It pays twice `ROAD_BONUS` (30 points of health) for every Fold
  standing while the deck holds a drystone wall, and the same for every Temper. The rules say "Two Folds do not add up",
  and the same for two Tempers.
  - With a second Fold, two Folds stand in 1,555 of 5,630 Works (28%), each holding a block and ringing every Work
    (`fold2-100.json`).
  - With the mason's bonus set to 0 (`fold2-nobonus.json`), two stand in 5% of Works. That leaf is a test, not a fix: it
    also drops the base mason to 46%.

**Fix at the cause:**
- The road term pays once a road, for the largest Fold or Temper, as the Work counts it.
- The first hand deals a counting spike first only when it is the deck's first of its road, and never in place of the
  kind it counts. The second slot goes to a wall when the dealt spike is a Fold.
- Read the mason again with a second Fold, and with Temper, after the fix.

**Regression tests:**
- a leaf with two Folds standing is worth no more than one;
- a mason deck holding Temper, the Fold and walls opens with the Fold in the first hand.

### R3. LN110 is not yet done in the build

LN110 is the maintainer's ruling for this stage. At the lane's head:
- `test/first-minute.test.ts` (lines 166 and 174) and `test/first-minute.soak.test.ts` (lines 13 and 21) still hold
  LN30's two lines as `it.fails` on the bare starter.
- LN110 moves them to the deck a player holds from the second fight on (the starter, a road's first-morning card and its
  first reward that is not a copy), with the bare starter printed beside it. The rewrite needs a dated comment, and the
  lines must be read on that deck.
- No ask to A2 or A3 is filed for promise 34's smith (97.5% with no card taken; any card lowers it). None is filed for
  Light the Room's reading either. `run/asks.jsonl` has neither, and r8's result kept both as open items. LN110 makes
  each an ask to that stage, with its numbers and tested cause, named in the item's `ask` field.

### R4. The King still idles (LN74, LN45, LN54)

LN74 says a boss threatens the player on his own turns. A first-turn kill stays allowed. In 100 runs a road
(`boss-100.json`), Wren loses no health at all in:
- 96 of 97 smith wins over the King (2.4 Works on average);
- 62 of 80 mason wins;
- 17 of 78 cairn-road wins.

With the whole kit his opener and his call do nothing, his third move is Guard and Rise, and his first hit is the
fourth. This is the owner's "pauses for two turns and then he doesn't do stuff".

LN84 gives what a boss does on his turns to the content stages, so this is no edit for this lane. The fixer files an ask
to A4 with these numbers (none is open for it). The first-Work kill is allowed and rare, as LN74 wants: the smith fells
the Great Tor on its first Work in 5 runs of 100 and the Mason in 2. No other road and no other boss falls on the first
Work.

### R5. The dud census (LN79, LN81, LN77): what it finds, and what it cannot read

LN79's measure is not built (LN79-holder; harness unit HS is building a census). I ran one by hand (`census.ts`,
`census-read.py`, `census-100.json`). Each of the 22 kinds is given once after the third fight won, on each road's plan:

| Road | Plan | Runs won with nothing given |
|---|---|---|
| cairn road | `ROAD_PLANS.cairn` | 78% |
| mason | `ROAD_PLANS.mason` | 80% |
| smith | `ROAD_PLANS.edge`, two worked edges at most | 4% |

Each road ran 100 seeds, paired, and each interval below is 90%:
- **Below zero on every road:** Raise the Fold only (cairn −26, mason −77, smith −4 [−8, −1]). R2 gives its cause.
- **Below zero on the cairn road and the mason, with the smith at its floor** (cairn and mason points):

  | Kind | Cairn road | Mason |
  |---|---|---|
  | Burst the Vein | −12 | −10 |
  | Chisel | −13 | −12 |
  | Hone | −30 | −22 |
  | Lampstone | −25 | −12 |
  | Mattock | −17 | −14 |
  | Sledge | −12 | −16 |

  Most commons cost 10 to 17 points. That is LN95's and LN104's cost of a deck place.
- **Above zero somewhere:**

  | Kind | Lift |
  |---|---|
  | Cairn | cairn +15, mason +7, smith +33 |
  | Swing Through | cairn +15, smith +12 |
  | Read the Grain | cairn +10 |
  | Light the Room | mason +10 [+3, +17] |
  | Drive Home | cairn +9 |
  | Struck Lode | cairn +9 |
  | Set a Prop | cairn +9 |

  So Light the Room and Struck Lode are not duds by LN79's measure. Struck Lode's ore is counted through the forge
  (LN81).
- **The smith cannot be read.** Its capped plan wins 4% and its uncapped one 97.5%, so no card can show a drop on the
  first or a lift on the second. Hone, Sledge and Temper are meant for the smith, so LN79 cannot judge them on either
  plan.

The census needs a smith population inside the range: worked edges capped at three, or the uncapped smith on a harder
setting. File it with the census's ask. On the other two roads, Hone and the Lampstone lower a road by more than a deck
place's cost. Both stand on the course, and the Lampstone is in the starter. They are the next cards for LN85's "find
why", after R2's first-hand fix, since both are "cards that stand" that the first hand deals.

### R6. LN70's check passes a road that wins with no card taken

`bold.far-stronger` passes (1.37, the line 1.6). It reads every card at the starter's tier, so it cannot see Temper once
the forge works the starter's edges: the smith wins 97.5% with no card taken. That is ask `T5-strength-tier` (open, to
the harness), and the item waits on it. The ask quotes "9 tiers". Since T5 r8's `temperPer` 2 it is 12. Mend the number
in the ask.

### R7. Raise the Fold and Light the Room ring twice when fired twice, and their words say once (`ring.ts`)

A Swing Through laid just left of a standing Raise the Fold, or of Light the Room as it is set, fires it twice. It rings
twice (`rang:1 rang:1`), so it makes 2 noise that Work. Both cards say "It makes 1 noise at every Work". Rule
`noise.heard` says "A spike rings one noise at every Work it fires". Struck Lode's words are per fire and hold.

Either the words say "each time it fires", or the module rings once a Work. The words are the smaller change, and
doubling a spike's bill with its fire is consistent with "fires twice". Regression test: the card's words match its
rings in a Work with Swing Through before it.

### R8. Stale words in the lane's own paths (small)

- `mechanics/course/standing.ts temperTiers`: its comment says "3, 9, 18 for 1 to 3". `temperPer` is 2, so it is 2, 6,
  12.
- Ask `T4-lr-keeps` (gameplay to graphics, open) says Light the Room keeps its block. Since T5 r8 it leaves its block
  (`T5-lightroom-leaves`). Withdraw it or mark it replaced, so graphics does not build to it.

## Checked and holding

- **Light the Room leaves its block in every way it is set (promise 33, LN87, LN91).** Five cases, each `beside:1` and
  the block free after the Work (`ltr.ts`, `ltr5.ts`):
  - on block 1;
  - on the seam's face;
  - after a Swing Through;
  - two in one Work;
  - laid over a wall on a full course.

  The Lampstone behaves the same. The Work stops before things move beside the course only when the fight has ended. A
  cleared room with a wave to come keeps the fight open (`waves.ts checkCleared`), so nothing stays stranded on its block.
  No gameplay defect is left for "it didn't disappear sometimes"; LN106 and LN108 are the client's.
- **Drive Home (LN44, promise 25).** It counts only Cairns standing. Its words give 1 + c(c+1)/2 sizes: 6, 12, 21 and 33
  at stone. Its height is not cut (LN109).
- **Temper's words and rule `course.temper-row`.** They match `temperPer` 2 and `temperSet` "fewer": 2, 6 and 12, and one
  step fewer in the Work it is set.
- **The starter is LN109's:** three Picks, a Mattock, a Chisel, three Braces, a Drystone Wall and a Lampstone. The seeds
  are Drive Home, Raise the Fold and Temper, each alone.
- **LN74: nothing forbids a first-Work boss kill.** The only turn-1 test is the first fight's (LN32, approved by LN43).
- **LN75: no test fails a road because copies do not lift it.** Promise 32's test is within one Work. Promise 34 is an
  `it.todo`.
- **LN98: the first hand deals Light the Room and Struck Lode as any other card.** Test at `course.test.ts:605`.
- **The gate:** `bold.far-stronger` passes at this head (`run/verdicts/T5.json`).

## Done

- I read the module's rules, every card's words at three tiers, the plan's 34 promises and the forks, and held them
  against the owner's rows.
- I ran six probes with the sim's own players, about 10,000 whole runs in all under the worker lock:
  - lifters first;
  - a mended player;
  - the bosses;
  - a 22-card census;
  - the first hand and the leaf's road term;
  - a spike's rings.
- I wrote eight findings, each with where it shows and how to see it again.

## Open

- R1 to R8 are for the fixer. R3 and R4 file asks (LN110, LN84). R6 waits on ask `T5-strength-tier`.
- I did not run the census on the 200-seed population the forks use, nor on a smith inside the range (R5).
