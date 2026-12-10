# T5 r6 p1: player-model-c

Seat: a model player with the engine's tools, playing to win. I played one whole run of the pack on Hard, dev seed
1004343 (dev pool index 620), through `pnpm play:session` in the gameplay lane. I used the session's `forecast` before
each Work, and I read the module's source and the mechanic document to plan. I changed no code.

- The turn-by-turn log, with what I did and why: `run/notes/T5-r6p1-player-model-c.md`. `[N]` is the driver's log line.
- The session folder (it replays with every hash checked): the seat's scratch folder,
  `yard-trunk-lanes/delve/scratch/T5/r6/p1/player-model-c/run-1004343/`. The counting scripts are in `tools/` beside it.

**Kept from round 5.** Round 5 was a fix round with no play. Its base stands: the nine forks in
`games/delve/bible/forks.json` keep their measures and directions, and eight stay closed with their picked arms as the
pack's own. I played the pack as T3 round 4 and T4 round 3 left it: the new world's names and Drive Home's count of what
stands. My readings below change no settled arm. Two of them say the job moved a fork past its interval.

## Result

I won the run with 30 of 70 health. I lost 135 health over 18 fights and won every fight in 1 to 5 Works (mean 2.9).

| Act | Fights (Works) | Health lost | Elite, boss |
|---|---|---|---|
| The meadow | 6 (4, 2, 2, 4, 2, 5) | 11 | Ice Cave won T4, the Thaw dead in 2 Works; the Great Tor dead on T3 |
| The caves | 6 (4, 3, 1, 3, 2, 5) | 36 | the Lake Serpent dead on T1; the Mason dead on T3 |
| The Old Country | 6 (3, 2, 4, 3, 2, 2) | 88 | the Shield-bearer's two Menders dead on T2; the King dead on T2, dealing 0 |

Every point of the 135 came on a fight's first Work. Of it, 98 (73%) came from intents hidden when I laid the row.
Of the 37 I could see coming, the Mason's reach dealt 28, a crawler 8 and the bear 1. Reach dealt 48 in all, through
the walls (the Mason and a lamp-eater). Arrivals never hit me.

## The job, read before play (`run/jobs/T5/r6/p0`, 26 chunks, dev seeds 0 to 19)

As decided now means the picked arms. The numbers that shaped my play:

- fell-turn: every arm holds both lines. As decided reads (a) 49.96%, (b) 4.52%, with 3.21 free blocks.
  fell-five-blocks reads 58.12%, 2.34% and 4.25.
- spike-bill: every spike's bill is below zero in every arm. The Pick's deck clears 0.55 of meadow acts.
- dig-price: the best policy takes 80% of the meadow's ore and 54% of the caves'. In the Old Country, ore-none is best
  at 4.7%.

## Mechanic actions, and how often (counted from the log by script)

37 Works, one of them empty. 70 things built. 13 digs took 55 seam ore. 66 spike rings. 26 Works woke an arrival. 10
arrivals came in, and 29 told arrivals never came because the room was cleared. 3 walls broke. The Fold lay flat 3 times
and stood again 3 times. 3 shies. 18 raises at the forge: 9 on Drive Homes, 4 on walls, 2 on Chisel, 2 on Mattock and 1
on the Fold.

| Fires | Times | Fires | Times |
|---|---|---|---|
| Drystone Wall (with mends) | 54 | Light the Room | 13 |
| Drive Home | 51 | Chisel | 10 |
| Cairn | 40 | Temper | 10 |
| Struck Lode | 22 | Lampstone | 6 |
| Raise the Fold | 22 | Read the Grain | 5 |
| Pick | 14 (10 of them digs) | Mattock | 3 |
| Swing Through | 13 | Hone | 3 |

Damage to foes by source, with overkill taken off (`tools/damage.py`): Drive Home 3,953 of 5,084 (77.8%). Light the Room
5.0%, Raise the Fold 4.5%, Struck Lode 3.9% (plus 1.6% from its hit on each ore dug), wall mends under the Fold 3.0%,
Chisel 2.8%. Counting overkill, Drive Home dealt 8,648 of 9,889.

