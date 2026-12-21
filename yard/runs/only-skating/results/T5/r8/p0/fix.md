# T5 r8 p0 fix: only-skating's probes

The lane is `yard-trunk-lanes/only-skating/gameplay`, based at `13e655079` (the trunk merged in after the r7 gate at
`6f310b006`). The game's files are unchanged since that gate. Every change is in the lane's working tree for the stage's
end; nothing is committed.

The gate (`run/verdicts/T5.json`) blocked on `fights.every-fight-ends`: two of the first-time player's lost fights read
as soft locks. I mended the game's part of both, and filed the harness's part as two asks. The bands `content.count-twice`
and `content.counts-explained` failed too; I mended one of their faults and filed the cause of four more.

## The gate: two lost fights read as soft locks (LN154, B5.29-fights-end)

I rebuilt the gate's first-time player reading in the lane (30 dev seeds, every fight it does not win played on from
its second turn). It finds the same 30 traps, 2 of them soft locks, in 26 seconds.

**The Walking Cathedral, seed 1000101, fight 83.** The strongest player lands every turn. Every other turn the
Cathedral's Stained Glass lays 10 Block, which takes a landing of one Hands trick whole, so the fight's progress does
not move. A landing empties the bar with the line (`mechanics/line/state.ts` `freshLine`), and decay takes one of each
kind on a ride (LN599). So a kind raised by one is back at none by her next turn, by rule. The reading called it "Hands
... back where it started: every turn undoes his work". The line already stated `empties: "turn-end"` for that reason.
The bar's four kinds did not.

- Mend: the four kinds state `empties: "turn-end"` (`mechanics/line/counts.ts` `kindCount`).
- After it: the fight is a lost position (the hero began it at 31 of 70 health; the strongest player from its start wins
  with 7 left, and from turn 2 at 24 health it loses).

**The Pay Wagon, seed 1000185, fight 157.** This is a lost race. From the fight's start the strongest player wins in 13
turns with 6 of its 52 health left. The first-time player's turn 1 dealt 8 where the strongest's deals 20, and the wagon
laid 16 Block. From turn 2 the strongest player and the one five times as wide each lose in 12 turns. Each takes 190
health off the foes, and the wagon stands at 40 of 202 behind 16 Block as the hero falls. The mend above takes away the
"grind work undone" the gate read here too. But trapOf's third rule (`packages/sim/src/soft-lock.ts`: both lose, the
strongest wins from the start, the hero still has half his most health) still calls it a soft lock. It reads the
margin of the start's win, not a state a foe was driven into.

Why the first-time player meets this race at all: its choices between fights are G1's, by the sim's default run table,
whose `misc` weight is 0. The line's stated card worth (`Mechanic.cardWorth`) goes in `misc`, so it reads as nothing.
Over the gate's 30 seeds G1 took 30 of 142 card offers, every one a card with a core face (Bail Out 7, Scout 6,
Mixtape 5, Late Flip 4, Boardslide 3, Crooked Grind 3, Pivot 1, Rail Ride 1). It took no spin, flip or Hands card. It
took none of 156 blessing offers. At seed 1000185 it skipped Inverted 540, Fakie 360, Japan and Smith, and met the
wagon with the starter, Bail Out and Pebble. The strongest player's own decks played 9 turns past set-up in all, over 72
Pay Wagon fights (`run/lab/boss.md`).

| First-time player, 30 dev seeds | Soft locks | Lost positions | Won from turn 2 |
|---|---|---|---|
| The gate's build | 2 | 11 | 17 |
| This round | 1 (the Pay Wagon, rule 3) | 12 | 17 |

Asks filed (harness):

- `T5-lock-race`: rule 3 reads a lost race as a soft lock; wanted, a soft lock only where the state blunts the
  player's work, with a test on this seed.
- `T5-g1-blind`: G1 and the first-time player draft blind to every card the line fires and take no blessing.

## The bands

**`content.count-twice`.** Each kind reads as doing the line's job, because each kind adds to the multiplier (LN665,
LN666). This is the class of ask `T5-count-twice-multiplier` (open since r7). I made no change.

**`content.counts-explained`.** Nine faults:

