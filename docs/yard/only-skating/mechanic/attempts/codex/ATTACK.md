# ATTACK on the Codex attempt (round 2) at Only Skating

Target: `skating-attempts/codex/` (DESIGN.md, rules.json, measures.md, `sim-base/variant.cpp`). `v1/` was not judged.
The other attempt's folder was not read. Nothing was written outside `skating-attempts/break-codex/`.

## How the attack was run

- **Copy.** `break-codex/sim/` holds a copy of Codex's simulation. `sim-base/variant.orig.cpp` is a byte copy of
  Codex's `variant.cpp` (same SHA-1, f833c476); `rules.json` is byte-identical (53a2b5c3). No rule, card, foe or number
  was changed.
- **Players only.** `sim/patch.py` writes `sim-base/variant.cpp` from that copy. It adds test players and tallies:
  - buying players `careful`, `onequick`, `blind1`, `blind1m`, `blind1x`, `cheap`, `cheap9`, `parkboth`;
  - forced tests `fp<visit>g<gift>` / `wp<visit>`, `part<i>`, `first<card id>`;
  - a stronger fight player, prefix `roll` (below), and prefix `nd` (Codex's own "no feat settlements before the
    park" switch with any buying player);
  - tallies printed to the log (`AGG`: where a drop's damage comes from, what a ride costs; `ACT`: drop size and turns
    per fight by act).
- **Same rows.** The patched binaries reproduce Codex's published rows byte for byte: 1,600 of 1,600 `k+/choose` rows
  on seeds 61000-61399 and 640 of 640 on 62000-62159.
- **The stronger player (`roll`).** Same draft, same buying, same choice of cards and target as Codex's player. Only
  the ride-or-drop decision differs: Codex's best drop and best ride are each played out to the end of the fight 8
  times with Codex's own one-turn player, on reshuffles of the cards she has not seen, and the better average is taken.
  It reads nothing a person cannot see.
- **Seeds.** `b1`: 61000-61399 (400 per arm and kind, compared with Codex's main panel). All other batches:
  62000-62159 (160 per arm and kind, paired with Codex's `*-tests.txt` rows). Intervals are 95%, paired by seed and
  kind where a difference is given. "Through Lord" is Codex's `win3`; "whole run" is redemption or the Passenger beaten.

To rerun everything (about 40 minutes of four workers at low load; the binary waits while load is above 12):

```bash
cd <the attempts folder>/break-codex/sim
python3 patch.py && ./compile.sh && cp .tmp/run .tmp/run3     # batch3.sh runs .tmp/run3
./batch3.sh b1 61000 400 "+" choose careful onequick quick blind1 blind1m blind1x cheap cheap9 nodismiss
./batch3.sh b2 62000 160 "+" roll
./batch3.sh b3 62000 160 "+" wp1 fp1g{0..11} wp3 fp3g{0..11}
./batch3.sh b4 62000 160 "+" part{0..15}
./batch3.sh b5 62000 160 "+" first{0..79}
./batch3.sh b6 62000 160 "+" rollnever rollone rollnodismiss rollcheap rollsafe rollalways rollblind1m parkboth
./batch3.sh b7 62000 160 "*" rollplan plan rollchoose
./batch3.sh b8 62000 160 "." roll
./batch3.sh b9 62000 160 "+" rollplan rollgreedy
./batch3.sh b10 62000 160 "*" ndplan
./batch3.sh b11 62000 160 "+" choose roll
./batch3.sh b12 62000 160 "+" rollskip rollfirst66 rollfirst68 rollfirst70 rollfirst79 rollfirst3 rollfirst12
python3 ../analyze.py        # prints every number quoted below; my copy of its output is ../analyze.out
```

Rows are in `sim/out/<batch>-<kind>.txt` in Codex's row format, logs beside them. In my run, `b1`-`b4` used the first
patch (`.tmp/run`), `b5`-`b9` the second (`.tmp/run2`), `b10`-`b12` the third (`.tmp/run3`); each later patch only adds
player names and tallies. One difference follows from that: my `roll` row in `b2` plays the Passenger with Codex's
player, so its whole-run figure (79.2%) is lower than `rollone`'s and `rollgreedy`'s, which use the rollout there too.

---

## Findings, worst first

### 1. Clearing a debt with a trick is worth nothing, at every act and on the secret road

The owner's first ask is "more difficult/scaling clears of dark god debt". Codex scaled the feat and also let plain
damage settle the debt with the blessing kept. The second rule removed the first one's point.

| Test (feat settlements switched off until the park) | Change in wins through Lord |
|---|---|
| Codex's own, splash, 62000-62159 (`nodismiss`) | -0.5 [-1.9, +0.9] |
| Same switch on Codex's main panel, 61000-61399, n=1,600 (`b1`) | **-0.2 [-1.0, +0.5]** |
| Same switch under the stronger player (`rollnodismiss` vs `roll`, n=640) | -0.2 [-1.0, +0.7] |
| Secret-road player on prepared drafts (`ndplan` vs `plan`, n=640) | -0.3 [-1.9, +1.3]; eight clear -1.1 [-2.9, +0.7]; **redemption -0.5 [-1.9, +1.0]** |

The secret-road player made 817 feat payments in those 640 runs (541 / 222 / 54 by act). Deleting all of them changed
nothing, including how often Velvet is redeemed.

How often the feats happen at all (collectors paid by feat / collectors due):

| Player | Act 1 | Act 2 (4x4) | Act 3 (Groove) | Doubles | Triples |
|---|---|---|---|---|---|
| Codex splash chooser, 1,600 runs (its table) | 1185 / 3008 | 46 / 2833 | **0 / 1162** | 19 | 0 |
| Stronger player, splash, 640 runs (`b2`) | 359 / 1259 | 6 / 1200 | **0 / 492** | 3 | 0 |
| Stronger secret-road player, prepared, 640 runs (`b7 rollplan`) | 418 / 1276 | 98 / 1321 | 96 / 1006 | 3 | 0 |

The strongest splash player landed a Groove-shaped line 0 times and a 4x4 21 times in 640 Hard runs.

Why (`b11`, `ACT` lines): a Bailiff has 38 / 96 / 180 health, and the average drop is about 30-35 / 104-157 / 203-300
by act (both players, four kinds). So he costs about one drop in Act 1 and 0.6 to 0.9 of a drop in Acts 2 and 3. Meanwhile the trick that sends him
home grows from three or four printed symbols to six to eight in set kinds. The clear gets harder as its worth shrinks.

So "Land X more to clear both debts" would light up for a choice that is never right to take. A double happened
in 1 or 2 runs in 100 and a triple never, for every player including the one built for the secret. DESIGN.md says as
much under "least sure" ("something you see written on the rail more often than you use it"); the measures show it is
the whole of Acts 1 to 3.

A debt in this design is a one-fight extra foe plus a cut of maximum health. It cannot stack across fights, cannot
come due at a bad time, and is never worth a trick. The gods' theme ("show him what he came for") has no play behind it.

### 2. Codex's players are not strong enough, and the picture changes with a stronger one

Changing only the ride-or-drop decision (`roll`, `b2`): **89.4% through Lord against 76.4%** on the same 640 starts,
**+13.0 [+10.1, +15.9]**. It rides 3.8 times a run where Codex's player rides 8.1. Codex's player rides too often and
at the wrong times. Every rate in measures.md is the rate of that player. Under the stronger one (`b6`, `b8`, `b9`):

| Player (splash drafts, 640 starts) | Through Lord | Whole run |
|---|---|---|
| Codex chooser (its rows) | 76.4 | 67.0 |
| `roll`, chooser's buying | 89.4 | 79.2 (see note above) |
| `rollone`, one blessing a visit | 88.8 | 84.4 |
| `rollgreedy`, fix down to 32% health | **90.3** | **87.8** |
| `rollnever`, refuses every blessing | **59.5** | 53.1 |
| `rollplan`, two an act | 68.3 | 64.5 |
| `rollalways` | 18.6 | 16.4 |
| pure Spin / Flip / Hands / Grind (`b8`, 160 each) | 80.6 / 79.4 / 80.6 / 81.9 | 71.9 / 68.1 / 66.2 / 80.6 |

- An expert wins about nine Hard runs in ten. The owner asked for a game that scales harder.
- The player who never signs still beats Lord in 6 runs of 10 (Codex reported 35.4%).
- Codex's "Force a drop costs 9.1 points" understates the ride. Well-chosen rides are worth +22 points
  (`roll` 89.4 against `quick` 67.3), on 6% of turns.
- This player is still crude (it improves one decision, with 8 playouts). The true ceiling is higher.

### 3. The 8x4 is a deck check on one hand she picks herself; it is not a ride

His words for the last park: the Bailiffs "are, of course, attacking you ... Kind of weak but they scale very quickly,
basically punishing you for sticking around too long, and then you still have the turn scaling". Codex built this
instead (DESIGN "At 1, take your pick"; rules.json `park.gate`):

- She **picks up to eight cards from her whole deck** for one hand at four energy. No draw.
- Three stamps and the star turn four printed symbols of a kind into eight. So the "8x4" is **16 printed symbols
  on at most eight cards for four energy**.
- The feat dismisses both Bailiffs before they act. "A ride closes the chance." Their growth (4, 9, 14, 19) and the
  doubling ride hit can never bear on the redemption.
- "All eight free and clear" means "bought eight and still alive", because every debt is settled in its next fight by
  any means. In Codex's F table, "Enter with six" equals "Eight clear" for the Plan rows (173/173, 151/151, 163/163, 170/169).

So decay, Flip's protection, Grip and the riding damage, which are his whole primary mechanic, play no part in the
climax. Codex says it itself: "Flip buys time. The final hand gives it nowhere to spend that time." Flip redeems least
(Codex: 44 of 400 against 100-119; mine under the stronger player: 25 of 160 against 50-60).

The hand has a recipe. From rules.json, the cheapest set that makes it (enumerated, `analyze.py` does not print this;
the snippet is in notes.md) is eight commons with two fixes:

> Backside 360 x2, 50-50 x2, Heelflip, Nose Hold, **Kickflip+**, **Melon+** : 4 energy, 4/4/4/4 printed.

With a 540: 540, Kickflip+, Melon+, 50-50+, Manual, Mixtape is six cards. A player who has read this carries the kit
in any deck; nothing in the hand tests how she plays. In Codex's 571 recorded redemptions, 50-50+ is in 46% of the
hands, Stalefish+ in 40%, Kickflip+ in 30%.

The departures table lists this as a reading ("One turn ... The turn starts at 1. Take a hand from the actual deck")
and cites "475 legal sets of 870, a random eight gave zero". That figure does not measure the other reading (several
turns of riding under growing Bailiffs). The half of his paragraph about the Bailiffs and the turn scaling is dropped
without a measurement.

### 4. A blessing is not "usually a trap"; refusing is the mistake, and the gift choice is solved again

He wrote: "Taking a blessing is *usually* a trap." Measured on Codex's rules:

- Refusing every blessing: 35.4% (Codex), 59.5% (stronger player). Signing selectively: 75.8% / 89.4%. The careful
  answer to an offer is usually yes: the chooser signs 3.4 times a run.
- A coin toss beats refusing: on prepared drafts Codex's `random` wins 33.8% against `never` 24.8% (its F table).
- **A one-line rule gets most of it** (`b1 cheap`): "sign every quote at the lowest price step (4 plus one per blessing
  held) if 10 health stays; refuse all others" wins 69.8% against the chooser's 75.8% (n=1,600), and 80.0% against
  89.4% under the stronger player. Codex's chooser makes 73% of its own purchases at that step.
- Codex's "one blind purchase costs 6.8 points" is measured against a player who is already buying well. Split by
  price (its `results/purchase.csv`): at a quote of 4 to 7 a blind purchase costs **nothing** (339 pairs: 26 wins lost,
  28 saved). The loss is all in dearer quotes and in Act 3 (first Act 3 visit -14.4).
- **The owner's own risky habit is now free.** Blind purchases at the Rest before the boss in Acts 1 and 2 (visits
  2 and 5 in `purchase.csv`) change wins by +2.2 and +0.9. The Bailiff at a boss is only a little more health.
- **Velvet's last two are free power for everyone, and Codex's players never take them** (`b6 parkboth`). A plain
  chooser who signs both at the last Rest for 2 health each, with no hope of the secret: whole run **+7.8 [+5.7, +9.9]**
  (Passenger beaten 479 of 489 against 429 of 489). Codex's players sign there only when they hold six.
- One careless signature does not end a run by itself. That part held (see "What held").

So the decision has one answer that depends on one thing again: the price step and the act. What he asked for ("usually
a trap", "you really do have to have your shit together") is true only of signing everything (17-19%).

### 5. Play is one hand, one drop; lines are not held and the four kinds are never juggled

His primary challenge is holding all four kinds while each decays. In the measured game:

- **93% of turns end in a drop** for the stronger player (6% are rides: 3.8 in 62 turns a run); 85% for Codex's
  (14% rides).
  Codex's longest ride in a run is 2 or fewer in 90% of runs. The stronger player's is 1 or 0 in 59%.
- **Fights are too short to hold a line.** Turns per fight by act (`b11`, Codex's player): about 3.1-3.2 / 1.8-2.1 /
  2.1-2.9. Acts 2 and 3 are shorter than Act 1.
- **A ridden line holds 1.5 kinds** and loses about 1.07-1.10 symbols a ride (0.14 in Flip decks). Decay takes about
  four symbols in a whole run from the stronger player and nine from Codex's. Nothing asks her to hold four kinds before the park, and the park does not ask it
  either (finding 3).
- **The doubling ride hit is inert.** Codex's own test: 2, 4, 6 instead of 2, 4, 8 changes wins by 0.0. What stops a
  long ride is the lock (a trick card cannot come back before the drop), so the deck runs out of tricks.
- **Grip is 2 health.** A wipeout costs 2 more health and she keeps skating. A Hands deck spends 5.1 Grip a run and
  the other decks 3.0-3.1, and loses 34 health a run to rides against their 41-43. So the god of schemes' mechanic is
  worth 4 to 8 health a run.
  His line is "grip lets you take damage without wiping out ... works the same way that it does now", where today a
  bail loses the line.
- **Every kind is a damage kind.** Share of a splash deck's damage from its own kind's ladder (`AGG`): Spin's multiplier
  42.6%, Flip's 0/4/8/12 ladder 37.3%, Hands' 3/6/9/12 ladder 38.7%, Grind's 4/6/8/10 ladder 31.7%. Flip out-damages
  Spin in Act 3 in Codex's own table (221.9 against 216.0 a turn). His words: Spin "helps you the most with damage",
  "a grind by itself isn't anything special". The three ladders are not in the departures table.
- **The ride-linked parts and gifts are the duds** (finding 7): Trench Wheels, Night Wheels, Air, Wings.

### 6. Safe play still wins, and greed adds almost nothing

He wants a run that plays safe all the way to lose at the end ("you have to greed a little bit").

- Codex's `safe` (7.5%) refuses every blessing **and** heals at every Rest, so it never fixes a card. Codex measured a
  fix at 26.9 points. `safe` is a player who never upgrades; it does not test caution.
- The careful streak player of play.md (one debt at a time, none at the Rest before a boss, lands every turn):
  `careful` wins **58.9% through Lord**, 54.1% whole run (`b1`, n=1,600). Without the before-boss rule (`onequick`):
  67.1%. One a visit with rides (`one`, Codex's rows): 76.3%, equal to the best; `rollone` 88.8% equals `roll`.
- Greed: fixing at lower health adds +2.3 (Codex) or +0.9 [-1.0, +2.8] (`rollgreedy`). Taking more blessings loses
  (`plan` -18, `rollplan` -21). So the careful line is the best line. Only refusing everything loses, and with the
  stronger player it still wins 59.5%.
- Codex's "old reference" rows (18-26%) carry over gift names (Nerve, Luck) and an 85% heal rule, not the habit.

### 7. The last enemies are not much stronger

- The Passenger (1,700 health, hits 16/24/30/40) is beaten by 88% of Codex choosers who reach it (429 of 489), 98%
  if they sign Velvet's two. Prepared Plan decks that entered Act 4 with **10 to 19 maximum health** beat it 150
  times of 168 (89%), and those under 10 beat it 19 times of 25 (Codex's main rows, columns `a4`, `phaseEnd`,
  `normal`). Grind splash: 277 of 277.
- Median maximum health with eight clear is 17 of 70 and those runs still finish. Late in the run health is not
  what a blessing costs.
- Runs die in Act 3's ordinary fights and at Lord. Act 4 kills almost no one, and fights get shorter after Act 1.

### 8. Parts and blessings: four dead parts, one flat bonus worth as much as the owner's favourite

Forced first part against a random first part (`b4`, 640 paired starts, Codex's player):

| Part | Wins | Against a random first part |
|---|---|---|
| Cracked Deck (3 per blessing per trick) | 82.8 | +11.7 [+8.0, +15.4] |
| Bell Bearings (22 on the first drop) | 82.8 | +11.7 [+8.4, +15.0] |
| Wire Pads, Dark God's Wheels | 77.2 | +6.1 |
| Toe Caps, Shrine Nose, Spare Axle, Organ Trucks, Folded Deck, Brass Kicktail, Marble Bearings | 68.0-74.4 | -3.1 to +3.3 |
| Slate Tape | 65.8 | -5.3 [-8.8, -1.8] |
| Hook Bearings, Patchwork Deck, Night Wheels, Trench Wheels | 62.7-64.5 | **-6.6 to -8.4** |

- No part carries a run. That held.
- Four parts are worse than a random pick, and they are the debt part, the three-kinds part and both ride parts.
- A flat +22 on the first drop equals Cracked Deck. That says Act 1 health decides runs, and it makes the kind parts
  (5 per Flip, 2 Block per Spin) look small. He asked for relics "slightly more impactful"; most of these are worth
  ±3 points.
- The comparison with other games is one paragraph (Lantern, Anchor). No part or blessing changes how a turn is played.

Forced blessing against walking at the same visit (`b3`, 640 paired, first Rest of Act 1 / stash of Act 2):

| Blessing | Act 1 Rest | Act 2 stash | Codex chooser's take rate when shown |
|---|---|---|---|
| Bone | +4.1 [+1.3, +6.8] | +1.7 | 19% |
| Echo | +2.5 | +2.5 | 22% |
| Silk, Luck, Wings, Nerve, Shelter, Speed | -2.0 to +1.1 | -4.2 to -1.6 | 8-37% |
| Hunger | -2.8 [-5.5, -0.1] | -5.8 [-8.3, -3.3] | **39% (its most taken)** |
| Air | -2.8 | -5.0 | 9% |
| Thorns | -5.3 [-8.3, -2.4] | -4.2 | 18% |
| Spite | -3.1 | **-7.8 [-10.5, -5.1]** | 27% |

- Nobody's pick: Wings and Air (8-9% taken), both ride-linked. Nothing is everybody's pick; the spread is about 9-10
  points.
- Codex's chooser takes Hunger most and Bone near least, the reverse of what the forced tests show. Its "Main picks"
  column reports the weights written into `bargain` (`fit[]`); it is not a measure of the gifts.
- Speed (+1 energy every turn) is middling. He took it 13 times of 13 in the old game.

### 9. Cards: the census cannot see a carry; rarity runs backwards; plain cards lose runs

Codex's "no single card carries" test adds one card to a bare starter that takes no other card and no blessing. That
deck wins 0 of 400 whatever is added, so the test cannot fail. A test that can (`b5`): the first reward is forced to
each of the 80 cards in a normal splash run, against no first reward (Codex's `skip`, 71.2%; a normal pick is +5.2).

- **Held:** the best first card is +12.8 (Drop In), then Backside 360 +11.7, Tail Hold +11.4, Bigspin +10.8. Nothing
  carries. The 540 is +5.3.
- **Rarity runs backwards.** The 540 (rare, 2 energy, +8, 3 Spin) at +5.3 is below the common Backside 360 (1 energy,
  +9, 2 Spin) at +11.7. Triple Flip (rare) +2.3, Triple Clutch (rare) +5.0, Everybody Falls (rare) **-9.1**,
  Borrowed Air (rare) -0.5.
- **Ten of the sixteen plain cards are worse than no card.** For Codex's player: Wallie -13.3, Roll Away -12.5,
  Pop Out -12.2, Hang On -11.6, Wind Up -11.6, Everybody Falls -9.1, Owe It -9.1, Shove It -8.6, Duck -6.2, Carve -5.8.
  About half of that is the player: with Wallie as its first card it fixes 2.96 cards a run against 3.54 and rides
  10.3 times against 8.4. The rest is real. Under the stronger player (`b12`, 640 paired starts, against no first
  reward):

  | First reward | Stronger player | Codex's player |
  |---|---|---|
  | Drop In (shop) | +8.4 [+5.4, +11.4] | +12.8 |
  | Backside 360 (common) | +6.6 [+3.6, +9.6] | +11.7 |
  | 540 (rare) | +4.1 [+0.9, +7.3] | +5.3 |
  | Shove It (free, +4) | **-4.5 [-7.7, -1.4]** | -8.6 |
  | Wallie | **-5.5 [-8.7, -2.2]** | -13.3 |
  | Wind Up | **-9.7 [-12.9, -6.4]** | -11.6 |

  A card with no symbol is a dead draw here, because each further card of the leading kind adds 34 flat (12 and 22)
  plus its kind's ladder. So even a free +4 loses runs. Codex's drafter does not know this and takes them.
- Pool: 80 cards, of which 16 are plain and 3 of those are debt cards. For "deeper card selection", ten of the
  80 are cards a run is better off without.

### 10. Measures that do not measure what they say

| Claim in measures.md / DESIGN.md | What it measures |
|---|---|
| "Is signing usually a trap?" (Always 17%, Never 35%, Choose 76%) | That signing selectively doubles the win rate (finding 4). |
| "One blind purchase" -6.8 | A blind buy against a good buyer; zero at the low price step. |
| "Does safety fail late?" (`safe` 7.5%) | A player who never fixes a card (finding 6). |
| "No single card carries" (bare census 0 of 5,120) | Nothing; the control cannot win (finding 9). |
| "Main picks" per blessing | The chooser's built-in weights (finding 8). |
| "Force a drop -9.1", all win rates | A player 13 points below a simple rollout (finding 2). |
| "Random eight 0 of 400" | That eight random cards are not the kit. It says nothing about difficulty (finding 3). |
| Late "Strip" (+58.6) | That blessings are power once the health is already paid. Codex says so. |
| "Old reference" 18-26% | Gift names carried over (finding 6). |
| Stall test B | Sound. See "What held". |

Codex states that there is no untouched holdout and that the players are heuristics. Those two limits are real.

### 11. The spine: what is kept, and departures missing from the table or without a measurement

Kept as stated: the four identities in name; decay on a ride; Hands and Grip as kind and count; riding hit 2, 4, 8,
16 through Block; Hat Trick, 4x4, The Emperor's Own Groove, Ultimate by name; the ladder by act; double and triple
packing with the "Land X more" hint; four own gods (The Carver, The Orchard, Encore, The Examiner) with faces and
marks, each mapped to its kind as he said; twelve blessings, two an act, up to eight; spot bonuses with the kind's
symbol, more double spots, the star; Act 4 with a Rest, Velvet at 12 health stopping at 1, the last two at the Rest,
the Passenger, Redeem and the ending. No name from the other setting appears in DESIGN.md or rules.json (checked by
search).

Not in the departures table, or in it without the alternative measured:

1. **"Usually a trap"** (third message). Not in the table. The design's numbers say the opposite (finding 4).
2. **The 8x4 under attack over several turns.** In the table as a reading; the alternative is not measured
   (finding 3). Picking the hand from the whole deck is a new rule.
3. **"Free and clear."** The table has "Winning by damage also settles". Its consequence, that feats are worth
   nothing and eight clear means eight bought, is under "least sure" only (finding 1).
4. **Stamps.** A new rule that makes "four of each" two printed of each in Act 3 and makes an Ultimate one common
   card from Act 3 (Backside 360 alone is a 720). It sits inside the Ultimate-park row with an argument and no
   measurement.
5. **A wipeout is 2 health.** One clause in the ride row. No measurement of the other reading (the line is lost
   without Grip).
6. **Damage ladders for Flip, Hands and Grind.** Not in the table (finding 5).
7. **The lead card** (a deck over half one kind draws one of that kind first). New, worth 28.9 points by Codex's own
   test, the largest lever in the game. It is under "least sure", it is not in "Your line", and a player meets it in
   the sixth paragraph of the arithmetic section.
8. **"The last enemies are much stronger" / "safe loses at the end."** Not in the table; measured with a strawman
   (findings 6, 7).
9. **"Compare relics and gifts with other games'."** One paragraph.

### 12. Rules, counts and words

- **Not readable in a few lines.** "Your line" is 311 words and does not say how a drop's number is made. That is
  340 more words in four steps with about twelve separately ruled terms: faces; Spin quarter then half; Flip 0/4/8/12;
  +2 per Flip with a free trick; Hands 3/6/9/12; +1 per Grip; Grind 4/6/8/10; +12 per repeated card; +6 for two kinds;
  +22 per repeated card with two kinds; readers; parts, blessings and the +12 "dose".
- **Counts.** A line that shows four Spin after one two-Spin card (stamps), or eight of each from four printed (stamps
  and star), is explainable only with the stamp rule in mind. The trick bar no longer counts what she played.
- **A description says one thing.** Air, Wings and Bone carry three effects each, Silk two.
- **One word, one meaning.**
  - Hands and Grip are clean: kind and count, never swapped; "grab" is gone.
  - "Bailiff" (15 uses) and "collector" (8) are one thing.
  - "Drop" is the act of ending the line, yet the kept hint says "Land 3 more", and "Land that line" also appears.
  - "Face" is the card's plus number, the whole side of a card, and a god's face.
  - "Mark" and "symbol" swap ("a card with two marks", "light three empty symbols").
  - Blessing, gift, signature, deal, offer and quote all name the purchase or its parts.
  - "Hat Trick" is also "a Hat" and "three Hats".

---

## What held against a real attempt

- **Stalling for value.** Nothing leaves a won fight but health and gold, cards lock until the drop, and no rule pays
  per turn. Codex's stall test is sound (-0.4 for delaying a kill to pay a collector; -57 for stacking). The stronger
  player's longest ride is 3 or less in 639 of 640 runs. I found no stall.
- **The kinds are level through Lord.** Pure decks under the stronger player: 80.6 / 79.4 / 80.6 / 81.9. Spin no longer
  owns the game. Not level: Grind at the Passenger (whole run 80.6 against 66-72) and Flip at the redemption.
- **Focus one, splash a little.** Splash beats pure by about 9 under the stronger player (89.4 against 80.6), and
  Codex's Open and Mix are lower. It rests on two rules, the lead card and the +22 mix bonus.
- **No card and no part wins a run alone** (best first card +12.8, best first part +11.7). The 540 is ordinary.
- **Signing everything is punished and one mistake is not fatal.** `always` 17-19%. In Codex's 1,273 blind-purchase
  pairs, 141 turned a win into a loss (11%) and 57 a loss into a win; the worst visit (the first of Act 3) lost 32 of
  187 (17%).
- **The secret road is real and costs something.** Codex: 23.2% redemption for the prepared Plan player. Mine with the
  stronger player: **28.9%** (185 of 640), at -13.9 [-17.4, -10.5] through Lord against the same drafts buying
  selectively. No ordinary deck falls into it (0 of 1,600 for Codex, 0 of 640 for `b9 rollplan` on splash drafts).
  What it tests is the kit and survival (finding 3).
- **An upgrade is worth wanting.** Fix against an extra card: 26.9 points (Codex), and the fixed faces change cost and
  symbols.
- **Reproducibility.** Rows are deterministic and byte-identical; `checks.cpp` passes in my copy.
- **Names.** His six names are kept as given; the gods are the game's own.

## What stayed open

- The card census (`b5`) was run with Codex's player for all 80 cards and with the stronger player for six (`b12`).
- The stronger player improves one decision. I did not build a better drafter or buyer (one that skips the plain
  shelf, for a start), so the true best line and the true Hard rate are above what is shown. A drafter that knows the 8x4 kit would likely raise redemption above 29%.
- Whether Bell Bearings' +11.7 is real or a property of Codex's player (it changes when the player fixes and buys).
- The Cracked Deck with a blessing-heavy player (the owner's "damage for every blessing") was tested only as a first
  part for the chooser.
- All of this is the fixed T3 road with simplified foes, as Codex notes. Control moves are plain hits here.
- I did not measure the other reading of the park (a line ridden for several turns under growing Bailiffs); that
  needs a rule Codex did not write.
