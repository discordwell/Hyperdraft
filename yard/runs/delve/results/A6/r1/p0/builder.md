# A6 r1 p0 builder: the census's twenty, and the drafter

## Short version

- **The drafter (LN90, LN575).** The reference's run policy never took Light the Room or Temper. Their weights (-48.8,
  -48.3) were A3's fit, made before A4 r2 rewrote both cards. Set to 60 and 55, the reference wins **+15.7 points
  [+10.1, +21.2]** on confirm[0..300) (153 to 200 of 300; runs ended in Act 1 -8.7 [-12.7, -4.6]). The test
  `games/delve/test/drafter-takes.test.ts` holds the table to taking each one at a first-morning reward.
- **LN749, the fire census's 20.** 12 are now worth taking: 8 by a content change the lab backs and 4 by weight alone,
  because they already paid. 8 stand, each with its cause below. **The census, read again, still fails:** 13 cards
  and Lucky Coin are never played, against 19 and Lucky Coin before. The twelve are played 34 to 1,358 times in 500
  turn-search runs. Seven of the 20 stand, and six cards the old drafter played 1 to 13 times now go untaken.
- **LN421, LN679.** The Cairns count's `set` now builds Cairns, so `content.core-share` reads cairn's payers (56 of 119
  cards). The check still fails, now on trophies: 0 of 48 act on cairn or on lamplight. Test
  `games/delve/test/pool/cairn-count-set.test.ts`.
- **LN463.** Noise toward the next mark claims `lands: 4` and `does: spurs, foes`.
- **Hard is easy for the reference now.** With both changes, the reference wins 213 of 300 (71%) on confirm[0..300), against
  153 of 300 (51%) on A5's certificate: +20.0 points [+13.5, +26.5]. The owner's quote for `hard.beatable` is "about 25% of the time", and `hard.band`
  proposes 50% at most. Most of the rise is the drafter mend. The reference had been missing an obvious take, so A5's 51%
  understated how easy Hard is for a strong player (L66: that is the cause). The census changes add +4.3 points
  [-1.0, +9.7] to runs won and take 3.7 points [-7.0, -0.3] off runs ended in Act 1 (47 to 36).
  Power meets power (enemy growth) is barred while the stage runs degraded, so this is the first open item.

## The measure

I used `census.no-dud`'s own measure, card by card. The reference (`t2` with the run policy, Hard) takes no card, and the
card is added to its starter. That is read against the same run with Rubble added (a card never played), in fights a
run, against `census.pay-line`. Rubble against nothing added reads -0.46 [-0.82, -0.09]. Arms ran on dev[0..200), or
dev[0..120) for the later ones because the machine was shared, paired by seed. I kept a change when it beat the card as
it was with an interval clear of zero on dev, and confirmed the same pair on confirm[0..100).

Each card's weight follows its pay over nothing added: about 12.6 (the take's own cost in the table) plus 12.8 for each
fight a run it adds. 12.8 is the rate that Hail of Stones' weight (41.6) and pay (+2.26) give.

## LN749: the twenty

"As it was" and "after" are pay over a never-played card, in fights a run, on dev seeds. "Confirm" is the card after
against the card as it was, on confirm[0..100).

| card | as it was | change | after | confirm | weight |
|---|---|---|---|---|---|
| Split the Stone | +0.07 [-0.12, +0.27] | the front foe gains Cracks M, then the tick | +4.37 [+3.72, +5.01] | +5.21 [+4.44, +5.98] | -5.1 to 63 |
| Shake Loose | -1.45 [-2.07, -0.83] | its loose stones hit every foe for M, once | +3.04 [+2.47, +3.61] | +5.03 [+3.99, +6.07] | -18.8 to 46 |
| Fault Line | -1.54 [-2.06, -1.02] | as it is built, every foe gains Cracks M | +1.48 [+0.92, +2.03] | +3.02 [+2.32, +3.72] | -7.3 to 27 |
| Read the Stones | +0.12 [-0.15, +0.38] | every card to its right gains a tier first | +1.46 [+0.89, +2.02] | +1.48 [+0.90, +2.06] | -8.4 to 26 |
| Lamp Niche | -0.04 [-0.41, +0.33] | the next card gains 2 tiers (was 1); LN468's lit walls kept | +1.43 [+0.75, +2.10] | +1.36 [+0.80, +1.92] | -30.0 to 26 |
| Wheelbarrow | -0.18 [-0.68, +0.31] | Guard M + 1 | +0.42 [-0.10, +0.95] | +0.68 [+0.10, +1.26] | -6.8 to 13 |
| Muffle | +1.06 [+0.61, +1.51] | the next card gains a tier | +1.74 [+1.25, +2.22] | +0.49 [+0.05, +0.93] | -20.6 to 29 |
| Hush | +0.94 [+0.45, +1.44] | Guard M + 1 | +1.57 [+1.05, +2.10] | +0.35 [+0.001, +0.70] | -32.0 to 27 |
| Look for Flaws | +4.00 [+3.48, +4.52] | none: it pays | | | 0.7 to 58 |
| Anvil | +3.81 [+3.25, +4.38] | none: it pays | | | -17.8 to 55 |
| Take Down a Peg | +0.32 [+0.01, +0.63] | none: it pays (adding a hit read no better) | | | -7.1 to 12 |
| Cairn Hammer | +0.27 [-0.06, +0.60] | none: at the line; it pays in a deck of Cairns | | | -1.3 to 10 |
| Clear the Rubble | +0.03 [-0.37, +0.43] | stands: a hit for M read +0.18 [+0.04, +0.32] on dev but +0.17 [-0.27, +0.61] on confirm | | | -13.2 |
| Quarryman's Bar | -2.41 [-3.05, -1.77] | stands | | | -14.6 |
| Night Eyes | -1.00 against nothing | stands | | | -10.2 |
| Counting Stones | +0.07 [-0.18, +0.33] | stands | | | -12.2 |
| Through-Stone | -0.97 [-1.39, -0.55] | stands | | | 0.8 |
| Claim Cairn | -4.02 [-4.55, -3.49] | stands | | | 0.8 |
| Dowsing | -3.09 [-3.79, -2.40] | stands | | | -7.6 |
| Lucky Coin (keepsake) | never bought | stands | | | buying a keepsake: -29.9 |