The line that won the run is the same in every act. I built three or four things that stand (walls, the Cairn, spikes,
the Lampstone in the Work it is laid). Then I laid Drive Home last, with a Swing Through before it when a block was
free. With n things standing it hits n(n+1)/2 × M. The Cairn or a Hone raises its tier. At roots-metal behind four
things it hit 240, and 340 twice with a Swing ([84], [85], [100]).

## Surprises (I expected one thing, and the rules gave another)

1. **[38], [39], [45], [51].** The seam line read "no digging card in your hand is a high enough tier for lake-iron".
   The forecast of a stone Pick on the face read "Pick fires 4 tiers up, at roots-metal +1. Pick digs 6 ore from the
   seam." The Cairn and Temper standing to the face's left raise every digger laid there. The line reads only the card's
   own tier.
2. **[27], [37], [45].** "Temper on block 2: nothing is to its right for it to change." Swing Through and Drive Home
   were to its right. Neither is an edge.
3. **[84].** I forecast two Swing Throughs in a row before Drive Home. "Block 5: Swing Through fires again." Then Drive
   Home fired three times, not four.
4. **[37].** "Lake Eel 2 has no Ravenous." is said after "Lake Eel 1 is defeated" at block 5. The Lampstone fired at
   block 1.
5. **[57].** "Work, laying no card" won the fight. The Fold's two mends and Struck Lode killed the eel ("will not live
   to act").
6. **[77] to [81].** On Act 3's day 2 the board listed "His Folk: King's Folk x3. Open until day 5. Reward: 15 gold and
   a card." That was the act's opening fight, already won. A probe copy replayed to [77] refused "follow His Folk": it
   is not on the Actions list. On day 3: "“His Folk” is gone: its case is already closed."
7. **[83].** "Drystone Wall on block 1 takes 24: a battering hit of 12 strikes a wall twice as hard." The Mender's
   Hammer was 19. I expected the line to name the hit; it names the 12 the wall stopped.
8. **[98].** The King's plate: "“Blow: 19 damage twice, unless you have the shield that takes the King's first blow and
   mends 12, unless you have the bucket the King's menders patch him with” does nothing now: it would change nothing."
   It printed the whole rule to say that nothing happens.

## Turns where one choice was plainly the only one

- **One free block.** 13 of my 53 turns began with one free block, so the row had no order to choose. That was 6 of 19
  meadow turns ([20] to [22], [31] to [33]: three built on four blocks) and 7 of 18 caves turns ([39], [40], [46],
  [47], [57], [67], [68]). No Old Country turn did.
- **[52].** Cairn, Wall, Temper, Swing, Drive Home was the only row that killed the Lake Serpent (248) before its first
  move: 144 twice.
- **[92].** Two roots-metal Drive Homes in the hand made the Shield-bearer a two-Work fight. Drive Home on block 5,
  behind the Hone, hit 440. Drive Home on block 6 hit 340.

## Rules I read twice

- Whether a flat Fold that stands again in the Work counts for Drive Home. It does: at [56] the count was 4 with the
  Fold standing again.
- How two Swings stack: each one adds one fire, so two make three fires ([84]).
- The batter split ([83]): the wall takes twice the part it stops. The line names the part, not the hit.
- Told arrivals and written ones. "Clear the room and the fight is won" means a told arrival vanishes when the room
  clears. A written arrival ("Clear the room and 1 Lake Eel comes in") must be fought.
- Whether a card can dig depends on the tier it fires at on the face, not its own. The seam line says otherwise
  (surprise 1).
- A raise is paid in a higher metal when the lower runs short: "Forge Pick #1 to bluesilver (4 lake-iron ore)" ([40]).

## The forks, from my play

Each row gives the job's numbers, the arm my play favours, the turns that show it, and the routes each arm leaves.

