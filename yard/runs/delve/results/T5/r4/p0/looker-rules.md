# T5 r4 p0: looker-rules

Stage T5 (probes) of `delve`, round 4, the last look round (LN35). My lens is the rules and the owner's rows: does the
game do what they say? I played the whole first act on Hard through the text game, with the forecast before every row,
and read every string it showed against `docs/yard/harness/WORDS.md` (LN34, LN35 (1)). I read the rules
(`docs/yard/delve/mechanic/synthesis.md` sections 2, 3 and 8), the plan's promises, the forks file, the course's and the
noise's words, the row's refusals, the forecast and the reward pool. I changed no code.

The lane is `yard-trunk-lanes/gameplay` at `e79ffa93f` (the trunk merged into the lane after the r3 checkpoint), with a
clean tree. Paths are from its `yard/` folder unless they start with `docs/`. My session and scratch scripts are in the
session's scratchpad, folder `t5r4-looker-rules/` (`hard1/` is the run, `bin/pool.ts` lists the reward pool against the
forks' decks, `bin/delve-tests.ts` runs delve's tests under the worker lock).

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** True. All nine forks in `games/delve/bible/forks.json` have both.
- **At most two forks stay open.** True. One is open: `spike-bill`, kept as the variant `ring-and-a-half`
  (`games/delve/variants/ring-and-a-half.ts`).