Muffle and Hush already paid over the line as they were. Their fault was the drafter's weight. I kept the buff because
A5's lab read both as weak and each buff beat the card as it was on both seed sets. Hush's confirm only just clears zero.

**Why the eight stand.**
- **Clear the Rubble.** Its buff did not confirm, so I put the card and its weight back as they were.
- **Quarryman's Bar.** It gives Cracks only to a foe already cracked. That is A3 r2's rule (bold R5) for LN297: a scaler
  does not pay for what a deck starts with. LN460 keeps the rule. A Bar that cracks any foe read +2.48 over a
  never-played card, but it pays for the starter's edges, and six quarry tests pin the rule. I tried that version and put
  the old one back. In a deck that takes nothing, a stand that waits for Cracks holds a block for nothing, so this
  measure reads it under a dead card.
- **Night Eyes.** A lit fight hides no move (`games/delve/mechanics/course/index.ts` `intentHidden`), and the starter's
  Lampstone lights the fights it is laid in. In a starter deck, Night Eyes does what the Lampstone already does. Adding
  Guard M + 1 lifted it +0.39 [-0.05, +0.83], still under a dead card.
- **Counting Stones.** It draws a card for each Cairn standing. In this game draw buys choice, not plays: the hand holds
  six cards for a four-block course. With Guard M + 1 added it read +0.18 [-0.06, +0.42], an interval holding zero.
- **Claim Cairn and Dowsing.** Each puts ore in the seam. With ore there, the Pick that the reference lays on the last
  block digs instead of hitting. The digs are noise, and the arrivals kill it: with plain Claim Cairn, 150 of 200 runs end
  in the first fight (6 arrivals in 10 turns on the seed I read). Ore once as built read -3.44 against nothing, and ore
  with Hush 3 read -4.84, so the noise is not the whole cause. The rest is the Picks' hits lost to digging. A Cairn that
  lifts the card to its right would pay, but that is the common Cairn's own act. I read this as the leaf's greed for ore
  (LN90), not a fault of the cards, and leave it open.
- **Through-Stone.** A Cairn that mends the walls to its right reads -0.97 under a dead card. I did not dig further: open.
- **Lucky Coin.** It is sold only on the trader's second shelf. The run policy prices every keepsake bought at -29.9 and
  has no feature for one keepsake, so no player buys it. Making it held is a player change: open.

**The census, read again** (`pnpm sim:coverage --game delve`, written to `run/lab/coverage.json`, then the check
`content.fire-census`): **fails, 14 never fired** (13 cards and Lucky Coin), against 20 before. It ran on the final
content, Clear the Rubble put back: 3,000 encounters and 300 runs each for random and greedy, and 500 turn-search runs
drafting by the lane's run policy (389 won). It is in `run/lab/coverage.json`, where the gate reads it.

- **Now played, of the twenty** (plays in the 500 turn-search runs): Hush 1,358, Shake Loose 1,219, Split the Stone
  1,203, Lamp Niche 808, Muffle 576, Anvil 496, Fault Line 485, Look for Flaws 453, Read the Stones 429, Wheelbarrow
  284, Cairn Hammer 42, Take Down a Peg 34. Light the Room went from 21 to 2,377 and Temper from 34 to 1,984.
- **Still never played, of the twenty:** Clear the Rubble, Quarryman's Bar, Night Eyes, Counting Stones, Through-Stone,
  Claim Cairn, Dowsing, and Lucky Coin never held. Each stands for the cause given above.
