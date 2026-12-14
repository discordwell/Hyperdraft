# T5 r8 p0: looker-rules

Stage T5 (probes) of `beast`, round 8, a look-fix round. This is the look through the rules and the owner's rows. I read
the decided rules (`docs/yard/beast/mechanic/synthesis.md`), the plan's promises, the gate's verdicts, the lab's
readings, the asks' answers and the late notes. I trusted no builder's test or summary. Each finding was seen on the
real pack, in the gate's own files, or in a probe of my own.

- Lane: `yard-trunk-lanes/harness`, branch `yard/beast/T5`, head `bd7a3607b`, clean. The game's code is the same as at
  round 7's checkpoint `2a9af4a81`. Only harness runner commits came in since.
- Gate read: `run/verdicts/T5.json` at `2a9af4a81`, content `468775aebf4087b8`. Every gate check passes.
  `content.counts-explained` and `content.dud-census` fail as bands, and `players.growth-use` is untrusted with no reading.
- Probes and outputs are in my scratch folder, `yard-trunk-lanes/beast/scratch/T5/r8/p0/looker-rules/`. Run each probe as
  `node <scratch>/<file>` from the lane's `yard/` folder.
  - `picks.ts` replays run logs on the real pack and counts what each run choice offered and what was taken.
  - `card-scores.ts` prints what the run policy's features see of each card.
  - `probe-rules.ts` checks the promises.
  - `runs40.json` and `expert40.json` hold 40 Hard runs each, by the census's two players.
  - `nan-*.json` hold 200 Hard runs for each of Nan's three things.
- Asks filed: `T5-wait-boss-read` and `T5-trophy-strength`, both to the harness.

## The rules hold where I probed them

I ran round 7's promise probes again on the current pack. Promises 3, 5, 6, 7, 9, 12, 16, 18, 19 and 20 still do what
they say. I read the changed rules in code: Rattle the Bars takes down half the bars and puts that much Fright on every
loose thing, Air Horn is quiet, and Double Dare bets on two. Each matches section 4's table. The faults below are in
a trophy, in what the measuring players see, and in rows placed at this stage that are not yet done.

## Findings for the fixer, worst first

### 1. Party Popper is a free card every turn, so Nan's three is no choice (worst 3)

- **Rows.** LN139: a power-up that lifts the cards a deck already has and keeps no place is too strong. LN297: a scaler
  does not pay for what a deck starts with. LN323: a player that always takes an offer is a fault of the player or of
  the offer. Synthesis 2.2 also bears on it: "a plain card does not make the turn bigger", and "What makes a turn bigger
  is arranged: ... the Party Popper each read a count".
- **The rule.** `mechanics/cage/rules.ts` `noise()` draws a card at the first loud card each turn. The starter has five
  loud cards out of ten: four Surprise! at Loud 1 and Hello, Everybody! at Loud 4. A hand of five holds no loud card in
  1 deal of 252. So Popper draws one more card almost every turn, from the first fight, in every deck. It takes no
  place in the deck. Section 2.2's claim that Popper "reads a count" that has to be arranged is false.
- **Measured.** I forced each of Nan's three with `--prefer` and played 200 Hard dev runs each with the census's
  strongest player, paired by seed:

  | Nan's thing | Runs won of 200 | Reached the boss |
  |---|---|---|
  | Party Popper | 144 | 166 |
  | The Old Padlock | 101 | 139 |
  | The Biscuit Tin | 83 | 116 |

  Popper beats the Tin by +30.5 points of runs won [90%: +24.6, +36.4] and the Padlock by +21.5 [+15.8, +27.2].
- **The players.** The strongest player took Popper in 40 runs of 40, because `cageRelicWorth` prices it at 9 health a
  fight against 1.5 and 1.3 for the other two. The expert took The Biscuit Tin 40 of 40, the weakest of the three. One
  player is right for the wrong reason and the other is wrong. LN323 asks for that to be read first.
- **What it does to the readings.** The census reads every card with a Popper in the deck. Its starter wins 145 of 200,
  which is the Popper arm. So the price of a place, the cruise line's baseline and the growth measure's "none" (72.5%)
  are all readings of a deck that draws six cards a turn.
