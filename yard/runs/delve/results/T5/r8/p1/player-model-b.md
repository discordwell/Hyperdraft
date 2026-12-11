# T5 r8 p1: player-model-b (a model player with the engine's tools, playing to win)

I read the job's 146 chunks (`jobs/T5/r8/p0`), then played two whole runs on Hard through `pnpm play:session`, with
`session forecast` before most rows. Run A plays the cairn road the starter already holds. Run B refuses every Cairn
and Drive Home offered and builds the mason road, to read a deck not built round Drive Home (LN71). Then I tested why
Drive Home fails `bold.far-stronger` (LN70, LN86) with the lab's strength measure on four changed starters.

| Run | Dev seed | Road | Result |
|---|---|---|---|
| A | 1000211 | cairn: took one Cairn and one Drive Home, nothing else; 17 forge raises | **Won.** 18 fights, 46 Works, 116 health lost, 105 of it on first Works |
| B | 1000226 | mason: two Drystone Walls, Raise the Fold, Topple, a second Swing Through; refused two Cairns and two Drive Homes; 15 raises | **Won.** 18 fights, 86 Works (17 empty), 166 health lost, 56 of it on first Works |

Both logs replay to "The run is won." with every hash checked. Evidence is in my scratch folder,
`yard-trunk-lanes/delve/scratch/T5/r8/p1/player-model-b/`: `run-a/` and `run-b/` (log, `tally.txt`), `probes/`
(the changed starters and their strength reports, seed 1 in `out/`, seed 2 in `out2/`), and the job summaries
`job-fight-forks.txt` and `job-run-forks.txt`. My reason for each row is in `run/notes/T5-r8p1-player-model-b.md`.
`A L12` means log line 12 of run A.

## What I carried from round 6, and what I dropped