| Fork | Arm my play favours | Turns that show it | Routes each arm leaves, and what each asks |
|---|---|---|---|
| fell-turn | **fell-five-blocks**, by the fork's own measure. It reads (a) 58.1% against 50.0% as decided, past the interval of about 7 points, with (b) 2.3% against 4.5%. Caution: LN43 approved Act 1's curve, and five blocks makes the meadow easier for the expert. | On four blocks, once three things stood, 6 of 19 meadow turns had one free block: the Ice Cave T2 to T4 and the Tor T3 to T5. The first hand dealt two built things in 6 of 6 fights. Walls broke twice on the meadow, and each freed block was used the next turn ([14], [27]). | On four blocks, Drive Home gets one card a turn after the third build. The arm asks: build three, then lay one card. On five blocks, Swing and Drive Home can fire behind three built: the same build, paid twice. |
| fell-light | **As decided, over lamp-keeps-its-block.** My play cannot choose between as decided and lit-takes-a-tier. The job does: lit-takes-a-tier is nearest the direction on both controls. With the light laid, health lost is 0.34 under never laying it and 2.76 over a Brace in its slot; as decided it is 0.03 under and 6.41 over. | I laid a Lampstone 6 times. 5 times it was part of Drive Home's count in its Work ([29] 72 not 36, [37] 80 not 48, [64], [79], [99]). Twice it made night things shy ([1]: two wolves lost a move; [29]: the arrival lost a move). None was for Guard: I held no Guard card all run, so "strikes past Guard" cost me nothing. A kept Lampstone would have filled the meadow's course at [29]. | As decided, the Lampstone is a Drive Home partner for one Work and lights the room after. Lamp-keeps makes it a lasting partner, which gives Drive Home more count for free (against LN44). Lit-takes-a-tier makes the light raise every hit: it asks you to light before the hits, and it feeds edges and Drive Home alike. |
| spike-bill | **ring-and-a-half**, the larger bill. Its bills (−0.85 to −2.05) are the nearest zero for three of the four spikes, and Struck Lode reads +2.15 over its silent arm. spike-two-blocks fails the direction: acts cleared fall (Temper −0.40). | 66 rings, 26 marks, 10 arrivals in, 29 cancelled by the win, 0 health lost to an arrival. Each arrival's hit went into a wall, or it died before it acted ([21], [22], [31] to [33], [46], [47], [56], [57], [66] to [68], [80], [84] to [86], [92], [93]). The arrivals grew: 95, 110, 140 and 155 health in the caves, 150 to 207 in the Old Country. They never met a fight that lasted. | ring-and-a-half taxes the four spike routes, and Drive Home's spike partners, the same. It asks you to win fast or wall up. spike-two-blocks taxes Drive Home's spike partners hardest: a spike would cost two blocks for one count. |
| walls | **As decided (Guard first).** No separation in play. | I held no Guard card in any fight, so Guard first or walls first changed no hit. | No route differs. The job's wall-standing share is the swing: 38.0% against 32.8%. |
| won-fight | **Its waiting alternative**: a cleared room brings in what was told. LN36 says `Mechanic.cleared` can now carry it. | 0 of 13 digs were on a winning Work, because the Work stops at the kill and the face is last. 9 of 13 were on the Work just before a win ([3], [8], [13], [21], [26], [32], [39], [46], [67]); the other 4 were two or three Works before it. The win cancelled 29 told arrivals in all, so the measure's 10.4% misses the free dig. | As decided, a timed dig is free for every route: it asks you to count the arrival's turn. The alternative prices the Work before the win: it asks for an earlier dig or a fight that can take the arrival. |
| seam-pay | **As decided (paid by ore).** | Whole 8, in part 4, none 6 of 18 fights (44%, 22%, 33%). The 4 digs in part (13 ore) pay nothing under pays-whole. | As decided pays a dig cut short. Pays-whole asks for the whole seam or nothing, which kills the Lode's ore hits in a short fight. |
| course-length | **As decided (4, 5, 6).** | The Old Country's sixth block let Swing and Drive Home fire behind four built ([80], [84], [85], [92], [100]). No Old Country turn had one free block; the caves had 8 of 18. | 4, 5, 6 leaves room for Drive Home's doubled turn deep in the run: it asks for four built and two free. 4, 4, 5 squeezes the caves to one card a turn. |
| draw | **As decided (draw two more than the blocks).** | The blocks bound on every turn. The hand never ran short: 8 cards for 2 to 4 free blocks in the Old Country. | No route differs. |
| dig-price | **As decided (forge 3, 4, 6).** | I took 92% of the meadow's seam ore, 58% of the caves' and 25% of the Old Country's. I refused digs at low health in the Old Country ([93], [97], [99]) because the act's count carries into the King's fight. 9 of 18 raises went to Drive Homes. | The cheap forge feeds Drive Home first. A dearer forge slows every route the same. |