- **For the fixer.** Price Popper by what holding it costs, or make it read something the deck has to go out of its
  way to have, such as a card of Loud 3 or more that is not a starter card. Then read the three again with the same
  forced arms. LN323 asks that the three end close enough together that the choice is a real one. The harness has no
  check that reads a trophy against its rivals. That gap is ask `T5-trophy-strength`.

### 2. The game's half of `T5-run-blind` is not done, so the measuring players draft by the length of a card's text (worst 2)

- **Rows.** LN323 and LN324 (taking everything offered is the worst way to play), B5.29-growth-use, LN86 and LN90.
- **Seen.** The harness answered `T5-run-blind` with core `Mechanic.cardWorth`, and its answer says that stating it
  for the cage's and the dare's cards is the game lane's job. Neither module states it. `cageRelicWorth` and
  `dareRelicWorth` are the only worths in the game.
- **What the policy sees.** `card-scores.ts` prints each card's score under the prior table (`packages/sim/src/policy.ts`
  `cardFeatures`). A card scores its Block plus 0.88 for each operation its face lists.

  | Card | Score | Why |
  |---|---|---|
  | Take Cover | 7.96 | Block 9 |
  | Lean on It | 5.69 | Block 5 |
  | Selfie, Creepy Mask, The Unboxing, Double Dare | 3.50 | four operations each |
  | Encore, You Won a House!, Steel Bars, Hype Man | 1.75 | two operations each |
  | Lights Out | 0.88 | one operation |

