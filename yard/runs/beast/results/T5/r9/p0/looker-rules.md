# T5 r9 p0: looker-rules

Stage T5 (probes) of `beast`, round 9, a look-fix round. This is the look through the rules and the owner's rows. I read
the decided rules (`docs/yard/beast/mechanic/synthesis.md`), the plan's promises (`yard/games/beast/bible/plan.ts`), the
forks, the gate's verdicts, the lab's readings and the late notes. I trusted no builder's test or summary. Each finding
was seen on the real pack, in the lab's own files, or in a probe of my own.

- Lane: `yard-trunk-lanes/harness`, branch `yard/beast/T5`, head `b7bf2483c`, clean. The game's code is round 8's
  checkpoint `29dbca7b6` (the round 8 fixer's work). Only harness merges came in since.
- Gate read: `run/verdicts/T5.json` at `29dbca7b6`, content `c83523d01f5cdd09`. Every gate check passes.
  `content.counts-explained` and `content.dud-census` fail as bands. `players.growth-use` is untrusted: no person has
  a recorded run of this build. Every lab reading is of this content.
- Two checks the brief names are not in that verdict file: `balance.taking-everything-loses` and
  `content.players-weigh-an-offer-census`. They came with the harness after the gate. Both read only a module's
  leavable offers, and beast has none (ask `T5-offers-chassis`).
- Probes and outputs are in my scratch folder, `yard-trunk-lanes/beast/scratch/T5/r9/p0/looker-rules/`. Run a `.ts`
  probe as `node <scratch>/<file>` from the lane's `yard/` folder.
  - `arms.sh`, `popper.sh` and `rm3.sh` hold the run arms, and `paired.py` pairs two arms by seed.
  - `choices.ts` replays run logs and counts what could be left, removed or studied, and what was.
  - `probe-tiu.ts` reads Turn It Up's lines. `firsthand.ts` reads promise 13. `probe-rules.ts` and `probe-dare.ts`
    read the promises.
- Unless a line says otherwise, "the strongest player" means the census's measuring player. It plays 200 Hard dev runs
  an arm, paired by seed, with these flags: `--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2
  --la-horizon 0 --probes 1 --distinct 1`.

## The rules hold where I probed them

I ran the promise probes again on the current pack. Promises 3, 5, 6, 7, 9, 12, 16, 18, 19 and 20 still do what they
say. Promise 13 holds: in 2,000 fights, every first hand held a quiet Block card. Every card's words at both faces match
its rule in code, except Turn It Up's idle line (finding 1). The faults below are in a new line, in what a trophy pays
for, in what the measures were given, and in rows placed at this stage that are still open.

## Findings for the fixer, worst first

### 1. Turn It Up says "You have no Hype to read." just after it gives Hype (worst 2)

- **Rows.** LN172: a count on the screen is one a person can explain. LN175: Hype is understood as built. Promise 10:
  what the screen shows is what the turn does.
- **Seen.** `probe-tiu.ts` plays Turn It Up at Hype 0, the start of every fight in a Party Popper or Old Padlock run.
  The text game says:
  - "You gain 3 Hype, to 3."
  - "You have no Hype to read."

  The screen then shows "Hype: 3." With The Biscuit Tin it says "You gain 3 Hype, to 6. You draw Put Up Bars."
- **Cause.** `yard/games/beast/mechanics/cage/rules.ts`, case `drawByHype`, sends the idle reason `noHype` whenever Hype
  is under 4. That reason was written for Hype at 0. Check the Locks has its own reason, `fewBars` ("Too few bars are
  up to draw a card.").
- **For the fixer.** Give `drawByHype` a reason of its own that says the Hype is short of 4. Add a test that plays Turn
  It Up at Hype 0 and expects no "no Hype" line. The strongest player takes Party Popper in every run, so this is the
  first Show line most runs see.

### 2. Party Popper's lead over the other two of Nan's three comes from the kept Hello, Everybody! (worst 2)

- **Rows.** LN297: a scaler does not pay for what a deck starts with. LN139: a power-up that lifts the cards a deck
  already has and keeps no place is too strong. LN323: a player that always takes an offer is read as a fault of the
  player or of the offer. Synthesis 2.2 says the Party Popper "reads a count" that must be arranged.
- **The rule.** Round 8 moved Popper to "your first card of Loud 3 or more each turn draws a card". The starter's
  Hello, Everybody! is Loud 4, and it is kept: Nan never takes the last copy out (promise 14). The game's own worth for
  Popper (`mechanics/cage/value.ts` `popperTurns`) counts that card. A hand of five from the ten cards holds it on half
  the turns.
- **Measured.** These arms use the strongest player with each of Nan's three forced. The player takes no reward card
  (`--draft none`, as the census reads), but still buys at the shop.

  | Nan's thing | Runs won of 200 |
  |---|---|
  | Party Popper | 115 |
  | Party Popper that ignores Hello, Everybody! (`popperLoud` 7) | 76 |
  | The Old Padlock | 97 |
  | The Biscuit Tin | 87 |

  - Hello, Everybody! alone gives Popper +19.5 points [90%: +13.7, +25.3].
  - Popper beats the Padlock by +9.0 [+3.6, +14.4]. The Popper that ignores Hello loses to the Padlock by -10.5
    [-14.8, -6.2].
  - So Popper's whole lead is a card every deck must keep.
- **The player.** The strongest player took Popper in 40 runs of 40 (`nat40`).
- **For the fixer.** Make what Popper reads something a deck has to go out of its way to have, or take Hello,
  Everybody! under the line it reads. Then read the three again on the same forced arms. The Volume's readers and Make
  Some Noise! read the same kept card. Air Horn after Hello alone frightens 19 (promise 17's own example). Price them
  from the same cause.

### 3. The Bullhorn lifts the starter's own Surprise! every turn, and with Party Popper a run wins 82% with no card taken (worst 2)

- **Rows.** LN139, LN297, LN296 and LN380 (no pick turns the run into a cruise).
- **The rule.** The Bullhorn makes the first loud card each turn Loud 3 more. A Surprise! then lands at Loud 4 on every
  loose thing. It also counts as a big card, so Party Popper draws from it every turn.
- **Measured.** The same arms as finding 2:
  - The Padlock with the Bullhorn: 139 runs of 200, +21.0 [+14.8, +27.2] over the Padlock alone.
  - Popper with the Bullhorn: 164 of 200 (82%), +24.5 [+18.5, +30.5] over Popper alone.
  - 82% is over `cruise.wins-line`, with no reward card taken. The strongest player took the Bullhorn in 5 runs of 40.
- **Why no check saw it.** `balance.no-cruise` reads cards only, so no check reads trophies (ask `T5-trophy-strength`,
  open).
- **For the fixer.** Price the Bullhorn by what holding it costs. It lifts the starter's own card for no place.

### 4. The game states no route decks, so the census reads the Show's cards with nothing to feed them (worst 2, band `content.dud-census`)

- **Rows.** LN79: a card is read in the decks it is meant for. LN85 and LN86: a weak card is retuned from a tested
  cause. The brief also says: "state each route first" (`censusRoutes` in `players/census.ts`).
- **Seen.** `yard/games/beast/players/census.ts` does not exist. `players/decks.ts` already holds `ROUTE_CARDS` for the
  forks. The census reads every card in the bare starter and in its table drafter's deck. That drafter takes Lean on It,
  Encore, You Won a House! and Take Cover first, and no Hype reader.
  - Double Dare reads +0.09 [-0.05, +0.23] fights a run for the strongest player and +0.08 for the expert. It is the
    band's dud.
  - The Big Reveal and Cool Down read +0.05 and +0.06 for the strongest player.
- **Theory.**
  - The strongest player opens with Party Popper (finding 2), so Hype starts each fight at 0. Neither of the census's
    decks holds a reader for Double Dare's 4 Hype.
  - In the census's starter arm, 62% of fights end within two turns (960 of 1,556). A count built over a fight has two
    turns to be built in. This is also the theory for the Show's floorless readers.
  - Round 8's +8.5 points for Double Dare came from a natural draft, not from the census's decks, so it does not clear
    the band.
- **For the fixer.** State the Show's deck and the Volume's deck in `players/census.ts`. Then read the census again
  before any number moves.

### 5. Two of the plan's four growth paths never pay for strong play on Hard: Ruth's pages and Nan's hatch (worst 2)

- **Rows.** The plan's `growth` list: "Ruth's pages: a card's better face". LN77: the game holds a means that lessens
  what a larger deck costs. LN319: a choice whose answer is always the same is not put as a choice. B5.29-growth-use.
- **Seen.** These counts are from 200 strongest-player runs, replayed with `choices.ts`:
  - It studies on 4 of 352 days off.
  - It takes a removal at 0 of 491 shop visits that offer one.
  - It skips 0 of 1,419 card rewards and leaves 0 of 435 trophy offers.
  - The owner's three recorded runs, on v0.5 builds, upgraded twice a run.
- **Measured.** Each arm is paired with the natural player, which won 121 of 200.

  | Arm | Runs won | Against natural |
  |---|---|---|
  | Studies on its days off (2.1 a run) | 56 | -32.5 [-38.9, -26.1] |
  | Removes a Surprise! at the shop (1.2 a run) | 100 | -10.5 [-15.6, -5.4] |
  | Starts with three Surprise!: a removal with no price | 132 | +5.5 [-0.2, +11.2] |
  | Skips weak rewards (take weight -6; 0.8 a run) | 124 | +1.5 [-2.1, +5.1] |

- **Cause.**
  - On Hard there is no heal after a fight (`healAfterCase` 0), and health falls from 70 to about 17 by the boss. So a
    rest always beats a better face.
  - Nan's removal costs prize money that buys more as a card or a trophy. The removal arm bought 1.31 cards and 2.08
    trophies a run, against 1.66 and 2.35.
  - So the player is right, and the offers are the fault: the Rest stop is a choice with one answer, and the hatch is a
    price no strong player pays.
- **For the fixer.** Make the Rest stop's study worth choosing at some health, or give the better face another way in.
  Make a removal worth its prize money. The block, a third growth path, waits on `T5-block-job` (A4).

### 6. The big noise still fails the counts band (worst 2, band `content.counts-explained`)

- **Rows.** LN172, and LN354's last clause: "the big noise ... is the game's to mend".
- **Seen.** The noise stood in 31 fights and showed what it does in 18. Round 8 left this open.
- **For the fixer.** Read the noise at every point it is drawn, or draw it only where it changes a play. Finding 2's
  cause bears on this: in a starter deck the big noise is mostly Hello, Everybody!'s 4.

### 7. LN253 is placed here and still not done: Block cards lead the census (worst 2)

- **Rows.** LN253: price Block by what holding it costs, never by a cap. LN141: a card that turns defense into offense
  while the defense still protects is measured as carefully as a scaler.
- **Seen.** In the census's bare-starter arms, the strongest player's top cards include three Block cards. The plain
  scares and bars below them are the fair comparison.

  | Card | Pay, fights a run | Runs won |
  |---|---|---|
  | Lean on It (Block 5 and bars 4, quiet) | +1.71 | +52.0 |
  | Take Cover | +1.58 | +52.5 |
  | Lean In Hard (bars 7 and Block 3, quiet) | +1.47 | +41.0 |
  | Jump Scare | +1.05 | +38.0 |
  | Steel Bars | +0.93 | +21.5 |

  - For the expert, Take Cover and Lean on It are second and third.
  - In the strength measure, Lean on It has the top excess, both in the starter and at tier 1.
- **Round 8.** The fixer read Take Cover level with Jump Scare in natural drafts and moved nothing. The census's own
  decks read them 14.5 points of runs won apart.
- **For the fixer.** Price the Block cards, the two Lean cards first, by what holding them costs. Then read them again
  on the census.

### 8. The synthesis says two things the build no longer does (worst 1)

- Section 2.2 says "A card that draws one replaces itself and no more (Turn It Up, Encore)". Turn It Up now draws a card
  for every 4 Hype, so it can draw none or several.
- The same section says the Party Popper reads a count that is arranged. It reads the kept Hello, Everybody! (finding
  2).
- **For the fixer.** Correct both sentences with the fixes above.

## Seen, and left where it is

- **LN323 and LN324.** The strongest player leaves no offer. Skipping weak rewards reads level with taking every one,
  and the removal and study arms (finding 5) cost runs. So its always-take does not spoil this build's measures, and
  taking everything is not the better play: LN324 holds. No check can read this on beast until `T5-offers-chassis` is
  answered.
- **Promise 13 and LN88.** The census says no module deals cards first. In its own arms Duck is in 1,229 of 1,556 first
  hands against an even deal's 1,067.7, and it counts no reorders. The first-hand reading is blind
  (`T5-first-hand-seen`).
- **Promise 19.** At 5 health, a lost forfeit of 7 lands at the next turn's start and ends the run. "Never taking his
  last health" is said of the run's last fight only (the dare's rule `dare.cleared`). I read that as the rule, not a
  fault (decision 1).
- **Forks.** Six are closed and door-price is open as the variant No Holding the Door, which waits on
  `T5-held-door-search`. That is one open fork, within the brief's two.
- **Rows that left with the pen.** LN171 and LN173: the days on a door are a fixed 100 that no pay reads (promise 22),
  and no count shows them. The pot is gone. LN179: nothing stays in the cage through the things' turn (promise 9).
  `fights.safe-wait` reads waiting at a cost of 21.0 in the middle fight. Its boss tier waits on `T5-wait-boss-read`.
- **Carried asks.** `T5-second-route` (A3), `T5-larger-deck` (A2), `T5-trophy-strength`, `T5-block-job`,
  `T5-hard-route`, and the chassis's words asks of round 8.

## Asks filed

- `T5-offers-chassis` (harness): `balance.taking-everything-loses` and `content.players-weigh-an-offer-census` read only
  a module's leavable offers. Beast's leavable offers are all the chassis's.
- `T5-first-hand-seen` (harness): the census does not see the cage's first-hand deal (promise 13).

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before I finished. It has 115 rows, LN6 to
LN383. LN383 is new since launch and is placed at T7. The rows placed at T5:

- LN37 and LN42: the routes stand beside the plain decks from round 8 (the Show 12, the Volume 5, the best plain 2, of
  40). Their weak cards' causes are findings 2, 4 and 7.
- LN41: each chassis item is an ask. The game's items are findings 1 to 8.
- LN250 is finding 1, plus the Show's 12 of 40 from round 8. LN253 is finding 7. LN254 waits on `T5-wait-boss-read`.
  LN354 is finding 6.
- LN251: A Hundred Days and Steel Bars read level in the census (+0.98 and +0.93), as at the boss in round 8.
- LN252 waits on `T5-larger-deck` and A3. Finding 5 adds the removal's price.
- LN255: the kept-by-kind rule stands. A free removal of one Surprise! reads +5.5 [-0.2, +11.2].

## Left

- I played no text game. The first-timer and screen lookers cover play.
- I ran no census, no growth measure and no gate. My arms use the census's player on dev seeds, with the draft named in
  each table.
- I read no fork again.

## Done, and what is open

Done:

- The gate's verdicts and the lab's readings read against the rules and the owner's rows.
- Ten promises probed again, and promise 13 probed over 2,000 fights.
- Turn It Up's false line found.
- Nan's three read with Popper reading and ignoring Hello, Everybody!, and the Bullhorn read on two of them.
- The measuring player's use of each leavable offer counted, and five run-policy arms paired against it.
- Two asks filed.

Open for the fixer: findings 1 to 8.

Open on asks:

- LN323's reading on beast waits on `T5-offers-chassis`.
- Promise 13's census reading waits on `T5-first-hand-seen`.
- The trophy check waits on `T5-trophy-strength`.
- The boss tier of `fights.safe-wait` waits on `T5-wait-boss-read`.