What the forks leave alone (LN44): no arm limits what Drive Home counts. Every built card in the pool is its partner:
walls, the Cairn, the Hone, the Lampstone and all four spikes. The spikes' own routes dealt about 13% of my damage. In
my run they were mostly Drive Home's count. Temper raised an edge in only 3 of its 10 fires, because the free block went
to Drive Home.

## Strong and flat

- **Strong: Drive Home behind four standing things.** It hit 120 in the caves and 240 to 340 in the Old Country, twice
  with a Swing. The Lake Serpent died on turn 1. The King's 825 health was gone in two Works.
- **Strong: the Fold with walls.** At Fold 4 a roots-metal wall mended 36 and hit for it. An empty Work won a fight.
- **Flat: Temper.** It was a count for Drive Home and rarely lifted an edge.
- **Flat: Brace against depth.** It was offered three times at stone (Guard 6). Reach at depth is 14×2 (the Mason),
  20 (a lamp-eater) and 48 (the King's Great Blow). Walls do not stop reach.
- **Flat: the last boss.** With the whole kit his first two moves "do nothing now". He dealt 0.

## Findings for a fixer (worst first)

1. **One route wins: Drive Home counts any standing thing** (LN44, LN51). It dealt 78% of the damage with overkill
   taken off. Every elite and boss died in 1 to 3 Works. Every built card in the pool feeds it. The owner's test, "a
   scaler that reaches its height with any cards beside it", holds again in a new form: any built card. This belongs
   to the pool stage (A3, LN63). Worst 8.
2. **The King with the whole kit dealt 0 and died on turn 2** (LN54, LN45 (1)). Both of his first moves read "does
   nothing now". Days 2 to 5 of the Old Country hold four followable fights, and each gives one piece, so a run that
   plays every day carries the whole kit to him. Worst 7. A4's.
3. **All 135 health lost came on first Works, 98 of it from hidden intents** (LN45 (2), LN52, LN53). On turn 1 a
   cycling foe's plate says "which is next is not seen", though the rule makes it the cycle's first move. The screen
   never says that a foe opens on its first move. Worst 6. A2's and A4's for the first turn; the plate's words are the
   module's and the chassis's.
4. **The seam line ignores what stands to the face's left** (this lane). `faceLine` in
   `games/delve/mechanics/course/words.ts` reads `reach`, which `mechanics/course/index.ts` builds from
   `reachesSeam(r.t, h.tier, c.seam.metal)` with the card's own tier. A Cairn, Hone or Temper standing to the left of
   the face raises every digger laid there, so the line says no card can dig when one can (surprise 1: a 6-ore dig).
   Failing test: in the caves, with a Cairn standing on block 1 and a stone Pick in hand, the observed seam line says
   "dig it with Pick on block 5". Worst 5.
5. **Reach has no answer a player would take** (inferred, A3). 48 of my 135 health came from reach, through walls.
   Brace's Guard at stone and bluesilver (6, 9) is far below reach at depth (28, 20, 48). Worst 5.
6. **A lead that cannot be followed** (this lane's content, and the harness's word). On Act 3's day 2 the board lists
   the street lead for the cold open "His Folk", with its end day and reward, but offers no action for it. On day 3 it
   reads "its case is already closed". The Old Country's pool holds two fights (`content/acts.ts`), and the board deals
   three leads on day 2. "case" comes from `packages/protocol/src/narrate.ts`, which is the harness's: player-first-
   timer-b filed it this round as ask `T5-chassis-words-r6`. Failing test: on a run that reaches Act 3 day 2, every
   lead the board lists has a follow action. Worst 4.
7. **The noise bill never reached Wren** (the spike-bill evidence above): 0 health to 10 arrivals in 18 fights. Worst 4.
8. **Temper's "alone" line** (this lane). `work.ts` line 240 emits `alone` for an `edgeTier` with no edge to its right,
   and `words.ts` line 248 says "nothing is to its right for it to change". Failing test: with Temper on block 1, Swing
   Through on block 2 and Drive Home on block 3, the Work's lines do not say "nothing is to its right". They say that no
   Pick, Mattock, Sledge or Chisel is there. Worst 3.
9. **The King's plate prints the whole rule** (LN34; protocol `text.ts` quotes core's `conditionText`; ask
   `T5-chassis-words-r6`, part 2): two "unless" clauses on a move that does nothing. Worst 2.