- **The draft that follows** (40 Hard runs, census's strongest player, `runs40.json`):
  - Taken every time: Take Cover 23 of 23, and Party Popper 40 of 40.
  - Taken most times: Lean on It 23 of 26, Lean In Hard 21 of 24, Creepy Mask 22 of 26.
  - Never taken: Encore 0 of 22, You Won a House! 0 of 13, Steel Bars 0 of 23, Hype Man 0 of 21, Bump in the Night 0 of
    33. The census ranks You Won a House! and Encore at +0.90 and +0.87, its third and fourth cards by pay.
  - It took a card from 250 of 272 rewards, though the growth measure reads taking every first offer at -0.12 against
    taking none.
  - It read Ruth's pages 0.1 times a run. The expert drafts the same way: Take Cover 24 of 24, Encore 0 of 26.
- **For the fixer.** State `cardWorth` for every cage and dare card, from its rules and the probe's fight, as
  `cageRelicWorth` does for trophies. Then read the census again, and only after that move any card's number by it.
  Findings 3 and 6 rest on this one.

### 3. The census's sign change is the Tin against Popper: the floorless readers pay only on the Tin (worst 2)

- **Rows.** The brief: "a card whose pay changes sign between the two players is explained before any number moves".
  Also promise 17 and LN88.
- **Seen.** The census flags The Big Reveal: -0.01 for the strongest player and +0.51 for the expert. Cool Down reads
  +0.00 and +0.60 the same way.
- **Explained.** The strongest player's runs all hold Party Popper, so Hype starts at 0. The expert's runs all hold The
  Biscuit Tin, so Hype starts at 3 (finding 1). Promise 17 names these two cards as floorless readers. At Hype 0 they do
  nothing, and neither player's draft takes a Hype maker for them to read (finding 2). So these two cards are worth
  what the Tin gives them and nothing of their own. In the strongest player's runs they hold a place and do nothing,
  which LN88 calls a fault.
- **For the fixer.** Read the two again once findings 1 and 2 are mended, with the opening trophy fixed in both arms.
  Section 8.0 named them a boss's cards for A3. That stands, but the census reads them in every room.

### 4. LN253 is placed here and not done: Block is still priced by its place alone (worst 2)

- **Rows.** LN253: "Block costs only its place while the act's price is health: price it by what holding it costs,
  never by a cap". LN141: a card that turns defense into offense while the defense still protects pays twice. LN85 and
  LN86: a finding comes with a theory that is tested.
- **Seen.** The census's first three cards for the strongest player are its Block cards:
  - Lean on It: +1.14 (Block 5 and bars 4).
  - Lean In Hard: +1.08 (bars 7 and Block 3).
  - Take Cover: +1.07.

  For the expert, Take Cover reads +1.12 and Lean on It +1.13. Each wins 84% to 86% of runs on the cruise reading,
  against the starter's 73%.
- **Round 7.** The fixer wrote a theory and moved nothing ("There is no cap"). The theory was that health carries
  through the act, and every loose thing hits each turn of a short fight. It was not tested.
- **The two Lean cards.** Each gives Block, which holds this turn's hits, and bars, which hold the cage that wins the
  fight, in one quiet play. That is LN141's shape.
- **For the fixer.** Test the theory: the same deck with its Block cards read where health does not carry, or with the
  hits it meets halved. Then price the cards by what holding them costs. The drafter in finding 2 picks these cards
  first, so read them again after it is mended.

### 5. LN250 is placed here and half done: the Show's lead is still its card that draws (worst 2)

- **Rows.** LN250 ("price the drawn card so the route carries the deck"), LN13 and LN189.
- **Seen.** Round 7 found the cause: on the trusted player the Show clears 6 acts of 40 with Turn It Up and 1 without
  it. It then closed fork `gate` on boss-as-rooms. It did not read the Show without Turn It Up under that arm, and it
  did not price the card.
- **For the fixer.** Read the Show without its draw card at the closed arm. Then price Turn It Up and Encore so the
  readers carry the deck. The Volume's second route is A3's (`T5-second-route`).

### 6. Six of the seven forks were closed on a player the gate does not trust, and before the boss's size changed (worst 2)

- **Rows.** B5.29-wins-through (a measure read where its player wins too little is untrusted), L11, and the brief's "A
  fork closes on its named measure".
- **Seen.** `bible/forks.json` closes door-price, cell-bars, hype-rule, push, left and draw-back on round 5's job
  (`jobs/T5/r5/p0`). That job was read by `t2` at its defaults. In those readings no deck cleared more than 6 acts of 40,
  and several measures were flat at 0:
  - hype-rule: the makers alone cleared 0 under both arms.
  - push: at half, every deck cleared 0.
  - draw-back: draw3 cleared 0.

  Since then the forks' reference became the trusted beam with the boss search, and fork `gate` closed on
  boss-as-rooms. That shrank the Act 2 boss from 2.0 to 1.5 times. Every Act 2 fork measure (hype-rule, push,
  draw-back) was therefore read on another boss and another player. No job of rounds 6 to 8 read them again.
- **For the fixer.** Read the six again on `players/forks.ts` as it stands. Close each on its own measure, or keep at
  most two open as named variants.

### 7. No reading shows a wait that costs more the longer it is held (worst 1)

- **Rows.** LN180, LN254 and LN179.
- **Seen.** Section 9 says LN180's "costs more the longer it is held" is met at the boss and not in a room. Fork `left`
  found no rule that meets it in a room. `fights.safe-wait` passes on ordinary fights: 4 turns of waiting cost 21.0 in
  the middle fight. Its boss tier is still unread after the harness's answer to `T5-wait-boss-tier`. Fought from each
  act's start, its plain player won 1 boss fight of 8, and the tier needs 5.
- **Waits on** ask `T5-wait-boss-read`, filed to the harness.

### 8. The big noise still fails the counts band (worst 2, band `content.counts-explained`)

- **Rows.** LN172 and LN354's last clause ("the big noise ... is the game's to mend").
- **Seen.** The noise shows what it does in 19 of the 32 fights it stands in, and the line is 24.
- **Section 2.9 is stale.** It says the noise is drawn "while a card in his hand reads it". The code draws it only
  while a reader in hand can use it (`cage/words.ts` `noiseUsable`). The fixer's theory was that the player is right to
  hold the reader on the turns it does nothing. If that is so, the count is on the screen on turns it cannot act.
  LN172's mend is a reading at every point, or the count off the screen.

### 9. Double Dare's dud verdict is read by a draft that never feeds its Hype (worst 2, band `content.dud-census`)

- **Rows.** LN79, LN81, LN85 and LN86.
- **Seen.** Double Dare reads -0.01 for the strongest player and +0.05 for the expert. Both are duds.
- **Theory.** Its Hype +4 has no reader in either player's decks (finding 2). Its prize money is spent by a player
  that buys almost nothing but Take Cover (LN81). Mend finding 2 first, then read it again before its number moves.

### 10. The pile line still says "Exhausted" (worst 1)

- **Rows.** LN356 ("the words state exhaust 'Used up'") and round 7's open item.
- **Seen.** The harness answered `T5-used-up-pile`: the pile line uses `Words.exhaust` and falls back to "Exhausted"
  where a game states none. Beast's `words` (`content/index.ts`) state no `exhaust`, so the line still says
  "Exhausted" while every used-up card says "Used up.".
- **For the fixer.** Add `exhaust: "Used up"`.

### 11. Scalers still count kept starter cards (worst 1)

- **Row.** LN297: a scaler pays for what the deck must go out of its way to have.
- **Seen.**
  - The big noise counts Hello, Everybody! (Loud 4, kept), so Air Horn with it alone is 19 Fright on everything loose.
  - Wall of Sound with it alone is 18 bars.
  - Make Some Noise! doubles it.
  - Double Up and Check the Locks count the bars of the kept Put Up Bars.
  - Party Popper counts Surprise! (finding 1).

  None of these but Popper measures as too strong today. The row is about how each scaler is built, so this is noted
  for the cards' pricing.

### 12. LN251 is read over whole runs, not at a boss (worst 1)

- **Seen.** The census reads A Hundred Days +0.73 and Steel Bars +0.72 over whole runs. LN251 names the boss: "worth
  less than Steel Bars at a boss". Nobody has read the two at the boss alone. The boss reading (`lab/boss.md`) can do
  it, with each card in the starter.

## Seen, and left where it is

- LN77 and LN252 wait on `T5-larger-deck` (A2). With Popper in every run, a place costs +0.66, and 37 of 49 cards pay
  less than that at the point estimate. Read again after finding 1.
- The second route waits on `T5-second-route` (A3).
- `players.growth-use` is untrusted because no person has a recorded run of this build. B5.29-growth-use cannot be read
  until one exists.
- The boss reading says no run of its 24 confirm seeds reached an elite. In my 40 dev runs the strongest player fought
  31 elites. The reading falls back to the lab, so `content.boss-threatens` still reads every elite.

## Asks filed

- `T5-wait-boss-read` (harness): `fights.safe-wait`'s boss tier is still unread, because its plain player won 1 boss
  fight of 8.
- `T5-trophy-strength` (harness): no check reads a trophy against its rivals. Party Popper's +30.5 points pass every
  band.

## Late notes

I read the file at the start, at each append to my notes, and before I finished. It has 114 rows, LN6 to LN367. LN367
is new since round 7 and is placed at T7. The rows placed at T5 are LN37, LN41, LN42, LN250 to LN255 and LN354:

- LN250 is finding 5, LN253 is finding 4, LN251 is finding 12, and LN254 is finding 7.
- LN354 is finding 8.
- LN252 is left with `T5-larger-deck`, and LN255 stands from round 5.
- LN37 and LN42 are findings 4, 5 and 6.
- LN41 makes findings 1 to 6 this round's own work.

## Left

- I played no text game. The first-timer and screen lookers cover play.
- I read no fork again myself. Finding 6 is the fixer's.
- I ran no beast test suite and no census arm. The Nan's-three arms used the census's player with `--prefer`, not the
  census tool.

## Done, and what is open

Done:

- The gate's verdicts read against the owner's rows.
- Ten promises probed again on the real pack. All hold.
- Nan's three read at 200 runs each.
- Both measuring players' drafts read over 40 runs each, with each card's score under the run policy.
- The census's sign change explained.
- Two asks filed.

Open for the fixer: findings 1 to 12. Finding 7 waits on `T5-wait-boss-read`, and the trophy check on
`T5-trophy-strength`.