I kept the report's form: the job first, then play, then each fork's arm, then surprises, one-choice turns, rules read
twice, findings and late notes. I dropped round 6's ring-and-a-half run: the job now reads that arm on the Fold, and the
Fold's numbers answer it (below). Round 6's three lane defects (the ring words, the seam's reach line, synthesis 2.11)
did not come up in this round's play, so I make no claim about them.

## Why Drive Home fails `bold.far-stronger`, tested

The gate's measure reads Drive Home at 55% of the starter's damage for 30% of the effort, +25.7 points [24.0, 27.2],
against the 18-point line. My theory: the starter deals Drive Home its own partner. Its one Cairn doubles Drive Home's
size (count 1) and also lifts its tier, so Drive Home hits about three times a Pick of the same width. Swing Through and
Read the Grain then stack on the biggest hitter. I changed only the starter, in a scratch module, and ran
`pnpm discover:strength` (lab pilot t2, Hard, every case at full health):

| Starter | Seed | Starter's work, top card | Slot reading, top card |
|---|---|---|---|
| as built | 1 | **Drive Home +25.7 [24.0, 27.2]: fails** | Cairn +14.8, 1.0x the next |
| as built | 2 | **Drive Home +22.9 [21.2, 24.5]: fails** | Drystone Wall +19.7, 1.0x |
| Brace for the Cairn | 1 | Mattock +3.2; Drive Home -0.5 | Cairn (as a reward) +17.5, 1.4x (bound 0.9) |
| Brace and Pick for Swing Through and Read the Grain | 1 | Drive Home +17.9 [17.1, 18.8], just under the line | Cairn +11.7 |
| Pick for Drive Home | 1 | Pick +0.9 | **Drystone Wall +21.3, 2.2x Set a Prop (bound 1.5): fails** |
| LN109's plain starter: Pick x3, Mattock, Chisel, Brace x3, Wall, Lampstone | 1 | Pick +4.3: passes | Light the Room +13.4, 1.2x Cairn (bound 0.9): passes |
| the same | 2 | Pick +5.3: passes | Light the Room +13.8, 1.3x Drystone Wall (bound 0.8): passes |

So about 18 of Drive Home's 26 points come from the starter's own Cairn. Without it Drive Home is a plain hit (-0.5).
About 8 points come from the movers stacking on it. Taking Drive Home out alone does not pass the gate: the flag moves to
the Drystone Wall, the starter's only Guard. LN109's first arm passes both readings on the dev and the confirm seed.
Whether a deck that takes rewards then beats one that takes none is the fixer's whole-run question. I did not measure it.

In play, each road's scaler does its road's work. That is the road, not a free ride:

- **Run A.** Drive Home dealt 90.3% of the health taken off foes (4,622 of 5,117, counted only up to each foe's
  health). It hit 53 times, at most 256.
- **Run B.** The walls dealt 65.3% and the Fold 20.4%. Drive Home dealt only 6.7%, though I laid it 21 times and forged
  it once (LN71 holds).

The cairn road reaches its height only with a second Cairn:

- One Cairn: Drive Home hits twice M.
- Two Cairns: it hits four times M, two tiers up. Run A won the Ice Cave in 2 Works with them (A L16-17). Run B took 6
  (B L6-12).

## Mechanic actions used

| | Run A | Run B |
|---|---|---|
| Works (empty) | 46 (0) | 86 (17: the course full of walls) |
| Rows by cards laid, 0/1/2/3/4/5/6 | 0/7/10/7/10/7/5 | 17/16/22/12/6/10/3 |
| Laid most | Drive Home 40, Cairn 33, Pick 21, Swing 21, Read 14, Wall 10 | Wall 42, Pick 29, Swing 24, Drive Home 21, Cairn 18, Read 14, Chisel 14, Fold 12 |
| Damage share | Drive Home 90.3%, Pick 5.6%, Chisel 2.6%, Mattock 1.5% | Walls 65.3%, Fold 20.4%, Drive Home 6.7%, Pick 2.9%, Chisel 2.8% |
| Digs; ore; forge raises | 17; 81; 17 | 17; 72; 15 |
| Noise arrivals that came in; told ones a win cancelled | 10; 15 | 31; 12 |
| Fights won on turn 1 | Walking Rocks (96), A Mender at the Wall (256) | none |

## Each fork: the job, my play, the arm my play favours, and the routes each arm leaves

The numbers come from `results/T5/r8/p0.json`. Each "as decided" arm is that fork's picked arm.

**fell-turn** (closed). The job, over 700 fights an arm:

| Arm | (a) order beats a random order | (b) a budget turn could stand in | Free blocks |
|---|---|---|---|
| as decided | 51.3% | 1.77% | 2.97 |
| fell-five-blocks | **67.6%** | 1.55% | 4.17 |
| flat-wall-keeps | 40.6% | | |
| others | 50.4 to 53.2% | | |

Five blocks lead as decided by 16.3 points, well past the job's interval of about 7. By the fork's own direction ("of the
arms that hold both, the highest (a)") five blocks now wins. My play favours **as decided**:

- In every meadow first turn the order decided the row (A L1: Cairn first, the light second, Drive Home, a Pick on the
  face; B L1).
- Four blocks already gave the cairn road a turn-1 kill of 96 (A L13). A fifth block holds Cairn, Cairn, Read and
  Drive Home together with a dig.
- LN43 fixes Act 1's curve as the owner played it.

Routes: both arms leave all three roads, and five blocks helps the cairn road most. The referee must choose between
the measure and LN43.

**fell-light** (closed: lamp-free). The job, 600 fights a control at 40 seeds:

| Arm | Health lost: light laid | Never laid | A Brace in its slot |
|---|---|---|---|
| as decided | 5.69 | 5.60 | 1.41 |
| lit-takes-a-tier | 2.10 | 2.53 | 0.40 |

No arm beats the Brace control. lit-takes-a-tier is the only arm whose light beats never laying it. My play: on the
meadow, laid before the hits with two night things behind the front, the light cost two moves (A L7: 8 lost instead of
about 24; B L2). Past the meadow it only lights. My play favours **as decided** as I used it. I have no play evidence on
lit-takes-a-tier. It is the only arm with any edge on the fork's measure. Routes: both arms leave all three roads.

**spike-bill** (open: ring-and-a-half). The job: Raise the Fold's bill is real in every arm.

| Arm | Fold's bill | Fold's acts cleared (Pick's 0.85) |
|---|---|---|
| as decided | +15.15 | 0.90 |
| ring-and-a-half | +41 | **0.10** |
| spike-two-blocks | +27 | 0.10 |

Temper's, Light the Room's and Struck Lode's bills stay at or below zero in every arm. My play (B, as decided):

- The Fold rang every Work (B L49 onward) and each told arrival came 15 health heavier: eels of 50, 65, 80, 95, 110,
  125 and 140.
- 31 arrivals came in, against run A's 10.
- The Mason, the Shield-bearer and the King each ran 2 to 4 Works past the boss or the elite on them (B L88-91,
  L113-117, L129-131).
- The walls held, so the bill was paid in Works (86 against 46), not in health. The fork's population counts only the
  meadow's health.

My play favours **as decided**, and closing the fork: ring-and-a-half fails the direction's second clause for the Fold
(0.10 against the Pick's 0.85) and leaves the mason road unable to clear the meadow. That is one route fewer (LN44).
Routes: as decided leaves all three. Ring-and-a-half leaves cairn and edge. The mason road asks the player to keep 3
drystone walls standing and end each fight before its arrivals stack.

**walls** (closed: guard-first). The job: a wall stands in 43.2% of turns against 37.6% for walls-first. Each deck's
share of fights that build a wall is the same in both arms. Neither run held a Brace, so Guard against walls never came
up. My play favours **as decided**, the larger swing. Routes: both arms leave all three.

**won-fight** (closed, one arm). The job: 11.4% of digs come on the winning Work, at 0.046 health to arrivals per ore.
My play: the face is the last block and a kill ends the Work, so a dig on a winning Work needs a doubled digger (A L33:
Swing before a Pick on the face dug 6, then hit 24). I left the Serpent's 6 ore rather than take a Strike 35 to dig them
(A L50). A win cancelled 15 told arrivals in run A and 12 in run B. As decided stands. Its other arm is still A2's
(LN36).

**seam-pay** (closed: as decided). The job: the seam is dug in part in 11.1% of fights, whole in 17.6% and not at all
in 71.3% (pays-whole: 7.6, 18.2 and 74.2). My play dug in 17 of 18 fights in each run, and every part paid. My play
favours **as decided**. The reference player leaves seams that a winning player takes (see finding 6).

**course-length** (closed: 4, 5, 6). The job: as decided wins both its own measures.

| Arm | Order beats random: the caves / the Old Country | A budget turn could stand in |
|---|---|---|
| as decided | 44.4% / 66.3% | 3.74% / 2.17% |
| four-four-five | 29.2% / 51.8% | 4.75% / 2.97% |

Six blocks are where both of my roads reached their height:

- Run A: Cairn, Wall, Read, Drive Home and a Pick in one row (A L64).
- Run B: Cairn, the Fold and three walls with a Pick on the face (B L96).

My play favours **as decided**. Four-four-five would cap the mason road at about two walls beside the Fold and Cairn.

**draw** (closed: as decided). The job: the blocks bind in 76%, 71% and 75% of turns at four, five and six blocks,
against 69%, 46% and 35% at a fixed five. In my play the hand outran the blocks in every Work but the full-course ones.
My play favours **as decided**.

**dig-price** (closed: forge-cheaper). The job: every arm keeps the best policy's share between none and all. As
decided, the meadow's best policy is ore-twice at 78% (+0.19 acts cleared over ore-none). The forge carried both runs
(17 and 15 raises; Drive Home at roots-metal hit 216 to 256). My play favours **as decided**.

**mason-blow** (new). The job, 200 runs a road:

| Arm | (a) mason won | (b) at height, no card laid | (c) mason's lead |
|---|---|---|---|
| as decided | 97% | 49.2% | +16 |
| strike-base | **89%** | **48.4%** | **+8** |
| strike-none | 74.5% | 47.1% | -6.5 |
| fold-squares | 97% | | +16 |
| topple-fold | 98.5% | | +17.5 |

The cairn road wins 81% and the edge road 47.5%. By the direction, (a) must reach 81% and (b) stay under 49.2%;
**strike-base** is the arm with the lowest (c) that holds both. My play (as decided): the fresh-wall strike was the
mason road's burst. A wall built beside three others hit 44 to 60 at once (B L81, L96). 17 of 86 Works were empty with
the course full. My play agrees with **strike-base**: the burst becomes the wall's base, and the road still wins.
Routes: all three remain, with the mason's lead halved.

**temper-step** (new). The job, the smith's road:

| Arm | Smith won | First-Work fells: Tor / Mason / King |
|---|---|---|
| as decided | 93% | 4.5% / 10.5% / 7.5% |
| whole | 98.5% | 44% / 33% / 33% |
| waits | 55.5% | none (by rule) |
| two-a-step | 82% | 4.5% / 0 / 0 |
| bar-by-place | 52% | |
| quiet | 93% | as decided's; noise lower |

By the direction, two-a-step wins: the lowest first-Work fells with (a) inside the 81 to 98% band. I did not play
Temper. It was offered at three bosses and I took the Fold or nothing. The referee should know that two-a-step sets the
Mason's and the King's first-Work fell to none in 200 runs. LN74 calls such a fell welcome when rare.

**light-room** (new, one arm). The job: Light the Room lowers every road.

| Road | Won without | Won with | Lost runs, gained runs | (b) card left with no block free |
|---|---|---|---|---|
| cairn | 81% | 68% | lost 30, gained 4 | 78% |
| mason | 98% | 91.5% | | 58.5% |
| edge | 47.5% | 26% | lost 47, gained 4 | 68% |

It deals 3 to 4% of the damage. It fails the fork's direction for every road. That makes it a dud by LN79's measure. I
did not take it (offered at A L30, A L60 and B L47).

The theory of why, tested by the probes above: its worth is back-loaded (5, then 10, then 15 a Work).

- In the as-built starter it reads 0.0: Drive Home and the Cairn end fights first. Run A averaged 2.6 Works a fight.
- In the slow plain starter it is the best card to add: +13.4 on seed 1, +13.8 on seed 2.
- In run B its block would have been a wall's. LN99 measured that the block is not its cost.

So its cost is the ramp against the roads' fight length, which the starter sets. Under LN109's plain starter it rises
from a dud to the strongest add. I made no change, but its retune should be read on the starter the fixer settles.

## Surprises: what I expected, and what the game gave

- A L91: I expected the fight to end with the King. It went on: "The King 1 is defeated." then "Turn 4." then "King's
  Folk 3 arrives (HP 179)". The same happened at the Mason (B L88-91) and the Shield-bearer (B L113-117).
- B L129, with the menders' bucket held, the plate read "Stand in the Dark: gains 35 Guard, 4 Rise and mends 12, unless
  you have the bucket". Then "The King 1 gains 35 Guard, to 35." The bucket stops only the mend.
- B L23: on day 4 the board listed "Bear in the Hill ... on day 5 it must be followed", but no action followed it, and
  nothing said why.
- B L49: the Fold gives no bonus beside one wall. "gains more with more drystone walls on the course: 5 more with two"
  counts drystone walls only, not the Fold itself.
- A L16: Swing Through before a wall fires it twice. It is built and then mends at once: 24 health from a 16 card.
- A L33: Swing before a Pick on the face: "Pick digs 6 ore from the seam." Then the second firing hit 24, because the
  seam was empty.
- A L69: the Lamp-eaters' hidden first Work took 40 (two 20s): 50 to 10 health. Round 6 saw the same 40.

## Turns with one plain choice

- A L3, L9, L34, L51 and L65; B L30, L38, L54, L61, L68, L75 and L82: one card fells the last foe.
- A L13 and A L82: Cairn, Cairn (and Read and Chisel), then Drive Home fells the foe on turn 1.
- A L27 and B L17: one free block (B: Frost Grind froze block 4 two turns running).
- B L88-91, L97, L102, L107, L114-117, L123-125 and L129-131: the course was full, or every foe "will not live to
  act". An empty Work was the play.

## Rules I read twice

- Drive Home counts every Cairn standing anywhere on the course. Only Cairns to its left lift its tier (A L27).
- The Fold's bonus counts drystone walls and not itself (B L49-50). Topple throws down the walls to its left, and the
  bonus falls as they go (a forecast before B L90: Topple laid over the third wall hit one eel for 420 and left the
  other standing).
- Laying over a standing thing is allowed only when the course is full (B L86).
- A Mattock needs two blocks. On a 6-block course "on 6" is refused (before B L105; the row was sent again
  without it).

## Findings

1. **`bold.far-stronger` fails on Drive Home's starter work** (+25.7 on seed 1, +22.9 on seed 2). The cause is tested:
   the starter's own Cairn (about 18 points) and the movers stacking on it (about 8). LN109's plain starter passes both
   readings on both seeds. Taking out Drive Home alone moves the flag to the Drystone Wall (2.2x). Worst 3. This
   lane's, the fixer's.
2. **Light the Room lowers every road** (job: -13, -6.5 and -21.5 points). The cause is tested: its ramp is
   back-loaded against fights of 2 to 3 Works, and it is the best add in a slow starter. Worst 3. The fixer's (LN102),
   read on the settled starter.
3. **A boss or elite fight runs on after the boss falls**, against told noise arrivals (A L91-92, B L88-91, B L113-117,
   B L129-131). This is LN30's finding, still present. It cost no health here, but 2 to 4 Works. Worst 2. A3's pool; in
   left.
4. **The Fold's bill is paid in Works, which the spike-bill population does not read.** Run B had 31 arrivals against
   10, and 86 Works against 46. Worst 2. A finding for the referee's spike-bill close; A2's run in order (LN29 (3)).
5. **The King's plate states a whole move as stopped when the held bucket stops only its mend** (A L90, B L129). Filed
   already as `T5-unless-held` by first-timer-b; this is a second sighting. Worst 1. In left.
6. **The job's reference player leaves 71% of seams undug**, where a winning player dug in 17 of 18 fights in both runs
   and grew at the forge. seam-pay and dig-price read a player who undervalues ore (LN95, LN105). Worst 1. A2's.
7. **First Works carry the loss in Act 3** (run A: 105 of 116 on first Works; the Lamp-eaters 40, His Folk 28, the
   Mason 28). The mason road's walls took the same first Works for 0 (B L95-98). Worst 1. A data point for A2/A4
   (LN45 (2), LN52).

My own misplay at B L44: I laid hits on the Great Tor with no wall standing. It snapped back 6, and I took the Hail 26.
The rule was on screen ("snaps back 6 when a card you lay hits it and no wall stands"). This is not a defect.

## Late notes

As the file stood at my last read: LN1 to LN109, none added while I worked. Each row's status is in the result's
`late_notes`.

## Done

- Two whole Hard runs, both won: the cairn road (Drive Home 90% of the damage) and the mason road (walls and the Fold
  86%, Drive Home 7%).
- All twelve forks read against the job and my play.
- Drive Home's `bold.far-stronger` failure tested on five starters and two seeds. LN109's plain starter passes the gate.
- Light the Room's dud reading explained by fight length, tested by the same probes.

## Open

- Nothing in this lane's paths that I can fix: this seat changes no code. Findings 1 and 2 are the fixer's.
- In left: the boss fight that runs on (A3, LN30), the Fold's bill in Works (A2, LN29 (3)), the reference player's
  undervalued ore (A2, LN105), first-Work losses (A2/A4), and the plate's "unless" (ask `T5-unless-held`).