| Count | Fault | Cause | Done |
|---|---|---|---|
| sand | unmade | Only the lord throws it, in Act 3's boss fight, which no plain run reached | Sand states `standsIn: [a3_boss]`, so the check lists it apart |
| debts, blessings | unmade | G1 takes no blessing (0 of 190 offers) | ask `T5-g1-blind` |
| grind | says Block as a card is played | Only Dig In makes it, and G1 never takes it; a count met often is not read again with its payers | ask `T5-g1-blind` |
| grind | says Block as the next turn starts | Last Rail, a ride with four grinds leading, which no blind draft builds | ask `T5-g1-blind` |
| hanging | unmade | Dead Hang, a ride with four Hands leading; no Hands card is taken | ask `T5-g1-blind` |
| Grip | shows in 23 of 140 fights | Grip is spent only on a ride that took health, and Block stops the closing-in hit | open; the session arm's Block rule is the mechanic's (T3) |
| closing in | shows nothing, says it costs health | Block stops the closing-in hit (session arm), so taking the count away changed no step | open, as Grip |

## Advisory checks

- `content.pool-seen-census`: the pools are too small (uncommons 24 of 30, rares 4 of 10, relics 11 of 20 at these
  offers; LN542). Pool depth is A3's.
- `players.growth-use`: untrusted. It needs a person's runs of this build, and there are none.
- `bold.far-stronger` passes. Inverted 540 does the starter's work (+20.1 against the line of 18); LN504 and LN380 hold
  it as data. Fakie 360 (+17.7) and 360 (+17.0) sit just under it.

## Forks

`signature` stays open as `three`, and `bargain` stays open for the owner (LN636). That is two, the most allowed. Their
chunks were read on the build before LN669 and the level; this round adds no reading.

## Routes

This round changes no rule, card or number, so the routes are as T5 r7 read them on the levelled build: spin-led runs
won 14 of 47, flip-led 4 of 32, grind-led 0 of 2 and Hands-led 0 of 7, and no run without a 720 won.

## Tests

- `test/fixes-t5-r8.test.ts`
  - "one Hands trick landed into Block every turn reads no count of the line as work undone": fails without the
    mend (Hands, 5 times).
  - "its lost Walking Cathedral is a lost position: no fight it loses is one no play wins from": the gate's seed; fails
    without the mend (soft-lock).
  - "the cases sand states it stands in are every case holding a foe whose move throws sand": fails without
    `standsIn`.
- `test/counts.test.ts`: the list of counts that state `empties` now holds the four kinds.

The game's typecheck passes. The game's suite passes: 754 tests and 5 todo of 759.

## Decisions

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| The four kinds state `empties: "turn-end"` | Read the decay apart in the sim | The line already states it for the same landing; a landing empties the bar by rule, and decay is the owner's rule (LN599) | Drop `empties` in `kindCount` |
| The Pay Wagon's race goes to the harness, and no game change | Change the wagon or Act 1's level | The strongest player's own decks played 9 turns past set-up in all over 72 wagon fights; only a blind starter deck makes a 13-turn race | Answer ask `T5-lock-race` by changing the game instead |
| No change to the session arm's Block rule for the closing-in hit | Let the closing-in hit pass Block, as the codex arm does | Promise "Block stops the closing-in hit" is the mechanic's; r7 left free rides to T3 | Step the game back to T3 |
| T7's word asks to gameplay (`T7-price-words`, `T7-pack-words`, `T7-hit-counted`, `T7-one-way-seen`) left open | Take them now | None of them must close at this stage; each changes words the client and the text digests read | Take them at the next gameplay round |

## Done

- The bar's four kinds state that a landing empties them. The gate's Walking Cathedral is a lost position.
- Sand states the fight it stands in.
- Asks filed: `T5-lock-race` and `T5-g1-blind`.

## Open

- `fights.every-fight-ends` (gate): the Pay Wagon's lost race reads as a soft lock until ask `T5-lock-race` is
  answered. Ask `T5-g1-blind` names why the first-time player meets bosses with the starter.
- `content.count-twice` (band): ask `T5-count-twice-multiplier`.
- `content.counts-explained` (band): grind's two claims, hanging, debts and blessings wait on ask `T5-g1-blind`. Grip
  and closing in are the mechanic's (Block stops the closing-in hit).
- The lab readings are stale on this build (the mechanics changed). The gate makes them again.
