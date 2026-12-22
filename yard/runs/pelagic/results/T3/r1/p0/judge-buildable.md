# T3 r1 p0 judge-buildable: the five drafts, by what can be built and proved

Seat `judge-buildable` of the mechanic stage for `pelagic`, round 1, 2026-12-19. One lens: can the draft be built in
this engine and proved by its checks. Rows, boldness and how well a Magic player knows the table are other judges'.

The drafts are `docs/yard/pelagic/mechanic/draft-1.md`, `draft-2.md`, `draft-3.md`, `draft-4.md` and
`draft-codex.md` in the gameplay lane. A line number below is a line of that draft.

## The rank

1. **draft-codex, the falling card.** Three scalers that each read exactly zero alone, a search that beats greedy on
   both seed sets, and the only contract section that matches the engine's code member by member. It is the one draft
   that holds no card the engine cannot aim, and the one that saw that free source edits loop the hub.
2. **draft-4, the Light.** The fight nearest the chassis: every foe is a chassis foe, nothing of a foe wears off, and
   its three routes are read in the harness's own shape with two controls. Its search does not beat greedy in fights,
   only in runs, and seven of its tricks pick a follower the engine cannot aim at.
3. **draft-2, the fall.** The mechanic carries the game (no run is won with it off), and its contract table is right
   on the win and the kin. Its risk's bill cannot land the way it says, one route goes off, and one asks nothing.
4. **draft-3, What Falls.** The widest gap between search and greedy, and the smallest build. A scrap falls each
   turn by itself, so two of its four routes and two of its cards ask nothing of the player.
5. **draft-1, Eat.** Its own search loses to its greedy player on two of three decks, one route goes off, and it
   holds the most cards the engine cannot aim.

No draft is another game's turn under new names: each needs sources, a kept hand, followers and a payload of orders
that the chassis's turn does not have.

First and second are close. What would turn them: if T4 finds the falling card's payload (a trip, a guard, lower or
not, an attack set, blocks, a Bite) too wide for the search, or T5 finds that a grown deck does not beat the starter
(line 458 against line 450), draft-4's fight is the one to build, on draft-codex's contract section.

The simulations set this order by themselves. The lens changed no place; it sets how far apart the places are.

## By their simulations first

| Draft | Search against greedy | A real choice in a turn | A spike | Ways to break |
|---|---|---|---|---|
| draft-codex | Fights: 69.97 / 69.91% against 63.72 / 63.31%; paired +6.25 / +6.60 points, both intervals clear of 0 (lines 446 to 452). Reproduced here | Following adds 5.61 / 5.79 points over the same fight with the card still shown (line 465); 1.5 trips a fight | Each scaler's bonus is 0 alone and with blanks, 24 to 31 with makers, 2 to 3 among random cards (lines 485 to 491) | Three |
| draft-4 | Fights: 80 against 78% won, 21.9 against 25.8 health lost (lines 632 to 633): no margin. Runs: 23 / 30% against 5 / 6% (lines 703, 705): clear | The light binds in 66 / 68% of turns (line 637); never inking halves run wins (line 708) | With partners 2.65 / 2.27, 2.90 / 2.84, 2.72 / 2.53 against controls of 1.35 and 1.44; none alone or among filler (lines 665 to 675) | Three, School on dev seeds only |
| draft-2 | Runs: 24.5 / 24.0% against none (lines 682 to 687). Fights: 100 against 99 / 96%, 8.8 / 7.8 health (line 792) | Feeding off, or the fall off: no run won (lines 747 to 748) | Shoal 3.26 / 3.37 against 1.10 alone and 1.16 random (lines 715 to 716) | One clear (Shoal); Gorge partly; Vent and Eight Arms weak |
| draft-3 | Fights: 97.7 / 98.6% against 78.6 / 80.1% (line 779). Reproduced here | Eats on 37.9% of follower-turns; greedy wins 98.9% once hunters never eat (lines 791 to 793) | Counts rise with partners, but three routes then lose more health (lines 429 to 432): none shown to win more | Two by their count (School, Shine); none paid |
| draft-1 | Search loses to greedy on Glow (54 / 61 against 67 / 75%) and Drift (50 / 55 against 61 / 62%), wins on Heat (lines 636 to 638) | Eat off loses Glow 20 points, changes Heat nothing, and helps Drift (lines 644 to 646) | Heat only: 84 / 90% arranged, 42 / 46% alone (line 653) | One |