## The gate: "each fork has a named measure and direction; at most two forks stay open"

- **A named measure and direction for each fork.** `games/delve/bible/forks.json` holds nine forks, unchanged since
  round 5. Each has its `measure` and `direction`. This round's job read all 26 arms (`run/jobs/T5/r6/p0`), and the
  table above sets each fork's arm against both.
- **At most two stay open.** spike-bill is open as `ring-and-a-half`, and my play favours that arm. won-fight's
  alternative is the second fork my play would keep open: it can now be wired, and A2 measures it (LN36). fell-turn is
  closed, but the job moved fell-five-blocks past the interval on (a), so I say so here (LN27's rule). The referee
  decides it. Every other fork's settled arm agrees with my play.

## Claims

- Measured (my log, replayed with every hash): every count, share, turn, quote and health number above, and the
  damage shares (`tools/count.py`, `tools/damage.py`; overkill is taken off where an arrival line gives the foe's
  health).
- Measured (the job's files): every fork number quoted from `run/jobs/T5/r6/p0`.
- Measured (a probe copy replayed to [77]): "follow His Folk" is refused on Act 3's day 2.
- Measured (the source): finding 4's cause in `index.ts` `reach` and `words.ts` `faceLine`; finding 8's in `work.ts`
  line 240.
- Inferred: one route wins every strong run. I played one run.
- Inferred: reach has no answer a player would take. I never took a Brace, so I did not test one.
- Guess: five blocks on the meadow would soften the blind first run the owner approved (LN43).

## Done and open

- **Done:** one whole run on Hard, won at 30/70: 18 fights, 100 logged actions, 37 Works. A turn log, the action
  counts, the damage shares, a fork reading from play for each of the nine forks, and nine findings.
- **Open (this lane):** finding 4, the seam line; finding 6, the dead lead on the board, in its content part; finding
  8, Temper's line. Each has its failing test above. I change no code.
- **Left:** findings 1 and 5 are A3's. Finding 2 is A4's. Finding 3 is A2's and A4's. Finding 6's word "case" and
  finding 9 wait on the harness's ask `T5-chassis-words-r6`. The board's pages with one choice (Act 1 days 4
  and 5, Act 2 day 5, Act 3 days 4 and 5) are A1's (LN46). Gold piled up to 569 with no use, and a harder fight pays only 15 more gold (LN28,
  LN45 (3)): A1's. "Exhausted: N" counts the things built on the course (LN40's `standing`): A1's. Open asks to
  gameplay that my play touched, all placed at A1 (LN40): T7-dig-words (finding 4 is its sibling), T7-forge-one-piece
  (I raised two or three cards in one visit, 6 times), T7-spike-words.
