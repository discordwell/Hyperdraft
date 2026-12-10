# T5 r6 p1: player-model-b (a model player with the engine's tools, playing to win)

I played two whole runs of *The King Below* on Hard through `pnpm play:session`, using `session forecast` before
most Works. Before playing, I read the job's 26 chunks (`jobs/T5/r6/p0`). Run A plays the pack as decided. Run B plays
the open fork's variant, ring-and-a-half, with a different route. Both logs replay with every hash checked.

| Run | Seed (dev) | Variant | Route | Result |
|---|---|---|---|---|
| A | 1000101 | as decided | Drive Home: things that stand (3 Cairns, 3 walls, 2 Hones, Light the Room twice, Raise the Fold), Swing Through, the forge (Drive Home to roots-metal) | **Won.** 18 fights, 57 Works, 109 health lost |
| B | 1000108 | ring-and-a-half | edges under Temper (Mattocks, Picks, Sledge, Chisel, two Tempers), Struck Lode, Light the Room; no extra Drive Home or Cairn taken | **Lost** at Act 3 day 2 (Lamp-eaters), turn 11, to its own noise. 14 fights, 51 Works, 262 health lost |

The evidence is in `run/notes/T5-r6p1-player-model-b/run-1000101/` and `run-1000108/`. Each folder holds `log.jsonl`,
`turns.txt` (`play:session turns`) and `tally.txt` (cards laid, damage by the firing card, digs, rings, arrivals).
The reason for each row is in my notes, `run/notes/T5-r6p1-player-model-b.md`. Below, `A L12` means log line 12 of
run A.

## What I kept from my last report, and what changed

My base is this seat's round 1 report (`results/T5/r1/p1/player-model-b.md`). Round 5 only fixed the loop. I kept that
report's form: the job first, then play, then the arm for each fork, plus surprises, defects and late notes.
Everything else is read again on the changed game:
- the new names (LN48, LN50);
- Drive Home's new count: 1, 3, 6, 10 times M for each thing standing;
- the resized meadow;
- a Lampstone that leaves its block in every place.

## Mechanic actions used

| | Run A | Run B |
|---|---|---|
| Works (empty) | 57 (4) | 51 (2) |
| Rows by cards laid, 0/1/2/3/4/5/6 | 4/17/15/4/5/7/5 | 2/15/11/13/9/1/0 |
| Laid most | Drive Home 35, Cairn 23, Drystone Wall 21, Swing Through 16, Light the Room 15, Hone 9, Pick 9 | Mattock 21, Swing Through 19, Pick 17, Drystone Wall 13, Temper 9, Cairn 7, Drive Home 7, Chisel 7, Sledge 6 |
| Damage off foes' health, by the card that fired | Drive Home **90.9%** (9,954 of 10,946), Light the Room 6.2%, Fold 1.4%, walls 1.0% | Mattock 23.4%, Sledge 22.1%, Light the Room 14.6%, Drive Home 13.3%, Pick 12.7%, Struck Lode 8.9%, Chisel 5.1% |
| Biggest single hit | Drive Home 810 (A L81, A L92) | Pick 124 (B L84); Sledge 140 to every foe (B L71) |
| Dig turns; ore | 7; 30 | 9; 33 |
| Digs with no noise arrival between the dig and the win | 5 of 7 | 3 of 10 |
| Digs on a winning Work | 0 ("The fight is over, so the card to the right does not fire.", A L32) | 0 |
| Spike rings; tells; noise arrivals that came in; told arrivals a win cancelled | 60; 15; 9; 19 | 62; 24; 19; 13 |
| Lays over a standing thing | 4 (A L60, L83) | 0 |
| Health lost on a fight's first Work | 93 of 109 (85%) | 160 of 279 counted (57%) |
| Fights won on turn 1 | 2 (Lamp-eaters, A Mender at the Wall) | 2 (Crawlers, His Folk) |