- **Newly never played:** Mother Lode (3 plays before), Brittle Ground (13), Freeze and Thaw (8), Counterweight (3),
  Set the Foot (1) and Prospector's Lamp (1). Waymark went from 1 play to 2 and stays in. Each was at the census's
  edge before. Each weight sits at or under the take's own cost (-12 to +1), and the drafter now takes Light the Room,
  Temper and the twelve above at the offers these used to win. Brittle Ground waits for a cracked foe, as the Bar does
  (LN297, LN460). All six fire in the census's sampled encounters, so each one's effect works. I did not read their pay
  this round: by the owner's rule of today (BRIEF 5.89) a gate advises, and no work starts only to turn it green.

Nothing in this stage's changes crashes or leaves a player with no way on, as far as I know. The census found 0
stalemates and 0 problems, and all of delve's tests pass. The stalled runs in open item 5 are the reference player
looping, not the game: a person can always go on.

## Other late notes this stage takes

- **LN421, LN679 (`content.core-share`).** `games/delve/mechanics/course/counts.ts`: when asked for more Cairns than
  stand, the count's `set` builds them (made for the fight, on the first free blocks). When asked for fewer, it throws
  them down, as before. The share probe now reads cairn on 56 of 119 card kinds. The check still fails: "cairn: 0
  trophies act on it", the same for lamplight, and LN177 asks for at least 3. Yet Cairn-Builder's Mallet, Stonemason's
  Gloves, Dovetail Gauge and Mossy Cairn all act on Cairns. The probe adds a trophy to a fight that has already started
  (`packages/sim/src/share.ts` `relicRoles`), so a keepsake that acts at a fight's start never builds. Open.
- **LN463, LN680 (`content.counts-explained`, noise toward the next mark).** `games/delve/mechanics/noise/counts.ts`
  claims `lands: 4` and `does: [{ move: "spurs", when: "foes" }]`, with its comment brought up to date. The check did
  not read it again this round.
- **LN438, LN441 (judge rows).** I did not harden Act 1, and Rain of Stones is as it was. The census changes do ease Act 1
  (runs ended in Act 1 -3.7 points [-7.0, -0.3], 47 to 36 of 300), which the mid-check reads against LN438's tricky opening.

## Changes kept

Ten rows of `run/changes.tsv` (the proposal gate's own `proposalFaults` reads them with no fault): the drafter's two
weights, the census cards' weights, and the eight content changes (Split the
Stone, Shake Loose, Fault Line, Read the Stones, Lamp Niche, Wheelbarrow, Muffle, Hush). The words, the skeleton and the
tests follow each change: `test/pool/{lamplight,quarry,neutral,cairn}.test.ts`, `test/course.test.ts`, and the examples
`examples/noise.ts` (noise-heard: a Brace now stands between Muffle and the Pick) and `examples/spikes.ts` (lode-ore: the
Lode fires a tier up). Split the Stone joins the status table's appliers of Cracks.

## Checks I ran

- `content.fire-census`: fails (above).
- `content.core-share`: fails (above).
- `pnpm typecheck`: clean. All of delve's tests pass (`games/delve/test`).

## Open, worst first

1. Hard is easy for the reference: 213 of 300 (71%) on confirm, after the drafter mend. Ask: enemy growth once trust reopens
   (`hard.beatable`, `hard.band`).
2. The fire census still fails: 13 cards and Lucky Coin never played (7 of LN749's 20, Lucky Coin, and 6 cards at the
   census's edge that the mended drafter no longer takes). Advisory by BRIEF 5.89.
3. The leaf digs seam ore on the last block and dies to the arrivals (Claim Cairn, Dowsing). Ask: weigh the noise and
   the arrivals in the leaf, or mend `games/delve/players/search.json` through `pnpm sim:cause` (LN427 to LN429).
4. `content.core-share` reads 0 trophies on cairn and lamplight because the share probe adds a trophy after the fight
   has started.
5. Stalled runs: 7 of 7,080 lone runs (Cairn and Through-Stone as they are among them) and A5's seed 1002460, where the
   reference lays no edge for 60 turns. A person can go on (`fights.every-fight-ends`).
6. Split the Stone is now the strongest uncommon by this measure (+5.21 on confirm). LN441 lets a strong card stand.
   `bold.far-stronger` reads it.
7. Not read again this round: LN419 (`balance.pool-seen`), LN420 (`bold.spike-proved`), LN422 (`content.counts-explained`),
   LN427 to LN429 (the measuring player beaten on 2.7% of turns), LN431 (no `growth-use` reading).

## Asks

- `A6-census-partners` (to harness): `census.no-dud` reads each card alone in a starter that takes nothing. So a card
  that scales a count the deck must arrange (LN297, LN460) reads under a dead card by design, and the measure asks every
  payoff card for a floor act. The ask: read such a card beside the cards that make its count.

## Seeds and cost

Every probe ran on dev seeds and every confirm on confirm seeds; no frozen seed was used. The machine's four worker slots
were shared with another game's gate throughout, and I held at most two. The fire census and the whole-run confirm were
run twice: the first time with Clear the Rubble's buff, which I put back when its confirm held zero.
