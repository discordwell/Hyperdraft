# T5 r6 p1: triage

Stage T5 (probes) of `delve`, round 6, following the owner's send-back (LN48). I read the job's 26 chunks
(`run/jobs/T5/r6/p0/`), the six players' reports, `bible/forks.json`, `bible/plan.ts`, round 5's result, the course
and noise modules, and core's lead draw. I checked each defect a player named in this lane's code, wrote one failing
test for each real one, and wrote this round's reading into each fork's `settled` note. All of it is in the gameplay
lane (`yard-trunk-lanes/gameplay`), uncommitted, on `507ba8764`:

- `yard/games/delve/test/probes-r6.test.ts` (new): 7 tests that fail now, one for each of findings F1 to F7, and 6
  guards that pass now and must still pass after the fix.
- `yard/games/delve/bible/forks.json`: one "T5 r6" sentence added to each fork's `settled.why`. No arm, measure or
  direction changed.

`tsc -p games/delve` is clean with the new file. `variants.test.ts`, `forks.test.ts` and `promises.test.ts` pass (44
tests). I did not run the whole-game loop: the integrator runs it.

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** The nine forks in `yard/games/delve/bible/forks.json` (fell-turn,
  fell-light, spike-bill, walls, won-fight, seam-pay, course-length, draw, dig-price) keep the `measure` and
  `direction` that T4 wrote before anything was measured. I changed neither. The table below holds this round's job
  against each one.
- **At most two forks stay open.** One fork is open: spike-bill, as the named variant `ring-and-a-half`
  (`games/delve/variants/ring-and-a-half.ts`). Its `settled.settles` says what settles it. The other eight are
  closed, each on the arm it closed on in round 1. `test/variants.test.ts` checks the count and the variant's sets,
  and it passes.

## Each fork against its measure

The job ran 20 dev seeds an arm (40 for fell-light). Its interval is about 7 points either way on a share near one
half. "As decided" is now each closed fork's picked arm.

| Fork | As decided | Other arms | Direction | Players | Settled |
|---|---|---|---|---|---|
| fell-turn | (a) 49.96%, (b) 4.52%, free 3.21 | five blocks 58.12 / 2.34 / 4.25; first hand one 48.35 / 5.26; none 47.84 / 5.38; flat wall keeps 44.72 / 7.07; flat wall open 45.41 / 6.92 | (a) at least 44.8%, (b) under 8%; of those, highest (a) | 3 favour four blocks; 3 read the measure for five, 2 of them naming LN43 against it | **Closed, kept: flat-wall-leaves at four blocks.** Five blocks moved past the interval. See below. |
| fell-light | light 10.20, never laid 10.23, Brace 3.79; laid 61.3% | lamp keeps its block 9.78 / 10.23 / 3.79; lit takes a tier 4.23 / 4.57 / 1.47 | less health lost with the light than both controls | 4 as decided, 1 lit-takes-a-tier | **Closed, kept: lamp-free.** No arm meets the direction (a broken promise below). |
| spike-bill | bills -2.5, -3.3, -3.55, -3.45; the Pick clears 0.55 acts | ring-and-a-half -1.45, -0.85, -2.05, -0.95; spike two blocks -1.3 to -3.8, and three spikes clear fewer acts than the Pick | every bill above zero, acts cleared not below the Pick's; of those, the largest bill | 3 favour ring-and-a-half; 3 keep it open for the run in order | **Open: variant ring-and-a-half.** |
| walls | a wall stands in 38.0% of turns; mason fights 5.67 turns | walls first 32.8%, 5.84; walls built in the same share of each deck's fights | walls in more decks than the mason's, mason fights no longer | 4 as decided, 2 neutral (no Guard card held) | **Closed, kept: guard-first.** |
| won-fight | 10.4% of 896 dig turns win the fight; 0.096 health an ore | none (one arm) | fewer free digs, and a fight with a spike can end | 2 favour the waiting arm; all say the free dig is the Work before the win | **Closed, kept: as decided.** LN36 gives the waiting arm to A1 and A2. |
| seam-pay | part 17.7%, whole 28.5%, none 53.8% | pays whole 11.7 / 28.75 / 59.6 | a middle share of each | 6 as decided | **Closed, kept: as decided.** |
| course-length | caves: budget 2.39%, order 23.8%, 7 cards, beam 80.2%; Old Country 0.61, 43.3, 8, 53.3 | 4-4-5: 3.24, 17.8, 6, 90.1; 2.10, 37.4, 7, 64.6 | budget lower, order higher, cards the screen holds, beam not falling | 6 as decided | **Closed, kept: as decided.** It wins its first two measures; the beam's fall is the reference player's (A2). |
| draw | blocks bind 64.6, 52.5, 54.1, 51.0% at 4 to 7 | fixed five 51.8, 27.6, 16.4, 9.1%; hand short 2.0% at six | blocks bind in most turns at every length | 6 as decided | **Closed, kept: as decided.** The direction now holds at every length (round 1 missed it at 5 and 6). |
| dig-price | best share: meadow 80.2% (+0.21 acts), caves 53.8% (+0.025), Old Country 4.7% (ore-none) | dearer 37.6 / 6.7 / 3.9; at a seam 30.0 / 16.4 / 4.4; step 8: 74.6 / 24.5 / 5.0; step 16: 81.0 / 24.6 / 37.1 | strictly between none and all in every act | 6 as decided; 1 flags step 16 | **Closed, kept: forge-cheaper.** Every arm holds the direction. |