## Each fork: the job, my play, the arm my play favours, and the routes each arm leaves

Every arm named "as-decided" is now that fork's picked arm. The job's figures come from `results/T5/r6/p0.json`.

**fell-turn** (closed: flat-wall-leaves). Job, 700 fights an arm, 20 dev seeds: as decided, order beats a random order
in 50.0% of turns, a budget turn could stand in for 4.5%, and 3.21 blocks are free. Every arm holds both lines: (a) is
44.7 to 58.1% and (b) is 2.3 to 7.1%. fell-five-blocks reads (a) 58.1% and (b) 2.3%. It is 8.1 points over as
decided, just outside the job's "about 7 points". Round 3 read 6.4 points at 40 seeds. My play: in all 12 meadow first
turns, the order decided the outcome (inferred, not measured against random orders). Examples:
- A L1: wall before Drive Home, or two snaps of 6; Cairn and Swing directly before it; 24 times 2 killed both wolves.
- B L30: Swing before Struck Lode, and Swing before the Pick on the face.
- A L26: the Lampstone counts for Drive Home in the Work it is laid, so Lamp, Light the Room, Hone and Drive Home made
  72.

Favour: **as decided** (four blocks). Every block of the meadow already has a job, and LN43 fixes Act 1's curve as the
owner played it. Five blocks would make the expert's Act 1 easier. Routes: both arms leave Drive Home (it needs three
things standing) and the edge route (Temper, then an edge). Four blocks ask the player to choose between a wall and the
third thing Drive Home counts. Read fell-five-blocks at 40 seeds before reopening.

**fell-light** (closed: lamp-free). Job, 600 fights a control at 40 seeds:
- As decided, health lost is 10.20 with the light laid, 10.23 with it never laid, and 3.79 with a Brace in its place.
- lamp-keeps-its-block: 9.78.
- lit-takes-a-tier: 4.23, against 4.57 and 1.47.

No arm beats the Brace control. The starter holds no Brace, and neither of my decks drafted one. My play: the Lampstone
was never a dead card.
- A L7: two wolves shied, 0 lost.
- A L26: it counted toward Drive Home's 72.
- A L43: it settled the Ravenous Shell-Beast and eel.
- B L13: two wolves shied.
- B L37: the two Tor-fight wolves shied while I was at 32 health. That saved the run then.

An arrival that comes in to a standing light shies too (A L8, B L20, B L22). Favour: **as decided**. Leaving the block
gave the course back: in B L37 I laid the Lamp on block 1 and that block was free the next turn. Routes: both arms
leave both routes. The light asks the player to lay it before the hits, when two or more night things stand behind the
front.

**spike-bill** (open; variant ring-and-a-half). Job, the meadow's act in order, 20 dev seeds. The bill is the spike's
health lost to arrivals less a Pick's:

| Arm | Bills | Acts cleared |
|---|---|---|
| as decided | -2.5 to -3.55 | 0.70 to 1.0, against the Pick's 0.55 |
| ring-and-a-half | -0.85 to -2.05 | 0.60 to 1.0 |
| spike-two-blocks | -1.3 to -3.8 | 0.15 to 1.0 |