draft-1 says itself that its search's readings on two decks are not trusted until the search is mended (line 679).
A reading its own author does not trust cannot rank its routes.

## Routes that ask nothing

Each is ranked down for it. The answer given is a count the player must arrange, never a cap.

| Draft | The route or card | Why it asks nothing | The count the player should have to arrange instead |
|---|---|---|---|
| draft-3 | The scrap that falls each turn (lines 78, 106), and on it Warm silt (line 355) and Tube worms (line 350) | It comes by itself. Warm silt reads 2/3, then 6/3 six turns later in the draft's own fight (lines 476 to 484). In the contract its `scales` would say "turns" | Scraps the gang made this turn: a follower it gave up, a Fall it paid for. The sea's own scrap feeds eating and is counted by no scaler |
| draft-3 | Eaters (line 806) and Hot water (line 809) | Most Fed 3.66 alone, 3.92 among random cards, 5.58 with partners. Scraps at Hot water 3.23, 2.86, 3.64 | The same count: scraps of the gang's own making on the floor when the card is played |
| draft-2 | Gorge's Pelican Eel (line 313) | It doubles any eater's bites: 1.42 among random cards, 1.77 at three copies, 1.98 with partners (lines 717 to 718) | Bites taken from food the gang itself put down this turn (a Tend, a Rich body spent), eaten before the hunt's Feed |
| draft-1 | Drift's Bone Eater (line 259) | It grazes a Floor any fight fills. Among random cards it wins 66 / 69%, arranged 47 / 53% (line 655) | Floor points the gang's own cards put there (a Sound, a Let Go), not the hunter's scraps |
| draft-1 | Glow's Cookiecutter with Mouthful (lines 232 to 233) | It eats whenever it hits the hunter, so it climbs alone | Kills it makes in fights the player set up with Beckon |
| draft-4 | Vent Mussel (line 285) and Brittle Star (line 284) | A Shell, or a fall in the dark, each turn for nothing. Shell among random hands is at the spike bar (lines 688 to 691) | Hits a follower took on its Shell while guarding (Chimney Crab's own second clause, line 285), and followers the player gave up in the dark |
| draft-codex | None found | Every scaler reads 0 alone (line 485) | |

draft-4 already made this mend once and it is the model: with every fall counted, Fall read as high alone as with
partners, so only falls in the dark count (line 805).

## What this seat checked in the engine

Read in the lane at its head, in `yard/packages/core/src` unless named. Each fact decides something below.

| Fact | Where | Which drafts it touches |
|---|---|---|
| A module's `beforeBlock` can lower a hit and never raise it: the runner takes the smaller of the two | `mechanic.ts`, `runBeforeBlock` | draft-2's bill cannot land (lines 187 to 188, 639) |
| The hand is kept with no core change: the static `endOfTurnKeep`, `which: "all"`, `to: "hand"`; the cap is `economy.handCap` | `ops.ts`, `engine/zones.ts` | draft-1 (line 548) and draft-3 (lines 648 to 649) have it right. draft-2 (line 618) and draft-4 (lines 566 to 568) ask a core change they do not need. The ask `T3-hand-kept` is not needed |
| The `pocket` keyword prints "Pocket." on the face | `text/render.ts` | draft-codex gives it to every held face (line 391): use the static |
| A card's aim is a chassis foe only. There is no aim at a follower, or at a foe creature kept in a module's state, and no choice but scry, top-deck and exhaust-from-hand | `mechanic.ts` `cardOp.apply`, `ops.ts` `Sel`, `state.ts` `Choice` | Every draft but draft-codex holds cards that pick a follower |
| The defining module may say which foe a card can aim at (`aimable`) | `mechanic.ts` | draft-4's dark foe that tricks cannot pick (line 178) needs no core change |
| The search's public sample draws again only the chassis's hidden parts. A module's state is read as seen | `engine/public-sample.ts` | draft-1's Murk hides the acts of foe followers kept in module state (lines 184 to 190, 515): the search would read them |
| The contract check takes each hub act, then the first listed each time. A module that still lists one at its bound fails `mechanic.hub` | `yard/harness/checks/mechanic/contract.check.ts`, `hubFault` | Free add and remove of basic sources (LN2005, LN2030) loops it in every draft. Only draft-codex names it (lines 417, 423; ask `T3-settings`) |
| The run policy takes an offer a player may leave only where its `worth` is above 0 | `docs/yard/harness/X4-contract.md`, "Acts between fights" | draft-4 gives the button `worth` 0 (line 500), so the measuring player never presses it. Its own run without the button wins 1 / 4% (line 709) |
| The routes stress multiplies every chassis foe's health | `yard/packages/discover/src/routes.ts`, `stressBy` | draft-2's kin and draft-3's "own" are chassis foes: under the stress they stop dying, block for ever and stop feeding the floor |
| Offers hold no weight, and the shop draws by its own call | `run/rewards.ts` `rollOffer`, `run/fence.ts` | Every draft asks the weight. The asks `T3-reward-weight` and `T3-weights` are one ask, and it must reach the shop too (LN2062 b, e) |
| A hub's screen is the board or a reward screen | `mechanic.ts`, `HubAt` | The button in the shop or at a removal (LN2062 e) has no screen today |
| `healEnemy`, `hooks.afterDraw`, `rulesAt`, `search.reorder`, `toDrawTop`, `shuffleDiscardIntoDraw`, the status behaviour `hitBonus` all exist | `engine/damage.ts`, `mechanic.ts`, `engine/zones.ts`, `statuses.ts` | draft-codex's and draft-3's citations hold |

## Each draft: what to take, what to drop

### 1. draft-codex

Take:

- **One hunter as the only chassis foe, escorts in module state, the ordinary win on its death** (line 386). No
  `fellToWin`, no flight, and the routes stress cannot touch the escorts. It works because no card aims at an escort
  and no escort's act is hidden (line 393).
- **Lights and Shells as the gang's own pools, spent by rule** (lines 116, 148). No card picks a follower. Every pick
  of a follower rides the payload (line 403).
- **The risk's bill by the contract's own road:** the defining module emits one event, `pressure` hears it at
  `turnEnd`, and takes health with `loseHp` at `turnStart` (line 397).
- **The credit of damage to cards** through `MechAbout.shares`, with a record for each maker (line 392). No other
  draft says how the strength measures will read damage a standing follower deals turns after its play.
- **The weighted pick tied to each card's own roll** (line 106): equal weights give today's order back, so the
  recorded runs of other games do not move.
- **The ask `T3-settings`** (lines 417, 423), whatever is picked.
- **The rival with a public hand** (lines 204, 416): the deck foe for T5 with no hidden state for the search to read.
- **The counts with `read`, `set`, `says` and `claims`** (line 399), and the payload's grammar with what `problem`
  refuses (line 403).

Drop or mend:

- `pocket` on every held face (line 391): the static keeps the hand with no word on the card.
- Four Short Jets in the starter (line 73). The starter alone wins 66.90 / 66.61% against 69.97 / 69.91% with a
  route's cards (lines 458, 450). `balance.growth-pays` will read that. The draft names the fault (line 495).
- Go lower is paid in 70 / 78 of 2,220 / 2,129 chances (line 467). A risk a strong player takes three times in a
  hundred may not be read by `content.counts-explained`, and LN2059 (b) asks that a strong player still pays it.
- The second deal inside `afterDraw` (line 390). Ordering the pile in `init`, as drafts 1, 3 and 4 do, is one member
  and no zone verbs. Either can be built.
- A hand of ten (line 19) where the story gives eight arms: the others' cap is `economy.handCap` at eight.
- The asks `T3-ways` and `T3-page` (lines 421, 427) are the story's stops, not the mechanic's. Every draft says the
  Unknown stop is missing. Keep them apart from the pick.
- The whole module is L by its own count (line 409): the largest build of the five.

### 2. draft-4

Take:

- **Every foe a chassis foe with its own acts, damage on foes that stays, no foe that blocks** (lines 89, 92, 494).
  The chassis shows the intents, hides a dark foe's through `intentHidden` (line 510), and every check that reads a
  foe reads these.
- **The routes read in the harness's shape with two controls** (lines 653 to 675). It is the only draft whose
  reading needs no ask to the harness: Bosun and Whisk stand from turn one and the light rations the strikers, so
  the starter does not read as growing (lines 679 to 682). draft-2 had to file `T3-routes-board-growth` for that.
- **`progress` held at its highest so a called foe never makes it fall** (line 511).
- **The ink flag carried in the payload and read by the risk's `turnEnd`, the halving by its own `beforeBlock`,
  the bill by `draw` and a flagged hit** (lines 241 to 244, 527 to 530). Lowering a hit is what `beforeBlock` can do.
- **Falls counted only in the dark** (line 805), as above.

Drop or mend:

- The core ask for a kept hand (lines 566 to 568): the static does it. Seven arms after Glim is the module's `draw`.
- `worth` 0 for the button (line 500): give it the worth of the casts it mends, or the measures play a deck no
  person would.
- Tricks that pick a follower: Pull In Tight, Thick Shell and Vent Jet (line 285), Heavy Fall and Down It Goes
  (line 284), Warm Up and Dangle (lines 287 to 288). Each needs the aim the engine lacks, or a rule that picks
  ("your strongest lit follower", as Vent Mussel already says).
- Bosun and Whisk are not cards (lines 388, 498), so their damage has no card to credit. The strength measures
  will read it as no card's.
- The payload carries the lit set beside the strikes, the guards and the ink (line 507): the widest of the five.
  Its own search tried two lit sets and two guard policies (line 614).
- Vent Mussel and Brittle Star, as above.

### 3. draft-2

Take:

- **The member table** (lines 626 to 649): `fellToWin` for the hunter (line 646), the kin sent off with
  `defeatEnemies` as fled (line 648), `scales` by keyword (line 644). It is right where draft-3 is silent.
- **Kin as chassis foes brought in with `addEnemy`** (line 611): a card can aim at them and the chassis hides and
  shows their acts. Take it only with the stress ask below.
- **The kin's block rule on the screen, drawn before the turn ends** (lines 115 to 118). draft-3 hides the same
  pick, and a forecast cannot hide it.
- **A guard never wounds the hunter** (lines 259 to 261): found by measuring, and it is LN141's case.
- **Each count taken out in turn** (lines 742 to 760): the control every draft should have run.
- **Its two asks on the measures**, `T3-routes-board-growth` (lines 735 to 738) and `T3-wait-first-strike` (lines
  778 to 783), if the pick opens on an empty floor.

Drop or mend:

- Stretch's bill added to the hit in `beforeBlock` (lines 187 to 188, 639). It cannot be raised there. Land it as
  the risk's own hit from `afterHit`, or at `turnStart`.
- The arms change nothing when taken out (lines 749, 757 to 759). `content.counts-explained` asks that a count's
  removal changes a decision; as drafted, Arms out fails it.
- The hunter heals 3 a bite (lines 110, 153), and the draft gives no count of stalled fights. draft-codex bars
  healing in a fight for that reason (its line 471).
- "Kin mended at the round's end (`mend`)" (line 611): `mend` is an intent's operation. A module uses `healEnemy`.
- Ink Puff in the starter (line 299), Let Sink (line 315) and Gobble (line 316) pick a follower.
- The core ask for a kept hand, and `pocket` as its stand-in (line 618).
- Five orders a follower (line 616): strike, guard, eat, tend, wait. More payloads than any draft but draft-4.
- The Pelican Eel, as above. Vent reads under the starter as dealt (lines 725, 941 to 943).

### 4. draft-3

Take:

- **The smallest build:** followers in module state with their cards standing in the exhausted pile, the hand kept
  by the static, no energy (lines 633, 648 to 650). One core ask, the weight (lines 675 to 681).
- **Gorged as the status behaviour `hitBonus`** (line 637): a foe's growth the chassis already words and shows.
- **`seen`:** `writes: []`, its bite through `dealHit` at `turnStart` (lines 607 to 613). The cleanest risk of the
  five.
- **Ready tricks** as the armed answer (lines 138 to 142): module work only.
- **The payload's grammar and seeds** (lines 634 to 635), with growth in every order.
- **What falls in the hunters' turn lies for the gang** (lines 113 to 114): a rule of order that makes a chump
  guard a real trade.
- **Hunters that never eat as the control** (line 793).

Drop or mend:

- The scrap that falls each turn, as above. Without it eating falls to 1.6% of follower-turns against a lone
  hunter (line 792), so the mechanic leans on it. draft-1's hunter that drops a scrap as it eats (its line 85) feeds
  the floor from what the player did.
- "The foe's computer picks" its blocks and the pick is never shown (lines 83, 191 to 192). `endTurn.forecast` must
  say what happens, and the search reads the rule either way. Show it.
- No `fellToWin` in the member table (lines 626 to 646), though the fight ends when the hunters are down and their
  own flee (line 127).
- Its routes are read on a pack of its own (lines 814 to 818), not the harness's shape, and never against
  `routes.line`. Its "own" are chassis foes (line 639), so the harness's stress would stop them dying.
- Three routes lose more health with their partners than alone (lines 811 to 812).

### 5. draft-1

Take:

- **The hand kept "by a static"** (line 548), and the fair deal by `init` (line 69).
- **An ink card that carries one operation to each module** (lines 202 to 205): L62 by construction.
- **The hunter eats messily** (line 85) and **Hunger fires on what the player did** (lines 98 to 99).
- **`fellToWin` on the hunter, with nothing paid for its followers** (lines 102 to 103, 525).

Drop or mend:

- Both boards in module state (line 515) beside cards that aim at a foe follower: Beak (line 324), Hold (line 330),
  Beckon (line 337). And cards that pick a follower: Squeeze (line 331), Gorge (line 344), Let Go (line 348), Hot
  Jet (line 359), Warm Up (line 363). The most of any draft, two of them in the starter.
- Maren's Arm is listed under `cardOp` (line 520) and is no card (line 72). There is no action in the player's turn
  but a play and the turn's end. It must be a field of the payload, as draft-codex's Bite is (its line 403).
- Murk hides acts kept in module state (lines 184 to 190): the search reads them. Kin as chassis foes mend it.
- The search that loses to greedy (lines 676 to 679), and Eat that feeds the foe 1.5 to 5 times as often as the
  gang (line 681).
- Bone Eater and Cookiecutter, as above.

## What any pick needs

| Need | State |
|---|---|
| Basic sources added and removed freely without looping the hub | Ask `T3-settings`, filed. Keep it |
| Offers weighted by the deck's colours | Asks `T3-reward-weight` and `T3-weights`, filed: one ask. Widen it to the shop's stock |
| A kept hand | No ask: the static. `T3-hand-kept` can be closed as not needed |
| A card that picks a follower, or a foe creature in module state | Not filed. Either an ask to the harness (an aim at a thing on the module's board, played by both gestures of LN2061 c), or a first pool with no such card, as draft-codex shows can be done |
| The routes stress with foe creatures that are chassis foes | Not filed. Needed only if the pick keeps kin as chassis foes: raise only the health of the foes whose fall wins |
| The routes' base window on an empty floor | Ask `T3-routes-board-growth`, filed. Not needed if two followers stand from turn one, as in draft-4 |
| The button in the shop and at a removal | Not filed. `HubAt` has no such screen (LN2062 e) |
| A risk's bill | Its own hit or `loseHp` at `turnStart` or from `afterHit`. Never a raise in `beforeBlock` |
| The Unknown's priced ways and the page's rules | Asks `T3-ways`, `T3-page`, filed. The story's |

This seat filed no ask: it writes its report and its notes only. The three not filed are the synthesis's to file
with the pick.

## LN2062, through this lens

The row came at 16:41 UTC, after every draft was written. No draft answers it whole.

- **(a) Pool size by colour.** Only draft-4 names one: 96 cards, 28 a colour, 6 joiners, 6 plain (line 275). The
  others give samples of 32 to 53 kinds. A broad pool of tricks in a Magic-like game wants cards that pick a
  follower, so the missing aim costs more the wider the pool. Sources beyond the basic ones: draft-1 has three
  (line 370); draft-codex's formula already counts one toward both colours (line 96).
- **(b) A wider shop that still leans.** draft-codex gives the shop equal colour weights (line 104): against the
  row. The shop draws by its own call, so the weight ask must name it.
- **(d) An upgrade that changes the card.** drafts 2, 4 and codex raise one number (draft-2 line 220, draft-4 line
  335, draft-codex line 112). draft-3 is nearest: a practised Pelican eel joins Fed (line 365). The engine holds an
  upgraded face and `cardText` at each tier, so a changed card is content work.
- **(e) The button and the lean as classes.** The hub lists on the board and reward screens only; the shop and a
  removal need a screen. The lean reaches rewards through the weight ask and nothing else yet.
- **(c) Catch as ranges.** No draft is harder or easier to build for it.

## The gate, part by part

The words are the `gate` of `T3` in `yard/harness/graph.ts`. What each draft did, and whether it holds in the code.

| Part | draft-codex | draft-4 | draft-2 | draft-3 | draft-1 |
|---|---|---|---|---|---|
| The module's contract fits | Lines 384 to 405. Fits. Mend: `pocket` | Lines 490 to 534. Fits. Mend: the hand ask, the button's `worth`, the aim | Lines 624 to 652. Fits but for the bill in `beforeBlock` | Lines 620 to 655. Fits. Mend: `fellToWin`, the hidden block pick | Lines 508 to 535. Fits but for the Arm, the aim, and Murk over module state |
| Three or more growth systems | Three: recruitment and selection, practice, keepsakes (line 112) | Six (lines 329 to 336) | Four (lines 212 to 221) | Four (lines 358 to 376) | Seven (lines 209 to 219) |
| The risk writes none of the defining state | Holds (line 397) | Holds (lines 525 to 530) | Writes none (line 630); its bill has no road | Holds (lines 604 to 613) | Holds (lines 202 to 205, 533 to 535) |

`mechanic.contract` reads the plan and the modules at T4. Nothing here ran it: there is no plan yet.

## What this seat ran

Nothing was written in the lane or in another seat's folder. Copies and outputs are in this seat's scratch folder
(`pnpm yard stage scratch T3 --game pelagic --round r1 --part p0 --seat judge-buildable`), under `rerun/`.

| Run | Result |
|---|---|
| draft-3's `sim.ts`, `players 100`, one lock slot | Its digest matches the draft's. Every figure of its 20.1 the same on dev and confirm. 7 s |
| draft-codex's `fall.mjs`, `dev confirm`, from the lane's `yard/`, one lock slot | Its digest matches the draft's. Every line the same as its saved output. 2 min 20 s |
| drafts 1, 2 and 4 | Not rerun: read from their saved tables |

## Late notes

Read at the start, at each append to the notes, and before finishing. LN2062 to LN2065 came while this seat worked.
The file held LN2001 to LN2065 at the last read. Each row is listed in the result. LN2062 is taken above; LN2057 (b)
is the whole of this report; LN2059 and LN2061 (c) are read where they bear on the engine.

## Done

- The five drafts ranked by their simulations, then by what the engine and its checks can hold.
- For each, what to take and what to drop, by line.
- Every route that asks nothing, with the count to arrange instead.
- Twelve facts of the engine checked in its code, and two simulations run again.

## Open

1. No card can pick a follower or a foe creature kept in module state. Four drafts hold such cards. No ask is filed.
2. Under the routes stress, foe creatures that are chassis foes stop dying. It bears on drafts 2 and 3. No ask is
   filed.
3. The button has no screen in the shop or at a removal (LN2062 e). No ask is filed.
4. The simulations of drafts 1, 2 and 4 were not run again.