**fell-turn moved past its interval, and stays at four blocks.** By the written direction, five blocks wins: 8.2
points over at 20 dev seeds, and 6.9 points over on confirm seeds 100 to 299 (7,000 fights; player-model-a's runs of
the fork's runner, which I read). Both arms hold both lines. I keep four blocks for three reasons, and say so in
`forks.json` as LN27 asks:
- LN43: the owner ruled that Act 1's curve on Hard is right as it stands. A fifth block makes the meadow easier for
  the blind first run that he approved.
- LN20 (2): the growth between acts that the player feels (four, five, six blocks). Five blocks on the meadow removes
  its first step.
- The brief's routes rule: a fifth block gives Drive Home a fourth thing standing in Act 1. Drive Home is the route
  that already wins every strong run (below), and no other route gains as much.

The owner's rows outrank the direction. Overrule: set `tuning.mech.course.lengths` to [5, 5, 6].

**dig-price.** step 16 raises the Old Country's best share from 4.7% to 37.1%. That rests on 17 acts cleared of 80
against ore-none's 16: one act, inside the noise. The same arm cuts the caves' share to 24.6%. Its switch, the act's
count step, also lightens every spike's bill. The fork stays on forge-cheaper. Three players dug the Old Country's
seam and forged roots-metal with it (player-model-a, player-model-b, player-first-timer-b), so the reference player's
4.7% is its own gap (A2, LN29 (1), LN56).

**fell-light.** lit-takes-a-tier is nearest the Brace (2.76 over). It also lowers health lost in the "never laid"
control, from 10.23 to 4.57, so what it buys is a tier on every hit, not the light. The pick, lamp-free, has been every
place's rule since T3 round 3. Its unmet direction is A2's (LN29 (2)).

**spike-bill.** It stays open, because the meadow's population cannot show the bill. Players found it later and paid
it in Works. player-model-b's run on ring-and-a-half died in Act 3 to arrivals that came one level heavier every Work
while the course never filled (LN55's class). Two first-timers' last fights ran on after the King fell. A kill to a
spike's left also ends the Work before the spike rings (player-model-d), and no arm measures that. Under the variant
the words still say "1 noise" (F4).

## LN65: the first minute on confirm seeds, and the Ice Cave

- **The order line holds.** Confirm seeds 100 to 299, the fork runner with the leaf as T4 built it: as decided reads
  (a) 49.14% and (b) 5.35% at Regular, and 45.92% and 5.26% at Hard. That is 1.1 points over LN30's 44.8% at Hard, as
  the T3 r4 referee predicted (45.9%). The line is not under, so the first foes stay as they are. The numbers are
  player-model-a's runs; I read their output files
  (`yard-trunk-lanes/delve/scratch/T5/r6/p1/player-model-a/confirm-fell-turn-*.json`).
- **The Ice Cave is not sized yet.** This is finding F8, for the fixer.

## The routes each arm leaves, and what each asks

Every arm of every fork leaves the same routes:
- **Drive Home**: it needs things standing to its left or on the course, and tiers (Cairn, Hone, Swing Through).
- **The mason**: Raise the Fold with Drystone Walls. Each wall's gain hits the front foe.
- **Temper with edges**: Pick, Mattock, Chisel and Sledge to its right.
- **Light the Room and Struck Lode**: hits on every foe, paid for in noise.

No arm limits what Drive Home counts. What each fork changes:
- **fell-turn.** Four blocks asks Drive Home to give up a dig or a stander each Work. Five blocks feeds it one more
  stander and gives the tools route room.
- **fell-light.** Lamp-keeps-its-block would make the light a lasting Drive Home stander for free, against LN44.
  Lit-takes-a-tier raises every hit after the light, for edges and Drive Home alike.
- **spike-bill.** Ring-and-a-half taxes the four spike routes and leaves Drive Home untaxed. It asks a spike deck to
  win inside a few Works.
- **course-length.** 4-4-5 would hold Drive Home's count to 10 times its size and leave no room for the Sledge line.
- **dig-price.** The cheap forge raises Drive Home fastest. A dearer forge slows every route alike.

In play, every one of the five winning runs was a Drive Home run:

| Run | Drive Home's share of the damage |
|---|---|
| player-model-a run 1 | 82.1% |
| player-model-b run A | 90.9% |
| player-model-c | 77.8%, overkill taken off |
| player-first-timer-a run 1 | 91.2% |
| player-first-timer-b | 69% (58% of the health taken off foes) |

Every run on another route lost or stopped:
- player-model-a run 2 (the mason) lost at the Act 2 boss.
- player-model-b run B (Temper and edges) lost in Act 3 to its own noise.
- player-first-timer-a run 2 (tools) lost at Act 1's boss.
- player-model-d run 2 (Temper) stopped after Act 1.

This is LN44's case: the second and third routes are A3's (LN63), and the check is the harness's (LN70, ask
`LN70-holder`).

## Promises the plan made that play broke

1. **fell-light's direction** (LN20 (5), LN23 (2)): in every arm since round 2, a light lowers health lost by less
   than a Brace in its slot.
2. **spike-bill's direction** (LN23 (3), P1): on the meadow, every spike's bill is below zero in every arm.
3. **Synthesis 2.11's aim, "a first turn in the dark can be answered by a player who looks"**: no screen says that a
   foe opens on its first move (F7). Six foes pick their moves at random, where 2.11 says one does (F9). On the
   meadow, the wolves and risen stones behind the front cannot be counted.

Two promises held only to the letter:
- **Promise 17**: with every keeper's thing, the King does nothing. He dealt 0 in three won runs (LN54, A4).
- **Promise 26**: in the noise spiral the course never filled, so no way out opened (LN55, A1).

One promise broken in round 1 now holds: the meadow's first minute, LN23 (1).

## Findings for the fixer, worst first

Each failing test is in `yard/games/delve/test/probes-r6.test.ts`, and its title ends "(fails now)".

- **F7 (3): the first turn in the dark never says which move comes first.** Players b, c, d and first-timer-a. Synthesis 2.11 makes
  a foe that repeats its moves open on the first of them. His Folk's turn-1 screen says "intent hidden",
  "Moves: Strike, Two Blows, Close Ranks over and over; which is next is not seen", and "The starlight here is too dim
  to see what any foe will do". player-model-c lost 98 of 135 health on first Works to hidden intents, and
  player-first-timer-a lost 80 of 102 in Act 3. The module's part is the dark's own line (`words.ts` `DARK`). The moves
  line is the chassis's (ask `T5-moves-first-turn`).
- **F6 (3): Act 3's board lists a lead that cannot be followed.** Players a, c, d and first-timer-a. The Old Country has two pool
  fights, so its street lead is drawn on day 2 or 3 at every seed. That lead points at the cold open, His Folk, which
  is already won. A closed case cannot be played (`caseIsPlayable`, rule 122), yet core's `drawLead` takes a street
  lead without that test, and the board shows "Open until day 5. Reward: 15 gold and a card." with no follow. The
  cause is core's draw: it offers a lead it would refuse. The first game's street cases are always playable, so the
  same test there changes nothing. The alternative is delve's content (a third pool fight, or no street lead). The test
  reads days 2 and 3 of every act at 20 seeds on both difficulties.
- **F1 (3): the seam line reads a digger's own tier.** Players a, b, c and d. `index.ts` builds `reach` from
  `reachesSeam(r.t, h.tier, ...)`, the card's printed tier. A Cairn, Hone or Temper standing to the face's left lifts
  every digger laid there. The line said "no digging card in your hand is a high enough tier" on Works where the Pick
  dug 2 to 6 ore. Test: a wood Pick with a Cairn standing on block 1 digs 2 (guard), and the line names it (fails).
- **F2 (2): a digger with no room is called too low a tier.** Players a and d. `faceLine` reports an empty `reach`
  with a digger in hand as a tier fault. A stone Mattock reaches bluesilver (guard). With a wall on block 3, the line
  says its tier is too low.
- **F3 (2): Temper says nothing is to its right when cards are.** Players b, c, d and first-timer-b. In `work.ts`,
  `nextEmpty` emits `alone` for an edge tier with no edge to its right. `words.ts` then says "nothing is to its right
  for it to change". Test: Temper, Swing Through, Drive Home. The guard is Temper on the last block, which keeps its
  line.
- **F4 (2): under ring-and-a-half, every word of a ring says 1 noise.** Players b and d. The ring is 15 units, 1.5 noise
  (`noise/tuning.ts`), but `courseText` ("It makes 1 noise at every Work") and `tellAbout`'s "rings: 1 noise." are
  fixed strings, and the counter floors to "1 of 3". The variant is the open fork, so its bill is mispriced to whoever
  plays it.
- **F5 (2): the tiers line says every card's numbers grow with its tier.** First-timers a and b. The ladder line
  (`words.ts` `LADDER`) is on every fight screen. False Dawn, Topple, Light the Room, Struck Lode, Set a Prop and Temper
  carry numbers that never change by tier (`tiered` is false). The hand still names them "(stone)", and a Cairn before
  them did nothing the line led players to expect.
- **F8 (2): the Ice Cave is sized on no unseen seeds (LN65; the T3 r4 referee's finding 4).** On 1,000 confirm seeds
  (500 to 1499), the strong player's Act 1 fell from 98.9% to 97.7% under T3 r4's sizes. It lost 15 runs at the Ice
  Cave, against 5 before. LN43 says no stage hardens Act 1 for the expert. The fixer sizes the Thaw on dev seeds and
  confirms on confirm seeds none has used (from 1500 up). The aim is the Ice Cave's losses back to as-built's and Act 1
  inside the noise of 98.9%. The fork's first-minute lines must still hold. The strong player is `notes/delve-balance/drive.ts`
  `--beam 60 --ore-share 3 --take none --forge drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace` on Hard,
  run under the worker lock. There is no unit test: this is a sizing with a measure, not a rule defect.
- **F9 (1): synthesis 2.11 says the lamp-eater is the pack's one foe that picks at random.** Six do: the wolf, the
  risen stone, the Thaw, the eel, the crawler and the lamp-eater (`content/foes.ts` `weights`). It is a sentence in
  `docs/yard/delve/mechanic/synthesis.md`, so it gets no test. It should name them and say that on the meadow a light
  or a wall answers the dark.

## Read, and not defects

- **Drive Home and the Lampstone.** Drive Home's words say "things standing on the course", and the Lampstone's say
  "After this Work it moves off the course". Together they say what two first-timers missed.
- **Two Swing Throughs make three fires.** Each adds one fire. This held every time and contradicts no line.
- **Topple's snap.** After Topple throws down the walls, no wall stands, so a snap follows (promise 24, as written).
- **"11 dug this fight" from a 6-ore seam.** It counts Struck Lode's ore, which promise 22 calls ore dug.
- **Two arrivals on one turn.** They came from two Works (promise 9 holds).
- **Guard spent on a battering hit before the walls.** This is the walls fork's pick (guard-first).
- **A cleared room's written eel still comes, and the told one after it.** This is promise 10.

## Kept from the base, and why

Round 5 was a fix round with no forks touched. I kept every closed pick, the open variant, `plan.ts` and the pack as
they stand. This round changed the world's names and Drive Home's count, not any fork's switch. No arm moved into a
better place on its own measure, except fell-turn's fifth block, which stays out for the reasons above. The plan's
27 promises and the draft pack need no write-back: no fork changed the module's state.

## No step back

The players found one route winning every strong run. They did not find the game solved: order beats a random order
in half the meadow's turns, and the losses came at the bosses and on first turns. The stage's only back edge is T3.
The owner's words keep T3's result (the brief), and LN63 gives the second and third routes to A3. I ask for no step
back.

## Left

- **Drive Home as the one route.** A3's (LN44, LN51, LN58, LN63). The check is the harness's (LN70, ask
  `LN70-holder`).
- **First Works and hidden intent.** A2's and A4's (LN45 (2), LN52, LN53). This includes the lamp-eater's random
  reach on Act 3's first turns, and a light laid in the same Work that reveals nothing that turn (first-timer-a).
- **The King with the whole kit.** A4's (LN45 (1), LN54).
- **Arrivals outgrow fights**: rooms run on after the boss falls, and the spiral under ring-and-a-half. A1 (LN55) and
  A3 (LN30).
- **spike-bill's run in order, fell-light's unmet direction, and the reference player's gaps.** A2's (LN29). The gaps:
  the beam share, the Old Country's 4.7% dig, and 14 to 19% of cave and Old Country acts cleared.
- **won-fight's waiting arm.** A1 wires it and A2 decides it (LN36).
- **The board's stand-ins and their words.** A1's (LN28, LN46, LN45 (3), LN40), with ask `T5-chassis-words-r6`:
  - one-choice day 5 pages;
  - "case";
  - gold with no use;
  - a harder fight paying the same;
  - "Exhausted: N";
  - "The last of them are in".
- **Turn 1's moves line** (ask `T5-moves-first-turn`) and **the King's plate** (ask `T5-chassis-words-r6` part 2).
  Both are the harness's.
- **False Dawn offered in Act 3**, where nothing is a night thing. A3's pool.
- **Stranded ore, and several raises a visit.** Ask `T7-forge-one-piece` (A1).
- **Open asks to gameplay**, placed at A1 or unplaced: `T7-variant-titles`, `T7-prop-on-fell`, `T7-lamp-words`,
  `T7-spike-words`, `T7-dig-words`, `T7-lamp-place`, `T7-forge-one-piece` and `T7-wall-mend-words`. A dig's noise is
  said only on Struck Lode, which is `T7-dig-words`' sibling.
- **The wiki.** W1's: an empty front page, a manual that names the King before Act 1, and the wiki check reading
  light.salt's "no longer" as rule history.
- **Not verified:** model-c's "Lake Eel 2 has no Ravenous" printed after the front eel fell (the line's place), and
  the batter line naming the part that met the wall (it reads as written).
- **Not run or committed:** the whole-game loop is not run, and nothing is committed.

## Done, and open

**Done:**
- Read the job and the six reports.
- Held every fork to its measure. Eight stay closed on their picks and one stays open. fell-turn moved past its
  interval; it stays at four blocks by the owner's rows, said in `forks.json`.
- Read LN65's order line on unseen seeds: it holds.
- Listed the broken promises.
- Wrote seven failing tests for findings F1 to F7. F8 is a sizing with a measure, and F9 is one sentence of the
  document.

**Open:** nothing beyond the findings above, which are the fixer's. Everything else belongs to a later stage or
another lane, and is listed in Left.