No arm bills all four spikes on the meadow. My play finds the bill where the job does not look. Run A, as decided,
had one to three spikes. Drive Home ended fights before told arrivals came: 19 were cancelled and 9 came in. Run B,
ring-and-a-half, stood Temper, Light the Room and Struck Lode, which make 4.5 noise a Work. The noise counter shows the
1.5 a ring: B L74 rang twice, dug 4, and left "Noise: 1 of 3". The Lamp-eaters fight (B L73 to L84) then woke an arrival
every Work, each a level heavier: King's Folk at 122 health (each hit 2 harder), then 150, 207, 235, 291, 320, 376,
404, 461 (each hit 26 harder), with 517 next. Each level adds about 30% of the foe's base health and 2 to every hit,
with no top. The course always had one free block, so no spike could be laid over to stop the rings, and I died on
turn 11. The Great Tor fight ran the same way on a smaller scale (B L34 to L39: wolves at 21, 26, 30 and 35). Favour:
**ring-and-a-half**, on the fork's own direction: it has the larger bill, and the bill is real and felt (P1). Taking it
needs LN55 first: once arrivals outgrow the kill rate, it ends in a fight that cannot end, not in a price the player
chooses to pay. Routes: as decided leaves spikes nearly free beside a fast scaler, so stacking spikes is safe for the
Drive Home route. Ring-and-a-half asks the player to hold one or two spikes and to finish fights inside a few Works.
The settling run in order is A2's (LN29 (3)).

**walls** (closed: guard-first). Job: as decided, a wall stands in 38.0% of turns and the mason deck's fights last
5.67 turns. walls-first reads 32.8% and 5.84. Wall fights by deck are the same in both arms. My play: neither deck
drafted a Brace, so Guard against walls never came up. Favour: **as decided**, on the job's larger swing. Routes: both
arms leave both.

