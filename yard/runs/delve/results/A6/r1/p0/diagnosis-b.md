# A6 r1 p0 diagnosis-b: why the A6 bands are where they are

The player is the reference unless named: `--bot t2 --policy games/delve/players/run-policy.json --hard`. Every comparison is paired by seed, with a 95% interval on the paired difference. Every probe ran on dev seeds; the certificate's numbers are its confirm seeds. Each claim is labelled **measured**, **inferred** or **guess**. I changed no code. Every probe was a sim flag (`--prefer`, `--omit`, `--tuning`) or a copy of the run policy with one weight changed, in my scratch folder.

## Short version

- **The certificate is current.** A5 r2 (`run/results/A5/r2/p1/solo.md`) holds. No game, core or sim file changed since its checkpoint, and the content hash is still 239f3722286ff68d. (measured)
- **Act 1 is where the reference loses.** On the certificate's 300 confirm runs, 73 end in Act 1: 72 in an elite or the boss, 1 in an ordinary fight. On dev[0..200), 55 of 200 runs end there: Ice Cave 14, Stone Ring 10, the Great Tor 30, the middle fight 1. 22 of the 24 elite deaths begin at full health. (measured)
- **The noise does it.** With noise switched off, the reference wins +15.5 [+8.7, +22.3] and Act 1 deaths fall from 55 to 10. The wolves that noise wakes deal 42-48% of the damage taken in Act 1's elite and boss fights. (measured)
- **The reference is not the strongest player, and that is a player defect.** Its drafter never takes Temper (0 of 272 confirm offers) or Light the Room (0 of 253). Forced to take them, it wins more: Light the Room +16.5 [+10.0, +23.0], Temper +6.5 [-0.2, +13.2] (reaching Act 2 +17.0 [+11.6, +22.4]). It drafts Feather and Plug at 62% and lays it in 2.6% of the hands that hold it. The rollouts rung, on the same drafter, beats it by +17.7 [+12.5, +22.8]. (measured) Under LN575, LN90 and L64, a measure by this player is not trusted until the drafter is mended.
- **So do not tune Act 1 on this reference yet.** With either stronger line, Act 1 deaths fall: 55 to 35 with Light the Room, 55 to 21 with Temper. Most of Act 1's cost to this player is its draft, not Act 1. B5.23-act1 says an expert's easy Act 1 is right. (inferred from the measured arms)
- **Bands.** `hard.beatable` passes. `skill.ladder` passes on fights reached; on wins, greedy and random tie at 0. `fights.spread` passes. `pace.median-turns` does not fire. `elites.by-choice` passes on the run. `bold.goes-off` cannot be read: it has no line. `archetypes.worth-building` and `bold.systems-multiply` are blind in the lab, which sits at its health ceiling. The route bands and `status.not-dead` are in section 2.

## 1. The certificate

- The certificate is `run/results/A5/r2/p1/solo.md`, as LN749 says. Its job is complete: 30 of 30 chunks.
- The lane's head has no game, core or sim change since the A5 r2 checkpoint. The last content commit was on 2026-12-20, and the content hash is the same, 239f3722286ff68d. (measured)
- The reference wins 153 of 300 confirm runs, 51.0% [45.4, 56.6], and reaches the final boss in 181. (measured, A5 r2)
- `content.fire-census` still fails with 20 items. No code changed in this seat, so it fails as A5 r2 read it. Section 4 gives a cause for each.

## 2. The bands