- **What the session should know before it counts the gate.** Every fork's population holds the Fell's four archetype
  decks (`players/decks.ts`). A run can build none of them: the rewards never offer 10 of the 20 kinds, and a card that
  is taken comes at a lower tier than the deck has it (R1, R2). The closed picks rest on decks that play cannot reach.
  Three closed forks also miss their own direction on the current tree: fell-light (no arm), draw (as decided binds 44%
  and 36% at five and six blocks), and course-length (the beam's share falls). A2 re-reads those (LN29 (2)).
- delve's fast tests pass at this head: 18 files, 314 passed, 1 todo, run under 2 slots of the worker lock.

## The run I played

Dev seed 1000411 on Hard (`hard1/log.jsonl`, 29 lines). I won all six fights of the act. I cleared Wolves at the Fold
in 3 turns and The Stones Get Up in 1 turn, after one forge on Drive Home. The Bread Store took 4 turns and the Ice
Cave elite 2: a Swing Through before the Cairn put Drive Home at roots-metal for 120. The Woken Bear took 2 turns and
the Great Tor 5. The Tor left Wren at 5 of 70. Three built things filled three of the four blocks, so the only free
block was the face, and a Pick laid there digs instead of hitting. Each forecast matched the Work that followed. The
sized Fell on Hard is a fight worth playing: the first fight asked for the wall before the hits, and the boss punished
a course filled with built things.

## Findings

Each is in this lane's paths unless the row says otherwise. "A person would say" gives the words the screen should use.

| # | Worst | Finding | Where | How to see it again |
|---|---|---|---|---|
| R1 | 3 | **The rewards never offer ten of the twenty kinds, so the plan's archetypes cannot be built.** `rewardCards` offers only common, uncommon and rare cards. Pick, Mattock, Chisel, Drive Home, Brace, Swing Through, Read the Grain, Drystone Wall, Lampstone and Cairn are all `starter`. A run can never take a second wall, so the mason plan ("walls that take the hits and mend; Topple throws them", section 8) has one wall. The edge plan can take no Swing Through or Read the Grain. Brace is in no run at all. Each Fell deck that the forks measure holds 1 to 3 of these: edge two Picks and a Swing Through, mason a Drystone Wall and a Brace, lamplight a Lampstone, lode a Mattock and a Pick. The Salt's and the Hall's bases hold two or three Braces. | `mechanics/course/kinds.ts` (`rarity`); core `run/rewards.ts` `rewardCards`; `players/decks.ts` `ADDS`, `BASE` | `node bin/pool.ts`: the offered kinds and, for each deck, what is never offered. In play, the six card offers of the run held only Sledge, Topple, Hone, Set a Prop, Pail, Burst the Vein, Dazzle, Muffle and the three spikes. |
| R2 | 2 | **A taken card comes bare, one tier below the slate starter. No rule says so, and the forks' decks hold taken cards at slate or above.** `upgradedOfferByAct` is `[0, 0, 0]`, so every offer is tier 0. Sledge is offered as "Hit every foe 8" (bare 2M+2), where the starter's tier would make it 12. Dazzle is 4, not 6, and Raise the Fold's wall has 6 health, not 10. The decks hold Dazzle and Pick at bluesilver and Raise the Fold at bluesilver in the Salt. A player who sees the offer next to a hand of "+" cards gets a card weaker than the starter's. | `content/index.ts` `economy.upgradedOfferByAct`; core `rewards.ts` (tier 0 or 1); `players/decks.ts` | Log line 3: "Sledge, uncommon: Width 3. Hit every foe 8." Line 4: "Forge Sledge #12 to slate". |
| R3 | 2 | **A row with Rubble is refused with a false reason, and every row refusal names cards by number only.** With Rubble #11 in the hand, "Work: Rubble on 1" is refused as "card #11 is not in your hand". The view's hand leaves junk out, so `rowProblem` says it is missing. Other refusals: "card #3 is 2 wide: from block 4 it runs past the course's 4 blocks" and "card #7 on block 1: block 1 is taken by card #1". A person would say: "Rubble can't be laid." "The Mattock is two blocks wide, so from block 4 it runs off the end of the course." "Block 1 already has the Pick on it." | `mechanics/course/row.ts` `rowProblem` (lines 42 to 51) | `probe2/`, turn 2: `act "Work: Rubble on 1"`. `hard1-probe/`: "Work: Mattock #3 on 4" and "Work: Pick #1 on 1, Cairn #7 on 1". |
| R4 | 2 | **The forecast gives no reason for a row the course refuses, though its comment and its test say it does.** When `forecastWork` returns null, the text is `No forecast: "..." cannot be done now.`, and `rowProblem`'s reason is lost. The test "a row the course refuses is not forecast, and says why" checks only a parse refusal (block 0), never a row that `rowProblem` refuses. So it passes without testing this case. | `packages/players/src/forecast.ts` line 25; `games/delve/test/probes-r3.test.ts` line 179 | `forecast "Work: Mattock #3 on 4"` and `forecast "Work: Rubble on 1"` both say only "cannot be done now." |
| R5 | 2 | **The course's own lines show numbers in place of names, and an example the screen gives is refused.** The seam line says "#2, #1 reach it (block 4, the face)" and names no card. For the 2-wide Mattock, block 4 is also the wrong block: "Mattock #3 on 4" is refused, and it reaches the face from block 3. The Work line's example "Work: Pick #1 on 1, Chisel #4 on 2" is a fixed string. On seed 1000411's first turn, Pick #1 is not in the hand, so the screen's own example is refused: "Pick #1 is not a card in your hand". A person would say: "Your Pick and Mattock can dig here (Pick on block 4, Mattock on 3)." Build the example from the cards in the hand. | `mechanics/course/words.ts` `faceLine` (271), `courseLines` (313) | Fight 1, turn 1 and turn 2 screens. `forecast "Work: Pick #1 on 1, Chisel #4 on 2"` on a new session of seed 1000411 Hard. |
| R6 | 2 | **Tier names are used before the screen shows what they are.** The hand marks a raised card with "+" (and the actions with "++"). The forecast and the Work say "fires at bare", "at slate", "at bluesilver", "at salt-iron" and "at roots-metal". The seam says "4 ore of bluesilver left". Nothing on the screen gives their order or says that one step up raises a card's numbers. The forecast is how LN32 (4) shows the first fight's order, and its key word cannot be read by a new player. Here is what a person would say. The course line names the ladder once: "Tiers, low to high: bare, slate, bluesilver, salt-iron, roots-metal." A fire says "Drive Home fires two tiers up, at salt-iron." A card's own face is ask T4-tier-word (left). | `words.ts` `fireText` (211), the seam line (308) | Any Work line, for example "Block 1: Hone fires at bare." |
| R7 | 2 | **The noise lines use terms nothing has shown.** "Noise: ...; the next mark wakes Starving Wolf at noise level 1 (20 health)." "Noise: o.." "The dark has heard: noise level 1." "Something stirs past the light: Starving Wolf at noise level 1 (20 health), in a turn or two after its tell." The dots, "mark" and "noise level" are never explained. The tell line refers to "its tell", but this line is the tell. A person would say: "Noise: o.. (at ooo the dark hears you, and a Starving Wolf with 26 health comes)." "Something is coming: a Starving Wolf (20 health), in a turn or two." | `mechanics/noise/index.ts` `narrate` (288 to 290), `TELLS` | Fight 1, turn 3. The Bread Store, turn 2. |
| R8 | 1 | **Card, status and screen words no one would say.** Each line is followed by what a person would say. "On the seam's face, dig 2 in place of the rest" → "On the seam's face it digs 2 ore instead." "At no health it goes to the discard pile" → "When its health runs out, it goes to the discard pile." Drive Home: "Hit 8, and 8 more for each fire before it this Work, things that stand and second fires included" → "Hit 8, plus 8 for each card or built thing that fired before it this Work (a card that fires twice counts twice)." Rubble says "never laid" twice: its words, then "[cannot play: Rubble is never laid]". The spikes: "its number grows by 1, with no top" → "goes up by 1 each Work, with no limit". "Its ring is that ore falling: one noise, heard as ore is" says nothing to a new player. Rise: "Rise adds 1 to each of its owner's hits a stack, for the fight" → "Each point of Rise adds 1 to every hit this foe makes, for the rest of the fight". The Howl intent "gains 2 Rise" is shown before any note says what Rise is. The dark line says intents are "unread", while the foe list says "intent hidden": that is two words for one thing. The snap clause is repeated for each of three wolves. Temper's "every edge to the right" uses "edge", but no card says what an edge is. The forecast's header, "Nothing is changed; the foes' turn is not in it", reads better as "This changes nothing, and it does not show the foes' turn". "Between fights (the choice stays open):" and "Between fights (does not end the day):" → "You can also forge before the next fight:". | `words.ts` (`opText`, `wallFlat`, `courseText`, `junkText`, `DARK`, `foeLine`); `content/statuses.ts`; `players/src/forecast.ts`; protocol `text.ts` `hubLines` (only a game with a hub shows these) | The hand on any turn; the reward screens at log lines 3, 13 and 28. |
| R9 | 1 | **The session's first line names a file:** "(No story between cases: yard/games/delve/game.json names none.)" No file path or word from the workshop should reach the player (WORDS 7). | `packages/players/bin/session.ts` line 189 | `session new --game delve`. |

**Surprises that the rules allow.** I report these and do not count them as defects:
- A Pail turns a wolf to stone, and a later Chisel in the same Work makes it snap. Rule 2.8 spares only the foe that
  "the hit ... turns to stone". The card says "it loses its next move", so a stone that snaps reads as wrong. The
  forecast shows it.
- When built things hold every block but the face, a Pick laid there digs instead of hitting. The course-full rule
  does not apply while one block is free (Great Tor, turn 4).

## For the harness ask (LN35 (2))

These are the chassis's text, shared with the first game's pinned record. The fixer files one ask, and these lines
belong in it beside round 3's three items. The first two are new this round:
- "Exhausted: 1" counts built things standing on the course: a standing Cairn reads as exhausted. delve's word is
  "used up", and a Cairn is not used up (protocol `text.ts` 269; the course keeps standing things in the exhausted
  pile, `port.ts` 34).
- "Drive Home+ is upgraded." after the forge (protocol `narrate.ts` 506). A person would say "Drive Home is forged to
  bluesilver."
- The stage line says "Clear the room and the fight is passed (rule 181)", though delve's `Words.fightPassed` is "Fight
  won".
- "Incoming: 0, ... and what the hidden intents bring", for a foe that does not act this turn.
- "The Great Tor 1": the boss has a number. "gains 10 Guard (10)". Rule numbers 54, 179, 180 and 181. "Scene: The Fell;
  does nothing". "Window: empty". "HP" next to "health".

## Promises play broke, from this look

- The plan's four archetypes: mason and edge cannot be built in a run (R1).
- No promise says what tier a taken card has, and the forks assumed slate or above (R2).
- Promise 3 and rule 2.3 hold in the forecast. Its refusals do not say why (R4).
- Kept in play, each seen in the run's log: promises 1 to 10, 13, 14, 18, 20, 21, 23, 24 and 25. I did not see a
  batter on a wall, a spike, the act's count, a thing on the last block, or a full course.

## Done, and open

Done:
- Played the first act on Hard through the Great Tor with the forecast, and read every string against WORDS.md.
- Checked the gate's two parts in `forks.json` and the open variant's file.
- Checked the reward pool and offer tiers against the forks' decks, with a script.
- Reproduced each finding and gave where it shows and how to see it again.
- Ran delve's fast tests at this head under the worker lock. All pass.

Open, worst first. Each is in this lane's paths, and I fixed nothing:
1. R1, the reward pool and the archetypes. R2, the taken card's tier. If the fixer decides the pool belongs to A3 by
   LN27 to LN31, that should be said in its result. The forks' population is this stage's own.
2. R3 and R4, refusals: one false reason, numbers in place of names, and a forecast that does not say why.
3. R5, R6 and R7, the course's and the noise's screen words.
4. R8 and R9, smaller words.

Left, another lane's or a later stage's:
- The harness ask above (LN35 (2)), for the fixer to file.
- The board's words: days, leads, "follow", "Cold: vanishes", "open until day 5" for a lead that day 5's forced fight
  shuts out, "must be followed (rule 120)" and "(rule 132)", and two screens with one choice ("Today you can only
  follow ..."), which WORDS 8 removes. Also gold with no use, no forge between acts, and no scene at the act's seam.
  All of this is A1's run layer (LN28, LN34).
- A card's tier on its face, and "Drive Home+" in the hand against "Drive Home++" in the actions: ask T4-tier-word
  (harness X4c).
- Closed forks whose direction is unmet on the current tree (fell-light, draw, course-length), and spike-bill's run in
  order: A2's (LN29).
- O1 and O3 to O6 are A3's. Arrivals that outgrow long fights are A3's. The first minute's lines must hold under A3
  (LN30).
- Not checked by me: the Salt's and the Hall's strings, and Regular.