**won-fight** (closed: one arm). Job: 10.4% of dig turns are on the winning turn, and an ore costs 0.096 health to
arrivals. My play: 0 digs on a winning Work. A dig the turn before a win was free: 5 of run A's 7 digs drew no arrival
(A L2, L22, L32, L37, L66), and 32 told arrivals were cancelled across the two runs. The measure still undercounts the
free dig. Favour: the **alternative arm** (what was told still comes when the room is cleared), now wireable through
Mechanic.cleared (LN36, A1/A2's). On as decided, the free dig is part of the Drive Home route: dig, then win the next
Work.

**seam-pay** (closed: as decided). Job: as decided, 17.7% of seams dug in part, 28.5% whole and 53.8% not at all.
pays-whole reads 11.7, 28.8 and 59.6. My play dug in part in 4 fights of run A and 3 of run B, and each part paid
(A L7: 3 of 4; A L70: 7 of 8). Favour: **as decided**.

**course-length** (closed: 4, 5, 6). Job: as decided, the caves read budget 2.4%, order 23.8%, beam 80.2% and 7 cards,
against 3.2, 17.8, 90.1 and 6 at four-four-five. The Old Country reads 0.6, 43.3, 53.3 and 8, against 2.1, 37.4, 64.6
and 7. Budget and order favour as decided, and the beam falls. My play: six blocks are where both scalers reach their
height. In A L71, five things standing gave Drive Home 15 times M (660). In B L71, Temper, Read, Swing and a three-wide
Sledge dealt 140 to every foe. Favour: **as decided**, the larger swing. Routes: four-four-five would cap Drive Home at
10 times M and leave no room for the Sledge line.

**draw** (closed: as decided). Job: the blocks bind in 64.6%, 52.5% and 54.1% of turns at four, five and six blocks,
against 51.8, 27.6 and 16.4 at a fixed five. My play: the hand was never short. Built things kept two to four blocks
filled, and Hard's Rubble takes a place in the hand. Favour: **as decided**.

**dig-price** (closed: forge-cheaper). Job: as decided, the best policy takes 80.2% of the meadow's ore, 53.8% of the
caves' and 4.7% of the Old Country's. Every arm stays strictly between none and all, so the fork holds as written.
act-step-sixteen is the one arm where the Old Country's dig is sometimes right: its best policy takes 37.1% there. My
play: the Old Country's dig paid. A L70 dug 7 roots-metal ore, and the forge took Drive Home to roots-metal (A L76),
the jump behind the 660 and 810 hits. Favour: **as decided**. act-step-sixteen is worth a reading by A2.

## Surprises: what I expected, and what the game did

- A L0: I expected only the lamp-eater to pick at random (synthesis 2.11, "the lamp-eater is the pack's one"). The
  screen shows "Moves: picks at random from Bite, Tear, Howl". Six foes pick at random (`content/foes.ts`): the wolf,
  the risen stone, the Thaw, the eel, the crawler and the lamp-eater.
- A L15: "You heal 7, to 70." after the Ice Cave. On Hard, every won fight heals up to 12 (`content/index.ts`
  `healAfterCase`), so a fight that costs under 12 costs nothing.
- A L32: I expected the Pick on the face to dig after the engine killed the last eel. "The fight is over, so the card
  to the right does not fire."
- The screen after A L65 said "no digging card in your hand is a high enough tier for roots-metal". At A L66 the stone
  Pick on block 6, with a Cairn and a Hone to its left, fired at lake-iron and dug 4.
- A L90: "The King 1 ... “Blow: 19 damage twice, unless you have the shield ...” does nothing now: it would change
  nothing". The King died on turn 2 without acting.
- B L74, under ring-and-a-half: every ring line said "rings: 1 noise.", and Temper and Light the Room say "It makes 1
  noise at every Work". The counter moved 1.5 a ring.
- B L75: "Temper on block 1: nothing is to its right for it to change." Cairn, Swing Through and Drive Home stood to
  its right. None of them is an edge.
- The screens before A L64, L70 and L79 printed "which is next is not seen" for foes whose moves repeat.
  On turn 1 the rule (light.order) makes their first move next, and all three King's Folk struck on turn 1.

## Turns with one plain choice

- A L15, L33, L38 and L50: an empty Work won. The screen said the foe "will not live to act".
- A L72 to L75 and B L78: one free block, and Drive Home was the only card that changed the fight.
- B L21 and L22: rime and built things filled the course, so an empty Work was the only play that kept Struck Lode.
- B L84: incoming 104, 74 after walls, at 9 health. Every row lost.

Rows of 0 or 1 card were 21 of 57 Works in run A and 17 of 51 in run B. Things that stand take the course over, as the
rule intends.

## Rules I read twice

- Which things Drive Home counts. Things that stood before this Work count wherever they are, even to its right. A
  Lampstone counts only in the Work it is laid. I checked each row with `forecast` (A L60: the Light the Room to its
  right counted).
- A Mattock that covers the face digs instead of hitting. I planned around it eight times: the face must be dug out,
  covered, or the Mattock laid on the two blocks before it (B L42, L58, L63).
- Laying over a thing works only when no block is free. In A L49 and B L78 to L84 I wanted to lay over a standing
  thing and could not.
- Temper raises only Picks, Mattocks, Sledges and Chisels. Its line "nothing is to its right" misled me once (B L75).

## Defects and findings

1. **A regular fight that cannot end** (B L73 to L84; LN55's class). Three spikes ring 4.5 a Work under
   ring-and-a-half: an arrival every Work, a level heavier each time, with no top. The course was never full, so no
   spike could be taken down. Worst 4. A1's (LN55), in left.
2. **One route carries the run** (LN44, LN51, LN70). In run A, Drive Home dealt 90.9% of the damage. Its partners are
   any built thing. It hit up to 810, and took two Act 3 fights and the King in one or two Works. Run B shows a second
   arranged route: edges under Temper made 63.3%. Worst 3. A3's, and the harness's check (ask LN70-holder), in left.
3. **The ring's words state a third less than the bill under ring-and-a-half.** `mechanics/course/words.ts` line 115
   ("It makes 1 noise at every Work"), line 230 ("rings: 1 noise.") and the noise rule text say 1. The variant's ring
   is 15 units, or 1.5 noise (`noise/tuning.ts`: unit 10, ring 10). Worst 3. This lane's paths.
4. **The seam line says no card can dig when one can.** `mechanics/course/index.ts` builds `reach` from the card's
   printed tier (`reachesSeam(r.t, h.tier, ...)`), not the tier the face gives it after a standing Cairn, Hone or
   Temper. Seen on the screen after A L65. Worst 2. This lane's paths.
5. **The synthesis says one foe picks at random. Six do.** Every meadow night thing that stands behind the front is a
   wolf or a risen stone, so light.order's counting answer never applies there, and only a light answers the meadow's
   dark (`docs/yard/delve/mechanic/synthesis.md` 2.11). Worst 2. This lane's paths.
6. **Turn 1's moves line hides a next move the rule makes known.** Filed as ask `T5-moves-first-turn` to the harness
   (`packages/protocol/src/text.ts` movesLine). Worst 2. In left.
7. **First Works carry the loss** (LN45 (2), LN52). In run A, 85% of the health lost came on a fight's first Work:
   - the Great Tor, 34 (no wall in the first hand: Slam 22 and two snaps);
   - the Mason, 28 (Spear reaches past walls);
   - the Shield-bearer, 14.

   In run B, the first Work of the Lamp-eaters fight took 40 from hidden, random reach. Worst 2. A2's and A4's, in
   left.
8. **The King never acts** (LN54). Each of his moves on turns 1 and 2 "does nothing now" with the kit (A L90, L91).
   Worst 3. A4's, in left.
9. **The Ice Cave depends on the deck** (LN65). Run A's Drive Home deck took it in 2 turns for 7 health. Run B's Lode
   deck took 6 turns, 35 health and 2 arrivals, with rime holding 2 of 4 blocks on three turns. It is a real elite for
   a deck that cannot burst. Worst 1 (a reading). The confirm-seed read is the fixer's.
10. **Stranded ore.** Each metal raises a card only up to that metal. Once the forgeable cards reach it, its ore buys
    nothing. Run B carried 2 to 8 bluesilver ore unspent from the meadow to its death. Worst 1. A1's and A3's forge,
    in left.
11. **The forge raised two to four cards in one visit** (A L39 to L40; B L24 to L26 and L28). This adds evidence to
    the open ask `T7-forge-one-piece`. Worst 1. In left.

No promise of the plan broke in my play. Two held only to the letter:
- "Each keeper's thing takes one thing off the King's side": with the whole kit, the King had nothing left to do.
- "A full course always leaves a way to clear a block": in B's spiral the course was never full, so no way opened.

## The gate (judged by hand: "each fork has a named measure and direction; at most two forks stay open")

- **Named measure and direction.** All nine forks in `yard/games/delve/bible/forks.json` (fell-turn, fell-light,
  spike-bill, walls, won-fight, seam-pay, course-length, draw, dig-price) carry a `measure` and a `direction`, written
  before measuring. I read each field. The job measured every arm on them (`results/T5/r6/p0.json`, 26 chunks).
- **At most two forks open.** One is open: spike-bill, kept as the variant ring-and-a-half (`games/delve/variants/`),
  with `settles` naming the run in order. Eight are closed. My play favours each fork's picked arm. It also favours
  ring-and-a-half for spike-bill, after LN55, and won-fight's second arm.
- **Where the job moved since the last close:** fell-turn's fell-five-blocks reads 8.1 points over as decided, just
  over the interval; read it again at 40 seeds. fell-light still has no arm under the Brace control.

## Late notes

As the file stood at my last read: LN1 to LN70. LN70 was added while I worked. The full table is in the result's
`late_notes`.

## Done

- Two whole Hard runs: one won as decided on the Drive Home route, one lost on ring-and-a-half on the edge and spike
  route.
- The job read against play for all nine forks.
- Three defects found in this lane's paths: the ring words, the seam's reach line, and synthesis 2.11.
- One ask filed: `T5-moves-first-turn`.

## Open

- The three defects in this lane's paths (findings 3 to 5). This seat changes no code.
- In left: the noise spiral (A1, LN55), one route's dominance (A3, LN70), the first Work and the idle King (A2, A4),
  the old board's words, and the harness ask.