| band | reading | seeds, player | label | where it stands |
|---|---|---|---|---|
| `hard.beatable` | 51.0% [45.4, 56.6] won | confirm 300, reference (A5 r2) | measured | passes; at the top edge of the advisory `hard.band` |
| `skill.ladder` | fights reached, each rung over the one below: greedy +2.45 [+2.34, +2.56], search +0.43 [+0.13, +0.73], reference +6.32 [+5.78, +6.87], rollouts +1.41 [+1.02, +1.80]. Won: random 0, greedy 0, search 6, reference 153, rollouts 206 | confirm 300, all five rungs (A5 r2 job chunks) | measured | passes on fights reached. On wins greedy ties random at 0, because both die in Act 1 on Hard |
| `fights.spread` | Act 1 ordinary fights: 67% cost 1 HP or less, mean 2.9, p90 10, 9% cost 11 or more, 1 death in 440. Act 2: 81% clean, 11% cost 11+. Act 3: 78% clean, 16% cost 11+ | dev[0..200), reference | measured | passes: both ends exist and no fight is a fixed tax. The middle fight (An Old Tunnel) is nearly free: 92% clean |
| `pace.median-turns` | median turns in an ordinary fight: Act 1 6, Act 2 4, Act 3 3. With noise off, Act 1 4 | dev[0..200), reference | measured | does not fire (it fires only when a median is more than a turn under). Act 1 runs long because of the waves noise sends |
| `elites.by-choice` | the reference takes about 1.1 elites in Act 1 of its own choice. Forced risky (elite weight +1000) against forced safe (-1000): won +20.0 [+8.2, +31.8]; on the 60 seeds where both reach Act 2, clearing Act 2 +8.3 [-2.4, +19.1]. Base against forced safe: won +27.0 [+16.6, +37.4] | dev[0..100), reference and two copies of its policy | measured | passes on the run; on the next act alone the interval still holds zero at 100 seeds |
| `archetypes.worth-building` | the lab cannot read it: its shell wins 100% at 63.7 of 70 HP (A5 r1), so every build reads at the ceiling. Whole-run stand-in, each road's scaler forced in: lamplight (Light the Room) +16.5 [+10.0, +23.0]; edge (Temper) +6.5 [-0.2, +13.2]; quarry (Feather and Plug with four Cracks appliers) -2.0 [-10.3, +6.3]; lode answers (Hush, Muffle) -6.5 [-11.7, -1.3]; mason (the Fold) is already taken 100% | dev seeds, reference | lab: blind (measured); stand-in: measured | unread as a band. The stand-in says lamplight and edge are worth building and the drafter skips them; quarry and lode are not |
| `status.not-dead` | see below | dev[0..100), reference | measured | see below |
| `bold.goes-off` | no line: `value` is null and waits on Z2 | none | measured | cannot be read (ask `A6-goes-off-line`, open) |
| `bold.spike-proved`, `routes.count`, `routes.one-route` | see below | one-route: the reference's winning decks, dev[0..200); the other two: not read on this content | measured (one-route) | see below |
| `bold.systems-multiply` | advisory; the lab reads it, and the lab is at its ceiling | none | inferred | blind |

**`status.not-dead`** (dev[0..100), the reference; "in" is the status's cards preferred, "out" is them left out of every offer; measured). The band's line is an interval that excludes zero.

| status | its cards | in against out | out against the base | reads |
|---|---|---|---|---|
| Cracks | in: Feather and Plug, Wedge, Plug Drill, Scoring, Spalling; out: all 17 Cracks cards | won +10.0 [+0.2, +19.8]; Act 2 +12.0 [+3.1, +20.9] | -12.0 [-20.0, -4.0] | not dead |
| Blinded | Moonstone, Pen Them In, Gate Hurdle, Bright as Day (and Burnished Mallet left out) | won +5.0 [-2.6, +12.6]; Act 3 +7.0 [+0.0, +14.0] | -9.0 [-16.9, -1.1] | the interval holds zero at 100 seeds. The cards matter to the base (out costs 9 points), but Gate Hurdle is also a wall, so "out" also takes a wall away |
| Undermined | Sap, Find the Grain, Adze | won -1.0 [-7.5, +5.5] | -3.0 [-7.4, +1.4] | reads as dead. Sap and Find the Grain spend a block on a fixed stack that no tier raises; Adze is a hit that would be taken anyway (inferred) |
| Rise | Spit on Your Hands | won +5.0 [-0.1, +10.1]; Act 3 +5.0 [+0.7, +9.3] | -5.0 [-9.3, -0.7] | at the edge: the won interval just holds zero, the Act 3 one excludes it |
| Ravenous | none: the course sets it on unlit night foes, and lights take it off | - | - | not a player's status; no cards to force |

The status reading is by hand: no check reads `status.not-dead` (ask `A6-band-readers`, open).

**The route bands** (measured where said).

- `routes.one-route`: the Fold is in 74 of the reference's 100 winning decks (dev[0..200)); 26 wins hold no Fold. Next are Walling 46, Feather and Plug 38 (held, rarely laid), Raise a Course 35. No scaler is in every winning deck, so no route rides every win. This counts decks that hold a scaler, not decks that ride it. (measured)
- `routes.count` and `bold.spike-proved`: not read on this content. The last routes measure (`run/lab/routes.md`, 2026-12-18) is on A3's content, before A4 r2 rewrote Temper to count every edge; it found 3 routes and Drive Home pool-fed (LN420). My own run of `pnpm discover:routes` on today's content would have held a shared worker slot for hours (A3's run was 30,060 chunks); I stopped it at about a tenth (section 7). The gate makes the measure.
- Since A4 r2, Temper counts every edge, the starter's Picks, Chisel and Mattock among them, so it likely reaches its height with the starter alone. That is the B5.24-routes fault the spike band exists to catch. (inferred, not measured)

## 3. Why Act 1 is where it is

### 3.1 Where the runs end (measured)

- On dev[0..200), the reference wins 100. 55 runs end in Act 1, 30 in Act 2 and 15 in Act 3. 2 runs stall (section 5).
- Act 1 deaths: the Great Tor 30, Ice Cave 14, Stone Ring 10, the middle fight 1. No cold open kills.
- 22 of the 24 elite deaths and 18 of the 30 boss deaths start at 70 of 70 HP. These are not runs worn down by ordinary fights (L7 holds).
- Damage taken by act: Act 1 47.7, Act 2 31.6, Act 3 34.8. Act 1 costs the most.
- The reference plays about 4.2 fights in Act 1: the cold open, the middle, 1.1 elites, the boss. It rarely takes a plain fight.
- Runs that leave Act 1 do so at 69 HP, with 15.5 cards and 2.3 relics, and win 100 of 145.

### 3.2 Noise (measured)

- Each ore dug and each spike ring make 1 noise. A mark comes every 3 noise and wakes one arrival a level higher. On the meadow the arrivals are Starving Wolves, and they come in behind the front foe.
- The wolves deal 42-48% of the damage taken in Act 1's elite and boss fights.
- Lost Ice Cave fights last 10.4 turns and kill 0.6 wolves. Won ones last 7.7 turns and kill 6.4. A deck that cannot reach past the front foe loses the race while the wolves pile up and level. (the numbers measured; the reading inferred)
- Noise off (`--tuning mech.noise.mark=100000`), dev[0..200): won +15.5 [+8.7, +22.3]; reaching Act 2 +22.5 [+16.4, +28.6]; Act 1 deaths 55 to 10 (elites 24 to 1, the Tor 30 to 9). With noise off the cost moves to the later acts: 33.5, 45.9 and 43.0 HP by act.
- A5 r1's ablation reads the same on its own seeds: noise off +21.3 [+15.4, +27.3].

### 3.3 The player (measured)

The drafter's card weights are the A3 fit (2026-12-17) plus eight times the lab's seed-1 worth. The fit came before A4 r2 rewrote Temper to count every edge. The lab's seed-1 shell sits at the health ceiling, so its worth reads near zero for most cards.

| line | the reference's weight | offers taken (confirm 300) | forced in, dev[0..200) |
|---|---|---|---|
| Raise the Fold | +67.7 | 256 of 256 | - |
| Feather and Plug | +15.9 | 153 of 247; laid in 91 of 3511 hands that hold it (2.6%) | left out: won +1.5 [-1.4, +4.4] |
| Drive Home | +7.4 | 17 of 209 | not run here |
| Temper | -48.3 | 0 of 272 | won +6.5 [-0.2, +13.2]; Act 2 +17.0 [+11.6, +22.4]; Act 3 +19.5 [+13.3, +25.7]; Act 1 deaths 55 to 21 |
| Light the Room | -48.8 | 0 of 253 | won +16.5 [+10.0, +23.0]; Act 2 +10.0 [+4.6, +15.4]; Act 3 +17.5 [+11.4, +23.6]; Act 1 deaths 55 to 35 |
| Burst the Vein | -7.8 | 0 of 237 | not run here |

- The rollouts rung uses the same drafter and takes Temper 0 of 285 and Light the Room 0 of 277. So the ladder's top rung shares the defect.
- Feather and Plug doubles the Cracks on every foe and rings 3 noise. With no Cracks on a foe it does nothing but ring. The search is right not to lay it; the drafter is wrong to take it. Even with four Cracks appliers forced in, the search lays it in 4% of the hands that hold it. (measured) Its 3 rings are a whole mark, one arrival, and the Cracks an Act 1 deck can double are small. (inferred)
- The first morning shows 3 of the 6 road scalers. The drafter takes the Fold whenever it is offered. Runs whose first pick is Feather and Plug won 34% and lost 45% in Act 1; runs whose first pick is the Fold won 57%. Those runs were not offered the Fold, so the gap is the missing Fold, not Feather and Plug: left out, Feather and Plug changes nothing measurable (above). (the split measured; the cause inferred)
- The reference takes the Fold in every run it can and wins with walls. The owner calls Temper overpowered (LN295, LN138) and Light the Room was made a card a deck wants (LN78). The measuring player misses both (LN575).

### 3.4 What this means for the tuning (inferred)

- Act 1's losses on this reference come from two things together: a noise spiral in long elite and boss fights, and a drafter that skips the two lines that end those fights sooner. Temper decks end Act 1 fights in 4.3 to 4.9 turns.
- The stronger player would win more than this one. Light the Room preferred wins 66.5% on dev seeds, over the advisory `hard.band`. When the drafter is mended, power meets power: enemy growth first, and no cut. B5.23-act1 forbids hardening Act 1 for an expert.
- LN438 keeps the tricky opening. The later acts are tuned against the build that leaves Act 1 strong, and the current reference does not build it.
- The ordering this stage gives (cards, statuses and scaling first) puts the drafter's mend and the dead cards before any enemy number.

## 4. The fire census (LN749)

`content.fire-census` fails with 20 items, as A5 r2 read it; this seat changed nothing, so it still fails. The cause of each, from its ops and the probes above. The lab's numbers are A5 r2's.

| item | what it does | why no player fires it | label |
|---|---|---|---|
| Hush | lowers a Work's noise by 3, never below the last mark | it costs a block and saves at most part of one mark. Forced in with Muffle: won -6.5 [-11.7, -1.3]; the search lays Hush in 44% of hands that hold it and Muffle in 18%. It is played and it loses | measured |
| Muffle | quiets the dig to its right | as Hush: a block spent on quiet buys less than a block spent on a hit or a wall | measured |
| Shake Loose | 2 loose ore | more ore is more noise, and noise is what kills in Act 1. Ore buys raises, but only between fights | inferred |
| Dowsing | the seam gains D ore | as Shake Loose | inferred |
| Quarryman's Bar | Cracks 2M on a foe an edge to its right strikes, only one already cracked | needs a cracked foe first. The reference builds no Cracks; forced quarry runs did not gain (-2.0 [-10.3, +6.3]) | inferred |
| Fault Line | a fallen foe's Cracks pass to the front foe | needs Cracks and a foe falling with them | inferred |
| Split the Stone | every foe takes its Cracks now | cashes Cracks the deck does not have | inferred |
| Counting Stones | a card more next turn for each Cairn standing | the cairn road is rarely ridden (Drive Home 17 of 209), and the hand already holds more cards than the course has blocks | inferred |
| Read the Stones | the next card a tier higher for each Cairn | as Counting Stones | inferred |
| Night Eyes | every foe's next move shows this turn | information the search may already price; a block for no damage or guard | guess |
| Lamp Niche | the walls beside it hold a light; the next card a tier higher | needs a light reader, and the reference never takes Light the Room. Taken whenever offered: won -2.0 [-5.9, +1.9] (A5 r2). It should be read again with Light the Room preferred | inferred |
| Anvil | edges to its right fire two tiers higher while it stands | it feeds the edge road the reference never rides. Taken whenever offered: won +0.0 [-3.9, +3.9] (A5 r2). Read again with Temper preferred | inferred |
| Wheelbarrow | returns the next card | a block for a card the hand already has | guess |
| Clear the Rubble | exhausts junk | the Hard starter holds one Rubble, so it clears one card once | inferred |
| Take Down a Peg | strips the front foe's Rise | front only, and few Act 1 foes stack Rise | guess |
| Through-Stone | a Cairn that mends the walls to its right | trader only, on the second shelf, at twice the price, on a road not ridden | inferred |
| Claim Cairn | a Cairn that puts ore in the seam | trader only; and ore is noise | inferred |
| Cairn Hammer | an edge that hits once more for each Cairn | trader only; needs Cairns | inferred |
| Look for Flaws | every lit foe gains Cracks M | trader only; needs lights and the quarry | inferred |
| Lucky Coin (keepsake) | pays gold | the drafter prices buying a keepsake at -29.9, and the lab reads health only, so it cannot value gold | inferred |

The pattern: most of the 20 belong to the lode, quarry and cairn roads, which the reference does not ride, or they pay in noise. Fixing the drafter first (section 3.3) will change which of them stay dead. A card buff read on today's reference would be read on a player that skips its road. (inferred)

## 5. Stalls

- The reference stalls in 2 of 200 dev runs: seed 1000367 (dev index 52), Glow Moss in Act 2, 101 turns, 0 HP lost, a deck of walls (two Gate Hurdles, Rampart, Raise a Course, no Fold); and seed 1000808 (dev index 115). (measured)
- With Temper preferred it stalls in 4: the same two, and seeds 1000080 and 1000689. Light the Room preferred stalls in 1. Feather and Plug left out stalls in 2. (measured)
- These are A5's open stall: a wall that grows without bound behind which neither side can end the fight (confirm 2001326, the Stone Ring). (inferred from the boards)
- This is a risk for the gate `fights.every-fight-ends`. Its last reading (`run/lab/fight-ends.json`) is on older content (hash 05281fa09dac25fc) and found slow fights, not stalls. The gate makes it again. (measured)

## 6. Probes that failed

- **Hush and Muffle answer the noise.** Forced in: won -6.5 [-11.7, -1.3], Act 1 deaths 58 against 55 (dev[0..200), reference). The search lays them; they lose.
- **Feather and Plug's noise sinks the runs that take it first.** Left out: won +1.5 [-1.4, +4.4] (dev[0..200)). It is rarely laid, so it rings rarely. The gap at the first morning is the missing Fold.
- **Forcing the quarry road makes a stronger deck.** Feather and Plug with four appliers forced: won -2.0 [-10.3, +6.3] (dev[0..100)).
- **Taking every elite pays more than the reference's own choice.** Forced risky against the base: won -7.0 [-15.5, +1.5] (dev[0..100)). The reference's choice is at least as good.

## 7. Decisions

- **Act 1 is not tuned on today's reference: mend the drafter first.**
  - The alternative: tune by the certificate as it stands, as LN749 says.
  - The evidence: the certificate is current, but its player misses two lines that each win more (Light the Room +16.5 [+10.0, +23.0], Temper +17.0 [+11.6, +22.4] on reaching Act 2), and the rollouts rung beats it by +17.7 [+12.5, +22.8]. LN575 and LN90 say such a measure is not trusted until the play is mended.
  - To overrule: tune Act 1 on the A5 r2 reference and read the drafter later.
- **I stopped my own routes measure.**
  - The alternative: let it run to its end.
  - The evidence: A3's run of the same measure was 30,060 chunks and took 79 minutes on two workers. Mine had one slot of a four-slot lock shared with other seats, and reached about a tenth in 36 minutes.
  - To overrule: run `pnpm discover:routes --game delve` alone; the gate also makes it.
- **The bands with no reader were read by hand, as probes.** B5.18-harness-gap says not to do by hand what the harness should do. I read `fights.spread`, `elites.by-choice` and `status.not-dead` with sim flags and two copies of the run policy (elite weight +1000 and -1000), as P9's cheap probes, not as verdicts.
  - The alternative: leave them unread.
  - The evidence: the asks `A6-band-readers` and `A6-goes-off-line` were already open from another seat of this stage, so I referenced them and filed no duplicate.
  - To overrule: drop section 2's hand readings and wait for the readers.
- **I dropped my Drive Home and Burst probes** from my queue to share the worker lock.
  - The alternative: run them on dev[0..200).
  - The evidence: the lock had 4 slots and every one was held.
  - To overrule: run `pnpm sim:runs --game delve --bot t2 --policy games/delve/players/run-policy.json --hard --seeds dev --runs 200 --prefer delve_drive` (and `delve_burst`).

## 8. Late notes

`run/late-notes.md` held 257 rows at each read (the last one just before this report). The rows placed at A6:

- **Taken.** LN749 (section 4: a cause for each of the 20; the census still fails, since this seat changes no code). LN438 (section 3.4: the opening is kept). LN441 (no card named Rain of Stones is in `yard/games/delve`). LN427, LN428 and LN429 (their gates name the measuring player as the cause; section 3.3 confirms it from another side, without measuring those bands again).
- **Not mine.** LN419 (pool-seen), LN421 and LN679 (core-share), LN422, LN463 and LN680 (counts-explained), LN430 (page.look-alike), LN431 (growth-use), LN688 (story.seams), LN689 (words.cold-read-list): outside the bands this brief names, and this seat changes no code. LN420 (spike-proved for Drive Home): not read on this content (section 2). The reference takes Drive Home in 17 of 209 offers and holds it in 9 of 100 winning decks.
- **Taken from earlier stages, as rows this stage carries.** LN78, LN138 and LN295 (section 3.3: the measuring player never takes Light the Room or Temper, and forced, both win more). LN88 (Feather and Plug holds a place and is laid in 2.6% of the hands that hold it). LN90 (the measure is untrusted until the drafter is mended). LN85 and LN86 (a theory for each weak card, in section 4). LN43 (section 3.4: Act 1 is not hardened for an expert).
- **Every other row** is placed at an earlier stage (T0 to T8, G1 to G4, A1 to A5, F1, F3, docs) and is not mine.

## 9. Done and open

**Done.**
- I checked the certificate and found it current.
- I read every band this brief names, or said why it cannot be read: section 2.
- I found why Act 1 costs what it does: the noise, and the player's draft. Section 3.
- I gave a cause for each of the fire census's 20 items: section 4.
- Probes run, all on dev seeds with the reference, each paired with the base by seed:
  - noise off; Temper, Light the Room, and Hush with Muffle preferred; Feather and Plug left out
  - elites forced on and forced off
  - each status's cards in and out
- I changed no code and filed no ask.

**Open, worst first.**
1. The reference's drafter skips Temper and Light the Room, and takes Feather and Plug, which it does not lay. Every band read on it understates the strong deck (LN575, LN90). The rollouts rung shares the drafter.
2. Two of 200 dev runs stall behind growing walls, at seeds 1000367 and 1000808. This is A5's open stall, and a risk for the gate `fights.every-fight-ends`.
3. Act 1's elite and boss fights are lost to a noise spiral: wolves arriving behind the front foe. The answers built for the noise (Hush, Muffle) make the runs worse.
4. `content.fire-census` fails with 20 items (LN749). Most belong to roads the reference does not ride, or pay in noise.
5. `bold.goes-off` has no line and no reader (ask `A6-goes-off-line`).
6. `fights.spread`, `elites.by-choice`, `archetypes.worth-building` and `status.not-dead` have no reader (ask `A6-band-readers`). `archetypes.worth-building` is also blind in the lab, which sits at its health ceiling.
7. In and out of their cards, Undermined reads -1.0 [-7.5, +5.5] and Blinded +5.0 [-2.6, +12.6]. Neither interval excludes zero at 100 seeds. Rise is at the edge: +5.0 [-0.1, +10.1].
8. `routes.count` and `bold.spike-proved` are not read on today's content.

**Left.**
- `routes.count` and `bold.spike-proved` on today's content: the routes measure, stopped.
- `bold.systems-multiply`: lab-read and blind at the ceiling.
- Drive Home and Burst preferred in whole runs: dropped to share the lock.
- Lamp Niche and Anvil read again beside Light the Room and Temper.
- Blinded and Undermined at more seeds.
- Whether the five-times-wide player also stalls on seeds 1000367 and 1000808.
